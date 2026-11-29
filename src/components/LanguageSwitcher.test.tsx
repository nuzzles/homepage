import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { MemoryRouter } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import i18n, { supportedLanguages } from "@/i18n/i18n"
import { readPreferredLanguage } from "@/i18n/languagePreference"
import { LanguageSwitcher } from "./LanguageSwitcher"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
let root: Root
let container: HTMLDivElement
beforeEach(() => {
    localStorage.clear()
    document.cookie = "preferredLanguage=; Path=/; Max-Age=0"
    container = document.createElement("div")
    document.body.append(container)
    root = createRoot(container)
})
afterEach(async () => {
    await act(async () => root.unmount())
    container.remove()
    localStorage.clear()
    document.cookie = "preferredLanguage=; Path=/; Max-Age=0"
})
const render = async (lang: string, englishOnly = false) => {
    await i18n.changeLanguage(lang)
    await act(async () =>
        root.render(
            <MemoryRouter initialEntries={[`/${lang}/spencer/about?from=home#projects`]}>
                <LanguageSwitcher englishOnly={englishOnly} />
            </MemoryRouter>
        )
    )
    const trigger = container.querySelector<HTMLButtonElement>("button")!
    await act(async () => trigger.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 })))
    return trigger
}

describe("language tile menu", () => {
    it.each(supportedLanguages)("preserves the page, query, anchor and preference from %s", async (lang) => {
        const trigger = await render(lang)
        const menu = document.querySelector<HTMLElement>('[role="menu"]')!
        expect(menu.getAttribute("dir")).toBe(lang === "fa" ? "rtl" : "ltr")
        const items = [...menu.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]')]
        expect(items).toHaveLength(3)
        expect([...menu.querySelectorAll(".language-glyph")].map((item) => item.textContent)).toEqual([
            "EN",
            "FR",
            "FA",
        ])
        expect(menu.querySelector('[aria-current="true"]')?.getAttribute("lang")).toBe(lang)
        for (const item of items) {
            const prefix = item.lang === "en" ? "" : `/${item.lang}`
            expect(item.getAttribute("href")).toBe(`${prefix}/spencer/about?from=home#projects`)
        }
        const french = items[1]
        document.addEventListener("click", (event) => event.preventDefault(), { once: true })
        await act(async () => french.click())
        expect(readPreferredLanguage()).toBe("fr")
        expect(document.querySelector('[role="menu"]')).toBeNull()
        await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
    })

    it.each(["en", "fa"])("navigates tiles horizontally in %s and closes with Escape", async (lang) => {
        const trigger = await render(lang)
        const menu = document.querySelector<HTMLElement>('[role="menu"]')!
        const items = [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')]
        expect(menu.dataset.inputMethod).toBe("pointer")
        await act(async () => items[0].focus())
        await act(async () =>
            items[0].dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: lang === "fa" ? "ArrowLeft" : "ArrowRight",
                    bubbles: true,
                })
            )
        )
        expect(document.activeElement).toBe(items[1])
        expect(menu.dataset.inputMethod).toBe("keyboard")
        await act(async () => items[1].dispatchEvent(new MouseEvent("pointermove", { bubbles: true })))
        expect(menu.dataset.inputMethod).toBe("pointer")
        await act(async () => items[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true })))
        expect(menu.dataset.inputMethod).toBe("keyboard")
        await act(async () =>
            document.activeElement!.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Escape",
                    bubbles: true,
                })
            )
        )
        expect(document.querySelector('[role="menu"]')).toBeNull()
        await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
    })

    it("keeps the blog English-only", async () => {
        await render("en", true)
        expect(container.querySelector('button[aria-label="English Only"]')).not.toBeNull()
        expect(document.querySelector('[role="menu"]')).toBeNull()
    })
})
