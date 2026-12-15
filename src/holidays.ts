export const holidays = ["easter", "pride", "pink", "halloween", "thanksgiving", "christmas", "new-year"] as const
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

// Return the visible dates so the preview also reflects holiday overrides.
export function holidayWindow(holiday: Holiday, today: Date) {
    const year = today.getFullYear()
    if (holiday === "pride") return [new Date(year, 5, 1), new Date(year, 5, 30)]
    if (holiday === "pink") return [new Date(year, 9, 1), new Date(year, 9, 23)]
    if (holiday === "halloween") return [new Date(year, 9, 24), new Date(year, 9, 31)]
    if (holiday === "christmas") return [new Date(year, 11, 1), new Date(year, 11, 30)]
    if (holiday === "new-year") {
        // On January 1 and 2 the current celebration started last December.
        const startYear = today.getMonth() === 0 && today.getDate() <= 2 ? year - 1 : year
        return [new Date(startYear, 11, 31), new Date(startYear + 1, 0, 2)]
    }
    // US Thanksgiving is the fourth Thursday of November.
    const fourthThursday = 22 + ((11 - new Date(year, 10, 1).getDay()) % 7)
    const end = holiday === "easter" ? easter(year) : new Date(year, 10, fourthThursday)
    return [new Date(year, end.getMonth(), end.getDate() - 3), end]
}

export function activeHoliday(date: Date) {
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    return holidays.find((holiday) => {
        const [start, end] = holidayWindow(holiday, today)
        return today >= start && today <= end
    })
}
