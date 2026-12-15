import i18n, { getExplicitLanguagePrefix, getLanguageFromPath } from "@/i18n/i18n"
import { resolvePreferredLanguage } from "@/i18n/languagePreference"
import { preload } from "react-dom"
import { profileFonts } from "./profileFonts"
import React from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import "./index.css"
import "./navigation"
import App from "./App.tsx"

const pathname = window.location.pathname
const language = getExplicitLanguagePrefix(pathname) ? getLanguageFromPath(pathname) : resolvePreferredLanguage()
for (const font of profileFonts(language)) {
    preload(font, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
}

// React can adopt matching head elements on mount. Remove the static fallbacks before it takes ownership.
document.head.querySelectorAll("[data-page-metadata]").forEach((node) => node.remove())

const root = document.getElementById("root")!
const app = (
    <React.StrictMode>
        <App />
    </React.StrictMode>
)
if (root.hasChildNodes()) {
    void i18n.changeLanguage(language)
    hydrateRoot(root, app)
} else createRoot(root).render(app)
