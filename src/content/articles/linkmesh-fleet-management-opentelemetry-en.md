---
title: "LinkMesh: run an OpenTelemetry fleet from what happens in production"
locale: "en"
articleSlug: "linkmesh-fleet-management-opentelemetry"
translationKey: "linkmesh-fleet-management-opentelemetry"
publishedAt: "2026-12-20"
label: "OpAMP / LinkMesh"
readTime: "11 min"
excerpt: "I ran LinkMesh 1.501.1 in my lab with four Collectors. Where Telflo starts from the configuration, LinkMesh starts from the data flow: throughput, alerts, capture and routing. What works, what is missing, and what its trajectory says."
pillar: "fleet-management"
intent: "comparative"
primaryQuery: "linkmesh opentelemetry fleet management"
relatedOffer: "diagnostic"
heroImage: "/blog/linkmesh-fleet-management-opentelemetry/cover.webp"
heroImageAlt: "Under a sign with the LinkMesh logo, The Unreliable Engineer points at a fleet board: three Collectors are green, the fourth raises an alert"
seoTitle: "LinkMesh review: an OpenTelemetry fleet management tool"
seoDescription: "LinkMesh 1.501.1 tested in a lab with four Collectors: visual routing, throughput, alerts, capture, Git and RBAC. Strengths, gaps and the path to 1.533."
keywords: ["fleet-management", "OpenTelemetry", "OpAMP", "LinkMesh", "linkmesh opentelemetry fleet management"]
proofLevel: "lab"
---

This is the second review in my series on OpenTelemetry fleet management. [The first one covered Telflo](/en/blog/telflo-fleet-management-opentelemetry/), a tool that puts the configuration at the centre. My conclusion was that it mostly lacked a view of production: knowing where to look, seeing throughput, getting alerted.

LinkMesh starts from exactly the other end. I discovered it this summer, while searching for tools that rely on OpAMP to manage Collectors, and it sat on my list next to Telflo. On paper, it ticked a lot of boxes, but documentation is no substitute for hands-on use.

At the end of November, the team reached out to me. One of its members had read [my notes from the ClickHouse observability morning](/en/blog/clickhouse-observabilite-conference-2026/): ingest the volume, keep enough history, be able to query it. LinkMesh, he wrote, builds the step before that, the one that decides what reaches the database. His question was direct: would I try it and tell him what was wrong with it? That is when I tested it in depth, and then sent him detailed feedback. Part of that feedback is already in the product; I come back to it below.

I keep the same reading as for Telflo: that of a product owner who has faced the real need. A platform team running hundreds of Collectors, an on-call engineer who needs to know where to look, a security team that has to prove what changed.

## The promise, and the product bet

