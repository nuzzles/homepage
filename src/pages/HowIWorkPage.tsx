import { MarkdownReadingLayout } from "@/components/MarkdownReadingLayout"
import { ProfileHeader } from "@/components/ProfileHeader"
import { ProfileFooter } from "@/components/ProfileFooter"
import { howIWorkContent } from "@/content/how-i-work"
import { usePageAnchor } from "@/hooks/usePageAnchor"
import { PageMetadata } from "@/components/PageMetadata"
import { useLanguage } from "@/hooks/useLanguage"
import { ProfileDocumentLink } from "@/components/ProfileDocumentLink"
import { useProfile } from "@/hooks/useProfile"

export const HowIWorkPage = () => {
    usePageAnchor()
    const { t, language, routePrefix } = useLanguage()
    const profile = useProfile()
    const page = profile.howIWork
    if (!page) return null

    const canonicalUrl = `${profile.canonicalUrl}${routePrefix}${page.path}`
    const title = `${t(page.titleKey)} | ${profile.fullName}`

    const content = howIWorkContent(language)

    return (
        <>
            <PageMetadata title={title} description={t(page.descriptionKey)} canonical={canonicalUrl} type="article" />
            <div className="profile-page portfolio-page how-i-work-page">
                <ProfileHeader />
                <header className="about-banner">
                    <h1 id="how-i-work-title">{t(page.titleKey)}</h1>
                    <ProfileDocumentLink current="howIWork" />
                </header>
                <MarkdownReadingLayout {...content} labelledBy="how-i-work-title" />
                <ProfileFooter />
            </div>
        </>
    )
}
