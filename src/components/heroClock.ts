const frameMs = 1000 / 60

// Return shader time in seconds, or skip this refresh on faster displays.
export function createHeroClock() {
    let next = 0
    let last: number | undefined
    let elapsed = 0
    return (now: number, restart = false) => {
        if (restart || last === undefined) {
            // Repaint immediately without advancing through time spent offscreen.
            next = now
        } else {
            // Allow rounded timestamps and carry the deadline forward to avoid drift.
            if (now + 1 < next) return
            if (now - next >= frameMs) next = now
            elapsed += Math.min(now - last, 100)
        }
        next += frameMs
        last = now
        return elapsed / 1000
    }
}
