import type { ProfilePages } from "./prerender"
import { profileFonts } from "./profileFonts"
import { portraitSources, portraitSizes } from "./portraitImage"
import "./index.css"
import { activeHoliday } from "./holidays"
import { resolvePreferredLanguage } from "./i18n/languagePreference"
import { languageConfig, supportedLanguages } from "./i18n/languages"

async function showProfile() {
    const manifest = document.getElementById("profile-pages")?.textContent
    // Fragment targets may live below the prerendered area. Mount those routes in full.
    if (!manifest || location.hash) return
    const path = location.pathname.replace(/\/$/, "") || "/"
    const prefix = supportedLanguages.find((lang) => path === "/" + lang || path.startsWith("/" + lang + "/"))
    const language = prefix ?? resolvePreferredLanguage()
    const pages: ProfilePages = JSON.parse(manifest)
    const page = pages[language]?.[path]
    if (!page) return
    for (const href of profileFonts(language)) {
        const link = document.createElement("link")
        Object.assign(link, { rel: "preload", as: "font", type: "font/woff2", crossOrigin: "anonymous", href })
        document.head.append(link)
    }
    const theme = activeHoliday(new Date()) ?? "default"
    const variant = page[theme] ?? page.default
    if (!variant) return
    const { file, image } = variant
    if (image) {
        const portrait = new Image()
        portrait.fetchPriority = "high"
        portrait.sizes = portraitSizes
        portrait.srcset = portraitSources(image)
        portrait.src = image
    }
    const response = await fetch(file, { priority: "high", signal: AbortSignal.timeout(1500) })
    if (!response.ok) return
    const markup = await response.json()
    if (typeof markup !== "string" || !markup.startsWith("<main") || theme !== (activeHoliday(new Date()) ?? "default"))
        return
    document.documentElement.lang = languageConfig[language].htmlLang
    document.documentElement.dir = languageConfig[language].dir
    document.getElementById("root")!.innerHTML = markup
}

try {
    await showProfile()
} catch {
    // A stale shell or an unavailable snapshot can still use client rendering.
}
await import("./main")
