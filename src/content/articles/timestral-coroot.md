---
title: "J’ai ajouté Timestral au benchmark de Coroot. Tu m’appelles à 4 h ou à 4 h 48 ?"
locale: "fr"
articleSlug: "timestral-coroot"
translationKey: "timestral-coroot"
publishedAt: "2027-02-18"
label: "SRE / Alerting"
readTime: "7 min"
excerpt: "Deux règles d’alerte, le même incident et 48 minutes d’écart. Je te laisse le téléphone d’astreinte le temps de te raconter ce que j’ai testé avec Timestral sur CPU."
heroImage: "/blog/timestral-coroot/cover.webp"
heroImageAlt: "L’Ingénieur Peu Fiable décroche un téléphone jaune entre deux réveils qui sonnent à 4 h et à 4 h 48."
pillar: "reliability"
intent: "case-study"
primaryQuery: "Timestral détection d’anomalies Coroot"
relatedOffer: "diagnostic"
seoTitle: "Timestral sur CPU et le benchmark d’alertes de Coroot"
seoDescription: "J’ai testé Timestral-28M sur les 31 scénarios de Coroot. Rejoue les pics de latence et choisis quand appeler l’astreinte, puis compare nos décisions."
keywords: ["Timestral", "Coroot", "latence p99", "astreinte", "détection d’anomalies"]
proofLevel: "lab"
---

Si tu me proposes de dormir 48 minutes de plus quand je suis d’astreinte, je signe tout de suite. Si tu m’expliques que pendant ces 48 minutes les clients galèrent à passer commande, j’aimerais bien savoir qui a configuré l’alerte.

Bon, en l’occurrence, c’est moi. Et j’ai aussi configuré celle qui appelle 48 minutes avant.

