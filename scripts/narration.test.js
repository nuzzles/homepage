import { createHash, randomUUID } from "node:crypto"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { expect, it, vi } from "vitest"
import { buildNarration } from "./narration.ts"

it("reports the affected post and recovery steps when a cached MP3 has been replaced", async () => {
    const output = await mkdtemp(join(tmpdir(), "homepage-narration-test-"))
    const input = JSON.stringify({ title: randomUUID(), html: "<p>Current revision</p>" })
    const key = createHash("sha256").update(input).digest("hex")
    const cache = join("node_modules/.cache/narration/recordings", key)
    const dir = join(output, "narration")
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    vi.stubEnv("GITHUB_ACTIONS", "true")
    try {
        await mkdir(cache, { recursive: true })
        await mkdir(dir)
        await writeFile(join(dir, "posts.json"), JSON.stringify([{ post: "/blog/example/", key }]))
        await writeFile(join(dir, key + ".json"), input)
        await writeFile(join(cache, "audio.mp3"), "stale audio")
        const checksum = createHash("sha256").update("current audio").digest("hex")
        await writeFile(join(cache, "receipt.json"), JSON.stringify({ key, checksum }))
        await expect(buildNarration(output)).rejects.toThrow(/MP3 does not match/)
        const annotation = log.mock.calls[0][0]
        for (const expected of ["::error", "/blog/example/", "HOMEPAGE_SITE=spencer pnpm build", key, "Caches"]) {
            expect(annotation).toContain(expected)
        }
        await rm(join(dir, key + ".json"))
        await expect(buildNarration(output)).rejects.toThrow(/\/blog\/example\/.*ENOENT/)
    } finally {
        log.mockRestore()
        vi.unstubAllEnvs()
        await rm(output, { recursive: true, force: true })
        await rm(cache, { recursive: true, force: true })
    }
})
