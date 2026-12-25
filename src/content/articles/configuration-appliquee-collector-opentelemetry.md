---
title: "Quelle configuration tourne vraiment sur tes Collectors ?"
locale: "fr"
articleSlug: "configuration-appliquee-collector-opentelemetry"
translationKey: "collector-applied-configuration"
publishedAt: "2027-01-21"
label: "OpenTelemetry / Fleet management"
readTime: "4 min"
excerpt: "La PR est mergée, le pipeline est vert, et quelqu’un demande quelle version tourne sur les machines. Ce que mon lab m’a appris sur les fausses dérives, les retours arrière et les causes d’échec qui disparaissent."
heroImage: "/blog/configuration-appliquee-collector-opentelemetry/cover.webp"
heroImageAlt: "L’Ingénieur Peu Fiable examine un rouleau à la loupe, à côté de deux fiches différentes, v12 à 14:05 et v11 à 14:02, et de trois machines marquées d’une coche, d’une croix et d’un point d’interrogation"
pillar: "fleet-management"
intent: "case-study"
primaryQuery: "OpenTelemetry Collector effective configuration"
relatedOffer: "otel_sprint"
seoTitle: "Quelle configuration tourne sur tes Collectors OpenTelemetry ?"
seoDescription: "Configuration demandée, appliquée ou en échec : ce que mon lab OpAMP montre sur les fausses dérives, le retour arrière et l’âge de la dernière réponse."
keywords: ["OpenTelemetry Collector", "OpAMP", "configuration effective", "fleet management"]
proofLevel: "lab"
---

Tu modifies la configuration de tes Collectors OpenTelemetry. La PR est mergée, le pipeline est vert, l’outil affiche que c’est envoyé. Et quelqu’un te demande quelle version tourne sur les machines.

Sur le papier, il suffit de comparer deux empreintes. En décembre, sur mon projet personnel de gestion de flotte, cette comparaison classait en dérive tout Collector qui me renvoyait exactement ce que je lui avais demandé.

## Ce que le Collector te renvoie

Avec [OpAMP](https://github.com/open-telemetry/opamp-spec/blob/main/specification.md), un agent peut remonter deux informations différentes. La première est un statut : voici l’empreinte de la dernière configuration reçue, et je l’ai appliquée, ou j’ai échoué. La seconde est la configuration effective, le document que l’agent dit utiliser.

J’ai besoin des deux. Le statut répond à ma demande. La configuration effective me dit si quelqu’un, ou quelque chose, a changé le résultat depuis.

## Ma première fausse dérive

Mon serveur calculait deux empreintes du même contenu, avec deux recettes légèrement différentes. L’une écrivait toujours la longueur du type de fichier, même vide. L’autre non. Les deux ne pouvaient donc jamais correspondre.

Résultat : un agent qui renvoyait à l’octet près la configuration reçue passait en dérive. Une autre partie du même produit, qui faisait le bon calcul, le disait synchronisé.

Un bug bête, facile à corriger. Mais imagine l’astreinte devant une flotte entière en alerte, alors que tout est en place. Au bout de deux fois, plus personne ne regarde cette colonne.

## La deuxième est plus vicieuse

Avec le Supervisor OpenTelemetry officiel, comparer les octets ne marche pas du tout. Le Supervisor ajoute son extension `opamp`, et le Collector complète ses valeurs par défaut. Le document qui revient est différent du mien, et le Collector va très bien.

J’ai donc changé la règle. Quand le Collector annonce avoir appliqué ma configuration, je vérifie que chaque composant demandé est présent, et que chaque pipeline a ses receivers, ses processors dans le bon ordre et ses exporters. Si c’est bon, ce document devient ma référence. Ensuite, tout changement est une dérive, sauf après une mise à jour du Collector, où je reprends une référence.

Il reste des valeurs réécrites à chaque démarrage, comme un numéro de processus ou un port local. Celles-là, je les ignore, sauf si je les ai fixées moi-même.

Et quand je n’ai pas de preuve, l’état reste en attente. Ni vert, ni rouge.

<figure>
  <img src="/blog/configuration-appliquee-collector-opentelemetry/asked-or-applied-fr.svg" alt="Schéma : la configuration demandée part vers le Collector, qui renvoie un statut et sa configuration effective ; selon la réponse, l’état est appliqué, en dérive, en échec ou en attente" loading="lazy" />
  <figcaption>Quatre états possibles, selon ce que le Collector a répondu.</figcaption>
</figure>

## Une configuration valide peut casser au démarrage

Le 23 décembre, j’ai rejoué le parcours sur une installation neuve avec Docker Compose, deux vrais Collectors et le Supervisor 0.165.0.

J’ai envoyé une configuration valide sur le papier, mais qui échoue au lancement. Le Collector l’a refusée, la précédente est revenue, et elle tournait encore après un redémarrage. De ce côté-là, rien à redire.

Ensuite j’ai cherché pourquoi ça avait échoué. Le Supervisor répond : « Agent exited unexpectedly with exit code 1 while applying configuration ». L’adresse d’écoute fautive n’apparaît pas dans ce message. Après le retour arrière, je ne l’ai retrouvée ni dans l’état du Collector, ni dans son fichier de log, ni dans les journaux du conteneur.

Le service est sauvé, mais la cause de l’échec est perdue. Si tu comptes sur le retour arrière comme filet, prévois où tu iras lire l’erreur. Dans mon cas, ça veut dire essayer la configuration sur un Collector de test avant de l’envoyer.

## L’heure de la réponse compte aussi

Prenons un exemple. Tu demandes un changement à 14 h 05. L’inventaire affiche l’ancienne version, remontée à 14 h 02. Tu ne sais toujours pas ce que le Collector a fait de ta demande.

Si l’écran ne montre pas cette heure, tu risques de relancer un déploiement sur une machine qui a déjà fait le travail. Il faut donc la lire à côté de la version :

<div class="table-scroll" role="region" aria-label="État observé et action" tabindex="0">

| Ce que je vois | Ce que je fais |
|---|---|
| Appliquée, réponse postérieure à ma demande | Je passe à la machine suivante |
| Ancienne version, réponse antérieure à ma demande | J’attends, ou je regarde la connexion |
| Échec, version précédente revenue | Je cherche la cause avant de renvoyer |
| Appliquée, puis document modifié | Je cherche qui a touché à la machine |

</div>

## Ce que ça ne prouve pas

Un Collector peut tourner avec la bonne configuration et ne plus rien livrer. La destination refuse les données, la file se remplit, et ma colonne reste verte. La configuration appliquée répond à une seule question. L’arrivée des signaux se vérifie côté backend.

Mes essais portent sur la version 0.165.0, sur une petite installation de lab. Je n’ai pas mesuré ce que ça donne sur des centaines de machines.

Si tu veux tester ton propre outil, commence par lui envoyer une configuration valide dont le receiver écoute sur une adresse que la machine n’a pas. Regarde ce qu’il affiche, puis demande-lui pourquoi ça a échoué.
