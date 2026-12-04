import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Search, X } from "lucide-react"
import { useLanguage } from "@/hooks/useLanguage"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface Hit {
    url: string
    meta: { title: string; language: string }
    plain_excerpt: string
}

interface SearchIndex {
    init(): Promise<void>
    mergeIndex(path: string, options: { language: string; baseUrl: string }): Promise<void>
    search(query: string): Promise<{ results: { data(): Promise<Hit> }[] }>
}

async function loadIndex(): Promise<SearchIndex> {
    const path = "/pagefind/site/pagefind.js"
    const { createInstance } = await import(/* @vite-ignore */ path)
    const index: SearchIndex = createInstance({ baseUrl: "/", excerptLength: 22 })
    await index.init()
    await index.mergeIndex("/pagefind/blog/", { language: "en", baseUrl: "/" })
    return index
}

const indexes = new Map<string, Promise<SearchIndex>>()
function getIndex(language: string) {
    let index = indexes.get(language)
    if (!index) {
        index = loadIndex().catch((error) => {
            indexes.delete(language)
            throw error
        })
        indexes.set(language, index)
    }
    return index
}

function SearchForm() {
    const { t, language } = useLanguage()
    const [query, setQuery] = useState("")
    const [response, setResponse] = useState<{ term: string; hits: Hit[]; failed?: boolean }>()
    const term = query.trim()
    useEffect(() => {
        if (!term) return
        let active = true
        const timer = window.setTimeout(async () => {
            try {
                const index = await getIndex(language)
                const { results } = await index.search(term)
                const hits = await Promise.all(results.map((result) => result.data()))
                if (active) setResponse({ term, hits })
            } catch {
                if (active) setResponse({ term, hits: [], failed: true })
            }
        }, 100)
        return () => {
            active = false
            window.clearTimeout(timer)
        }
    }, [term, language])
    const current = term && response?.term === term ? response : undefined
    const status = !term
        ? ""
        : !current
          ? t("search.loading")
          : current.failed
            ? t("search.error")
            : !current.hits.length
              ? t("search.empty")
              : ""
    return (
        <>
            <DialogTitle className="sr-only">{t("search.label")}</DialogTitle>
            <form
                role="search"
                className="search-field"
                onSubmit={(event) => {
                    event.preventDefault()
                    if (current?.hits[0]) window.location.assign(current.hits[0].url)
                }}
            >
                <Search aria-hidden="true" />
                <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label={t("search.placeholder")}
                    placeholder={t("search.placeholder")}
                    autoComplete="off"
                />
                <DialogClose asChild>
                    <Button type="button" variant="ghost" size="icon" aria-label={t("search.close")}>
                        <X />
                    </Button>
                </DialogClose>
            </form>
            <div role="status" className={status ? "search-status" : "sr-only"}>
                {status || (current?.hits.length ? t("search.count", { count: current.hits.length }) : "")}
            </div>
            {!!current?.hits.length && (
                <ul className="search-results">
                    {current.hits.map((hit) => (
                        <li key={hit.url}>
                            <a href={hit.url} lang={hit.meta.language} dir="auto">
                                <strong>{hit.meta.title}</strong>
                                <ArrowUpRight aria-hidden="true" />
                                <span>{hit.plain_excerpt}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </>
    )
}

export function SiteSearch() {
    const { t } = useLanguage()
    const [open, setOpen] = useState(false)
    const trigger = useRef<HTMLButtonElement>(null)
    useEffect(() => {
        function shortcut(event: KeyboardEvent) {
            if (
                event.defaultPrevented ||
                event.isComposing ||
                event.key !== "/" ||
                event.metaKey ||
                event.ctrlKey ||
                event.altKey
            )
                return
            if (
                event.target instanceof Element &&
                event.target.closest("input,textarea,select,[contenteditable],[role=dialog],[role=menu]")
            )
                return
            event.preventDefault()
            trigger.current?.click()
        }
        window.addEventListener("keydown", shortcut)
        return () => window.removeEventListener("keydown", shortcut)
    }, [])
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    ref={trigger}
                    variant="ghost"
                    size="icon"
                    aria-label={t("search.label")}
                    title={t("search.label") + " (/)"}
                    aria-keyshortcuts="/"
                >
                    <Search />
                </Button>
            </DialogTrigger>
            <DialogContent className="site-search" aria-describedby={undefined}>
                <SearchForm />
            </DialogContent>
        </Dialog>
    )
}
