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
    const { t } = useLanguage()
    return (
        <figure className="project-video">
            <iframe
                className="video-embed"
                src={`https://www.youtube.com/embed/${youtubeId}${startSeconds ? `?start=${startSeconds}` : ""}`}
                title={t(titleKey)}
                width="560"
                height="315"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
            />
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
