import { expect, it } from "vitest"
import profiles from "../../profiles.json"
import { buildSearch, profileRecords } from "../../scripts/search"

it.each(["en", "fr", "fa"])("indexes public About accounts and the biography in %s", async (language) => {
    const records = await profileRecords(language, "")
    const about = records.find((record) => record.url === `/${language}/about`)
    for (const term of ["Calendly", "simbleau", "@nuzzles", "Blue Origin"]) {
        expect(about?.content).toContain(term)
    }
})

it.each(["en", "fr", "fa"])("excludes company letters from %s search results", async (language) => {
    const records = await profileRecords(language, "")
    for (const path of profiles.spencer.companyLetters) {
        expect(records.some(({ url }) => url.endsWith(path))).toBe(false)
    }
})

it("indexes project Markdown as readable text, including image descriptions", async () => {
    const records = await profileRecords("en", "")
    const project = records.find((record) => record.url === "/en/projects/bevy-vello")
    expect(project?.content).toContain("Lottie animations through velato.")
    expect(project?.content).toContain("The Ghostscript tiger rendered with bevy_vello.")
    expect(project?.content).not.toMatch(/\*\*|!The Ghostscript|::carousel|\{#/)
})

it("builds separate Pagefind indexes for localized pages and English blog posts", async () => {
    const files = await buildSearch([{ url: "/blog/example/", title: "Example", text: "An indexed post." }])
    function languages(index: string) {
        return JSON.parse(new TextDecoder().decode(files.get(`${index}/pagefind-entry.json`))).languages
    }
    expect(Object.keys(languages("site")).sort()).toEqual(["en", "fa", "fr"])
    expect(languages("blog")).toEqual({ en: expect.objectContaining({ page_count: 1 }) })
})
