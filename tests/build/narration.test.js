import { createHash } from "node:crypto"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { expect, it, vi } from "vitest"
import { buildNarration } from "../../scripts/narration.ts"

it("checks recorded assets against the current post without running a synthesizer", async () => {
    const root = await mkdtemp(join(tmpdir(), "homepage-narration-test-"))
    const output = join(root, "narration")
    const bundle = join(root, "example")
    const sha = (value) => createHash("sha256").update(value).digest("hex")
    const input = JSON.stringify({ title: "Title", html: "<p>Current revision</p>" })
    const key = sha(input)
    const post = "/blog/example/"
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    vi.stubEnv("GITHUB_ACTIONS", "true")
    try {
        await mkdir(output)
        await mkdir(bundle)
        await writeFile(join(output, "posts.json"), JSON.stringify([{ post, key, id: "example" }]))
        await writeFile(join(output, key + ".json"), input)
        const files = {}
        for (const suffix of ["mp3", "words.json", "wave.json"]) {
            files[suffix] = sha(suffix)
            await writeFile(join(bundle, "audio." + suffix), suffix)
            await writeFile(join(output, key + "." + suffix), suffix)
        }
        const receipt = join(bundle, "receipt.json")
        await writeFile(receipt, JSON.stringify({ source: sha("previous revision"), files }))
        await expect(buildNarration(root, "check", root)).rejects.toThrow(/article or narrator changed/)
        for (const expected of ["::error", post, "pnpm narration:generate", "commit"]) {
            expect(log.mock.calls[0][0]).toContain(expected)
        }
        await writeFile(receipt, JSON.stringify({ source: key, files }))
        await expect(buildNarration(root, "check", root)).resolves.toBeUndefined()
        await expect(buildNarration(root, "generate", root)).resolves.toBeUndefined()
        for (const suffix of Object.keys(files)) {
            const asset = join(bundle, "audio." + suffix)
            await writeFile(asset, "corrupt")
            await expect(buildNarration(root, "check", root)).rejects.toThrow(/checksum/)
            await writeFile(asset, suffix)
        }
        await rm(join(output, key + ".mp3"))
        await expect(buildNarration(root, "build", root)).rejects.toThrow(/example.*ENOENT/)
    } finally {
        vi.unstubAllEnvs()
        log.mockRestore()
        await rm(root, { recursive: true, force: true })
    }
})
