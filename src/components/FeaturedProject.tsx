import { Star } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { useLanguage } from "@/hooks/useLanguage"
import type { ProjectConfig } from "@/profiles"

export const FeaturedProjectLabel = () => {
    const { t } = useLanguage()
    return (
        <p className="featured-project-label">
            <span className="featured-project-star" aria-hidden="true">
                <Star />
                <Star className="featured-project-star-shine" />
            </span>
            <span>{t("projectsPage.featured")}</span>
        </p>
    )
}

export const FeaturedProjectImage = ({
    feature,
    eager = false,
}: {
    feature: NonNullable<ProjectConfig["feature"]>
    eager?: boolean
}) => {
    const { t } = useLanguage()
    return (
        <img
            className="featured-project-image"
            src={feature.image}
            srcSet={feature.imageSrcSet}
            sizes="(min-width: 768px) 44vw, 88vw"
            fetchPriority={eager ? "high" : undefined}
            alt={t(feature.imageAltKey)}
            width="1280"
            height="720"
            loading={eager ? "eager" : "lazy"}
        />
    )
}

export const FeaturedProjectCard = ({
    project,
    to,
    eager,
}: {
    project: ProjectConfig
    to: string
    eager?: boolean
}) => {
    const { t } = useLanguage()
    const [twinkling, setTwinkling] = useState(false)
    const startTwinkle = () => {
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setTwinkling(true)
    }
    if (!project.feature) return null
    return (
        <Link
            className={`editorial-spread${twinkling ? " is-twinkling" : ""}`}
            to={to}
            aria-labelledby={`project-${project.id}`}
            onPointerEnter={(event) => {
                if (event.pointerType !== "touch") startTwinkle()
            }}
            onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) startTwinkle()
            }}
            onAnimationEnd={(event) => {
                if (event.animationName === "featured-star-twinkle") setTwinkling(false)
            }}
        >
            <div className="featured-project-copy">
                <div className="featured-project-heading">
                    <FeaturedProjectLabel />
                    <h2 id={`project-${project.id}`}>
                        <bdi>{project.nameKey ? t(project.nameKey) : project.name}</bdi>
                        <span className="sr-only"> — {t("projectsPage.featured")}</span>
                    </h2>
                </div>
                <p className="portfolio-deck">{t(project.descriptionKey)}</p>
            </div>
            <FeaturedProjectImage feature={project.feature} eager={eager} />
        </Link>
    )
}
