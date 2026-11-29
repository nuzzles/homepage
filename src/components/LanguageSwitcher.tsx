import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Check, ChevronDown, Globe2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import { useLanguage } from "@/hooks/useLanguage"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
    languageMenuVariants,
    languageButtonVariants,
    type LanguageMenuVariant,
    type LanguageButtonVariant,
} from "./language-switcher-options"

const languages = [
    { code: "en", label: "English" },
    { code: "fr", label: "Français" },
    { code: "fa", label: "فارسی" },
] as const

export const LanguageSwitcher = ({
    englishOnly = false,
    variant,
    buttonVariant,
}: {
    englishOnly?: boolean
    variant?: LanguageMenuVariant
    buttonVariant?: LanguageButtonVariant
}) => {
    const { t, language, languageHref, rememberLanguage } = useLanguage()
    const [searchParams] = useSearchParams()
    const previewVariant = import.meta.env.DEV ? searchParams.get("languageMenu") : null
    const menuVariant = variant ?? languageMenuVariants.find((candidate) => candidate === previewVariant) ?? "list"
    const previewButton = import.meta.env.DEV ? searchParams.get("languageButton") : null
    const buttonStyle =
        buttonVariant ?? languageButtonVariants.find((candidate) => candidate === previewButton) ?? "outline"
    const [hintOpen, setHintOpen] = useState(false)
    const selected = languages.find(({ code }) => code === language) ?? languages[0]
    if (englishOnly) {
        return (
            <TooltipProvider delayDuration={200}>
                <Tooltip open={hintOpen} onOpenChange={setHintOpen}>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            className="language-trigger ms-auto shrink-0 rounded-none px-3"
                            aria-label="English Only"
                            onClick={(event) => {
                                event.preventDefault()
                                setHintOpen((open) => !open)
                            }}
                        >
                            <Globe2 aria-hidden="true" />
                            <span className="language-label hidden md:inline">English</span>
                            <X aria-hidden="true" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent collisionPadding={16}>English Only</TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )
    }
    return (
        <DropdownMenu dir={language === "fa" ? "rtl" : "ltr"} modal={false}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className={`language-trigger language-trigger--${buttonStyle} ms-auto shrink-0 rounded-none px-3`}
                    aria-label={t("languageSwitcher.label")}
                >
                    {!["minimal", "code"].includes(buttonStyle) && <Globe2 aria-hidden="true" />}
                    {buttonStyle !== "globe" && (
                        <span className={`language-label ${buttonStyle === "outline" ? "hidden md:inline" : ""}`}>
                            {buttonStyle === "code" ? selected.code.toUpperCase() : selected.label}
                        </span>
                    )}
                    {buttonStyle !== "globe" && <ChevronDown className="language-chevron" aria-hidden="true" />}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className={`language-menu language-menu--${menuVariant} rounded-none`}
                sideOffset={8}
                collisionPadding={20}
                aria-label={t("languageSwitcher.label")}
                onKeyDown={(event) => {
                    if (menuVariant !== "tiles" || !["ArrowLeft", "ArrowRight"].includes(event.key)) return
                    event.preventDefault()
                    const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')]
                    const current = items.indexOf(document.activeElement as HTMLElement)
                    const forward = (event.key === "ArrowRight") !== (language === "fa")
                    items[(current + (forward ? 1 : -1) + items.length) % items.length]?.focus()
                }}
            >
                <DropdownMenuLabel className="language-menu-title">{t("languageSwitcher.title")}</DropdownMenuLabel>
                <div className="language-options">
                    {languages.map(({ code, label }) => (
                        <DropdownMenuItem key={code} className="language-option rounded-none" asChild>
                            <a
                                href={languageHref(code)}
                                hrefLang={code}
                                lang={code}
                                aria-current={code === language ? "true" : undefined}
                                onClick={() => rememberLanguage(code)}
                            >
                                {menuVariant === "tiles" && (
                                    <span className="language-glyph" lang="en" dir="ltr" aria-hidden="true">
                                        {code.toUpperCase()}
                                    </span>
                                )}
                                <span className="language-option-copy">
                                    <span className="language-label" dir={code === "fa" ? "rtl" : "ltr"}>
                                        {label}
                                    </span>
                                    {menuVariant === "cards" && (
                                        <span className="language-option-description" lang={language}>
                                            {t(`languageSwitcher.names.${code}`)}
                                        </span>
                                    )}
                                </span>
                                {code === language && <Check className="language-check" aria-hidden="true" />}
                            </a>
                        </DropdownMenuItem>
                    ))}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
