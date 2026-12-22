---
title: "Bevy for Broadcast"
description: "How I built live graphics for Blue Origin and LVT Halo with Bevy."
date: 2026-12-21
url: bevy-for-broadcast/
tags: [halo, rust, graphics]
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
        Broadcast graphics created by Spencer Imbleau, aired on LVT Halo.
        <a href="https://www.reddit.com/r/CompetitiveHalo/comments/1ydsfhk/lvt_halo_unveils_cool_new_player_intro_graphics/">See the clip and discussion on r/CompetitiveHalo.</a>
    </figcaption>
</figure>

The video above shows the final result of a tool called LVT Stage, built with Bevy in about a week with AI assistance.

I’ve used Bevy for two very different live broadcasts, one for Blue Origin's rocket launches and the other for Halo esports.

## What is Bevy?

_[Bevy](https://bevy.org)_ is my favorite game engine for generating live graphics.

- Bevy is the darling game engine of the Rust ecosystem, by stars on GitHub.
- Bevy has a mature render pipeline, which is necessary for modern, impressive graphics.
- Bevy is code-first, which is easy on humans and agents.

## Blue Origin

The first time I used Bevy in production, it was high-stakes with my company's reputation on the line. For my job at Blue Origin, I had to fly our company's billion-dollar vehicle in a digital twin when our cameras lost line of sight to the vehicle.

No pressure!

This request came in 2024, before AI was good, and I had to make the digital twin in about a month. Thankfully, I could choose whatever language and tech stack I wanted as long as it was done correctly and on time. I was the sole graphics developer for this project.

My thought process at the time was to use Bevy because Rust always gave me comfort. When I gave live demos in Rust, I never felt like there was a hanging guillotine, as I did with many other languages. As the saying goes, "If it compiles, it works" (bad advice, but generally true with Rust).

You may have seen the result in the broadcast.

{{< youtube id="KXysNxbGdCg" title="New Glenn NG-1 broadcast showing the Earth digital twin" start=7228 >}}

If you're curious to know more, I have a [project page about the broadcast work](https://spencer.imbleau.com/projects/blue-origin-broadcast).

## LVT Halo

I recently wrote a [blog on Reverse-engineering Halo: Infinite's Theater films](/blog/ai/rust/2026/09/14/halo-infinite-theater-format-astra.html), and I concluded that Halo can be reverse engineered with AI. Since Halo is "solved," I could get anything out of the game I wanted and use it in the broadcast.

I reached out to LVT Productions (the largest grassroots esports host in Halo) to see how I could volunteer my technical support on Halo broadcast work, given that Halo has a special place in my heart.

## My workflow

Since I have more freedom to talk about how I did broadcast work for LVT, I will explain the entire product built with LVT.

### Prototyping

Let's start with TypeScript and Rust. These two languages are generally how I work now. I very rarely find myself reaching for anything else these days.

TypeScript is generally my prototyping language. AI loves to reach for [Three.js](https://threejs.org/) and [React](https://react.dev/), which I don't discourage for projects like this. For LVT, this started as a TypeScript prototype where I could enter a gamertag and inspect the player’s equipped Spartan. A Rust baker produced a textured GLB, and Three.js let me orbit it in the browser. TypeScript compiles fast, and I could QA the results as a human while providing follow-ups.

![The Three.js Spartan preview showing gold-trimmed armor beside a bake timing breakdown.]({{% asset "assets/lvt-stage/spartan-bake-baseline.png" %}})

Once I have the technical unknowns removed, I translate to Rust. I see this step as "free" with late-2026 AI.

We move to Rust (and Bevy) here for (1) performance, (2) stability, and (3) capability.

- Performance is higher in Rust.
- Memory usage is more consistent in Rust, and you are less likely to see frame hiccups.
- Bevy has mature rendering capabilities, such as support for ray-traced lighting, WESL shaders, and more. Occasionally [you may run into hiccups](https://github.com/bevyengine/bevy/issues/26782), but Bevy is ready.

Generally, you won't be able to get something like ray-traced lighting working well in a web browser or get good performance. It matters.

| Standard lighting                                                                                                                             | Ray-traced lighting                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| ![The LVT Stage control panel beside two Spartan teams under neutral lighting.]({{% asset "assets/lvt-stage/stage-standard-lighting.png" %}}) | ![The control panel beside the stage with red and blue ray-traced lighting.]({{% asset "assets/lvt-stage/stage-ray-traced-lighting.png" %}}) |

### Performance iterations

Once I am in Bevy and Rust, performance starts to matter. We are out of the prototyping phase. It was at this time that the measured 20-second turnaround for building a Spartan was a glaring issue for the broadcast crew.

Thankfully, AI is great at measuring and improving the performance of your applications if well prompted. I would call this a "semi-automated" facet of AI right now. It will generally not come out well optimized by default.

I recommend measuring everything that matters, especially frame rate, but also things like how long it takes to generate a change (e.g., swapping out the players' models).

### Crew controls

I put the Bevy viewport in one window and the crew controls in another.
This separation allows the viewport to be captured cleanly. The controls are where the crew can make changes. The controls for LVT Stage are shown below as an example.

![LVT Stage crew controls on the left and the broadcast viewport on the right.]({{% asset "assets/lvt-stage/crew-controls-and-stage-viewport.png" %}})

**Be careful what you put in the controls!** It is important that the controls are simple for broadcast operators. It is a core tenet of mine that whatever goes in the crew controls is heavily scrutinized for simplicity. Broadcast operators already have a lot to deal with, and they don't need more on their plate.

I also include dirty change management. In the LVT Stage application, the crew can edit a roster while the current lineup stays visible. It doesn't change until they hit Apply, and Bevy keeps drawing that lineup while the replacements load. If a load fails, the current render stays up.

## TLDR

I use AI to get through the first questions quickly. Can I get the data? Can I draw something useful with it? Then I use Bevy to build a split app the crew will capture and operate. For custom 3D broadcast graphics in the AI era, Bevy is the runtime I’d choose.
