import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import App from "@/App"
import i18n from "@/i18n/i18n"
import { BUILD_SITES, getSitemapXml } from "@/siteMetadata"

let root: Root
let container: HTMLDivElement

beforeEach(async () => {
    localStorage.clear()
    document.cookie = "preferredLanguage=; Path=/; Max-Age=0"
    await i18n.changeLanguage("en")
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, headers: new Headers(), json: async () => [] }))
    document.documentElement.dataset.site = "spencer"
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
})

afterEach(async () => {
    await act(async () => root.unmount())
    container.remove()
    delete document.documentElement.dataset.site
    window.history.replaceState({}, "", "/")
    vi.unstubAllGlobals()
})

const render = async (path: string) => {
    window.history.replaceState({}, "", path)
    await act(async () => root.render(<App key={path} />))
    await act(() => vi.dynamicImportSettled())
}

describe("rendered search metadata", () => {
    const pages = BUILD_SITES.flatMap((site) => {
        const xml = new DOMParser().parseFromString(getSitemapXml(site), "application/xml")
        return [...xml.getElementsByTagName("url")].map((entry) => ({
            site,
            canonical: entry.querySelector("loc")!.textContent!,
            alternates: [...entry.getElementsByTagNameNS("http://www.w3.org/1999/xhtml", "link")]
                .map((link) => [link.getAttribute("hreflang"), link.getAttribute("href")])
                .sort(),
        }))
    })

    it.each(pages)(
        "matches the published canonical and alternate links for $canonical",
        async ({ site, canonical, alternates }) => {
            document.documentElement.dataset.site = site
            await render(new URL(canonical).pathname)
            expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1)
            expect(document.head.querySelectorAll("title")).toHaveLength(1)
            expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(canonical)
            for (const selector of ['meta[name="description"]', 'meta[name="robots"]', 'meta[property="og:url"]']) {
                expect(document.head.querySelectorAll(selector)).toHaveLength(1)
            }
            expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("index, follow")
            expect(document.head.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(canonical)
            const links = [...document.head.querySelectorAll<HTMLLinkElement>("link[hreflang]")]
            expect(links.map((link) => [link.hreflang, link.href]).sort()).toEqual(alternates)
        }
    )

    it.each(["/why-anthropic", "/why-openai"])("keeps %s unlisted and specific to Spencer", async (path) => {
        expect(getSitemapXml("spencer")).not.toContain(path)
        localStorage.setItem("preferredLanguage", "fa")
        for (const prefix of ["", "/en", "/fr", "/fa"]) {
            await render(prefix + path)
            expect(window.location.pathname).toBe(path)
            expect(document.documentElement.lang).toBe("en-US")
            expect(localStorage.getItem("preferredLanguage")).toBe("fa")
            expect(container.querySelector('button[aria-label="English Only"]')).not.toBeNull()
            expect(container.querySelector("#letter-title")).not.toBeNull()
            expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, follow")
            expect(document.head.querySelector('link[rel="canonical"], link[hreflang]')).toBeNull()
            expect(container.querySelector(`a[href$="${path}"]`)).toBeNull()
        }
        document.documentElement.dataset.site = "sara"
        await render(path)
        expect(container.querySelector("#letter-title")).toBeNull()
    })

    it("replaces metadata on navigation and excludes error pages from canonical clusters", async () => {
        await render("/fr/about")
        const resume = container.querySelector<HTMLAnchorElement>('.footer-links a[href$="/resume"]')!
        await act(async () => resume.click())
        expect(window.location.pathname).toBe(resume.pathname)
        expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1)
        expect(document.head.querySelector('link[hreflang="fr"]')?.getAttribute("href")).toBe(
            "https://spencer.imbleau.com/fr/resume"
        )
        await act(async () => {
            window.history.pushState({}, "", "/fr/missing")
            window.dispatchEvent(new PopStateEvent("popstate"))
        })
        expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, follow")
        expect(document.head.querySelector('link[rel="canonical"]')).toBeNull()
        expect(document.head.querySelector("link[hreflang]")).toBeNull()
        const home = container.querySelector<HTMLAnchorElement>(".profile-brand")!
        await act(async () => home.click())
        expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("index, follow")
    })
})
