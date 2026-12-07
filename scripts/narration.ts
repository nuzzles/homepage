import { spawn } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { copyFile, mkdir, mkdtemp, readdir, readFile, rename, rm } from "node:fs/promises"
import { join } from "node:path"
import sirv from "sirv"
import type { Plugin } from "vite"

const script = join(process.cwd(), "scripts/narrate.py")
const cache = join(process.cwd(), "node_modules/.cache/narration")
export const narrationVersion = createHash("sha256")
    .update(readFileSync(script))
    .update(readFileSync(script + ".lock"))
    .digest("hex")

async function synthesize(key: string, input: Buffer) {
    if (createHash("sha256").update(input).digest("hex") !== key) throw new Error("Narration input checksum mismatch")
    const mp3 = join(cache, key + ".mp3")
    if (existsSync(mp3)) return mp3
    await mkdir(cache, { recursive: true })
    const temp = await mkdtemp(join(cache, "build-"))
    const output = join(temp, "audio.mp3")
    try {
        console.log(`Generating narration for ${JSON.parse(input.toString()).title}`)
        await new Promise<void>((resolve, reject) => {
            const child = spawn("uv", ["run", "--locked", "--script", script, cache, output], {
                stdio: ["pipe", "inherit", "inherit"],
            })
            child.on("error", reject)
            child.stdin.on("error", reject)
            child.stdin.end(input)
            child.on("close", (code) =>
                code === 0 ? resolve() : reject(new Error(`Narration generation failed (${code})`))
            )
        })
        await rename(output, mp3)
        return mp3
    } finally {
        await rm(temp, { recursive: true, force: true })
    }
}

export async function buildNarration(blogOutput: string) {
    const dir = join(blogOutput, "narration")
    if (!existsSync(dir)) return
    for (const filename of await readdir(dir)) {
        if (!filename.endsWith(".json")) continue
        const key = filename.slice(0, -5)
        const source = join(dir, filename)
        const mp3 = await synthesize(key, await readFile(source))
        await copyFile(mp3, join(dir, key + ".mp3"))
        await rm(source)
    }
}

export function narrationDev(blogPath: string, target: string): Plugin {
    return {
        name: "blog-narration",
        configureServer(server) {
            const serveAudio = sirv(cache, { dev: true })
            const pending = new Map<string, Promise<string>>()
            server.middlewares.use(blogPath + "/narration", async (req, res, next) => {
                const key = req.url?.match(/^\/([a-f0-9]{64})\.mp3$/)?.[1]
                if (!key) return next()
                try {
                    const response = await fetch(`${target}${blogPath}/narration/${key}.json`)
                    if (!response.ok) throw new Error(`Hugo narration source returned ${response.status}`)
                    const input = Buffer.from(await response.arrayBuffer())
                    let recording = pending.get(key)
                    if (!recording) {
                        recording = synthesize(key, input).finally(() => pending.delete(key))
                        pending.set(key, recording)
                    }
                    await recording
                    serveAudio(req, res, next)
                } catch (error) {
                    next(error)
                }
            })
        },
    }
}
