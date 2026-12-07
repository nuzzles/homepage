type WordTiming = [word: string, startMs: number, endMs: number]
type Cue = { start: number; end: number; target?: Range[] | HTMLImageElement }

// Match the narrator's rendered prose, including words split by inline links or emphasis.
export function locateWords(article: Element, timings: WordTiming[]): Cue[] {
    const chunks: { node: Text | HTMLImageElement; start: number }[] = []
    let text = ""
    for (const root of article.querySelectorAll(".post-title, [data-reading-content]")) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                if (node instanceof Text) return NodeFilter.FILTER_ACCEPT
                return (node as Element).matches(
                    "pre,.highlight,script,style,template,noscript,svg,iframe,audio,video,button,.heading-anchor,.footnotes,.footnote-ref,.mermaid-controls,.motion-replay-download,[hidden],[aria-hidden=true]"
                )
                    ? NodeFilter.FILTER_REJECT
                    : node instanceof HTMLImageElement
                      ? NodeFilter.FILTER_ACCEPT
                      : NodeFilter.FILTER_SKIP
            },
        })
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const source = node as Text | HTMLImageElement
            const value = source instanceof Text ? source.data : source.alt
            if (!value) continue
            chunks.push({ node: source, start: text.length })
            text += value
        }
    }

    let offset = 0
    let chunk = 0
    return timings.map(([word, start, end]) => {
        const at = text.indexOf(word, offset)
        if (at < 0) return { start, end }
        offset = at + word.length
        while (chunk + 1 < chunks.length && chunks[chunk + 1].start <= at) chunk++
        const first = chunk
        while (chunk + 1 < chunks.length && chunks[chunk + 1].start < offset) chunk++
        // Separate ranges leave intervening footnote numbers and controls untouched.
        const target: Range[] = []
        for (let i = first; i <= chunk; i++) {
            const { node, start: base } = chunks[i]
            if (node instanceof HTMLImageElement) return { start, end, target: node }
            const range = new Range()
            range.setStart(node, Math.max(0, at - base))
            range.setEnd(node, Math.min(node.length, offset - base))
            target.push(range)
        }
        return { start, end, target }
    })
}

export function followNarration(audio: HTMLAudioElement) {
    const article = audio.closest("article")
    const bar = article?.querySelector(".post-narration")
    if (!article || !bar || !globalThis.CSS?.highlights) return
    const opinion = article.querySelector(".opinion-notice")
    const controller = new AbortController()
    let cues: Cue[] = []
    let requested = false
    let frame = 0
    let active: Cue["target"]
    const highlight = new Highlight()
    CSS.highlights.set("narrated-word", highlight)

    function show(target?: Cue["target"]) {
        if (target === active) return
        highlight.clear()
        if (active instanceof HTMLImageElement) active.classList.remove("narrated-image")
        active = target
        if (!target) return
        if (Array.isArray(target)) target.forEach((range) => highlight.add(range))
        else target.classList.add("narrated-image")
        const rect = (Array.isArray(target) ? target[0] : target).getBoundingClientRect()
        const banner = opinion?.getBoundingClientRect()
        const top = banner && banner.top <= 0 ? Math.max(0, banner.bottom) : 0
        const bottom = bar!.getBoundingClientRect().top
        if (rect.height && (rect.bottom < top + 8 || rect.top > bottom - Math.min(rect.height, 48))) {
            window.scrollBy({ top: rect.top - (top + bottom) / 2, behavior: "instant" })
        }
    }

    function paint() {
        cancelAnimationFrame(frame)
        if (audio.paused || audio.ended || document.hidden) {
            show()
            return
        }
        const ms = audio.currentTime * 1000
        let lo = 0
        let hi = cues.length
        while (lo < hi) {
            const mid = Math.floor((lo + hi) / 2)
            if (cues[mid].start <= ms) lo = mid + 1
            else hi = mid
        }
        const cue = cues[lo - 1]
        show(cue && ms < cue.end ? cue.target : undefined)
        frame = requestAnimationFrame(paint)
    }

    async function start() {
        if (!requested) {
            requested = true
            try {
                const response = await fetch(audio.src.replace(/\.mp3$/, ".words.json"), { signal: controller.signal })
                if (!response.ok) throw new Error("Word timings unavailable")
                const words: WordTiming[] = await response.json()
                if (controller.signal.aborted) return
                cues = locateWords(article!, words)
            } catch {
                requested = false
            }
        }
        if (!controller.signal.aborted) paint()
    }

    audio.addEventListener("play", start, { signal: controller.signal })
    for (const event of ["pause", "seeked", "ended"])
        audio.addEventListener(event, paint, { signal: controller.signal })
    document.addEventListener("visibilitychange", paint, { signal: controller.signal })
    return () => {
        controller.abort()
        cancelAnimationFrame(frame)
        show()
        CSS.highlights.delete("narrated-word")
    }
}
