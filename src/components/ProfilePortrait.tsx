import { useLanguage } from "@/hooks/useLanguage"
import { useProfile } from "@/hooks/useProfile"
import { PROFILE_HERO_IMAGE_SIZES } from "@/profiles"
export const ProfilePortrait = () => {
    const profile = useProfile()
    const { t } = useLanguage()
    const illustration = profile.heroIllustration
    if (illustration) {
        return (
            <figure className="profile-portrait portrait-illustration">
                <img
                    src={illustration.src}
                    alt={t(illustration.altKey)}
                    width={1200}
                    height={840}
                    fetchPriority="high"
                />
            </figure>
        )
    }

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
