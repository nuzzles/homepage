import { portraitSizes, portraitSources } from "@/portraitImage"
import type { Holiday } from "@/holidays"
import { advance, greetHand, idle, pose } from "./portraitMotion"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useLanguage } from "@/hooks/useLanguage"
import { useProfile } from "@/hooks/useProfile"
import { getProfile, PROFILE_HERO_IMAGE_SIZES, type ProfileConfig } from "@/profiles"

type Illustration = NonNullable<ProfileConfig["heroIllustration"]>
type Person = keyof Illustration["waves"]

function PortraitWave({ src, person, selected }: { src: string; person: Person; selected: boolean }) {
    const [ready, setReady] = useState(false)
    const [moving, setMoving] = useState(false)
    const motion = useRef(idle)
    const image = useRef<HTMLImageElement>(null)
    const visible = selected || moving

    useEffect(() => {
        if (!ready || !visible) return
        if (selected) motion.current = greetHand(motion.current)
        if (motion.current.phase === "idle") return
        setMoving(true)
        let last = performance.now()
        let request: number
        function tick(now: number) {
            const dt = Math.max(0, now - last)
            last = now
            motion.current = advance(motion.current, dt, selected)
            if (image.current) {
                // The 9 × 9 sheet uses the still's native resolution for each arm.
                const frame = pose(motion.current)
                image.current.style.left = -100 * (frame % 9) + "%"
                image.current.style.top = -100 * Math.floor(frame / 9) + "%"
            }
            if (motion.current.phase === "idle") {
                setMoving(false)
                return
            }
            request = requestAnimationFrame(tick)
        }
        request = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(request)
    }, [selected, ready, visible])

    if (!visible && !ready) return null
    return (
        <span className="portrait-wave" data-hand={person} data-moving={moving} aria-hidden="true">
            <img ref={image} src={src} alt="" onLoad={() => setReady(true)} />
        </span>
    )
}

function CouplePortrait({ illustration, holiday }: { illustration: Illustration; holiday?: Holiday }) {
    const { t } = useLanguage()
    const [active, setActive] = useState<Person | null>(null)
    const [reduced, setReduced] = useState(false)
    useEffect(() => {
        const media = window.matchMedia?.("(prefers-reduced-motion: reduce)")
        const update = () => setReduced(media?.matches ?? false)
        update()
        media?.addEventListener?.("change", update)
        return () => media?.removeEventListener?.("change", update)
    }, [])

    const src = (holiday && illustration.seasonal?.[holiday]) ?? illustration.src

    function greet(person: Person) {
        setActive(person)
        setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false)
    }

    return (
        <figure className="profile-portrait portrait-illustration">
            <div className="portrait-art">
                <img
                    src={src}
                    srcSet={portraitSources(src)}
                    sizes={portraitSizes}
                    alt={t(illustration.altKey)}
                    width={1200}
                    height={holiday === "christmas" ? 960 : 840}
                    fetchPriority="high"
                />
                {!reduced &&
                    (["spencer", "sara"] as const).map((person) => (
                        <PortraitWave
                            key={person}
                            src={illustration.waves[person]}
                            person={person}
                            selected={active === person}
                        />
                    ))}
                <svg className="portrait-burst" viewBox="0 0 100 100" aria-hidden="true">
                    <path pathLength="1" d="M39 40Q25 23 9 22" />
                    <path pathLength="1" d="M46 34Q42 20 48 4" />
                    <path pathLength="1" d="M61 36Q68 23 82 15" />
                    <path pathLength="1" d="M66 47Q88 40 96 51" />
                    <path pathLength="1" d="M57 64Q63 82 78 87" />
                    <path pathLength="1" d="M42 63Q40 74 31 79" />
                    <path pathLength="1" d="M33 55Q13 53 4 65" />
                </svg>
                <span className="portrait-heart" aria-hidden="true" />
                <span className="portrait-glint" aria-hidden="true" />
                <span className="portrait-glint" aria-hidden="true" />
            </div>
            <TooltipProvider delayDuration={0} disableHoverableContent>
                {(["spencer", "sara"] as const).map((person) => {
                    const name = getProfile(person).firstName
                    return (
                        <Tooltip
                            key={person}
                            open={active === person}
                            onOpenChange={(open) => {
                                if (open) greet(person)
                                else setActive((current) => (current === person ? null : current))
                            }}
                        >
                            <TooltipTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="portrait-person"
                                    data-person={person}
                                    aria-label={t("home.wave", { name })}
                                    onPointerEnter={(event) => {
                                        if (event.pointerType !== "touch") greet(person)
                                    }}
                                    onClick={(event) => {
                                        event.preventDefault()
                                        greet(person)
                                    }}
                                />
                            </TooltipTrigger>
                            <TooltipContent
                                className="border-primary bg-primary text-primary-foreground"
                                collisionPadding={8}
                            >
                                {name}
                            </TooltipContent>
                        </Tooltip>
                    )
                })}
            </TooltipProvider>
        </figure>
    )
}

export const ProfilePortrait = ({ holiday }: { holiday?: Holiday }) => {
    const profile = useProfile()
    if (profile.heroIllustration) return <CouplePortrait illustration={profile.heroIllustration} holiday={holiday} />

    return (
        <figure className="profile-portrait">
            <div className="portrait-photo">
                <img
                    alt={profile.fullName}
                    src={profile.image}
                    srcSet={profile.imageSrcSet}
                    sizes={PROFILE_HERO_IMAGE_SIZES}
                    fetchPriority="high"
                    loading="eager"
                />
            </div>
        </figure>
    )
}
