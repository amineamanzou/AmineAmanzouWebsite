---
title: "Telflo : écrire et tester ses configurations OpenTelemetry avant de les déployer"
locale: "fr"
articleSlug: "telflo-fleet-management-opentelemetry"
translationKey: "telflo-fleet-management-opentelemetry"
publishedAt: "2026-12-19"
label: "OpAMP / Telflo"
readTime: "9 min"
excerpt: "J’ai monté Telflo OSS 0.2.5 dans mon lab. C’est le meilleur éditeur de configuration du Collector que j’aie vu, avec un vrai souci du test. Ce qui lui manque pour passer de la configuration à la production, et pourquoi il mérite qu’on le teste et qu’on y contribue."
pillar: "fleet-management"
intent: "comparative"
primaryQuery: "telflo opentelemetry fleet management"
relatedOffer: "diagnostic"
heroImage: "/blog/telflo-fleet-management-opentelemetry/cover.webp"
heroImageAlt: "L’Ingénieur Peu Fiable tient son ordinateur sous une enseigne au logo Telflo, entre un pipeline aux tests validés et une flotte de Collectors qui clignote sans priorité"
seoTitle: "Telflo : avis sur un outil de fleet management OpenTelemetry"
seoDescription: "Telflo OSS 0.2.5 testé en lab : éditeur de configuration, validation par le vrai Collector, tests sur échantillon. Forces, manques pour la production, et trajectoire jusqu’à la 0.2.9."
keywords: ["fleet-management", "OpenTelemetry", "OpAMP", "Telflo", "telflo opentelemetry fleet management"]
proofLevel: "lab"
---

Mon [benchmark de cinq approches](/blog/opamp-fleet-management-benchmark/) date de juillet. En cinq mois, il s’en est passé des choses dans le fleet management OpenTelemetry : de nouveaux outils sont sortis, d’autres ont beaucoup avancé, les agents IA ont commencé à toucher aux configurations, et j’ai moi-même [réimplémenté OpAMP en Rust](/blog/opamp-rust-protocole-public/) pour mon projet personnel de gestion de flotte. Je suis donc à la fois observateur et acteur de cette niche, et je préfère le dire d’entrée.

J’ai regardé de près trois de ces outils. Je ne vais pas les juger au pixel près. Je veux les lire comme un product owner qui a été confronté au besoin réel : une équipe plateforme qui doit faire tourner des centaines de Collectors, une astreinte qui doit savoir où regarder, une équipe sécurité qui doit prouver ce qui a changé.

On commence par Telflo. Je l’ai découvert grâce à une recommandation d’Aziz Imgharen. J’ai ensuite pu faire un call avec l’équipe qui monte le projet : trois associés, dont deux anciens de Grafana. J’ai bien aimé leur approche, et je leur ai fait des retours à la hauteur de ce sur quoi je travaillais de mon côté.

## La promesse, et le pari produit

