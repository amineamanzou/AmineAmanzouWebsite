---
title: "NIS 2: what can you say about an incident after 24 hours?"
locale: "en"
articleSlug: "nis2-incident-24-heures"
translationKey: "nis2-incident-notification"
publishedAt: "2027-02-04"
label: "Observability / Security"
readTime: "5 min"
excerpt: "France’s law transposing NIS 2 was published on 24 December 2026. It provides for a first notification within 24 hours. Here is what your telemetry must be able to tell by then."
heroImage: "/blog/nis2-incident-24-heures/cover.webp"
heroImageAlt: "The Unreliable Engineer, wearing a headset, points to a timeline marked 24 H, 72 H and 1, with two question marks, beside a clock and the words NIS 2"
pillar: "observability"
intent: "informational"
primaryQuery: "NIS 2 incident notification 24 hours"
relatedOffer: "diagnostic"
seoTitle: "NIS 2: preparing for the 24-hour incident notification"
seoDescription: "24 hours, 72 hours, one month: what NIS 2 incident notification asks of your telemetry, and an exercise to check that you can answer."
keywords: ["NIS 2", "incident notification", "observability", "France"]
proofLevel: "documentation"
---

It’s official: France’s law transposing NIS 2 has passed. It was adopted on 15 December 2026 and [published in the Journal officiel on the 24th](https://www.senat.fr/dossier-legislatif/pjl24-033.html), a lovely present under the tree, and it contains a deadline that directly concerns production teams: for a significant incident, a first notification has to be sent to ANSSI, the national cybersecurity agency, within 24 hours.

I leave the legal analysis to the people who do that for a living. What interests me is the team that finds itself with this stopwatch on the table. After 24 hours, what do your logs, your metrics and your traces let you state without crossing your fingers behind your back? That is what we are going to look at, and at the end I suggest a one-hour exercise to find out before you need to.

## Three appointments with ANSSI

[The directive](https://eur-lex.europa.eu/eli/dir/2022/2555/oj) describes a notification in three stages, which [article 19 of the French law takes up](https://www.senat.fr/leg/tas26-045.html) for significant incidents. The first two stopwatches start when you become aware of the significant incident, so usually at the worst possible time.

Within 24 hours, you are asked for an early warning: does it smell unlawful or malicious, and could it spill over outside France? Within 72 hours it gets more serious: you update what you said in the early warning, and you give an initial assessment covering severity, impact and indicators of compromise if you found any. And no later than one month after that second notification, you hand in the final report: the detailed description with severity and impact, the type of threat or the probable cause, the measures taken and those still under way, and the effects outside France if there are any. If the incident is still in extra time at the end of that month, you send a progress report, and the final one is due within one month of the incident being handled. And at any point, ANSSI can ask you for a status update.

And 24 and 72 hours are limits, not appointments. The law asks for both "without undue delay", so if you know after three hours, you do not wait for the twenty-third. And if you are a trust service provider (electronic signatures, certificates, timestamps) and the incident affects those services, the second notification is due within 24 hours too, not 72.

ANSSI may not be the only one to tell. When a significant incident directly affects the recipients of your services, the same article asks you to warn them too, without undue delay.

All of this applies if your organisation is one of those the law covers, mostly the ones it calls "essential" or "important". Around 15,000 are expected in France, across 18 sectors. If you are not one of them, a customer who is may still ask you to warn them quickly, so read your contract again. And banks and other financial entities covered by DORA report their incidents under that regulation.

As I write this, at the end of December 2026, decrees are still to come to spell out the procedure and the severity criteria. Check where they stand, and from when the duty applies to you, before you carve a process in stone. For cloud, data centres, CDNs, DNS, managed services or trust services, among others, the cases where an incident is significant are already set at European level, by [Implementing Regulation 2024/2690](https://eur-lex.europa.eu/eli/reg_impl/2024/2690/oj).

I also looked for a list of logs to keep. I did not find one in the law or the directive, and the decrees may still add one. But for those same providers, the implementing regulation already has one, in point 3.2 of its annex. Where appropriate, logs must cover, among other things, network traffic, changes to accounts and permissions, access and authentication, the activity of administrator accounts, and anything touching critical configuration and backup files. It also asks for a retention period set in advance, logs that are backed up and protected, and clocks that are synchronised as far as possible.

And if personal data is affected, the GDPR comes on top of that. It does not have to have gone walkabout: an accidental deletion, an alteration, or someone reading what they had no business reading counts too. What comes next depends on your role. If you are the one deciding why and how that data is used, you document the breach in every case, and you notify your authority, the CNIL in France, as soon as possible and within 72 hours of becoming aware of it (beyond that, you have to explain the delay), unless the breach is unlikely to put the people concerned at risk. If the risk is high, you must in principle tell them too, without undue delay. And if you process that data on behalf of a customer, the customer is the one you inform, without undue delay, and they decide what to do next with their authority.

## The first night

The first question to land is: outage or attack? And it hurts straight away. I have been in situations where the monitoring could not tell. You have curves, you have alerts, you even have very pretty colours, and you still do not know whether it is a disk or a person.

Then you are asked how long it has been going on. The reflex is to give the time of the alert. But the alert is when you found out, and the incident did not necessarily wait for you to begin. So you need to be able to follow the thread back, and for that you need to have kept the spool, meaning enough history.

And then someone from the business turns up wanting to know which customers are affected. A global error rate is no help at all there. 2% of errors can be everyone a little bit, or a single customer completely down. If you cannot break it down by service, by region and by customer, you are going to answer "we are looking into it", and you are going to answer it often.

Meanwhile, the team is looking for what changed just before: a deployment, a network rule, an account, a permission. On AWS, for example, it is the audit log, CloudTrail, that tells me who recently modified a resource.

And of course, all these answers live at different addresses. Metrics are with the SREs, access logs with security, the change history in the CI. So in the middle of the incident, a good part of the time goes into access requests, and the stopwatch does not take administrative breaks.

<figure>
  <img src="/blog/nis2-incident-24-heures/three-deadlines-en.svg" alt="Timeline of NIS 2 notification: early warning within 24 hours, initial assessment within 72 hours (24 for a trust service provider whose services are affected), final report within one month of that second notification, or a progress report if the incident is still going on, with the telemetry that helps at each stage" width="1600" height="900" loading="lazy" />
  <figcaption>The three deadlines, and what you must be able to retrieve for each.</figcaption>
</figure>

In plain terms, here is what you need at hand at each stage:

- **For the early warning**: the time of detection, enough to say whether you suspect an unlawful or malicious act, the services affected, and enough to say whether it could spill over outside France.
- **For the initial assessment**: what has changed since the early warning, the probable start, the extent, severity and impact, the access and changes over that period, and the indicators of compromise if you have any.
- **For the final report**: the detailed description, the severity and impact, the type of threat or the probable cause, a timeline with its evidence, the measures taken and under way, and the effects outside France if there are any.

## What I would go and check in your stack

First, retention. If your application logs live for seven days and you discover the intrusion after three weeks, your final report will fit on a sticky note.

I would look at the clocks too. It is basic, and it takes ten minutes to check. With badly synchronised machines or mixed time zones, you end up with a timeline where the burglar leaves the house before entering it. Good luck explaining that in a report.

<figure>
  <img src="/blog/nis2-incident-24-heures/scene.webp" alt="Two panels show the same house at night. On the left, a red arrow follows boot prints away from the door and the clock reads 02:10. On the right, a green arrow follows prints toward the door and the clock reads 02:40." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>So what order do you put that in the report?</figcaption>
</figure>

Then there is the question of identities. A service account shared by four teams deletes a resource: your log is perfectly accurate, it gives you the culprit’s name, and the culprit is called "service-prod". You are not much further along.

A topic people think of less is sampling. We often keep 100% of errors and a small share of the rest, to keep the bill under control, and that is defensible. But a hijacked account mostly makes requests that succeed, so those are precisely the requests you may not have kept. At [France Travail](/en/blog/france-travail-traces-compte-detourne/), the attackers had taken over the accounts of advisers at Cap emploi, a partner network, and the CNIL found the logging insufficient to detect abnormal behaviour.

And I would finish with access during the crisis. Does your observability platform rely on the same directory as production? If so, the day the directory goes down, your dashboards are intact, magnificent, and double-locked.

## One hour with your last incident

Take your last serious incident, act as if you had just discovered it, and give yourself one hour to write it up. You start with what was seen first, and at what time. Then you try to work back to the probable beginning, with the data that proves it, and you add the services and customers affected, and what had changed just before.

And you finish with what you do not know. That is the part I like best, because it is the one that pays off most. The day you write "we do not know whether data left, because this service does not log its exports", you have just found your next piece of work, and nobody had to invoice you for it.

If the exercise takes all day instead of an hour, that is information too. Look at where the time went: into a query that crawls, a permission you did not have, or finding the person who still knows this service. That is the list I would start from, before buying a compliance tool.
