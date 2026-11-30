import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { runInNewContext } from "node:vm"
import { describe, expect, it } from "vitest"

type CloudFrontRequest = {
    uri: string
}

type CloudFrontResponse = {
    statusCode: number
    headers: {
        location: { value: string }
    }
}

const loadFunction = (name: string) => readFileSync(resolve("terraform/functions", name), "utf8")

const runFunction = (source: string, uri: string) =>
    runInNewContext(`${source}\nhandler(event)`, {
        event: { request: { uri } },
    }) as CloudFrontRequest | CloudFrontResponse

describe("CloudFront request routing", () => {
    const blogRouter = loadFunction("blog-router.js")
        .replace("${blog_base_path}", JSON.stringify("/blog"))
        .replace("${about_redirect}", JSON.stringify("/about"))
    const spaRouter = loadFunction("spa-router.js")
    const cloudfrontConfig = readFileSync(resolve("terraform/cloudfront.tf"), "utf8")
    const spaPatterns = Array.from(
        cloudfrontConfig.match(/spa_route_patterns\s*=\s*\[([^\]]+)\]/)![1].matchAll(/"([^"]+)"/g),
        (match) => match[1]
    )
    const hasSpaBehavior = (uri: string) => spaPatterns.some((pattern) => uri.startsWith(pattern.replace(/\*$/, "")))

    it.each(["/blog/about", "/blog/about/", "/blog/about/index.html", "/blog/about.html"])(
        "redirects Spencer's old About URL %s",
        (uri) => {
            expect(runFunction(blogRouter, uri)).toMatchObject({
                statusCode: 308,
                headers: { location: { value: "/about" } },
            })
        }
    )
    it("does not resolve blog routes on the other sites", () => {
        expect(runFunction(spaRouter, "/blog/")).toMatchObject({ uri: "/blog/" })
    })

    it("redirects the blog root to its canonical trailing-slash URL", () => {
        expect(runFunction(blogRouter, "/blog")).toMatchObject({
            statusCode: 308,
            headers: { location: { value: "/blog/" } },
        })
    })

    it.each(["/blog/", "/blog/archive/", "/blog/stats/"])("resolves the static blog directory URL %s", (uri) => {
        expect(runFunction(blogRouter, uri)).toMatchObject({ uri: `${uri}index.html` })
    })

    it("leaves blog files and unrelated URLs unchanged", () => {
        expect(runFunction(blogRouter, "/blog/feed.xml")).toMatchObject({ uri: "/blog/feed.xml" })
        expect(runFunction(blogRouter, "/images/me.webp")).toMatchObject({ uri: "/images/me.webp" })
    })

    it.each([
        "/resume",
        ...["", "/en", "/fr", "/fa"].flatMap((prefix) =>
            ["", "/bevy-vello", "/blue-origin-broadcast"].flatMap((project) => [
                `${prefix}/projects${project}`,
                `${prefix}/projects${project}/`,
            ])
        ),
        ...["", "/en", "/fr", "/fa"].flatMap((prefix) => [`${prefix}/books`, `${prefix}/books/`]),
        ...["", "/en", "/fr", "/fa"].flatMap((prefix) => [`${prefix}/about`, `${prefix}/about/`]),
        "/en",
        "/fr/resume/",
        "/fa/",
        "/how-i-work",
        "/how-i-work/",
        ...["en", "fr", "fa"].flatMap((lang) => [`/${lang}/how-i-work`, `/${lang}/how-i-work/`]),
    ])("resolves the SPA route %s", (uri) => {
        // Test the CloudFront dispatch as well as the function in isolation.
        expect(hasSpaBehavior(uri)).toBe(true)
        expect(runFunction(spaRouter, uri)).toMatchObject({ uri: "/index.html" })
    })

    it.each(["", "/en", "/fr", "/fa"])("redirects the old %s reading route to books", (prefix) => {
        for (const suffix of ["", "/"]) {
            expect(hasSpaBehavior(`${prefix}/reading-list${suffix}`)).toBe(true)
            expect(runFunction(spaRouter, `${prefix}/reading-list${suffix}`)).toMatchObject({
                statusCode: 308,
                headers: { location: { value: `${prefix}/books` } },
            })
        }
    })

    it("leaves unknown routes unchanged so CloudFront can return a real 404", () => {
        expect(runFunction(spaRouter, "/missing")).toMatchObject({ uri: "/missing" })
        expect(runFunction(spaRouter, "/how-i-work/missing")).toMatchObject({ uri: "/how-i-work/missing" })
    })

    it("serves the shared translated error document with a real 404 on every site", () => {
        const responses = [...cloudfrontConfig.matchAll(/custom_error_response\s*\{([^}]+)\}/g)]
        expect(responses).toHaveLength(4)
        for (const [, response] of responses) {
            expect(response).toMatch(/response_code\s*=\s*404/)
            expect(response).toMatch(/response_page_path\s*=\s*"\/404.html"/)
        }
    })
})
