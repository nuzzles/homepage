export const languageMenuVariants = ["list", "cards", "tiles"] as const
export type LanguageMenuVariant = (typeof languageMenuVariants)[number]
export const languageButtonVariants = ["outline", "pill", "minimal", "globe", "code", "accent", "split"] as const
export type LanguageButtonVariant = (typeof languageButtonVariants)[number]
