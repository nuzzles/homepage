## Qu’est-ce que bevy_vello ? {#vector-graphics}

bevy_vello intègre [Vello](https://github.com/linebender/vello), le moteur de rendu vectoriel de [Linebender](https://linebender.org/) fondé sur le calcul GPU, à [Bevy](https://bevy.org), le moteur de jeu [Rust](https://www.rust-lang.org/) le plus populaire.

J’ai commencé à travailler sur bevy_vello il y a plusieurs années pour explorer un graphisme vectoriel rapide et expressif dans le navigateur. Je voulais contribuer à combler le vide laissé par Adobe Flash : une technologie majeure pour les petits jeux, avec une véritable communauté de personnes qui les créaient et les partageaient.

Je pensais que nous pouvions aller plus loin avec le graphisme vectoriel et des interfaces indépendantes de la résolution, pour rendre les jeux modernes plus accessibles et agréables à regarder. Les interfaces ludiques de Duolingo et les vidéos de Kurzgesagt montrent à quel point ce style peut être expressif. Je voulais une base technique pour porter ce langage visuel dans des jeux en temps réel, jouables sur le web.

Le [dépôt](https://github.com/linebender/bevy_vello) contient les instructions d’installation et des exemples, dont le tigre Ghostscript ci-dessous.

![Le tigre Ghostscript rendu avec bevy_vello.](/projects/bevy-vello.webp)

## Fonctionnalités {#beyond-primitives}

Les primitives graphiques vectorielles suffisent à dessiner une scène. Mais à elles seules, je ne pense pas qu’elles constituent un apport assez singulier, ni qu’elles donnent à une communauté de quoi créer des merveilles. Les artistes et les créateurs de jeux ont besoin de moyens d’intégrer leurs illustrations, leur typographie et leurs animations à un monde jouable.

bevy_vello prend en charge :

- **Le SVG** grâce à [vello_svg](https://github.com/linebender/vello_svg).
- **Le texte** grâce à [Parley](https://github.com/linebender/parley).
- **Les scènes** rendues avec [Vello](https://github.com/linebender/vello).
- **Les animations Lottie** grâce à [velato](https://github.com/linebender/velato).

Ensemble, ils permettent aux créateurs de travailler avec bien plus que des formes isolées.

![Une scène de jeu Netspeak : un personnage bleu parle français dans la cour colorée d’un café, entouré de plantes, de tables et de parasols rayés.](/projects/bevy-vello-netspeak.webp)

## Formation {#community}

Je reste engagé dans ce dépôt et déterminé à voir de véritables jeux publiés dans ce style. Je crois qu’il pourrait offrir un nouveau départ aux jeux vectoriels sur le web dans les années 2020.

La transmission des connaissances fait partie de cet engagement. J’ai présenté le rendu vectoriel fondé sur le calcul GPU et bevy_vello lors du Bevy Meetup nº 5 :

::video:meetup

## L’avenir {#future}

Je veux que bevy_vello continue pendant de nombreuses années et finisse par faire fonctionner des milliers de « jeux Vello ». À mon avis, le principal obstacle reste l’outillage : nous n’avons pas encore de bons outils pour animer le graphisme vectoriel de ces jeux. Lottie comble une partie du manque, mais ses machines à états ne suffisent pas pour ce que je veux créer.

J’ai accompagné Filip Ďuriš dans la conversion d’animations 3D en animations Lottie 2D par triangulation et superposition de couches. Nous avons appelé cet outil « Lottify ». Après compression et suppression des informations inutiles dans les fichiers Lottie générés, les résultats restaient volumineux, et l’ADN vectoriel manquait (les courbes). Cette expérience a été riche en apprentissages, mais elle est suspendue pour une durée indéterminée.

Voici un exemple de rendu d’un personnage de jeu avec Lottify :

::carousel:experiments

Si quelqu’un crée un outil de modélisation qui travaille avec des courbes, je serai le premier à le savoir et à le soutenir.

## Crédits {#credits}

[Sebastian Hamel](https://github.com/sebasjham) a contribué à la création du prototype initial de bevy_vello.

[Linebender](https://linebender.org/) assure la maintenance de [vello_svg](https://github.com/linebender/vello_svg), [Parley](https://github.com/linebender/parley) et [velato](https://github.com/linebender/velato), sur lesquels je m’appuie.

[Filip Ďuriš](https://github.com/Fliqqr) a développé Lottify avec mon accompagnement technique.
