import { expect, it } from "vitest"
import { locateWords } from "./readAlong"

it("highlights only spoken text when inline markup and silent references split a word", () => {
    const article = document.createElement("article")
    article.innerHTML = `<h1 class="post-title">Notes</h1><div data-reading-content>
        <p>A <em>the</em>sis<a class="footnote-ref">1</a>.</p><img alt="Diagram"><p>Diagram</p>
    </div>`
    const cues = locateWords(article, [
        ["Notes", 0, 300],
        ["A", 1300, 1400],
        ["thesis.", 1400, 1800],
        ["Diagram", 2000, 2500],
        ["Diagram", 2700, 3000],
    ])
    const textOf = (target: (typeof cues)[number]["target"]) => Array.isArray(target) && target.map(String).join("")
    expect(textOf(cues[0].target)).toBe("Notes")
    expect(textOf(cues[2].target)).toBe("thesis.")
    expect(cues[3].target).toBe(article.querySelector("img"))
    expect(textOf(cues[4].target)).toBe("Diagram")
})

it("follows spoken media alternatives and skips redundant captions", () => {
    const article = document.createElement("article")
    article.innerHTML = `<div data-reading-content><figure data-narration="Spoken demo."><button>Play</button><figcaption>Later</figcaption></figure><figure data-narration=""><figcaption>Later</figcaption></figure><p>Later</p></div>`
    const cues = locateWords(article, [
        ["Spoken", 0, 200],
        ["demo.", 200, 400],
        ["Later", 450, 600],
    ])
    expect(cues[0].target).toBe(article.querySelector("figure"))
    expect(cues[1].target).toBe(cues[0].target)
    const target = cues[2].target
    expect(Array.isArray(target) && target[0].startContainer.parentElement).toBe(article.querySelector("p"))
})
