import { useEffect, useState } from "react"

type Painting = { title: string; image: string; alt: string }
const imageOrigins = new Set(["https://imbleau.art", "https://api.imbleau.art"])

export function DailyPainting() {
    const [painting, setPainting] = useState<Painting | null>(null)

    useEffect(() => {
        const controller = new AbortController()
        fetch("https://api.imbleau.art/today.json", { signal: controller.signal, credentials: "omit" })
            .then(async (response) => {
                if (!response.ok) return
                const { title, image, alt_text } = await response.json()
                if (typeof title !== "string" || !title.trim() || typeof image !== "string") return
                // Keep the dated JPEG paired with its title even if it loads after midnight UTC.
                const url = new URL(image)
                if (!imageOrigins.has(url.origin) || url.pathname !== "/today.jpg") return
                url.searchParams.set("size", "720")
                if (!controller.signal.aborted) {
                    setPainting({ title, image: url.href, alt: typeof alt_text === "string" ? alt_text : "" })
                }
            })
            .catch(() => {
                // The link in the credit remains available if the gallery is offline.
            })
        return () => controller.abort()
    }, [])

    if (!painting) return null
    return (
        <figure className="my-6 flex max-w-md flex-col items-center gap-2" lang="en">
            <img
                src={painting.image}
                alt={painting.alt}
                crossOrigin="anonymous"
                loading="lazy"
                className="max-h-112 max-w-full object-contain"
                onError={() => setPainting(null)}
            />
            <figcaption className="text-center text-base italic wrap-anywhere" dir="auto">
                {painting.title}
            </figcaption>
        </figure>
    )
}
