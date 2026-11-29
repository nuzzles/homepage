# Featured projects

Spencer’s Projects page uses `profiles.json` as its project list. Projects with a
`feature` appear as linked editorial spreads. Every project also appears in the
“All projects” card grid, including the featured projects.
The homepage and gallery cards share the project list and external project links.
Featured cards also have a separate, localized “Learn more” link to their writeup.
All project lists sort A–Z by project name, ignoring case, with the same order in every language.
Use `nameKey` when a project title needs translation; proper names can use `name` directly.

A feature provides a stable URL slug, cover image, translated image description
key, and a modification date. Its page lives at `/projects/<slug>`,
with the usual `/en`, `/fr`, and `/fa` language variants. Add prose under
`src/content/projects/<slug>/{en,fr,fa}.md`. Use stable section anchors like
`## The project {#overview}`; the shared Markdown reading layout supplies Contents
and heading permalinks. Markdown images, links, lists, tables, and code work here
as they do on About. Update the feature’s modification date when its content changes.

Each feature can configure resource `links` (source, crates, or pressRelease),
`videos` with stable IDs and optional `startSeconds`, and named `carousels`.
Insert a video with `::video:<id>` or a carousel with `::carousel:<name>` on its own
Markdown paragraph. Every carousel has a translated `labelKey` and images with
`src` and translated `altKey`. Use `imageFit: "contain"` for screenshots that must
remain uncropped; the default is `cover`.

Carousels support arrows, pagination, horizontal trackpad swipes,
and an enlarged image dialog. Clicking a side image slides it into the center;
clicking the center image opens the dialog. The dialog supports previous/next buttons, arrow
keys, Escape, and focus restoration. Vertical scrolling and pinch zoom retain
their normal behavior. Each swipe advances once; fading momentum is ignored.
An idle gap, direction reversal, or renewed acceleration starts another swipe.
Browser wheel events do not expose native momentum phases, so this is a heuristic.
Motion respects reduced-motion preferences.

Featured gallery entries use text and an image side by side from 768px. Dedicated
page headers show their image beside the text from 1024px, and hide it below that
breakpoint. Supporting images in the story remain visible on small screens.

Cover sources:

- Blue Origin: official NG-1 broadcast artwork from <https://i.ytimg.com/vi/KXysNxbGdCg/maxresdefault.jpg>,
  linked from <https://www.blueorigin.com/missions/ng-1>.
  The short project description is based on Spencer’s existing résumé.
- bevy_vello: Bevy Meetup #5 thumbnail from <https://i.ytimg.com/vi/VQGQhotekvY/maxresdefault.jpg>.
  The Ghostscript tiger from <https://github.com/linebender/bevy_vello> is supporting
  imagery in the story. Spencer supplied the Netspeak, Lottify, broadcast, and team screenshots.

The WebP covers in `public/projects/` are optimized copies of those images.
