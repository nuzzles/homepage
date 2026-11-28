import { Star } from "lucide-react"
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
            alt={t(feature.imageAltKey)}
            width="1440"
            height="900"
            loading={eager ? "eager" : "lazy"}
        />
    )
}
