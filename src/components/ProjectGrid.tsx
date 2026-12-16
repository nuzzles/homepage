import { ExternalLink, FileText, Globe } from "lucide-react"
import { sortProjectsByName, type ProjectConfig } from "@/profiles"
import { useProfile } from "@/hooks/useProfile"
import { useLanguage } from "@/hooks/useLanguage"
import { useProfileNavigation } from "@/hooks/useProfileNavigation"
import { Button } from "@/components/ui/button"
import { ProjectStars } from "@/components/ProjectStars"
import { Card } from "@/components/ui/card"

export const ProjectGrid = ({ projects }: { projects?: readonly ProjectConfig[] }) => {
    const profile = useProfile()
    const { t } = useLanguage()
    const navigation = useProfileNavigation()
    const items = sortProjectsByName(projects ?? profile.projects)
    if (!items.length) return null
    return (
        <div className="project-grid">
            {items.map((project) => {
                const name = project.nameKey ? t(project.nameKey) : project.name
                const repository = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/?$/.exec(project.href)?.[1]
                const destination = `${name} — ${repository ? "GitHub" : t("projects.website")}`
                return (
                    <Card className="project-card rounded-lg" key={project.id}>
                        <div className="project-card-content">
                            <div className="project-card-heading">
                                <h3>{name}</h3>
                                {repository ? (
                                    <ProjectStars key={repository} repository={repository} />
                                ) : (
                                    <Globe
                                        size="var(--type-sm)"
                                        className="shrink-0 text-muted-foreground"
                                        role="img"
                                        aria-label={t("projects.website")}
                                    />
                                )}
                            </div>
                            <p className="project-description">{t(project.descriptionKey)}</p>
                        </div>
                        {project.feature && navigation.projects && (
                            <Button asChild variant="ghost" size="icon" className="project-writeup-link">
                                <a
                                    href={`${navigation.projects}/${project.feature.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${t("projectsPage.learnMoreAbout", { name })} (${t("navigation.newTab")})`}
                                    title={t("projectsPage.learnMoreAbout", { name })}
                                >
                                    <span className="project-writeup-marker">
                                        <FileText aria-hidden="true" />
                                        <span>{t("projectsPage.learnMore")}</span>
                                        <span className="sr-only"> — {name}</span>
                                    </span>
                                </a>
                            </Button>
                        )}
                        <Button asChild variant="ghost" size="icon" className="project-card-link">
                            <a
                                href={project.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${destination} (${t("navigation.newTab")})`}
                                title={destination}
                            >
                                <span className="external-link-marker">
                                    <ExternalLink aria-hidden="true" />
                                </span>
                            </a>
                        </Button>
                    </Card>
                )
            })}
        </div>
    )
}
