import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest"
import App from "@/App"
import i18n from "@/i18n/i18n"
import { aboutContent } from "@/content/about"
import en from "@/i18n/locales/en.json"
import fr from "@/i18n/locales/fr.json"
import fa from "@/i18n/locales/fa.json"
import { savePreferredLanguage } from "@/i18n/languagePreference"
import { getProfile } from "@/profiles"
const translations = { en, fr, fa }
let root: Root
let container: HTMLDivElement
beforeEach(async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }))
    localStorage.clear()
    document.cookie = "preferredLanguage=; Path=/; Max-Age=0"
    await i18n.changeLanguage("en")
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
})
afterEach(async () => {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    delete document.documentElement.dataset.site
    localStorage.clear()
    document.cookie = "preferredLanguage=; Path=/; Max-Age=0"
    window.history.replaceState({}, "", "/")
})
const render = async (site: string, path: string) => {
    document.documentElement.dataset.site = site
    window.history.replaceState({}, "", path)
    await act(async () => root.render(<App />))
    await act(() => vi.dynamicImportSettled())
}
const languages = ["en", "fr", "fa"] as const

describe("About and portfolio routes", () => {
    it.each(languages)("opens carousel images in a translated viewer and restores focus in %s", async (lang) => {
        vi.stubGlobal(
            "matchMedia",
            vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })
        )
        await render("local", `/${lang}/spencer/projects/bevy-vello`)
        const right = container.querySelector<HTMLButtonElement>('#future [data-position="right"] button')!
        expect(right.hasAttribute("aria-haspopup")).toBe(false)
        await act(async () => right.click())
        expect(document.querySelector('[role="dialog"]')).toBeNull()
        expect(container.querySelector('#future [data-position="center"] img')?.getAttribute("src")).toBe(
            "/projects/bevy-vello-animation-2.webp"
        )
        await act(async () =>
            container.querySelector<HTMLButtonElement>('#future [data-position="left"] button')!.click()
        )
        expect(document.querySelector('[role="dialog"]')).toBeNull()
        const trigger = container.querySelector<HTMLButtonElement>('#future [data-position="center"] button')!
        expect(trigger.getAttribute("aria-haspopup")).toBe("dialog")
        trigger.focus()
        await act(async () => trigger.click())
        const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
        expect(dialog).not.toBeNull()
        expect(dialog.getAttribute("dir")).toBe(lang === "fa" ? "rtl" : "ltr")
        expect(dialog.querySelector("img")?.getAttribute("src")).toBe("/projects/bevy-vello-animation-1.webp")
        await act(async () => dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })))
        expect(dialog.querySelector("img")?.getAttribute("src")).toBe("/projects/bevy-vello-animation-2.webp")
        const close = dialog.querySelector<HTMLButtonElement>(
            `button[aria-label="${translations[lang].projectsPage.closeImage}"]`
        )!
        await act(async () => close.click())
        expect(document.querySelector('[role="dialog"]')).toBeNull()
        await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
    })

    it("ignores swipe momentum, accepts new swipes, and preserves vertical scrolling and pinch zoom", async () => {
        vi.stubGlobal(
            "matchMedia",
            vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })
        )
        await render("local", "/en/spencer/projects/blue-origin-broadcast")
        const carousel = container.querySelector("#graphics .image-carousel")!
        const activeImage = () =>
            carousel.querySelector<HTMLImageElement>('[data-position="center"] img')!.getAttribute("src")
        const wheel = async (options: WheelEventInit) => {
            const event = new WheelEvent("wheel", { bubbles: true, cancelable: true, ...options })
            await act(async () => {
                carousel.dispatchEvent(event)
            })
            return event
        }
        vi.useFakeTimers()
        try {
            expect((await wheel({ deltaY: 100 })).defaultPrevented).toBe(false)
            expect((await wheel({ deltaX: 100, ctrlKey: true })).defaultPrevented).toBe(false)
            expect(activeImage()).toBe("/projects/blue-origin-telemetry-1.webp")
            expect((await wheel({ deltaX: 20, deltaY: 2 })).defaultPrevented).toBe(true)
            expect(activeImage()).toBe("/projects/blue-origin-telemetry-1.webp")
            await wheel({ deltaX: 20 })
            expect(activeImage()).toBe("/projects/blue-origin-telemetry-2.webp")
            await wheel({ deltaX: 200 })
            expect(activeImage()).toBe("/projects/blue-origin-telemetry-2.webp")
            for (const deltaX of [160, 120, 90, 60, 40, 25, 16, 11, 8, 5, 3, 1]) {
                await act(async () => {
                    vi.advanceTimersByTime(50)
                })
                await wheel({ deltaX })
                expect(activeImage()).toBe("/projects/blue-origin-telemetry-2.webp")
            }
            // A fresh swipe interrupts the momentum without requiring an idle gap.
            await wheel({ deltaX: 18 })
            await wheel({ deltaX: 22 })
            expect(activeImage()).toBe("/projects/blue-origin-telemetry-3.webp")
            for (const deltaX of [20, 12, 8, 4, 2]) {
                await act(async () => vi.advanceTimersByTime(50))
                await wheel({ deltaX })
            }
            // Reversing direction also starts a new swipe before the tail ends.
            await wheel({ deltaX: -50 })
            expect(activeImage()).toBe("/projects/blue-origin-telemetry-2.webp")
            await act(async () => {
                vi.advanceTimersByTime(300)
            })
            await wheel({ deltaX: -3, deltaMode: 1 })
            expect(activeImage()).toBe("/projects/blue-origin-telemetry-1.webp")
            await act(async () => vi.advanceTimersByTime(300))
            await wheel({ deltaY: 50, shiftKey: true })
            expect(activeImage()).toBe("/projects/blue-origin-telemetry-2.webp")
            await act(async () => {
                vi.advanceTimersByTime(200)
            })
        } finally {
            vi.useRealTimers()
        }
    })

    it.each(languages)("shows the Blue Origin carousel and preserves the video timestamp in %s", async (lang) => {
        const media = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }
        const matchMedia = vi.fn().mockReturnValue(media)
        vi.stubGlobal("matchMedia", matchMedia)
        await render("local", `/${lang}/spencer/projects/blue-origin-broadcast`)
        const article = container.querySelector(".about-prose")!
        const carousel = article.querySelector(".image-carousel")!
        expect(carousel.querySelectorAll("img")).toHaveLength(3)
        const activeImage = () => carousel.querySelector<HTMLImageElement>('[data-position="center"] img')!
        expect(activeImage().getAttribute("src")).toBe("/projects/blue-origin-telemetry-1.webp")
        expect(article.textContent).toContain("WebSocket")
        expect(article.textContent).not.toContain("::carousel")
        expect(article.textContent).not.toContain("::video")
        const arrows = carousel.querySelectorAll<HTMLButtonElement>(".image-carousel-arrow")
        await act(async () => arrows[0].click())
        expect(activeImage().getAttribute("src")).toBe("/projects/blue-origin-telemetry-3.webp")
        await act(async () => arrows[1].click())
        expect(activeImage().getAttribute("src")).toBe("/projects/blue-origin-telemetry-1.webp")
        const dots = carousel.querySelectorAll<HTMLButtonElement>(".image-carousel-page")
        await act(async () => dots[1].click())
        expect(activeImage().getAttribute("src")).toBe("/projects/blue-origin-telemetry-2.webp")
        expect(dots[1].getAttribute("aria-current")).toBe("true")
        expect(carousel.querySelector('[data-position="center"] button')?.getAttribute("aria-label")).toContain(
            translations[lang].projects.blueOrigin.telemetry2Alt
        )
        media.matches = true
        await act(async () => arrows[1].click())
        expect(activeImage().getAttribute("src")).toBe("/projects/blue-origin-telemetry-3.webp")
        await act(async () => article.querySelector<HTMLButtonElement>("#broadcast .video-preview")!.click())
        const ns35 = article.querySelector("#broadcast iframe")!
        expect(ns35.getAttribute("src")).toBe(
            "https://www.youtube-nocookie.com/embed/uTsgDDolXOA?autoplay=1&start=1291"
        )
        expect(ns35.getAttribute("title")).toBe(translations[lang].projects.blueOrigin.ns35VideoTitle)
        expect(article.querySelector('a[href="https://www.youtube.com/watch?v=uTsgDDolXOA&t=1291s"]')).not.toBeNull()
        await act(async () => article.querySelector<HTMLButtonElement>("#graphics .video-preview")!.click())
        const video = article.querySelector("#graphics iframe")!
        expect(video.getAttribute("src")).toBe(
            "https://www.youtube-nocookie.com/embed/KXysNxbGdCg?autoplay=1&start=7228"
        )
        expect(video.getAttribute("title")).toBe(translations[lang].projects.blueOrigin.videoTitle)
        expect(article.querySelector('a[href="https://www.youtube.com/watch?v=KXysNxbGdCg&t=7228s"]')).not.toBeNull()
        const teamCarousel = article.querySelector("#credits .image-carousel")!
        expect(teamCarousel.getAttribute("aria-label")).toBe(translations[lang].projects.blueOrigin.teamGalleryLabel)
        expect(teamCarousel.querySelectorAll("img")).toHaveLength(2)
        const teamImage = () => teamCarousel.querySelector<HTMLImageElement>('[data-position="center"] img')!
        const teamNext = teamCarousel.querySelectorAll<HTMLButtonElement>(".image-carousel-arrow")[1]
        expect(teamCarousel.querySelector('[data-position="right"] img')?.getAttribute("src")).toBe(
            "/projects/blue-origin-team-blue-moon.webp"
        )
        await act(async () => teamNext.click())
        expect(teamImage().getAttribute("src")).toBe("/projects/blue-origin-team-blue-moon.webp")
        expect(teamCarousel.querySelector('[data-position="left"] img')?.getAttribute("src")).toBe(
            "/projects/blue-origin-team.webp"
        )
        await act(async () => teamNext.click())
        expect(teamImage().getAttribute("src")).toBe("/projects/blue-origin-team.webp")
        expect(activeImage().getAttribute("src")).toBe("/projects/blue-origin-telemetry-3.webp")
    })

    it.each(languages)("credits the bevy_vello collaborators and embeds the meetup talk in %s", async (lang) => {
        await render("local", `/${lang}/spencer/projects/bevy-vello`)
        const article = container.querySelector(".about-prose")!
        expect(article.querySelector('a[href="https://github.com/sebasjham"]')?.textContent).toContain(
            "Sebastian Hamel"
        )
        expect(article.textContent).toContain("Adobe Flash")
        expect(article.textContent).not.toContain("::video")
        await act(async () => article.querySelector<HTMLButtonElement>("#community .video-preview")!.click())
        const video = article.querySelector("#community iframe")!
        expect(video.getAttribute("src")).toBe("https://www.youtube-nocookie.com/embed/VQGQhotekvY?autoplay=1")
        expect(video.getAttribute("title")).toBe(translations[lang].projects.bevyVello.talkTitle)
        expect(article.querySelector('a[href="https://www.youtube.com/watch?v=VQGQhotekvY"]')).not.toBeNull()
    })

    it.each(languages)(
        "shows a translated press-release link beneath the dedicated project title in %s",
        async (lang) => {
            await render("local", `/${lang}/spencer/projects/blue-origin-broadcast`)
            const header = container.querySelector(".project-story-header")!
            const link = header.querySelector<HTMLAnchorElement>(".project-link")!
            expect(container.querySelector(".featured-project-label")).toBeNull()
            expect(header.querySelector("h1")?.nextElementSibling?.className).toBe("post-description")
            expect(header.querySelector(".post-description")?.nextElementSibling?.className).toBe("project-links")
            expect(link.textContent).toContain(translations[lang].projectsPage.links.pressRelease)
            expect(link.getAttribute("href")).toBe("https://www.blueorigin.com/missions/ng-1")
            expect(link.getAttribute("target")).toBe("_blank")
            expect(link.getAttribute("rel")).toContain("noopener")
        }
    )

    it.each(languages)("shows the dated medium painting in the %s credits", async (lang) => {
        const image = "https://imbleau.art/today.jpg?year=2026&month=12&day=21"
        const art = { title: "Pink Blessing Marsh", alt_text: "A creek through golden grass", image }
        const request = vi.fn(async () => Response.json(art))
        vi.stubGlobal("fetch", request)
        await render("spencer", `/${lang}/about`)
        expect(request).toHaveBeenCalledWith("https://api.imbleau.art/today.json", expect.anything())
        const credits = container.querySelector("#credit")!
        expect(credits.querySelector('a[href="https://imbleau.art/about"]')?.textContent).toBe(
            lang === "fa" ? "رزلین" : "RoseLynn"
        )
        expect(credits.querySelector("figcaption")?.textContent).toBe(art.title)
        const painting = credits.querySelector("img")!
        expect(painting.src).toBe(image + "&size=720")
        expect(painting.alt).toBe(art.alt_text)
        expect(credits.querySelector('[role="status"]')).toBeNull()

        await act(async () => {
            painting.dispatchEvent(new Event("error"))
        })
        expect(credits.querySelector("figure")).toBeNull()
        expect(credits.querySelector('[role="status"]')?.textContent).toBe(
            translations[lang].aboutPage.credit.paintingUnavailable
        )
        expect(credits.querySelector('a[href="https://imbleau.art/today"]')).not.toBeNull()
    })

    it("still renders a dated JPEG served directly by the gallery API", async () => {
        const image = "https://api.imbleau.art/today.jpg?year=2026&month=12&day=21"
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => Response.json({ title: "Pink Blessing Marsh", image }))
        )
        await render("spencer", "/about")
        expect(container.querySelector("#credit figure img")?.getAttribute("src")).toBe(image + "&size=720")
    })

    it("shows the error beside the gallery links when the feed is unavailable", async () => {
        await render("spencer", "/about")
        const credit = container.querySelector('#credit a[href="https://imbleau.art/about"]')!.closest("p")!
        expect(credit.textContent).toBe(
            "Thank you to my mom, RoseLynn, for continuing to paint. Here's her painting of the day."
        )
        expect(credit.querySelector('a[href="https://imbleau.art/today"]')).not.toBeNull()
        expect(container.querySelector("#credit figure")).toBeNull()
        expect(container.querySelector('#credit [role="status"]')?.textContent).toBe(
            en.aboutPage.credit.paintingUnavailable
        )
    })

    it("waits for the feed before showing an error for unusable painting details", async () => {
        let finishRequest!: (response: Response) => void
        const response = new Promise<Response>((resolve) => {
            finishRequest = resolve
        })
        vi.stubGlobal("fetch", () => response)
        await render("spencer", "/about")
        expect(container.querySelector('#credit [role="status"]')).toBeNull()
        await act(async () =>
            finishRequest(Response.json({ title: "Today's work", image: "https://example.com/today.jpg" }))
        )
        expect(container.querySelector('#credit [role="status"]')?.textContent).toBe(
            en.aboutPage.credit.paintingUnavailable
        )
        expect(container.querySelector("#credit img")).toBeNull()
    })

    it("collapses and expands the contents with an accessible toggle", async () => {
        await render("local", "/en/spencer/about")
        const toggle = container.querySelector<HTMLButtonElement>('button[aria-controls="about-contents-links"]')!
        const links = container.querySelector<HTMLElement>("#about-contents-links")!
        expect(container.querySelector(".table-of-contents .contents-heading p")?.textContent).toBe("Contents")
        expect(toggle.getAttribute("aria-expanded")).toBe("true")
        await act(async () => toggle.click())
        expect(links.hidden).toBe(true)
        expect(toggle.getAttribute("aria-label")).toBe("Expand contents")
        await act(async () => toggle.click())
        expect(links.hidden).toBe(false)
        expect(toggle.getAttribute("aria-expanded")).toBe("true")
    })

    it("highlights the section reached by scrolling in either direction", async () => {
        const frames: FrameRequestCallback[] = []
        vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
            frames.push(callback)
            return frames.length
        })
        const ids = ["projects", "contact", "identity", "disclaimer", "credit"]
        let offset = 0
        vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
            return { top: ids.indexOf(this.id) * 400 - offset } as DOMRect
        })
        const frame = async () => act(async () => frames.splice(0).forEach((callback) => callback(0)))
        await render("local", "/en/spencer/about")
        await frame()
        const active = () => container.querySelector('.about-contents [aria-current="location"]')?.getAttribute("href")
        expect(active()).toBe("#projects")
        offset = 450
        window.dispatchEvent(new Event("scroll"))
        await frame()
        expect(active()).toBe("#contact")
        offset = 0
        window.dispatchEvent(new Event("scroll"))
        await frame()
        expect(active()).toBe("#projects")
    })

    it.each(["/en/spencer#projects", "/fr/spencer/about#contact"])(
        "scrolls to the requested section when loading %s",
        async (path) => {
            const original = HTMLElement.prototype.scrollIntoView
            const scrolled: string[] = []
            HTMLElement.prototype.scrollIntoView = vi.fn(function (this: HTMLElement) {
                scrolled.push(this.id)
            })
            try {
                await render("local", path)
                expect(scrolled).toContain(path.split("#")[1])
            } finally {
                HTMLElement.prototype.scrollIntoView = original
            }
        }
    )
    it.each(
        languages.flatMap((lang) =>
            ["spencer", "local"].flatMap((site) =>
                ["", "/"].map((slash) => ({
                    lang,
                    site,
                    path: `/${lang}${site === "local" ? "/spencer" : ""}/about${slash}`,
                }))
            )
        )
    )("renders $path on $site", async ({ lang, site, path }) => {
        await render(site, path)
        const copy = translations[lang]
        expect(container.querySelector("h1")?.textContent).toBe(copy.aboutPage.title)
        const portrait = container.querySelector(".markdown-introduction p:has(a[href$='how-i-work']) + figure")
        expect(portrait?.querySelector("img")?.getAttribute("src")).toBe("/images/me.webp")
        expect(portrait?.querySelector("figcaption")?.textContent).toBe("Spencer Imbleau")
        const projectsSection = container.querySelector("#projects")!
        const projectsLink = projectsSection.querySelector("p a")!
        expect(projectsLink.getAttribute("href")).toBe(`/${lang}/spencer/projects`)
        expect(projectsLink.hasAttribute("target")).toBe(false)
        expect(projectsSection.querySelectorAll("p")).toHaveLength(1)
        expect(projectsSection.querySelector("ul")).toBeNull()
        const intro = container.querySelector(".markdown-introduction")!
        expect(intro.querySelectorAll("p:first-child .affiliation-icon")).toHaveLength(7)
        expect(intro.querySelector("p:nth-child(2)")?.textContent).toContain("Visual Basic 2005")
        expect(intro.querySelector("h2")).toBeNull()
        expect(container.querySelector('.about-contents a[href="#status"]')).toBeNull()
        expect(intro.querySelector(".blue-origin-icon")?.closest("a")?.href).toBe("https://www.blueorigin.com/")
        expect(intro.querySelector(".nominal-icon")?.closest("a")?.href).toBe("https://nominal.io/")
        expect(intro.querySelector("p:last-of-type a em")?.closest("a")?.getAttribute("href")).toBe(
            `/${lang}/spencer/how-i-work`
        )
        expect(
            [...container.querySelectorAll("article h2 .heading-title")].map((heading) => heading.textContent)
        ).toEqual(
            (["projects", "contact", "identity", "disclaimer", "credit"] as const).map(
                (key) => copy.aboutPage[key].title
            )
        )
        for (const { id, title } of aboutContent(lang).sections) {
            const heading = container.querySelector(`#${id} h2`)!
            const anchor = heading.querySelector(".heading-anchor")!
            expect(anchor.getAttribute("href")).toBe(`#${id}`)
            expect(anchor.getAttribute("aria-label")).toBe(copy.heading.permalink.replace("{{heading}}", title))
            expect(heading.querySelector(".marker-underline")?.textContent).toBe(title)
        }
        expect(container.querySelector('.identity-table a[href="https://www.github.com/nuzzles/"]')?.textContent).toBe(
            "@nuzzles"
        )
        expect(
            container.querySelector('.identity-table a[href="https://www.linkedin.com/in/simbleau/"]')?.textContent
        ).toBe("/in/simbleau")
        expect(
            container.querySelector('#disclaimer a[href="https://github.com/nuzzles/homepage"]')?.textContent
        ).toContain("GitHub")
        expect(container.querySelector('a[aria-current="page"]')?.textContent).toBe(copy.navigation.about)
        expect(container.querySelector(`a[href="/${lang}/spencer/resume"]`)).not.toBeNull()
        expect(
            container.querySelector('.identity-table a[href="https://calendly.com/simbleau/meet"]')?.textContent
        ).toBe("simbleau")
        for (const link of container.querySelectorAll(".identity-table a")) {
            expect(link.querySelector(".external-link-icon")).not.toBeNull()
        }
        expect(container.querySelector(".identity-email-trigger svg")).toBeNull()
        expect(container.querySelector("#contact .action-strip")).toBeNull()
        expect(container.querySelector(".identity-email-trigger")?.textContent).toBe(
            copy.aboutPage.identity.revealEmail
        )
        expect(container.querySelector("button[aria-expanded]")).not.toBeNull()
        expect(
            container.querySelector('#disclaimer a[href="https://creativecommons.org/licenses/by/4.0/"]')
        ).not.toBeNull()
        expect(
            container.querySelector('#disclaimer a[href="https://www.apache.org/licenses/LICENSE-2.0"]')
        ).not.toBeNull()
        expect(
            container.querySelector('#disclaimer a[href="https://github.com/nuzzles/homepage/issues"]')
        ).not.toBeNull()
        expect(container.querySelector('.footer-links a[href$="/how-i-work"]')).not.toBeNull()
        expect(document.documentElement.dir).toBe(lang === "fa" ? "rtl" : "ltr")
        expect(window.location.pathname).toBe(path)
    })
    it("opens the shared email dialog from Identity and restores focus when closed", async () => {
        await render("spencer", "/about")
        const trigger = container.querySelector<HTMLButtonElement>(".identity-email-trigger")!
        await act(async () => trigger.click())
        const dialog = document.querySelector('[role="dialog"]')!
        expect(dialog.querySelector('a[href^="mailto:"]')?.textContent).toContain(en.home.composeEmail)
        expect(dialog.querySelector(`[aria-label="${en.home.copyEmail}"]`)).not.toBeNull()
        await act(async () => dialog.querySelector<HTMLButtonElement>(`[aria-label="${en.home.closeEmail}"]`)!.click())
        expect(document.querySelector('[role="dialog"]')).toBeNull()
        await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
    })
    it.each(languages)("honors the saved %s preference on the bare About route", async (lang) => {
        savePreferredLanguage(lang)
        await render("spencer", "/about")
        expect(container.querySelector("h1")?.textContent).toBe(translations[lang].aboutPage.title)
        expect(window.location.pathname).toBe("/about")
    })
    it.each(["", "/en", "/fr", "/fa"])("keeps About off Sara and the joint site at %s", async (prefix) => {
        await render("sara", `${prefix}/about`)
        expect(container.querySelector(".about-page")).toBeNull()
        await render("local", `${prefix}/sara/about`)
        expect(container.querySelector(".about-page")).toBeNull()
        await render("selector", `${prefix}/about`)
        expect(container.querySelector(".about-page")).toBeNull()
    })
    it.each(languages)("links to About and all selected projects in %s", async (lang) => {
        await render("local", `/${lang}/spencer`)
        expect(container.querySelector(`a[href="/${lang}/spencer/about"]`)).not.toBeNull()
        const projectSection = container.querySelector("#projects")!
        for (const project of getProfile("spencer").projects!) {
            const link = projectSection.querySelector(`a[href="${project.href}"]`)
            const name = project.nameKey ? i18n.t(project.nameKey, { lng: lang }) : project.name
            expect(link?.getAttribute("aria-label")).toContain(name)
            expect(link?.closest(".project-card")?.querySelector("h3")?.textContent).toBe(name)
        }
        expect(projectSection.querySelectorAll(".project-card")).toHaveLength(getProfile("spencer").projects!.length)
        expect(container.querySelectorAll(".action-strip .social-strip a")).toHaveLength(2)
        expect(container.querySelector(".social-strip")?.textContent).toContain("GitHub")
        expect(container.querySelector(".social-strip")?.textContent).toContain("LinkedIn")
    })
})
