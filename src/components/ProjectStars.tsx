import { Star } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useLanguage } from "@/hooks/useLanguage"

const refreshInterval = 15 * 60 * 1000
const requests = new Map<string, { expires: number; count: Promise<number | null> }>()

function getStarCount(repository: string) {
    const cached = requests.get(repository)
    if (cached && cached.expires > Date.now()) return cached.count

    const storageKey = `project-stars:${repository}`
    try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null")
        if (saved?.expires > Date.now() && Number.isSafeInteger(saved.count) && saved.count >= 0) {
            return Promise.resolve<number>(saved.count)
        }
    } catch {
        // Storage can be unavailable in a restricted browser context.
    }

    const count = fetch(`https://api.github.com/repos/${repository}`, { credentials: "omit" })
        .then(async (response) => {
            if (!response.ok) return null
            const { stargazers_count } = await response.json()
            if (!Number.isSafeInteger(stargazers_count) || stargazers_count < 0) return null
            try {
                sessionStorage.setItem(
                    storageKey,
                    JSON.stringify({ count: stargazers_count, expires: Date.now() + refreshInterval })
                )
            } catch {
                // The in-memory cache still deduplicates requests.
            }
            return Number(stargazers_count)
        })
        .catch(() => null)
    requests.set(repository, { expires: Date.now() + refreshInterval, count })
    return count
}

export function ProjectStars({ repository }: { repository: string }) {
    const { language, t } = useLanguage()
    const marker = useRef<HTMLSpanElement>(null)
    const [count, setCount] = useState<number | null>(null)

    useEffect(() => {
        let active = true
        const refresh = async () => {
            const stars = await getStarCount(repository)
            if (active && stars !== null) setCount(stars)
        }
        let timer: number | undefined
        const start = () => {
            void refresh()
            timer = window.setInterval(refresh, refreshInterval)
        }
        const card = marker.current?.closest(".project-card")
        const observer =
            card && typeof IntersectionObserver !== "undefined"
                ? new IntersectionObserver(
                      ([entry]) => {
                          if (!entry.isIntersecting) return
                          observer?.disconnect()
                          start()
                      },
                      { rootMargin: "100px" }
                  )
                : null
        if (observer && card) observer.observe(card)
        else start()
        return () => {
            observer?.disconnect()
            active = false
            window.clearInterval(timer)
        }
    }, [repository])

    if (count === null) return <span ref={marker} hidden />
    const number = count.toLocaleString(language)
    const label = t("projects.githubStars", { number })
    return (
        <span ref={marker} className="project-stars" title={label}>
            <Star aria-hidden="true" size="1em" fill="currentColor" />
            <span aria-hidden="true" className="project-stars-count">
                {number}
            </span>
            <span className="sr-only">{label}</span>
        </span>
    )
}
