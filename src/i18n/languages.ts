import languages from "./languages.json" with { type: "json" }

export interface LanguageConfig {
    urlPrefix: string
    htmlLang: string
    hreflang: string
    browserPrefix: string
    dir: "ltr" | "rtl"
}

export type SupportedLanguage = keyof typeof languages
export const languageConfig = languages as Record<SupportedLanguage, LanguageConfig>
export const supportedLanguages = Object.keys(languageConfig) as SupportedLanguage[]
export const defaultLanguage: SupportedLanguage = "en"

export function getLanguageAlternates(baseUrl: string, route: string) {
    return [
        ...Object.values(languageConfig).map(({ urlPrefix, hreflang }) => ({
            hreflang,
            href: baseUrl + urlPrefix + route,
        })),
        { hreflang: "x-default", href: baseUrl + route },
    ]
}