[LinkMesh](https://linkmesh.io/) is a fleet management server for OpenTelemetry Collectors, published by OpenSight, a small Swiss company. The product is not open source and is not offered as SaaS: you host it yourself, from a Linux package or a Docker image. The Community edition is free for up to 25 Collectors.

The team explains these choices by its own background: it works in a highly regulated environment itself, where data sovereignty is not negotiable. Hence self-hosting, and hence pricing per Collector rather than by volume. For a company, the difference is concrete. With a volume-based bill, the team that instruments better pays more, and the temptation is to drop signals to stay within budget. With a per-Collector bill, the cost follows the size of the fleet, not the amount of telemetry you decide to keep.

Its promise: connect your Collectors, compose your telemetry flows with the mouse, then monitor them from the same console.

The bet is the opposite of Telflo's. LinkMesh almost never asks you to write YAML: you assemble sources, processors and destinations, you link them with routes, and it generates the configuration. What it cares about is not the file, it is what flows through. It is a production-centric tool.

## What I tested

[LinkMesh 1.501.1](https://linkmesh.io/docs/changelog/server-1.501.1/), released on 24 November 2026, set up in early December on my Mac. I built a local image from the official Linux arm64 binary, and had it manage four `otelcol-contrib` Collectors, on 0.161.0 and 0.162.0, each under the OpAMP Supervisor:

- a payment service receiving OTLP over HTTP;
- an inventory service collecting the CPU and memory metrics of its container;
- a checkout service receiving RFC 5424 syslog over TCP;
- a storefront receiving StatsD metrics over UDP.

All of them send to a local file destination. The data is synthetic. I provisioned everything through the LinkMesh API, with the administrator's session, from enrollment tokens to routes, to check that it can be automated, then I went through the console. To capture traffic, I also ran the LinkMesh agent next to the payments Collector.

As with Telflo, load is not the point. What matters is what the operator understands and can do from the interface as the fleet grows.

## LinkMesh in one table

<div class="table-scroll" role="region" aria-label="LinkMesh: findings and consequences" tabindex="0">

| +/− | Finding (1.501.1) | What it changes for the team running the fleet |
|---|---|---|
| + | Live throughput on a topology, and alerts on throughput, errors and queues | On-call sees where things get stuck without opening a second tool |
| + | Sources, processors and destinations in libraries, linked by routes | A destination is declared once and reused across the whole fleet |
| + | Step-by-step simulation and capture of real traffic | You check what a processor does to real data, before and after |
| + | Templates for detecting personal data | Security starts from a catalog instead of writing its own regexes |
| + | Git history, global audit log, RBAC per Collector group | Who changed what, and who is allowed to, are ready answers |
| − | Building a route means jumping from one library to another | You lose track of the route you are assembling, and mistakes slip in between two screens |
| − | No assertion suite replayed on every change | A sample validated once does not protect against the next edit |
| − | Git as a mirror, not the source of truth | A merge request deploys nothing: the console remains the reference |
| − | Proprietary software from a small vendor | A continuity and procurement topic to clear in a large organisation |
| − | OIDC and API service accounts reserved for the Enterprise edition | SSO and CI come at a price beyond the trial, as does the MCP server added in 1.533.1 |
| − | Only one pinned Collector version validated per release | Contrib upgrades follow the vendor's pace |

</div>

## What works: production at the centre

**You see what flows through.** This is the clearest difference from Telflo. LinkMesh shows throughput in records per second on a topology of the fleet, and its alerts cover what really breaks in production: throughput, error rate, queue depth and volume in bytes. Each alert has a history, from "Firing" to "Resolved" via "Acknowledged". For on-call, it is a real starting point: the console helps locate where data gets stuck or lost. It does not prove that the data arrived: only a check on the destination side confirms that.

<figure>
  <img src="/blog/linkmesh-fleet-management-opentelemetry/topologie-debit.webp" alt="LinkMesh topology: four Collectors on the left, two destinations on the right, and throughput in records per second on each route" width="948" height="624" loading="lazy" />
  <figcaption>LinkMesh 1.501.1, my lab restarted with a second destination: each route shows its real throughput, on synthetic traffic.</figcaption>
</figure>

The console also flags Collectors running a version affected by a known vulnerability, such as the denial-of-service flaw addressed in 1.501.1. The security team knows where to start.

<figure>
  <img src="/blog/linkmesh-fleet-management-opentelemetry/collectors-faille.webp" alt="LinkMesh Collectors page: a red banner flags two Collectors affected by a security advisory, and each row carries the Security and Unvalidated labels" width="1032" height="604" loading="lazy" />
  <figcaption>LinkMesh 1.501.1 in my lab, on two of the Collectors: you see at once which ones are exposed and which version fixes the flaw.</figcaption>
</figure>

**The building blocks are reusable.** A destination, a source or a chain of processors is declared once, in its library, then plugged into Collectors through routes. A route filters records with an OTTL expression and attaches to one Collector or to a Collector group. In my lab, I created one route per Collector to a single destination; with a group, one route would have been enough. For a platform team, that is the right granularity: you manage flows, not files.

<figure>
  <img src="/blog/linkmesh-fleet-management-opentelemetry/routes-priorite.webp" alt="Routing tab of a Collector in LinkMesh: two routes in priority order, the second flagged “never reached”" width="1009" height="266" loading="lazy" />
  <figcaption>The payments Collector’s routes, evaluated top to bottom. LinkMesh points out by itself that the second is never reached: the first already takes everything.</figcaption>
</figure>

**You check on real data.** The console offers a step-by-step simulation, and capturing real traffic goes through an agent installed next to the Collector. You can see what a processor actually does to the data, rather than what you think it does.

**Personal data has its catalog.** LinkMesh ships detection templates and shows their coverage. The security team does not start from a blank page.

**Governance is already there.** Every configuration save goes into an internal Git history, which can be pushed to GitHub, GitLab or Gitea. The audit log is global. Roles range from Admin to Viewer, via Operator and Pipeline Engineer, and you can create your own roles, scoped to a group of Collectors. An application team can manage its flows without touching anyone else's.

<figure>
  <img src="/blog/linkmesh-fleet-management-opentelemetry/journal-audit.webp" alt="LinkMesh audit log: date, actor, action and resource for a sign-in and the rotation of enrollment tokens" width="688" height="536" loading="lazy" />
  <figcaption>The LinkMesh audit log after an enrollment token rotation: who, what, when, on which resource.</figcaption>
</figure>

**Everything goes through the API.** My lab was provisioned entirely through the API, without a click. That is reassuring for industrialisation, with a caveat about the edition, which I detail below.

## What it lacks to become the reference

**Building a route means navigating.** Sources, destinations, pipelines and processing tools each live on their own screen. Separate libraries make sense for reuse, but while assembling a route I sometimes lost track of what I was building, and some forms ask for a lot of detail up front. For an application team that only opens the console now and then, that is where mistakes slip in.

**Testing stays one-off.** You can keep captured samples and dry-run a pipeline against them, and a custom personal-data pattern must match its sample to be saved. But there is no assertion suite, like Telflo's, replayed automatically on every change. A route edited in January is not checked again against what was expected of it in November. For a security team, that is the difference between a check and a proof.

**Git is a mirror, not the source of truth.** LinkMesh pushes its history to your repository, but Collectors never apply a change made in the repository. To read the repository back, you run an explicit restore from the console. A team whose rule is "nothing reaches production without a reviewed merge request" will have to choose: the console is authoritative, and Git serves as an archive.

**A small vendor, closed software.** OpenSight is legally a sole proprietorship, with a small team around it. That is not a flaw in itself, and the release cadence shows real energy. But in a large organisation, the question will come quickly: what happens if the vendor stops? Without open code, the answer goes through the contract, source code escrow, or the ability to fall back to standard YAML configuration. The fact that LinkMesh generates classic Collector YAML helps a lot here.

**The Community edition runs out quickly.** It is free for up to 25 Collectors, and up to 5 without registration. Beyond that, the [Enterprise edition](https://linkmesh.io/pricing/) costs USD 12.50 per Collector per month, billed annually, with the first 25 still free, and the bill caps at 200 Collectors, USD 26,250 per year at launch pricing. Every pipeline and fleet feature stays in the Community edition. Enterprise adds OIDC SSO and automation with service accounts, including versioned configuration through the API. An organisation that wants to plug in its identity provider and its CI therefore goes through the paid edition from the start.

**Only one validated Collector version.** The [documentation](https://linkmesh.io/docs/concepts/compatibility/) sets a floor at `otelcol-contrib` 0.151.0 and validates a single pinned version, 0.165.0 since 1.501.1, with no upper bound. My 0.161.0 and 0.162.0 Collectors were supported, but the console labelled them "Unvalidated". It is rigorous: 1.501.1 actually moved new Collectors to 0.165.0 to fix a denial-of-service vulnerability. But the platform team follows the vendor's pace. Grafana Alloy is not supported, and the vendor warns that breaking changes can ship in a minor release. Every upgrade, of the server as well as of Contrib, gets tested before it is deployed.

**Alerts have few channels.** They go out by webhook, with a Slack-compatible payload, or by email. For PagerDuty or Teams, you build the bridge yourself.

## What I sent back

After the test, I sent the team written feedback. The strongest part, for me, was the fleet view: seeing at a glance what is running, which Collectors are healthy, how much they process and which versions have known vulnerabilities. Alerts and the audit log make it easy to show how an operations team monitors the fleet and traces a change.

The friction was in building routes. If I could change one thing, I would make the routing canvas the single place where you assemble a route, edit its processors, validate the draft and test it against a sample. The step-by-step dry run is already a good base. I would go as far as running that draft in an isolated Collector, pinned to the target version, with assertions such as "the email is masked" and "the error log is still there". That is the missing link between capture, which LinkMesh does well, and the proof a security team expects.

I also asked a question that comes up in every large organisation: can destination credentials stay in the existing secret manager, with its rotation? The team answered that a credential field can point to an environment variable or a file filled by External Secrets Operator, Vault Agent or the CSI driver, on top of the built-in vault. Native references to Vault or to cloud secret stores are not there yet. The [public documentation](https://linkmesh.io/docs/concepts/destination-secrets/) currently only describes the built-in vault, encrypted at rest: it is something to check in a proof of concept, because rotation must stay where it is already governed.

The answer came the next day, on the day 1.533.1 shipped, with two ideas from my feedback: an MCP server and Collector upgrades from the console. Building a route in one place is on their list. I do not take credit for these features; they were necessarily in progress before my message. But a team that answers within a day, changelog in hand, is a product signal I watch as closely as the features.

I closed that feedback with two ideas that show where I see the category going.

**Telemetry conformance.** The user and group model is already there. Plugging in [OTel Weaver](https://github.com/open-telemetry/weaver) would make it possible to check samples against OpenTelemetry semantic conventions and against the company's own, then give each team a report with specific fixes. The fleet tool would become the place where data quality is measured, not just throughput.

**The distribution.** The fleet tool is also the right place to build the company's Collector distribution. But the official OpAMP Supervisor cannot yet upgrade the Collector binary, and many teams end up writing their own updater. LinkMesh, like others, goes through its own agent. That is the logic I argued for in [the OpenTelemetry control plane I would build](/en/blog/opamp-fleet-management-control-plane/): start from the end-to-end pipeline rather than the agent table, and plan the exit path from day one.

## Where the product is heading

LinkMesh moves fast: [1.533.1](https://linkmesh.io/docs/changelog/server-1.533.1/) came out on 8 December, two weeks after the 1.501.1 I tested. I have not retested it, but the list of new features says where the product is going.

**Operating the fleet itself.** Collector upgrades now run in waves, with a health check between each wave, and the server can also update the LinkMesh agent, provided it is installed on the host. In the version I tested, the Collector version stayed pinned on the host. It is a real step towards what a platform team expects: replacing the binary of three hundred Collectors without spending the night on it.

**The basics of an enterprise product.** 1.533.1 brings two-factor authentication, along with server backup and restore. For a self-hosted tool, these are prerequisites. High availability on MongoDB was already there in the version I tested.

**A read-only MCP server.** LinkMesh now exposes an MCP server whose tools read or simulate, but change nothing: fleet, groups, pipelines, health, alerts and audit. It authenticates with a service-account token, which belongs to the Enterprise edition. It is the counterpoint to Telflo, whose MCP server can push a configuration. I find this choice consistent with its positioning: a production-centric tool has the data an agent needs to diagnose, throughput, errors and queues included. Letting the agent observe and propose, and the human apply, is a cautious way to bring AI into on-call.

In my feedback, I suggested going further in the editor: an assistant that knows the OpenTelemetry documentation for the target Collector version, explains a route, proposes an OTTL change and helps test it. In a tool that already has capture and dry runs, AI would have what it needs to check what it proposes, instead of guessing. The open question is the same as for Telflo: which guardrails will be needed the day the agent is allowed to apply?

## Who it is for

LinkMesh suits a platform team that wants to operate its fleet rather than write files: see throughput, get alerted, route flows between teams, and delegate part of the fleet with fine-grained rights. If your incidents mostly come from Collectors losing data without anyone noticing, that is the problem it addresses.

It will suit you less if you require open code, if Git must remain your source of truth, if you want tests replayed on every change, or if you use Grafana Alloy. Also plan the Enterprise edition budget as soon as SSO, CI or an agent come into play.

## Try it

The Community edition is enough to form an opinion: run the server with Docker, connect three or four Collectors, and watch the topology come alive. You will quickly know whether this flow-centric approach speaks to you more than Telflo's configuration-centric one.

The two tools already outline the two halves of the problem. In the next review, I will close the series with CollectorCtrl, which tries to cover both.
