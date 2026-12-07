import { useState } from "react"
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

const languages = [
    { code: "en", label: "English" },
    { code: "fr", label: "Français" },
    { code: "fa", label: "فارسی" },
] as const

export const LanguageSwitcher = ({ englishOnly = false }: { englishOnly?: boolean }) => {
    const { t, language, languageHref, rememberLanguage } = useLanguage()
    const [hintOpen, setHintOpen] = useState(false)
    const [inputMethod, setInputMethod] = useState<"pointer" | "keyboard">("pointer")
    const selected = languages.find(({ code }) => code === language) ?? languages[0]
    if (englishOnly) {
        return (
            <TooltipProvider delayDuration={200}>
                <Tooltip open={hintOpen} onOpenChange={setHintOpen}>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            className="language-trigger ms-auto shrink-0 px-3"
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
                    className="language-trigger ms-auto shrink-0 px-3"
                    aria-label={`${t("languageSwitcher.label")} ${selected.label}`}
                    onPointerDown={() => setInputMethod("pointer")}
                    onKeyDown={() => setInputMethod("keyboard")}
                >
                    <Globe2 aria-hidden="true" />
                    <span className="language-label hidden md:inline">{selected.label}</span>
                    <ChevronDown className="language-chevron" aria-hidden="true" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="language-menu"
                sideOffset={8}
                collisionPadding={20}
                aria-label={t("languageSwitcher.label")}
                data-input-method={inputMethod}
                onPointerMove={() => setInputMethod("pointer")}
                onKeyDownCapture={() => setInputMethod("keyboard")}
                onKeyDown={(event) => {
                    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return
                    event.preventDefault()
                    const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')]
                    const current = items.indexOf(document.activeElement as HTMLElement)
                    const forward = (event.key === "ArrowRight") !== (language === "fa")
                    const next =
                        current < 0
                            ? forward
                                ? 0
                                : items.length - 1
                            : (current + (forward ? 1 : -1) + items.length) % items.length
                    items[next]?.focus()
                }}
            >
                <DropdownMenuLabel className="language-menu-title">{t("languageSwitcher.title")}</DropdownMenuLabel>
                <div className="language-options">
                    {languages.map(({ code, label }) => (
                        <DropdownMenuItem key={code} className="language-option" asChild>
                            <a
                                href={languageHref(code)}
                                hrefLang={code}
                                lang={code}
                                aria-current={code === language ? "true" : undefined}
                                onClick={() => rememberLanguage(code)}
                            >
                                <span className="language-glyph" lang="en" dir="ltr" aria-hidden="true">
                                    {code.toUpperCase()}
                                </span>
                                <span className="language-label" dir={code === "fa" ? "rtl" : "ltr"}>
                                    {label}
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
