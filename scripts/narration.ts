import { spawn } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { MPEGDecoder } from "mpg123-decoder"
import sirv from "sirv"
import type { Plugin } from "vite"

const script = join(process.cwd(), "scripts/narrate.py")
const cache = join(process.cwd(), "node_modules/.cache/narration")
const recordings = join(cache, "recordings")
export const narrationVersion = createHash("sha256")
    .update(readFileSync(script))
    .update(readFileSync(script + ".lock"))
    .update(readFileSync(join(process.cwd(), "scripts/narrator-reference.wav")))
    .digest("hex")

async function fileChecksum(path: string) {
    return createHash("sha256")
        .update(await readFile(path))
        .digest("hex")
}

async function synthesize(key: string, input: Buffer) {
    if (createHash("sha256").update(input).digest("hex") !== key) throw new Error("Narration input checksum mismatch")
    const bundle = join(recordings, key)
    const mp3 = join(bundle, "audio.mp3")
    if (existsSync(mp3)) return mp3
    await mkdir(recordings, { recursive: true })
    const temp = await mkdtemp(join(recordings, "build-"))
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
        const checksum = createHash("sha256")
            .update(await readFile(output))
            .digest("hex")
        await writeFile(join(temp, "receipt.json"), JSON.stringify({ key, checksum }))
        try {
            await rename(temp, bundle)
        } catch (error) {
            // A concurrent build can publish the same complete bundle first.
            if (!existsSync(mp3)) throw error
        }
        return mp3
    } finally {
        await rm(temp, { recursive: true, force: true })
    }
}

async function waveform(mp3: string) {
    const decoder = new MPEGDecoder()
    await decoder.ready
    try {
        const { channelData, samplesDecoded, sampleRate, errors } = decoder.decode(await readFile(mp3))
        if (errors.length || !samplesDecoded) throw new Error(`Unable to decode ${mp3} for waveform`)
        const samples = channelData[0]
        const peaks = Array.from({ length: 256 }, (_, i) => {
            const end = Math.floor(((i + 1) * samplesDecoded) / 256)
            let peak = 0
            for (let j = Math.floor((i * samplesDecoded) / 256); j < end; j++) {
                peak = Math.max(peak, Math.abs(samples[j]))
            }
            return peak
        })
        const max = Math.max(...peaks) || 1
        return JSON.stringify({
            duration: samplesDecoded / sampleRate,
            peaks: peaks.map((p) => Math.round((255 * p) / max)),
        })
    } finally {
        decoder.free()
    }
}

export async function buildNarration(blogOutput: string) {
    const dir = join(blogOutput, "narration")
    const manifest = join(dir, "posts.json")
    let post = "the Hugo post list"
    let key: string | undefined
    try {
        const posts: { post: string; key: string }[] = JSON.parse(await readFile(manifest, "utf8"))
        for (const entry of posts) {
            post = entry.post
            key = entry.key
            if (!/^[a-f0-9]{64}$/.test(key)) throw new Error("Invalid narration input hash")
            const source = join(dir, key + ".json")
            const mp3 = await synthesize(key, await readFile(source))
            const bundle = join(recordings, key)
            const published = join(dir, key + ".mp3")
            await copyFile(mp3, published)
            const receipt = JSON.parse(await readFile(join(bundle, "receipt.json"), "utf8"))
            if (receipt.key !== key || receipt.checksum !== (await fileChecksum(published)))
                throw new Error("The MP3 does not match the recording generated for this article revision")
            await copyFile(join(bundle, "audio.words.json"), join(dir, key + ".words.json"))
            await writeFile(join(dir, key + ".wave.json"), await waveform(published))
        }
        for (const { key } of posts) await rm(join(dir, key + ".json"), { force: true })
        await rm(manifest)
    } catch (error) {
        const cacheHint =
            key && /^[a-f0-9]{64}$/.test(key)
                ? ` If the recording cache is damaged, remove node_modules/.cache/narration/recordings/${key} locally, or delete the restored narration cache under GitHub Actions → Caches and rerun the failed job.`
                : ""
        const message = `Could not refresh or verify blog narration for ${post}. ${error instanceof Error ? error.message : error}. With uv installed, run HOMEPAGE_SITE=spencer pnpm build to regenerate the MP3. Fix any generator error reported above and rerun CI.${cacheHint}`
        if (process.env.GITHUB_ACTIONS === "true")
            console.error(
                "::error title=Blog narration refresh failed::" +
                    message.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A")
            )
        throw new Error(message, { cause: error })
    }
}

export function narrationDev(blogPath: string, target: string): Plugin {
    return {
        name: "blog-narration",
        configureServer(server) {
            const serveAudio = sirv(recordings, { dev: true })
            const pending = new Map<string, Promise<string>>()
            const waves = new Map<string, Promise<string>>()
            server.middlewares.use(blogPath + "/narration", async (req, res, next) => {
                const key = req.url?.match(/^\/([a-f0-9]{64})\.(?:mp3|wave\.json|words\.json)$/)?.[1]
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
                    const mp3 = await recording
                    if (req.url?.endsWith(".wave.json")) {
                        let wave = waves.get(key)
                        if (!wave) {
                            wave = waveform(mp3).catch((error) => {
                                waves.delete(key)
                                throw error
                            })
                            waves.set(key, wave)
                        }
                        res.setHeader("Content-Type", "application/json")
                        res.end(await wave)
                        return
                    }
                    req.url = `/${key}/audio.${req.url?.endsWith(".words.json") ? "words.json" : "mp3"}`
                    serveAudio(req, res, next)
                } catch (error) {
                    next(error)
                }
            })
        },
    }
}
