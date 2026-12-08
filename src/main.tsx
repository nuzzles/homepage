import { getExplicitLanguagePrefix, getLanguageFromPath } from "@/i18n/i18n"
import { resolvePreferredLanguage } from "@/i18n/languagePreference"
import { preload } from "react-dom"
import sansFont from "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2?url"
import serifFont from "@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2?url"
import persianFont from "@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2?url"
import persianLatinFont from "@fontsource-variable/vazirmatn/files/vazirmatn-latin-wght-normal.woff2?url"
import React from "react"
import ReactDOM from "react-dom/client"
import "./index.css"
import "./navigation"
import App from "./App.tsx"

const pathname = window.location.pathname
const language = getExplicitLanguagePrefix(pathname) ? getLanguageFromPath(pathname) : resolvePreferredLanguage()
for (const font of language === "fa" ? [persianFont, persianLatinFont] : [sansFont, serifFont]) {
    preload(font, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
}

// React can adopt matching head elements on mount. Remove the static fallbacks before it takes ownership.
document.head.querySelectorAll("[data-page-metadata]").forEach((node) => node.remove())

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
)
