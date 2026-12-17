// Exercise the actual behavior order, function associations and JavaScript in the mocked Terraform plan.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import { BUILD_SITES, getSitePages, getStaticSiteMetadata } from "../src/siteMetadata.ts"
import { getLanguageAlternates } from "../src/i18n/languages.ts"
import { getProfile } from "../src/profiles.ts"

const { resource_changes: changes } = JSON.parse(readFileSync(process.argv[2], "utf8"))
const planned = (type) => changes.filter((change) => change.type === type).map((change) => change.change.after)
const functions = new Map(planned("aws_cloudfront_function").map(({ arn, code }) => [arn, code]))
const distributions = planned("aws_cloudfront_distribution")

function route(distribution, uri) {
    if (uri === "/") return { uri: "/" + distribution.default_root_object }
    const behavior =
        distribution.ordered_cache_behavior.find(({ path_pattern }) => {
            const pattern = path_pattern.split("*").map(RegExp.escape).join(".*")
            return new RegExp("^" + pattern + "$").test(uri)
        }) ?? distribution.default_cache_behavior[0]
    const association = behavior.function_association.find(({ event_type }) => event_type === "viewer-request")
    if (!association) return { uri }
    const code = functions.get(association.function_arn)
    assert.ok(code, `Missing planned viewer-request function for ${uri}`)
    return runInNewContext(code + "\nhandler(event)", { event: { request: { uri } } })
}

const allPaths = new Set(BUILD_SITES.flatMap((site) => getSitePages(site).map(({ route }) => route)))
const preview = getProfile("spencer").holidayPreview.path
allPaths.add(preview)
const letters = new Set(getProfile("spencer").companyLetters)
for (const path of letters) allPaths.add(path)
for (const site of BUILD_SITES) {
    const { baseUrl } = getStaticSiteMetadata(site)
    const distribution = distributions.find(({ aliases }) => aliases.includes(new URL(baseUrl).hostname))
    assert.ok(distribution, `No distribution for ${baseUrl}`)
    const pages = new Set(getSitePages(site).map(({ route }) => route))
    if (site === "spencer") pages.add(preview)
    // Every profile also has a résumé route, including the unavailable page on Sara's site.
    if (site !== "selector") pages.add("/resume")
    for (const path of [...allPaths, "/resume", "/projects/unknown-project", "/projects/example.webp", "/missing"]) {
        for (const { href } of getLanguageAlternates(baseUrl, path)) {
            const pathname = new URL(href).pathname
            for (const uri of new Set([pathname.replace(/\/$/, "") || "/", pathname.replace(/\/?$/, "/")])) {
                const expected =
                    site === "spencer" && letters.has(path) ? "/unlisted.html" : pages.has(path) ? "/index.html" : uri
                assert.equal(route(distribution, uri).uri, expected, baseUrl + uri)
            }
        }
    }
    for (const { href } of getLanguageAlternates(baseUrl, "/reading-list")) {
        const uri = new URL(href).pathname
        const result = route(distribution, uri)
        const reading = site !== "selector" && getProfile(site).readingList
        if (reading) {
            assert.equal(result.statusCode, 308, href)
            assert.equal(result.headers.location.value, uri.replace(/\/reading-list$/, reading.path), href)
        } else {
            assert.equal(result.uri, uri, href)
        }
    }
    console.log(`Checked CloudFront routes for ${baseUrl}`)
}
