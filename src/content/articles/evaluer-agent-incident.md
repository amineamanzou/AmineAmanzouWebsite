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
proofLevel: "lab"
---

Le 21 octobre, mon agent d’investigation a terminé son bilan quotidien. 21 appels d’outils, dans le budget, avec des références vers ses observations. J’ai passé l’évaluation : six contrôles, six fois « pass ».

Et trois lignes marquées « not evaluable » : le bon périmètre, la qualité du diagnostic, le retour à la normale de l’application. Les trois qui m’intéressent le plus.

## Ce que je sais vérifier avec du code

L’agent, c’est [OpenSRE](https://github.com/Tracer-Cloud/opensre), branché sur mon infrastructure avec des outils en lecture seule. J’ai raconté [le montage ici](https://theunreliable.engineer/blog/timestral-opensre-observability/). Après chaque enquête, un script relit les reçus et les traces. Aucun modèle n’intervient dans cette note.

<div class="table-scroll" role="region" aria-label="Contrôles mécaniques de l’agent" tabindex="0">

| Contrôle | Ce qu’il vérifie |
|---|---|
| Exécution | L’enquête est allée au bout |
| Budget | 24 appels et 15 minutes au maximum |
| Contexte et preuves | Au moins une lecture de contexte et une observation disponible |
| Citations | Chaque référence pointe vers un résultat qui existe |
| Trace | Ce qui est enregistré correspond à ce qui a été capturé |
| Modèle | Les réponses viennent bien du modèle prévu |

</div>

Ces contrôles sont bêtes, et ils me servent. Ils attrapent un agent qui s’arrête en route, qui invente une référence ou qui brûle son budget.

## Le piège de la citation

Prenons le contrôle des citations. L’agent écrit que la file de jobs est bloquée et cite l’appel numéro 8. Mon script vérifie que l’appel numéro 8 existe et qu’il a renvoyé quelque chose.

Il ne vérifie pas que l’appel numéro 8 parle de la file de jobs. Ni que les chiffres vont dans le sens de la phrase. Un rapport avec quinze références valides a l’air sérieux, et il peut raconter n’importe quoi.

J’ai donc écrit la limite dans la note elle-même : les références existent, ça ne prouve pas qu’elles soutiennent l’affirmation. Celui qui lit le score lit aussi cette phrase.

## Pourquoi « non évaluable » plutôt que zéro

Je pouvais demander à un modèle de noter le diagnostic. Il m’aurait donné un chiffre, et j’aurais fini par le mettre dans un graphique.

Pour savoir si un diagnostic est juste, il me faut la vraie cause, établie par quelqu’un d’autre que l’agent. Sur ces enquêtes, je ne l’avais pas. Alors le script l’écrit, avec la raison : l’exécution ne suffit pas.

Je n’ai pas non plus de note globale. Une moyenne de six verts et trois inconnus donnerait un beau score, et cacherait les trois inconnus.

<figure>
  <img src="/blog/evaluer-agent-incident/what-is-proven-fr.svg" alt="Schéma en deux colonnes : à gauche six contrôles mécaniques validés, à droite trois dimensions non évaluables, le périmètre, la qualité du diagnostic et la reprise de l’application" loading="lazy" />
  <figcaption>Ce que l’évaluation prouve, et ce qu’elle laisse ouvert.</figcaption>
</figure>

## Une donnée manquante reste manquante

Il y a un autre détail qui change la lecture. Si la trace est incomplète, le contrôle ne passe pas en échec et ne passe pas en réussite. Il dit qu’il manque une preuve.

Même logique pour le coût : quand le nombre de tokens n’est pas remonté, il reste vide. Un zéro à la place, et ton agent devient gratuit dans le tableau de bord.

Pour l’enregistrement des notes, c’est pareil. Mon script relit ce qu’il vient d’écrire dans Langfuse avant d’annoncer que c’est publié. Une réponse HTTP correcte ne me suffit pas.

## Ce que ça m’interdit

Dans mon workflow, aucun diagnostic ne déclenche tout seul une correction de code, même quand tous les contrôles mécaniques passent.

C’est aussi pour ça que cet agent garde des outils de lecture. J’ai détaillé [où je mets la limite](/blog/agent-sre-ecriture-production/) quand on veut le laisser agir.

## La suite : des cas dont je connais la réponse

Pour noter le diagnostic, il me faut un corpus. J’ai prévu 32 cas, 24 pour régler et 8 gardés de côté, avec une cause validée indépendamment de l’agent. Et une règle : aucune information postérieure à l’incident ne doit traîner dans ce qu’on lui donne, sinon il lit la réponse.

Ce corpus n’est pas encore construit. Tant qu’il n’existe pas, je n’annonce pas de taux de réussite.

Si un éditeur te montre un pourcentage de bons diagnostics, demande-lui trois choses : combien de cas, qui a établi la vraie cause, et ce que devient la note quand l’agent répond qu’il ne sait pas. Tu peux poser les mêmes questions à ton propre agent. Moi, sur la deuxième, je n’ai pas encore de bonne réponse.
