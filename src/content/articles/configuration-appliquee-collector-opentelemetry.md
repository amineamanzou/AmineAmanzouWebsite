---
title: "Quelle configuration tourne vraiment sur tes Collectors ?"
locale: "fr"
articleSlug: "configuration-appliquee-collector-opentelemetry"
translationKey: "collector-applied-configuration"
publishedAt: "2027-01-21"
label: "OpenTelemetry / Fleet management"
readTime: "6 min"
excerpt: "La PR est mergée, le pipeline est vert, et quelqu’un demande quelle version tourne sur les machines. Fausses dérives, retours arrière et erreurs introuvables : comment je lis une flotte de Collectors avec OpAMP."
heroImage: "/blog/configuration-appliquee-collector-opentelemetry/cover.webp"
heroImageAlt: "L’Ingénieur Peu Fiable examine un rouleau à la loupe, à côté de deux fiches différentes, v12 à 14:05 et v11 à 14:02, et de trois machines marquées d’une coche, d’une croix et d’un point d’interrogation"
pillar: "fleet-management"
intent: "case-study"
primaryQuery: "OpenTelemetry Collector effective configuration"
relatedOffer: "otel_sprint"
seoTitle: "Quelle configuration tourne sur tes Collectors OpenTelemetry ?"
seoDescription: "Configuration demandée, appliquée ou en échec : comment repérer un vrai drift avec OpAMP, sans se faire avoir par les fausses alertes."
keywords: ["OpenTelemetry Collector", "OpAMP", "configuration effective", "fleet management"]
---

Tu modifies la configuration de tes Collectors OpenTelemetry, la PR est mergée, le pipeline est tout vert, et là quelqu’un te demande quelle version tourne vraiment sur les machines. Petit silence dans la salle. C’est le sujet du jour : la détection de drift, c’est-à-dire savoir si un Collector fait encore ce qu’on lui a demandé, ou s’il vit sa vie de son côté.

En théorie, un outil de fleet management avec une bonne interface répond à cette question en deux secondes. En pratique, il y a un protocole pour faire remonter l’information, OpAMP, et ensuite il faut une méthode pour interpréter ce qui remonte. Je m’y suis cogné en décembre sur mon projet personnel de gestion de flotte : mon écran criait à la dérive sur des Collectors qui me renvoyaient exactement ce que je leur avais envoyé.

## Ce que le Collector veut bien te dire

