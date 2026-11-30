// Check the newly deployed distribution, including the unprefixed x-default URLs.
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { setTimeout as delay } from "node:timers/promises"
import { JSDOM } from "jsdom"
import { getStaticSiteMetadata } from "../src/siteMetadata.ts"

const [origin, site, environment, websiteUrl] = process.argv.slice(2)
const sitemapUrls = (robots) =>
    robots
        .split(/\r?\n/)
        .filter((line) => line.startsWith("Sitemap: "))
        .map((line) => new URL(line.slice(9)))
const paths = new Set()

async function get(path) {
    const url = new URL(path, origin)
    for (let attempt = 1; ; attempt++) {
        let response
        try {
            response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) })
            if (response.status === 429 || response.status >= 500) {
                await response.body?.cancel()
                throw new Error(`HTTP ${response.status}`)
            }
        } catch (error) {
            if (attempt >= 3) throw new Error(`Unable to fetch ${url}`, { cause: error })
            await delay(attempt * 1000)
            continue
        }
        assert.equal(response.status, 200, `${url} returned HTTP ${response.status}`)
        if (environment === "prod")
            assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /\b(noindex|none)\b/i, path)
        return response.text()
    }
}

const robots = await get("/robots.txt")
assert.equal(robots, await readFile("dist/robots.txt", "utf8"), "Deployed robots.txt differs from the build")
const sitemap = sitemapUrls(robots)
const { baseUrl } = getStaticSiteMetadata(site)
assert.ok(
    sitemap.some((url) => url.href === baseUrl + "/sitemap.xml"),
    "Missing site sitemap"
)
for (const { origin: sitemapOrigin, pathname: path } of sitemap) {
    assert.equal(sitemapOrigin, baseUrl, path)
    const pageOrigin = path.startsWith("/blog/") ? new URL(websiteUrl).origin : baseUrl
    const addPage = (href) => {
        const url = new URL(href)
        assert.equal(url.origin, pageOrigin, href)
        paths.add(url.pathname)
    }
    const xml = await get(path)
    assert.equal(xml, await readFile("dist" + path, "utf8"), `Deployed ${path} differs from the build`)
    const doc = new JSDOM(xml, { contentType: "application/xml" }).window.document
    const entries = doc.querySelectorAll("loc")
    assert.ok(entries.length > 0, `Empty sitemap: ${path}`)
    for (const entry of entries) addPage(entry.textContent)
    for (const link of doc.getElementsByTagNameNS("http://www.w3.org/1999/xhtml", "link")) {
        addPage(link.getAttribute("href"))
    }
}

for (const path of paths) {
    const html = await get(path)
    const headEnd = html.indexOf("</head>")
    assert.ok(headEnd >= 0, `Missing HTML head on ${path}`)
    const doc = new JSDOM(html.slice(0, headEnd + 7)).window.document
    for (const tag of doc.querySelectorAll('meta[name="robots" i], meta[name="googlebot" i]')) {
        assert.doesNotMatch(tag.content, /\b(noindex|none)\b/i, path)
    }
    if (path.startsWith("/blog/")) {
        assert.equal(doc.querySelector('link[rel="canonical"]')?.href, new URL(path, websiteUrl).href, path)
    } else {
        assert.equal(doc.documentElement.dataset.site, site, path)
    }
}
console.log(`Verified ${sitemap.length} deployed sitemaps and ${paths.size} distinct page URLs on ${origin}`)
