import sansFont from "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2?url"
import serifFont from "@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2?url"
import persianFont from "@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2?url"
import persianLatinFont from "@fontsource-variable/vazirmatn/files/vazirmatn-latin-wght-normal.woff2?url"

import type { SupportedLanguage } from "./i18n/languages"
export function profileFonts(language: SupportedLanguage) {
    return language === "fa" ? [persianFont, persianLatinFont] : [sansFont, serifFont]
}
