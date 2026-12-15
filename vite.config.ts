import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { readFile, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { notFoundDocument } from "./src/notFoundDocument.ts"
import { getRobotsTxt, getSitemapXml, getStaticSiteMetadata, isBuildSite, type BuildSite } from "./src/siteMetadata.ts"
import { getProfile, PROFILE_CARD_IMAGE_SIZES, PROFILE_ENTRIES, PROFILE_HERO_IMAGE_SIZES } from "./src/profiles.ts"

import { holidayWindow } from "./src/holidays.ts"
import { searchDev } from "./scripts/search-dev.ts"

const meta = (name: string, content: string): HtmlTagDescriptor => ({
    tag: "meta",
    attrs: {
        name,
        content,
        ...(["description", "title", "twitter:title", "twitter:description", "twitter:image"].includes(name)
            ? { "data-page-metadata": "true" }
            : {}),
    },
    injectTo: "head",
})

const property = (name: string, content: string): HtmlTagDescriptor => ({
    tag: "meta",
    attrs: {
        property: name,
        content,
        ...(["og:title", "og:description", "og:type", "og:locale", "og:image"].includes(name)
            ? { "data-page-metadata": "true" }
            : {}),
    },
    injectTo: "head",
})

const sitePlugin = (site: BuildSite, documentSite: BuildSite | "local"): Plugin => {
    const metadata = getStaticSiteMetadata(site)
    const image = `${metadata.baseUrl}/og-banner.png`
    const illustration = site === "selector" ? undefined : getProfile(site).heroIllustration
    const profileImages = site === "selector" ? PROFILE_ENTRIES : illustration ? [] : [getProfile(site)]
    const profileImageSizes = site === "selector" ? PROFILE_CARD_IMAGE_SIZES : PROFILE_HERO_IMAGE_SIZES

    return {
        name: "homepage-site",
        transformIndexHtml: {
            order: "pre",
            handler(html) {
                const tags: HtmlTagDescriptor[] = [
                    ...profileImages.map<HtmlTagDescriptor>((profile) => ({
                        tag: "link",
                        attrs: {
                            rel: "preload",
                            as: "image",
                            href: profile.image,
                            imagesrcset: profile.imageSrcSet,
                            imagesizes: profileImageSizes,
                            fetchpriority: "high",
                        },
                        injectTo: "head",
                    })),
                    meta("description", metadata.description),
                    meta("title", metadata.title),
                    meta("author", metadata.author),
                    property("og:site_name", metadata.siteName),
                    property("og:title", metadata.siteName),
                    property("og:description", metadata.description),
                    property("og:locale", "en_US"),
                    property("og:type", metadata.type),
                    property("og:image", image),
                    property("og:image:width", "1280"),
                    property("og:image:height", "640"),
                    property("og:image:alt", "Imbleau"),
                    meta("twitter:title", metadata.title),
                    meta("twitter:description", metadata.twitterDescription),
                    meta("twitter:card", "summary_large_image"),
                    meta("twitter:image", image),
                    {
                        tag: "link",
                        attrs: { rel: "sitemap", type: "application/xml", href: "/sitemap.xml" },
                        injectTo: "head",
                    },
                ]

                if (illustration) {
                    // Both costumes recur on fixed dates. Start the correct image before React loads.
                    const costumes = (["halloween", "christmas"] as const).map((theme) => {
                        const [start, end] = holidayWindow(theme, new Date())
                        return [start.getMonth(), start.getDate(), end.getDate(), illustration.seasonal?.[theme]]
                    })
                    tags.push({
                        tag: "script",
                        injectTo: "head",
                        children: `if (/^[/]((en|fr|fa)[/]?)?$/.test(location.pathname)) {
                            const today = new Date()
                            const costume = ${JSON.stringify(costumes)}.find(([month, start, end]) =>
                                month === today.getMonth() && start <= today.getDate() && today.getDate() <= end)
                            const portrait = new Image()
                            portrait.fetchPriority = "high"
                            portrait.src = costume?.[3] ?? ${JSON.stringify(illustration.src)}
                        }`,
                    })
                }
                if (metadata.keywords) tags.push(meta("keywords", metadata.keywords))
                if (metadata.twitterHandle) {
                    tags.push(
                        meta("twitter:site", metadata.twitterHandle),
                        meta("twitter:creator", metadata.twitterHandle)
                    )
                }
                if (metadata.mastodonUrl) {
                    tags.push({
                        tag: "link",
                        attrs: { rel: "me", href: metadata.mastodonUrl },
                        injectTo: "head",
                    })
                }

                return {
                    html: html
                        .replace('data-site="local"', `data-site="${documentSite}"`)
                        .replace(
                            "<title>Homepage</title>",
                            `<title data-page-metadata="true">${metadata.title}</title>`
                        ),
                    tags,
                }
            },
        },
        generateBundle() {
            this.emitFile({ type: "asset", fileName: "robots.txt", source: getRobotsTxt(site) })
            this.emitFile({ type: "asset", fileName: "sitemap.xml", source: getSitemapXml(site) })
        },
        async writeBundle(options) {
            const directory = options.dir ?? "dist"
            const html = await readFile(resolve(directory, "index.html"), "utf8")
            await writeFile(resolve(directory, "404.html"), notFoundDocument(html))
        },
    }
}

export default defineConfig(({ command }) => {
    const requestedSite = process.env.HOMEPAGE_SITE
    if (requestedSite && !isBuildSite(requestedSite)) {
        throw new Error(`Unknown HOMEPAGE_SITE: ${requestedSite}`)
    }
    const site: BuildSite = isBuildSite(requestedSite) ? requestedSite : "selector"
    const documentSite = command === "serve" && !requestedSite ? "local" : site
    const blogProxyTargets = JSON.parse(process.env.HOMEPAGE_BLOG_PROXIES ?? "{}") as Record<string, string>
    const blogProxy = Object.fromEntries(
        Object.entries(blogProxyTargets).map(([path, target]) => [
            `^${path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:/|$)`,
            { target },
        ])
    )

    return {
        clearScreen: false,
        plugins: [
            tailwindcss(),
            react(),
            sitePlugin(site, documentSite),
            ...Object.entries(blogProxyTargets).map(([path, target]) => searchDev(path, target)),
        ],
        server: Object.keys(blogProxy).length
            ? {
                  proxy: blogProxy,
              }
            : undefined,
        build: {
            manifest: true,
            rolldownOptions: {
                input: {
                    homepage: "index.html",
                    ...(site === "spencer" ? { chrome: "src/blog/chrome-client.tsx" } : {}),
                },
            },
        },
        resolve: {
            alias: {
                "@": import.meta.dirname + "/src",
            },
        },
    }
})
