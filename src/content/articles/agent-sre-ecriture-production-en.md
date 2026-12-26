---
title: "Can an SRE agent act in production? Where I draw the line"
locale: "en"
articleSlug: "agent-sre-ecriture-production"
translationKey: "sre-agent-write-access"
publishedAt: "2027-01-28"
label: "Agentic SRE"
readTime: "6 min"
excerpt: "SRE agents no longer stop at investigating: they are starting to act. What Resolve AI has just opened up, what I allow in my own projects, and the cardboard guardrail I found at home."
heroImage: "/blog/agent-sre-ecriture-production/cover.webp"
heroImageAlt: "The Unreliable Engineer adjusts his glasses beside a terminal, below three panels: an eye and “READ”, a pencil stopped by a barrier and “WRITE”, a hand holding a key"
pillar: "agentic-sre"
intent: "informational"
primaryQuery: "SRE agent autonomy human in the loop"
relatedOffer: "fractional_lead"
seoTitle: "SRE agents in production: read, write and approval"
seoDescription: "Resolve AI opens write access to production. Permissions, approval, identity, audit log: where I draw the line for an SRE agent, and why."
keywords: ["SRE agent", "agentic SRE", "human in the loop", "remediation"]
---

Would you let an AI agent restart a production service while you sleep? Until now the question was fairly comfortable, since we mostly asked SRE agents to play detective and write up a hypothesis. Then on 14 December 2026, Resolve AI announced that theirs could [act in production](https://resolve.ai/blog/building-agents-you-can-trust-to-act-in-production): AWS, GitHub, Temporal, LaunchDarkly, and any MCP server the team cares to plug in.

I have one of each myself. On my infrastructure, an investigation agent that may look but not touch. And in my personal fleet management project, agents that can change a configuration, publish it and deploy it. Why one and not the other? That is what I will try to explain here, along with the question that matters to me at the end: what would I open up first at a client’s?

## What Resolve AI put around its agent

In their setup, the model proposes an action, and deterministic code, which is to say dull and predictable code, decides whether it runs, waits for approval or is blocked. A new tool starts out waiting for approval, and an unknown tool is blocked. So far, so healthy.

What I like most are two details. Permissions are checked when someone gives their approval, then once more just before execution, in case the rights changed in between. And when an action runs past its deadline, the log marks it "Unknown" and asks a human to go and look. I find that honest, a tool that admits it does not know. After a timeout, the machine may have restarted, or it may not have, and the worst option would be to toss a coin.

And props to them, they say in so many words that all these guardrails do not make the decision right. I would rather read that than a promise of autonomous remediation with glitter on top.

## On my infrastructure, it looks and it explains

My investigation agent reads ClickHouse, the state of the machines, the health checks and the documentation. It gets 24 tool calls and fifteen minutes, a bit like a contestant on a cooking show, and at the end it serves a diagnosis. I described [that setup on The Unreliable Engineer](https://theunreliable.engineer/en/blog/timestral-opensre-observability/).

Why does it stay read-only? Because I cannot yet measure whether its diagnosis is right. A model writes well, and it still writes well when it is talking nonsense. If I hand it the keys today, I am betting my production on the quality of its prose.

So when it has doubts, the planned next step is for it to go and fetch one more piece of evidence. The step after that would be a fix proposed in a PR, reviewed by someone. For now I have only tried it on a code defect reproduced on purpose, so as to climb one rung at a time.

## In my project, it borrows someone’s badge

For fleet management, I opened up a lot more. An agent can edit a draft, try it, publish it and send it to a real Collector, and I had that path validated on a fresh installation on 24 December 2026.

What makes it acceptable to me is that the agent has no superpowers of its own. It works with the badge of the person who connected it, and if that badge does not open a door, the agent waits outside like everyone else. Trying, publishing and deploying are three separate permissions, so you can very well keep an agent that prepares everything and stops right before the button. And if the team requires an approval, it is still required, and an agent never gives one. Otherwise we might as well hand it the rubber stamp too.

There are also things I do not want to see go off on their own. Typically, as soon as members, roles, keys or remote commands are involved, the agent prepares the ground and a person confirms. As for secrets, it reads `[redacted-1]`, and the real value stays where it is.

And then there is the case of the lost message. An agent that got no answer will try again, it is in its nature, it is stubborn. So I made sure that repeating a request whose answer got lost sends nothing more. Deep down it is the same problem as Resolve AI’s "Unknown", seen from the other end of the pipe.

<figure>
  <img src="/blog/agent-sre-ecriture-production/who-decides-en.svg" alt="Three-level diagram: the agent reads and tries if the person allowed it, it publishes and deploys with a person’s rights and any approvals the team has enabled, and it only prepares changes to members, roles and keys and remote commands, which a person confirms" width="1600" height="900" loading="lazy" />
  <figcaption>The more an action commits the team, the more a person steps in.</figcaption>
</figure>

## The cardboard guardrail

I have to tell you about one of my own guardrails, because it looks sturdier than it is. Before a deployment, I ask the agent to declare that its user approved the change, after explaining its scope to them. It is useful, it reminds the agent to ask. But my server has no way of knowing whether that conversation took place. The agent may have heard "yes" where the person was saying "yes, hang on".

<figure>
  <img src="/blog/agent-sre-ecriture-production/scene.webp" alt="A robot grins beside a bent cardboard guardrail taped to the edge of a drop in front of a server rack. At right, the bearded engineer looks sideways with his arms crossed." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>There was tape left. That should do it.</figcaption>
</figure>

In the end, what I rely on are the checks the agent cannot fill in for us: another person’s approval, and a canary imposed by the team above a certain number of machines. Both are off by default, though, and it is up to the team to turn them on. A seat belt still has to be buckled.

So when a vendor unrolls its list of guardrails, ask a very simple question: which ones are in the prompt, and which ones are in the code? House rules pinned up at the entrance are nice, but I sleep better when there is also a lock.

## Where I would start with a client

I would start by leaving the agent read-only and setting up its evaluation, a bit like a probation period with proper follow-up. After each incident, you compare its diagnosis with what the team actually found, and you keep a record of what it looked at, what it missed, and the cause you ended up confirming.

It is a very good way to gather evidence, and that evidence serves twice. First to improve the agent, because a wrong diagnosis often shows you the context or the tool it was missing. Then to trust it little by little, on the strength of what it has already got right in your environment, much as you would with someone new on the team. And when somebody asks why you are letting it go further, you have a file to show them.

From there, I would open one action at a time, starting with those that are easy to undo, with human approval every time.

And to choose the very first one, I would ask the questions we usually ask after an incident, only before it. Do we know how to roll back, and has anyone done it for real, or is it just written down in a wiki? If the agent picks the wrong target, does it hit one machine or the whole fleet? And who sees the action, at the moment it happens?

If one answer is missing, the agent writes the command, and someone reviews it and finds the answer before running it. It makes for a less dazzling demo, I grant you. But at three in the morning, I prefer a command ready to review to a restart I discover in the log.
