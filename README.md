# Homepage

[![Uptime Status](https://img.shields.io/uptimerobot/status/m802358152-3a32dc04dddbd9789a469d21)](https://stats.uptimerobot.com/pTFWZdoTxa)
[![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/nuzzles/homepage/ci.yml?logo=github&label=CI)](https://github.com/nuzzles/homepage/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0%2FMIT-blue.svg)](LICENSE-APACHE)

Spencer and Sara Imbleau’s homepage uses React, TypeScript, and Vite. Hugo builds Spencer’s blog.

## Development

Use the Node.js version in `.nvmrc` and the pnpm version in `package.json`.

```sh
pnpm install
pnpm dev     # Joint homepage, with Spencer’s blog at /spencer/blog/
```

Set `HOMEPAGE_SITE=spencer` or `HOMEPAGE_SITE=sara` to run or build an individual profile.

```sh
pnpm check                        # Format check, lint, types, tests, and Vite build
HOMEPAGE_SITE=spencer pnpm build  # Build Spencer’s site with the blog at /blog/
pnpm preview                      # Serve the build locally
```

Edit profile details in [profiles.json](profiles.json). For Hugo setup, drafts, and authoring, see [Blog development](docs/blog-development.md).

After editing `public/logo.svg` or `public/og-banner.svg`, regenerate shared assets with `./generate-assets.sh` on macOS (requires `resvg` and `sips`).

## Contributing and license

See the [contribution guide](CONTRIBUTING.md) for branch, PR, and validation conventions.
Use this project under either [Apache 2.0](LICENSE-APACHE) or [MIT](LICENSE-MIT), at your option.

Unless you explicitly state otherwise, any contribution intentionally submitted
for inclusion in the work by you, as defined in the Apache-2.0 license, shall be
dual licensed as above, without any additional terms or conditions.
