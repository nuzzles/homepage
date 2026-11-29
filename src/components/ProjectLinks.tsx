import { ExternalLink } from "lucide-react"
import { useLanguage } from "@/hooks/useLanguage"
import type { ProjectLinkConfig } from "@/profiles"

const presets = {
    source: "projectsPage.links.source",
    crates: "projectsPage.links.crates",
    pressRelease: "projectsPage.links.pressRelease",
} satisfies Record<ProjectLinkConfig["kind"], string>

export const ProjectLinks = ({ links }: { links?: readonly ProjectLinkConfig[] }) => {
    const { t } = useLanguage()
    if (!links?.length) return null
    return (
        <div className="project-links">
            {links.map(({ kind, href }) => (
                <a
                    className="project-link"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    key={`${kind}:${href}`}
                >
                    <span>{t(presets[kind])}</span>
                    <ExternalLink aria-hidden="true" />
                    <span className="sr-only">{t("navigation.newTab")}</span>
                </a>
            ))}
        </div>
    )
}
