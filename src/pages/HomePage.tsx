import { useState, type ReactNode } from "react"
import { ExternalLink, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useHolidays } from "@/hooks/useHolidays"
import type { Holiday } from "@/holidays"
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

type Preview = { active: Holiday | undefined; controls: ReactNode; paused: boolean; isolated: boolean }
export const HomePage = ({ preview }: { preview?: Preview }) => {
    usePageAnchor()
    const { t, routePrefix, localizedPath } = useLanguage()
    const profile = useProfile()
    const hasLatestPosts = profile.id === "spencer"
    const [motionPaused, setMotionPaused] = useState(false)
    const paused = preview?.paused ?? motionPaused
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
                {active && (
                    <p className="holiday-banner" data-holiday={active}>
                        {active === "pink" ? (
                            <a href="https://www.bcrf.org/" target="_blank" rel="noopener noreferrer">
                                <span>
                                    {t("holiday.messages.pink")}&nbsp;
                                    <ExternalLink size={16} aria-hidden="true" />
                                </span>
                                <span className="sr-only">{t("navigation.newTab")}</span>
                            </a>
                        ) : (
                            t("holiday.messages." + active)
                        )}
                    </p>
                )}
                <section
                    className="profile-hero"
                    data-theme={active}
                    data-paused={paused}
                    data-isolated={preview?.isolated}
                >
                    {profile.id === "spencer" && <HeroBackground holiday={active} paused={paused} />}
                    {hasLatestPosts && !preview && (
                        <Button
                            className="hero-motion"
                            variant="ghost"
                            size="icon"
                            aria-label={t(paused ? "holiday.resumeMotion" : "holiday.pauseMotion")}
                            onClick={() => setMotionPaused(!motionPaused)}
                        >
                            {paused ? <Play /> : <Pause />}
                        </Button>
                    )}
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
                    <ProfilePortrait holiday={active} />
                </section>
                <ProfileActions />
                {hasLatestPosts && <LatestPosts />}
                <ProjectsSection />
                <ProfileFooter compact={!hasLatestPosts && !profile.projects?.length} />
            </article>
        </>
    )
}
