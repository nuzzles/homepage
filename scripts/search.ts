import { readFile } from "node:fs/promises"
import { createIndex, type CustomRecord } from "pagefind"
import profiles from "../profiles.json" with { type: "json" }
import languages from "../src/i18n/languages.json" with { type: "json" }
import { readingList } from "../src/content/reading-list.ts"

interface SearchPage {
    url: string
    title: string
    text: string
}

async function profileRecords(language: string, base: string) {
    const profile = profiles.spencer
    const locale = JSON.parse(await readFile(`src/i18n/locales/${language}.json`, "utf8"))
    const translate = (key: string): string => key.split(".").reduce((value, part) => value[part], locale)
    const markdown = async (section: string) =>
        (await readFile(`src/content/${section}/${language}.md`, "utf8"))
            .replace(/^::.*$/gm, "")
            .replace(/\{#[^}]+\}/g, "")
            .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
            .replace(/^#+\s*/gm, "")
    const pages: SearchPage[] = []
    function add(url: string, title: string, text: string) {
        pages.push({ url: `/${language}${base}${url}`, title, text })
    }
    add("", profile.fullName, translate("home.biographies.spencer.introduction").replace(/<[^>]+>/g, ""))
    add(
        "/resume",
        translate("home.resume"),
        translate("resumePage.description").replace("{{profile}}", profile.fullName)
    )
    for (const [section, page] of [
        ["about", profile.about],
        ["how-i-work", profile.howIWork],
    ] as const) {
        add(page.path, translate(page.titleKey), `${translate(page.descriptionKey)} ${await markdown(section)}`)
    }
    add(
        profile.readingList.path,
        translate(profile.readingList.titleKey),
        readingList.flatMap(({ books }) => books.map(({ title, author }) => `${title} — ${author}`)).join(". ")
    )
    const projects = []
    for (const project of profile.projects) {
        const name = project.nameKey ? translate(project.nameKey) : project.name
        const description = translate(project.descriptionKey)
        projects.push(`${name}. ${description}`)
        if (project.feature) {
            const section = `projects/${project.feature.slug}`
            add(
                `${profile.projectsPage.path}/${project.feature.slug}`,
                name,
                `${description} ${await markdown(section)}`
            )
        }
    }
    add(profile.projectsPage.path, translate(profile.projectsPage.titleKey), projects.join(". "))
    return pages.map((page) => record(page, language))
}

function record(page: SearchPage, language: string): CustomRecord {
    return { url: page.url, language, content: `${page.title}. ${page.text}`, meta: { title: page.title, language } }
}

function check(errors: string[]) {
    if (errors.length) throw new Error(errors.join("\n"))
}

export async function buildSearch(blog: SearchPage[], base = "") {
    const files = new Map<string, Uint8Array>()
    async function build(name: string, records: CustomRecord[]) {
        const { index, errors } = await createIndex()
        check(errors)
        if (!index) throw new Error("Pagefind did not create an index")
        try {
            for (const item of records) check((await index.addCustomRecord(item)).errors)
            const output = await index.getFiles()
            check(output.errors)
            for (const file of output.files) files.set(`${name}/${file.path}`, file.content)
        } finally {
            await index.deleteIndex()
        }
    }
    const localized = await Promise.all(Object.keys(languages).map((language) => profileRecords(language, base)))
    await build("site", localized.flat())
    await build(
        "blog",
        blog.map((page) => record(page, "en"))
    )
    return files
}
