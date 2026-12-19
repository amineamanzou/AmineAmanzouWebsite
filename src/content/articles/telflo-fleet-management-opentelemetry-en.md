---
title: "Telflo: write and test your OpenTelemetry configurations before you deploy them"
locale: "en"
articleSlug: "telflo-fleet-management-opentelemetry"
translationKey: "telflo-fleet-management-opentelemetry"
publishedAt: "2026-12-19"
label: "OpAMP / Telflo"
readTime: "9 min"
excerpt: "I ran Telflo OSS 0.2.5 in my lab. It is the best Collector configuration editor I have seen, with a real focus on testing. What it still lacks to go from configuration to production, and why it deserves to be tried and contributed to."
pillar: "fleet-management"
intent: "comparative"
primaryQuery: "telflo opentelemetry fleet management"
relatedOffer: "diagnostic"
heroImage: "/blog/telflo-fleet-management-opentelemetry/cover.webp"
heroImageAlt: "The Unreliable Engineer holds his laptop under a sign with the Telflo logo, between a pipeline with passing tests and a fleet of Collectors blinking with no priority"
seoTitle: "Telflo review: an OpenTelemetry fleet management tool"
seoDescription: "Telflo OSS 0.2.5 tested in a lab: configuration editor, validation by the real Collector, tests on sample data. Strengths, gaps for production, and the path to 0.2.9."
keywords: ["fleet-management", "OpenTelemetry", "OpAMP", "Telflo", "telflo opentelemetry fleet management"]
proofLevel: "lab"
---

My [benchmark of five approaches](/en/blog/opamp-fleet-management-benchmark/) dates from July. A lot has happened in OpenTelemetry fleet management in five months: new tools came out, others moved fast, AI agents started touching configurations, and I [reimplemented OpAMP in Rust](/en/blog/opamp-rust-protocole-public/) myself for my personal fleet management project. So I am both an observer and a player in this niche, and I would rather say so up front.

I took a close look at three of these tools. I will not judge them pixel by pixel. I want to read them as a product owner who has faced the real need: a platform team that has to run hundreds of Collectors, an on-call engineer who needs to know where to look, a security team that has to prove what changed.

We start with Telflo. I discovered it through a recommendation from Aziz Imgharen. I then had a call with the team building it: three partners, two of them ex-Grafana. I liked their approach, and I gave them feedback that matched what I was working on myself.

## The promise, and the product bet

