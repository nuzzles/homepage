import type { Plugin } from "vite"
import { buildSearch } from "./search.ts"

// Build lazily from the same Hugo pages that the development server actually serves.
export function searchDev(blogPath: string, target: string): Plugin {
    return {
        name: "homepage-search",
        configureServer(server) {
            let bundle: ReturnType<typeof buildSearch> | undefined
            server.watcher.on("all", (_event, path) => {
                if (/\/(blog\/(content|layouts)|src\/(content|i18n))\/|\/profiles\.json$/.test(path)) bundle = undefined
            })
            server.middlewares.use("/pagefind", async (req, res, next) => {
                try {
                    bundle ??= fetch(`${target}${blogPath}/search.json`)
                        .then(async (response) => {
                            if (!response.ok) throw new Error(`Hugo search feed returned ${response.status}`)
                            return buildSearch(
                                (await response.json()) as Parameters<typeof buildSearch>[0],
                                blogPath.replace(/\/blog$/, "")
                            )
                        })
                        .catch((error) => {
                            bundle = undefined
                            throw error
                        })
                    const path = (req.url ?? "").split("?")[0].slice(1)
                    const file = (await bundle).get(path)
                    if (!file) {
                        res.statusCode = 404
                        res.end()
                        return
                    }
                    res.setHeader(
                        "Content-Type",
                        path.endsWith(".js")
                            ? "text/javascript"
                            : path.endsWith(".json")
                              ? "application/json"
                              : "application/octet-stream"
                    )
                    res.end(file)
                } catch (error) {
                    next(error)
                }
            })
        },
    }
}
