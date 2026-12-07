import { useLayoutEffect, useRef } from "react"
import { useLocation, useNavigationType } from "react-router-dom"

interface ReadingPosition {
    href: string
    top: number
    height: number
}

const storageKey = "profile-reload-position"

function readReloadPosition(): ReadingPosition | undefined {
    const navigation = performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined
    if (navigation?.type !== "reload") return
    try {
        const value = sessionStorage.getItem(storageKey)
        sessionStorage.removeItem(storageKey)
        if (value) {
            const saved = JSON.parse(value)
            if (saved?.href === window.location.href && Number.isFinite(saved.top) && Number.isFinite(saved.height)) {
                return saved
            }
        }
    } catch {
        // Session storage may be disabled.
    }
}

function restoreReadingPosition({ top, height }: ReadingPosition) {
    const scroller = document.scrollingElement ?? document.documentElement
    const events = new AbortController()
    const observer = new ResizeObserver(restore)

    // A changed feed or viewport may never reproduce the previous document height.
    const timeout = window.setTimeout(stop, 5000)

    function stop() {
        window.clearTimeout(timeout)
        observer.disconnect()
        events.abort()
    }

    function restore() {
        if (events.signal.aborted) return
        scroller.scrollTop = top
        if (scroller.scrollHeight === height && document.fonts.status === "loaded") stop()
    }

    // The post feed, translations, and fonts can change the layout after the first paint.
    observer.observe(document.body)
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
        window.addEventListener(event, stop, { passive: true, signal: events.signal })
    }
    restore()
    void document.fonts.ready.then(restore)
    return stop
}

/** Start new pages at the top, or restore their requested fragment after mounting. */
export const usePageAnchor = () => {
    const { pathname, hash, key } = useLocation()
    const navigation = useNavigationType()
    const reload = useRef<ReadingPosition | undefined>(undefined)
    useLayoutEffect(() => {
        const save = () => {
            const position = { href: location.href, top: window.scrollY, height: document.documentElement.scrollHeight }
            try {
                sessionStorage.setItem(storageKey, JSON.stringify(position))
            } catch {
                // Leave restoration to the browser when storage is disabled.
            }
        }
        window.addEventListener("pagehide", save)
        return () => window.removeEventListener("pagehide", save)
    }, [])
    useLayoutEffect(() => {
        if (navigation === "POP") {
            reload.current ??= readReloadPosition()
            if (reload.current?.href === window.location.href) return restoreReadingPosition(reload.current)
        }
        reload.current = undefined
        if (hash) {
            let id = hash.slice(1)
            try {
                id = decodeURIComponent(id)
            } catch {
                /* Preserve malformed literal fragments. */
            }
            document.getElementById(id)?.scrollIntoView()
        } else (document.scrollingElement ?? document.documentElement).scrollTop = 0
    }, [pathname, hash, key, navigation])
}
