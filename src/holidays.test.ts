import { describe, expect, it } from "vitest"
import { activeHoliday, holidayWindow } from "./holidays"

describe("homepage holidays in local time", () => {
    it.each([
        ["easter", "2026-04-04", "2026-04-05", "2026-04-06"],
        ["easter", "2027-03-27", "2027-03-28", "2027-03-29"],
        ["pink", "2026-10-01", "2026-10-02", "2026-10-03"],
        ["halloween", "2026-10-30", "2026-10-31", "2026-11-01"],
        ["thanksgiving", "2026-11-25", "2026-11-26", "2026-11-27"],
        ["thanksgiving", "2028-11-22", "2028-11-23", "2028-11-24"],
        ["christmas", "2026-12-24", "2026-12-25", "2026-12-26"],
        ["new-year", "2026-12-31", "2027-01-01", "2027-01-02"],
    ] as const)("shows %s on %s, %s and %s only", (holiday, first, middle, last) => {
        const start = new Date(first + "T00:00:00")
        const end = new Date(last + "T00:00:00")
        expect(activeHoliday(new Date(start.getTime() - 1))).toBeUndefined()
        for (const day of [first, middle, last]) {
            for (const time of ["00:00:00", "23:59:59"]) {
                const now = new Date(day + "T" + time)
                expect(activeHoliday(now)).toBe(holiday)
                expect(holidayWindow(holiday, now)).toEqual([start, end])
            }
        }
        const nextDay = new Date(end)
        nextDay.setDate(end.getDate() + 1)
        expect(activeHoliday(nextDay)).toBeUndefined()
    })

    it.each(["2026-06-01", "2026-06-30", "2026-07-01", "2026-10-27", "2026-12-14"])(
        "keeps the default background on %s",
        (day) => expect(activeHoliday(new Date(day + "T12:00:00"))).toBeUndefined()
    )
})