Je suis tombé sur le [benchmark de Coroot](https://anomaly-detection.coroot.com/). Ils ont mis des règles statistiques et des modèles d’IA devant des courbes de temps de réponse, avec une question que je trouve excellente. Est-ce que là, maintenant, tu réveilles quelqu’un ?

J’ai récupéré [leur code](https://github.com/coroot/anomaly-detection) et j’y ai ajouté Timestral, un modèle de Mistral qui fait des prévisions. La version que [j’ai proposée à Coroot](https://github.com/coroot/anomaly-detection/pull/2) tourne sur CPU et prend **27 bonnes décisions sur 31, sans un seul faux appel**. Les deux règles qui se disputent mes 48 minutes de sommeil, je les ai bricolées ensuite de mon côté.

## Tiens, je te passe l’astreinte

Tu surveilles une application web. En temps normal, si tu ranges cent requêtes de la plus rapide à la plus lente, la 99e met à peu près 240 millisecondes. C’est le fameux p99. Toutes les quinze secondes, tu en récupères une nouvelle valeur.

Ça commence à monter, ça redescend. Six minutes après, rebelote. Si tu as déjà vu passer un ticket « lenteurs aléatoires » avec comme pièce jointe une capture d’écran où tout va bien, tu vois à peu près le sujet.

Avance dans la courbe et arrête-toi à la minute où tu m’appellerais.

<figure>
  <div data-timestral="spikes">Les pointes reviennent toutes les six minutes. Coroot situe l’appel entre les minutes 98 et 116. Mes deux règles appellent à 101 et à 149.</div>
  <figcaption>Maximum des quatre p99 par minute, arrondi à la milliseconde. Scénario synthétique <a href="https://github.com/coroot/anomaly-detection/blob/2084eff9850dfc9587e7680d380db48103d26616/data/manifest.json">« growing spikes » de Coroot</a>. Graphique et essais personnels.</figcaption>
</figure>

Coroot a fabriqué 31 scénarios de deux heures et demie. Sur 13, il faut appeler. Sur les 18 autres, tu me laisses dormir. Ils ont même indiqué, pour chaque incident, à quel moment ils auraient passé le coup de fil. Et pour la note, ils regardent uniquement si le téléphone a sonné au moins une fois.

Du coup, sur cette courbe, tu appelles à la minute 149 d’un test qui en dure 150, tu as le point. Tu as même le temps de me laisser un message.

## Comment j’ai fait rentrer Timestral là-dedans

[Timestral-28M](https://huggingface.co/mistralai/Timestral-28M), c’est 28 millions de paramètres. Tu lui donnes une série de mesures et il te propose la suite, avec une fourchette de valeurs. J’ai fait tourner ça en local sur CPU avec un seul fil d’exécution, sans carte graphique et sans l’entraîner sur ces courbes.

Pour l’ajouter au benchmark, [j’ai écrit un petit script Python](https://github.com/coroot/anomaly-detection/pull/2/files). Je charge le modèle une fois, je récupère les mêmes courbes que les autres détecteurs et j’écris mes « oui » et mes « non » dans le format que Coroot attend. Ça fait 91 décisions par courbe, de la minute 60 à la minute 150, soit 2 821 au total. Je laisse leur code compter les points.

À chaque minute, Coroot me passe la dernière heure de mesures. Imaginons qu’il soit 10 h. Je montre à Timestral ce qui s’est passé entre 9 h et 9 h 30 et je lui demande de prévoir jusqu’à 10 h. J’ai déjà la réponse, je la lui ai cachée. À 10 h 01, je décale tout d’une minute et je recommence.

Pour chacun des quatre points de la dernière minute, je regarde si le p99 mesuré dépasse la borne haute prévue pour ce point. J’ai pris le quantile à 99 %. Ça fait deux 99 en deux phrases, j’avoue que je ne t’aide pas beaucoup. Le premier concerne les requêtes des utilisateurs. Le deuxième, ce que le modèle s’attend à voir sur la courbe.

Dans le code que j’ai proposé à Coroot, il faut que toutes les mesures disponibles de la minute dépassent leur borne. S’il n’y en a aucune, je ne déclenche rien. Ensuite Coroot attend trois « oui » d’affilée.

Reviens à la minute 99 sur ta courbe. Le graphique te montre le plus haut des quatre points, 1 786 millisecondes. Moi, dans mon script, j’ai les quatre sous les yeux. En arrondissant, ça donne 1 786, 1 664, 1 640 et… 268 millisecondes. Les trois premiers dépassent leur borne, le dernier rentre dans les clous. Du coup, **je n’ai même pas mon premier « oui »**.

## Et si je ne lui cache qu’une minute ?

J’ai aussi essayé de lui donner 59 minutes pour en prévoir une. Sur les 18 scénarios où il fallait se taire, impeccable. Sur les 13 où il fallait appeler, il s’est tu aussi. J’avais réinventé le mode avion.

<figure>
  <div data-timestral="split">En exigeant tous les points disponibles, j’obtiens 18/31 en 59/1, 26/31 en 45/15, 27/31 en 30/30 et 26/31 en 15/45. En 30/30, accepter la moitié des points récupère deux incidents et ajoute un faux appel.</div>
  <figcaption>Mes huit essais sur les <a href="https://github.com/coroot/anomaly-detection/tree/2084eff9850dfc9587e7680d380db48103d26616/data">31 séries de Coroot</a>. Même modèle, même délai de confirmation de trois minutes. Les résultats sont précalculés.</figcaption>
</figure>

J’ai commencé par le 30/30. Essaie maintenant le 15/45 en demandant à la moitié des points de dépasser leur borne. Tu fais mieux que ma proposition sur GitHub, 28/31 sans faux appel, avec cinq premières alertes dans le créneau contre une seule en 30/30 avec ma règle. J’ai choisi la taille du modèle, le découpage et la règle en ayant vu le sujet. Il faut lire mon 27/31 en conséquence.

Avec la version proposée à Coroot, j’attrape neuf incidents sur treize. Les quatre qui passent à travers sont les pointes que tu viens de voir, une alternance entre rapide et lent, un pic suivi d’une dégradation durable et un cas où la moitié du parc rame.

Dans [la version de novembre du benchmark](https://github.com/coroot/anomaly-detection/tree/2084eff9850dfc9587e7680d380db48103d26616), la règle de Coroot appelée `burn_rate` fait déjà 30/31. Elle regarde la proportion de mesures qui dépassent une seconde sur les cinq dernières minutes et sur la dernière heure. Une seconde, ça tombe bien ici. Les incidents montent au-delà de 1,3 seconde et les courbes tranquilles restent généralement sous les 400 millisecondes.

Moi, ce qui m’a donné envie de continuer, c’est le coup des pointes. Prise séparément, chacune a la politesse de s’arrêter avant que j’appelle. Mises bout à bout, elles commencent franchement à m’inquiéter.

## J’ai fini par avoir 31/31

Là, on sort de la pull request. J’ai essayé 404 variantes sur les mêmes courbes. En combinant les écarts à la prévision avec le temps passé au-dessus d’une seconde, j’ai obtenu mes 31 bonnes réponses.

Et sur les treize incidents, combien de fois est-ce que j’ai appelé dans le créneau indiqué par Coroot ?

Une.

Dix fois, j’appelle trop tôt, parfois de deux minutes, parfois de vingt-sept. Deux fois trop tard, dont ta courbe à la minute 149.

J’ai figé cette règle et j’ai demandé au générateur de Coroot de me refaire dix fois les 31 scénarios en faisant varier le bruit. Résultat, 295 sur 310, deux faux appels et treize incidents manqués.

J’ai repris le problème en me posant deux questions. Sur les cinq dernières minutes, est-ce qu’au moins la moitié des mesures dépassent à la fois une seconde et la valeur médiane prévue par Timestral ? Et si ça va mieux entre deux pics, est-ce que les pics prennent de l’ampleur ?

Pour la deuxième, je cumule ce qui dépasse une seconde et s’écarte nettement de la prévision. Il me faut au moins deux épisodes distincts et je compare les dix dernières minutes aux dix précédentes. L’une ou l’autre des deux règles peut donner le « oui ».

Et là, à la minute 99, j’ai mon premier « oui ». À 100 et à 101, le temps de réponse est redescendu, mais j’ai toujours les pics précédents dans mes vingt minutes d’historique. Ça sonne. **101 au lieu de 149**, pile dans le créneau de Coroot, entre 98 et 116. Les deux règles font 31/31, mais cette fois onze des treize premiers appels tombent dans le créneau.

## Et si j’enlève Timestral ?

Pour choisir cette deuxième combinaison, j’ai essayé 549 variantes sur 155 séries. Je l’ai ensuite figée et testée sur 310 nouveaux tirages. 310 bonnes décisions. Sur les 130 incidents, j’appelle 115 fois dans le créneau, dix fois trop tôt et cinq fois trop tard.

À ce stade, avec toutes les règles que j’avais ajoutées, je me suis demandé si Timestral servait encore à quelque chose. J’ai donc retiré les conditions qui utilisent ses prévisions, sans toucher aux autres réglages.

Je retrouve les 130 incidents. J’ai toujours 115 appels dans le créneau. Et je gagne dix faux appels, tous sur le même scénario.

La nuit, il y a tellement peu de trafic que le p99, c’est en gros la requête la plus lente. Une mesure sur quatre se balade entre une seconde et une seconde et demie. Ça fait ça toute la nuit. Tu peux passer des heures à chercher ce qui a changé.

Rien.

Sur les dix tirages de ce même scénario, tenir compte de la prévision m’aurait évité de me lever dix fois. Pour un modèle de cette taille qui tourne sur CPU, je trouve ça sacrément impressionnant. Le gros du progrès sur l’heure de l’appel vient de la règle que j’ai écrite. Et je n’ai pas essayé de réoptimiser la version sans modèle pour voir si elle pouvait faire aussi bien.

## J’ai quand même réussi à me faire appeler avec un seul point

Je coupe les mesures pendant quinze minutes. Je laisse un point à une seconde et demie. Il représente 100 % des mesures disponibles sur cinq minutes. La minute d’après, ma fenêtre glisse, le point est toujours là. Encore une minute, pareil. Trois « oui ».

<figure>
  <img src="/blog/timestral-coroot/scene.webp" alt="L’Ingénieur Peu Fiable examine à la loupe trois photos du même point rouge à moustache." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>J’ai trois témoins. Ils ont exactement la même moustache.</figcaption>
</figure>

J’ai donc exigé de recevoir au moins 80 % des mesures attendues. Sur cinq minutes, ça fait seize points sur vingt, quelle que soit leur valeur. Mon témoin à moustache peut rentrer chez lui.

J’ai essayé sur 40 séries, dont 20 avec incident, en retirant 30 % des mesures au hasard. À 80 % de couverture, je rate treize incidents sur vingt, sans faux appel. À 50 %, j’en rate quatre et je prends deux faux appels. Tu choisis lequel pour ton équipe ?

Me faire appeler pour un seul point, ça m’a rappelé [ma semaine d’astreinte chez Orange](/blog/reduire-fatigue-alerte/) où je me faisais appeler tous les matins à 4 h pour des logs. Les 4 h de la couverture, je les ai vécues. Les 4 h 48, c’est pour te donner une idée de l’écart.

J’ai beau changer le bruit, je rejoue toujours les mêmes 31 histoires du générateur de Coroot. Il me reste à voir ce que ça donne sur de vrais incidents.

Le jour où je le branche sur une appli, je sais déjà quelle courbe je vais demander à l’équipe. Celle du dernier incident où c’est le client qui a appelé en premier. À quelle minute mon alerte serait-elle partie ? Avant son coup de fil, ou après ?

<link rel="stylesheet" href="/blog/timestral-coroot/replay.css" />
<script type="module" src="/blog/timestral-coroot/replay.js"></script>
