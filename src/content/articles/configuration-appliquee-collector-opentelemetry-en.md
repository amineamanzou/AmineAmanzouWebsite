---
title: "Which configuration is really running on your Collectors?"
locale: "en"
articleSlug: "configuration-appliquee-collector-opentelemetry"
translationKey: "collector-applied-configuration"
publishedAt: "2027-01-21"
label: "OpenTelemetry / Fleet management"
readTime: "4 min"
excerpt: "The PR is merged, the pipeline is green, and someone asks which version is running on the machines. What my lab taught me about false drift, rollbacks and failure causes that vanish."
heroImage: "/blog/configuration-appliquee-collector-opentelemetry/cover.webp"
heroImageAlt: "The Unreliable Engineer examines a scroll with a magnifying glass, beside two different documents, v12 at 14:05 and v11 at 14:02, and three machines marked with a tick, a cross and a question mark"
pillar: "fleet-management"
intent: "case-study"
primaryQuery: "OpenTelemetry Collector effective configuration"
relatedOffer: "otel_sprint"
seoTitle: "Which configuration runs on your OpenTelemetry Collectors?"
seoDescription: "Requested, applied or failed: what my OpAMP lab shows about false drift, rollback and the age of a Collector’s last answer."
keywords: ["OpenTelemetry Collector", "OpAMP", "effective configuration", "fleet management"]
proofLevel: "lab"
---

You change the configuration of your OpenTelemetry Collectors. The PR is merged, the pipeline is green, the tool says it was sent. Then someone asks you which version is running on the machines.

On paper, you only need to compare two hashes. In December, on my personal fleet management project, that comparison put every Collector that sent back exactly what I had asked for into drift.

## What the Collector sends back

With [OpAMP](https://github.com/open-telemetry/opamp-spec/blob/main/specification.md), an agent can report two different things. The first is a status: here is the hash of the last configuration I received, and I applied it, or I failed. The second is the effective configuration, the document the agent says it is using.

I need both. The status answers my request. The effective configuration tells me whether someone, or something, has changed the result since.

## My first false drift

My server computed two hashes of the same content, with two slightly different recipes. One always wrote the length of the file type, even when it was empty. The other did not. So the two could never match.

The result: an agent that returned the configuration it had received, byte for byte, was marked as drifted. Another part of the same product, which did the right calculation, called it in sync.

A silly bug, easy to fix. But picture the person on call facing a whole fleet in alert when everything is in place. After the second time, nobody looks at that column any more.

## The second one is sneakier

With the official OpenTelemetry Supervisor, comparing bytes does not work at all. The Supervisor adds its `opamp` extension, and the Collector fills in its default values. The document that comes back differs from mine, and the Collector is perfectly fine.

So I changed the rule. When the Collector says it applied my configuration, I check that every component I asked for is there, and that each pipeline has its receivers, its processors in the right order and its exporters. If so, that document becomes my reference. From then on, any change is drift, except after a Collector upgrade, when I take a new reference.

Some values are rewritten at every start, such as a process ID or a local port. I ignore those, unless I set them myself.

And when I have no proof, the state stays pending. Neither green nor red.

<figure>
  <img src="/blog/configuration-appliquee-collector-opentelemetry/asked-or-applied-en.svg" alt="Diagram: the requested configuration goes to the Collector, which returns a status and its effective configuration; depending on the answer, the state is applied, drifted, failed or pending" loading="lazy" />
  <figcaption>Four possible states, depending on what the Collector answered.</figcaption>
</figure>

## A valid configuration can still break at startup

On 23 December, I replayed the whole path on a fresh Docker Compose installation, with two real Collectors and Supervisor 0.165.0.

I sent a configuration that is valid on paper but fails when it starts. The Collector refused it, the previous one came back, and it was still running after a restart. Nothing to complain about there.

Then I looked for the reason it had failed. The Supervisor answers: "Agent exited unexpectedly with exit code 1 while applying configuration". The faulty listen address is not in that message. After the rollback, I could not find it in the Collector’s state, in its log file or in the container logs.

The service was saved, but the cause of the failure was lost. If you rely on rollback as a safety net, plan where you will go to read the error. In my case, that means trying the configuration on a test Collector before sending it.

## The time of the answer matters too

Take an example. You request a change at 14:05. The inventory shows the old version, reported at 14:02. You still do not know what the Collector did with your request.

If the screen does not show that time, you may well redeploy to a machine that has already done the work. So read it next to the version:

<div class="table-scroll" role="region" aria-label="Observed state and action" tabindex="0">

| What I see | What I do |
|---|---|
| Applied, answer later than my request | I move on to the next machine |
| Old version, answer earlier than my request | I wait, or I check the connection |
| Failed, previous version restored | I look for the cause before sending again |
| Applied, then the document changed | I find out who touched the machine |

</div>

## What this does not prove

A Collector can run the right configuration and deliver nothing at all. The destination rejects the data, the queue fills up, and my column stays green. The applied configuration answers one question only. You check that signals arrive on the backend side.

My tests cover version 0.165.0, on a small lab installation. I have not measured how this behaves across hundreds of machines.

If you want to test your own tool, start by sending it a valid configuration whose receiver listens on an address the machine does not have. Look at what it shows, then ask it why it failed.
