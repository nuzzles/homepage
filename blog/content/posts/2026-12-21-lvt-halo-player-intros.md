---
title: "Bevy for Broadcast"
description: "How I built broadcast graphics for Blue Origin and LVT Halo with Bevy."
date: 2026-12-21
lastmod: 2026-12-23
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

The video above shows the final result of a tool called LVT Stage, built with [Bevy](https://bevy.org) in about a week with AI assistance.

I’ve used Bevy for two very different live broadcasts, one for Blue Origin's rocket launches and the other for Halo esports.

## What is Bevy?

_[Bevy](https://bevy.org)_ is my favorite game engine for generating live graphics.

- Bevy is the darling game engine of the Rust ecosystem, by stars on GitHub.
- Bevy has a mature render pipeline, which is necessary for modern, impressive graphics.
- Bevy is code-first, which is easy on humans and agents.

## Blue Origin

The first time I used Bevy in production, I had about a month to figure out how to fly our company's billion-dollar vehicle in a digital twin on a live broadcast.

No pressure!

This request came to me in 2024, before AI was good, and I had to make the digital twin in about a month. Thankfully, I could choose whatever language and technology I wanted to.

My thought process at the time was to use Bevy because of familiarity and safety. Rust gave me comfort - When I gave live demos in Rust, I never felt like there was a hanging guillotine, as I did with many other languages. As the saying goes, "If it compiles, it works" (bad advice, but generally true with Rust).

You may have seen the result in the broadcast.

{{< youtube id="KXysNxbGdCg" title="New Glenn NG-1 broadcast showing the Earth digital twin" start=7228 >}}

If you're curious to know more, I have a [project page about the broadcast work](https://spencer.imbleau.com/projects/blue-origin-broadcast).

## LVT Halo

I recently wrote a [blog on Reverse-engineering Halo: Infinite's Theater films](/blog/ai/rust/2026/09/14/halo-infinite-theater-format-astra.html), and I concluded that Halo can be reverse engineered with AI. Since Halo is "solved," I could get anything out of the game I wanted and use it in the broadcast.

I reached out to LVT Productions (the largest grassroots esports host in Halo) to see how I could volunteer my technical support on Halo broadcast work, given that Halo has a special place in my heart.

We eventually settled on pre-intro cinematics being a need, and I would begin work on it before their LAN tournament.

## My workflow

There are lessons I carried over from Blue Origin to LVT when it comes to building broadcast graphics.

I will talk about validating early, preparing for the worst, building crew controls, and performance, and wrap this up with my honest assessment on Bevy (for broadcast).

### Prototyping

First, I want to say that I changed how I prototype this 2026. When I built the Blue Origin prototype, it was all Rust, but I learned that development loop was slow (mostly) due to compile times, and things have changed - namely AI.

TypeScript is generally my graphics prototyping language now. AI loves to reach for [Three.js](https://threejs.org/) and [React](https://react.dev/) anyway, and I don't discourage that for projects like this.

For LVT Halo, this started as a TypeScript prototype where I could enter a gamertag and inspect the player’s equipped Spartan. The website tool was stood up in minutes, and I could begin to validate the idea.

![My Spartan in the Three.js prototype.]({{% asset "assets/lvt-stage/spartan-bake-baseline.png" %}})

This prototype was two pieces:

- A Rust assembly service that retrieves the player's customization asset IDs, retrieves it from game files, assembles it into a final GLB file
- A Three.js viewer for orbiting.

Since we needed to work on the game files, the assembler started in Rust, but when we move the viewer into Bevy (later), it would all run in the same process.

The viewer took seconds to setup with AI, and Typescript's quick compiling gave me a tight dev loop and allowed me to iterate on issues with the spartans (poses, assembly, etc.).

## Translating to Bevy

Once I have the technical unknowns removed, I translate to Rust and Bevy. I personally see this step as "free" with late-2026 AI, although mileage may vary.

I move to Rust (and Bevy) here for (1) performance, (2) stability, and (3) capability.

- Performance is higher in Rust.
- Memory usage is more consistent in Rust, and you are less likely to see frame hiccups.
- Bevy has mature rendering capabilities, such as support for ray-traced lighting, WESL shaders, and more. Occasionally [you may run into hiccups](https://github.com/bevyengine/bevy/issues/26782), but Bevy is ready.

### Graphics

Part of switching to Bevy is about better graphics capabilities and performance. You won't be able to get ray-traced lighting working well in a web browser or get good performance, and that matters.

| Standard lighting                                                                                                                             | Ray-traced lighting                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| ![The LVT Stage control panel beside two Spartan teams under neutral lighting.]({{% asset "assets/lvt-stage/stage-standard-lighting.png" %}}) | ![The control panel beside the stage with red and blue ray-traced lighting.]({{% asset "assets/lvt-stage/stage-ray-traced-lighting.png" %}}) |

Bevy has a real-time ray-traced lighting system, _Solari_, that I am using here. Unfortunately, my M1 Max is missing native hardware support for this to work well this. This is one of the important reasons you need to understand the hardware being used by broadcast.

#### Compatability note

On my M1 Max, I found Solari won't even run due to a [5,000 sampler slot bind group requirement](https://github.com/bevyengine/bevy/issues/26782). I had to manage a fork to trick Solari into supporting my machine, which gave me a stellar 20 FPS, but at least I could see the result.

Double check with broadcast they will support your graphics conditions - in my case, it meant validating their broadcast machine was newer hardware with RT cores.

Either way, I built options for Low and Medium graphic settings that didn't use raytracing. You can see why I'd want a fallback for a 60 FPS show.

### Performance

Performance matters in production, and most broadcasts will be 60fps at 1080p resolution (confirm if you are doing 4k).

At 60 FPS I have about 16.7 milliseconds to draw a frame. The crew also cares about how many seconds they have to wait between typing a gamertag and putting that player on air.

### LVT Stage Example

One performance issue I needed to fix immediately was 20-second wallclock time from gamertag to 3d spartan. Generally, I profile important user loops like this: time between gamertag submit to 3d on screen.

| Server work                 | Original | Optimized |
| --------------------------- | -------: | --------: |
| Material baking             |   4.11 s |   ≈0.62 s |
| Asset decompression         |   1.33 s |   ≈0.29 s |
| PNG compression             |   0.55 s |   ≈0.24 s |
| First observed server build |  14.02 s |    6.78 s |


I also found the most expensive bottlenecks and found ways to optimize them.

There was leftover assumptions from the  typescript prototype - I was compressing all those textures into PNGs just to decompress them again - seemed a little silly now that everything is in the same language (Rust). I dropped the GLB from the native path, and the assembler hands over vertices and pixel data directly to Bevy.

I was also able to reduce file search: Of the **2,381** resource pages available for the body, my spartan's highest-detail mesh needed **34**. I minimzed file read to just the pages containing the vertices and indices I needed.

I also split the texture work across threads with [Rayon](https://docs.rs/rayon/) and compressed the four material maps in parallel.

Several other changes were made, such as reusing metadata and parallelizing fetches, but I stopped when I reached ~5 wallclock time. For my crew, that was acceptable.

### Crew controls

Whenever I begin a broadcast application, I start with a split window layout, with both windows belonging to one Bevy app.

The 3d viewport is the primary window, and crew controls (using [egui](https://egui.rs)) are the second.

This separation allows the viewport to be captured cleanly, and I want the crew to be able to click around in my application while it's on air.

![LVT Stage crew controls on the left and the broadcast viewport on the right.]({{% asset "assets/lvt-stage/crew-controls-and-stage-viewport.png" %}})

**Be careful what you put in the controls!** It is important that the controls are simple for broadcast operators. Whatever goes in the crew controls needs to be heavily scrutinized for simplicity. Broadcast operators already have fifty things to deal with, and they don't need more on their plate.

#### Code Example

The slightly confusing part is that my primary **egui context** belongs to my secondary **Bevy window**. Here's the relevant setup, simplified for Bevy 0.20 and `bevy_egui` 0.43.

```rust
<todo: add fn main setup for 3d bevy app>

fn setup_panel(mut commands: Commands, mut egui: ResMut<EguiGlobalSettings>) {
    egui.auto_create_primary_context = false;

    let panel = commands
        .spawn(Window {
            title: "Crew controls".into(),
            ..default()
        })
        .id();

    commands.spawn((
        Camera2d,
        RenderTarget::Window(WindowRef::Entity(panel)),
        PrimaryEguiContext,
    ));
}
```

Generally be careful about your schedules. Ensure your rendering performance isn't tanking egui, and vise-versa. I usually have separate schedules for the crew controls and feed.

### Change management

I also encourage dirty change tracking and transactional applies. In the LVT Stage application, I treat all the roster edits in one **Apply** as a group.

The crew can edit a roster while the current lineup stays visible. Nothing will change until they hit Apply, and Bevy keeps drawing the former lineup while the replacements load. If a load fails, the current render stays up.

## Prepare for the worst

Say the crew wants to change two players and clears the third slot. The service is able to resolve the first Spartan immediately, but the second gamertag has a typo and the lookup fails.

My attitude going into a broadcast is that nothing can go wrong in production.

That failure should be easy to understand for frew, easy to recover from, and avoid side effects.

From a code standpoint, `#![forbid(unsafe_code)]` is encouraged in your own crates where you can. Double-check it. Triple-check it. Test it 1,000 times.

Make sure the tests make sense. For this scenario, I spawn two empty entities in a Bevy `App`, put them on the roster, simulate a failed lookup and call `app.update()` once. Then I check that both original entities are still alive, the pending change is gone and the error message names the player who failed lookup.

## Would I use Bevy again? {#tldr}

Yes. I can write a test for a bad gamertag without opening a window, then run that same roster system in an application drawing eight Spartans on a ray-traced stage. I really like that about Bevy.

I'd like to see Solari handle hardware limits like the one on my M1 Max out of the box. And my test for better rendering is pretty simple. I want to move the camera down that entire row of Spartans at 60 FPS and see the light move across their armor without the highlights crawling.
