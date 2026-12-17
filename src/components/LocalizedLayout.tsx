import { useEffect } from "react"
import { Outlet } from "react-router-dom"
import { useLanguage } from "@/hooks/useLanguage"
import type { SupportedLanguage } from "@/i18n/i18n"
import { savePreferredLanguage } from "@/i18n/languagePreference"

export const LocalizedLayout = ({ lang, persist = true }: { lang: SupportedLanguage; persist?: boolean }) => {
    const { setLanguage } = useLanguage()

    useEffect(() => {
        if (persist) savePreferredLanguage(lang)
        setLanguage(lang)
    }, [lang, persist, setLanguage])

    return <Outlet />
}
