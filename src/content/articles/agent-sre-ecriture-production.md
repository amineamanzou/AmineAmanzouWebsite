---
title: "Un agent SRE peut-il agir en production ? Là où je mets la limite"
locale: "fr"
articleSlug: "agent-sre-ecriture-production"
translationKey: "sre-agent-write-access"
publishedAt: "2027-01-28"
label: "Agentic SRE"
readTime: "6 min"
excerpt: "Les agents SRE ne se contentent plus d’enquêter : ils commencent à agir. Ce que Resolve AI vient d’ouvrir, ce que j’autorise dans mes propres projets, et le garde-fou en carton que j’ai trouvé chez moi."
heroImage: "/blog/agent-sre-ecriture-production/cover.webp"
heroImageAlt: "L’Ingénieur Peu Fiable ajuste ses lunettes à côté d’un terminal, sous trois cases : un œil et « READ », un crayon arrêté par une barrière et « WRITE », une main qui tient une clé"
pillar: "agentic-sre"
intent: "informational"
primaryQuery: "SRE agent autonomy human in the loop"
relatedOffer: "fractional_lead"
seoTitle: "Agent SRE en production : lecture, écriture et approbation"
seoDescription: "Resolve AI ouvre l’accès en écriture à la production. Permissions, approbation, identité, journal : où je mets la limite pour un agent SRE, et pourquoi."
keywords: ["agent SRE", "agentic SRE", "human in the loop", "remédiation"]
---

