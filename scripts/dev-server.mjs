import { spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import { once } from "node:events"
import { globSync, mkdirSync } from "node:fs"
import { connect, createServer } from "node:net"
import { join } from "node:path"

// Relative socket paths stay short on macOS and local to this checkout.
// A stale socket can't cause us to signal a reused PID or an unrelated port owner.
const directory = "node_modules/.cache/homepage-dev"

async function requestStop(path) {
    const client = connect(path)
    try {
        client.resume()
        await once(client, "end")
        return true
    } catch (error) {
        if (error.code === "ENOENT" || error.code === "ECONNREFUSED") return false
        throw error
    }
}

export async function stopDev() {
    const results = await Promise.all(globSync(directory + "/*.sock").map(requestStop))
    console.log(
        results.some(Boolean)
            ? "Stopped homepage development servers."
            : "No homepage development server running in this checkout."
    )
}

export async function runDev({ viteEnvironment, hugo, args } = {}) {
    mkdirSync(directory, { recursive: true })
    const children = []
    let stopping = false
    const stop = () => {
        if (stopping) return
        stopping = true
        for (const child of children) child.kill("SIGTERM")
    }
    const server = createServer()
    server.listen(join(directory, randomUUID() + ".sock"))
    await once(server, "listening")
    process.on("SIGINT", stop)
    process.on("SIGTERM", stop)

    // Launch Vite directly so shutdown reaches the server instead of a pnpm wrapper.
    children.push(
        spawn(process.execPath, ["node_modules/vite/bin/vite.js"], { env: viteEnvironment, stdio: "inherit" })
    )
    if (hugo) children.push(spawn(hugo, args, { stdio: "inherit" }))

    const finished = Promise.all(
        children.map(async (child) => {
            try {
                const [code, signal] = await once(child, "close")
                if (!stopping) process.exitCode = signal ? 1 : (code ?? 1)
            } catch (error) {
                console.error("Development process failed:", error.message)
                process.exitCode = 1
            }
            stop()
        })
    )
    server.on("connection", async (socket) => {
        stop()
        await finished
        socket.end()
    })
    await finished
    await new Promise((resolve) => server.close(resolve))
    process.off("SIGINT", stop)
    process.off("SIGTERM", stop)
}
