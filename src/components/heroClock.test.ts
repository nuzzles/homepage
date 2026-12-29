import { expect, it } from "vitest"
import { createHeroClock } from "./heroClock"

it.each([30, 60, 90, 120, 144])("paces the hero on a %i Hz display with rounded timestamps", (hz) => {
    const tick = createHeroClock()
    const times = Array.from({ length: hz + 1 }, (_, i) => tick(Math.round((i * 1000) / hz)))
    expect(times.filter((time) => time !== undefined)).toHaveLength(Math.min(60, hz) + 1)
    expect(times.at(-1)).toBe(1)
})

it("repaints immediately on resize or resume and skips missed frames after a stall", () => {
    const tick = createHeroClock()
    expect(tick(0)).toBe(0)
    expect(tick(17)).toBe(0.017)
    expect(tick(18, true)).toBe(0.017)
    expect(tick(5000, true)).toBe(0.017)
    expect(tick(5008)).toBeUndefined()
    expect(tick(5500)).toBe(0.117)
    expect(tick(5508)).toBeUndefined()
    expect(tick(5517)).toBe(0.134)
})
