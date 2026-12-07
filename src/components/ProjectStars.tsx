import { Star } from "lucide-react"
import { useEffect, useState } from "react"
import { useLanguage } from "@/hooks/useLanguage"

const refreshInterval = 15 * 60 * 1000
const requests = new Map<string, { expires: number; count: Promise<number | null> }>()

function getStarCount(repository: string) {
    const cached = requests.get(repository)
    if (cached && cached.expires > Date.now()) return cached.count

    const count = fetch(`https://api.github.com/repos/${repository}`, { credentials: "omit" })
        .then(async (response) => {
            if (!response.ok) return null
            const { stargazers_count } = await response.json()
            return Number.isSafeInteger(stargazers_count) && stargazers_count >= 0 ? Number(stargazers_count) : null
        })
        .catch(() => null)
    requests.set(repository, { expires: Date.now() + refreshInterval, count })
    return count
}

export function ProjectStars({ repository }: { repository: string }) {
    const { language, t } = useLanguage()
    const [count, setCount] = useState<number | null>(null)

    useEffect(() => {
        let active = true
        const refresh = async () => {
            const stars = await getStarCount(repository)
            if (active && stars !== null) setCount(stars)
        }
        void refresh()
        const timer = window.setInterval(refresh, refreshInterval)
        return () => {
            active = false
            window.clearInterval(timer)
        }
    }, [repository])

    if (count === null) return null
    const number = count.toLocaleString(language)
    const label = t("projects.githubStars", { number })
    return (
        <span className="project-stars" title={label}>
            <Star aria-hidden="true" size={16} />
            <span aria-hidden="true">{number}</span>
            <span className="sr-only">{label}</span>
        </span>
    )
}