Est-ce que tu laisserais un agent IA redémarrer un service en production pendant que tu dors ? Jusqu’ici la question restait assez confortable, puisqu’on demandait surtout aux agents SRE de jouer les détectives et de nous rédiger une hypothèse. Et puis le 14 décembre 2026, Resolve AI a annoncé que le sien pouvait [agir en production](https://resolve.ai/blog/building-agents-you-can-trust-to-act-in-production) : AWS, GitHub, Temporal, LaunchDarkly, et tout serveur MCP que l’équipe veut bien brancher.

J’ai les deux cas chez moi. Sur mon infrastructure, un agent d’investigation qui touche avec les yeux. Et dans mon projet personnel de gestion de flotte, des agents qui peuvent modifier une configuration, la publier et la déployer. Pourquoi l’un et pas l’autre ? C’est ce que je vais essayer d’expliquer ici, avec la question qui compte pour moi à la fin : qu’est-ce que j’ouvrirais en premier chez un client ?

## Ce que Resolve AI a mis autour de son agent

Chez eux, le modèle propose une action, et c’est du code déterministe, donc du code bête et prévisible, qui décide si elle part, si elle attend un accord ou si elle est bloquée. Un nouvel outil démarre en attente d’accord, un outil inconnu est bloqué. Jusque-là, c’est sain.

Ce qui me plaît surtout, ce sont deux détails. Les permissions sont vérifiées quand quelqu’un donne son accord, puis encore une fois juste avant l’exécution, au cas où les droits auraient changé entre les deux. Et quand une action dépasse son délai, le journal la marque « Unknown » et demande à un humain d’aller voir. Je trouve ça honnête, un outil qui reconnaît qu’il ne sait pas. Après un timeout, la machine a peut-être redémarré, ou peut-être pas, et le pire serait de choisir à pile ou face.

Et props à eux, ils écrivent noir sur blanc que tous ces garde-fous ne rendent pas la décision juste. Je préfère lire ça plutôt qu’une promesse de remédiation autonome avec des paillettes.

## Sur mon infrastructure, il regarde et il explique

Mon agent d’investigation lit ClickHouse, l’état des machines, les healthchecks et la documentation. Il a droit à 24 appels d’outils et quinze minutes, un peu comme un candidat d’émission de cuisine, et à la fin il rend un diagnostic. J’ai raconté [ce montage sur The Unreliable Engineer](https://theunreliable.engineer/blog/timestral-opensre-observability/).

Pourquoi il reste en lecture ? Parce que je ne sais pas encore mesurer si son diagnostic est juste. Or un modèle écrit bien, et il écrit bien même quand il raconte n’importe quoi. Si je lui donne les clés aujourd’hui, je parie ma prod sur la qualité de sa plume.

Donc quand il doute, la suite prévue, c’est qu’il aille chercher une preuve de plus. L’étape d’après, ce serait une correction proposée dans une PR, relue par quelqu’un. Pour l’instant, je ne l’ai essayée que sur un défaut de code reproduit exprès, histoire de monter un barreau après l’autre.

## Dans mon projet, il emprunte le badge de quelqu’un

Pour la gestion de flotte, j’ai ouvert beaucoup plus. Un agent peut modifier un brouillon, l’essayer, le publier et l’envoyer à un vrai Collector, et j’ai fait valider ce parcours sur une installation neuve le 24 décembre 2026.

Ce qui rend ça acceptable à mes yeux, c’est que l’agent n’a pas de super-pouvoirs à lui. Il travaille avec le badge de la personne qui l’a connecté, et si ce badge n’ouvre pas une porte, l’agent reste devant comme tout le monde. Essayer, publier et déployer sont trois autorisations séparées, donc tu peux très bien garder un agent qui prépare tout et qui s’arrête juste avant d’appuyer sur le bouton. Et si l’équipe exige une approbation, elle reste due, et un agent n’en donne jamais. Sinon, autant lui confier aussi le tampon.

Il y a aussi des choses que je ne veux pas voir partir toutes seules. Typiquement, dès qu’on touche aux membres, aux rôles, aux clés ou aux commandes à distance, l’agent prépare le terrain et une personne confirme. Côté secrets, il lit `[redacted-1]`, et la vraie valeur reste où elle est.

Et puis il y a le coup du message perdu. Un agent qui n’a pas reçu de réponse va réessayer, c’est dans sa nature, il est têtu. J’ai donc fait en sorte que répéter une demande dont la réponse s’est perdue n’envoie rien de plus. Au fond, c’est le même souci que le « Unknown » de Resolve AI, vu depuis l’autre bout du tuyau.

<figure>
  <img src="/blog/agent-sre-ecriture-production/who-decides-fr.svg" alt="Schéma en trois niveaux : l’agent lit et essaie si la personne l’a autorisé, il publie et déploie avec les droits d’une personne et les approbations que l’équipe a activées, il prépare seulement les changements de membres, de rôles et de clés et les commandes à distance, qu’une personne confirme" width="1600" height="900" loading="lazy" />
  <figcaption>Plus l’action engage l’équipe, plus une personne intervient.</figcaption>
</figure>

## Le garde-fou en carton

Il faut que je te parle d’un de mes propres garde-fous, parce qu’il a l’air plus solide qu’il ne l’est. Avant un déploiement, je demande à l’agent de déclarer que son utilisateur a approuvé le changement, après lui en avoir expliqué la portée. C’est utile, ça lui rappelle de poser la question. Mais mon serveur, lui, n’a aucun moyen de savoir si la conversation a eu lieu. L’agent a pu entendre « oui » là où la personne disait « oui, attends ».

<figure>
  <img src="/blog/agent-sre-ecriture-production/scene.webp" alt="Un robot sourit près d’un garde-corps en carton plié, fixé au ruban adhésif au bord du vide devant une baie de serveurs. À droite, l’ingénieur barbu le regarde de côté, les bras croisés." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>Il restait du ruban. Ça devait suffire.</figcaption>
</figure>

Au final, ce sur quoi je m’appuie, ce sont les contrôles que l’agent ne peut pas remplir à notre place : l’approbation d’une autre personne, et un canary imposé par l’équipe au-delà d’un certain nombre de machines. Par contre, les deux sont éteints par défaut, c’est à l’équipe de les allumer. Une ceinture de sécurité, il faut quand même la boucler.

Du coup, quand un éditeur te déroule sa liste de garde-fous, pose-lui une question toute simple : lesquels sont dans le prompt, et lesquels sont dans le code ? Un règlement intérieur affiché à l’entrée, c’est bien, mais je dors mieux quand il y a aussi une serrure.

## Par quoi je commencerais chez un client

Je commencerais par laisser l’agent en lecture seule et par mettre en place son évaluation, un peu comme une période d’essai avec un vrai suivi. À chaque incident, on compare son diagnostic avec ce que l’équipe a réellement trouvé, et on garde la trace de ce qu’il a regardé, de ce qu’il a raté, et de la cause qu’on a fini par confirmer.

C’est un très bon moyen de collecter des preuves, et elles servent deux fois. D’abord à améliorer l’agent, car un mauvais diagnostic te montre souvent le contexte ou l’outil qui lui manquait. Ensuite à lui faire confiance petit à petit, sur la base de ce qu’il a déjà réussi chez toi, un peu comme avec un nouveau dans l’équipe. Et quand quelqu’un te demande pourquoi on le laisse aller plus loin, tu as un dossier à lui montrer.

À partir de là, j’ouvrirais une action à la fois, en commençant par celles qui se défont facilement, avec un accord humain à chaque fois.

Et pour choisir la toute première, je me poserais les questions qu’on se pose après un incident, mais avant. Est-ce qu’on sait revenir en arrière, et est-ce que quelqu’un l’a déjà fait en vrai, ou est-ce que c’est juste écrit dans un wiki ? Si l’agent se trompe de cible, est-ce qu’il touche une machine ou tout le parc ? Et qui voit passer l’action, au moment où elle passe ?

S’il manque une réponse, l’agent rédige la commande, et quelqu’un la relit et trouve la réponse avant de la lancer. En démo, ça fait moins rêver, je te l’accorde. Mais à trois heures du matin, je préfère une commande prête à relire à un redémarrage que je découvre dans le journal.
