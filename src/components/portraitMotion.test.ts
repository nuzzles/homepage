import { expect, it } from "vitest"
import { advance, greetHand, idle, pose, poseCount } from "./portraitMotion"

it("waves twice and settles independently of refresh rate", () => {
    const start = greetHand(idle)
    const raised = advance(start, 300, true)
    expect(raised.phase).toBe("waving")
    expect(pose(advance(raised, 180, true))).toBe(26)
    expect(pose(advance(raised, 540, true))).toBe(46)
    expect(pose(advance(raised, 719, true))).toBe(poseCount - 1)
    expect(advance(start, 1319, true).phase).toBe("lowering")
    expect(advance(start, 1320, true)).toEqual(idle)
    expect(advance(raised, 720, true).phase).toBe("lowering")
    let step = start
    for (let i = 0; i < 132; i++) step = advance(step, 10, true)
    expect(step).toEqual(idle)
    expect(advance(start, 2100, true)).toEqual(idle)
})

it("reverses a partial lift without skipping a pose on exit or reentry", () => {
    const halfway = advance(greetHand(idle), 150, true)
    const returning = advance(halfway, 0, false)
    expect(returning.phase).toBe("lowering")
    expect(pose(returning)).toBe(pose(halfway))
    expect(greetHand(returning)).toEqual(halfway)
    expect(advance(returning, 150, false)).toEqual(idle)
})

it("returns from either sweep through the raised pose on handoff", () => {
    for (const cycle of [0, 360]) {
        const middle = advance(greetHand(idle), 300 + cycle + 180, true)
        expect(advance(middle, 0, false)).toEqual(middle)
        expect(advance(middle, 180, false)).toEqual({ phase: "lowering", elapsed: 0 })
    }
})
