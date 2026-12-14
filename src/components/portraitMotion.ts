const liftMs = 350
const cycleMs = 310

// The strip follows the Blender timeline. The sweeps share a turning pose
// at 19, 36 and 53. The last 19 frames have their own relaxed wrist arc.
const raised = 19
const sweep = 17
const lowering = raised + 2 * sweep
export const poseCount = lowering + raised + 1

type Phase = "idle" | "raising" | "retracting" | "waving" | "lowering" | "resuming"
export type Motion = { phase: Phase; elapsed: number }
export const idle: Motion = { phase: "idle", elapsed: 0 }

// Reverse an interrupted movement on its own path to preserve the wrist pose.
export function greetHand(state: Motion): Motion {
    if (state.phase === "idle") return { phase: "raising", elapsed: 0 }
    if (state.phase === "retracting") return { phase: "raising", elapsed: liftMs - state.elapsed }
    if (state.phase === "lowering") return { phase: "resuming", elapsed: liftMs - state.elapsed }
    return state
}

export function advance(state: Motion, delta: number, selected: boolean): Motion {
    if (state.phase === "idle") return idle
    let { phase, elapsed } = state
    if (!selected && (phase === "raising" || phase === "resuming")) {
        phase = phase === "raising" ? "retracting" : "lowering"
        elapsed = liftMs - elapsed
    }
    elapsed += delta
    if ((phase === "raising" || phase === "resuming") && elapsed >= liftMs) {
        phase = "waving"
        elapsed -= liftMs
    }
    if (phase === "waving") {
        // On handoff, finish the current sweep before lowering.
        const duration = selected || state.elapsed >= cycleMs ? cycleMs * 2 : cycleMs
        if (elapsed >= duration) {
            phase = "lowering"
            elapsed -= duration
        }
    }
    if ((phase === "lowering" || phase === "retracting") && elapsed >= liftMs) return idle
    return { phase, elapsed }
}

export function pose({ phase, elapsed }: Motion) {
    const step = Math.round((raised * elapsed) / liftMs)
    switch (phase) {
        case "idle":
            return 0
        case "raising":
            return step
        case "retracting":
            return Math.round((raised * (liftMs - elapsed)) / liftMs)
        case "waving":
            return raised + Math.round((sweep * elapsed) / cycleMs)
        case "lowering":
            return lowering + step
        case "resuming":
            return lowering + Math.round((raised * (liftMs - elapsed)) / liftMs)
    }
}
