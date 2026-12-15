import { useContext } from "react"
import { BlogChromeContext } from "@/blog/chrome-context"
import { useLanguage } from "@/hooks/useLanguage"
import { useProfile } from "@/hooks/useProfile"
import { getProfileHomePath, getSpencerBlogPath, isProfileId } from "@/profiles"
import { getConfiguredSite } from "@/site"

export function useProfileNavigation() {
    const { localizedPath } = useLanguage()
    const profile = useProfile()
    const blogLocation = useContext(BlogChromeContext)
    const site = blogLocation || typeof document === "undefined" ? null : getConfiguredSite()
    // Standalone Spencer builds use the same root-relative paths during prerender and preview.
    const hostname =
        typeof window === "undefined" || (import.meta.env.PROD && site === "spencer") ? "" : window.location.hostname
    const base = (blogLocation?.homepageURL ?? getProfileHomePath(hostname, profile.id)).replace(/\/$/, "")
    const resumePath = localizedPath(`${base}/resume`)
    return {
        resumePath,
        home: localizedPath(base || "/"),
        about: profile.about ? localizedPath(`${base}${profile.about.path}`) : null,
        projects: profile.projectsPage ? localizedPath(`${base}${profile.projectsPage.path}`) : null,
        readingList: profile.readingList ? localizedPath(`${base}${profile.readingList.path}`) : null,
        resume: profile.resume ? resumePath : null,
        howIWork:
            profile.id === "spencer" && profile.howIWork ? localizedPath(`${base}${profile.howIWork.path}`) : null,
        blog:
            blogLocation?.blogURL ??
            (profile.id === "spencer" ? getSpencerBlogPath(hostname, isProfileId(site) ? site : null) : null),
        reloadDocument: Boolean(blogLocation),
    }
}
