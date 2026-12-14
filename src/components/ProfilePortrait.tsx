import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useLanguage } from "@/hooks/useLanguage"
import { useProfile } from "@/hooks/useProfile"
import { getProfile, PROFILE_HERO_IMAGE_SIZES, type ProfileConfig } from "@/profiles"

type Illustration = NonNullable<ProfileConfig["heroIllustration"]>
type Person = keyof Illustration["waves"]

function PortraitWave({ src }: { src: string }) {
    const [ready, setReady] = useState(false)
    return (
        <span className="portrait-wave" data-ready={ready} aria-hidden="true">
            <img src={src} alt="" onLoad={() => setReady(true)} />
        </span>
    )
}

function CouplePortrait({ illustration }: { illustration: Illustration }) {
    const { t } = useLanguage()
    const [active, setActive] = useState<Person | null>(null)
    const [wave, setWave] = useState<Person | null>(null)

    function greet(person: Person) {
        setActive(person)
        setWave(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? null : person)
    }

    return (
        <figure className="profile-portrait portrait-illustration">
            <div className="portrait-art" data-wave={wave} onAnimationEnd={() => setWave(null)}>
                <img
                    src={illustration.src}
                    alt={t(illustration.altKey)}
                    width={1200}
                    height={840}
                    fetchPriority="high"
                />
                {wave && <PortraitWave key={wave} src={illustration.waves[wave]} />}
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
                            <TooltipContent collisionPadding={8}>{name}</TooltipContent>
                        </Tooltip>
                    )
                })}
            </TooltipProvider>
        </figure>
    )
}

export const ProfilePortrait = () => {
    const profile = useProfile()
    if (profile.heroIllustration) return <CouplePortrait illustration={profile.heroIllustration} />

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
