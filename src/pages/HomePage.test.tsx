import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import App from "@/App"
import i18n from "@/i18n/i18n"
import { getProfile } from "@/profiles"

let container: HTMLDivElement
let root: Root

beforeEach(async () => {
    vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
            ok: true,
            json: async () => [
                {
                    title: "Published post",
                    url: "/blog/published.html",
                    date: "2026-09-14T00:00:00+12:00",
                    description: "An actual feed entry.",
                },
                { title: "Unsafe URL", url: "javascript:alert(1)", date: "2026-09-14", description: "Invalid" },
            ],
        })
    )
    localStorage.clear()
    document.documentElement.dataset.site = "spencer"
    window.history.replaceState({}, "", "/en/spencer")
    await i18n.changeLanguage("en")
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => root.render(<App />))
})
afterEach(async () => {
    await act(async () => root.unmount())
    container.remove()
    delete document.documentElement.dataset.site
    window.history.replaceState({}, "", "/")
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
})

const button = (name: string) => [...container.querySelectorAll("button")].find((el) => el.textContent === name)!
const reveal = async () => act(async () => button("Reveal email").click())

describe("profile controls", () => {
    it("waves only the selected hand and keeps names available with reduced motion", async () => {
        const motion = { matches: false }
        vi.stubGlobal("matchMedia", () => motion)
        const waveTo = (name: string) =>
            act(async () => container.querySelector<HTMLButtonElement>(`button[aria-label="Wave to ${name}"]`)!.click())
        const strip = () => container.querySelector(".portrait-wave img")
        expect(strip()).toBeNull()
        await waveTo("Spencer")
        expect(strip()?.getAttribute("src")).toBe("/images/spencer-wave-grid.webp")
        await waveTo("Sara")
        expect(strip()?.getAttribute("src")).toBe("/images/sara-wave-grid.webp")
        expect(document.querySelector('[role="tooltip"]')?.textContent).toBe("Sara")
        motion.matches = true
        await waveTo("Spencer")
        expect(document.querySelector('[role="tooltip"]')?.textContent).toBe("Spencer")
        expect(strip()).toBeNull()
    })

    it("opens a labeled email dialog with compose and copy actions, and closes with Escape", async () => {
        await reveal()
        const dialog = document.querySelector('[role="dialog"]')!
        expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)?.textContent).toBe("Email")
        expect(dialog.querySelector('a[href^="mailto:"]')?.textContent).toBe("Compose email")
        expect(dialog.querySelector('button[aria-label="Copy email"]')).not.toBeNull()
        expect(document.querySelector(".dialog-backdrop")).not.toBeNull()
        await act(async () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })))
        expect(document.querySelector('[role="dialog"]')).toBeNull()
    })

    it("reveals email only after activation and announces a successful copy", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined)
        vi.stubGlobal("navigator", { clipboard: { writeText } })
        expect(document.querySelector('a[href^="mailto:"]')).toBeNull()
        await reveal()
        const email = atob(getProfile("spencer").encodedEmail)
        expect(document.querySelector('a[href^="mailto:"]')?.getAttribute("href")).toBe(`mailto:${email}`)
        await act(async () => document.querySelector<HTMLButtonElement>('button[aria-label="Copy email"]')!.click())
        expect(writeText).toHaveBeenCalledWith(email)
        expect(document.querySelector('[role="status"]')?.textContent).toBe("Copied!")
    })

    it("keeps the email link available and explains clipboard failure", async () => {
        vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } })
        await reveal()
        await act(async () => document.querySelector<HTMLButtonElement>('button[aria-label="Copy email"]')!.click())
        expect(document.querySelector('[role="status"]')?.textContent).toContain("Could not copy")
        expect(document.querySelector('a[href^="mailto:"]')).not.toBeNull()
    })

    it("shows the complete introduction without an expansion control", () => {
        expect(container.querySelector(".biography")?.textContent).toContain("Blue Origin")
        expect(container.querySelector(".biography")?.textContent).toContain("Rust team member")
        expect(container.querySelector(".biography")?.textContent).toContain("Linebender co-owner")
        expect(container.querySelector(".biography button")).toBeNull()
        expect(container.querySelector('button[aria-label="Choose profile"]')).toBeNull()
    })
    it("limits external navigation to each project’s destination icon", () => {
        const cards = [...container.querySelectorAll(".project-card")]
        expect(cards).toHaveLength(getProfile("spencer").projects!.length)
        for (const card of cards) {
            const link = card.querySelector(".project-card-link")!
            expect(link.getAttribute("target")).toBe("_blank")
            expect(link.getAttribute("rel")).toContain("noopener")
            expect(card.querySelector("h3")!.closest("a")).toBeNull()
            expect(card.querySelector(".project-description")!.closest("a")).toBeNull()
            expect(link.querySelector(".external-link-marker .lucide-external-link")).not.toBeNull()
            expect(link.getAttribute("aria-label")).toContain(card.querySelector("h3")!.textContent)
            expect(card.querySelector(".project-category, .project-technologies")).toBeNull()
        }
    })
    it.each(["en", "fr", "fa"])("links featured project cards to their %s pages", async (language) => {
        window.history.replaceState({}, "", `/${language}/spencer`)
        await act(async () => {
            await i18n.changeLanguage(language)
            root.render(<App key={language} />)
        })
        const destinations = [...container.querySelectorAll(".project-card a")].map((link) => link.getAttribute("href"))
        expect(destinations).toContain(`/${language}/spencer/projects/blue-origin-broadcast`)
        expect(destinations).toContain(`/${language}/spencer/projects/bevy-vello`)
        expect(destinations).toContain("https://monet3d.com")
        expect(destinations).toContain("https://www.blueorigin.com/missions/ng-1")
        expect(container.querySelectorAll(".project-writeup-link")).toHaveLength(2)
        for (const link of container.querySelectorAll(".project-writeup-link")) {
            expect(link.getAttribute("aria-label")).not.toContain("projectsPage.")
            expect(link.getAttribute("target")).toBe("_blank")
            expect(link.getAttribute("rel")).toContain("noopener")
        }
        expect(container.querySelector("a a")).toBeNull()
    })
    it("keeps the blog link usable when the latest feed fails", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")))
        await act(async () => root.render(<App key="offline" />))
        expect(container.querySelector(".latest-list")?.textContent).toBe("")
        expect(container.querySelector(".latest-section a")?.getAttribute("href")).toBe("/blog/")
    })

    it("loads published posts and rejects URLs outside the blog", () => {
        expect(fetch).toHaveBeenCalledWith("/blog/latest.json", expect.any(Object))
        expect(container.querySelector(".latest-list")?.textContent).toContain("Published post")
        expect(container.querySelector(".latest-list time")?.textContent).toBe("Sep 14, 2026")
        expect(container.querySelector(".latest-list")?.textContent).not.toContain("Unsafe URL")
        for (const link of container.querySelectorAll(".latest-section a")) {
            expect(link.getAttribute("target")).toBeNull()
        }
    })
})

