import { useContext, useEffect, useId, useRef, useState } from "react"
import { ArrowUpRight, Search, X } from "lucide-react"
import { BlogChromeContext } from "@/blog/chrome-context"
import { stripLanguagePrefix, type SupportedLanguage } from "@/i18n/i18n"
import { useLanguage } from "@/hooks/useLanguage"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface Hit {
    url: string
    meta: { title: string; language: string }
    excerpt: string
}

interface SearchIndex {
    init(): Promise<void>
    mergeIndex(path: string, options: { language: string; baseUrl: string }): Promise<void>
    search(query: string): Promise<{ results: { data(): Promise<Hit> }[] }>
}

async function loadIndex(language: SupportedLanguage): Promise<SearchIndex> {
    const path = "/pagefind/site/pagefind.js"
    const { createInstance } = await import(/* @vite-ignore */ path)
    const index: SearchIndex = createInstance({ baseUrl: "/", excerptLength: 22 })
    await index.init()
    if (language === "en") await index.mergeIndex("/pagefind/blog/", { language: "en", baseUrl: "/" })
    return index
}

const indexes = new Map<string, Promise<SearchIndex>>()
function getIndex(language: SupportedLanguage) {
    let index = indexes.get(language)
    if (!index) {
        index = loadIndex(language).catch((error) => {
            indexes.delete(language)
            throw error
        })
        indexes.set(language, index)
    }
    return index
}

// The capture group keeps each match between its surrounding plain-text segments.
function highlight(text: string, pattern: RegExp) {
    return text.split(pattern).map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part))
}

function SearchForm() {
    const { t, language, localizedPath } = useLanguage()
    const blog = useContext(BlogChromeContext)
    const [query, setQuery] = useState("")
    const [response, setResponse] = useState<{ term: string; hits: Hit[]; failed?: boolean }>()
    const listId = useId()
    const [selected, setSelected] = useState(-1)
    const term = query.trim()
    useEffect(() => {
        if (!term) return
        let active = true
        const timer = window.setTimeout(async () => {
            try {
                const index = await getIndex(language)
                const { results } = await index.search(term)
                const records = await Promise.all(results.map((result) => result.data()))
                const hits = records
                    .filter((hit) => hit.meta.language === language)
                    .map((hit) => {
                        const path = stripLanguagePrefix(hit.url)
                        // Hugo has only English routes. Its profile links explicitly select English,
                        // even when the visitor prefers a different language on unprefixed pages.
                        return blog || path === hit.url ? hit : { ...hit, url: localizedPath(path) }
                    })
                if (active) setResponse({ term, hits })
            } catch {
                if (active) setResponse({ term, hits: [], failed: true })
            }
        }, 100)
        return () => {
            active = false
            window.clearTimeout(timer)
        }
    }, [term, language, blog, localizedPath])
    const current = term && response?.term === term ? response : undefined
    const hits = current?.hits ?? []
    const selectedId = hits[selected] ? `${listId}-${selected}` : undefined
    useEffect(() => {
        if (selectedId) document.getElementById(selectedId)?.scrollIntoView({ block: "nearest" })
    }, [selectedId])
    const status = !term
        ? ""
        : !current
          ? t("search.loading")
          : current.failed
            ? t("search.error")
            : !current.hits.length
              ? t("search.empty")
              : ""
    const titleTerms = term.match(/[\p{L}\p{M}\p{N}_]+/gu)
    const titlePattern = titleTerms && new RegExp(`(${titleTerms.join("|")})`, "giu")
    return (
        <>
            <DialogTitle className="sr-only">{t("search.label")}</DialogTitle>
            <form role="search" className="search-field" onSubmit={(event) => event.preventDefault()}>
                <Search aria-hidden="true" />
                <input
                    type="text"
                    inputMode="search"
                    enterKeyHint="search"
                    value={query}
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={hits.length > 0}
                    aria-controls={hits.length ? listId : undefined}
                    aria-activedescendant={selectedId}
                    aria-description={t("search.keyboard")}
                    onChange={(event) => {
                        setSelected(-1)
                        setQuery(event.target.value)
                    }}
                    onBlur={() => setSelected(-1)}
                    onKeyDown={(event) => {
                        if (
                            !hits.length ||
                            event.nativeEvent.isComposing ||
                            event.nativeEvent.keyCode === 229 ||
                            event.altKey ||
                            event.ctrlKey ||
                            event.metaKey ||
                            event.shiftKey
                        )
                            return
                        switch (event.key) {
                            case "ArrowDown":
                                event.preventDefault()
                                setSelected((index) => Math.min(index + 1, hits.length - 1))
                                break
                            case "ArrowUp":
                                event.preventDefault()
                                setSelected((index) => (index < 0 ? hits.length - 1 : Math.max(0, index - 1)))
                                break
                            case "Enter":
                                event.preventDefault()
                                window.location.assign(hits[Math.max(selected, 0)].url)
                                break
                        }
                    }}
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
                <ul className="search-results" id={listId} role="listbox" aria-label={t("search.results")}>
                    {current.hits.map((hit, index) => (
                        <li key={hit.url} role="presentation">
                            <a
                                id={`${listId}-${index}`}
                                role="option"
                                aria-selected={selected === index}
                                onFocus={() => setSelected(index)}
                                onBlur={() => setSelected(-1)}
                                href={hit.url}
                                lang={hit.meta.language}
                                dir="auto"
                            >
                                <b className="search-result-title">
                                    {titlePattern ? highlight(hit.meta.title, titlePattern) : hit.meta.title}
                                </b>
                                <ArrowUpRight aria-hidden="true" />
                                <span>{highlight(hit.excerpt, /<mark>(.*?)<\/mark>/gs)}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </>
    )
}

export function SiteSearch() {
    const { t, language } = useLanguage()
    const [open, setOpen] = useState(false)
    const shortcutOrigin = useRef<HTMLElement | null>(null)
    useEffect(() => {
        function shortcut(event: KeyboardEvent) {
            if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey) return
            const commandK = !event.shiftKey && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k"
            const slash = event.key === "/" && !event.metaKey && !event.ctrlKey
            if (!commandK && !slash) return
            if (
                event.target instanceof Element &&
                event.target.closest("input,textarea,select,[contenteditable],[role=dialog],[role=menu]")
            )
                return
            event.preventDefault()
            shortcutOrigin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
            setOpen(true)
        }
        window.addEventListener("keydown", shortcut)
        return () => window.removeEventListener("keydown", shortcut)
    }, [])
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("search.label")}
                    title={t("search.label") + " (/)"}
                    aria-keyshortcuts="/ Meta+K Control+K"
                >
                    <Search />
                </Button>
            </DialogTrigger>
            <DialogContent
                className="site-search"
                aria-describedby={undefined}
                onCloseAutoFocus={(event) => {
                    const origin = shortcutOrigin.current
                    shortcutOrigin.current = null
                    if (origin?.isConnected) {
                        event.preventDefault()
                        origin.focus({ preventScroll: true })
                    }
                }}
                onEscapeKeyDown={(event) => {
                    if (event.isComposing || event.keyCode === 229) event.preventDefault()
                }}
            >
                <SearchForm key={language} />
            </DialogContent>
        </Dialog>
    )
}