[Telflo](https://github.com/telflo/telflo) is an open source web application, under the Apache 2.0 license, that you host yourself. It relies on its own OpAMP server to manage OpenTelemetry Collectors. A hosted version also exists on telflo.com.

Its promise fits in one sentence: build a configuration, test it on data, then deploy it to the fleet from a single place.

Behind it sits a bet I share. OpAMP is the same for everyone: any tool can push a configuration to a Collector. The value is no longer in the protocol, but in what the operator can understand and do from the interface, and in the whole lifecycle of the configuration. Telflo has picked its side: it puts the configuration at the centre, not the fleet. That is its great strength, and it also explains what it lacks.

## What I tested

[Telflo OSS 0.2.5](https://github.com/telflo/telflo/releases/tag/v0.2.5), released on 28 November 2026, installed with Docker Compose on my Mac on 30 November, with two Collectors online under the OpAMP Supervisor and no real data. The Fleet view screenshot comes from a second fleet of five Collectors, created on 6 December on the same version. The same day, I tried the AI assistant of the hosted version with a temporary account. Note that, according to the README, telflo.com still runs the original closed codebase, not the open source repository. In October, I had also gone through its playground. I completed this by reading the 0.2.5 code to check what the interface did not show. I have not retested the later versions.

Usually, my labs come with data and load tests. Here, it is about features and UI/UX. That is the big challenge in managing Collectors at scale: the day you have three hundred Collectors, the protocol is not what costs you a night, the tool that does not tell you what to do is.

## Telflo in one table

<div class="table-scroll" role="region" aria-label="Telflo: findings and consequences" tabindex="0">

| +/− | Finding (0.2.5) | What it changes for the team running the fleet |
|---|---|---|
| + | The best configuration editor I have seen: visual canvas, per-component forms, assisted YAML | Someone who does not know every component by heart can write a correct configuration |
| + | Validation by the binary of the targeted Collector version | You know this Collector accepts the configuration, not just that the YAML is well formed |
| + | Tests on sample data in a sandbox, kept as suites | Security can prove a mask works before production |
| + | Frozen versions, rollback by redeploying | During an incident, on-call has one simple, known move |
| + | Telemetry does not flow through the tool | One less topic to clear with compliance |
| − | A Fleet view that prioritises nothing, with no throughput or alerts | On-call does not know where to look, and needs a second tool for the data flow |
| − | Contrib distribution only, no custom distribution | An organisation that builds its own Collector is left out |
| − | No GitOps: the history lives in Telflo, not in Git | Code review and the source of truth have to be rebuilt around it |
| − | An audit log in the database, but no screen or export | A regulated environment, PCI DSS for example, cannot hand it to an auditor as is |
| − | No built-in TLS, Google-only SSO, no offline mode or automatic backups | Integration work to plan for in a large organisation |

</div>

## What works: configuration taken seriously

**The best configuration editor in its category.** That is my opinion, and I stand by it. You build the pipeline on a canvas, from a palette of components. Almost every component opens a dedicated form, with advanced settings folded away: 0.2.5 ships 83 forms, 57 for components and 26 for log parsing and transformation operators. And when you prefer text, the YAML tab loads the schema of the chosen Collector version: completion, hover help and errors placed on their line. For the team, this changes who can write a configuration. You no longer need to be the person who knows every processor's documentation by heart.

<figure>
  <img src="/blog/telflo-fleet-management-opentelemetry/editeur-formulaire.webp" alt="Telflo 0.2.5 editor: component palette on the left, a logs and a traces pipeline on the canvas, the Redaction processor form on the right" width="1280" height="677" loading="lazy" />
  <figcaption>Telflo 0.2.5, with the product’s sample configuration: the palette, the canvas and the Redaction processor form. Masking passwords no longer means writing YAML.</figcaption>
</figure>

**Validation goes through the real Collector.** In the editor, each configuration is checked by the binary of the Collector version it is tied to. In 0.2.5, that guarantee does not cover the API: a CI pipeline has to request validation itself, as I explain below. In my lab, that was indeed `otelcol-contrib` 0.162.0. According to the documentation, an exporter missing from that binary fails validation, even if the YAML is well formed. That is the difference between "the file is valid" and "this Collector accepts the configuration". The validator even lists what the host will need to provide, such as environment variables or TLS files. It is exactly the question on-call asks before deploying on a Friday.

**Testing is taken seriously.** This is what I liked most: the importance they give to testing. You provide a sample of telemetry, Telflo runs the configuration on it in a sandbox with no network access, and you read what comes out. You can set rules on the output, as text, regex or OTTL, and keep them as test suites. Administrators even manage a library of test templates and regular expressions. In practice, the security team can check that a mask really removes a card number or an email, and the platform team that a filter does not drop error logs, before anything reaches production. Few tools treat telemetry configuration as code you test.

<figure>
  <img src="/blog/telflo-fleet-management-opentelemetry/test-regles.webp" alt="Telflo 0.2.5 pipeline on the left and its test result on the right: three out of three rules pass, including no raw email address and no US social security number reaching the backend" width="1007" height="490" loading="lazy" />
  <figcaption>A test result shipped with Telflo 0.2.5’s sample workspace: “no raw email addresses reach the backend” becomes a rule that passes or fails.</figcaption>
</figure>

The rest follows the same logic. A published version is frozen, and rolling back means deploying a previous version. Telemetry does not flow through Telflo: it goes from the Collectors to your backends, which simplifies the conversation with compliance.

## What it lacks to go from configuration to production

This is where you feel the tool is centred on configuration rather than production.

<figure>
  <img src="/blog/telflo-fleet-management-opentelemetry/configuration-production-en.svg" alt="In 0.2.5, Telflo covers editing, validation, testing and redeployment. On the production side, prioritising Collectors, custom distributions, Git sync and a readable, exportable audit log remain to be done." width="960" height="510" loading="lazy" />
  <figcaption>Telflo covers the configuration lifecycle very well; the move to production still has gaps.</figcaption>
</figure>

**A Fleet view that does not tell you where to look.** The basics are there: an enrollment token, groups that each receive their version, the online and sync state of each Collector, and installation from the browser. But as a user, I want a Fleet view that tells me straight away where to focus my attention. In 0.2.5, the list cannot be filtered by state, on a fleet's page, the "Version drift" counter adds up pending, failed and drifted Collectors, and errors are read by opening each Collector. Above all, nothing talks about the data flow: no throughput, no queue, no resources, no alerts. To know whether a Collector is losing data in production, you currently have to [look elsewhere](/en/blog/opamp-fleet-management-visibility-operation/). Other tools, which I will cover in the next articles, made that their starting point.

<figure>
  <img src="/blog/telflo-fleet-management-opentelemetry/vue-fleet.webp" alt="A fleet page in Telflo: four counters (Collectors, Online, Version drift, Token expires), a search by name or IP and a filter by group" width="1048" height="275" loading="lazy" />
  <figcaption>Telflo OSS 0.2.5, on a demo fleet of five Collectors: counters, a search, a filter by group, but nothing on throughput or on what to handle first.</figcaption>
</figure>

**No custom distribution.** 0.2.5 declares compatibility with `otelcol-contrib` from 0.159.0 to 0.162.0. Its catalog only contains the Contrib distribution. Yet many mature organisations build their own Collector with the OpenTelemetry Collector Builder, to shrink the attack surface or add an internal component. Telflo's data model anticipates other distributions, but 0.2.5 offers no screen or API to declare yours, and both the validator and the sandbox always run `otelcol-contrib`. For those teams, this is a blocker before the interface even comes up.

**No GitOps.** The version history lives in Telflo's database. You can push a configuration from CI with the CLI or the API, but nothing syncs a Git repository. For a team whose rule is "nothing reaches production without a reviewed merge request", the loop has to be rebuilt around the tool, and someone has to decide which side is the source of truth.

**An audit trail that exists, but is not usable yet.** The code shows real care for security: an append-only audit log. A trigger refuses any row update or deletion, even from the PostgreSQL superuser; only a `TRUNCATE` or a database administrator disabling the trigger gets around it. It records sign-ins, failed sign-ins, and changes to members, configurations, fleets and tokens. That is a very good foundation. But neither 0.2.5 nor 0.2.9 offers a screen or an export to read it. In a heavily regulated environment, PCI DSS for example, you must be able to show an auditor who changed what and when, and send those records to the SIEM. Today, you would have to pull them straight from PostgreSQL.

**"The customer will need to fill the gaps."** No built-in TLS, you need a proxy in front. No SSO beyond Google: no SAML, no other OIDC provider. No offline package for an isolated environment. No automatic backups. With Compose, everything runs on a single machine; to spread it out, you move to the Helm chart.

I put this limit in quotes, because it depends on the business model. According to the latest news, even the differentiated SaaS may be on its way out, with every feature moving to open source. It would be a way to make a mark, as the first to fully open source a fleet management tool. The likely business model: support and custom development for large accounts, or a BYOC offer for startups and cloud-first companies. What a demanding customer lacks today could therefore come from there, or from the community.

## Where the product is heading

Telflo moves fast: four releases between 4 and 18 December. The trajectory is more interesting than the list of new features.

**The validation gap was acknowledged, and largely closed.** In 0.2.5, the API stored a new version without validating its YAML: the editor protected the human, not the CI pipeline. Since 0.2.7, the API validates every new version by default, and both the CLI and the MCP server always ask for validation. The [0.2.8 changelog](https://github.com/telflo/telflo/blob/main/CHANGELOG.md) says so in plain words: before, `telflo config push --new --publish` could publish YAML that nobody had checked. [0.2.8](https://github.com/telflo/telflo/releases/tag/v0.2.8) goes further: the CLI and the MCP server now refuse to send a change to an older server. It also removes the playground and the public editor from the open source version. There is still some way to go: creating a configuration, editing a draft and publishing do not yet re-validate on the server side. But I like seeing a team write that kind of sentence in a changelog.

**The agent becomes a second operator.** The MCP server, SaaS-only in 0.2.5, has been open source since 0.2.7, with 20 tools. My reading: as soon as an agent can push a configuration, server-side validation and tests are no longer a convenience, they are the guardrails. This is where Telflo's bet on tested configuration makes the most sense. The tool best equipped to let an agent touch production is not the one with the best chat, it is the one whose server rejects a wrong configuration, whoever wrote it. Telflo is almost there.

**The assistant, for its part, stays cautious.** On the hosted version, it splits into three modes: Ask, Plan and Build. I was not a fan. You can feel the will to limit the risk of impact on production, and the guardrails are in place. It is prudent, but it feels like a chat without tools rather than an agent built into the product. With the MCP server open, the question becomes: do you need an assistant in the interface, or a good MCP server that each team plugs into its own agent?

If you start with Telflo today, start from the latest release: 0.2.9 at the time of writing, released on 18 December with a security fix to the OpAMP server. I have not retested it. Also check your CLI version if your server is older.

## Who it is for

Telflo suits a platform team that wants an open source, self-hosted tool to write, test and deploy its `otelcol-contrib` configurations, from the interface as well as from CI. If your incidents mostly come from broken configurations, overly verbose ones or ones that let personal data through, that is exactly the problem it addresses, and it addresses it better than the other tools I have tested.

As it stands, it will suit you less if you build your own distribution, if Git must remain your source of truth, if a PCI DSS auditor needs to read your audit log, or if you expect the same tool to tell you where to look in the fleet. The product is pre-1.0: a minor release can still change a setting or the installation.

## Try it, and contribute

My advice: try it. Spin up the latest release with Compose, take one of your real configurations, write two or three tests for it, and see what the editor teaches you about it. Within an hour, you will know whether the approach speaks to you.

And if a gap blocks you, now is the time to contribute. The code is under Apache 2.0, the team listens, and the building blocks are already there: the audit log only needs a screen and an export, the CLI a GitOps loop, the Fleet view a filter by state. Few projects in this niche start from foundations this clean. There is real potential, and it is now, before 1.0, that feedback from teams running in production weighs the most.

The series continues in the coming days: LinkMesh, then CollectorCtrl, with the same reading. My 2026 review will follow at the end of the month.
