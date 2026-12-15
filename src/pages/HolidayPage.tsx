import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { ChevronLeft, ChevronRight, Pause, Play, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/hooks/useLanguage"
import { activeHolidays, holidayWindow, holidays } from "@/holidays"
import { HomePage } from "./HomePage"

const themes = ["default", ...holidays] as const

export default function HolidayPage() {
    const { t, language } = useLanguage()
    const [params, setParams] = useSearchParams()
    const index = Math.max(
        0,
        themes.findIndex((name) => name === params.get("theme"))
    )
    const selected = themes[index]
    const holiday = selected === "default" ? undefined : selected
    const [paused, setPaused] = useState(false)
    const [isolated, setIsolated] = useState(false)
    const year = new Date().getFullYear()
    const dates = holiday ? holidayWindow(holiday, year) : null
    const range =
        dates &&
        new Intl.DateTimeFormat(language, {
            calendar: "gregory",
            month: "short",
            day: "numeric",
            year: "numeric",
        }).formatRange(dates[0], dates[1])
    const select = (n: number) => setParams({ theme: themes[(n + themes.length) % themes.length] }, { replace: true })
    const controls = (
        <div className="holiday-controls">
            <div>
                <strong>{t("holiday.title")}</strong>
                <div aria-live="polite">{range ?? t("holiday.otherDays")}</div>
            </div>
            <div className="flex items-center gap-1 min-w-0">
                <Button
                    variant="outline"
                    size="icon"
                    aria-label={t("holiday.previous")}
                    onClick={() => select(index - 1)}
                >
                    <ChevronLeft className="rtl:rotate-180" />
                </Button>
                <select
                    value={selected}
                    aria-label={t("holiday.title")}
                    onChange={(e) => select(e.target.selectedIndex)}
                >
                    {themes.map((name) => (
                        <option key={name} value={name}>
                            {t("holiday.names." + name)}
                        </option>
                    ))}
                </select>
                <Button variant="outline" size="icon" aria-label={t("holiday.next")} onClick={() => select(index + 1)}>
                    <ChevronRight className="rtl:rotate-180" />
                </Button>
            </div>
            <div className="flex items-center gap-1 flex-wrap">
                <Button variant="outline" size="sm" onClick={() => setPaused(!paused)}>
                    {paused ? <Play /> : <Pause />}
                    {t(paused ? "holiday.play" : "holiday.pause")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setIsolated(!isolated)}>
                    {isolated ? <Eye /> : <EyeOff />}
                    {t(isolated ? "holiday.show" : "holiday.hide")}
                </Button>
            </div>
        </div>
    )
    return <HomePage preview={{ active: dates ? activeHolidays(dates[0]) : [], controls, paused, isolated }} />
}
