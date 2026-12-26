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
---

On 21 October 2026, my investigation agent finished its daily report. 21 tool calls, within budget, with references to its observations, in short, a model student. I run the evaluation, and it scores six checks out of six. I could have taken a screenshot and gone to show off on LinkedIn.

But just below, there are three lines marked "not evaluable": whether it looked in the right place, whether its diagnosis is right, and whether the application went back to normal. In other words, everything I care about. So today we are going to talk about evaluating SRE agents: what you can measure with a simple script, and how to get closer to the awkward question, whether the agent is right.

## What a script can do

The agent is [OpenSRE](https://github.com/Tracer-Cloud/opensre), plugged into my infrastructure with read-only tools, and I described [the setup here](https://theunreliable.engineer/en/blog/timestral-opensre-observability/). After each investigation, a script goes over the receipts and the traces. There is no model in there, just good old code that always gives the same answer to the same question.

It starts with very down-to-earth things. Did the investigation reach the end, and did it fit within its 24 calls and fifteen minutes? Then it checks that the agent read at least one piece of context and came back with an observation, to be sure that it at least got out of its armchair. Next it takes each reference cited and checks that it points to a result that exists. And finally, it makes sure that the recorded trace matches what was captured, and that the answers really come from the intended model.

It is as basic as it gets, and it earns its keep. An agent that stops halfway, pulls a reference out of a hat or burns through its budget gets caught.

## The citation that looks serious

Where you need to be careful is with citations. Say the agent writes that the job queue is stuck, and cites call number 8. My script looks up call number 8, it exists, it returned something, and there you go, green stamp.

But was call number 8 about the job queue? Do the numbers agree with the sentence? The script has no idea. It is like a student essay with fifteen footnotes: it is impressive, and someone still has to open the books.

So I wrote that limit straight into the score. It states that the references exist, and that this is not enough to say they support the claim. That way, whoever reads the score also reads the instructions.

## Resisting the lure of the number

I could have asked another model to grade the diagnosis. It would have come up with an 8 out of 10 with incredible poise, and I would have ended up putting it on a chart.

But to know whether a diagnosis is right, you need to know the real cause, and it has to have been established by someone other than the agent. On these investigations, I did not have it. So the script simply says so, and gives the reason.

Same thing for the overall score, I chose to do without. If you average six greens and three question marks, you get a very pretty score, and the three question marks get swept under the carpet. And that is exactly where I want people to look.

<figure>
  <img src="/blog/evaluer-agent-incident/what-is-proven-en.svg" alt="Two-column diagram: on the left six mechanical checks that passed, on the right three dimensions that cannot be evaluated, the scope, the quality of the diagnosis and the application’s recovery" width="1600" height="900" loading="lazy" />
  <figcaption>Six checks validated by code, and three questions still waiting for their answer.</figcaption>
</figure>

## A gap stays a gap

I tried to keep that logic everywhere. When the trace is incomplete, the check answers that it is missing evidence, and leaves it there. When the number of tokens is not reported, the cost box stays empty, because if you put a zero instead, your agent becomes free in the dashboard. It is the best FinOps optimisation in the world, until the bill arrives.

And when my script records the scores in Langfuse, it reads them back before announcing that they are published. A correct HTTP response is the server telling you "got it". I prefer to go and look in the letterbox.

For as long as we are at this stage, no diagnosis triggers a code fix on its own in my workflow, even with every light on green. That is also why this agent keeps read-only tools, and I explained [where I draw the line](/en/blog/agent-sre-ecriture-production/) when you want to let it act.

## Next: a real exam

To be able to grade the diagnosis, I need incidents whose answer I already know. I have planned 32 cases, 24 to tune the agent and 8 that I keep under lock and key, each with a cause validated without it. The trickiest part will be to leave nothing dated after the incident lying around in what it is given to read, including a ticket completed afterwards. Otherwise we are slipping it the answer sheet along with the questions, and it will get full marks without having understood a thing.

<figure>
  <img src="/blog/evaluer-agent-incident/scene.webp" alt="A small green robot grins behind a school desk and holds up an exam marked 20/20 in red. A yellow answer sheet with green checkmarks sticks out from behind the exam." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>It didn’t even have to study.</figcaption>
</figure>

That set still has to be built, and I will talk about a success rate the day it exists. In the meantime, if a vendor proudly shows you its percentage of correct diagnoses, ask how many cases it was run on, who established the real cause, and what happens to the score when the agent answers "I do not know". Ask yourself the same questions about your own agent. For me, it is the second one that makes me sweat.
