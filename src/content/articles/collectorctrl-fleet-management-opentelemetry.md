---
title: "CollectorCtrl : l’outil de fleet management OpenTelemetry qui veut tout couvrir"
locale: "fr"
articleSlug: "collectorctrl-fleet-management-opentelemetry"
translationKey: "collectorctrl-fleet-management-opentelemetry"
publishedAt: "2026-12-21"
label: "OpAMP / CollectorCtrl"
readTime: "9 min"
excerpt: "CollectorCtrl annonce presque tout ce qui manquait à Telflo et LinkMesh : GitOps, distribution maison, audit exportable, canaris et MCP avec approbation. Je ne l’ai pas encore installé : voici ce que promettent sa documentation et sa démo, et ce que je vérifierais en premier."
pillar: "fleet-management"
intent: "comparative"
primaryQuery: "collectorctrl opentelemetry fleet management"
relatedOffer: "diagnostic"
heroImage: "/blog/collectorctrl-fleet-management-opentelemetry/cover.webp"
heroImageAlt: "Sous une enseigne au logo CollectorCtrl, L’Ingénieur Peu Fiable examine un document à la loupe, à côté d’une liste dont aucune case n’est cochée"
seoTitle: "CollectorCtrl : avis sur un outil de fleet management OpenTelemetry"
seoDescription: "CollectorCtrl 0.8.6-beta lu à travers sa documentation et sa démo publique : politiques, GitOps, Custom Builder, audit, canaris et MCP. Promesses, risques et points à vérifier."
keywords: ["fleet-management", "OpenTelemetry", "OpAMP", "CollectorCtrl", "collectorctrl opentelemetry fleet management"]
proofLevel: "documentation"
---

Dernière fiche de ma série sur le fleet management OpenTelemetry. [Telflo](/blog/telflo-fleet-management-opentelemetry/) met la configuration au centre : un excellent éditeur, des tests, mais peu de visibilité sur la production. [LinkMesh](/blog/linkmesh-fleet-management-opentelemetry/) met le flux au centre : débit, alertes, capture, mais pas de tests rejoués ni de GitOps.

CollectorCtrl est arrivé plus tard dans ma veille, mi-décembre. Et en lisant sa documentation, j’ai eu une impression rare : presque chaque manque relevé dans les deux fiches précédentes y a une réponse annoncée. Distribution maison, GitOps, audit exportable, canaris, MCP avec approbation humaine.

Une précision d’honnêteté avant d’aller plus loin : contrairement aux deux autres, je ne l’ai pas encore installé dans mon lab. Cette fiche s’appuie sur la documentation publique, les notes de version et la démo en ligne. Je la lis donc comme un product owner lit une offre avant un POC : qu’est-ce qui est promis, qu’est-ce que ça changerait pour l’équipe, et qu’est-ce que je vérifierais en premier.

## La promesse, et le pari produit

