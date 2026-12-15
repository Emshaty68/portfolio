import { useSyncExternalStore } from "react";

/**
 * Whether scroll choreography may run. Off with prefers-reduced-motion or
 * Save-Data: content is then simply there, with no hidden start state.
 */
export function motionAllowed(): boolean {
    if (typeof window === "undefined" || typeof matchMedia !== "function") return false;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return !connection?.saveData;
}

function subscribe(onChange: () => void) {
    if (typeof matchMedia !== "function") return () => {};
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

/** Reactive motionAllowed(); false during server render and hydration. */
export function useMotionAllowed(): boolean {
    return useSyncExternalStore(subscribe, motionAllowed, () => false);
}

/** Run after the page has loaded and the main thread is idle, so motion code never competes with first paint. */
export function whenIdle(run: () => void): () => void {
    let cancelled = false;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
        if (cancelled) return;
        if (typeof requestIdleCallback === "function") idleId = requestIdleCallback(() => !cancelled && run(), { timeout: 1500 });
        else timeoutId = setTimeout(() => !cancelled && run(), 200);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
        cancelled = true;
        window.removeEventListener("load", schedule);
        if (idleId !== undefined) cancelIdleCallback(idleId);
        if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
}
