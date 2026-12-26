---
title: "Which configuration is really running on your Collectors?"
locale: "en"
articleSlug: "configuration-appliquee-collector-opentelemetry"
translationKey: "collector-applied-configuration"
publishedAt: "2027-01-21"
label: "OpenTelemetry / Fleet management"
readTime: "6 min"
excerpt: "The PR is merged, the pipeline is green, and someone asks which version is running on the machines. False drift, rollbacks and errors nobody can find: how I read a fleet of Collectors with OpAMP."
heroImage: "/blog/configuration-appliquee-collector-opentelemetry/cover.webp"
heroImageAlt: "The Unreliable Engineer examines a scroll with a magnifying glass, beside two different documents, v12 at 14:05 and v11 at 14:02, and three machines marked with a tick, a cross and a question mark"
pillar: "fleet-management"
intent: "case-study"
primaryQuery: "OpenTelemetry Collector effective configuration"
relatedOffer: "otel_sprint"
seoTitle: "Which configuration runs on your OpenTelemetry Collectors?"
seoDescription: "Requested, applied or failed: how to spot real drift with OpAMP, without being fooled by false alarms."
keywords: ["OpenTelemetry Collector", "OpAMP", "effective configuration", "fleet management"]
---

You change the configuration of your OpenTelemetry Collectors, the PR is merged, the pipeline is a lovely shade of green, and then someone asks which version is actually running on the machines. A small silence falls over the room. That is today’s topic: drift detection, meaning how you know whether a Collector is still doing what you asked, or living its own life somewhere out there.

In theory, a fleet management tool with a good interface answers that question in two seconds. In practice, there is a protocol to report the information, OpAMP, and then you need a method to interpret what comes back. I walked into that wall in December on my personal fleet management project: my screen was crying drift about Collectors that were sending me back exactly what I had sent them.

## What the Collector is willing to tell you

