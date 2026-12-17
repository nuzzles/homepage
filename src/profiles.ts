import type { Holiday } from "./holidays.ts"
import rawConfig from "../profiles.json" with { type: "json" }

export type SocialKind = "linkedin" | "github"
export type DeploymentEnvironment = "dev" | "stg" | "prod"

export interface SocialLink {
    kind: SocialKind
    label: string
    href: string
}

export interface ResumeConfig {
    pdfUrl: string
    embedUrl: string
    downloadFilename: string
    lastModified: string
}

export interface StaticProfileMeta {
    description: string
    twitterDescription: string
    keywords: string
    noscriptRole: string
    twitterHandle?: string
    mastodonUrl?: string
}

export interface ProfilePageConfig {
    path: `/${string}`
    titleKey: string
    descriptionKey: string
    lastModified: string
}

export interface ProjectConfig {
    id: string
    name: string
    nameKey?: string
    href: string
    descriptionKey: string
    feature?: {
        slug: string
        image: string
        imageSrcSet?: string
        imageAltKey: string
        lastModified: string
        links?: readonly ProjectLinkConfig[]
        videos?: readonly ProjectVideoConfig[]
        carousels?: Readonly<Record<string, ProjectCarouselConfig>>
    }
}

export interface ProjectCarouselConfig {
    labelKey: string
    imageFit?: "cover" | "contain"
    images: readonly { src: string; altKey: string }[]
}

export function sortProjectsByName(projects: readonly ProjectConfig[] = []): ProjectConfig[] {
    return [...projects].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }))
}

export interface ProjectVideoConfig {
    id: string
    youtubeId: string
    titleKey: string
    startSeconds?: number
}

export interface ProjectLinkConfig {
    kind: "source" | "crates" | "pressRelease"
    href: string
}

export interface ProfileConfig {
    firstName: string
    fullName: string
    footerBackToTop: boolean
    primaryInfrastructure?: boolean
    hostnames: Record<DeploymentEnvironment, string>
    heroIllustration?: {
        seasonal?: Partial<Record<Holiday, string>>
        src: string
        altKey: string
        waves: Record<"spencer" | "sara", string>
    }
    image: string
    imageSrcSet: string
    encodedEmail: string
    roleKey: string
    stickerKey: string
    metaKey: string
    nationality?: string
    calendlyUrl?: string
    staticMeta: StaticProfileMeta
    lastModified: string
    howIWork?: ProfilePageConfig
    projectsPage?: ProfilePageConfig
    designLetter?: Pick<ProfilePageConfig, "path">
    developerLetter?: Pick<ProfilePageConfig, "path">
    holidayPreview?: Pick<ProfilePageConfig, "path">
    readingList?: ProfilePageConfig
    about?: ProfilePageConfig
    projects?: readonly ProjectConfig[]
    resume: ResumeConfig | null
    socials: readonly SocialLink[]
}

export function getIdentityAccounts(profile: ProfileConfig) {
    const accounts = profile.socials.map(({ kind, label, href }) => {
        const path = new URL(href).pathname.replace(/\/$/, "")
        return { label, href, account: kind === "github" ? `@${path.split("/").at(-1)}` : path }
    })
    if (profile.calendlyUrl) {
        const href = profile.calendlyUrl
        accounts.unshift({ label: "Calendly", href, account: new URL(href).pathname.split("/")[1] })
    }
    return accounts
}

const config = rawConfig as Record<keyof typeof rawConfig, ProfileConfig>

export type ProfileId = keyof typeof config

export const PROFILE_CONFIG: Readonly<Record<ProfileId, ProfileConfig>> = config
export const PROFILE_IDS = Object.keys(config) as ProfileId[]
export const PROFILE_ENTRIES = PROFILE_IDS.map((id) => ({ id, ...PROFILE_CONFIG[id] }))
export const PROFILE_CARD_IMAGE_SIZES = "(max-width: 599px) calc((100vw - 28px) / 2), 350px"
export const PROFILE_HERO_IMAGE_SIZES = "(max-width: 319px) calc(100vw - 40px), (max-width: 767px) 280px, 320px"

const SELECTOR_HOSTNAMES: Record<DeploymentEnvironment, string> = {
    dev: "dev.imbleau.com",
    stg: "stg.imbleau.com",
    prod: "imbleau.com",
}
const SELECTOR_HOSTNAME = /^(?:(dev|stg)\.)?imbleau\.com$/i

export function isProfileId(value: unknown): value is ProfileId {
    return typeof value === "string" && Object.hasOwn(config, value)
}

export function getProfile(profile: ProfileId): ProfileConfig {
    return PROFILE_CONFIG[profile]
}

export function isLocalProfileHostname(hostname: string): boolean {
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1"
}

function getProfileHostMatch(hostname: string): { profile: ProfileId; environment: DeploymentEnvironment } | null {
    const normalizedHostname = hostname.toLowerCase()

    for (const profile of PROFILE_IDS) {
        for (const environment of ["dev", "stg", "prod"] as const) {
            if (normalizedHostname === PROFILE_CONFIG[profile].hostnames[environment].toLowerCase()) {
                return { profile, environment }
            }
        }
    }

    return null
}

export function getProfileFromHostname(hostname: string): ProfileId | null {
    return getProfileHostMatch(hostname)?.profile ?? null
}

export function getActiveProfile(hostname: string): ProfileId | null {
    return getProfileFromHostname(hostname)
}

export function profileHasResume(profile: ProfileId): boolean {
    return PROFILE_CONFIG[profile].resume !== null
}

// Spencer owns the only blog. Joint local previews namespace his routes.
export function getSpencerBlogPath(hostname: string, configuredProfile: ProfileId | null): string {
    return isLocalProfileHostname(hostname) && configuredProfile === null ? "/spencer/blog/" : "/blog/"
}

export function getProfileHomePath(hostname: string, profile: ProfileId): string {
    return isLocalProfileHostname(hostname) ? `/${profile}` : "/"
}

export function getProfileHostname(hostname: string, profile: ProfileId): string | null {
    const profileMatch = getProfileHostMatch(hostname)
    const selectorMatch = SELECTOR_HOSTNAME.exec(hostname)
    if (!profileMatch && !selectorMatch) return null

    const environment = profileMatch?.environment ?? selectorMatch?.[1]?.toLowerCase() ?? "prod"
    return PROFILE_CONFIG[profile].hostnames[environment as DeploymentEnvironment]
}

export function getProfileSwitchUrl(currentHref: string, profile: ProfileId): string | null {
    const nextUrl = new URL(currentHref)
    const nextHostname = getProfileHostname(nextUrl.hostname, profile)
    if (!nextHostname) return null

    nextUrl.hostname = nextHostname
    return nextUrl.toString()
}

export function getSelectorUrl(currentHref: string, pathname: string): string | null {
    const nextUrl = new URL(currentHref)
    const profileMatch = getProfileHostMatch(nextUrl.hostname)
    if (!profileMatch) return null

    nextUrl.hostname = SELECTOR_HOSTNAMES[profileMatch.environment]
    nextUrl.pathname = pathname
    nextUrl.search = ""
    nextUrl.hash = ""
    return nextUrl.toString()
}

export function getCanonicalProfileUrl(profile: ProfileId): string {
    return `https://${PROFILE_CONFIG[profile].hostnames.prod}`
}
