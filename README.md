# Homepage

[![Uptime Status](https://img.shields.io/uptimerobot/status/m802358152-3a32dc04dddbd9789a469d21)](https://stats.uptimerobot.com/pTFWZdoTxa)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/nuzzles/homepage/ci.yml?logo=github&label=CI)](https://github.com/nuzzles/homepage/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0%2FMIT-blue.svg)](LICENSE-APACHE)

This is the source code for the joint homepage of Spencer and Sara Imbleau, built with React,
TypeScript, and Vite. Spencer's profile site serves his Hugo blog at `/blog/`.

## Development setup

Use the Node.js version in `.nvmrc` and the pnpm version in `package.json`. Install
dependencies and start the joint homepage with:

```sh
pnpm install
pnpm dev
```

The joint homepage opens at `/` and uses the saved or browser-preferred language.
The English, French, and Persian selector routes are `/en`, `/fr`, and `/fa`.
Profile routes use the same prefixes, such as `/en/spencer` and `/fa/sara`.

In local development, Spencer's blog is available at `/spencer/blog/` on the joint site.
To serve his profile at `/` and his blog at `/blog/`, run:

```sh
HOMEPAGE_SITE=spencer pnpm dev
```

The development server downloads the pinned Hugo binary when needed on supported platforms.
For other platforms and blog authoring instructions, see [Blog development](docs/blog-development.md).

Profile identity, hostnames, images, contact links, résumé settings, SEO, and translation
keys are defined once in `profiles.json`. The UI, local routes, site builds, deployment
matrix, sitemaps, and Terraform all derive from that registry.

## Available Commands

```sh
pnpm dev      # Start the joint site and Spencer's blog
pnpm build    # Build the selected site (includes the blog for Spencer)
pnpm lint     # Run ESLint
pnpm format   # Format project files
pnpm check    # Run formatting, lint, type checks, tests, and a Vite build
pnpm preview  # Preview production build locally
```

Production builds default to the selector. To build and preview a profile site:

```sh
HOMEPAGE_SITE=spencer pnpm build
pnpm preview
```

Valid site values come from `profiles.json`, plus `selector` for the joint homepage.
Local development and deployed `dev` include blog drafts. Staging and production exclude them.

## Asset Generation

All three sites share the favicons, app icons, and Open Graph image generated
from `public/logo.svg` and `public/og-banner.svg`. Vite emits the appropriate
static metadata, `robots.txt`, and `sitemap.xml` for each independent site build.

To regenerate the assets after editing the SVGs, run the following on macOS with `resvg` and `sips` installed:

```sh
./generate-assets.sh
```

## License

Licensed under either of

- Apache License, Version 2.0
  ([LICENSE-APACHE](LICENSE-APACHE) or <http://www.apache.org/licenses/LICENSE-2.0>)
- MIT license
  ([LICENSE-MIT](LICENSE-MIT) or <http://opensource.org/licenses/MIT>)

at your option

## Contribution

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch naming, PR title requirements, and validation.

Unless you explicitly state otherwise, any contribution intentionally submitted
for inclusion in the work by you, as defined in the Apache-2.0 license, shall be
dual licensed as above, without any additional terms or conditions.
