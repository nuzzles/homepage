import { useEffect, useState } from "react"
import { activeHoliday } from "@/holidays"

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
    return enabled ? activeHoliday(today) : undefined
}
