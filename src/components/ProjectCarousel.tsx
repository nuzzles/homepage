import "./ProjectCarousel.css"
import { useLanguage } from "@/hooks/useLanguage"
import type { ProjectCarouselConfig } from "@/profiles"
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react"
import { ArrowLeft, ArrowRight, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog"
import { getDir, getHtmlLang } from "@/i18n/i18n"

const TRANSITION_DURATION_MS = 250
const WHEEL_THRESHOLD_PX = 36
const WHEEL_GESTURE_IDLE_MS = 180
const WHEEL_NEW_IMPULSE_PX = 12

export const ProjectCarousel = ({ images, labelKey, imageFit = "cover" }: ProjectCarouselConfig) => {
    const { t, language } = useLanguage()
    const slides = images.map(({ src, altKey }) => ({
        src,
        alt: t(altKey),
    }))
    const label = t(labelKey)
    const [activeIndex, setActiveIndex] = useState(0)
    const [stepDuration, setStepDuration] = useState(TRANSITION_DURATION_MS)
    const stepTimer = useRef<number | null>(null)
    const carouselRef = useRef<HTMLDivElement>(null)
    const [viewerIndex, setViewerIndex] = useState<number | null>(null)
    const viewerTrigger = useRef<HTMLButtonElement | null>(null)
    useEffect(
        () => () => {
            if (stepTimer.current !== null) window.clearTimeout(stepTimer.current)
        },
        []
    )
    const show = (index: number) => {
        if (stepTimer.current !== null) window.clearTimeout(stepTimer.current)
        stepTimer.current = null

        const target = (index + slides.length) % slides.length
        const forward = (target - activeIndex + slides.length) % slides.length
        const backward = (activeIndex - target + slides.length) % slides.length
        if (forward === 0) return

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setActiveIndex(target)
            return
        }

        const direction = forward <= backward ? 1 : -1
        const steps = Math.min(forward, backward)
        const duration = TRANSITION_DURATION_MS / steps
        setStepDuration(duration)
        const advance = (remaining: number) => {
            setActiveIndex((current) => (current + direction + slides.length) % slides.length)
            stepTimer.current = remaining > 1 ? window.setTimeout(() => advance(remaining - 1), duration) : null
        }
        advance(steps)
    }

    const advanceWithWheel = useEffectEvent((direction: number) => show(activeIndex + direction))
    useEffect(() => {
        const carousel = carouselRef.current
        if (!carousel || slides.length < 2) return
        let accumulatedDelta = 0
        let lastAdvance = -Infinity
        let gestureAdvanced = false
        let gestureDirection = 0
        let recentDeltas: number[] = []
        let idleTimer: number | undefined
        const onWheel = (event: WheelEvent) => {
            if (event.ctrlKey) return
            const horizontalDelta = event.shiftKey && event.deltaX === 0 ? event.deltaY : event.deltaX
            if (horizontalDelta === 0 || (!event.shiftKey && Math.abs(horizontalDelta) <= Math.abs(event.deltaY)))
                return

            event.preventDefault()
            window.clearTimeout(idleTimer)
            idleTimer = window.setTimeout(() => {
                accumulatedDelta = 0
                gestureAdvanced = false
                gestureDirection = 0
                recentDeltas = []
            }, WHEEL_GESTURE_IDLE_MS)

            const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? carousel.clientWidth : 1
            const delta = horizontalDelta * unit
            const magnitude = Math.abs(delta)
            const direction = Math.sign(delta)
            const now = performance.now()
            // WheelEvent does not expose macOS momentum phases. Ignore a gesture's
            // tail until an idle gap, a reversal, or a clear new acceleration.
            const freshImpulse =
                gestureAdvanced &&
                now - lastAdvance >= TRANSITION_DURATION_MS &&
                magnitude >= WHEEL_NEW_IMPULSE_PX &&
                recentDeltas.length === 3 &&
                magnitude > Math.max(...recentDeltas) * 2
            const reversed =
                gestureDirection !== 0 && direction !== gestureDirection && magnitude >= WHEEL_NEW_IMPULSE_PX
            if (freshImpulse || reversed) {
                gestureAdvanced = false
                accumulatedDelta = 0
                recentDeltas = []
                gestureDirection = direction
            }
            if (gestureDirection === 0) gestureDirection = direction
            recentDeltas.push(magnitude)
            if (recentDeltas.length > 3) recentDeltas.shift()
            if (gestureAdvanced) return
            if (direction !== Math.sign(accumulatedDelta)) accumulatedDelta = 0
            accumulatedDelta += delta
            if (Math.abs(accumulatedDelta) >= WHEEL_THRESHOLD_PX && now - lastAdvance >= TRANSITION_DURATION_MS) {
                lastAdvance = now
                gestureAdvanced = true
                advanceWithWheel(Math.sign(accumulatedDelta))
                accumulatedDelta = 0
            }
        }
        carousel.addEventListener("wheel", onWheel, { passive: false })
        return () => {
            carousel.removeEventListener("wheel", onWheel)
            window.clearTimeout(idleTimer)
        }
    }, [slides.length])

    if (slides.length === 0) return null

    const activeSlide = slides[activeIndex]
    const viewerSlide = viewerIndex === null ? null : slides[viewerIndex]
    const moveViewer = (direction: number) =>
        setViewerIndex((index) => (index === null ? null : (index + direction + slides.length) % slides.length))
    const position = (index: number) => {
        const distance = (index - activeIndex + slides.length) % slides.length
        if (distance === 0) return "center"
        if (slides.length === 2) return index < activeIndex ? "left" : "right"
        if (distance === 1) return "right"
        if (distance === slides.length - 1) return "left"
        return distance < slides.length / 2 ? "far-right" : "far-left"
    }

    return (
        <div
            ref={carouselRef}
            className="image-carousel"
            data-image-fit={imageFit}
            role="region"
            aria-roledescription={t("projectsPage.carousel")}
            aria-label={label}
            style={{ "--carousel-step-duration": `${stepDuration}ms` } as CSSProperties}
        >
            <div className="image-carousel-stage">
                {slides.map((slide, index) => {
                    const panelPosition = position(index)
                    const visible = panelPosition === "center" || panelPosition === "left" || panelPosition === "right"
                    return (
                        <div
                            key={slide.src}
                            className="image-carousel-panel"
                            data-position={panelPosition}
                            aria-hidden={!visible}
                        >
                            <Button
                                type="button"
                                variant="ghost"
                                className="image-carousel-panel-button"
                                aria-label={`${t(panelPosition === "center" ? "projectsPage.viewImage" : "projectsPage.showImage", { number: index + 1 })}: ${slide.alt}`}
                                aria-haspopup={panelPosition === "center" ? "dialog" : undefined}
                                tabIndex={visible ? 0 : -1}
                                onClick={(event) => {
                                    if (panelPosition !== "center") {
                                        show(index)
                                        return
                                    }
                                    if (stepTimer.current !== null) window.clearTimeout(stepTimer.current)
                                    stepTimer.current = null
                                    viewerTrigger.current = event.currentTarget
                                    setViewerIndex(index)
                                }}
                            >
                                <img
                                    src={slide.src}
                                    alt=""
                                    loading={visible ? "eager" : "lazy"}
                                    width={1600}
                                    height={900}
                                />
                            </Button>
                        </div>
                    )
                })}
            </div>
            {slides.length > 1 && (
                <div className="image-carousel-controls" dir="ltr">
                    <Button
                        size="sm"
                        variant="secondary"
                        className="image-carousel-arrow"
                        aria-label={t("projectsPage.previousImage")}
                        onClick={() => show(activeIndex - 1)}
                    >
                        <ArrowLeft size={18} aria-hidden="true" />
                    </Button>
                    <div className="image-carousel-pages" aria-label={t("projectsPage.chooseImage")}>
                        {slides.map((slide, index) => (
                            <Button
                                key={slide.src}
                                variant="ghost"
                                size="sm"
                                className="image-carousel-page"
                                aria-label={t("projectsPage.showImage", { number: index + 1 })}
                                aria-current={index === activeIndex ? "true" : undefined}
                                onClick={() => show(index)}
                            >
                                <span aria-hidden="true" />
                            </Button>
                        ))}
                    </div>
                    <Button
                        size="sm"
                        variant="secondary"
                        className="image-carousel-arrow"
                        aria-label={t("projectsPage.nextImage")}
                        onClick={() => show(activeIndex + 1)}
                    >
                        <ArrowRight size={18} aria-hidden="true" />
                    </Button>
                </div>
            )}
            <span className="sr-only" aria-live="polite" aria-atomic="true">
                {t("projectsPage.imagePosition", { number: activeIndex + 1, total: slides.length })}: {activeSlide.alt}
            </span>
            <Dialog
                open={viewerIndex !== null}
                onOpenChange={(open) => {
                    if (!open) setViewerIndex(null)
                }}
            >
                {viewerSlide && (
                    <DialogContent
                        className="project-image-viewer"
                        overlayClassName="project-image-backdrop"
                        dir={getDir(language)}
                        lang={getHtmlLang(language)}
                        onCloseAutoFocus={(event) => {
                            event.preventDefault()
                            viewerTrigger.current?.focus({ preventScroll: true })
                        }}
                        onKeyDown={(event) => {
                            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                                event.preventDefault()
                                moveViewer(event.key === "ArrowLeft" ? -1 : 1)
                            }
                        }}
                    >
                        <DialogTitle className="sr-only">{label}</DialogTitle>
                        <DialogDescription className="sr-only">{viewerSlide.alt}</DialogDescription>
                        <div className="project-image-toolbar">
                            <span aria-live="polite">
                                {t("projectsPage.imagePosition", { number: viewerIndex! + 1, total: slides.length })}
                            </span>
                            <DialogClose asChild>
                                <Button variant="ghost" size="icon" aria-label={t("projectsPage.closeImage")}>
                                    <X aria-hidden="true" />
                                </Button>
                            </DialogClose>
                        </div>
                        <div
                            className="project-image-stage"
                            onClick={(event) => {
                                if (event.target === event.currentTarget) setViewerIndex(null)
                            }}
                        >
                            <img src={viewerSlide.src} alt={viewerSlide.alt} />
                        </div>
                        <div className="project-image-navigation" dir="ltr">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => moveViewer(-1)}
                                aria-label={t("projectsPage.previousImage")}
                                disabled={slides.length < 2}
                            >
                                <ArrowLeft aria-hidden="true" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => moveViewer(1)}
                                aria-label={t("projectsPage.nextImage")}
                                disabled={slides.length < 2}
                            >
                                <ArrowRight aria-hidden="true" />
                            </Button>
                        </div>
                    </DialogContent>
                )}
            </Dialog>
        </div>
    )
}
