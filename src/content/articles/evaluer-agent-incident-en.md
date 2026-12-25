---
title: "Evaluating an incident agent: every check is green, and I do not know if it is right"
locale: "en"
articleSlug: "evaluer-agent-incident"
translationKey: "evaluate-incident-agent"
publishedAt: "2027-02-11"
label: "Agentic SRE / Evaluation"
readTime: "4 min"
excerpt: "My investigation agent stays within budget, cites its sources and finishes its work. On the quality of the diagnosis, my evaluation answers \"not evaluable\". Here is why I wanted it that way."
heroImage: "/blog/evaluer-agent-incident/cover.webp"
heroImageAlt: "The Unreliable Engineer shrugs between six green ticks and three yellow question marks, above a citation [8] pointing at nothing"
pillar: "agentic-sre"
intent: "informational"
primaryQuery: "incident response agent evaluation"
relatedOffer: "fractional_lead"
seoTitle: "Evaluating an incident agent: what you can and cannot measure"
seoDescription: "Six mechanical checks, three dimensions that cannot be assessed: how I evaluate an SRE investigation agent without mistaking execution for a good diagnosis."
keywords: ["SRE agent", "evaluation", "incident response", "OpenSRE"]
proofLevel: "lab"
---

On 21 October, my investigation agent finished its daily review. 21 tool calls, within budget, with references to its observations. I ran the evaluation: six checks, six times "pass".

And three lines marked "not evaluable": the right scope, the quality of the diagnosis, the application’s return to normal. The three I care about most.

## What I can check with code

The agent is [OpenSRE](https://github.com/Tracer-Cloud/opensre), connected to my infrastructure with read-only tools. I described [the setup here](https://theunreliable.engineer/en/blog/timestral-opensre-observability/). After each investigation, a script goes back over the receipts and the traces. No model takes part in this score.

<div class="table-scroll" role="region" aria-label="Mechanical checks on the agent" tabindex="0">

| Check | What it verifies |
|---|---|
| Execution | The investigation ran to the end |
| Budget | At most 24 calls and 15 minutes |
| Context and evidence | At least one context read and one available observation |
| Citations | Every reference points to a result that exists |
| Trace | What was stored matches what was captured |
| Model | The answers do come from the intended model |

</div>

These checks are dumb, and they are useful. They catch an agent that stops halfway, invents a reference or burns through its budget.

## The citation trap

Take the citation check. The agent writes that the job queue is stuck and cites call number 8. My script verifies that call number 8 exists and returned something.

It does not verify that call number 8 is about the job queue. Nor that the figures support the sentence. A report with fifteen valid references looks serious, and it can say anything at all.

So I wrote the limit into the score itself: the references exist, which does not prove that they support the claim. Whoever reads the score reads that sentence too.

## Why "not evaluable" rather than zero

I could have asked a model to grade the diagnosis. It would have given me a number, and I would have ended up putting it in a chart.

To know whether a diagnosis is right, I need the true cause, established by someone other than the agent. For these investigations, I did not have it. So the script says so, with the reason: execution is not enough.

I have no overall score either. An average of six greens and three unknowns would give a nice number, and would hide the three unknowns.

<figure>
  <img src="/blog/evaluer-agent-incident/what-is-proven-en.svg" alt="Two-column diagram: on the left six mechanical checks that passed, on the right three dimensions that cannot be evaluated, the scope, the quality of the diagnosis and the application’s recovery" loading="lazy" />
  <figcaption>What the evaluation proves, and what it leaves open.</figcaption>
</figure>

## Missing data stays missing

Another detail changes how you read this. If the trace is incomplete, the check does not fail and does not pass. It says that evidence is missing.

The same goes for cost: when the number of tokens is not reported, it stays empty. Put a zero there instead, and your agent becomes free in the dashboard.

Storing the scores follows the same idea. My script reads back what it has just written to Langfuse before announcing that it is published. A successful HTTP response is not enough for me.

## What it forbids

In my workflow, no diagnosis triggers a code change by itself, even when every mechanical check passes.

That is also why this agent keeps read-only tools. I explained [where I draw the line](/en/blog/agent-sre-ecriture-production/) when you want to let it act.

## Next: cases whose answer I know

To grade the diagnosis, I need a corpus. I have planned 32 cases, 24 for tuning and 8 set aside, with a cause validated independently of the agent. And one rule: nothing learned after the incident may be left lying around in what we give it, or it reads the answer.

That corpus has not been built yet. Until it exists, I announce no success rate.

If a vendor shows you a percentage of correct diagnoses, ask three things: how many cases, who established the true cause, and what happens to the score when the agent says it does not know. You can put the same questions to your own agent. As for me, I do not have a good answer to the second one yet.
