import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import App from "@/App"
import i18n from "@/i18n/i18n"
import { getSitemapXml } from "@/siteMetadata"

let root: Root
let container: HTMLDivElement

beforeEach(async () => {
    localStorage.clear()
    document.cookie = "preferredLanguage=; Path=/; Max-Age=0"
    await i18n.changeLanguage("en")
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, headers: new Headers(), json: async () => [] }))
    document.documentElement.dataset.site = "spencer"
    // Simulate the Vite shell, including the noindex fallback used by static 404s.
    document.head.insertAdjacentHTML(
        "beforeend",
        '<title data-page-metadata="true">Homepage</title>' +
            '<meta name="description" content="Homepage fallback" data-page-metadata="true">' +
            '<meta name="robots" content="noindex, follow" data-page-metadata="true">' +
            '<link rel="alternate" hreflang="en-US" href="https://spencer.imbleau.com/en/" data-page-metadata="true">'
    )
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
})

afterEach(async () => {
    await act(async () => root.unmount())
    container.remove()
    document.head.querySelectorAll("[data-page-metadata]").forEach((node) => node.remove())
    delete document.documentElement.dataset.site
    window.history.replaceState({}, "", "/")
    vi.unstubAllGlobals()
})

const render = async (path: string) => {
    window.history.replaceState({}, "", path)
    await act(async () => root.render(<App key={path} />))
}

describe("rendered search metadata", () => {
    const sitemap = new DOMParser().parseFromString(getSitemapXml("spencer"), "application/xml")
    const urls = [...sitemap.querySelectorAll("loc")].map((node) => node.textContent!)

    it.each(urls)("matches the sitemap canonical and language alternates for %s", async (canonical) => {
        const path = new URL(canonical).pathname
        await render(path)
        expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1)
        expect(document.head.querySelectorAll("title")).toHaveLength(1)
        expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(canonical)
        for (const selector of ['meta[name="description"]', 'meta[name="robots"]', 'meta[property="og:url"]']) {
            expect(document.head.querySelectorAll(selector)).toHaveLength(1)
        }
        expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("index, follow")
        expect(document.head.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(canonical)
        const route = path.replace(/^\/(en|fr|fa)/, "")
        const links = [...document.head.querySelectorAll<HTMLLinkElement>("link[hreflang]")]
        expect(links).toHaveLength(4)
        expect(links.map((link) => link.href)).toEqual([
            `https://spencer.imbleau.com/en${route}`,
            `https://spencer.imbleau.com/fr${route}`,
            `https://spencer.imbleau.com/fa${route}`,
            `https://spencer.imbleau.com${route}`,
        ])
        expect(document.head.querySelector("[data-page-metadata]")).toBeNull()
    })

    it("replaces metadata on navigation and excludes error pages from canonical clusters", async () => {
        await render("/fr/about")
        await render("/fr/resume")
        expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1)
        expect(document.head.querySelector('link[hreflang="fr"]')?.getAttribute("href")).toBe(
            "https://spencer.imbleau.com/fr/resume"
        )
        await render("/fr/missing")
        expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, follow")
        expect(document.head.querySelector('link[rel="canonical"]')).toBeNull()
        expect(document.head.querySelector("link[hreflang]")).toBeNull()
        await render("/fr/about")
        expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("index, follow")
    })

    it.each(["selector", "sara"])("uses the %s site's own canonical and language alternates", async (site) => {
        document.documentElement.dataset.site = site
        await render("/fa/")
        const origin = site === "selector" ? "https://imbleau.com" : "https://sara.imbleau.com"
        expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(`${origin}/fa/`)
        expect(document.head.querySelectorAll("link[hreflang]")).toHaveLength(4)
    })
})
