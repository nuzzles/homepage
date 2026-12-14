const liftMs = 300
const cycleMs = 360
// Blender bakes easing, wrist follow-through and a smaller second sweep into
// frames 0–56. Both sweeps end at the raised pose, so either can lead into descent.
const raised = 16
const sweep = 20
export const poseCount = raised + 2 * sweep + 1

export type Motion = { phase: "idle" | "raising" | "waving" | "lowering"; elapsed: number }
export const idle: Motion = { phase: "idle", elapsed: 0 }

export function greetHand(state: Motion): Motion {
    if (state.phase === "idle") return { phase: "raising", elapsed: 0 }
    if (state.phase === "lowering") return { phase: "raising", elapsed: liftMs - state.elapsed }
    return state
}

// Finish a sweep at its turning point before returning to the bar.
export function advance(state: Motion, delta: number, selected: boolean): Motion {
    if (state.phase === "idle") return idle
    let { phase, elapsed } = state
    if (!selected && phase === "raising") {
        phase = "lowering"
        elapsed = liftMs - elapsed
    }
    elapsed += delta
    if (phase === "raising" && elapsed >= liftMs) {
        phase = "waving"
        elapsed -= liftMs
    }
    const duration = selected || state.elapsed >= cycleMs ? cycleMs * 2 : cycleMs
    if (phase === "waving" && elapsed >= duration) {
        phase = "lowering"
        elapsed -= duration
    }
    if (phase === "lowering" && elapsed >= liftMs) return idle
    return { phase, elapsed }
}

export function pose({ phase, elapsed }: Motion) {
    if (phase === "idle") return 0
    if (phase === "waving") return raised + Math.round((sweep * elapsed) / cycleMs)
    const lift = phase === "raising" ? elapsed : liftMs - elapsed
    return Math.round((raised * lift) / liftMs)
}
