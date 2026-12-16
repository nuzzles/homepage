import { useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/hooks/useLanguage"
import { getSpencerBlogPath, isProfileId } from "@/profiles"
import { getConfiguredSite } from "@/site"

type Post = {
    title: string
    url: string
    date: string
    description: string
    opinion?: boolean
    draft?: boolean
}
export const LatestPosts = () => {
    const { t, language } = useLanguage()
    // Hugo publishes calendar dates. Keep the original day even across UTC offsets.
    const dateFormat = new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" })
    const site = getConfiguredSite()
    const blog = getSpencerBlogPath(window.location.hostname, isProfileId(site) ? site : null)
    const [initialPosts] = useState<Post[] | null>(() => {
        const feed = document.getElementById("initial-posts")?.textContent
        return feed ? JSON.parse(feed) : null
    })
    const [posts, setPosts] = useState<Post[]>(initialPosts ?? [])
    useEffect(() => {
        if (!blog || initialPosts) return
        const controller = new AbortController()
        fetch(`${blog}latest.json`, { signal: controller.signal })
            .then(async (response) => {
                if (!response.ok) throw new Error("Feed unavailable")
                const data: unknown = await response.json()
                if (!Array.isArray(data)) throw new Error("Invalid feed")
                const valid = data.filter(
                    (post): post is Post =>
                        post &&
                        typeof post.title === "string" &&
                        typeof post.description === "string" &&
                        typeof post.url === "string" &&
                        post.url.startsWith(blog) &&
                        typeof post.date === "string" &&
                        Number.isFinite(Date.parse(post.date))
                )
                if (!controller.signal.aborted) setPosts(valid.slice(0, 5))
            })
            .catch(() => {
                /* The blog link remains available if the feed cannot load. */
            })
        return () => controller.abort()
    }, [blog, initialPosts])
    if (!blog) return null
    return (
        <section className="latest-section" aria-labelledby="latest-title">
            <div className="section-heading">
                <h2 id="latest-title">{t("latest.title")}</h2>
                <a className="text-link" href={blog}>
                    {t("latest.more")} <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
                </a>
            </div>
            <ol className="latest-list">
                {posts.map((post) => (
                    <li key={post.url}>
                        <time dateTime={post.date}>{dateFormat.format(new Date(post.date.slice(0, 10)))}</time>
                        <div>
                            <h3 lang="en">
                                <a href={post.url}>{post.title}</a>
                            </h3>
                            {(post.draft === true || post.opinion === true) && (
                                <div className="post-badges">
                                    {post.draft === true && <span className="draft-marker">{t("latest.draft")}</span>}
                                    {post.opinion === true && (
                                        <span className="opinion-badge" lang="en">
                                            Opinion
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                        <p lang="en">{post.description}</p>
                    </li>
                ))}
            </ol>
        </section>
    )
}
