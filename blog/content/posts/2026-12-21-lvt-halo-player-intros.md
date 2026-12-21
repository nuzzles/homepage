---
title: "Using Bevy for live broadcast computer graphics"
description: "How I built LVT Stage for Halo broadcasts, tested Bevy’s experimental ray tracing on an M1 Max, and shipped the player intros to LVT on Windows."
date: 2026-12-21
url: lvt-halo-player-intros/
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

TODO - Human writing. Start with the pitch to LVT for live LAN minimaps and credit Den and Okom for releasing Cartographer. Then say what you set out to try with LVT Stage and what you owned from prototype through delivery.

TODO - Human writing. Add one sentence about your earlier work on live telemetry and Earth digital twin graphics for New Shepard and New Glenn. [Blue Origin live broadcast](https://spencer.imbleau.com/projects/blue-origin-broadcast)

## 1. Lighting eight Spartans

TODO - Human writing. Use the five work-in-progress photos to show how the stage changed. Explain why Bevy’s Solari could not start on your M1 Max, how the local fork shared samplers so you could test ray-traced lighting for LVT, and where to spot the volumetric beams and floor fog. [Bevy issue #26782](https://github.com/bevyengine/bevy/issues/26782)

<!-- Add the five work-in-progress photos as a carousel here. -->

## 2. Getting it on air

TODO - Human writing. Follow the first Windows x64 ZIP from your machine to Louis’s and show how his broadcast feedback shaped the next builds. Use one or two details, such as the window border, the shimmer on Ultra, or separate screens for each team’s graphics.

## 3. Stepping away from Halo

TODO - Human writing. Talk about declining caster credit and what it felt like to hear the shout-out and see the Reddit response. Say why you’re ready to move on given where Halo is today, how you feel about the wait for the next game, and what you hope LVT gets to do with future tournaments.
