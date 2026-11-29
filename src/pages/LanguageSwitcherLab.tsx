import { Helmet } from "react-helmet-async"
import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { languageMenuVariants, languageButtonVariants } from "@/components/language-switcher-options"
import { ProfileHeader } from "@/components/ProfileHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/hooks/useLanguage"
import { useProfileNavigation } from "@/hooks/useProfileNavigation"
import "./language-switcher-lab.css"

export default function LanguageSwitcherLab() {
    const { t } = useLanguage()
    const { home } = useProfileNavigation()
    return (
        <div className="profile-page portfolio-page language-lab">
            <Helmet>
                <title>{t("languageLab.title")}</title>
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>
            <ProfileHeader current="none" />
            <header className="language-lab-intro">
                <p>{t("languageLab.eyebrow")}</p>
                <h1>{t("languageLab.title")}</h1>
                <p>{t("languageLab.description")}</p>
            </header>
            <h2 className="language-lab-section-title">{t("languageLab.buttonsTitle")}</h2>
            <div className="language-lab-options">
                {languageButtonVariants.map((buttonVariant, index) => (
                    <Card className="language-lab-card" key={buttonVariant}>
                        <div className="language-lab-card-heading">
                            <span className="language-lab-number" aria-hidden="true">
                                {index + 1}
                            </span>
                            <h3>{t(`languageLab.${buttonVariant}.title`)}</h3>
                        </div>
                        <p>{t(`languageLab.${buttonVariant}.description`)}</p>
                        <div
                            className="language-lab-stage language-lab-stage--button"
                            data-button-variant={buttonVariant}
                        >
                            <div className="language-lab-bar">
                                <LanguageSwitcher variant="tiles" buttonVariant={buttonVariant} />
                            </div>
                        </div>
                        <Button asChild variant="outline" className="language-lab-try">
                            <Link to={`${home}?languageMenu=tiles&languageButton=${buttonVariant}`}>
                                {t("languageLab.tryHeader")}
                                <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
                            </Link>
                        </Button>
                    </Card>
                ))}
            </div>
            <h2 className="language-lab-section-title">{t("languageLab.menusTitle")}</h2>
            <div className="language-lab-options">
                {languageMenuVariants.map((variant, index) => (
                    <Card className="language-lab-card" key={variant}>
                        <div className="language-lab-card-heading">
                            <span className="language-lab-number" aria-hidden="true">
                                {index + 1}
                            </span>
                            <h3>{t(`languageLab.${variant}.title`)}</h3>
                        </div>
                        <p>{t(`languageLab.${variant}.description`)}</p>
                        <div className="language-lab-stage" data-variant={variant}>
                            <div className="language-lab-bar">
                                <span>{t("languageSwitcher.title")}</span>
                                <LanguageSwitcher variant={variant} />
                            </div>
                        </div>
                        <Button asChild variant="outline" className="language-lab-try">
                            <Link to={`${home}?languageMenu=${variant}`}>
                                {t("languageLab.tryHeader")}
                                <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
                            </Link>
                        </Button>
                    </Card>
                ))}
            </div>
        </div>
    )
}
