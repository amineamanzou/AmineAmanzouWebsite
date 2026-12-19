---
title: "CollectorCtrl: the OpenTelemetry fleet management tool that wants to cover everything"
locale: "en"
articleSlug: "collectorctrl-fleet-management-opentelemetry"
translationKey: "collectorctrl-fleet-management-opentelemetry"
publishedAt: "2026-12-21"
label: "OpAMP / CollectorCtrl"
readTime: "9 min"
excerpt: "CollectorCtrl announces almost everything Telflo and LinkMesh lacked: GitOps, custom distributions, exportable audit, canaries and MCP with approval. I have not installed it yet: here is what its documentation and demo promise, and what I would check first."
pillar: "fleet-management"
intent: "comparative"
primaryQuery: "collectorctrl opentelemetry fleet management"
relatedOffer: "diagnostic"
heroImage: "/blog/collectorctrl-fleet-management-opentelemetry/cover.webp"
heroImageAlt: "Under a sign with the CollectorCtrl logo, The Unreliable Engineer examines a document through a magnifying glass, beside a checklist with no box ticked"
seoTitle: "CollectorCtrl review: an OpenTelemetry fleet management tool"
seoDescription: "CollectorCtrl 0.8.6-beta read through its documentation and public demo: policies, GitOps, Custom Builder, audit, canaries and MCP. Promises, risks and what to check."
keywords: ["fleet-management", "OpenTelemetry", "OpAMP", "CollectorCtrl", "collectorctrl opentelemetry fleet management"]
proofLevel: "documentation"
---

This is the last review in my series on OpenTelemetry fleet management. [Telflo](/en/blog/telflo-fleet-management-opentelemetry/) puts the configuration at the centre: an excellent editor, tests, but little visibility into production. [LinkMesh](/en/blog/linkmesh-fleet-management-opentelemetry/) puts the data flow at the centre: throughput, alerts, capture, but no replayed tests and no GitOps.

CollectorCtrl entered my radar later, in mid-December. Reading its documentation, I had a rare impression: almost every gap I noted in the two previous reviews has an announced answer. Custom distributions, GitOps, exportable audit, canaries, MCP with human approval.

A word of honesty before going further: unlike the other two, I have not installed it in my lab yet. This review relies on the public documentation, the release notes and the online demo. So I read it the way a product owner reads an offer before a proof of concept: what is promised, what it would change for the team, and what I would check first.

## The promise, and the product bet

