import { Helmet } from "react-helmet-async"
import { Link, useParams } from "react-router-dom"
import { ProfileHeader } from "@/components/ProfileHeader"
import { ProfileFooter } from "@/components/ProfileFooter"
import { ProjectGrid } from "@/components/ProjectGrid"
import { ProjectLinks } from "@/components/ProjectLinks"
import { ProjectVideo } from "@/components/ProjectVideo"
import { ProjectCarousel } from "@/components/ProjectCarousel"
import { FeaturedProjectCard, FeaturedProjectImage } from "@/components/FeaturedProject"
import { MarkdownReadingLayout } from "@/components/MarkdownReadingLayout"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { projectContent } from "@/content/projects"
import { sortProjectsByName } from "@/profiles"
import { useLanguage } from "@/hooks/useLanguage"
import { useProfile } from "@/hooks/useProfile"
import { useProfileNavigation } from "@/hooks/useProfileNavigation"
import { usePageAnchor } from "@/hooks/usePageAnchor"
import { languageConfig } from "@/i18n/i18n"
import "./projects.css"

export const ProjectsPage = () => {
    usePageAnchor()
    const { t, language, routePrefix } = useLanguage()
    const profile = useProfile()
    const navigation = useProfileNavigation()
    const { projectSlug } = useParams()
    const page = profile.projectsPage
    const project = projectSlug ? profile.projects?.find((item) => item.feature?.slug === projectSlug) : undefined
    const feature = project?.feature
    if (!page || !navigation.projects || (projectSlug && !feature)) return <NotFoundPage />
    const path = `${page.path}${feature ? `/${feature.slug}` : ""}`
    const canonicalUrl = `${profile.canonicalUrl}${routePrefix}${path}`
    const projectName = project?.nameKey ? t(project.nameKey) : project?.name
    const title = `${projectName ?? t(page.titleKey)} | ${profile.fullName}`
    const description = t(project?.descriptionKey ?? page.descriptionKey)
    const { htmlLang, dir } = languageConfig[language]
    return (
        <>
            <Helmet>
                <title>{title}</title>
                <meta name="title" content={title} />
                <meta name="description" content={description} />
                <meta property="og:title" content={title} />
                <meta property="og:description" content={description} />
                <meta property="og:type" content="website" />
                <meta property="og:locale" content={t("meta.ogLocale")} />
                <meta property="og:url" content={canonicalUrl} />
                <meta name="twitter:title" content={title} />
                <meta name="twitter:description" content={description} />
                <link rel="canonical" href={canonicalUrl} />
                {Object.values(languageConfig).map(({ urlPrefix, hreflang }) => (
                    <link
                        key={hreflang}
                        rel="alternate"
                        hrefLang={hreflang}
                        href={`${profile.canonicalUrl}${urlPrefix}${path}`}
                    />
                ))}
                <link rel="alternate" hrefLang="x-default" href={`${profile.canonicalUrl}${path}`} />
            </Helmet>
            <div className="profile-page portfolio-page projects-page" lang={htmlLang} dir={dir}>
                <ProfileHeader />
                {project && feature ? (
                    <>
                        <header className="project-story-header">
                            <div className="project-story-copy">
                                <nav className="post-breadcrumb" aria-label={t("projectsPage.breadcrumb")}>
                                    <Link to={navigation.projects}>{t(page.titleKey)}</Link>
                                </nav>
                                <h1 className="post-title" id="project-title">
                                    <bdi>{projectName}</bdi>
                                </h1>
                                <p className="post-description">{description}</p>
                                <ProjectLinks links={feature.links} />
                            </div>
                            <div className="project-story-image">
                                <FeaturedProjectImage feature={feature} eager />
                            </div>
                        </header>
                        <MarkdownReadingLayout
                            {...projectContent(feature.slug, language)}
                            labelledBy="project-title"
                            components={{
                                img: ({ src, alt }) => <img className="editorial-image" src={src} alt={alt} />,
                                p: ({ children }) => {
                                    if (typeof children === "string" && children.startsWith("::carousel:")) {
                                        const carousel = feature.carousels?.[children.slice(11)]
                                        if (carousel) return <ProjectCarousel {...carousel} />
                                    }
                                    if (typeof children === "string" && children.startsWith("::video:")) {
                                        const video = feature.videos?.find(({ id }) => id === children.slice(8))
                                        if (video) return <ProjectVideo {...video} />
                                    }
                                    return <p>{children}</p>
                                },
                                a: ({ href, children }) => (
                                    <a href={href} target="_blank" rel="noopener noreferrer">
                                        {children}
                                        <span className="sr-only"> ({t("navigation.newTab")})</span>
                                    </a>
                                ),
                            }}
                        />
                    </>
                ) : (
                    <>
                        <header className="about-banner">
                            <h1>{t(page.titleKey)}</h1>
                        </header>
                        <div className="projects-gallery">
                            <div className="editorial-spreads">
                                {sortProjectsByName(profile.projects).map(
                                    (item) =>
                                        item.feature && (
                                            <FeaturedProjectCard
                                                key={item.id}
                                                project={item}
                                                to={`${navigation.projects}/${item.feature.slug}`}
                                            />
                                        )
                                )}
                            </div>
                            {!!profile.projects?.length && (
                                <section className="all-projects" aria-labelledby="all-projects-title">
                                    <h2 id="all-projects-title">{t("projectsPage.all")}</h2>
                                    <ProjectGrid projects={profile.projects} />
                                </section>
                            )}
                        </div>
                    </>
                )}
                <ProfileFooter />
            </div>
        </>
    )
}