[Telflo](https://github.com/telflo/telflo) est une application web open source, sous licence Apache 2.0, à héberger soi-même. Elle s’appuie sur son propre serveur OpAMP pour piloter des Collectors OpenTelemetry. Une version hébergée existe aussi sur telflo.com.

Sa promesse tient en une phrase : construire une configuration, la tester sur des données, puis la déployer sur la flotte depuis un seul endroit.

Derrière, il y a un pari que je partage. OpAMP est le même pour tout le monde : n’importe quel outil sait pousser une configuration à un Collector. La valeur ne se joue plus dans le protocole, mais dans ce que l’opérateur peut comprendre et faire depuis l’interface, et dans tout le cycle de vie de la configuration. Telflo a choisi son camp : il met la configuration au centre, pas la flotte. C’est sa grande force, et c’est aussi ce qui explique ses manques.

## Ce que j’ai testé

[Telflo OSS 0.2.5](https://github.com/telflo/telflo/releases/tag/v0.2.5), publiée le 28 novembre 2026, installée avec Docker Compose sur mon Mac le 30 novembre, avec deux Collectors en ligne sous le superviseur OpAMP et aucune donnée réelle. La capture de la vue Fleet vient d’une seconde flotte de cinq Collectors, créée le 6 décembre sur la même version. Le même jour, j’ai essayé l’assistant IA de la version hébergée avec un compte temporaire. Attention : d’après le README, telflo.com tourne encore sur la base de code fermée d’origine, pas sur le dépôt open source. En octobre, j’avais aussi parcouru son playground. J’ai complété par une lecture du code de la 0.2.5 pour vérifier ce que l’interface ne montrait pas. Je n’ai pas retesté les versions suivantes.

D’habitude, dans mes labs, vous avez de la donnée et des tests de charge. Ici, on parle plutôt de fonctionnalités et d’UI/UX. C’est le grand enjeu pour régler la gestion des Collectors à l’échelle : le jour où vous avez trois cents Collectors, ce n’est pas le protocole qui vous fait perdre une nuit, c’est l’outil qui ne vous dit pas quoi faire.

## Telflo en un tableau

<div class="table-scroll" role="region" aria-label="Telflo : constats et conséquences" tabindex="0">

| +/− | Constat (0.2.5) | Ce que ça change pour l’équipe qui opère |
|---|---|---|
| + | Le meilleur éditeur de configuration que j’aie vu : canevas visuel, formulaires par composant, YAML assisté | Une personne qui ne connaît pas chaque composant par cœur peut écrire une configuration juste |
| + | Validation par le binaire de la version de Collector ciblée | On sait que ce Collector accepte la configuration, pas seulement que le YAML est bien formé |
| + | Tests sur échantillon dans un bac à sable, gardés en suites | La sécurité peut prouver qu’un masquage fonctionne avant la production |
| + | Versions figées, retour arrière par redéploiement | En incident, l’astreinte a un geste simple et connu |
| + | La télémétrie ne passe pas par l’outil | Un sujet de moins à instruire avec la conformité |
| − | Une vue Fleet qui ne priorise rien, sans débit ni alertes | L’astreinte ne sait pas où regarder, et il faut un second outil pour le flux |
| − | Distribution Contrib uniquement, pas de distribution maison | Une organisation qui construit son propre Collector reste à la porte |
| − | Pas de GitOps : l’historique vit dans Telflo, pas dans Git | La revue de code et la source de vérité restent à reconstruire autour |
| − | Un journal d’audit en base, mais ni écran ni export | Un environnement régulé, PCI DSS par exemple, ne peut pas le présenter tel quel à un auditeur |
| − | Pas de TLS intégré, SSO Google seul, pas de mode hors ligne ni de sauvegarde automatique | Du travail d’intégration à prévoir dans une grande organisation |

</div>

## Ce qui marche : la configuration prise au sérieux

**Le meilleur éditeur de configuration de sa catégorie.** C’est mon avis, et je l’assume. On construit le pipeline sur un canevas, à partir d’une palette de composants. Presque chaque composant s’ouvre sur un formulaire dédié, avec les réglages avancés repliés : la 0.2.5 embarque 83 formulaires, 57 pour les composants et 26 pour les opérateurs de parsing et de transformation des logs. Et quand on préfère le texte, l’onglet YAML charge le schéma de la version de Collector choisie : complétion, aide au survol et erreurs placées à la ligne. Pour l’équipe, ça change qui peut écrire une configuration. On n’a plus besoin d’être la personne qui connaît par cœur la documentation de chaque processor.

<figure>
  <img src="/blog/telflo-fleet-management-opentelemetry/editeur-formulaire.webp" alt="Éditeur Telflo 0.2.5 : palette de composants à gauche, deux pipelines logs et traces sur le canevas, formulaire du processor Redaction à droite" width="1280" height="677" loading="lazy" />
  <figcaption>Telflo 0.2.5, configuration d’exemple du produit : la palette, le canevas et le formulaire du processor Redaction. Masquer des mots de passe ne demande plus d’écrire du YAML.</figcaption>
</figure>

**La validation passe par le vrai Collector.** Dans l’éditeur, chaque configuration est vérifiée par le binaire de la version de Collector à laquelle elle est rattachée. En 0.2.5, cette garantie ne couvre pas l’API : une CI doit demander la validation elle-même, j’y reviens plus bas. Dans mon lab, c’était bien `otelcol-contrib` 0.162.0. D’après la documentation, un exporter absent de ce binaire fait échouer la validation, même si le YAML est bien formé. C’est la différence entre « le fichier est valide » et « ce Collector accepte la configuration ». Le validateur liste même ce que l’hôte devra fournir, comme des variables d’environnement ou des fichiers TLS. C’est exactement la question que se pose l’astreinte avant de déployer un vendredi.

**Le testing est pris au sérieux.** C’est ce que j’ai le plus aimé : l’importance qu’ils accordent au test. On fournit un échantillon de télémétrie, Telflo fait tourner la configuration dessus dans un bac à sable sans accès réseau, et on lit ce qui sort. On peut poser des règles sur la sortie, en texte, en regex ou en OTTL, et les garder comme suites de tests. Les administrateurs gèrent même une bibliothèque de modèles de tests et d’expressions régulières. Concrètement, l’équipe sécurité peut vérifier qu’un masque retire bien un numéro de carte ou un email, et l’équipe plateforme qu’un filtre ne jette pas les logs d’erreur, avant que ça parte en production. Peu d’outils traitent la configuration de télémétrie comme du code qu’on teste.

<figure>
  <img src="/blog/telflo-fleet-management-opentelemetry/test-regles.webp" alt="Pipeline Telflo 0.2.5 à gauche et résultat de son test à droite : trois règles sur trois passent, dont aucune adresse email en clair et aucun numéro de sécurité sociale américain n’atteint le backend" width="1007" height="490" loading="lazy" />
  <figcaption>Un résultat de test fourni avec l’espace d’exemple de Telflo 0.2.5 : « aucun email en clair n’atteint le backend » devient une règle qui passe ou qui échoue.</figcaption>
</figure>

Le reste suit la même logique. Une version publiée est figée, et revenir en arrière, c’est déployer une version précédente. La télémétrie ne transite pas par Telflo : elle va des Collectors à vos backends, ce qui simplifie la discussion avec la conformité.

## Ce qui manque pour passer de la configuration à la production

C’est là qu’on sent que l’outil est centré sur la configuration plutôt que sur la production.

<figure>
  <img src="/blog/telflo-fleet-management-opentelemetry/configuration-production-fr.svg" alt="En 0.2.5, Telflo couvre la composition, la validation, les tests et le redéploiement. Côté production, il reste à prioriser les Collectors, gérer une distribution maison, synchroniser avec Git et rendre l’audit consultable et exportable." width="960" height="510" loading="lazy" />
  <figcaption>Telflo couvre très bien le cycle de la configuration ; le passage à la production reste à compléter.</figcaption>
</figure>

**Une vue Fleet qui ne dit pas où regarder.** Les bases sont là : un jeton d’enrôlement, des groupes qui reçoivent chacun leur version, l’état en ligne et la synchronisation de chaque Collector, et l’installation depuis le navigateur. Mais en tant qu’utilisateur, je veux une vue Fleet qui me dit directement sur quoi porter mon attention. En 0.2.5, la liste ne se filtre pas par état, dans la page d’une flotte, le compteur « Version drift » additionne les Collectors en attente, en échec et en dérive, et les erreurs se lisent en ouvrant chaque Collector. Surtout, rien ne parle du flux : ni débit, ni file d’attente, ni ressources, ni alertes. Pour savoir si un Collector perd des données en production, il faut aujourd’hui [regarder ailleurs](/blog/opamp-fleet-management-visibility-operation/). D’autres outils, que je présenterai dans les prochains articles, en ont fait leur point de départ.

<figure>
  <img src="/blog/telflo-fleet-management-opentelemetry/vue-fleet.webp" alt="Page d’une flotte dans Telflo : quatre compteurs (Collectors, Online, Version drift, Token expires), une recherche par nom ou par IP et un filtre par groupe" width="1048" height="275" loading="lazy" />
  <figcaption>Telflo OSS 0.2.5, sur une flotte de démonstration de cinq Collectors : des compteurs, une recherche, un filtre par groupe, mais rien sur le débit ni sur ce qu’il faut traiter en premier.</figcaption>
</figure>

**Pas de distribution maison.** La 0.2.5 annonce la compatibilité avec `otelcol-contrib` de 0.159.0 à 0.162.0. Son catalogue ne contient que la distribution Contrib. Or beaucoup d’organisations matures construisent leur propre Collector avec l’OpenTelemetry Collector Builder, pour réduire la surface d’attaque ou ajouter un composant interne. Le modèle de données de Telflo prévoit d’autres distributions, mais la 0.2.5 n’offre ni écran ni API pour déclarer la sienne, et le validateur comme le bac à sable exécutent toujours `otelcol-contrib`. Pour ces équipes, c’est bloquant avant même de parler d’interface.

**Pas de GitOps.** L’historique des versions vit dans la base de Telflo. On peut pousser une configuration depuis la CI avec le CLI ou l’API, mais rien ne synchronise un dépôt Git. Pour une équipe dont la règle est « rien ne part en production sans merge request relue », il faut reconstruire la boucle autour de l’outil, et décider qui est la source de vérité.

**Un audit présent, mais pas encore exploitable.** Le code montre un vrai souci de sécurité : un journal d’audit en ajout seul. Un trigger refuse toute modification ou suppression de ligne, même au superutilisateur PostgreSQL ; seuls un `TRUNCATE` ou la désactivation du trigger par un administrateur de la base y échappent. Il enregistre les connexions, les échecs de connexion, les changements de membres, de configurations, de flottes et de jetons. C’est une très bonne fondation. Mais ni la 0.2.5 ni la 0.2.9 n’offrent d’écran ou d’export pour le consulter. Dans un environnement très réglementé, PCI DSS par exemple, il faut pouvoir montrer à un auditeur qui a changé quoi et quand, et envoyer ces traces au SIEM. Aujourd’hui, il faudrait aller les chercher directement dans PostgreSQL.

**« Le client devra compléter. »** Pas de TLS intégré, il faut un proxy devant. Pas de SSO au-delà de Google : ni SAML, ni autre fournisseur OIDC. Pas de paquet hors ligne pour un environnement isolé. Pas de sauvegarde automatique. Avec Compose, tout tient sur une seule machine ; pour répartir, il faut passer au chart Helm.

Je mets cette limite entre guillemets, parce qu’elle dépend du modèle économique. D’après les dernières nouvelles, même le SaaS différencié serait en train d’être abandonné, pour passer toutes les fonctionnalités en open source. Ce serait un moyen de marquer les esprits, en étant les premiers à ouvrir entièrement un outil de fleet management. Le business model probable : du support pour les grands comptes et du développement spécifique, ou une offre BYOC pour les startups et les entreprises plutôt cloud. Ce qui manque aujourd’hui à un client exigeant pourrait donc arriver par là, ou par la communauté.

## Où va le produit

Telflo avance vite : quatre versions entre le 4 et le 18 décembre. La trajectoire est plus intéressante que la liste des nouveautés.

**Le trou de validation a été reconnu, et en grande partie refermé.** En 0.2.5, l’API enregistrait une nouvelle version sans valider son YAML : l’éditeur protégeait l’humain, pas le pipeline de CI. Depuis la 0.2.7, l’API valide par défaut toute nouvelle version, et le CLI comme le MCP demandent toujours la validation. Le [changelog de la 0.2.8](https://github.com/telflo/telflo/blob/main/CHANGELOG.md) le reconnaît noir sur blanc : avant, `telflo config push --new --publish` pouvait publier un YAML que personne n’avait vérifié. La [0.2.8](https://github.com/telflo/telflo/releases/tag/v0.2.8) va plus loin : le CLI et le serveur MCP refusent désormais d’envoyer une modification à un serveur antérieur. Elle retire aussi le playground et l’éditeur public de la version open source. Il reste un bout de chemin : la création d’une configuration, l’édition d’un brouillon et la publication ne revalident pas encore côté serveur. Mais j’aime voir une équipe écrire ce genre de phrase dans un changelog.

**L’agent devient un second opérateur.** Le serveur MCP, réservé au SaaS en 0.2.5, est open source depuis la 0.2.7, avec 20 outils. Ma lecture : dès qu’un agent peut pousser une configuration, la validation côté serveur et les tests ne sont plus du confort, ce sont les garde-fous. C’est là que le pari de Telflo sur la configuration testée prend tout son sens. L’outil le mieux armé pour laisser un agent toucher à la production n’est pas celui qui a le meilleur chat, c’est celui dont le serveur refuse une configuration fausse, quel que soit l’auteur. Telflo y est presque.

**L’assistant, lui, reste prudent.** Sur la version hébergée, il sépare trois modes : Ask, Plan et Build. Je n’ai pas été fan. On sent la volonté de limiter le risque d’impact sur la production, et les garde-fous sont en place. C’est prudent, mais ça donne l’impression d’un chat sans outils plutôt que d’un agent intégré au produit. Avec le MCP ouvert, la question devient : faut-il un assistant dans l’interface, ou un bon serveur MCP que chaque équipe branche sur son propre agent ?

Si vous partez sur Telflo aujourd’hui, partez de la dernière version : la 0.2.9 au moment où j’écris, sortie le 18 décembre avec un correctif de sécurité du serveur OpAMP. Je ne l’ai pas retestée. Vérifiez aussi la version de votre CLI si votre serveur est plus ancien.

## Pour qui

Telflo convient à une équipe plateforme qui veut un outil open source, à héberger elle-même, pour écrire, tester et déployer ses configurations `otelcol-contrib`, depuis l’interface comme depuis la CI. Si vos incidents viennent surtout de configurations cassées, trop bavardes ou qui laissent passer des données personnelles, c’est exactement le problème qu’il traite, et il le traite mieux que les autres outils que j’ai testés.

Il conviendra moins, en l’état, si vous construisez votre propre distribution, si Git doit rester votre source de vérité, si un auditeur PCI DSS doit pouvoir lire votre journal d’audit, ou si vous attendez du même outil qu’il vous dise où regarder dans la flotte. Le produit est avant la 1.0 : une version mineure peut encore changer un réglage ou l’installation.

## Testez-le, et contribuez

Mon conseil : testez-le. Montez la dernière version avec Compose, prenez une de vos vraies configurations, écrivez-lui deux ou trois tests, et regardez ce que l’éditeur vous apprend sur elle. En une heure, vous saurez si l’approche vous parle.

Et si un manque vous bloque, c’est le moment d’y contribuer. Le code est sous Apache 2.0, l’équipe écoute, et les briques sont déjà là : le journal d’audit n’attend qu’un écran et un export, le CLI qu’une boucle GitOps, la vue Fleet qu’un filtre par état. Peu de projets de cette niche partent avec des fondations aussi propres. Il y a un vrai potentiel, et c’est maintenant, avant la 1.0, que les retours des équipes qui opèrent en production pèsent le plus.

La suite de la série arrive dans les prochains jours : LinkMesh, puis CollectorCtrl, avec la même lecture. Mon bilan de 2026 suivra à la fin du mois.
