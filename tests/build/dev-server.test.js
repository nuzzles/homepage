// @vitest-environment node
import { execFile, spawn } from "node:child_process"
import { once } from "node:events"
import { existsSync } from "node:fs"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { promisify } from "node:util"
import { expect, it, vi } from "vitest"

it("stops both servers in the selected checkout and waits for shutdown", async () => {
    const cwd = await mkdtemp(join(tmpdir(), "homepage-dev-"))
    const script = resolve("scripts/blog.mjs")
    const stop = (dir) => promisify(execFile)(process.execPath, [script, "stop"], { cwd: dir })
    const vite = "node_modules/vite/bin/vite.js"
    const other = join(cwd, "other")
    await mkdir(other)
    await mkdir(join(cwd, "node_modules/vite/bin"), { recursive: true })
    // Stand-ins use no shared ports and delay exit to catch an early acknowledgement.
    await writeFile(
        join(cwd, vite),
        `
        const { writeFileSync } = require("node:fs")
        const name = process.argv[2] || "vite"
        process.on("SIGTERM", () => setTimeout(() => {
            writeFileSync(name + ".stopped", "")
            process.exit(0)
        }, 100))
        writeFileSync(name + ".ready", "")
        setTimeout(() => process.exit(1), 10000)
    `
    )
    const module = new URL("../../scripts/dev-server.mjs", import.meta.url)
    const launcher = spawn(
        process.execPath,
        [
            "--input-type=module",
            "-e",
            `import { runDev } from "${module}"; await runDev({hugo: process.execPath, args: ["${vite}", "hugo"]})`,
        ],
        { cwd }
    )
    const exited = once(launcher, "close")
    const both = (suffix) => ["vite", "hugo"].every((name) => existsSync(join(cwd, name + suffix)))
    try {
        await vi.waitFor(() => expect(both(".ready")).toBe(true), { timeout: 3000 })
        expect((await stop(other)).stdout).toContain("No homepage")
        expect(launcher.exitCode).toBeNull()
        expect((await stop(cwd)).stdout).toContain("Stopped homepage")
        expect(both(".stopped")).toBe(true)
        expect(await exited).toEqual([0, null])
        expect((await stop(cwd)).stdout).toContain("No homepage")
    } finally {
        launcher.kill()
        await exited
        await rm(cwd, { recursive: true, force: true })
    }
}, 10000)
