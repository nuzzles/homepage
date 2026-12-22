import { lockScroll } from "./blog-scroll.js"

function setupImages() {
    const images = document.querySelectorAll(".post-content img")
    if (!images.length || typeof HTMLDialogElement === "undefined") return

    const dialog = document.createElement("dialog")
    dialog.className = "image-viewer"
    dialog.setAttribute("aria-label", "Enlarged image")
    const toolbar = document.createElement("div")
    toolbar.className = "image-viewer-toolbar"
    const close = document.createElement("button")
    close.type = "button"
    // Lucide X, matching the shared React image viewer.
    close.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
    close.className = "image-viewer-close"
    close.setAttribute("aria-label", "Close enlarged image")
    const viewport = document.createElement("div")
    viewport.className = "image-viewer-viewport"
    viewport.tabIndex = 0
    viewport.setAttribute("role", "region")
    const enlarged = document.createElement("img")
    enlarged.draggable = false
    viewport.append(enlarged)
    toolbar.append(close)
    dialog.append(toolbar, viewport)
    document.body.append(dialog)
    let trigger, unlock

    const setZoom = (zoomed) => {
        dialog.classList.toggle("is-zoomed", zoomed)
        viewport.setAttribute(
            "aria-label",
            zoomed
                ? "Zoomed image; Enter or Space to fit, arrow keys to pan"
                : "Image fitted to screen; Enter or Space to zoom in"
        )
        viewport.scrollTo(0, 0)
    }
    const toggleZoom = () => setZoom(!dialog.classList.contains("is-zoomed"))
    enlarged.addEventListener("click", toggleZoom)
    viewport.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            toggleZoom()
        }
    })
    close.addEventListener("click", () => dialog.close())
    // Only an actual outside tap closes; finishing a pan outside the image does not.
    const isBackdrop = (target) => target !== enlarged && !toolbar.contains(target)
    let outsideDown = false
    dialog.addEventListener("pointerdown", (event) => {
        outsideDown = isBackdrop(event.target)
    })
    dialog.addEventListener("click", (event) => {
        if (outsideDown && isBackdrop(event.target)) dialog.close()
        outsideDown = false
    })
    dialog.addEventListener("close", () => {
        unlock?.()
        unlock = null
        trigger?.focus({ preventScroll: true })
        enlarged.removeAttribute("src")
    })

    for (const img of images) {
        const link = img.closest("a")
        // Image links can open their full-size source; navigation links must keep working.
        if (link && !/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(new URL(link.href).pathname)) continue
        if (img.closest("button, [role='button']")) continue
        const control = link || img
        img.classList.add("enlargeable-image")
        control.setAttribute("aria-haspopup", "dialog")
        if (!link) {
            img.tabIndex = 0
            img.setAttribute("role", "button")
            img.setAttribute("aria-label", `Enlarge image${img.alt ? `: ${img.alt}` : ""}`)
        }
        const open = (event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return
            event.preventDefault()
            trigger = control
            enlarged.src = link?.href || img.src
            enlarged.alt = img.alt
            setZoom(false)
            unlock = lockScroll()
            dialog.showModal()
            close.focus({ preventScroll: true })
        }
        control.addEventListener("click", (event) => {
            if (event.target === img || event.target === control) open(event)
        })
        control.addEventListener("keydown", (event) => {
            if (event.key === " " || (!link && event.key === "Enter")) open(event)
        })
    }
}

setupImages()

const loopButtons = document.querySelectorAll(".mp4-loop-toggle")
if (loopButtons.length) {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    for (const button of loopButtons) {
        const video = button.querySelector("video")
        const play = () => video.play().catch(() => {
            // A reader can start playback if the browser blocks autoplay.
        })
        const applyMotionPreference = () => {
            if (motion.matches) video.pause()
            else play()
        }
        video.addEventListener("play", () => {
            button.toggleAttribute("data-playing", true)
            button.setAttribute("aria-label", "Pause video")
        })
        video.addEventListener("pause", () => {
            button.removeAttribute("data-playing")
            button.removeAttribute("data-manual-play")
            button.setAttribute("aria-label", "Play video")
        })
        button.addEventListener("click", () => {
            if (video.paused) {
                button.toggleAttribute("data-manual-play", true)
                play()
            } else video.pause()
        })
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            observer.disconnect()
            // Load the first frame for readers who prefer reduced motion.
            if (motion.matches) video.preload = "metadata"
            else play()
            motion.addEventListener("change", applyMotionPreference)
        })
        observer.observe(button)
    }
}

for (const link of document.querySelectorAll("[data-youtube-video]")) {
    link.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        const frame = document.createElement("iframe")
        frame.className = "video-embed"
        const params = new URLSearchParams({ autoplay: "1" })
        if (link.dataset.youtubeStart) params.set("start", link.dataset.youtubeStart)
        frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(link.dataset.youtubeVideo)}?${params}`
        frame.title = link.textContent.trim()
        frame.allow = "autoplay; encrypted-media; picture-in-picture"
        frame.allowFullscreen = true
        frame.referrerPolicy = "strict-origin-when-cross-origin"
        link.replaceWith(frame)
        frame.focus()
    })
}
