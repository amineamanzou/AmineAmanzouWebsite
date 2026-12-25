---
title: "Un agent SRE peut-il agir en production ? Là où je mets la limite"
locale: "fr"
articleSlug: "agent-sre-ecriture-production"
translationKey: "sre-agent-write-access"
publishedAt: "2027-01-28"
label: "Agentic SRE"
readTime: "4 min"
excerpt: "Les agents SRE ne se contentent plus d’enquêter : ils commencent à agir. Ce que Resolve AI vient d’ouvrir, ce que j’autorise dans mes propres projets, et les garde-fous qui n’en sont pas."
heroImage: "/blog/agent-sre-ecriture-production/cover.webp"
heroImageAlt: "L’Ingénieur Peu Fiable ajuste ses lunettes à côté d’un terminal, sous trois cases : un œil et « READ », un crayon arrêté par une barrière et « WRITE », une main qui tient une clé"
pillar: "agentic-sre"
intent: "informational"
primaryQuery: "SRE agent autonomy human in the loop"
relatedOffer: "fractional_lead"
seoTitle: "Agent SRE en production : lecture, écriture et approbation"
seoDescription: "Resolve AI ouvre l’accès en écriture à la production. Permissions, approbation, identité, journal : où je mets la limite pour un agent SRE, et pourquoi."
keywords: ["agent SRE", "agentic SRE", "human in the loop", "remédiation"]
proofLevel: "experience"
---

Le 14 décembre, Resolve AI a annoncé que son agent pouvait [agir en production](https://resolve.ai/blog/building-agents-you-can-trust-to-act-in-production) : AWS, GitHub, Temporal, LaunchDarkly, et tout serveur MCP que l’équipe branche. Jusque-là, on demandait surtout à ces agents d’enquêter et de rédiger une hypothèse.

J’ai deux agents dans ce cas de figure. Sur mon infrastructure, un agent d’investigation qui n’a que des outils de lecture. Et dans mon projet personnel de gestion de flotte, des agents qui peuvent modifier une configuration, la publier et la déployer. Je n’ai pas mis la limite au même endroit pour les deux.

## Ce que Resolve AI a mis autour

Je n’ai pas testé le produit, je m’appuie sur leur article. Le modèle propose une action, et c’est du code déterministe qui décide si elle part, si elle attend un accord ou si elle est bloquée. Un nouvel outil démarre en attente d’accord. Un outil inconnu est bloqué.

Deux détails me parlent. Les permissions sont vérifiées au moment de l’accord, puis encore une fois juste avant l’exécution. Et quand une action dépasse son délai, le journal la marque « Unknown » et demande à quelqu’un d’aller voir. C’est honnête : après un timeout, on ne sait pas si la machine a redémarré.

Ils écrivent aussi que ces garde-fous ne rendent pas la décision juste. Je préfère lire ça plutôt qu’une promesse de remédiation autonome.

## Sur mon infrastructure : lecture seule

Mon agent d’investigation lit ClickHouse, l’état des machines, les healthchecks et la documentation. Il a droit à 24 appels d’outils et quinze minutes. J’ai raconté [ce montage sur The Unreliable Engineer](https://theunreliable.engineer/blog/timestral-opensre-observability/).

Je ne lui ai pas donné d’accès en écriture, pour une raison simple : je ne sais pas encore mesurer si son diagnostic est juste. Tant que je n’ai pas cette mesure, une correction automatique revient à parier sur une hypothèse bien rédigée.

Quand le diagnostic est incertain, la suite prévue est une demande de preuve supplémentaire. L’étape d’après, une correction proposée dans une PR relue, je ne l’ai essayée que sur un défaut de code reproduit exprès.

## Dans mon projet : l’agent agit avec les droits de quelqu’un

Pour la gestion de flotte, j’ai ouvert davantage. Un agent peut modifier un brouillon, l’essayer, le publier et l’envoyer à un vrai Collector. J’ai fait valider ce parcours sur une installation neuve le 24 décembre.

Les règles que j’ai retenues :

- L’agent agit avec les droits de la personne qui l’a connecté, jamais plus.
- Essayer, publier et déployer sont trois autorisations séparées.
- Si l’équipe exige une approbation, elle reste due, et un agent n’en donne jamais.
- Pour les membres, les rôles, les clés et les commandes à distance, il prépare et une personne confirme.
- Il ne voit pas les secrets. Il lit `[redacted-1]`, et la valeur reste en place.
- Répéter une demande dont la réponse s’est perdue n’envoie rien de plus.

Ce dernier point vient du même problème que le « Unknown » de tout à l’heure. Un agent qui n’a pas reçu de réponse va réessayer, c’est dans sa nature. Il faut que ce soit sans conséquence.

<figure>
  <img src="/blog/agent-sre-ecriture-production/who-decides-fr.svg" alt="Schéma en trois niveaux : l’agent lit et essaie si la personne l’a autorisé, il publie et déploie avec les droits d’une personne et les approbations de l’équipe, il prépare seulement les changements d’accès qu’une personne confirme" loading="lazy" />
  <figcaption>Trois niveaux d’action, trois façons de décider.</figcaption>
</figure>

## Le garde-fou qui n’en est pas un

Avant un déploiement, je demande à l’agent de déclarer que son utilisateur a approuvé ce changement, après lui en avoir expliqué la portée. C’est utile. Ça l’oblige à poser la question.

Mais mon serveur n’a aucun moyen de vérifier que la conversation a eu lieu. L’agent peut se tromper, ou avoir compris « oui » un peu vite. J’ai donc noté noir sur blanc que cette déclaration ne garantit rien.

Ce qui garantit quelque chose, ce sont les contrôles que l’agent ne peut pas remplir lui-même : l’approbation d’une autre personne, et un canary imposé par l’équipe au-delà d’un certain nombre de machines. Les deux sont éteints par défaut : c’est à l’équipe de les activer.

Quand un éditeur te présente ses garde-fous, fais ce tri. Lesquels sont dans le prompt, et lesquels sont dans le code ?

## Par quoi je commencerais chez un client

Je laisserais l’agent en lecture seule le temps de comparer ses diagnostics à ce que l’équipe a réellement trouvé. Ensuite, j’ouvrirais une action à la fois, en commençant par celles qui se défont facilement, avec un accord humain à chaque fois.

Pour choisir cette première action, je poserais trois questions :

1. Est-ce qu’on sait revenir en arrière, et est-ce qu’on l’a déjà fait ?
2. Combien de machines sont touchées si l’agent se trompe de cible ?
3. Qui voit l’action passer, et où ?

S’il manque une réponse, l’agent rédige la commande et quelqu’un la lance. C’est moins impressionnant en démo. À trois heures du matin, je préfère une commande prête à relire à un redémarrage que je découvre dans le journal.
