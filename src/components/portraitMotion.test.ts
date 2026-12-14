import { expect, it } from "vitest"
import { advance, greetHand, idle, pose, poseCount } from "./portraitMotion"

it("waves twice and settles independently of refresh rate", () => {
    const start = greetHand(idle)
    const raised = advance(start, 430, true)
    expect(raised.phase).toBe("waving")
    expect(pose(advance(raised, 280, true))).toBe(poseCount - 1)
    expect(advance(raised, 1120, true).phase).toBe("lowering")
    let step = start
    for (let i = 0; i < 198; i++) step = advance(step, 10, true)
    expect(step).toEqual(idle)
    expect(advance(start, 2100, true)).toEqual(idle)
})

it("reverses a partial lift without skipping a pose on exit or reentry", () => {
    const halfway = advance(greetHand(idle), 215, true)
    const returning = advance(halfway, 0, false)
    expect(returning.phase).toBe("lowering")
    expect(pose(returning)).toBe(pose(halfway))
    expect(greetHand(returning)).toEqual(halfway)
    expect(advance(returning, 215, false)).toEqual(idle)
})

it("returns from either sweep through the raised pose on handoff", () => {
    for (const cycle of [0, 560]) {
        const middle = advance(greetHand(idle), 430 + cycle + 280, true)
        expect(advance(middle, 0, false)).toEqual(middle)
        expect(advance(middle, 280, false)).toEqual({ phase: "lowering", elapsed: 0 })
    }
})
