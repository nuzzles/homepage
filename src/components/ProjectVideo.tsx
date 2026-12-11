import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ExternalLink } from "lucide-react"
import { useLanguage } from "@/hooks/useLanguage"

export const ProjectVideo = ({
    youtubeId,
    titleKey,
    startSeconds,
}: {
    youtubeId: string
    titleKey: string
    startSeconds?: number
}) => {
    const [playing, setPlaying] = useState(false)
    const { t } = useLanguage()
    return (
        <figure className="project-video">
            {playing ? (
                <iframe
                    ref={(frame) => frame?.focus()}
                    className="video-embed"
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1${startSeconds ? `&start=${startSeconds}` : ""}`}
                    title={t(titleKey)}
                    width="560"
                    height="315"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                />
            ) : (
                <Button
                    type="button"
                    variant="ghost"
                    className="video-preview"
                    aria-label={t("projectsPage.playVideo", { title: t(titleKey) })}
                    onClick={() => setPlaying(true)}
                >
                    <img src={`/video-posters/${youtubeId}.webp`} alt="" width="960" height="540" loading="lazy" />
                    <span className="video-preview-title">{t(titleKey)}</span>
                </Button>
            )}
            <figcaption>
                <a
                    className="project-link"
                    href={`https://www.youtube.com/watch?v=${youtubeId}${startSeconds ? `&t=${startSeconds}s` : ""}`}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <span>{t("projectsPage.watchVideo")}</span>
                    <ExternalLink aria-hidden="true" />
                    <span className="sr-only">{t("navigation.newTab")}</span>
                </a>
            </figcaption>
        </figure>
    )
}
