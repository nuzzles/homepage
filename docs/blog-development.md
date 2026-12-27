# Blog development

Spencer's blog uses Hugo 0.170.1. Sara has no blog. `pnpm setup:hugo` downloads the official binary,
checks its pinned SHA-256 digest, and unpacks it under `node_modules/.cache/hugo/`.
It does not install a system package. macOS and Linux x64 are supported by the
installer; other platforms can set `HUGO_BINARY` to an installed Hugo executable.
`pnpm dev` and profile builds also run setup when needed. No Ruby installation is required.

```sh
pnpm setup:hugo
pnpm dev                         # /spencer/blog/
HOMEPAGE_SITE=spencer pnpm dev     # /blog/
pnpm check
HOMEPAGE_SITE=spencer pnpm build
HOMEPAGE_SITE=sara pnpm build
```

The Spencer dev server uses the live Hugo feed for Latest, including eligible drafts, and
reloads open blog pages when Markdown is saved. The production preview uses the feed
from its build. To keep a separate editing preview open alongside another dev server,
choose two free loopback ports.

```sh
HOMEPAGE_SITE=spencer HOMEPAGE_DEV_PORT=49371 HOMEPAGE_BLOG_DEV_PORT=49372 pnpm dev
```

Open `http://127.0.0.1:49371/` for the homepage. The Hugo port is internal to the preview.
The default ports are 5173 for the homepage and 4001 for Hugo.

Posts are Markdown in `blog/content/posts/`. Layouts and shortcodes
live in `blog/layouts/`; assets remain in `blog/assets/` and are
mounted under the blog's `assets/` URL. Only `HOMEPAGE_SITE=spencer` builds Hugo; Sara and the selector build React alone. It renders `ProfileHeader` and `ProfileFooter`
into Hugo HTML at build time and hydrates them with the same React components,
shadcn controls, and stylesheet as the homepage. Change those components to update
both surfaces; do not add separate Hugo header/footer markup. Vite shares cached
JavaScript and CSS chunks between the two entries. Restart `pnpm dev` after changing
shared chrome to refresh its server-rendered HTML. The blog language control shows
an English-only indicator; posts stay English-only. Hugo renders the article contents links at build
time; a small script adds collapse and scroll highlighting. Year labels stick while
reading the archive. Each post's timeline includes up to two earlier and two later posts.

Spencer’s header search opens with the magnifying glass, `/`, or Cmd/Ctrl+K. Use the up and down
arrows to select a result while typing, Enter to open it, and Escape to close search. Pagefind searches
profile content in the current language. Profile results preserve the current URL prefix, including
unprefixed routes. English searches also include the blog. From the English-only blog, profile
results link to explicit English routes so a saved preference cannot switch languages. Hugo supplies post
text and permalinks in `search.json`. The development server builds the index on demand,
and Spencer’s production build writes static search assets under `dist/pagefind/`.
Search includes eligible drafts in dev and omits future posts in every environment.

Keep the explicit `url` on migrated posts: it preserves their original category/date
URLs, including `.html`. New posts can choose a short `url`, such as `my-post/`.
Dates and tag arrays belong in front matter. Use `draft: true` for unfinished
posts. Local development (`pnpm dev`) and deployed dev include drafts in the blog
and mark them with a Draft badge in the five newest homepage posts. Scheduled posts
can be previewed there but stay out of Latest until their publication date.
Blog stats count drafts in local and deployed dev. Future-dated and scheduled posts stay out of stats in every build. RSS covers published posts only. Staging, production, and unqualified
builds omit drafts entirely. Staging still previews scheduled posts that are marked for publication.

Put post-specific media in `blog/post-assets/<post>/` and reference each file with
the `asset` shortcode using `assets/<post>/<filename>`. Hugo publishes these files
when rendering a post that references them. Shared files in `blog/assets/` are
copied into every blog build.

```yaml
---
title: "A specific title"
description: "A short description"
date: 2026-11-24
tags: [rust, graphics]
url: my-post/
draft: true
---
```

## Post narration

