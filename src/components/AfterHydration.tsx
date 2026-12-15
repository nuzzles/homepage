import { useSyncExternalStore, type ReactNode } from "react"

const subscribe = () => () => {}

// Keep the build-time HTML small. Client-side navigation renders everything immediately.
export function AfterHydration({ children }: { children: ReactNode }) {
    const mounted = useSyncExternalStore(
        subscribe,
        () => true,
        () => false
    )
    return mounted ? children : null
}
