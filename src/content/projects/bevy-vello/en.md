## What is bevy_vello? {#vector-graphics}

bevy_vello integrates [Vello](https://github.com/linebender/vello), [Linebender](https://linebender.org/)’s compute-centric vector renderer, into [Bevy](https://bevy.org), the most popular [Rust](https://www.rust-lang.org/) game engine.

I started working on bevy_vello several years ago to pursue fast, expressive vector graphics in the browser. I wanted to help fill the hole left by Adobe Flash: a monumental technology for small games, with a real community of people making and sharing them.

I thought we could go further with vector graphics and resolution-independent interfaces, making modern games more accessible and fun to look at. Duolingo’s playful interfaces and Kurzgesagt’s videos show how expressive this art style can be. I wanted a foundation for bringing that kind of visual language to real-time, playable games on the web.

The [repository](https://github.com/linebender/bevy_vello) contains setup instructions and examples, including the Ghostscript tiger shown below.

![The Ghostscript tiger rendered with bevy_vello.](/projects/bevy-vello.webp)

## Features {#beyond-primitives}

Vector graphics primitives are enough to draw a scene. But on their own, I don’t think they make a distinctive enough contribution, or give a community enough to build wonders with. Artists and game developers need ways to bring their illustrations, typography, and animations into a playable world.

bevy_vello supports:

- **SVG** through [vello_svg](https://github.com/linebender/vello_svg).
- **Text** through [Parley](https://github.com/linebender/parley).
- **Scenes** rendered with [Vello](https://github.com/linebender/vello).
- **Lottie animations** through [velato](https://github.com/linebender/velato).

Together, they let creators work with more than individual shapes.

![A Netspeak game scene with a blue character speaking French in a colorful café courtyard, surrounded by plants, tables, and striped umbrellas.](/projects/bevy-vello-netspeak.webp)

## Education {#community}

I’m committed to the repository and determined to see real games published with this art style. I believe it could bring vector games back to the web in a fresh way in the 2020s.

Part of that commitment is education. I spoke at Bevy Meetup #5 about compute-centric vector graphics and bevy_vello:

::video:meetup

## The future {#future}

I want bevy_vello to continue for years to come and eventually power thousands of “Vello games.” I think the biggest obstacle is still tooling: we don’t yet have good tools for animating vector graphics for these games. Lottie fills part of the gap, but its state machines aren’t enough for what I want to build.

I mentored Filip Ďuriš in converting 3D animation into 2D Lottie animations through triangulation and layering. We called this tool "Lottify". After compression and removing unnecessary information from the generated Lottie files, the outputs were large, and the vector DNA was missing (curves). The experiment was a useful learning experience, but it is paused indefinitely.

Here is an example of Lottify rendering a game character:

::carousel:experiments

If someone creates a modeling tool that works with curves, I’ll be the first to know and support it.

## Credits {#credits}

[Sebastian Hamel](https://github.com/sebasjham) helped to co-create the initial bevy_vello prototype.

[Linebender](https://linebender.org/) maintains [vello_svg](https://github.com/linebender/vello_svg), [Parley](https://github.com/linebender/parley), and [velato](https://github.com/linebender/velato), which I depend on.

[Filip Ďuriš](https://github.com/Fliqqr) built Lottify with my technical guidance.