[CollectorCtrl](https://collectorctrl.com/) is a self-hosted fleet management server for OpenTelemetry Collectors. It is a Go binary, backed by SQLite or PostgreSQL, that speaks OpAMP to its own supervisor agent, installed on each host, and serves its console over HTTPS. It targets Linux and Windows, with macOS still experimental, and the vendor reports load tests with up to 1,000 Collectors on a single server. The software is free, including in production, under a [proprietary "Free-to-Use" license](https://github.com/CollectorCtrl/CollectorCtrl/blob/main/LICENSE), and still in public beta. Its source code is not public.

Its promise: manage the whole life of a fleet from a single tool, from building the binary to the audit, including progressive rollout and cost optimisation.

The bet is coverage. Where Telflo and LinkMesh each picked a centre, CollectorCtrl wants to cover configuration, production and governance at once. It is the most ambitious of the three. It is also the one where the gap between documentation and reality matters most.

## What I looked at

[Version 0.8.6-beta](https://github.com/CollectorCtrl/CollectorCtrl/releases/tag/v0.8.6-beta), published on 7 December 2026 as a pre-release, its public documentation and its [online demo](https://collectorctrl.com/demo). No installation, no connected Collector, no measurement. Apart from the demo itself, every row in the table below is therefore an announced feature, not an observed one.

A word about that demo, because it deserves congratulations. One click and you are in the console: no account to create, no form, no sales call to schedule. You find a sample fleet of 214 Collectors, failures to deal with and a canary in progress, so enough to judge the product rather than a video. That is rare, and it is a real product decision: the team accepts being judged on the evidence.

This demo removes the friction of first contact, and it makes you want to try the tool on your own Collectors. You can picture yourself using it straight away. Elsewhere, there is work to do before you see a live fleet: LinkMesh asks you to install its server, then to register beyond 5 Collectors; Telflo OSS, to get the project and bring up the stack. And in both cases, to set up your Collectors.

## CollectorCtrl in one table

<div class="table-scroll" role="region" aria-label="CollectorCtrl: findings and consequences" tabindex="0">

| +/− | Announced (0.8.6-beta) | What it would change for the team running the fleet |
|---|---|---|
| + | Policies by label selectors, per-Collector overrides, diff and restore | One rule for a hundred Collectors, and the exception stays visible |
| + | Drift reported or fixed automatically, rollback on crash loops | A Collector that breaks returns on its own to the last known good configuration |
| + | Canaries for configurations, binary upgrades in verified batches | You change the fleet without risking everything at once |
| + | Custom Builder: building a custom distribution with OCB | An organisation that builds its own Collector fits into the tool |
| + | GitOps through pull requests on GitHub | The reviewed pull request becomes the path to production again |
| + | Hash-chained audit, CSV export and OTLP forwarding | A PCI DSS auditor receives a usable, verifiable trail |
| + | Notifications by email, Slack, Teams, PagerDuty and webhooks | On-call is alerted where it already works |
| + | MCP with more than 60 tools, under human approval by default | An agent can prepare a change without applying it alone |
| + | Public demo, with no account or form | The whole team can form an opinion before committing to a proof of concept |
| − | Public beta, a single active server at a time | No multi-instance high availability: only an active/passive mode is documented |
| − | Free but proprietary software, closed source, Enterprise offer with no public price | Cost and continuity must be clarified before committing |
| − | GitOps limited to GitHub, one active repository at a time | An organisation on GitLab or with many repositories is left out |
| − | Everything remains to be checked in real conditions | The announced breadth has to be confirmed in depth |

</div>

## What is promised: the others' gaps, filled

**Governance first.** This is where CollectorCtrl stands out most. The audit log is hash-chained, so a change after the fact can be detected. It exports to CSV and is forwarded over OTLP to your platform, and so to your SIEM. 0.8.6 adds a daily integrity check and raises default retention to 365 days. One caveat: OTLP forwarding is still configured through an environment variable, with no screen. The Admin, Editor and Viewer roles are complemented by custom roles. For a regulated environment, this is exactly what Telflo lacked: not a log, but a log you can show.

**A Fleet view that tells you where to look.** In the demo, the Fleet page opens on what needs attention: Collectors that are unhealthy, disconnected, or have configuration or sidecar errors. The list filters by status and by policy. For on-call, the first question is answered before the first click. How it holds up on a real fleet remains to be seen.

<figure>
  <img src="/blog/collectorctrl-fleet-management-opentelemetry/demo-fleet.webp" alt="Fleet view of the CollectorCtrl demo: 214 Collectors, 22 of which need attention, split between 10 unhealthy, 3 disconnected, 7 with configuration errors and 2 with sidecar errors" width="1197" height="828" loading="lazy" />
  <figcaption>CollectorCtrl’s public demo, with sample data: the Fleet view opens on what needs attention. That is what I was looking for in Telflo.</figcaption>
</figure>

**The lifecycle of the binary, not just the configuration.** The Custom Builder compiles a distribution with the OpenTelemetry Collector Builder on the server, keeps the manifest and build logs, then drops the package into the catalog. Upgrades then run in throttled batches, verified after install and rolled back on failure; supervisors go through a canary cohort first. Teams that build their own Collector to reduce the attack surface finally get a complete path.

**A rollout that protects itself.** Policies apply through label selectors, with per-Collector overrides. A canary tests a new configuration on part of the fleet. If a Collector enters a crash loop, it returns to the last known good configuration, the one that stayed healthy for five minutes. Drift is reported, or fixed automatically if you choose so. For on-call, that is fewer decisions to make at 3 a.m.

<figure>
  <img src="/blog/collectorctrl-fleet-management-opentelemetry/demo-rollouts.webp" alt="Rollouts page of the CollectorCtrl demo: a 20% canary on 16 Collectors, with the Promote Canary and Abort Canary buttons" width="1197" height="610" loading="lazy" />
  <figcaption>A 20% canary in the public demo, on sample data: the state of the first 16 Collectors, then the choice to promote or abort.</figcaption>
</figure>

**Git can become the source of truth again.** CollectorCtrl opens pull requests and syncs policies and overrides from a GitHub or GitHub Enterprise repository. It is the opposite of LinkMesh, where Git is only a mirror.

<figure>
  <img src="/blog/collectorctrl-fleet-management-opentelemetry/demo-gitops.webp" alt="Git Integration page of the CollectorCtrl demo: a synced GitHub repository, the last applied commit, the drift setting and the list of policy files" width="1064" height="557" loading="lazy" />
  <figcaption>GitOps in the public demo, on sample data: the repository, the applied commit and the updated policies.</figcaption>
</figure>

**Cost optimisation inside the fleet tool.** The Governor analyses a sample of logs and traces, 10% by default, ranks the noisiest patterns, simulates a reduction rule and proposes a pilot rollout. It is a strong idea: the tool that runs the Collectors is also best placed to tell you where the volume goes.

**An agent under control.** The MCP server exposes more than 60 tools, and, by default, every change goes through human approval. Telflo lets its MCP server push a configuration, LinkMesh restricts it to reading and simulating. CollectorCtrl takes a third path: the agent does the work, the human signs. In my view, it is the most realistic model to bring AI into fleet operations, provided the approval clearly shows what is going to change.

## What I would check before believing it

Documentation this complete for a beta calls for method. Here is what I would test first in a proof of concept, in this order.

**Rollback, on a real crash.** Push a configuration that crashes the Collector, and check that it comes back on its own, how long it takes, and what on-call sees. It is the most valuable promise, and the most expensive one if it does not hold.

**The audit, end to end.** Make three changes by three people, export the CSV, verify the hash chain, and find the same events in the SIEM over OTLP. That is what an auditor will ask for.

**The Custom Builder on a missing component.** Add a component the current binary does not have, rebuild, deploy in waves, and check that the new binary still accepts the previous configuration. The Custom Builder has only been fit for production since 0.7.3, in early November: its rebuild is recent.

**The Governor on your own data.** Check that a proposed reduction rule keeps the spans and logs the team really needs. A reduction rate computed on a sample says nothing about what you lose.

**The GitOps loop in both directions.** A change proposed from the console must become a pull request, a direct edit must show up as drift, and a merged pull request must reach the Collectors. The documentation already states one limit: deleting a file from the repository does not delete the matching policy.

Then there are the stated limits. Only one server is active at a time, with a second on standby at best. GitOps only talks to GitHub, with one active repository at a time. Automatic application instrumentation is announced as alpha, and the Kubernetes pilot stays read-only on the Collectors it observes. Finally, the software is free today as a Community Edition, but its license is proprietary and its code closed. The [terms of use](https://collectorctrl.com/legal/terms) mention an Enterprise Edition under a commercial agreement, with no public price: an organisation that commits needs to know whether and how the offer will become paid.

## Where the product is heading

CollectorCtrl is in beta, and its cadence shows it: the 0.8.x releases have followed one another since mid-November, with 0.8.6 out on 7 December. The breadth of its scope is already that of a mature product. What remains to be shown is depth: behaviour under load, high availability, and the quality of each path once you leave the demo.

In the end, the series outlines three answers to the same question: where should a fleet tool put its value, now that the protocol is the same for everyone?

- Telflo answers: in the configuration, written, validated and tested before it ships.
- LinkMesh answers: in the data flow, observed and alerted on in production.
- CollectorCtrl answers: everywhere, with governance and a controlled agent as the common thread.

None of them is wrong. And it is the arrival of agents that makes the question urgent: an agent that pushes configurations needs Telflo's tests, LinkMesh's visibility and CollectorCtrl's approval.

## Who it is for

CollectorCtrl will interest a platform team that needs the whole lifecycle, from building the binary to the audit, and that works in a regulated environment where the trail of changes is an obligation. It is also the natural candidate if you build your own distribution or if Git must remain your source of truth.

For now, it will suit you less if you need multi-instance high availability, a contractual commitment on cost, or GitOps on GitLab. And until I have tested it myself, I file it among the tools to evaluate in a proof of concept, not among those to recommend blindly.

## Try it, and tell me

The online demo gives a first impression in ten minutes. To go further, the checklist above makes a good proof-of-concept plan.

If you already run it in production, I would love to hear from you.