Run `pnpm narration:generate` after editing a post or changing the narrator. This authoring command
requires [uv](https://docs.astral.sh/uv/getting-started/installation/) and downloads the pinned
Qwen3-TTS 1.7B Base and Qwen3 ForcedAligner 0.6B models on first use. Synthesis runs on Apple
silicon or Linux CPU. It regenerates only missing, stale, or damaged recordings. Commit the MP3,
word timings, waveform, and SHA-256 receipt for each changed post under `blog/post-assets/narration/`.

Every post uses the same British English male narrator. The voice reference in
`scripts/narrator-reference.wav` was made with Qwen3-TTS VoiceDesign and this direction:

> A British man with a warm mid-range voice and a contemporary southern English accent. Read this as if you wrote it and are explaining it to a colleague. Keep the pitch fairly steady, with small natural changes as each thought moves along. Use an easy, matter-of-fact pace.

Qwen3-TTS Base reads each passage using that recording and its transcript as the reference.
There is a one-second pause after the title. The forced aligner maps the article's words
to the generated speech, and the waveform comes from decoding the finished MP3. The player uses the audio clock to highlight the current word and scroll it into view. Each post starts with a “Listen to this post” button above the article. Activating it starts playback and opens the waveform bar. The bar stops at the end of the post. Closing it pauses playback and returns focus to the button.

Hugo identifies each recording by a hash of the title, rendered article HTML,
and generator version. Playback starts with the title, then reads the article’s headings, prose, image descriptions, and captions,
skipping code blocks, interactive controls, and footnotes. Local playback and profile builds serve the checked-in files. CI runs
`pnpm narration:check` across every post, including drafts and scheduled posts. It compares
the source hash with the receipt and verifies the bytes of the MP3, timing data, and waveform.
The source hash covers the title, rendered body, generator script, Python lockfile, and voice
reference. Production builds verify the assets Hugo publishes for that environment.
A failed check names the affected post. Run `pnpm narration:generate` and commit the refreshed
bundle before pushing again. If a new recording returns 404 in an already-running preview, restart
`pnpm dev` so Hugo picks up the new media files.

When changing the Python dependencies in `scripts/narrate.py`, run
`uv lock --script scripts/narrate.py` and commit the updated lockfile.

## Blog sharing images

Use the Halo Theater layout for new posts. Supply a clean screenshot, video frame, or illustration
in `blog/assets/opengraph/`. Set the post's `image` fields as in Bevy for Broadcast.

```yaml
image:
    path: /assets/opengraph/bevy-for-broadcast.png
    width: 1200
    height: 630
    alt: “Bevy for Broadcast” above two teams of Halo Spartans facing off on a blue and red stage
```

Hugo center-crops the source to 1200×630 and shades the upper left. It draws the tags and
publication month in DM Sans above a left-aligned Source Serif 4 title. Both start 64px from
the left edge. The title wraps within 600px and shrinks from 56px for longer titles. Keep the
subject clear of this area and the shared IM logo and author name on the warm bottom gradient.
Check the generated PNG at full size and 320px wide.

The original Halo Theater, NVIDIA, and Vello artwork already includes text. Those posts use
`image.precomposed: true` to add only the author footer. Posts without an image keep the portrait
fallback. Archive pages retain the shared Imbleau banner. Open Graph, X, and article structured
data share the same content-based image URL.

To shorten only the text drawn in an image, add `opengraph: { title: "Shorter image title" }`.
This does not change the article heading or metadata title. No manual export is needed; run
`HOMEPAGE_SITE=spencer pnpm dev` or the normal profile build to preview the resulting `og:image` URL.

The reusable layout lives in `blog/layouts/partials/opengraph/`. Its artwork and font resources live
in `blog/assets/opengraph/`. The editable sources for the portrait, title shading, and footer are
`base.svg`, `title-shade.svg`, and `footer.svg`. The palette was exported from
`src/design-tokens.css`; the embedded portrait
and monogram come from `public/images/me-384.webp` and `public/logo.svg`. Update the SVG and PNG together
when changing the static artwork. The TrueType fonts are medium-weight instances of the installed
`@fontsource-variable` families; `serif-widths.json` stores their title-font advances in ems. Keep that
file in sync when changing the title font. Their licenses are in `public/fonts/source-serif-4-OFL.txt`
and `public/fonts/dm-sans-OFL.txt`. Generation uses Hugo's built-in image filters without new dependencies.

For an MP4 loop, the narrator reads the caption by default. Set `narration="In the demo, …"` on the shortcode to supply a spoken description, or `narration="skip"` when nearby prose already covers it. Keep the visible caption useful for readers watching with sound off. Raw HTML figures and tables accept `data-narration="…"` for a spoken alternative or `data-narration=""` to skip them. The read-along highlights the whole element while its alternative is spoken.

## Content shortcodes

Use Hugo shortcodes for assets and demos:

```text
{{< asset "assets/image.png" >}}
{{< mp4-loop src="assets/my-post/demo.mp4" width="640" >}}
A caption describing the recording.
{{< /mp4-loop >}}
{{< youtube id="video-id" >}}
{{< iframe src="https://example.com/demo/" title="Interactive demo" >}}
{{< motion-replay file="/assets/motion-replay/octagon.html" title="Replay" >}}
{{< mermaid file="/assets/diagrams/example.mermaid" title="Diagram" >}}
{{< hex-viewer >}}
```

For a YouTube embed, save the video thumbnail as a 16:9 WebP at `public/video-posters/<video-id>.webp`. Project videos use the same posters. The preview loads locally and opens the player when activated. Set `start=7228` on the shortcode to cue playback at a specific time in seconds.

MP4 loops play muted and inline. Click or tap the clip to pause or resume, or focus it and press Space or Enter. A centered play icon marks a paused clip. Resuming briefly shows the pause icon. With reduced motion enabled, playback starts manually. The width is optional and captions support inline Markdown.

The hex viewer reads the existing sample from `blog/data/halo_theater_hex.json`.
Raw HTML is enabled for author-controlled figures and video. Preserve iframe sandbox
attributes and the replay compaction step. RSS remains at `feed.xml`, the homepage
feed at `latest.json`, the tag directory at `tags/`, and the sitemap at `sitemap.xml`.
Each tag links to a dated archive at `tags/<tag>/`. The former `categories.html` route redirects to the tag archive.
Spencer's old blog About URL redirects to his translated site About page.

About prose is Markdown in `src/content/about/{en,fr,fa}.md`, rendered inside the React
site so language routing and interactive contact controls remain consistent. Each
level-two heading has a stable `{#anchor}`. Standalone `::biography`, `::projects`,
`::contact`, and `::identity` paragraphs insert components backed by profile configuration.
The relative link targets `projects` and `blog` resolve to the active
profile's routes. Keep those markers and anchors consistent across translations.

How I work uses translated Markdown in `src/content/how-i-work/{en,fr,fa}.md` and the
same `MarkdownReadingLayout` as About. Preserve section anchors across translations.
React uses `ContentHeading`; Hugo uses `layouts/_markup/render-heading.html` for
heading permalinks. Both consume the shared marker underline in `src/typography.css`.

The development server keeps its generated pages, static assets, runtime config, and
cache in `node_modules/.cache/hugo-dev/`, separate from production build output and
OS temporary-file cleanup. Restart `pnpm dev` to regenerate a missing embed asset.
