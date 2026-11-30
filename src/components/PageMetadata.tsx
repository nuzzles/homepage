import { useLayoutEffect, type ReactNode } from "react"
import { Helmet } from "react-helmet-async"
import { languageConfig } from "@/i18n/languages"
import { useLanguage } from "@/hooks/useLanguage"

// React 19 hoists metadata, but does not replace the static Vite fallback tags.
// Remove only those tagged fallbacks after the page's metadata has been committed.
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
    const route = url?.pathname.replace(/^\/(en|fr|fa)(?=\/|$)/, "") || "/"

    useLayoutEffect(() => {
        document.head.querySelectorAll("[data-page-metadata]").forEach((node) => node.remove())
    }, [])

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
                Object.values(languageConfig).map(({ urlPrefix, hreflang }) => (
                    <link
                        key={hreflang}
                        rel="alternate"
                        hrefLang={hreflang}
                        href={`${url.origin}${urlPrefix}${route}`}
                    />
                ))}
            {url && !noindex && <link rel="alternate" hrefLang="x-default" href={`${url.origin}${route}`} />}
            {children}
        </Helmet>
    )
}
