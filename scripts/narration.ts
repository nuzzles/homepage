import { spawn } from "node:child_process"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises"
import { basename, join } from "node:path"

const script = join(process.cwd(), "scripts/narrate.py")
const cache = join(process.cwd(), "node_modules/.cache/narration")
const recordings = join(process.cwd(), "blog/post-assets/narration")
const suffixes = ["mp3", "words.json", "wave.json"] as const
export const narrationVersion = createHash("sha256")
    .update(readFileSync(script))
    .update(readFileSync(script + ".lock"))
    .update(readFileSync(join(process.cwd(), "scripts/narrator-reference.wav")))
    .digest("hex")

function checksum(bytes: Buffer) {
    return createHash("sha256").update(bytes).digest("hex")
}

async function waveform(mp3: string) {
    const { MPEGDecoder } = await import("mpg123-decoder")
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

async function verifyRecording(bundle: string, prefix: string, key: string) {
    const receipt = JSON.parse(await readFile(join(bundle, "receipt.json"), "utf8"))
    if (receipt.source !== key) throw new Error("The article or narrator changed since this recording was made")
    for (const suffix of suffixes) {
        if (checksum(await readFile(prefix + "." + suffix)) !== receipt.files[suffix])
            throw new Error(`The checked-in ${suffix} does not match its SHA-256 checksum`)
    }
}

async function generateRecording(bundle: string, key: string, source: Buffer) {
    await mkdir(bundle, { recursive: true })
    const temp = await mkdtemp(join(bundle, ".generate-"))
    const mp3 = join(temp, "audio.mp3")
    try {
        await new Promise<void>((resolve, reject) => {
            const child = spawn("uv", ["run", "--locked", "--script", script, cache, mp3], {
                stdio: ["pipe", "inherit", "inherit"],
            })
            child.on("error", reject)
            child.stdin.on("error", reject)
            child.stdin.end(source)
            child.on("close", (code) =>
                code === 0 ? resolve() : reject(new Error(`Voice generation exited with ${code}`))
            )
        })
        await writeFile(join(temp, "audio.wave.json"), await waveform(mp3))
        const files: Record<string, string> = {}
        for (const suffix of suffixes) files[suffix] = checksum(await readFile(join(temp, "audio." + suffix)))
        await writeFile(join(temp, "receipt.json"), JSON.stringify({ source: key, files }, null, 4) + "\n")
        // Publish the receipt last. An interrupted refresh must fail verification.
        for (const name of [...suffixes.map((suffix) => "audio." + suffix), "receipt.json"])
            await rename(join(temp, name), join(bundle, name))
    } finally {
        await rm(temp, { recursive: true, force: true })
    }
}

export async function buildNarration(
    blogOutput: string,
    mode: "build" | "check" | "generate" = "build",
    recordingDir = recordings
) {
    const dir = join(blogOutput, "narration")
    const manifest = join(dir, "posts.json")
    const posts: { post: string; key: string; id: string }[] = JSON.parse(await readFile(manifest, "utf8"))
    for (const { post, key, id } of posts) {
        try {
            if (!/^[a-f0-9]{64}$/.test(key) || !id || basename(id) !== id || id === "." || id === "..")
                throw new Error("Invalid narration manifest entry")
            const source = await readFile(join(dir, key + ".json"))
            if (checksum(source) !== key) throw new Error("Narration source checksum mismatch")
            const bundle = join(recordingDir, id)
            const prefix = mode === "build" ? join(dir, key) : join(bundle, "audio")
            try {
                await verifyRecording(bundle, prefix, key)
            } catch (error) {
                if (mode !== "generate") throw error
                console.log(`Generating narration for ${post}`)
                await generateRecording(bundle, key, source)
                await verifyRecording(bundle, prefix, key)
            }
        } catch (error) {
            const message = `Narration for ${post}: ${error instanceof Error ? error.message : error}. Run pnpm narration:generate locally with uv installed, then commit the updated files in blog/post-assets/narration/.`
            if (process.env.GITHUB_ACTIONS === "true")
                console.error(
                    "::error title=Blog narration check failed::" +
                        message.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A")
                )
            throw new Error(message, { cause: error })
        }
    }
    if (mode === "build") {
        for (const { key } of posts) await rm(join(dir, key + ".json"))
        await rm(manifest)
    }
    console.log(`Verified narration for ${posts.length} posts.`)
}
