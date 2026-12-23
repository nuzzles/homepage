---
title: "Bevy for Broadcast"
description: "How I built broadcast graphics for Blue Origin and LVT Halo with Bevy."
date: 2026-12-21
lastmod: 2026-12-23
url: bevy-for-broadcast/
tags: [halo, rust, graphics]
image:
    path: /assets/opengraph/bevy-for-broadcast.png
    width: 1200
    height: 630
    alt: “Bevy for Broadcast” above eight Halo Spartans on the red and blue halves of the LVT Stage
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

I've used Bevy for two very different live broadcasts, one for Blue Origin's rocket launches and the other for Halo esports.

I've been asked a few times how I put these broadcasts together. I figured I'd share my workflow, what I've learned, and how I'd approach my next broadcast.

## What is Bevy?

_[Bevy](https://bevy.org)_ is a game engine, but also my favorite framework for generating live graphics.

- Bevy has a mature render pipeline, which is necessary for modern, impressive graphics.
- Bevy is code-first, which is easy on humans and agents.
- Bevy feels like the darling game engine of the Rust ecosystem, by community and stars on GitHub.

## Blue Origin

The first time I used Bevy in production, I had about a month to figure out how to fly our company's billion-dollar vehicle in a digital twin on a live broadcast.

No pressure!

This request came to me in 2024, before AI was good. Thankfully, I could choose whatever language and technology I wanted.

I chose Bevy because I was familiar with it and valued Rust's safety guarantees. Rust gave me comfort. When I gave live demos in Rust, I never felt like I had a guillotine hanging over my head, as I did with many other languages. As the saying goes, "If it compiles, it works" (bad advice, but generally true with Rust).

You may have seen the result in the broadcast.

{{< youtube id="KXysNxbGdCg" title="New Glenn NG-1 broadcast showing the Earth digital twin" start=7228 >}}

If you're curious to know more, I have a [project page about the broadcast work](https://spencer.imbleau.com/projects/blue-origin-broadcast).

## LVT Halo

I recently wrote a [blog post about reverse-engineering Halo Infinite's Theater films](/blog/ai/rust/2026/09/14/halo-infinite-theater-format-astra.html), and I concluded that Halo can be reverse-engineered with AI. Since Halo is "solved," I could get anything I wanted out of the game and use it in broadcast.

I reached out to LVT Productions (the largest grassroots esports host in Halo) to see how I could volunteer to help with the technical side of Halo broadcasts, given that Halo has a special place in my heart.

We eventually agreed that LVT needed pre-intro cinematics and that I'd start working on them before their LAN tournament.

## My workflow on LVT Stage {#my-workflow}

I brought a few lessons from my Blue Origin broadcast to LVT Halo. If I were starting another broadcast tomorrow, I'd follow roughly the same workflow I used for LVT Stage.

### Prototyping

At Blue Origin, I prototyped everything in Rust, but I've since changed how I prototype. Rust's compile times slowed down my dev loop. Recently I started using TypeScript as my graphics prototyping language. AI loves to reach for [Three.js](https://threejs.org/) and [React](https://react.dev/) anyway, and I don't discourage that for projects like this.

For LVT Halo, I started with a TypeScript prototype that let me enter a gamertag and inspect the player's equipped Spartan. The viewer took seconds to set up with AI, and TypeScript's fast compile times gave me a tight dev loop as I worked through issues with the Spartans' poses and assembly.

![My Spartan in the Three.js prototype.]({{% asset "assets/lvt-stage/spartan-bake-baseline.png" %}})

The prototype had two parts.

- A Rust Spartan assembly service that retrieved the player's customization asset IDs, read the corresponding assets from the game files, and assembled them into a GLB file.
- A Three.js Spartan viewer that let me submit a gamertag and orbit the resulting model.

{{< mermaid file="/assets/diagrams/lvt-stage-prototype.mermaid" title="From gamertag to Spartan" description="The viewer sends a gamertag to Rust. Rust looks up the equipped items, reads the matching meshes and textures from disk, and sends a textured GLB back to Three.js." >}}

Since I needed to work with local game files, I wrote the assembler in Rust from the start. When I later moved the viewer into Bevy, both would end up in the same process.

### Moving to Bevy

Once I've resolved the technical unknowns, I translate to Rust and Bevy. I personally see the step of translating prototype code to Rust as "free" with late-2026 AI, although your mileage may vary.

I move to native Rust (and Bevy) here for (1) Bevy's rendering capabilities, (2) the ease of separating crew controls from the broadcast, and (3) predictable frame times.

- Bevy has mature rendering capabilities, such as ray-traced lighting and WESL shaders.
- I can put the crew controls in a separate window and still have both windows share one Bevy world.
- Rust gives me control over memory, which is comforting when I need to render a frame in under 16.7 milliseconds (60 FPS).

### Upgrading graphics

Currently in Bevy, you won't be able to easily get ray-traced lighting in a web browser with good performance, and that matters.

| Standard lighting                                                                                                                             | Ray-traced lighting                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| ![The LVT Stage control panel beside two Spartan teams under neutral lighting.]({{% asset "assets/lvt-stage/stage-standard-lighting.png" %}}) | ![The control panel beside the stage with red and blue ray-traced lighting.]({{% asset "assets/lvt-stage/stage-ray-traced-lighting.png" %}}) |

Here I'm using Bevy's real-time ray-traced lighting system, _Solari_. Unfortunately, my M1 Max lacks hardware acceleration for ray tracing. That's one reason you need to know what hardware the broadcast crew uses.

#### Compatibility considerations

On my M1 Max, I found that Solari wouldn't even run because [its bind group layout required 5,000 sampler slots](https://github.com/bevyengine/bevy/issues/26782). I had to maintain a fork to get Solari working on my machine, which gave me a stellar 20 FPS, but at least I could see the result.

Double-check with the broadcast crew that their hardware supports your graphics settings. In my case, that meant confirming that their broadcast machine had a newer GPU with RT cores.

Either way, I built Low and Medium graphics presets that don't use ray tracing. These gave the crew a fallback if RT couldn't sustain a 60 FPS show.

### Performance requirements

Optimize for your requirements. Most broadcasts run at 1080p and 60 FPS. Confirm the frame rate and if you're broadcasting in 4K. At 60 FPS, you have about 16.7 milliseconds to draw a frame. The crew also cares about how many seconds they have to wait between typing a gamertag and putting that player on air.

#### LVT Stage example

One performance issue I needed to fix immediately was the 20-second wait between submitting a gamertag and seeing a 3D Spartan on screen. I generally measure wall-clock time for important user interactions like this one.

<table class="timing-table" data-narration="My Spartan took 20.40 seconds to appear in the browser. Texture decoding, material baking, and PNG compression accounted for 14.06 seconds of that time.">
    <caption>Building a Spartan in the prototype. The three highlighted steps took 14.06 seconds, or 69% of the total.</caption>
    <thead>
        <tr><th scope="col">Step</th><th scope="col">Time</th></tr>
    </thead>
    <tbody>
        <tr><td>Halo API customization</td><td>1.77 s</td></tr>
        <tr><td>Catalog definitions</td><td>910 ms</td></tr>
        <tr><td>Reading game files</td><td>498 ms</td></tr>
        <tr><td>Asset decompression</td><td>1.28 s</td></tr>
        <tr><td><strong>Texture decoding</strong></td><td><strong>6.37 s</strong></td></tr>
        <tr><td><strong>Material baking</strong></td><td><strong>5.23 s</strong></td></tr>
        <tr><td><strong>PNG compression</strong></td><td><strong>2.46 s</strong></td></tr>
        <tr><td>Spartan assembly</td><td>540 ms</td></tr>
        <tr><td>GLB encoding</td><td>24 ms</td></tr>
        <tr><td>Server overhead</td><td>1 ms</td></tr>
        <tr><td>GLB download</td><td>65 ms</td></tr>
        <tr><td>Preparing the 3D preview</td><td>936 ms</td></tr>
        <tr><td>Request, polling, and browser overhead</td><td>320 ms</td></tr>
    </tbody>
    <tfoot>
        <tr><th scope="row">Total wall-clock time</th><td><strong>20.40 s</strong></td></tr>
    </tfoot>
</table>

Of all highlighted bottlenecks, one was a holdover from the TypeScript prototype. I was compressing all those textures into PNGs just to decompress them again. That seemed a little silly now that everything was in Rust. I dropped the GLB from the native path, and the assembler now hands vertices and pixel data directly to Bevy.

Of over 2,300 resource pages available for the body, the highest-detail mesh for a Spartan needed just 34. I limited file reads to the pages containing the vertices and indices I needed.

I also split the expensive work across threads with [Rayon](https://docs.rs/rayon/) when possible. I made a few other changes, but I stopped when the wall-clock time was down under five seconds. For my crew, that was acceptable.

### Crew controls

Whenever I build a broadcast application, I start with two windows in one Bevy app. The 3D viewport is in the primary window, and the crew controls (built with [egui](https://egui.rs)) are in the second.

That way, the crew can capture the viewport cleanly and still click around in my application while it's on air.

![LVT Stage crew controls on the left and the broadcast viewport on the right.]({{% asset "assets/lvt-stage/crew-controls-and-stage-viewport.png" %}})

**Be careful what you put in the controls!** I scrutinize every control I add to keep things simple for broadcast operators. Broadcast operators already have fifty things to deal with, and they don't need more on their plate.

I will also mention this is considerably easier to do in a native application, because I don't need to contend with popup blockers and synchronizing state between browser tabs.

#### Code example

The slightly confusing part is that my primary egui context belongs to my secondary Bevy window. Here's the relevant setup, simplified for Bevy 0.20 and `bevy_egui` 0.43.

<details class="code-example" data-narration="">
<summary>View two-window setup code</summary>

```rust
use bevy::{camera::RenderTarget, prelude::*, window::WindowRef};
use bevy_egui::{
    EguiContexts, EguiGlobalSettings, EguiPlugin,
    EguiPrimaryContextPass, PrimaryEguiContext, egui,
};

fn main() {
    App::new()
        .add_plugins((DefaultPlugins, EguiPlugin::default()))
        .add_systems(Startup, (setup_stage, setup_panel))
        .add_systems(EguiPrimaryContextPass, crew_controls)
        .run();
}

fn setup_stage(
    mut commands: Commands,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
) {
    commands.spawn((
        Camera3d::default(),
        Transform::from_xyz(2., 2., 4.).looking_at(Vec3::ZERO, Vec3::Y),
    ));
    commands.spawn((PointLight::default(), Transform::from_xyz(2., 4., 2.)));
    commands.spawn((
        Mesh3d(meshes.add(Cuboid::default())),
        MeshMaterial3d(materials.add(StandardMaterial::default())),
    ));
}

fn crew_controls(
    mut contexts: EguiContexts,
    mut cube: Single<&mut Transform, With<Mesh3d>>,
    mut angle: Local<f32>,
) -> Result {
    egui::Window::new("Stage").show(contexts.ctx_mut()?, |ui| {
        ui.add(egui::Slider::new(&mut *angle, 0.0..=360.0).text("Yaw"));
    });
    cube.rotation = Quat::from_rotation_y(angle.to_radians());
    Ok(())
}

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

</details>

I separate the Bevy schedules for the crew controls and the broadcast feed. Ideally, you should go a step further and give crew controls their own UI thread so that an expensive frame in the broadcast feed doesn't lock up or jeopardize the crew controls (and the other way around). Threading is a sticky subject on the web, and Web Workers can't directly manipulate the DOM.

### Preparing for change

One of the first questions I have for the broadcast crew is what they need to change while we're live. Say the crew changes two players and clears a third slot. The service resolves the first Spartan immediately, but the second gamertag has a typo and the lookup fails.

The crew should be able to understand what went wrong and recover easily. The failed lookup shouldn't have any side effects.

For LVT, the crew needed to edit a roster while the current lineup stays visible. Nothing changes on stage until they hit **Apply**, and Bevy keeps drawing the current lineup while the replacements load. If a load fails, the current render stays up.

My attitude going into a broadcast is that **nothing can go wrong in production**.

As a practical tip, I encourage `#![forbid(unsafe_code)]` in your own crates where you can, and rehearsing often. Double-check it. Triple-check it. Test it 1,000 times.

Below is a simplified test example, where `Stage` is the Bevy resource that holds the live lineup and pending edits, with an explicit `app.update()`. For simplicity, assume both lookups finish synchronously during that update.

<details class="code-example" data-narration="">
<summary>View roster test code</summary>

```rust
#[test]
fn failed_lookup_keeps_the_lineup_on_air() {
    let mut app = App::new();
    app.add_plugins(StagePlugin);

    // Start with three players on air.
    let mut stage = Stage::default();
    let original = stage.spawn_players(app.world_mut(), 3);
    app.insert_resource(stage);

    // The crew submits three edits together.
    app.world_mut()
        .resource_mut::<Stage>()
        .apply([Replace("Nuzzles"), Replace("_invalid gamertag_"), Clear]);
    app.update();

    // Assert players remain on air.
    let world = app.world();
    let stage = world.resource::<Stage>();
    assert_eq!(stage.live_lineup(world), original);
    assert_eq!(stage.pending_changes(), 0);
    assert!(stage.error().contains("_invalid gamertag_ failed to load"));
}
```

</details>

## Would I use Bevy again? {#tldr}

Yes. Now I've used Bevy in front of a few hundred thousand people, and I'd use it again. Bevy has excellent flexibility, testing support, rendering capability, dev UI (through bevy_egui), and an ecosystem of developers passionate about improving things.

I'd like to see better global illumination and competitive rendering with Unreal Engine, but I think that's only a matter of time.
