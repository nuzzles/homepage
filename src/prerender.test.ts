// @vitest-environment node
import { expect, it } from "vitest"
import { holidays } from "./holidays"
import { supportedLanguages } from "./i18n/languages"
import { renderProfiles } from "./prerender"

it("renders each localized route with its own links and only the chosen portrait", async () => {
    const pages = await renderProfiles((html) => html)
    for (const language of supportedLanguages) {
        for (const prefix of ["", "/" + language]) {
            const routes = pages[language]
            const about = routes[prefix + "/about"].default!.file
            expect(about).toContain('id="status"')
            expect(about).toContain(`href="${prefix}/how-i-work"`)
            expect(about).not.toContain("couple-")
            const home = routes[prefix || "/"]
            for (const theme of ["default", ...holidays] as const) {
                const { file, image } = home[theme]!
                expect(file).toMatch(/^<main /)
                expect(file).toContain(`href="${prefix}/about"`)
                expect(file).toContain(`src="${image}"`)
                expect(file).not.toContain("wave-grid")
                if (theme === "default") expect(file).not.toContain("data-theme=")
                else expect(file).toContain(`data-theme="${theme}"`)
            }
        }
    }
})
