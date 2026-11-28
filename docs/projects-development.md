# Featured projects

Spencer’s Projects page uses `profiles.json` as its project list. Projects with a
`feature` appear as linked editorial spreads. Every project also appears in the
“All projects” card grid, including the featured projects.
The homepage and gallery cards share the project list and external project links.
Use `nameKey` when a project title needs translation; proper names can use `name` directly.

A feature provides a stable URL slug, cover image, translated image description
key, and a modification date. Its page lives at `/projects/<slug>`,
with the usual `/en`, `/fr`, and `/fa` language variants. Add prose under
`src/content/projects/<slug>/{en,fr,fa}.md`. Use stable section anchors like
`## The project {#overview}`; the shared Markdown reading layout supplies Contents
and heading permalinks. Markdown images, links, lists, tables, and code work here
as they do on About. Update the feature’s modification date when its content changes.

The initial pages have short factual descriptions for expansion.

Cover sources:

- Blue Origin: official NG-1 broadcast artwork from <https://i.ytimg.com/vi/KXysNxbGdCg/maxresdefault.jpg>,
  linked from <https://www.blueorigin.com/missions/ng-1>.
  The short project description is based on Spencer’s existing résumé.
- bevy_vello: tiger example from <https://github.com/linebender/bevy_vello>.

The WebP covers in `public/projects/` are optimized copies of those images.
