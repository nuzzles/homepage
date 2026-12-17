import { Link } from "react-router-dom"
import { PageMetadata } from "@/components/PageMetadata"
import { ProfileHeader } from "@/components/ProfileHeader"
import { ProfileFooter } from "@/components/ProfileFooter"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/hooks/useLanguage"
import { usePageAnchor } from "@/hooks/usePageAnchor"
import { useProfile } from "@/hooks/useProfile"
import { useProfileNavigation } from "@/hooks/useProfileNavigation"
import { MarkdownBody } from "@/components/MarkdownReadingLayout"

export function CompanyLetter({ source }: { source: string }) {
    usePageAnchor()
    const { t } = useLanguage()
    const { fullName } = useProfile()
    const { resume, howIWork } = useProfileNavigation()
    const [heading, ...lines] = source.trim().split(/\r?\n/)
    const title = heading.replace(/^#\s+/, "")
    const body = lines.join("\n").trim()
    const [opening] = body.split(/\n\s*\n/)

    return (
        <div className="profile-page portfolio-page">
            <PageMetadata title={`${title} | ${fullName}`} description={opening} type="article" noindex />
            <ProfileHeader current="none" englishOnly />
            <article className="px-[var(--page-gutter)] py-[var(--section-space)]" aria-labelledby="letter-title">
                <div className="about-prose mx-auto">
                    <h1 className="page-heading" id="letter-title">
                        <span className="marker-underline">{title}</span>
                    </h1>
                    <div className="mt-10 [&>p:first-child]:font-serif [&>p:first-child]:text-[length:var(--type-section)] [&>p:first-child]:leading-snug">
                        <MarkdownBody body={body} prefix="letter" />
                    </div>
                    <p className="font-semibold">{fullName}</p>
                    <div className="flex flex-wrap gap-2">
                        {resume && (
                            <Button asChild>
                                <Link to={resume}>{t("documentNavigation.seeResume")}</Link>
                            </Button>
                        )}
                        {howIWork && (
                            <Button asChild variant="ghost">
                                <Link to={howIWork}>{t("documentNavigation.seeHowIWork")}</Link>
                            </Button>
                        )}
                    </div>
                </div>
            </article>
            <ProfileFooter />
        </div>
    )
}
