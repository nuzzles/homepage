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
    const cloudfrontConfig = readFileSync(resolve("terraform/cloudfront.tf"), "utf8")

    it.each(["/blog/about", "/blog/about/", "/blog/about/index.html", "/blog/about.html"])(
        "redirects Spencer's old About URL %s",
        (uri) => {
            expect(runFunction(blogRouter, uri)).toMatchObject({
                statusCode: 308,
                headers: { location: { value: "/about" } },
            })
        }
    )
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

    it("serves the shared translated error document with a real 404 on every site", () => {
        const responses = [...cloudfrontConfig.matchAll(/custom_error_response\s*\{([^}]+)\}/g)]
        expect(responses).toHaveLength(4)
        for (const [, response] of responses) {
            expect(response).toMatch(/response_code\s*=\s*404/)
            expect(response).toMatch(/response_page_path\s*=\s*"\/404.html"/)
        }
    })
})
