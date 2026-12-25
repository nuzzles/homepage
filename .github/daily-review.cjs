const assert = require("node:assert/strict")
const fs = require("node:fs")
const { chromium } = require("playwright-core")

async function verify() {
    const production = "https://spencer.imbleau.com"
    const preview = "http://127.0.0.1:4173"
    const api = "https://api.imbleau.art/today.json"
    const cssPolicy = fs.readFileSync("terraform/cloudfront.tf", "utf8").match(/content_security_policy = "default-src 'self';.*?; (img-src [^;]+);/)[1]
    const deployed = await fetch(production + "/about")
    assert.ok(deployed.ok)
    const policy = deployed.headers.get("content-security-policy").replace(/img-src [^;]+/, cssPolicy)
    assert.ok(policy.includes("https://imbleau.art/today.jpg"))
    const browser = await chromium.launch({ channel: "chrome" })
    fs.mkdirSync("screenshots", { recursive: true })
    try {
        for (const [state, origin] of [["before", production], ["after", preview]]) {
            for (const [width, height, lang] of [[320,480,"en"],[390,844,"en"],[768,1024,"en"],[1440,900,"en"],[390,844,"fr"],[390,844,"fa"]]) {
                const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" })
                if (state === "after") {
                    await page.route(preview + "/**", async route => {
                        if (route.request().resourceType() !== "document") return route.continue()
                        const response = await route.fetch()
                        await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": policy } })
                    })
                }
                page.on("requestfailed", req => console.log("Request failed:", req.url(), req.failure().errorText))
                const feed = page.waitForResponse(res => res.url() === api && res.request().method() === "GET")
                await page.goto(origin + "/" + lang + "/about")
                const response = await feed
                assert.equal(response.status(), 200)
                const art = await response.json()
                const expected = new URL(art.image)
                assert.equal(expected.origin + expected.pathname, "https://imbleau.art/today.jpg")
                expected.searchParams.set("size", "720")
                const credit = page.locator("#credit")
                const paragraph = credit.locator('p:has(a[href="https://imbleau.art/today"])')
                await paragraph.waitFor()
                await page.evaluate(() => document.fonts.ready)
                await paragraph.evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }))
                if (state === "after") {
                    const img = credit.locator("figure img")
                    await img.scrollIntoViewIfNeeded()
                    const result = await img.evaluate(async el => {
                        await el.decode()
                        return {src: el.currentSrc, width: el.naturalWidth, height: el.naturalHeight, alt: el.alt}
                    })
                    assert.equal(result.src, expected.href)
                    assert.ok(result.width > 0 && result.height > 0)
                    assert.equal(await credit.locator("figcaption").textContent(), art.title)
                    assert.equal(result.alt, art.alt_text || "")
                    console.log(JSON.stringify({state, width, height, lang, date:art.date, title:art.title, ...result}))
                } else {
                    assert.equal(await credit.locator("figure").count(), 0)
                    console.log(JSON.stringify({state, width, lang, date:art.date, title:art.title, image:art.image}))
                }
                assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
                const top = width < 768 ? paragraph : credit
                await top.evaluate(el => {const y = el.getBoundingClientRect().top + scrollY - 16; window.scrollTo({ top: y, behavior: "instant" })})
                await page.screenshot({ path: `screenshots/${state}-${lang}-${width}.png` })
                await page.close()
            }
        }
    } finally {
        await browser.close()
    }
}
verify().catch(error => { console.error(error); process.exitCode = 1 })
