import { supportedLanguages, languageConfig } from "./i18n/languages"
import { getProfile } from "./profiles"
import { Suspense, type ReactNode } from "react"
import { renderToString } from "react-dom/server"
import { HelmetProvider } from "react-helmet-async"
import { MemoryRouter } from "react-router-dom"
import { ProfileProvider } from "./components/ProfileProvider"
import { HomePage } from "./pages/HomePage"
import { AboutPage } from "./pages/AboutPage"
import i18n, { type SupportedLanguage } from "./i18n/i18n"
import { holidays, type Holiday } from "./holidays"

async function renderProfile(language: SupportedLanguage, path: string, content: ReactNode) {
    await i18n.changeLanguage(language)
    const html = renderToString(
        <HelmetProvider>
            <MemoryRouter initialEntries={[path]}>
                <main className="app-shell">
                    <Suspense fallback={null}>
                        <ProfileProvider profileId="spencer">{content}</ProfileProvider>
                    </Suspense>
                </main>
            </MemoryRouter>
        </HelmetProvider>
    )

    // React hoists metadata and resource hints before the app shell. Only hydrate the root.
    const start = html.indexOf("<main")
    if (start < 0 || html.includes("<!--$!-->")) throw new Error(`Could not render ${language} ${path}`)
    return html.slice(start)
}

type Variants = Partial<Record<Holiday | "default", { file: string; image?: string }>>
export type ProfilePages = Record<string, Record<string, Variants>>

export async function renderProfiles(save: (html: string) => string) {
    const { about, heroIllustration } = getProfile("spencer")
    const pages: ProfilePages = {}
    if (!about || !heroIllustration) return pages
    for (const language of supportedLanguages) {
        const routes: Record<string, Variants> = {}
        pages[language] = routes
        // Explicit language prefixes must also be present on internal links.
        for (const prefix of ["", languageConfig[language].urlPrefix]) {
            const home = prefix || "/"
            const aboutPath = prefix + about.path
            const variants: Variants = {}
            routes[home] = variants
            for (const theme of [undefined, ...holidays]) {
                const html = await renderProfile(language, home, <HomePage holiday={theme} />)
                variants[theme ?? "default"] = {
                    file: save(html),
                    image: (theme && heroIllustration.seasonal?.[theme]) ?? heroIllustration.src,
                }
            }
            const html = await renderProfile(language, aboutPath, <AboutPage />)
            routes[aboutPath] = { default: { file: save(html) } }
        }
    }
    return pages
}
