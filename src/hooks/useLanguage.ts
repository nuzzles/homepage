import { BlogChromeContext } from "@/blog/chrome-context"
import { useCallback, useContext, useLayoutEffect } from "react"
import { useTranslation } from "react-i18next"
import { useLocation } from "react-router-dom"
import { getDir, getExplicitLanguagePrefix, getHtmlLang, getLanguageSwitchPath, getLocalizedPath } from "@/i18n/i18n"
import type { SupportedLanguage } from "@/i18n/i18n"
import { detectBrowserLanguage, savePreferredLanguage } from "@/i18n/languagePreference"

export function useLanguage() {
    const { t, i18n } = useTranslation()
    const location = useLocation()
    const blogLocation = useContext(BlogChromeContext)

    const language = i18n.language as SupportedLanguage
    const routePrefix = getExplicitLanguagePrefix(location.pathname)
    const browserLanguage = detectBrowserLanguage(
        typeof navigator === "undefined" ? ["en"] : (navigator.languages ?? [navigator.language])
    )

    // Sync document attributes whenever language changes
    useLayoutEffect(() => {
        document.documentElement.setAttribute("lang", getHtmlLang(language))
        document.documentElement.setAttribute("dir", getDir(language))
    }, [language])

    // Set language (route-driven, no persistence or navigation)
    const setLanguage = useCallback(
        (lang: SupportedLanguage) => {
            if (i18n.language !== lang) {
                i18n.changeLanguage(lang)
            }
        },
        [i18n]
    )

    const languageHref = useCallback(
        (lang: SupportedLanguage) =>
            blogLocation
                ? new URL(
                      `/${lang}${new URL(blogLocation.homepageURL).pathname.replace(/\/$/, "")}`,
                      blogLocation.homepageURL
                  ).href
                : getLanguageSwitchPath(location.pathname, lang, browserLanguage, location.search, location.hash),
        [blogLocation, browserLanguage, location.hash, location.pathname, location.search]
    )

    // The anchor handles navigation; this only persists the explicit choice.
    const rememberLanguage = useCallback((lang: SupportedLanguage) => savePreferredLanguage(lang), [])

    // Preserve a language prefix only when the current route has one explicitly.
    const localizedPath = useCallback((path: string) => getLocalizedPath(location.pathname, path), [location.pathname])

    return { language, routePrefix, t, setLanguage, languageHref, rememberLanguage, localizedPath }
}
