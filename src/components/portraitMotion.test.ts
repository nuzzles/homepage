import { expect, it } from "vitest"
import { advance, greetHand, idle, pose, poseCount } from "./portraitMotion"

it("waves twice and settles independently of refresh rate", () => {
    const start = greetHand(idle)
    const raised = advance(start, 350, true)
    expect(raised.phase).toBe("waving")
    expect(pose(advance(raised, 155, true))).toBe(28)
    expect(pose(advance(raised, 465, true))).toBe(45)
    expect(pose(advance(raised, 619, true))).toBe(53)
    expect(pose(advance(start, 1319, true))).toBe(poseCount - 1)
    expect(advance(start, 1319, true).phase).toBe("lowering")
    expect(advance(start, 1320, true)).toEqual(idle)
    expect(advance(raised, 620, true).phase).toBe("lowering")
    let step = start
    for (let i = 0; i < 132; i++) step = advance(step, 10, true)
    expect(step).toEqual(idle)
    expect(advance(start, 2100, true)).toEqual(idle)
})

it("reverses a partial lift without skipping a pose on exit or reentry", () => {
    const halfway = advance(greetHand(idle), 175, true)
    const returning = advance(halfway, 0, false)
    expect(returning.phase).toBe("retracting")
    expect(pose(returning)).toBe(pose(halfway))
    expect(greetHand(returning)).toEqual(halfway)
    expect(advance(returning, 175, false)).toEqual(idle)
})

it("returns from either sweep through the raised pose on handoff", () => {
    for (const cycle of [0, 310]) {
        const middle = advance(greetHand(idle), 350 + cycle + 155, true)
        expect(advance(middle, 0, false)).toEqual(middle)
        expect(advance(middle, 155, false)).toEqual({ phase: "lowering", elapsed: 0 })
    }
})

it("keeps the relaxed descent separate from an interrupted lift", () => {
    const descent = advance(greetHand(idle), 1070, true)
    expect(descent.phase).toBe("lowering")
    expect(pose(descent)).toBeGreaterThan(53)
    const resume = greetHand(descent)
    expect(pose(resume)).toBe(pose(descent))
    expect(advance(resume, 0, false)).toEqual(descent)
    expect(advance(resume, 100, true)).toEqual({ phase: "waving", elapsed: 0 })
})
