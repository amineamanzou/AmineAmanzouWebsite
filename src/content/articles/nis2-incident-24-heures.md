---
title: "NIS 2 : que peux-tu dire d’un incident au bout de 24 heures ?"
locale: "fr"
articleSlug: "nis2-incident-24-heures"
translationKey: "nis2-incident-notification"
publishedAt: "2027-02-04"
label: "Observabilité / Sécurité"
readTime: "4 min"
excerpt: "La loi qui transpose NIS 2 est parue au Journal officiel le 24 décembre 2026. Elle prévoit une première notification sous 24 heures. Voilà ce que ta télémétrie doit savoir raconter à ce moment-là."
heroImage: "/blog/nis2-incident-24-heures/cover.webp"
heroImageAlt: "L’Ingénieur Peu Fiable, casque sur les oreilles, pointe vers une frise marquée 24 H, 72 H et 1, avec deux points d’interrogation, à côté d’une horloge et de la mention NIS 2"
pillar: "observability"
intent: "informational"
primaryQuery: "NIS 2 notification incident 24 heures"
relatedOffer: "diagnostic"
seoTitle: "NIS 2 : préparer la notification d’incident sous 24 heures"
seoDescription: "24 heures, 72 heures, un mois : ce que la notification d’incident NIS 2 demande à ta télémétrie, et un exercice pour vérifier que tu peux répondre."
keywords: ["NIS 2", "loi Résilience", "notification incident", "observabilité"]
proofLevel: "documentation"
---

La loi qui transpose NIS 2 a été adoptée le 15 décembre 2026, puis [publiée au Journal officiel le 24](https://www.senat.fr/dossier-legislatif/pjl24-033.html). Dedans, il y a un délai qui concerne directement les équipes de production : une première notification à l’ANSSI dans les 24 heures.

Je ne suis pas juriste, et je ne travaille pas dans un SOC. Je regarde ce texte depuis mon métier : au bout de 24 heures, qu’est-ce que tes logs, tes métriques et tes traces te permettent d’affirmer ?

## Trois rendez-vous

[La directive](https://eur-lex.europa.eu/eli/dir/2022/2555/oj) décrit une notification en trois temps, que [la loi française reprend](https://www.lexing.law/avocats/loi-de-transposition-nis-2-adoptee-les-prochaines-etapes/2026/12/15/) pour les incidents importants.

<div class="table-scroll" role="region" aria-label="Échéances de la notification NIS 2" tabindex="0">

| Délai | Ce qu’on attend de toi |
|---|---|
| 24 heures | Une alerte précoce : l’incident semble-t-il dû à un acte malveillant, peut-il toucher d’autres pays |
| 72 heures | Une première évaluation : gravité, impact, indicateurs de compromission s’il y en a |
| Un mois après la notification des 72 heures | Un rapport final : description, cause probable, mesures prises |

</div>

Les 24 et les 72 heures partent du moment où tu as connaissance de l’incident important. S’il dure encore à l’échéance du rapport final, tu envoies un rapport d’avancement.

Environ 15 000 entités sont concernées, dans 18 secteurs. Les décrets doivent encore préciser la procédure et les critères de gravité, alors vérifie où ils en sont avant de bâtir un processus dessus. Une fuite de données personnelles se déclare aussi à la CNIL, à part.

Dans ces textes, je n’ai pas vu de liste de logs à garder. Les décrets peuvent encore préciser les choses.

## Les questions qui tombent la première nuit

Panne ou attaque ? C’est la première, et elle est déjà difficile. Je me suis déjà retrouvé dans des situations où le monitoring ne permettait pas de trancher.

Depuis quand ? L’heure de l’alerte n’est pas l’heure du début. Il faut pouvoir remonter avant, donc avoir gardé assez d’historique.

Qui est touché ? Un taux d’erreur global ne le dit pas. Il faut pouvoir découper par service, par région et par client.

Qu’est-ce qui a changé ? Un déploiement, une règle réseau, un compte, un droit. Sur AWS, c’est la journalisation qui me dit qui a modifié une ressource récemment.

Ces quatre réponses ne vivent pas au même endroit. Les métriques sont chez les SRE, les journaux d’accès à la sécurité, l’historique des changements dans la CI. Au milieu d’un incident, le temps part dans les demandes d’accès.

<figure>
  <img src="/blog/nis2-incident-24-heures/three-deadlines-fr.svg" alt="Frise de la notification NIS 2 : alerte précoce sous 24 heures, première évaluation sous 72 heures, rapport final un mois plus tard, avec les données de télémétrie utiles à chaque étape" loading="lazy" />
  <figcaption>Les trois échéances, et ce qu’il faut savoir retrouver pour chacune.</figcaption>
</figure>

## Ce que je vérifierais dans une stack

Je commencerais par la durée de conservation. Si tes logs applicatifs vivent sept jours et que tu découvres l’intrusion au bout de trois semaines, le rapport final sera court.

Ensuite, l’horloge. Des machines mal synchronisées ou des fuseaux mélangés rendent une chronologie inutilisable. C’est bête, et ça se vérifie en dix minutes.

Puis les identités. Quand un compte de service partagé par quatre équipes supprime une ressource, le journal est exact et il ne t’apprend rien.

Et l’échantillonnage. On garde souvent 100 % des erreurs et une petite part du reste. Or un compte détourné fait des requêtes qui réussissent. À [France Travail](/blog/france-travail-traces-compte-detourne/), les attaquants avaient usurpé des comptes de conseillers, et la CNIL a jugé la journalisation insuffisante pour détecter les comportements anormaux.

Dernier point, l’accès pendant la crise. Si ta plateforme d’observabilité s’appuie sur le même annuaire que la production, que reste-t-il quand cet annuaire tombe ?

## Un exercice d’une heure

Prends ton dernier incident sérieux. Fais comme si tu venais de le découvrir, et donne-toi une heure pour écrire cinq lignes :

1. Ce qu’on a vu en premier, et à quelle heure.
2. L’heure probable du début, et la donnée qui le prouve.
3. Les services et les clients touchés.
4. Ce qui a changé juste avant.
5. Ce qu’on ne sait pas encore.

La cinquième ligne est la plus utile. Écrire « on ne sait pas si des données sont sorties, parce que ce service ne journalise pas ses exports », c’est un résultat. Tu viens de trouver ton prochain chantier.

Si l’exercice prend une journée au lieu d’une heure, note où le temps est passé. Dans une requête trop lente, dans un droit manquant, ou à chercher qui connaît ce service. C’est cette liste-là que je traiterais avant d’acheter un outil de conformité.
