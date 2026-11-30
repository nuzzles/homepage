import type { ReactNode } from "react"
import { Helmet } from "react-helmet-async"
import { getLanguageAlternates } from "@/i18n/languages"
import { stripLanguagePrefix } from "@/i18n/i18n"
import { useLanguage } from "@/hooks/useLanguage"

export function PageMetadata({
    title,
    description,
    ogDescription = description,
    twitterDescription = description,
    canonical,
    type = "website",
    noindex = false,
    children,
}: {
    title: string
    description: string
    ogDescription?: string
    twitterDescription?: string
    canonical?: string
    type?: "website" | "profile" | "article"
    noindex?: boolean
    children?: ReactNode
}) {
    const { t } = useLanguage()
    const url = canonical ? new URL(canonical) : null
    return (
        <Helmet>
            <title>{title}</title>
            <meta name="title" content={title} />
            <meta name="description" content={description} />
            <meta name="robots" content={noindex ? "noindex, follow" : "index, follow"} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={ogDescription} />
            <meta property="og:type" content={type} />
            <meta property="og:locale" content={t("meta.ogLocale")} />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={twitterDescription} />
            {url && <meta property="og:url" content={canonical} />}
            {url && <meta property="og:image" content={`${url.origin}/og-banner.png`} />}
            {url && <meta name="twitter:image" content={`${url.origin}/og-banner.png`} />}
            {canonical && !noindex && <link rel="canonical" href={canonical} />}
            {url &&
                !noindex &&
                getLanguageAlternates(url.origin, stripLanguagePrefix(url.pathname)).map(({ hreflang, href }) => (
                    <link key={hreflang} rel="alternate" hrefLang={hreflang} href={href} />
                ))}
            {children}
        </Helmet>
    )
}