Quand je suis en prod et que je dois intervenir, j’aime que ce soit clair. Devoir deviner un drift, franchement, c’est pas ce dont on a besoin à ce moment-là. Et ça tombe bien, les contributeurs du projet [OpAMP](https://github.com/open-telemetry/opamp-spec/blob/main/specification.md) ont tout prévu, ou presque.

En gros, un agent peut remonter deux choses, s’il a annoncé qu’il savait le faire. D’abord un accusé de réception : voici l’empreinte de la dernière configuration que j’ai reçue, et soit je suis en train de l’appliquer, soit je l’ai appliquée, soit je me suis cassé les dents dessus. Ensuite sa configuration effective, donc le document qu’il dit utiliser à l’instant T. Le premier répond à ma demande, et le second me permet de voir si quelqu’un est passé derrière moi entre-temps.

Du coup, on se dit que c’est plié. On compare ce qu’on a envoyé avec ce qui revient, si c’est pareil on affiche du vert, et on passe à autre chose. Bon, j’ai essayé, et c’est un peu plus compliqué que ça.

## La fausse alerte qui use tout le monde

Mon serveur calculait deux empreintes du même contenu, avec deux recettes légèrement différentes. L’une écrivait toujours la longueur du type de fichier, même quand il était vide, et l’autre non. Autant demander à deux personnes de peser le même gâteau, l’une avec le plat et l’autre sans : elles ne tomberont jamais d’accord. Résultat, un agent qui me rendait ma configuration à l’octet près passait en dérive, pendant qu’une autre partie du même produit, qui calculait correctement, le trouvait parfaitement synchronisé.

<figure>
  <img src="/blog/configuration-appliquee-collector-opentelemetry/scene.webp" alt="Deux balances portent le même gâteau, à gauche sur un gros plat rouge et à droite directement sur le plateau. Les aiguilles divergent et un gyrophare rouge clignote entre les deux." width="1280" height="720" loading="lazy" decoding="async" />
  <figcaption>Le plat vient de réveiller l’astreinte.</figcaption>
</figure>

Le bug est bête et il se corrige vite. Ce qui me gêne, c’est l’effet sur la personne d’astreinte. Imagine-la qui ouvre l’interface : toute la flotte est en alerte, elle vérifie, et il n’y a rien. Au bout de deux fois, elle ne regarde plus cette colonne, et le jour où un Collector dérive pour de bon, il peut toujours agiter les bras.

## Comparer les octets, une fausse bonne idée

Après, même avec le bon calcul, il reste un cas où cette comparaison ne peut pas marcher. Quand tu passes par le Supervisor OpenTelemetry officiel, il ajoute, dans mon montage en tout cas, sa propre extension `opamp` au document, puis le Collector complète avec ses valeurs par défaut. Au final, ce qui revient ne ressemble plus vraiment à ce que tu as envoyé, et pourtant le Collector se porte comme un charme.

Il a donc fallu raisonner autrement. Quand on relit une configuration à la main, on ne compte pas les octets, on regarde si tout ce qu’on a demandé est bien là. C’est ce que je fais maintenant : une fois que le Collector annonce avoir appliqué ma version, je vérifie que je retrouve chaque composant, et que chaque pipeline a ses receivers, ses exporters et ses processors, dans le bon ordre pour ces derniers. Ce contrôle ne vaut que sur un document remonté avec cette annonce ou après elle, jamais sur celui d’avant la demande. Et s’il n’arrive pas, n’attends pas indéfiniment : un agent OpAMP a le droit de ne pas renvoyer ce qui n’a pas changé, et le serveur peut lui demander un rapport complet (c’est le drapeau `ReportFullState`). Si le compte est bon, je prends ce document comme photo de référence, et tout ce qui bouge ensuite par rapport à la photo, c’est du drift.

Il y a une autre limite, autant la dire : le contrôle regarde la présence et l’ordre, pas chaque valeur. Si un exporter revient avec une autre adresse dès le premier document, elle part dans la photo avec le reste. Mon serveur la compte comme une valeur réécrite, mais il ne parle pas de drift. Et un composant en trop part dans la photo lui aussi, puisque le Supervisor en ajoute un. Donc pour une adresse ou une limite qui compte vraiment, ou si tu veux être sûr que rien ne s’est invité, ouvre la configuration effective et lis-la avant de faire confiance au vert.

Il y a quand même deux subtilités. Quand le Collector change de version, je refais la photo, puisque ses valeurs par défaut ont pu bouger avec. Un changement glissé au même moment part dedans, donc regarde la différence avant de l’accepter. Et certaines valeurs sont réécrites à chaque démarrage, typiquement un numéro de processus ou un port local, donc je les ignore, sauf si c’est moi qui les ai fixées.

Et quand je n’ai pas de preuve, je laisse l’état en attente. Un écran qui avoue qu’il ne sait pas, à la rigueur, ça me va. Un écran qui affiche du vert pour être poli, beaucoup moins.

<figure>
  <img src="/blog/configuration-appliquee-collector-opentelemetry/asked-or-applied-fr.svg" alt="Schéma : la configuration demandée part vers le Collector, qui renvoie un statut et sa configuration effective ; selon la réponse, l’état est appliqué, en dérive, en échec ou en attente" width="1600" height="900" loading="lazy" />
  <figcaption>Quatre états possibles, selon ce que le Collector a répondu.</figcaption>
</figure>

## Le jour où le Collector te dit non

Le 23 décembre 2026, j’ai rejoué tout le parcours sur une installation neuve, avec deux vrais Collectors et le Supervisor 0.165.0. J’ai envoyé une configuration impeccable sur le papier, mais qui explose au démarrage, histoire de voir comment tout ce petit monde réagit. Et là, chapeau au retour arrière : la nouvelle version est refusée, la précédente reprend sa place, et elle tournait encore après un redémarrage. C’est mon essai, pas une garantie : le statut « échec », quand il porte l’empreinte de ta version, dit qu’elle n’est pas passée, pas que l’ancienne tourne. Avant de souffler, regarde la configuration effective et, si l’agent le remonte, l’état de santé, et l’heure de chacun : seul compte ce qui est remonté après l’échec. Un document plus vieux montre l’ancienne version même quand le Collector est par terre. Et s’il n’arrive rien de plus récent, ce qui est permis quand rien n’a changé du point de vue de l’agent, demande-lui un rapport complet et lis celui-là. Regarde surtout depuis quand le Collector tourne : un Supervisor peut répéter le dernier document qu’il connaît.

Ensuite j’ai voulu savoir pourquoi ça avait échoué, et c’est une autre histoire. Le Supervisor répond « Agent exited unexpectedly with exit code 1 while applying configuration ». En gros, ça n’a pas marché parce que ça n’a pas marché. L’adresse d’écoute fautive n’est pas dans ce message, et une fois le retour arrière passé, je l’ai cherchée dans l’état du Collector, dans son fichier de log et dans les journaux du conteneur, sans jamais la retrouver.

Donc le service est debout, mais l’enquête repart avec un code de sortie pour seul indice. Si le retour arrière est ton filet de sécurité, demande-toi dès maintenant où tu iras lire l’erreur le jour où tu tomberas dedans. Dans mon cas, ça veut dire faire un essai sur un Collector de test avant d’envoyer la configuration aux autres.

## Regarde l’heure avant de paniquer

Imagine que tu demandes un changement à 14 h 05 et que l’inventaire affiche encore l’ancienne version. La tentation, c’est de relancer le déploiement. Mais de quand date cette information ? Si le Collector a donné de ses nouvelles à 14 h 02, il parlait du monde d’avant ta demande. Il a peut-être déjà fait le travail depuis, il n’a juste pas encore eu l’occasion de te le dire.

C’est pour ça que je veux voir l’heure de la réponse juste à côté de la version, et que je commence toujours par elle. Je parle de l’heure où ce statut ou ce document est remonté, pas de la dernière fois où la machine a donné signe de vie : un Supervisor peut continuer à répondre alors que son Collector est par terre. Et je compare deux heures prises sur la même horloge, celle du serveur. Si la réponse est plus récente que ma demande, qu’elle dit que c’est appliqué et qu’elle porte l’empreinte de la configuration que j’ai demandée, la demande est passée. Il me reste à contrôler la configuration effective, comme plus haut, et là je passe à la machine suivante. Si elle dit seulement que c’est en cours, ce n’est ni un succès ni un échec, et je laisse l’état en attente. Si la réponse est plus ancienne que ma demande, j’attends un peu, et si ça dure, je vais regarder du côté de la connexion. Et si elle est récente mais porte une autre empreinte, elle parle d’une autre configuration. J’attends la suivante, et si l’empreinte ne change toujours pas, je vérifie ce que mon serveur propose vraiment à ce Collector : ma demande n’est peut-être jamais partie, ou une autre l’a remplacée.

Il reste un piège, le retour à une configuration déjà envoyée. Si ton serveur calcule l’empreinte sur le contenu seul, elle est la même qu’au premier envoi, et un vieux succès arrivé en retard ressemble trait pour trait à celui que tu attends. L’accusé te dit de quelle configuration il parle, pas de quel envoi. Pour les distinguer, tu peux ajouter le numéro du déploiement en commentaire dans la configuration, et l’empreinte change alors à chaque envoi, si ton serveur la calcule sur le texte brut. Vérifie-le une fois. Sinon, laisse l’état en attente tant que tu n’as pas vu la configuration effective passer de l’une à l’autre. Et si ce Collector n’a jamais fait tourner l’autre, parce qu’il était hors ligne ou qu’il l’a refusée, rien ne bougera : demande-lui un rapport complet après ta demande, et lis celui-là. Il te dira ce qui tourne, pas si ton dernier envoi est arrivé : ça, seule une empreinte propre à chaque envoi peut le montrer.

Un échec se lit avec la même règle. Trop ancien, il parle d’une demande d’avant. Récent mais avec une autre empreinte, c’est une autre configuration qui a échoué, et je vérifie ce que mon serveur propose. Dans tous les cas où l’échec est récent, je vérifie d’abord que le Collector est revenu à sa version précédente et qu’il va bien. Ensuite je me retiens de renvoyer la même chose en espérant un miracle, et je cherche la cause. Et il y a le cas le plus agaçant, celui où la configuration a bien été appliquée, puis a changé toute seule. Enfin, toute seule... En général, il y a quelqu’un ou quelque chose derrière, et là je pars à sa recherche.

À mon avis, c’est à ça que sert une interface de fleet management. OpAMP apporte le courrier, et l’écran doit t’éviter d’ouvrir toutes les enveloppes en pleine nuit pour trouver celle qui te concerne.

## Avant de fermer le ticket

Il reste une vérification, et on l’oublie facilement quand tout est vert : est-ce que les données arrivent ? Un Collector peut tourner avec exactement la bonne configuration, pendant que la destination refuse tout ce qu’il envoie et que sa file d’attente gonfle tranquillement. Donc je termine toujours côté backend, pour voir si les signaux que je viens de toucher, venus de ce Collector et datés d’après le changement, sont bien là.

Si tu veux tester ton propre outil, j’ai un petit exercice pour toi. Sur un seul Collector de test, jamais sur la production, parce que rien ne garantit que ton outil revienne en arrière, envoie-lui une configuration valide sur le papier, avec un receiver branché dans une pipeline et qui écoute sur une adresse que la machine n’a pas, et regarde ce qu’il affiche. Ensuite, demande-lui pourquoi ça a échoué. S’il te sort l’adresse en cause, garde-le précieusement.
