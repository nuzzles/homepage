## Télémétrie {#broadcast}

Chez Blue Origin, j’ai livré deux parties liées du système de diffusion en direct des missions New Shepard et New Glenn.

La première était le proxy de télémétrie et le flux de données du véhicule vers un système de distribution par WebSocket. Ce système alimentait plusieurs applications de diffusion : les graphismes, la superposition des étapes de la mission et l’horloge.

La diffusion NS-35 ci-dessous en est un exemple.

::video:ns35

## Jumeau numérique {#graphics}

La seconde était le graphisme du jumeau numérique de la Terre. Il se mettait à jour en temps réel grâce aux données WebSocket, pour intégrer la télémétrie du véhicule à la vue 3D de la Terre diffusée à l’écran.

::carousel:graphics

Vous pouvez voir le résultat final après compositing sur YouTube :

::video:ng1

## Crédits {#credits}

[Frank Mellana](https://www.frankmellana.com/) a conçu à l’origine le jumeau numérique dans Figma, tandis que j’étais responsable de l’implémentation technique.

[Evelyn Hathaway](https://evelyn.dev/) et [Elise Harper](https://www.linkedin.com/in/elisenharper/) ont repris la maintenance technique du proxy de télémétrie et du jumeau numérique, et nous restons très proches.

::carousel:team
