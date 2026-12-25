---
title: "Can an SRE agent act in production? Where I draw the line"
locale: "en"
articleSlug: "agent-sre-ecriture-production"
translationKey: "sre-agent-write-access"
publishedAt: "2027-01-28"
label: "Agentic SRE"
readTime: "4 min"
excerpt: "SRE agents no longer stop at investigating: they are starting to act. What Resolve AI has just opened up, what I allow in my own projects, and the guardrails that are not guardrails."
heroImage: "/blog/agent-sre-ecriture-production/cover.webp"
heroImageAlt: "The Unreliable Engineer adjusts his glasses beside a terminal, below three panels: an eye and “READ”, a pencil stopped by a barrier and “WRITE”, a hand holding a key"
pillar: "agentic-sre"
intent: "informational"
primaryQuery: "SRE agent autonomy human in the loop"
relatedOffer: "fractional_lead"
seoTitle: "SRE agents in production: read, write and approval"
seoDescription: "Resolve AI opens write access to production. Permissions, approval, identity, audit log: where I draw the line for an SRE agent, and why."
keywords: ["SRE agent", "agentic SRE", "human in the loop", "remediation"]
proofLevel: "experience"
---

On 14 December, Resolve AI announced that its agent could [act in production](https://resolve.ai/blog/building-agents-you-can-trust-to-act-in-production): AWS, GitHub, Temporal, LaunchDarkly, and any MCP server the team connects. Until now, we mostly asked these agents to investigate and write up a hypothesis.

I have two cases of my own. On my infrastructure, an investigation agent that only has read tools. And in my personal fleet management project, agents that can change a configuration, publish it and deploy it. I did not draw the line in the same place for both.

## What Resolve AI put around it

I have not tested the product; I am relying on their article. The model proposes an action, and deterministic code decides whether it runs, waits for approval or is blocked. A new tool starts out needing approval. An unknown tool is blocked.

Two details stand out. Permissions are checked when someone approves, then once more just before execution. And when an action times out, the record marks it "Unknown" and asks someone to go and look. That is honest: after a timeout, you do not know whether the machine restarted.

They also write that these guardrails do not make the decision right. I would rather read that than a promise of autonomous remediation.

## On my infrastructure: read only

My investigation agent reads ClickHouse, the state of the machines, the health checks and the documentation. It gets 24 tool calls and fifteen minutes. I described [that setup on The Unreliable Engineer](https://theunreliable.engineer/en/blog/timestral-opensre-observability/).

I did not give it write access, for a simple reason: I cannot yet measure whether its diagnosis is right. As long as I do not have that measurement, an automatic fix amounts to betting on a well-written hypothesis.

When the diagnosis is uncertain, the planned next step is a request for more evidence. The step after that, a fix proposed in a reviewed PR, I have only tried on a deliberately reproduced code defect.

## In my project: the agent acts with someone’s rights

For fleet management, I opened up more. An agent can edit a draft, try it, publish it and send it to a real Collector. I had that path validated on a fresh installation on 24 December.

The rules I settled on:

- The agent acts with the rights of the person who connected it, never more.
- Trying, publishing and deploying are three separate permissions.
- If the team requires an approval, it is still required, and an agent never gives one.
- For members, roles, keys and remote commands, it prepares and a person confirms.
- It does not see secrets. It reads `[redacted-1]`, and the value stays where it is.
- Repeating a request whose answer got lost sends nothing more.

That last point comes from the same problem as the "Unknown" above. An agent that got no answer will try again; that is its nature. It has to be harmless.

<figure>
  <img src="/blog/agent-sre-ecriture-production/who-decides-en.svg" alt="Three-level diagram: the agent reads and tries if the person allowed it, it publishes and deploys with a person’s rights and the team’s approvals, and it only prepares access changes that a person confirms" loading="lazy" />
  <figcaption>Three levels of action, three ways to decide.</figcaption>
</figure>

## The guardrail that is not one

Before a deployment, I ask the agent to declare that its user approved this change, after explaining its scope to them. It is useful. It forces the agent to ask.

But my server has no way to check that the conversation took place. The agent may be wrong, or may have heard "yes" a little too fast. So I wrote down in plain words that this declaration guarantees nothing.

What does guarantee something is the set of checks the agent cannot fill in itself: another person’s approval, and a canary imposed by the team above a certain number of machines. Both are off by default: the team has to turn them on.

When a vendor shows you its guardrails, sort them this way. Which ones are in the prompt, and which ones are in the code?

## Where I would start with a client

I would keep the agent read-only long enough to compare its diagnoses with what the team actually found. Then I would open one action at a time, starting with those that are easy to undo, with human approval every time.

To choose that first action, I would ask three questions:

1. Can we roll it back, and have we already done it?
2. How many machines are hit if the agent picks the wrong target?
3. Who sees the action go by, and where?

If one answer is missing, the agent writes the command and someone runs it. It makes for a less impressive demo. At three in the morning, I prefer a command ready to review to a restart I discover in the log.
