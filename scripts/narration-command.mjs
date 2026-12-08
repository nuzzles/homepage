// Render the same article sources that the site uses, including unpublished drafts.
import { execFileSync } from "node:child_process"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { buildNarration, narrationVersion } from "./narration.ts"
import profiles from "../profiles.json" with { type: "json" }
import { setupHugo, hugoBinary } from "./setup-hugo.mjs"

const mode = process.argv[2]
if (mode !== "generate" && mode !== "check") throw new Error("Expected generate or check")
if (!process.env.HUGO_BINARY) await setupHugo()
const temp = await mkdtemp(join(tmpdir(), "homepage-narration-"))
try {
    const config = join(temp, "config.json")
    const homepageURL = `https://${profiles.spencer.hostnames.prod}`
    await writeFile(
        config,
        JSON.stringify({
            params: {
                narrationVersion,
                narrationSourcesOnly: true,
                mermaidScript: "/assets/mermaid/embed.js",
                fullName: profiles.spencer.fullName,
                blogURL: homepageURL + "/blog/",
                homepageURL,
                postStylesheets: {},
            },
        })
    )
    const output = join(temp, "public")
    execFileSync(
        process.env.HUGO_BINARY ?? hugoBinary,
        [
            "--source",
            "blog",
            "--config",
            [resolve("blog/hugo.json"), config].join(","),
            "--destination",
            output,
            "--buildDrafts",
            "--buildFuture",
            "--logLevel",
            "error",
        ],
        { stdio: "inherit" }
    )
    await buildNarration(output, mode)
} finally {
    await rm(temp, { recursive: true, force: true })
}