[CollectorCtrl](https://collectorctrl.com/) est un serveur de gestion de flotte pour Collectors OpenTelemetry, à héberger soi-même. C’est un binaire Go, adossé à SQLite ou PostgreSQL, qui parle OpAMP à son propre superviseur, installé sur chaque hôte, et sert sa console en HTTPS. Il cible Linux et Windows, macOS restant expérimental, et l’éditeur annonce des tests de charge jusqu’à 1 000 Collectors sur un seul serveur. Le logiciel est gratuit, y compris en production, sous une [licence propriétaire « Free-to-Use »](https://github.com/CollectorCtrl/CollectorCtrl/blob/main/LICENSE), et toujours en bêta publique. Son code source n’est pas public.

Sa promesse : gérer toute la vie d’une flotte depuis un seul outil, de la construction du binaire jusqu’à l’audit, en passant par le déploiement progressif et l’optimisation des coûts.

Le pari est celui de la couverture. Là où Telflo et LinkMesh ont choisi un centre, CollectorCtrl veut couvrir à la fois la configuration, la production et la gouvernance. C’est le plus ambitieux des trois. C’est aussi celui pour lequel l’écart entre la documentation et la réalité compte le plus.

## Ce que j’ai regardé

La [version 0.8.6-beta](https://github.com/CollectorCtrl/CollectorCtrl/releases/tag/v0.8.6-beta), publiée le 7 décembre 2026 comme préversion, sa documentation publique et sa [démo en ligne](https://collectorctrl.com/demo). Pas d’installation, pas de Collector branché, pas de mesure. À part la démo elle-même, chaque ligne du tableau ci-dessous est donc une fonction annoncée, pas une fonction constatée.

Un mot sur cette démo, parce qu’elle mérite des félicitations. Un clic, et on est dans la console : pas de compte à créer, pas de formulaire, pas d’appel commercial à planifier. On y trouve une flotte d’exemple de 214 Collectors, des pannes à traiter et un canari en cours, donc de quoi se faire un avis sur le produit et pas sur une vidéo. C’est rare, et c’est une vraie décision produit : l’équipe accepte d’être jugée sur pièces.

Cette démo supprime la friction du premier contact, et elle donne envie d’essayer l’outil sur ses propres Collectors. On se projette tout de suite. Ailleurs, il faut travailler avant de voir vivre une flotte : LinkMesh demande d’installer son serveur, puis de s’inscrire au-delà de 5 Collectors ; Telflo OSS, de récupérer le projet et de monter la stack. Et dans les deux cas, de mettre en place ses Collectors.

## CollectorCtrl en un tableau

<div class="table-scroll" role="region" aria-label="CollectorCtrl : constats et conséquences" tabindex="0">

| +/− | Annoncé (0.8.6-beta) | Ce que ça changerait pour l’équipe qui opère |
|---|---|---|
| + | Politiques par sélecteurs de labels, surcharges par Collector, diff et restauration | Une règle pour cent Collectors, et l’exception reste visible |
| + | Dérive signalée ou corrigée automatiquement, retour arrière en cas de crash en boucle | Un Collector qui casse revient seul à la dernière configuration saine |
| + | Canaris pour les configurations, mises à niveau du binaire par lots vérifiés | On change la flotte sans tout risquer d’un coup |
| + | Custom Builder : construction d’une distribution maison avec OCB | L’organisation qui construit son propre Collector entre dans l’outil |
| + | GitOps par pull requests sur GitHub | La pull request relue redevient le chemin vers la production |
| + | Audit chaîné par hachage, export CSV et envoi en OTLP | Un auditeur PCI DSS reçoit une trace exploitable et vérifiable |
| + | Notifications e-mail, Slack, Teams, PagerDuty et webhooks | L’astreinte est prévenue là où elle travaille déjà |
| + | MCP avec plus de 60 outils, sous approbation humaine par défaut | Un agent peut préparer un changement sans l’appliquer seul |
| + | Démo publique, sans compte ni formulaire | Toute l’équipe peut se faire un avis avant d’engager un POC |
| − | Bêta publique, un seul serveur actif à la fois | Pas de haute disponibilité multi-instance : seul un mode actif/passif est documenté |
| − | Logiciel gratuit mais propriétaire, code fermé, offre Enterprise sans prix public | Le coût et la continuité restent à clarifier avant de s’engager |
| − | GitOps limité à GitHub, un dépôt actif à la fois | Une organisation sur GitLab ou multi-dépôts reste à la porte |
| − | Tout reste à vérifier en conditions réelles | La largeur annoncée doit se confirmer en profondeur |

</div>

## Ce qui est promis : les manques des autres, comblés

**La gouvernance d’abord.** C’est là que CollectorCtrl se distingue le plus. Le journal d’audit est chaîné par hachage, donc une modification après coup se détecte. Il s’exporte en CSV et part en OTLP vers votre plateforme, donc vers votre SIEM. La 0.8.6 ajoute une vérification d’intégrité quotidienne et porte la rétention par défaut à 365 jours. Seul bémol : l’envoi OTLP se configure encore par variable d’environnement, sans écran. Les rôles Admin, Editor et Viewer se complètent de rôles personnalisés. Pour un environnement réglementé, c’est exactement ce qui manquait à Telflo : non pas un journal, mais un journal qu’on peut montrer.

**Une vue Fleet qui dit où regarder.** Dans la démo, la page Fleet s’ouvre sur ce qui demande de l’attention : Collectors en mauvaise santé, déconnectés, en erreur de configuration ou de sidecar. La liste se filtre par état et par politique. Pour l’astreinte, la première question a sa réponse avant le premier clic. Reste à voir ce que ça donne sur une vraie flotte.

<figure>
  <img src="/blog/collectorctrl-fleet-management-opentelemetry/demo-fleet.webp" alt="Vue Fleet de la démo CollectorCtrl : 214 Collectors, dont 22 à traiter, répartis entre 10 en mauvaise santé, 3 déconnectés, 7 en erreur de configuration et 2 en erreur de sidecar" width="1197" height="828" loading="lazy" />
  <figcaption>La démo publique de CollectorCtrl, avec des données d’exemple : la vue Fleet s’ouvre sur ce qui demande de l’attention. C’est ce que je cherchais dans Telflo.</figcaption>
</figure>

**Le cycle de vie du binaire, pas seulement de la configuration.** Le Custom Builder compile une distribution avec l’OpenTelemetry Collector Builder sur le serveur, garde le manifeste et les journaux de construction, puis dépose le paquet dans le catalogue. La mise à niveau se fait ensuite par lots limités, vérifiés après installation et annulés en cas d’échec ; les superviseurs passent d’abord par une cohorte canari. Les équipes qui construisent leur propre Collector pour réduire la surface d’attaque ont enfin un parcours complet.

**Un déploiement qui se protège tout seul.** Les politiques s’appliquent par sélecteurs de labels, avec des surcharges par Collector. Un canari teste une nouvelle configuration sur une partie de la flotte. Si un Collector entre en crash en boucle, il revient à la dernière configuration saine, celle qui a tenu cinq minutes. La dérive est signalée, ou corrigée automatiquement si on le choisit. Pour l’astreinte, c’est moins de décisions à prendre à 3 heures du matin.

<figure>
  <img src="/blog/collectorctrl-fleet-management-opentelemetry/demo-rollouts.webp" alt="Page Rollouts de la démo CollectorCtrl : un canari à 20 % sur 16 Collectors, avec les boutons Promote Canary et Abort Canary" width="1197" height="610" loading="lazy" />
  <figcaption>Un canari à 20 % dans la démo publique, sur des données d’exemple : l’état des 16 premiers Collectors, puis le choix de promouvoir ou d’arrêter.</figcaption>
</figure>

**Git peut redevenir la source de vérité.** CollectorCtrl ouvre des pull requests et synchronise les politiques et les surcharges depuis un dépôt GitHub ou GitHub Enterprise. C’est l’inverse de LinkMesh, où Git n’est qu’un miroir.

<figure>
  <img src="/blog/collectorctrl-fleet-management-opentelemetry/demo-gitops.webp" alt="Page Git Integration de la démo CollectorCtrl : un dépôt GitHub synchronisé, le dernier commit appliqué, le réglage de la dérive et la liste des fichiers de politique" width="1064" height="557" loading="lazy" />
  <figcaption>Le GitOps dans la démo publique, sur des données d’exemple : le dépôt, le commit appliqué et les politiques mises à jour.</figcaption>
</figure>

**L’optimisation des coûts dans l’outil de flotte.** Le Governor analyse un échantillon des logs et des traces, 10 % par défaut, classe les motifs les plus bavards, simule une règle de réduction et propose un déploiement pilote. C’est une idée forte : l’outil qui pilote les Collectors est aussi le mieux placé pour dire où part le volume.

**Un agent sous contrôle.** Le serveur MCP expose plus de 60 outils, et, par défaut, chaque modification passe par une approbation humaine. Telflo laisse son MCP pousser une configuration, LinkMesh le cantonne à la lecture et à la simulation. CollectorCtrl prend un troisième chemin : l’agent fait le travail, l’humain signe. C’est, à mes yeux, le modèle le plus réaliste pour faire entrer l’IA dans l’exploitation d’une flotte, à condition que l’approbation montre clairement ce qui va changer.

## Ce que je vérifierais avant d’y croire

Une documentation aussi complète pour une bêta appelle de la méthode. Voici ce que je testerais en premier dans un POC, dans cet ordre.

**Le retour arrière, sur un vrai crash.** Pousser une configuration qui fait planter le Collector, et vérifier qu’il revient seul, en combien de temps, et ce que voit l’astreinte. C’est la promesse qui a le plus de valeur, et celle qui coûte le plus cher si elle ne tient pas.

**L’audit, de bout en bout.** Faire trois changements par trois personnes, exporter le CSV, vérifier la chaîne de hachage, et retrouver les mêmes événements dans le SIEM par OTLP. C’est ce qu’un auditeur demandera.

**Le Custom Builder sur un composant absent.** Ajouter un composant que le binaire actuel n’a pas, reconstruire, déployer par vagues, et vérifier que le nouveau binaire accepte toujours l’ancienne configuration. Le Custom Builder n’est utilisable en production que depuis la 0.7.3, début novembre : sa refonte est récente.

**Le Governor sur ses propres données.** Vérifier qu’une règle de réduction proposée garde les spans et les logs dont l’équipe a vraiment besoin. Un taux de réduction calculé sur un échantillon ne dit rien de ce qu’on perd.

**La boucle GitOps dans les deux sens.** Une proposition faite depuis la console doit devenir une pull request, une édition directe doit apparaître comme une dérive, et une pull request fusionnée doit arriver sur les Collectors. La documentation précise déjà une limite : supprimer un fichier du dépôt ne supprime pas la politique correspondante.

Et il y a les limites assumées. Un seul serveur est actif à la fois, avec au mieux un second en attente. Le GitOps ne parle qu’à GitHub, avec un dépôt actif à la fois. L’instrumentation automatique des applications est annoncée en alpha, et le pilote Kubernetes reste en lecture seule sur les Collectors qu’il observe. Enfin, le logiciel est gratuit aujourd’hui en Community Edition, mais sa licence est propriétaire et son code fermé. Les [conditions d’utilisation](https://collectorctrl.com/legal/terms) mentionnent une Enterprise Edition sous contrat commercial, sans prix public : une organisation qui s’engage doit savoir si et comment l’offre deviendra payante.

## Où va le produit

CollectorCtrl est en bêta, et sa cadence le montre : les versions 0.8.x se sont enchaînées depuis mi-novembre, la 0.8.6 étant sortie le 7 décembre. La largeur du périmètre est déjà celle d’un produit mûr. Ce qui reste à démontrer, c’est la profondeur : la tenue en charge, la haute disponibilité, et la qualité de chaque parcours une fois qu’on sort de la démo.

La série dessine au fond trois réponses à la même question : où l’outil de flotte doit-il mettre sa valeur, maintenant que le protocole est le même pour tous ?

- Telflo répond : dans la configuration, écrite, validée et testée avant de partir.
- LinkMesh répond : dans le flux, observé et alerté en production.
- CollectorCtrl répond : partout, avec la gouvernance et l’agent sous contrôle comme fil conducteur.

Aucune n’est fausse. Et c’est l’arrivée des agents qui rend la question urgente : un agent qui pousse des configurations a besoin des tests de Telflo, de la visibilité de LinkMesh et de l’approbation de CollectorCtrl.

## Pour qui

CollectorCtrl intéressera une équipe plateforme qui a besoin de tout le cycle de vie, de la construction du binaire à l’audit, et qui travaille dans un environnement réglementé où la trace des changements est une obligation. C’est aussi le candidat naturel si vous construisez votre propre distribution ou si Git doit rester votre source de vérité.

Il conviendra moins, pour l’instant, si vous avez besoin d’une haute disponibilité multi-instance, d’un engagement contractuel sur le coût, ou d’un GitOps sur GitLab. Et tant que je ne l’ai pas testé moi-même, je le classe dans les outils à évaluer en POC, pas dans ceux à recommander les yeux fermés.

## Testez-le, et dites-moi

La démo en ligne permet de se faire une première idée en dix minutes. Pour aller plus loin, la liste de vérifications ci-dessus fait un bon plan de POC.

Si vous l’avez déjà en production, je suis preneur de votre retour.
