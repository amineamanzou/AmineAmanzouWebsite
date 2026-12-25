---
title: "NIS 2: what can you say about an incident after 24 hours?"
locale: "en"
articleSlug: "nis2-incident-24-heures"
translationKey: "nis2-incident-notification"
publishedAt: "2027-02-04"
label: "Observability / Security"
readTime: "4 min"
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

The French law transposing NIS 2 was adopted on 15 December 2026, then [published in the Journal officiel on the 24th](https://www.senat.fr/dossier-legislatif/pjl24-033.html). It contains a deadline that directly concerns production teams: a first notification to ANSSI, the national cybersecurity agency, within 24 hours.

I am not a lawyer, and I do not work in a SOC. I look at this text from my own trade: after 24 hours, what do your logs, metrics and traces allow you to state?

## Three deadlines

[The directive](https://eur-lex.europa.eu/eli/dir/2022/2555/oj) describes a notification in three stages, which [the French law adopts](https://www.lexing.law/avocats/loi-de-transposition-nis-2-adoptee-les-prochaines-etapes/2026/12/15/) for significant incidents.

<div class="table-scroll" role="region" aria-label="NIS 2 notification deadlines" tabindex="0">

| Deadline | What is expected of you |
|---|---|
| 24 hours | An early warning: does the incident look malicious, could it affect other countries |
| 72 hours | An initial assessment: severity, impact, indicators of compromise if there are any |
| One month after the 72-hour notification | A final report: description, likely cause, measures taken |

</div>

The 24 and 72 hours both run from the moment you become aware of the significant incident. If it is still ongoing when the final report is due, you send a progress report.

About 15,000 entities are concerned in France, across 18 sectors. Decrees still have to spell out the procedure and the severity criteria, so check where they stand before you build a process on it. A personal data breach is also reported separately, to the data protection authority.

In these texts, I saw no list of logs to keep. The decrees may still add detail.

## The questions that come up on the first night

Outage or attack? That is the first one, and it is already hard. I have been in situations where monitoring could not settle it.

Since when? The time of the alert is not the time it began. You need to look further back, so you need enough history.

Who is affected? A global error rate does not tell you. You need to break it down by service, by region and by customer.

What changed? A deployment, a network rule, an account, a permission. On AWS, the audit logs tell me who recently modified a resource.

Those four answers do not live in the same place. Metrics sit with the SREs, access logs with security, the change history in the CI. In the middle of an incident, the time goes into access requests.

<figure>
  <img src="/blog/nis2-incident-24-heures/three-deadlines-en.svg" alt="Timeline of NIS 2 notification: early warning within 24 hours, initial assessment within 72 hours, final report one month later, with the telemetry that helps at each stage" loading="lazy" />
  <figcaption>The three deadlines, and what you must be able to retrieve for each.</figcaption>
</figure>

## What I would check in a stack

I would start with retention. If your application logs live for seven days and you discover the intrusion after three weeks, the final report will be short.

Next, the clock. Badly synchronised machines or mixed time zones make a timeline unusable. It is basic, and it takes ten minutes to check.

Then identities. When a service account shared by four teams deletes a resource, the log is accurate and teaches you nothing.

And sampling. We often keep 100% of errors and a small share of the rest. But a hijacked account makes requests that succeed. At [France Travail](/en/blog/france-travail-traces-compte-detourne/), the attackers had taken over advisers’ accounts, and the CNIL, the data protection authority, found the logging insufficient to detect abnormal behaviour.

Last point: access during the crisis. If your observability platform relies on the same directory as production, what is left when that directory goes down?

## A one-hour exercise

Take your last serious incident. Pretend you have just discovered it, and give yourself one hour to write five lines:

1. What we saw first, and at what time.
2. The likely start time, and the data that proves it.
3. The services and customers affected.
4. What changed just before.
5. What we do not know yet.

The fifth line is the most useful. Writing "we do not know whether data left, because this service does not log its exports" is a result. You have just found your next piece of work.

If the exercise takes a day instead of an hour, note where the time went. Into a slow query, into a missing permission, or into finding out who knows that service. That is the list I would deal with before buying a compliance tool.
