import { describe, expect, it } from "vitest"
import { activeHolidays } from "./holidays"

describe("homepage holidays in local time", () => {
    it.each([
        ["2026-03-28", []],
        ["2026-03-29", ["easter"]],
        ["2026-04-05", ["easter"]],
        ["2026-04-06", []],
        ["2027-03-28", ["easter"]],
        ["2026-06-01", ["pride"]],
        ["2026-06-30", ["pride"]],
        ["2026-07-01", []],
        ["2026-10-01", ["pink"]],
        ["2026-10-23", ["pink"]],
        ["2026-10-24", ["halloween", "pink"]],
        ["2026-10-31", ["halloween", "pink"]],
        ["2026-11-01", []],
        ["2026-11-18", []],
        ["2026-11-19", ["thanksgiving"]],
        ["2026-11-26", ["thanksgiving"]],
        ["2026-11-27", []],
        ["2028-11-23", ["thanksgiving"]],
        ["2026-12-17", []],
        ["2026-12-18", ["christmas"]],
        ["2026-12-25", ["christmas"]],
        ["2026-12-26", []],
    ])("selects the right backgrounds on %s", (day, expected) => {
        for (const time of ["00:00:00", "23:59:59"])
            expect(activeHolidays(new Date(day + "T" + time))).toEqual(expected)
    })
})
