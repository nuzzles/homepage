import { describe, expect, it } from "vitest"
import { activeHoliday } from "./holidays"

describe("homepage holidays in local time", () => {
    it.each([
        ["2026-04-01", undefined],
        ["2026-04-02", "easter"],
        ["2026-04-05", "easter"],
        ["2026-04-06", undefined],
        ["2027-03-28", "easter"],
        ["2026-06-01", undefined],
        ["2026-06-30", undefined],
        ["2026-07-01", undefined],
        ["2026-10-01", "pink"],
        ["2026-10-27", "pink"],
        ["2026-10-28", "halloween"],
        ["2026-10-31", "halloween"],
        ["2026-11-01", undefined],
        ["2026-11-22", undefined],
        ["2026-11-23", "thanksgiving"],
        ["2026-11-26", "thanksgiving"],
        ["2026-11-27", undefined],
        ["2028-11-23", "thanksgiving"],
        ["2026-11-30", undefined],
        ["2026-12-01", undefined],
        ["2026-12-13", undefined],
        ["2026-12-14", "christmas"],
        ["2026-12-25", "christmas"],
        ["2026-12-26", "christmas"],
        ["2026-12-30", "christmas"],
        ["2026-12-31", "new-year"],
        ["2027-01-01", "new-year"],
        ["2027-01-02", "new-year"],
        ["2027-01-03", undefined],
    ])("selects the right backgrounds on %s", (day, expected) => {
        for (const time of ["00:00:00", "23:59:59"]) expect(activeHoliday(new Date(day + "T" + time))).toEqual(expected)
    })
})