describe("holiday previews", () => {
    it("keeps previews unlisted and shows only the selected October banner", async () => {
        expect(container.querySelector('a[href*="holidays"]')).toBeNull()
        window.history.pushState({}, "", "/en/spencer/holidays?theme=halloween")
        await act(async () => {
            window.dispatchEvent(new PopStateEvent("popstate"))
            await vi.dynamicImportSettled()
        })
        await act(() => vi.dynamicImportSettled())
        const banners = () =>
            Array.from(container.querySelectorAll<HTMLElement>(".holiday-banner"), (el) => el.dataset.holiday)
        expect(banners()).toEqual(["halloween"])
        const previous = container.querySelector<HTMLButtonElement>(
            '.holiday-controls button[aria-label="Previous background"]'
        )!
        await act(async () => previous.click())
        expect(window.location.search).toBe("?theme=pink")
        expect(banners()).toEqual(["pink"])
        const donation = container.querySelector<HTMLAnchorElement>(".holiday-banner a")
        expect(donation?.href).toBe("https://www.bcrf.org/")
        expect(donation?.target).toBe("_blank")
        expect(donation?.relList.contains("noopener")).toBe(true)
        expect(donation?.querySelector("svg")).not.toBeNull()
        expect(donation?.textContent).toContain("Consider donating to breast cancer research this month.")
        await act(async () => button("Background only").click())
        expect(container.querySelector(".profile-hero")?.getAttribute("data-isolated")).toBe("true")
    })
})
