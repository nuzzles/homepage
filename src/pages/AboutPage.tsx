import { MarkdownReadingLayout } from "@/components/MarkdownReadingLayout"
import { ProfileFooter } from "@/components/ProfileFooter"
import { PageMetadata } from "@/components/PageMetadata"
import { Link } from "react-router-dom"
import { aboutSections } from "@/content/about"
import { ProfileHeader } from "@/components/ProfileHeader"
import { EmailDialog } from "@/components/EmailDialog"
import { Button } from "@/components/ui/button"
import { ExternalLink } from "lucide-react"
import { ProfileBiography } from "@/components/ProfileBiography"
import { useLanguage } from "@/hooks/useLanguage"
import { getIdentityAccounts, getProfile, getProfileHostname, isLocalProfileHostname } from "@/profiles"
import { useProfile } from "@/hooks/useProfile"
import { useProfileNavigation } from "@/hooks/useProfileNavigation"
import { usePageAnchor } from "@/hooks/usePageAnchor"

export const AboutPage = () => {
    usePageAnchor()
    const { t, language, routePrefix } = useLanguage()
    const profile = useProfile()
    const navigation = useProfileNavigation()
    const page = profile.about
    if (!page) return null
    const title = `${t(page.titleKey)} | ${profile.fullName}`
    const canonical = `${profile.canonicalUrl}${routePrefix}${page.path}`
    const sections = aboutSections(language)
    return (
        <div className="profile-page portfolio-page about-page">
            <PageMetadata title={title} description={t(page.descriptionKey)} canonical={canonical} />
            <ProfileHeader current="about" />
            <header className="about-banner">
                <h1>{t(page.titleKey)}</h1>
            </header>
            <MarkdownReadingLayout
                sections={sections}
                components={{
                    p: ({ children }) => {
                        if (children === "::biography") return <ProfileBiography />
                        if (children === "::identity")
                            return (
                                <table className="identity-table">
                                    <caption className="sr-only">{t("aboutPage.identity.title")}</caption>
                                    <thead>
                                        <tr>
                                            <th scope="col">{t("aboutPage.identity.platform")}</th>
                                            <th scope="col">{t("aboutPage.identity.account")}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <th scope="row">{t("home.revealEmail")}</th>
                                            <td>
                                                <EmailDialog encodedEmail={profile.encodedEmail}>
                                                    <Button variant="link" className="identity-email-trigger">
                                                        {t("aboutPage.identity.revealEmail")}
                                                    </Button>
                                                </EmailDialog>
                                            </td>
                                        </tr>
                                        {getIdentityAccounts(profile).map(({ label, href, account }) => (
                                            <tr key={href}>
                                                <th scope="row">{label}</th>
                                                <td>
                                                    <a
                                                        className="identity-account-link"
                                                        href={href}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        dir="ltr"
                                                    >
                                                        <span>{account}</span>
                                                        <ExternalLink
                                                            aria-hidden="true"
                                                            className="external-link-icon"
                                                        />
                                                    </a>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )
                        return <p>{children}</p>
                    },
                    a: ({ href, children }) => {
                        if (href === "projects" && navigation.projects)
                            return <Link to={navigation.projects}>{children}</Link>
                        if (href === "how-i-work" && navigation.howIWork)
                            return <Link to={navigation.howIWork}>{children}</Link>
                        if (href === "sara") {
                            if (isLocalProfileHostname(window.location.hostname))
                                return <Link to={`${routePrefix}/sara`}>{children}</Link>
                            const host =
                                getProfileHostname(window.location.hostname, "sara") ??
                                getProfile("sara").hostnames.prod
                            href = `https://${host}${routePrefix || "/"}`
                        }
                        if (href === "blog") return <a href={navigation.blog ?? "/blog/"}>{children}</a>
                        return (
                            <a href={href} target="_blank" rel="noopener noreferrer">
                                {children}
                            </a>
                        )
                    },
                }}
            />
            <ProfileFooter />
        </div>
    )
}
