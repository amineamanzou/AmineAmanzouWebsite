---
title: "Évaluer un agent d’incident : tous mes contrôles sont verts, et je ne sais pas s’il a raison"
locale: "fr"
articleSlug: "evaluer-agent-incident"
translationKey: "evaluate-incident-agent"
publishedAt: "2027-02-11"
label: "Agentic SRE / Évaluation"
readTime: "4 min"
excerpt: "Mon agent d’investigation respecte son budget, cite ses sources et termine son travail. Sur la qualité du diagnostic, mon évaluation répond « non évaluable ». Voilà pourquoi je l’ai voulu ainsi."
heroImage: "/blog/evaluer-agent-incident/cover.webp"
heroImageAlt: "L’Ingénieur Peu Fiable hausse les épaules entre six coches vertes et trois points d’interrogation jaunes, au-dessus d’une citation [8] qui pointe vers le vide"
pillar: "agentic-sre"
intent: "informational"
primaryQuery: "incident response agent evaluation"
relatedOffer: "fractional_lead"
seoTitle: "Évaluer un agent d’incident : ce qui se mesure, ce qui manque"
seoDescription: "Six contrôles mécaniques, trois dimensions non évaluables : comment j’évalue un agent d’investigation SRE sans confondre exécution et bon diagnostic."
keywords: ["agent SRE", "évaluation", "réponse à incident", "OpenSRE"]
---

Le 21 octobre 2026, mon agent d’investigation a terminé son bilan quotidien. 21 appels d’outils, dans le budget, avec des références vers ses observations, bref, un élève modèle. Je lance l’évaluation, et il sort six contrôles sur six. J’aurais pu prendre une capture d’écran et aller me vanter sur LinkedIn.

Mais juste en dessous, il y a trois lignes marquées « not evaluable » : est-ce qu’il a regardé au bon endroit, est-ce que son diagnostic est bon, et est-ce que l’application est revenue à la normale. En gros, tout ce qui m’intéresse. Donc aujourd’hui on va parler d’évaluation d’agents SRE : ce qu’on arrive à mesurer avec un simple script, et comment on s’approche de la question qui fâche, à savoir si l’agent a raison.

## Ce qu’un script sait faire

L’agent, c’est [OpenSRE](https://github.com/Tracer-Cloud/opensre), branché sur mon infrastructure avec des outils en lecture seule, et j’ai raconté [le montage ici](https://theunreliable.engineer/blog/timestral-opensre-observability/). Après chaque enquête, un script relit les reçus et les traces. Il n’y a aucun modèle là-dedans, c’est du bon vieux code qui répond toujours la même chose à la même question.

Il commence par des choses très terre à terre. Est-ce que l’enquête est allée au bout, et est-ce qu’elle a tenu dans ses 24 appels et ses quinze minutes ? Ensuite il vérifie que l’agent a lu au moins un élément de contexte et qu’il est revenu avec une observation, histoire d’être sûr qu’il s’est au moins levé de son fauteuil. Puis il prend chaque référence citée et regarde si elle pointe vers un résultat qui existe. Et pour finir, il s’assure que la trace enregistrée correspond à ce qui a été capturé, et que les réponses viennent bien du modèle prévu.

C’est bête et méchant, et ça me rend service. Un agent qui s’arrête en route, qui sort une référence de son chapeau ou qui brûle son budget, il se fait attraper.

## La citation qui fait sérieux

Là où il faut se méfier, c’est sur les citations. Imaginons que l’agent écrive que la file de jobs est bloquée, et qu’il cite l’appel numéro 8. Mon script va voir l’appel numéro 8, il existe, il a renvoyé quelque chose, et hop, tampon vert.

Mais est-ce que l’appel numéro 8 parlait de la file de jobs ? Est-ce que les chiffres vont dans le sens de la phrase ? Ça, le script n’en a aucune idée. C’est comme un mémoire d’étudiant avec quinze notes de bas de page : ça impressionne, et il faut quand même ouvrir les livres.

J’ai donc écrit cette limite directement dans la note. Elle précise que les références existent, et que ça ne suffit pas à dire qu’elles soutiennent l’affirmation. Comme ça, quand on lit le score, on lit aussi le mode d’emploi.

## Résister à la tentation du chiffre

J’aurais pu demander à un autre modèle de noter le diagnostic. Il m’aurait sorti un 8 sur 10 avec un aplomb incroyable, et j’aurais fini par le mettre dans un graphique.

Mais pour savoir si un diagnostic est juste, il faut connaître la vraie cause, et il faut que ce soit quelqu’un d’autre que l’agent qui l’ait établie. Sur ces enquêtes, je ne l’avais pas. Du coup le script le dit, tout simplement, avec la raison.

Même chose pour la note globale, j’ai préféré m’en passer. Si tu fais la moyenne de six verts et de trois points d’interrogation, tu obtiens un très joli score, et les trois points d’interrogation passent sous le tapis. Or c’est justement là que je veux qu’on regarde.

<figure>
  <img src="/blog/evaluer-agent-incident/what-is-proven-fr.svg" alt="Schéma en deux colonnes : à gauche six contrôles mécaniques validés, à droite trois dimensions non évaluables, le périmètre, la qualité du diagnostic et la reprise de l’application" width="1600" height="900" loading="lazy" />
  <figcaption>Six contrôles validés par le code, et trois questions qui attendent leur réponse.</figcaption>
</figure>

## Un trou reste un trou

J’ai essayé de garder cette logique partout. Quand la trace est incomplète, le contrôle répond qu’il lui manque une preuve, et il s’arrête là. Quand le nombre de tokens n’est pas remonté, la case du coût reste vide, parce que si tu mets un zéro à la place, ton agent devient gratuit dans le tableau de bord. C’est la meilleure optimisation FinOps du monde, jusqu’à la facture.

Et quand mon script enregistre les notes dans Langfuse, il va les relire derrière avant d’annoncer que c’est publié. Une réponse HTTP correcte, c’est le serveur qui te dit « bien reçu ». Moi je préfère aller voir dans la boîte.

Tant qu’on en est là, aucun diagnostic ne déclenche tout seul une correction de code dans mon workflow, même avec tous les voyants au vert. C’est aussi pour ça que cet agent garde des outils de lecture, et j’ai expliqué [où je mets la limite](/blog/agent-sre-ecriture-production/) quand on veut le laisser agir.

## La suite : lui faire passer un vrai examen

Pour pouvoir noter le diagnostic, il me faut des incidents dont je connais déjà la réponse. J’ai prévu 32 cas, 24 pour régler l’agent et 8 que je garde sous clé, avec à chaque fois une cause validée sans lui. Le plus délicat, ce sera de ne rien laisser traîner qui date d’après l’incident dans ce qu’on lui donne à lire, y compris un ticket complété après coup. Sinon, on lui glisse le corrigé avec le sujet, et il aura 20 sur 20 sans avoir rien compris.

<figure>
  <img src="/blog/evaluer-agent-incident/scene.webp" alt="Un petit robot vert sourit derrière un pupitre et brandit une copie marquée 20/20 en rouge. Le corrigé jaune, marqué de coches vertes, dépasse de la copie." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>Il n’a même pas eu besoin de réviser.</figcaption>
</figure>

Ce corpus reste à construire, et je parlerai de taux de réussite le jour où il existera. En attendant, si un éditeur te montre fièrement son pourcentage de bons diagnostics, demande-lui combien de cas il a joués, qui a établi la vraie cause, et ce que devient la note quand l’agent répond « je ne sais pas ». Pose-toi les mêmes questions sur ton agent à toi. Moi, c’est la deuxième qui me fait transpirer.
