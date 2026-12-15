import { useEffect, useState } from "react"

export const holidays = ["easter", "pride", "pink", "halloween", "thanksgiving", "christmas"] as const
export type Holiday = (typeof holidays)[number]

// Gregorian Easter, using the Meeus/Jones/Butcher algorithm.
function easter(year: number) {
    const century = Math.floor(year / 100)
    const golden = year % 19
    const correction = Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3)
    const moon = (19 * golden + century - Math.floor(century / 4) - correction + 15) % 30
    const remainder = year % 100
    const sunday = (32 + 2 * (century % 4) + 2 * Math.floor(remainder / 4) - moon - (remainder % 4)) % 7
    const offset = moon + sunday - 7 * Math.floor((golden + 11 * moon + 22 * sunday) / 451)
    return new Date(year, 2, 22 + offset)
}

export function holidayWindow(holiday: Holiday, year: number) {
    if (holiday === "pride") return [new Date(year, 5, 1), new Date(year, 5, 30)]
    if (holiday === "pink") return [new Date(year, 9, 1), new Date(year, 9, 31)]
    // US Thanksgiving is the fourth Thursday of November.
    const fourthThursday = 22 + ((11 - new Date(year, 10, 1).getDay()) % 7)
    const end = {
        easter: easter(year),
        halloween: new Date(year, 9, 31),
        thanksgiving: new Date(year, 10, fourthThursday),
        christmas: new Date(year, 11, 25),
    }[holiday]
    return [new Date(year, end.getMonth(), end.getDate() - 7), end]
}

export function activeHolidays(date: Date) {
    const year = date.getFullYear()
    const today = new Date(year, date.getMonth(), date.getDate())
    // The specific holiday takes visual precedence over a month-long observance.
    return holidays
        .filter((holiday) => {
            const [start, end] = holidayWindow(holiday, year)
            return today >= start && today <= end
        })
        .reverse()
}

export function useHolidays(enabled: boolean) {
    const [today, setToday] = useState(() => new Date())
    useEffect(() => {
        if (!enabled) return
        let timer: number
        function refresh() {
            const now = new Date()
            setToday(now)
            const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
            window.clearTimeout(timer)
            timer = window.setTimeout(refresh, midnight.getTime() - now.getTime())
        }
        refresh()
        document.addEventListener("visibilitychange", refresh)
        return () => {
            window.clearTimeout(timer)
            document.removeEventListener("visibilitychange", refresh)
        }
    }, [enabled])
    return enabled ? activeHolidays(today) : []
}
