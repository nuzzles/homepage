export const holidays = ["easter", "pink", "halloween", "thanksgiving", "christmas", "new-year"] as const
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

function holidayDate(holiday: Exclude<Holiday, "pink">, today: Date) {
    const year = today.getFullYear()
    switch (holiday) {
        case "easter":
            return easter(year)
        case "halloween":
            return new Date(year, 9, 31)
        case "thanksgiving":
            // US Thanksgiving is the fourth Thursday of November.
            return new Date(year, 10, 22 + ((11 - new Date(year, 10, 1).getDay()) % 7))
        case "christmas":
            return new Date(year, 11, 25)
        case "new-year":
            // Keep the same celebration in the preview through January 2.
            return new Date(today.getMonth() === 0 && today.getDate() <= 2 ? year : year + 1, 0, 1)
    }
}

// Inclusive local dates, shared by the homepage and the holiday preview.
export function holidayWindow(holiday: Holiday, today: Date) {
    if (holiday === "pink") return [new Date(today.getFullYear(), 9, 1), new Date(today.getFullYear(), 9, 3)]
    const day = holidayDate(holiday, today)
    const start = new Date(day)
    const end = new Date(day)
    start.setDate(day.getDate() - 1)
    end.setDate(day.getDate() + 1)
    return [start, end]
}

export function activeHoliday(date: Date) {
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    return holidays.find((holiday) => {
        const [start, end] = holidayWindow(holiday, today)
        return today >= start && today <= end
    })
}
