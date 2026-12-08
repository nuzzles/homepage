import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown, CircleAlert, Headphones, Pause, Play, Volume2, VolumeX, X } from "lucide-react"
import { followNarration } from "./readAlong"
import { Waveform } from "./Waveform"
import { Button } from "../components/ui/button"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "../components/ui/dropdown-menu"

function timestamp(seconds: number) {
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`
}

/* eslint-disable react-hooks/immutability -- The native audio element is owned by Hugo. Its media properties are the browser playback API. */
export function NarrationPlayer({ audio, launcher }: { audio: HTMLAudioElement; launcher: HTMLElement }) {
    const [playing, setPlaying] = useState(false)
    const [opening, setOpening] = useState(false)
    const [loading, setLoading] = useState(false)
    const [position, setPosition] = useState(0)
    const [duration, setDuration] = useState(0)
    const [muted, setMuted] = useState(false)
    const [volume, setVolume] = useState(audio.volume)
    const [rate, setRate] = useState(audio.playbackRate)
    const [menuInput, setMenuInput] = useState<"pointer" | "keyboard">("pointer")
    const [failed, setFailed] = useState(false)

    const [collapsed, setCollapsed] = useState(true)
    const listenButton = useRef<HTMLButtonElement>(null)
    const playButton = useRef<HTMLButtonElement>(null)
    const toggled = useRef(false)
    useLayoutEffect(() => {
        delete document.documentElement.dataset.narrationPending
        if (toggled.current) (collapsed ? listenButton : playButton).current?.focus({ preventScroll: true })
    }, [collapsed])

    function toggleBar() {
        toggled.current = true
        if (!collapsed) audio.pause()
        setCollapsed(!collapsed)
    }

    useEffect(() => followNarration(audio), [audio])

    useEffect(() => {
        const sync = () => {
            setPlaying(!audio.paused && !audio.ended)
            setPosition(audio.currentTime)
            if (Number.isFinite(audio.duration)) setDuration(audio.duration)
            setMuted(audio.muted)
            setVolume(audio.volume)
            setRate(audio.playbackRate)
            setLoading(!audio.paused && audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA && !audio.ended)
        }
        const events = [
            "play",
            "playing",
            "pause",
            "ended",
            "waiting",
            "durationchange",
            "timeupdate",
            "volumechange",
            "ratechange",
        ]
        for (const event of events) audio.addEventListener(event, sync)
        const onError = () => {
            setFailed(true)
            setPlaying(false)
            setLoading(false)
        }
        audio.addEventListener("error", onError)
        sync()
        return () => {
            audio.removeEventListener("error", onError)
            for (const event of events) audio.removeEventListener(event, sync)
        }
    }, [audio])

    async function togglePlayback() {
        if (!audio.paused && !audio.error) {
            audio.pause()
            return
        }
        if (audio.error) audio.load()
        setFailed(false)
        if (collapsed) setOpening(true)
        try {
            await audio.play()
            if (collapsed) toggleBar()
        } catch (error) {
            if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true)
        } finally {
            if (collapsed) setOpening(false)
        }
    }

    const label = opening ? "Opening player…" : collapsed ? "Listen to this post" : "Player is open"
    const inlineButton = createPortal(
        <>
            <Button
                ref={listenButton}
                className="narration-listen border border-primary disabled:pointer-events-auto disabled:cursor-not-allowed disabled:hover:bg-primary"
                aria-describedby={collapsed && failed ? "narration-listen-status" : undefined}
                disabled={opening || !collapsed}
                onClick={togglePlayback}
            >
                {opening ? <span aria-hidden="true" className="narration-spinner" /> : <Headphones />}
                <span className="inline-grid">
                    <span aria-hidden="true" className="invisible [grid-area:1/1]">
                        Listen to this post
                    </span>
                    <span className="[grid-area:1/1]">{label}</span>
                </span>
            </Button>
            <span
                id="narration-listen-status"
                role="status"
                className={collapsed && failed ? "narration-error" : "sr-only"}
            >
                {collapsed && failed && <CircleAlert aria-hidden="true" />}
                {collapsed && failed
                    ? "Audio couldn’t load. Select Listen to try again."
                    : opening
                      ? "Loading audio…"
                      : collapsed
                        ? ""
                        : "Audio player opened."}
            </span>
        </>,
        launcher
    )

    if (collapsed) return <>{inlineButton}</>

    return (
        <>
            {inlineButton}
            <div className="narration-controls">
                <div className="narration-transport">
                    <Button
                        ref={playButton}
                        className="narration-play"
                        variant="ghost"
                        size="icon"
                        aria-describedby={failed ? "narration-play-status" : undefined}
                        aria-label={playing ? "Pause narration" : "Play narration"}
                        onClick={togglePlayback}
                    >
                        {loading ? (
                            <span aria-hidden="true" className="narration-spinner" />
                        ) : playing ? (
                            <Pause />
                        ) : (
                            <Play />
                        )}
                    </Button>
                    <Waveform
                        audio={audio}
                        position={position}
                        duration={duration}
                        onDuration={setDuration}
                        onPosition={setPosition}
                    />
                    <span
                        className="narration-time"
                        style={{ "--timestamp-width": `${timestamp(duration).length}ch` } as CSSProperties}
                    >
                        {timestamp(position)}
                        {duration > 0 && <span className="narration-duration"> / {timestamp(duration)}</span>}
                    </span>
                </div>
                <div className="narration-settings">
                    <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="narration-speed"
                                onPointerDown={() => setMenuInput("pointer")}
                                onKeyDown={() => setMenuInput("keyboard")}
                                aria-label={`Playback speed, ${rate}×`}
                            >
                                {rate}× <ChevronDown />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            sideOffset={6}
                            collisionPadding={8}
                            className="narration-speed-menu"
                            data-input-method={menuInput}
                            onPointerMove={() => setMenuInput("pointer")}
                            onKeyDownCapture={() => setMenuInput("keyboard")}
                        >
                            <DropdownMenuLabel className="narration-speed-label">Playback speed</DropdownMenuLabel>
                            <DropdownMenuRadioGroup
                                value={String(rate)}
                                onValueChange={(value) => {
                                    audio.playbackRate = Number(value)
                                }}
                            >
                                {[0.75, 1, 1.25, 1.5, 2].map((value) => (
                                    <DropdownMenuRadioItem
                                        indicator={<Check size={16} aria-hidden="true" />}
                                        key={value}
                                        value={String(value)}
                                    >
                                        {value}×
                                    </DropdownMenuRadioItem>
                                ))}
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <div className="narration-volume">
                        <Button
                            size="icon"
                            variant="ghost"
                            aria-label={muted || volume === 0 ? "Unmute narration" : "Mute narration"}
                            onClick={() => {
                                if (audio.volume === 0) {
                                    audio.volume = 1
                                    audio.muted = false
                                } else audio.muted = !audio.muted
                            }}
                        >
                            {muted || volume === 0 ? <VolumeX /> : <Volume2 />}
                        </Button>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            aria-label="Volume"
                            value={muted ? 0 : Math.round(volume * 100)}
                            aria-valuetext={`${muted ? 0 : Math.round(volume * 100)} percent`}
                            style={{ "--volume": `${muted ? 0 : volume * 100}%` } as CSSProperties}
                            onChange={(event) => {
                                const level = event.currentTarget.valueAsNumber / 100
                                audio.volume = level
                                audio.muted = false
                                setVolume(audio.volume)
                                setMuted(false)
                            }}
                        />
                    </div>
                </div>
                <Button
                    variant="ghost"
                    className="narration-visibility"
                    aria-label="Close audio player"
                    size="icon"
                    onClick={toggleBar}
                >
                    <X />
                </Button>
            </div>
            <span id="narration-play-status" role="status" className={failed ? "narration-error" : "sr-only"}>
                {failed && <CircleAlert aria-hidden="true" />}
                {failed ? "Audio couldn’t load. Press Play to try again." : loading ? "Loading audio…" : ""}
            </span>
        </>
    )
}
