import { DailyPainting } from "@/components/DailyPainting"
import { BiographyText } from "@/components/ProfileBiography"
import { MarkdownReadingLayout } from "@/components/MarkdownReadingLayout"
import { AfterHydration } from "@/components/AfterHydration"
import { ProfileFooter } from "@/components/ProfileFooter"
import { PageMetadata } from "@/components/PageMetadata"
import { Link } from "react-router-dom"
import { aboutContent } from "@/content/about"
import { ProfileHeader } from "@/components/ProfileHeader"
import { EmailDialog } from "@/components/EmailDialog"
import { Button } from "@/components/ui/button"
import { ExternalLink } from "lucide-react"
import { useLanguage } from "@/hooks/useLanguage"
import { getIdentityAccounts } from "@/profiles"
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
    const content = aboutContent(language)
    return (
        <div className="profile-page portfolio-page about-page">
            <PageMetadata title={title} description={t(page.descriptionKey)} canonical={canonical} />
            <ProfileHeader current="about" />
            <header className="about-banner">
                <h1>{t(page.titleKey)}</h1>
            </header>
            <MarkdownReadingLayout
                {...content}
                introductionId="status"
                components={{
                    p: ({ children }) => {
                        if (typeof children === "string" && children.endsWith("::biography"))
                            return (
                                <p>
                                    {children.slice(0, -"::biography".length)}
                                    <BiographyText />
                                </p>
                            )
                        if (children === "::portrait")
                            return (
                                <figure className="my-6 flex w-fit flex-col items-center gap-2">
                                    <img
                                        src={profile.image}
                                        srcSet={profile.imageSrcSet}
                                        sizes="160px"
                                        width={160}
                                        height={160}
                                        className="rounded-full"
                                        alt=""
                                    />
                                    <figcaption className="text-sm text-muted-foreground">
                                        {profile.fullName}
                                    </figcaption>
                                </figure>
                            )
                        if (children === "::painting") return <DailyPainting />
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
                        if (href === "blog") return <a href={navigation.blog ?? "/blog/"}>{children}</a>
                        if (href === "how-i-work" && navigation.howIWork)
                            return <Link to={navigation.howIWork}>{children}</Link>
                        return (
                            <a href={href} target="_blank" rel="noopener noreferrer">
                                {children}
                            </a>
                        )
                    },
                }}
            />
            <AfterHydration>
                <ProfileFooter />
            </AfterHydration>
        </div>
    )
}
