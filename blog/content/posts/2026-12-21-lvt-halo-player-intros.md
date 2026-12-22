---
title: "Bevy for Broadcast (LVT Halo)"
description: "Using Bevy for live broadcast graphics, in coordination with LVT Productions' Halo broadcasts."
date: 2026-12-21
url: bevy-for-broadcast-lvt/
tags: [halo, rust, graphics]
draft: true
---

<figure class="evidence-figure">
    <video
        controls
        playsinline
        preload="none"
        poster="{{< asset "assets/lvt-stage/poster.webp" >}}"
        width="1920"
        height="1080"
        style="display: block; width: 100%; height: auto"
        aria-label="LVT Halo player intros"
        aria-describedby="lvt-stage-caption"
    >
        <source src="{{< asset "assets/lvt-stage/lvt-stage.mp4" >}}" type="video/mp4" />
        <track kind="captions" src="{{< asset "assets/lvt-stage/intro.vtt" >}}" srclang="en" label="English" />
        Your browser does not support embedded video. <a href="{{< asset "assets/lvt-stage/lvt-stage.mp4" >}}">Watch the LVT Halo player intros.</a>
    </video>
    <figcaption id="lvt-stage-caption">
        LVT Halo's broadcast introduces eight Spartans on a stage with red and blue floor fog. Clip shared by u/crispycornpops.
        <a href="https://www.reddit.com/r/CompetitiveHalo/comments/1ydsfhk/lvt_halo_unveils_cool_new_player_intro_graphics/">See the clip and discussion on r/CompetitiveHalo.</a>
    </figcaption>
</figure>

