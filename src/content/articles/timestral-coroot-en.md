---
title: "I added Timestral to Coroot’s benchmark. Would you wake me at 4:00 or 4:48?"
locale: "en"
articleSlug: "timestral-coroot"
translationKey: "timestral-coroot"
publishedAt: "2027-02-18"
label: "SRE / Alerting"
readTime: "7 min"
excerpt: "Two alert rules, the same incident and 48 minutes between pages. You’re on call while I walk you through my experiments with Timestral on a CPU."
heroImage: "/blog/timestral-coroot/cover.webp"
heroImageAlt: "The Unreliable Engineer picks up a yellow phone between two alarm clocks ringing at 4:00 and 4:48."
pillar: "reliability"
intent: "case-study"
primaryQuery: "Timestral anomaly detection Coroot"
relatedOffer: "diagnostic"
seoTitle: "Testing Timestral on a CPU in Coroot’s alerting benchmark"
seoDescription: "I tried Timestral-28M on Coroot’s 31 scenarios. Replay the latency spikes, decide when you’d page the on-call engineer and compare your call with mine."
keywords: ["Timestral", "Coroot", "p99 latency", "on-call", "anomaly detection"]
proofLevel: "lab"
---

Offer me an extra 48 minutes of sleep when I’m on call and I’ll take them. Tell me customers spent those 48 minutes struggling to place an order and I’d quite like to know who configured that alert.

Well, I did. I also configured the one that calls 48 minutes earlier.

