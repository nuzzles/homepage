import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { ImageOff } from "lucide-react"

type Painting = { title: string; image: string; alt: string }
const imageOrigins = new Set(["https://imbleau.art", "https://api.imbleau.art"])

export function DailyPainting() {
    const { t } = useTranslation()
    const [painting, setPainting] = useState<Painting | "loading" | "unavailable">("loading")

    useEffect(() => {
        const controller = new AbortController()
        fetch("https://api.imbleau.art/today.json", { signal: controller.signal, credentials: "omit" })
            .then(async (response) => {
                if (!response.ok) throw new Error("Daily painting unavailable")
                const { title, image, alt_text } = await response.json()
                if (typeof title !== "string" || !title.trim() || typeof image !== "string") {
                    throw new Error("Invalid painting details")
                }
                // Keep the dated JPEG paired with its title even if it loads after midnight UTC.
                const url = new URL(image)
                if (!imageOrigins.has(url.origin) || url.pathname !== "/today.jpg") {
                    throw new Error("Invalid painting URL")
                }
                url.searchParams.set("size", "720")
                if (!controller.signal.aborted) {
                    setPainting({ title, image: url.href, alt: typeof alt_text === "string" ? alt_text : "" })
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) setPainting("unavailable")
            })
        return () => controller.abort()
    }, [])

    if (painting === "loading") return null
    if (painting === "unavailable")
        return (
            <div
                role="status"
                className="my-6 flex w-fit max-w-full items-center gap-2 rounded-sm bg-muted/50 px-3 py-2 text-sm text-muted-foreground"
            >
                <ImageOff aria-hidden="true" className="size-4 shrink-0" />
                {t("aboutPage.credit.paintingUnavailable")}
            </div>
        )
    return (
        <figure className="my-6 flex max-w-md flex-col items-center gap-2" lang="en">
            <img
                src={painting.image}
                alt={painting.alt}
                crossOrigin="anonymous"
                loading="lazy"
                className="max-h-112 max-w-full object-contain"
                onError={() => setPainting("unavailable")}
            />
            <figcaption className="text-center text-base italic wrap-anywhere" dir="auto">
                {painting.title}
            </figcaption>
        </figure>
    )
}