The video above shows the final result of a tool called LVT Stage, built with [Bevy](https://bevy.org) in about a week with AI assistance.

After writing [my blog on Reverse-engineering Halo: Infinite's Theater films](/blog/ai/rust/2026/09/14/halo-infinite-theater-format-astra.html), I was of the opinion that Halo Theater can be reverse engineered with AI now. Halo Theater is "solved," so I reached out individually to LVT Productions (the largest grassroots eSports host in Halo) to see how I could volunteer my technical support on Halo broadcast work.

## The community AI rush

We talked about making a replay tool for casters, and I connected with others in the technical community interested in Halo. I connected with Den, Okom, HaloQuery, and a handful of other people in the technical community. This turned into an AI rush of technical contributors all strip-mining the game in different directions for technical findings, some with broadcast potential.

- [Den and Okom released Cartographer, a live minimap HUD for broadcast that was aired during an LVT LAN](https://www.reddit.com/r/CompetitiveHalo/comments/1xxhqgv/shoutout_to_uopenspartan_for_the_map_overlay_in/).
- [HaloQuery added a Theater replay tool](https://haloquery.com/#replays), and [LevelUp added a Theater replay tool](https://www.reddit.com/r/CompetitiveHalo/comments/1xdfzyt/levelup_i_decoded_halo_infinites_theater_films_so/) too.
- [I released LVT Stage](https://www.reddit.com/r/CompetitiveHalo/comments/1ydsfhk/lvt_halo_unveils_cool_new_player_intro_graphics/).
- [I released a Rust Film parser to halo_api](https://github.com/nuzzles/halo_api) with [benchmarks](https://nuzzles.github.io/halo_api/).
- [Den discovered MMR data in the Halo: Infinite client](https://github.com/OpenSpartan/mmr).
- [TasteThePainbow released a 3D armory and Theater replay tool](https://github.com/llampwall/hindsight).

For some time, I did distract myself with _yet another_ Theater replay tool. I thought mine could be more optimized for broadcast with large photo cards and fun effects, but I stopped when a better idea came.

## Starting prototypes

Originally, I was writing my own Halo Theater tool, which looked a little like this.

| Example 1                                                                                                                                                          | Example 2                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Overhead Theater replay prototype showing player positions, view cones, and movement trails.]({{% asset "assets/lvt-stage/theater-replay-player-trails.png" %}}) | ![Overhead Theater replay prototype with team markers, view cones, and playback controls.]({{% asset "assets/lvt-stage/theater-replay-timeline.png" %}}) |

The thought was that we could have a replay "magic wall" for post-game highlights, but I quickly found out some issues with that. For one, Halo: Infinite's LAN games don't upload films to the Halo Studios API, which lowers the usefulness to online tournaments only. Secondly, I didn't want to be the fourth person in the group making a Theater replay tool.

I went back to LVT, and we worked together on the idea for a new pre-intro cinematic tool that would become "LVT Stage". I began working on reverse-engineering the spartan models with help from the community. Using a technique similar to the one in [the first blog](/blog/ai/rust/2026/09/14/halo-infinite-theater-format-astra.html), I was able to fully realize rigged spartans with an AI companion.

![Spartan preview and profiling breakdown from before the bake was optimized.]({{% asset "assets/lvt-stage/spartan-bake-baseline.png" %}})

The Spartan extraction tool was rapidly prototyped with ThreeJS and some Rust scripts to extract the models. A year ago, I would've called this the "hard part done." Now, with AI, the hard part is shipping, and now we just have less than a week to finish the stage. No pressure!

Now to work on the final solution with [Bevy](https://bevy.org)!

## Transition to Bevy

Bevy is my favorite technology for generating live graphics.

- Bevy has a mature render pipeline, which is necessary for modern, impressive graphics (more on this below).
- Bevy is a code-first game engine in Rust, which is easy to reason with for humans and agents.
- I think Rust is generally better with agentic coding because it is compiled, typed, and memory safe. Generally, if I were going to pick a language to produce for a live audience, Rust would still be that choice for me. I don't love the feeling of a "hanging guillotine" during production that I still get with other languages (especially Python).
- Lastly, experience. I created computer graphics for [Blue Origin's live broadcast](https://spencer.imbleau.com/projects/blue-origin-broadcast) in Bevy with very little AI assistance in late 2024, and it was still a joy to work with.

## The shipping process

Turning this prototype into a production-ready offering had some real challenges:

- **Spartans took too long to load and rig**. Broadcast operators are already managing 50 things, and they don't need to worry about this too.

    ![Purple-armored Spartan next to a debug build profiling panel showing a 17.70-second bake.]({{% asset "assets/lvt-stage/spartan-bake-debug-purple-armor.png" %}})

    A debug-build capture above took ~18 seconds, so I used AI to help profile the baker, then limited reads to the pages the model needed and parallelized material baking. The release-build with optimizations took ~5 seconds. Around five seconds seemed acceptable for broadcast operators.

    **Release build timings**

    | Phase                                 |       Time |    Share |
    | ------------------------------------- | ---------: | -------: |
    | Networking subtotal                   |     1.04 s |        — |
    | Fetch customization                   |     1.04 s |    22.3% |
    | Server subtotal                       |     3.58 s |        — |
    | Catalog definitions                   |     549 ms |    11.7% |
    | Reading game files                    |     1.61 s |    34.3% |
    | Decompressing assets                  |     164 ms |     3.5% |
    | Texture decoding                      |     229 ms |     4.9% |
    | Material baking                       |     551 ms |    11.8% |
    | PNG compression                       |     174 ms |     3.7% |
    | Spartan assembly                      |     279 ms |     6.0% |
    | Encoding GLB                          |      22 ms |     0.5% |
    | Server overhead                       |       0 ms |     0.0% |
    | Client subtotal                       |     0.06 s |        — |
    | Downloading GLB (72 MB)               |      57 ms |     1.2% |
    | Request, polling and browser overhead |       8 ms |     0.2% |
    | **Total wall-clock time**             | **4.69 s** | **100%** |

- **ThreeJS looked rough**. I moved the stage to native Bevy so I could use Solari for ray-traced lighting. A separate volumetric fog pass adds the floor haze and makes the spotlight beams visible.

    Hiccup: On my M1 Max, Solari requested 5,000 material sampler slots at startup. Metal exposed 1,024 per shader stage, so I filed the issue upstream and used a local Solari fork to test for the broadcast PC. If you're interested in the exact blocker I faced, here's [Bevy issue #26782](https://github.com/bevyengine/bevy/issues/26782).

    | Before · No ray tracing                                                                                                                   | After · Ray tracing                                                                                                                                       |
    | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | ![Two Spartan teams lined up on the circular stage under neutral lighting.]({{% asset "assets/lvt-stage/stage-standard-lighting.png" %}}) | ![The same stage with ray-traced lighting and red and blue lights marking the two teams.]({{% asset "assets/lvt-stage/stage-ray-traced-lighting.png" %}}) |

- **I had no Windows PC**. This one is a bit funny, but I have no Windows PC to run Halo: Infinite on. How was I going to get the mesh files? I actually contemplated going to BestBuy that night and buying a pre-built PC for this reason.

    ![Windows 11 installer running inside a VMware Fusion virtual machine.]({{% asset "assets/lvt-stage/windows-11-vm-install.png" %}})

    But I was able to virtualize a Windows machine, download the (free) version with Halo: Infinite's files on it, and...

    ![Halo Infinite launch error on the virtual Windows desktop.]({{% asset "assets/lvt-stage/halo-infinite-vm-launch-error.png" %}})

    I could never get Halo: Infinite to launch, but it didn't actually matter. The files on the PC were actually all that was needed to mine for armor meshes and extract the 3d bits I needed. I ended up copying the Steam installation to my Mac. The stage worked once I pointed it to the installation directory.

    I packaged the native app in a Windows x64 ZIP and sent it to LVT. We tested back and forth and eventually tuned performance and raytraced denoising for a stable framerate.

## My changing thoughts on AI

As I work with AI every day, I am noticing things change, especially my own opinion on the technology.

First, it seems clear that while code can be fully automated at this point, optimizing and maintaining code are not fully automated. New features and ideas are not. Maintaining understanding of the technical landscape is not. Open source maintenance and community are not. Understanding your customers is not.

I'm pretty excited about what AI can do, especially because the things it cannot do happen to be the things I enjoy doing the most.

## Stepping away from Halo

I was incredibly moved by the fact that someone posted this clip to Reddit at all and by the response it received. Unfortunately, Halo is declining, and we're in a lull for viewership. I think good things are on the horizon, but for now I think I can close this chapter and engulf myself in solving another problem I'm proud of.
