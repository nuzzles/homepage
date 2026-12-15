import type { ReactNode } from "react"
import { useHolidays, type Holiday } from "@/holidays"
import { HeroBackground } from "@/components/HeroBackground"
import { ProfileFooter } from "@/components/ProfileFooter"
import { Trans } from "react-i18next"
import { LatestPosts } from "@/components/LatestPosts"
import { PageMetadata } from "@/components/PageMetadata"
import { ProfileHeader } from "@/components/ProfileHeader"
import { ProfilePortrait } from "@/components/ProfilePortrait"
import { ProfileActions } from "@/components/ProfileActions"
import { ProfileBiography } from "@/components/ProfileBiography"
import { MarkerUnderline } from "@/components/MarkerUnderline"
import { ProjectsSection } from "@/components/ProjectsSection"
import { useLanguage } from "@/hooks/useLanguage"
import { useProfile } from "@/hooks/useProfile"
import { usePageAnchor } from "@/hooks/usePageAnchor"
import { getProfileHomePath } from "@/profiles"

type Preview = { active: Holiday[]; controls: ReactNode; paused: boolean; isolated: boolean }
export const HomePage = ({ preview }: { preview?: Preview }) => {
    usePageAnchor()
    const { t, routePrefix, localizedPath } = useLanguage()
    const profile = useProfile()
    const hasLatestPosts = profile.id === "spencer"
    const scheduled = useHolidays(hasLatestPosts && !preview)
    const active = preview?.active ?? scheduled
    const profileBaseUrl = profile.canonicalUrl
    const canonicalUrl = `${profileBaseUrl}${routePrefix}/`
    const base = getProfileHomePath(window.location.hostname, profile.id).replace(/\/$/, "")
    const meta = (key: string) => t(`${profile.metaKey}.${key}`)
    return (
        <>
            {preview ? (
                <PageMetadata noindex title={t("holiday.title")} description={t("holiday.description")} />
            ) : (
                <PageMetadata
                    title={meta("title")}
                    description={meta("description")}
                    ogDescription={meta("ogDescription")}
                    twitterDescription={meta("twitterDescription")}
                    canonical={canonicalUrl}
                    type="profile"
                >
                    <script type="application/ld+json">
                        {JSON.stringify({
                            "@context": "https://schema.org",
                            "@type": "Person",
                            name: profile.fullName,
                            url: canonicalUrl,
                            jobTitle: meta("jobTitle"),
                            description: meta("personDescription"),
                            image: `${profileBaseUrl}/og-banner.png`,
                            ...(profile.nationality ? { nationality: profile.nationality } : {}),
                            sameAs: profile.socials.map(({ href }) => href),
                        })}
                    </script>
                </PageMetadata>
            )}

            <article className="profile-page portfolio-page">
                <ProfileHeader />
                {preview?.controls}
                {active.map((name) => (
                    <p className="holiday-banner" data-holiday={name} key={name}>
                        {t("holiday.messages." + name)}
                    </p>
                ))}
                <section className="profile-hero" data-isolated={preview?.isolated}>
                    {profile.id === "spencer" && <HeroBackground holiday={active[0]} paused={preview?.paused} />}
                    <div className="hero-copy min-w-0">
                        <h1 className="hero-title">
                            <span>
                                <Trans
                                    t={t}
                                    i18nKey="home.greeting"
                                    values={{ name: profile.firstName }}
                                    components={{ highlight: <MarkerUnderline /> }}
                                />{" "}
                                <span className="greeting-wave" aria-hidden="true">
                                    👋
                                </span>
                            </span>
                        </h1>
                        <ProfileBiography />
                        {profile.about && (
                            <p className="about-link">
                                <Trans
                                    t={t}
                                    i18nKey="home.moreAbout"
                                    components={{ about: <a href={localizedPath(`${base}${profile.about.path}`)} /> }}
                                />
                            </p>
                        )}
                    </div>
                    <ProfilePortrait />
                </section>
                <ProfileActions />
                {hasLatestPosts && <LatestPosts />}
                <ProjectsSection />
                <ProfileFooter compact={!hasLatestPosts && !profile.projects?.length} />
            </article>
        </>
    )
}
