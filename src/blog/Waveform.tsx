import { useCallback, useEffect, useId, useRef, useState } from "react"

/* eslint-disable react-hooks/immutability -- Seeking changes the native media element’s playback position. */
export function Waveform({
    audio,
    position,
    duration,
    onDuration,
    onPosition,
}: {
    audio: HTMLAudioElement
    position: number
    duration: number
    onDuration: (seconds: number) => void
    onPosition: (seconds: number) => void
}) {
    const [peaks, setPeaks] = useState<number[]>([])
    const [width, setWidth] = useState(240)
    const track = useRef<HTMLDivElement>(null)
    const played = useRef<SVGRectElement>(null)
    const cursor = useRef<SVGLineElement>(null)
    const id = useId()
    useEffect(() => {
        const controller = new AbortController()
        fetch(audio.src.replace(/\.mp3$/, ".wave.json"), { signal: controller.signal })
            .then(async (response) => {
                if (!response.ok) return
                const data = await response.json()
                if (controller.signal.aborted) return
                setPeaks(data.peaks)
                onDuration(data.duration)
            })
            .catch(() => {
                /* Keep the plain seek track if waveform data is unavailable. */
            })
        return () => controller.abort()
    }, [audio, onDuration])

    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => setWidth(Math.max(1, entry.contentRect.width)))
        if (track.current) observer.observe(track.current)
        return () => observer.disconnect()
    }, [])

    const paintPosition = useCallback(
        (seconds: number) => {
            const x = duration ? Math.min(1, seconds / duration) * width : 0
            played.current?.setAttribute("width", String(x))
            cursor.current?.setAttribute("transform", `translate(${x} 0)`)
        },
        [duration, width]
    )

    function seek(seconds: number) {
        audio.currentTime = seconds
        onPosition(seconds)
        paintPosition(seconds)
    }

    useEffect(() => {
        let frame = 0
        const paint = () => {
            cancelAnimationFrame(frame)
            paintPosition(audio.currentTime)
            if (!audio.paused && !audio.ended && !document.hidden) frame = requestAnimationFrame(paint)
        }
        const events = ["play", "pause", "ended", "seeking", "seeked", "timeupdate"]
        events.forEach((event) => audio.addEventListener(event, paint))
        document.addEventListener("visibilitychange", paint)
        paint()
        return () => {
            cancelAnimationFrame(frame)
            events.forEach((event) => audio.removeEventListener(event, paint))
            document.removeEventListener("visibilitychange", paint)
        }
    }, [audio, paintPosition, peaks])

    const count = Math.min(peaks.length, Math.max(1, Math.floor(width / 4)))
    const bars = Array.from({ length: count }, (_, i) => {
        const height = Math.max(3, ((peaks[Math.floor((i * peaks.length) / count)] ?? 0) * 32) / 255)
        return `M${(i * width) / count} ${22 - height / 2}h${(width / count) * 0.68}v${height}h-${(width / count) * 0.68}z`
    }).join(" ")

    return (
        <div className="narration-wave" ref={track}>
            <svg aria-hidden="true" viewBox={`0 0 ${width} 44`} preserveAspectRatio="none">
                <defs>
                    <path id={id} d={bars || `M0 21h${width}v2H0z`} />
                    <clipPath id={id + "-played"}>
                        <rect ref={played} height="44" />
                    </clipPath>
                </defs>
                <use href={"#" + id} fill="var(--input-border)" />
                <use href={"#" + id} fill="currentColor" clipPath={`url(#${id}-played)`} />
                <line ref={cursor} x1="0" x2="0" y1="4" y2="40" stroke="currentColor" className="narration-cursor" />
            </svg>
            <input
                type="range"
                aria-label="Playback position"
                min={0}
                max={duration}
                step="any"
                value={position}
                disabled={!duration}
                aria-valuetext={`${Math.floor(position / 60)} minutes ${Math.floor(position % 60)} seconds`}
                onChange={(event) => {
                    seek(event.currentTarget.valueAsNumber)
                }}
                onKeyDown={(event) => {
                    if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(event.key)) return
                    event.preventDefault()
                    const delta = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1
                    seek(Math.max(0, Math.min(duration, audio.currentTime + delta)))
                }}
            />
        </div>
    )
}