When I am in production and I have to step in, I like things to be clear. Having to guess whether something drifted is honestly not what anyone needs at that point. And as luck would have it, the contributors to the [OpAMP](https://github.com/open-telemetry/opamp-spec/blob/main/specification.md) project thought of everything, or nearly.

Roughly speaking, an agent can report two things, if it said it knows how to. First, a receipt: here is the fingerprint of the last configuration I received, and either I am still applying it, or I applied it, or I choked on it. Then its effective configuration, the document it says it is using right now. The first one answers my request, and the second one lets me see whether someone has been there after me.

So you think the matter is settled. You compare what you sent with what comes back, you show green if they match, and you move on. Well, I tried, and it turns out to be a bit more complicated than that.

## The false alarm that wears everyone out

My server was computing two fingerprints of the same content, with two slightly different recipes. One always wrote the length of the file type, even when it was empty, and the other did not. You might as well ask two people to weigh the same cake, one with the plate and one without: they will never agree. The result was that an agent handing my configuration back byte for byte was flagged as drifted, while another part of the same product, which did the maths correctly, found it perfectly in sync.

<figure>
  <img src="/blog/configuration-appliquee-collector-opentelemetry/scene.webp" alt="Two scales hold identical cakes, one on a thick red plate and one directly on the scale. Their needles point in different directions and a red beacon flashes between them." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>The plate just woke up the on-call engineer.</figcaption>
</figure>

The bug is silly and quick to fix. What bothers me is what it does to the person on call. Picture them opening the interface: the whole fleet is on alert, they check, and there is nothing. After the second time they stop looking at that column, and the day a Collector really drifts, it can wave its arms all it wants.

## Comparing bytes, a good idea that isn’t

Even with the maths fixed, there is one case where that comparison cannot work. When you go through the official OpenTelemetry Supervisor, it adds, in my setup at least, its own `opamp` extension to the document, and then the Collector fills in its default values. In the end, what comes back no longer looks much like what you sent, and yet the Collector is fit as a fiddle.

So I had to think about it differently. When you review a configuration by hand, you do not count the bytes, you look for everything you asked for. That is what I do now: once the Collector reports that it applied my version, I check that I can find every component, and that every pipeline has its receivers, its exporters and its processors, with the processors in the right order. The check only means something on a document that came with that report or after it, never on the one from before the request. And if it does not come, do not wait for ever: an OpAMP agent is allowed not to resend what has not changed, and the server can ask it for a full report (that is the `ReportFullState` flag). If everything is there, I keep that document as my reference photo, and whatever moves compared with the photo is drift.

There is another limit, and I would rather say it: the check looks at presence and order, not at every value. If an exporter comes back with a different address in the very first document, it goes into the photo with the rest. My server counts it as a rewritten value, but it does not call it drift. And an extra component goes into the photo too, since the Supervisor adds one. So for an address or a limit that really matters, or to be sure nothing invited itself in, open the effective configuration and read it before you trust the green.

There are two subtleties, though. When the Collector changes version, I take a new photo, since its default values may have moved along with it. A change slipped in at the same moment goes in too, so look at the difference before you accept it. And some values are rewritten at every start, typically a process number or a local port, so I ignore them unless I was the one who set them.

And when I have no evidence, I leave the state as pending. A screen that admits it does not know, I can live with. A screen that shows green out of politeness, much less.

<figure>
  <img src="/blog/configuration-appliquee-collector-opentelemetry/asked-or-applied-en.svg" alt="Diagram: the requested configuration goes to the Collector, which returns a status and its effective configuration; depending on the answer, the state is applied, drifted, failed or pending" width="1600" height="900" loading="lazy" />
  <figcaption>Four possible states, depending on what the Collector answered.</figcaption>
</figure>

## The day the Collector says no

On 23 December 2026, I replayed the whole path on a fresh installation, with two real Collectors and Supervisor 0.165.0. I sent a configuration that looks impeccable on paper but blows up at startup, just to see how they would all react. And hats off to the rollback: the new version is refused, the previous one takes its place back, and it was still running after a restart. That is my test, not a guarantee: a "failed" status that carries your version’s fingerprint says that version did not go through, not that the old one is running. Before you breathe out, look at the effective configuration and, if the agent reports it, the health status, and at the time of each: only what was reported after the failure counts. An older document shows the old version even when the Collector is down. And if nothing newer arrives, which is allowed when nothing has changed from the agent’s point of view, ask it for a full report and read that one. Above all, look at how long the Collector has been running: a Supervisor can repeat the last document it knows.

Then I wanted to know why it had failed, and that is another story. The Supervisor answers "Agent exited unexpectedly with exit code 1 while applying configuration". In other words, it did not work because it did not work. The faulty listen address is not in that message, and once the rollback was done I looked for it in the Collector’s state, in its log file and in the container logs, and never found it.

So the service is up, but the investigation starts again with an exit code as its only clue. If rollback is your safety net, ask yourself now where you will read the error the day you fall into it. In my case, that means trying the configuration on a test Collector before sending it to the others.

## Check the clock before you panic

Imagine you ask for a change at 14:05 and the inventory still shows the old version. The temptation is to launch the deployment again. But how old is that information? If the Collector last checked in at 14:02, it was describing the world before your request. It may have done the job since then, and simply not had a chance to tell you.

That is why I want to see the time of the answer right next to the version, and why I always start with it. I mean the time this status or this document was reported, not the last time the machine showed a sign of life: a Supervisor can keep answering while its Collector is down. And I compare two times taken on the same clock, the server’s. If the answer is more recent than my request, says it was applied and carries the fingerprint of the configuration I asked for, the request went through. I still have to check the effective configuration, as described above, and then I move on to the next machine. If it only says the change is under way, that is neither a success nor a failure, and I leave the state as pending. If the answer is older than my request, I wait a little, and if that drags on, I go and look at the connection. And if it is recent but carries another fingerprint, it is about another configuration. I wait for the next one, and if the fingerprint still does not change, I check what my server is really offering that Collector: my request may never have left, or another one replaced it.

One trap remains, going back to a configuration you have already sent. If your server computes the fingerprint from the content alone, it is the same as the first time, and an old success that arrives late looks exactly like the one you are waiting for. The receipt tells you which configuration it is about, not which rollout. To tell them apart, you can add the deployment number as a comment in the configuration, and the fingerprint then changes with every rollout, if your server computes it on the raw text. Check that once. Otherwise, leave the state as pending until you have seen the effective configuration move from one to the other. And if this Collector never ran the other one, because it was offline or refused it, nothing will move: ask it for a full report after your request, and read that one. It will tell you what is running, not whether your last rollout arrived: only a fingerprint specific to each rollout can show that.

A failure reads by the same rule. Too old, it is about an earlier request. Recent but with another fingerprint, another configuration failed, and I check what my server is offering. Whenever the failure is recent, I first check that the Collector really went back to its previous version and that it is healthy. Then I resist sending the same thing again and hoping for a miracle, and I look for the cause. And then there is the most annoying case, the one where the configuration was applied and then changed all by itself. Well, by itself... There is usually someone or something behind it, and off I go looking for them.

In my view, that is what a fleet management interface is for. OpAMP brings the mail, and the screen should save you from opening every envelope in the middle of the night to find the one that concerns you.

## Before closing the ticket

There is one check left, and it is easy to forget when everything is green: is the data arriving? A Collector can run with exactly the right configuration while the destination rejects everything it sends and its queue quietly swells. So I always finish on the backend side, to see whether the signals I have just touched, coming from that Collector and dated after the change, are really there.

If you want to test your own tool, I have a little exercise for you. On a single test Collector, never on production, since nothing guarantees that your tool rolls back, send it a configuration that is valid on paper, with a receiver plugged into a pipeline and listening on an address the machine does not have, and look at what it shows. Then ask it why it failed. If it comes up with the faulty address, hold on to it.