I came across [Coroot’s benchmark](https://anomaly-detection.coroot.com/). They put statistical rules and AI models in front of response time charts and asked a question I love. Would you wake someone up right now?

I grabbed [their code](https://github.com/coroot/anomaly-detection) and added Timestral, a forecasting model from Mistral. The version [I proposed to Coroot](https://github.com/coroot/anomaly-detection/pull/2) runs on a CPU and gets **27 of the 31 scenarios right, without a single false page**. The two rules fighting over my 48 minutes of sleep came out of my own experiments afterwards.

## Here, take the pager

You’re looking after a web app. Line up a hundred requests from fastest to slowest and on a normal day the 99th takes about 240 milliseconds. That’s your p99. You get a fresh reading every 15 seconds.

It goes up, comes back down. Six minutes later, there it goes again. If you’ve ever had a ticket titled “Intermittent slowness” with a screenshot of a perfectly healthy application attached, you know the drill.

Move along the chart and stop at the minute you’d call me.

<figure>
  <div data-timestral="spikes">The spikes come six minutes apart. Coroot would page between minutes 98 and 116. My rules page at 101 and 149.</div>
  <figcaption>Highest of the four p99 readings each minute, rounded to the nearest millisecond. Coroot’s synthetic <a href="https://github.com/coroot/anomaly-detection/blob/2084eff9850dfc9587e7680d380db48103d26616/data/manifest.json">growing spikes scenario</a>. Chart and experiments by me.</figcaption>
</figure>

Coroot built 31 scenarios, each two and a half hours long. In 13 of them you should call. In the other 18, please let me sleep. They even recorded when they’d have made the call for each incident. The score only looks at whether the phone rang at least once.

So if you call at minute 149 of a 150-minute test, you get the point. You’ve even got time to leave a voicemail.

## Where Timestral fits in

[Timestral-28M](https://huggingface.co/mistralai/Timestral-28M) has 28 million parameters. Give it a sequence of numbers and it’ll give you a range of likely values for what comes next. I ran it locally on a single CPU thread, without a GPU or any training on these series.

To plug it into the benchmark, [I wrote a small Python script](https://github.com/coroot/anomaly-detection/pull/2/files). I load the model once, feed it the same series the other detectors get and write my yeses and nos in the format Coroot expects. That’s 91 decisions per chart, from minute 60 to minute 150, or 2,821 in all. I leave the scoring to their code.

Every minute, Coroot hands me the last hour of readings. Say it’s 10 am. I show Timestral what happened between 9 and 9:30 and ask it to forecast through to 10. I already have the answer. I’ve hidden it from the model. At 10:01 I slide the whole thing forward a minute and start again.

For each of the four readings in the last minute, I check whether the actual p99 went over the upper bound forecast for that instant. I used the 99th percentile. Two 99s in one paragraph, very helpful of me. The first is about user requests. The second is about what the model expects to see on the chart.

In my pull request, every available reading that minute has to clear its own bound. No readings, no signal. Coroot then waits for three consecutive yeses, its three-minute hold.

Go back to minute 99 on your chart. You see the highest of the four readings, 1,786 milliseconds. My script sees all four. Rounded to the nearest millisecond, that’s 1,786, 1,664, 1,640 and… 268. The first three clear their bounds. The last one is back to normal. **I haven’t even got my first yes.**

## What if I hide just one minute?

I also tried giving it 59 minutes to predict one. It stayed quiet on all 18 scenarios where it should have. It stayed quiet on the other 13 as well. I’d reinvented airplane mode.

<figure>
  <div data-timestral="split">Requiring every available reading gives 18/31 for 59/1, 26/31 for 45/15, 27/31 for 30/30 and 26/31 for 15/45. At 30/30, requiring only half catches two more incidents and adds one false page.</div>
  <figcaption>My eight runs on <a href="https://github.com/coroot/anomaly-detection/tree/2084eff9850dfc9587e7680d380db48103d26616/data">Coroot’s 31 series</a>. Same model and three-minute hold throughout. Results computed in advance.</figcaption>
</figure>

I started with 30/30. Now try 15/45 and require only half the readings to clear their bounds. You’ve beaten my pull request. That’s 28/31 with no false pages and five first pages in the window, against just one with my 30/30 rule. I picked the model size, split and rule after looking at the scenarios, so my 27/31 is an open-book score.

In the pull request I catch nine incidents out of thirteen. I miss the growing spikes you just saw, a service flipping between fast and slow, a spike followed by a sustained slowdown and a case where half the fleet is struggling.

In [the November benchmark](https://github.com/coroot/anomaly-detection/tree/2084eff9850dfc9587e7680d380db48103d26616), Coroot’s `burn_rate` rule already scores 30/31. It looks at the share of readings over one second in both the last five minutes and the last hour. One second happens to be a handy threshold here. Incidents go above 1.3 seconds and quiet scenarios generally stay under 400 milliseconds.

What kept me tinkering was those spikes. Individually, each one is polite enough to stop before I call. Put them all together and I start to get nervous.

## I finally got 31/31

This is where we leave the pull request behind. I tried 404 variations on those same charts. Combining deviations from the forecast with time spent above one second eventually got me all 31 points.

Of the thirteen incidents, how many did I page for within the window Coroot suggested?

One.

Ten times I call too early, sometimes by two minutes, sometimes by twenty-seven. Twice I call too late, including your chart at minute 149.

I froze that rule and had Coroot’s generator run through the same 31 scenarios ten more times with different noise. I got 295 out of 310, two false pages and thirteen missed incidents.

I started again with two questions. Over the last five minutes, did at least half the readings exceed both one second and Timestral’s forecast median? And if the app recovers between spikes, are the spikes getting worse?

For the second one I add up the excess above one second for readings well outside the forecast. I need at least two separate episodes and I compare the last ten minutes with the previous ten. Either rule can give me a yes.

This time I get my first yes at minute 99. At 100 and 101 response times are back down, but the earlier spikes are still in my twenty-minute window. The phone rings. **Minute 101 instead of 149**, right inside Coroot’s suggested window of 98 to 116. Both rules score 31/31, but this time eleven of the thirteen first pages land in the window.

## What if I take Timestral out?

I tried 549 variations on 155 series to pick that second combination. Then I froze it and tested it on 310 fresh runs. All 310 decisions correct. Of the 130 incidents, I paged within the window 115 times, ten times too early and five times too late.

By this point I’d added so many rules I was starting to wonder whether Timestral still had a job. So I took out the conditions that used its forecasts and left everything else alone.

I still catch all 130 incidents. I still get 115 first pages in the window. And I pick up ten false pages, every single one on the same scenario.

At night there’s so little traffic that the p99 is pretty much the slowest request. One reading in four lands between a second and a second and a half. It does that all night. You could spend hours looking for what changed.

Nothing.

Across ten runs of that same scenario, taking the forecast into account would have saved me ten trips out of bed. For a model that small running on a CPU, I find that seriously impressive. Most of the improvement in timing came from the rule I wrote. I didn’t try retuning the version without the model to see if it could do as well.

## I still managed to get paged by a single data point

I took out fifteen minutes of readings and left a single point at a second and a half. It accounts for 100% of the readings available over five minutes. A minute later the window slides along and the point is still there. Another minute, same again. Three yeses.

<figure>
  <img src="/blog/timestral-coroot/scene.webp" alt="The Unreliable Engineer inspects three photos of the same red dot with a moustache under a magnifying glass." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>I have three witnesses. They all have exactly the same moustache.</figcaption>
</figure>

So I started requiring at least 80% of the expected readings to be present. Over five minutes that’s sixteen readings out of twenty, whatever their value. My witness with the moustache is free to go.

I tried it on 40 series, 20 of them with an incident, removing 30% of readings at random. At 80% coverage I miss thirteen of the twenty incidents and get no false pages. At 50% I miss four and get two false pages. Which would you pick for your team?

Getting paged over a single data point took me back to [a week on call at Orange](/en/blog/reduce-alert-fatigue/) when logs got me out of bed every morning at 4 am. The 4 am on the cover really happened. The 4:48 is there to give you a feel for the gap.

However much I vary the noise, I’m still playing out the same 31 stories from Coroot’s generator. I still need to see how this holds up on real incidents.

When I hook this up to an application, I already know which chart I’ll ask the team for. The last incident where the customer called first. What minute would my alert have fired? Before their call, or after?

<link rel="stylesheet" href="/blog/timestral-coroot/replay.css" />
<script type="module" src="/blog/timestral-coroot/replay.js"></script>
