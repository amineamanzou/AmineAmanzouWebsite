---
title: "NIS 2 : que peux-tu dire d’un incident au bout de 24 heures ?"
locale: "fr"
articleSlug: "nis2-incident-24-heures"
translationKey: "nis2-incident-notification"
publishedAt: "2027-02-04"
label: "Observabilité / Sécurité"
readTime: "5 min"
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

Ça y est, la loi qui transpose NIS 2 est passée. Elle a été adoptée le 15 décembre 2026, [publiée au Journal officiel le 24](https://www.senat.fr/dossier-legislatif/pjl24-033.html), joli cadeau sous le sapin, et dedans il y a un délai qui concerne directement les équipes de production : pour un incident important, une première notification doit partir à l’ANSSI dans les 24 heures.

Je laisse l’analyse juridique à ceux dont c’est le métier. Moi, ce qui m’intéresse, c’est l’équipe qui se retrouve avec ce chronomètre sur la table. Au bout de 24 heures, qu’est-ce que tes logs, tes métriques et tes traces te permettent d’affirmer, sans croiser les doigts dans le dos ? C’est ce qu’on va regarder, et à la fin je te propose un exercice d’une heure pour le savoir avant d’en avoir besoin.

## Trois rendez-vous avec l’ANSSI

[La directive](https://eur-lex.europa.eu/eli/dir/2022/2555/oj) décrit une notification en trois temps, que [la loi française reprend dans son article 19](https://www.senat.fr/leg/tas26-045.html) pour les incidents importants. Les deux premiers chronomètres démarrent quand tu as connaissance de l’incident important, donc en général au pire moment.

Sous 24 heures, on te demande une alerte précoce : est-ce que ça sent l’acte illicite ou malveillant, et est-ce que ça peut déborder hors de France ? Sous 72 heures, c’est déjà plus sérieux : tu mets à jour ce que tu as dit dans l’alerte, et tu donnes une première évaluation avec la gravité, l’impact et les indicateurs de compromission si tu en as trouvé. Et au plus tard un mois après cette deuxième notification, tu rends le rapport final : la description détaillée avec la gravité et l’impact, le type de menace ou la cause probable, les mesures prises et celles encore en cours, et les effets hors de France s’il y en a. Si l’incident joue encore les prolongations au bout de ce mois, tu envoies un rapport d’avancement, et le rapport final est attendu dans le mois qui suit le traitement de l’incident. Et à tout moment, l’ANSSI peut te demander un point d’étape.

Et 24 et 72 heures, ce sont des limites, pas des rendez-vous. La loi demande les deux « sans retard injustifié », donc si tu sais au bout de trois heures, tu n’attends pas la vingt-troisième. Et si tu es prestataire de services de confiance (signature électronique, certificats, horodatage) et que l’incident touche ces services, la deuxième notification est due sous 24 heures elle aussi, pas sous 72.

L’ANSSI n’est pas forcément la seule à prévenir. Quand un incident important touche directement les destinataires de tes services, le même article te demande de les avertir eux aussi, sans retard injustifié.

Tout ça vaut si ton organisation fait partie des entités visées par la loi, surtout celles qu’elle appelle « essentielles » ou « importantes ». On en attend environ 15 000 en France, dans 18 secteurs. Si tu n’en es pas, un client qui en est peut quand même te demander de le prévenir vite, donc relis ton contrat. Et les banques et autres entités financières soumises à DORA déclarent leurs incidents selon ce règlement-là.

À l’heure où j’écris, fin décembre 2026, il reste des décrets à venir pour préciser la procédure et les critères de gravité. Regarde où ils en sont, et à partir de quand l’obligation s’applique à toi, avant de graver un processus dans le marbre. Pour le cloud, les centres de données, les CDN, le DNS, les services managés ou les services de confiance, entre autres, les cas où un incident est important sont déjà fixés au niveau européen, par le [règlement d’exécution 2024/2690](https://eur-lex.europa.eu/eli/reg_impl/2024/2690/oj).

J’ai aussi cherché une liste des logs à garder. Dans la loi et la directive, je n’en ai pas trouvé, et les décrets peuvent encore en ajouter une. Mais pour ces mêmes prestataires, le règlement d’exécution en a déjà une, au point 3.2 de son annexe. Quand c’est pertinent, les logs doivent couvrir entre autres le trafic réseau, les comptes et les droits qui changent, les accès et l’authentification, l’activité des comptes d’administration, et ce qui touche aux configurations critiques et aux sauvegardes. Il demande aussi une durée de conservation fixée à l’avance, des logs sauvegardés et protégés, et des horloges synchronisées autant que possible.

Et si des données personnelles sont touchées, le RGPD s’ajoute. Pas besoin qu’elles se soient fait la malle : une suppression accidentelle, une modification ou une simple consultation par quelqu’un qui n’avait rien à faire là, ça compte aussi. Ensuite, tout dépend de ton rôle. Si c’est toi qui décides pourquoi et comment ces données sont utilisées, tu documentes la violation dans tous les cas, et tu la notifies à ton autorité, la CNIL en France, dès que possible et au plus tard 72 heures après en avoir pris connaissance (au-delà, il faut expliquer le retard), sauf si elle a peu de chances de présenter un risque pour les personnes concernées. Si le risque est élevé, tu dois en principe les prévenir elles aussi, dans les meilleurs délais. Et si tu traites ces données pour le compte d’un client, c’est lui que tu préviens, sans retard injustifié, et c’est lui qui décide de la suite avec son autorité.

## La première nuit

La question qui tombe en premier, c’est : panne ou attaque ? Et elle fait mal tout de suite. Je me suis déjà retrouvé dans des situations où le monitoring ne permettait pas de trancher. Tu as des courbes, tu as des alertes, tu as même de très jolies couleurs, et tu ne sais toujours pas si c’est un disque ou quelqu’un.

Ensuite on te demande depuis quand ça dure. Le réflexe, c’est de donner l’heure de l’alerte. Mais l’alerte, c’est le moment où toi tu t’en rends compte, et l’incident ne t’a pas forcément attendu pour commencer. Il faut donc pouvoir remonter le fil, et pour ça il faut avoir gardé la bobine, c’est-à-dire assez d’historique.

Et puis arrive quelqu’un du métier qui veut savoir quels clients sont touchés. Là, un taux d’erreur global ne t’aide pas du tout. 2 % d’erreurs, ça peut être tout le monde un petit peu, ou un seul client complètement à l’arrêt. Si tu ne peux pas découper par service, par région et par client, tu vas répondre « on regarde », et tu vas le répondre souvent.

Pendant ce temps, l’équipe cherche ce qui a changé juste avant : un déploiement, une règle réseau, un compte, un droit. Sur AWS, par exemple, c’est le journal d’audit, CloudTrail, qui me dit qui a modifié une ressource récemment.

Et bien sûr, toutes ces réponses habitent à des adresses différentes. Les métriques sont chez les SRE, les journaux d’accès à la sécurité, l’historique des changements dans la CI. Du coup, au milieu de l’incident, une bonne partie du temps part dans les demandes d’accès, et le chronomètre, lui, ne fait pas de pause administrative.

<figure>
  <img src="/blog/nis2-incident-24-heures/three-deadlines-fr.svg" alt="Frise de la notification NIS 2 : alerte précoce sous 24 heures, première évaluation sous 72 heures (24 pour un prestataire de services de confiance dont les services sont touchés), rapport final au plus tard un mois après cette deuxième notification, ou rapport d’avancement si l’incident dure, avec les données de télémétrie utiles à chaque étape" width="1600" height="900" loading="lazy" />
  <figcaption>Les trois échéances, et ce qu’il faut savoir retrouver pour chacune.</figcaption>
</figure>

En clair, voilà ce qu’il te faut sous la main à chaque étape :

- **Pour l’alerte précoce** : l’heure de détection, de quoi dire si tu soupçonnes un acte illicite ou malveillant, les services touchés, et de quoi dire si ça peut déborder hors de France.
- **Pour la première évaluation** : ce qui a changé depuis l’alerte, le début probable, l’ampleur, la gravité et l’impact, les accès et les changements de la période, et les indicateurs de compromission si tu en as.
- **Pour le rapport final** : la description détaillée, la gravité et l’impact, le type de menace ou la cause probable, une chronologie avec ses preuves, les mesures prises et en cours, et les effets hors de France s’il y en a.

## Ce que j’irais vérifier dans ta stack

En premier, la durée de conservation. Si tes logs applicatifs vivent sept jours et que tu découvres l’intrusion au bout de trois semaines, ton rapport final va tenir sur un post-it.

Je regarderais aussi les horloges. C’est bête, et ça se vérifie en dix minutes. Avec des machines mal synchronisées ou des fuseaux horaires mélangés, tu te retrouves avec une chronologie où le voleur sort de la maison avant d’y être entré. Bon courage pour expliquer ça dans un rapport.

<figure>
  <img src="/blog/nis2-incident-24-heures/scene.webp" alt="Deux cases montrent la même maison de nuit. À gauche, une flèche rouge suit les empreintes qui s’éloignent de la porte et le réveil indique 02:10. À droite, une flèche verte suit celles qui se dirigent vers la porte et le réveil indique 02:40." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>Bon, tu l’écris dans quel ordre, ton rapport ?</figcaption>
</figure>

Après, il y a la question des identités. Un compte de service partagé par quatre équipes supprime une ressource : ton journal est parfaitement exact, il te donne le nom du coupable, et le coupable s’appelle « service-prod ». Tu n’es pas beaucoup plus avancé.

Un sujet auquel on pense moins, c’est l’échantillonnage. On garde souvent 100 % des erreurs et une petite part du reste, histoire de maîtriser la facture, et ça se défend. Par contre, un compte détourné fait surtout des requêtes qui réussissent, donc ce sont justement ses requêtes que tu risques de ne pas avoir gardées. À [France Travail](/blog/france-travail-traces-compte-detourne/), les attaquants avaient usurpé des comptes de conseillers Cap emploi, un réseau partenaire, et la CNIL a jugé la journalisation insuffisante pour détecter les comportements anormaux.

Et je finirais par l’accès pendant la crise. Est-ce que ta plateforme d’observabilité s’appuie sur le même annuaire que la production ? Si oui, le jour où l’annuaire tombe, tes dashboards sont intacts, magnifiques, et enfermés à double tour.

## Une heure avec ton dernier incident

Prends ton dernier incident sérieux, fais comme si tu venais de le découvrir, et donne-toi une heure pour l’écrire. Tu commences par ce qu’on a vu en premier et à quelle heure. Ensuite tu essayes de remonter au début probable, avec la donnée qui le prouve, puis tu ajoutes les services et les clients touchés, et ce qui avait changé juste avant.

Et tu finis par ce que tu ne sais pas. C’est la partie que je préfère, parce que c’est la plus rentable. Le jour où tu écris « on ne sait pas si des données sont sorties, parce que ce service ne journalise pas ses exports », tu viens de trouver ton prochain chantier, et personne n’a eu à te le facturer.

Si l’exercice te prend la journée au lieu d’une heure, c’est une information aussi. Regarde où le temps est parti : dans une requête qui rame, dans un droit que tu n’avais pas, ou à chercher la personne qui connaît encore ce service. C’est par cette liste-là que je commencerais, avant d’acheter un outil de conformité.
