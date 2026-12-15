/**
 * State shared between the page (main bundle) and the Stack scene (3D chunk).
 * No three.js here: the main bundle imports it.
 *
 * The scene draws the Stack into the box of whichever anchor is on screen:
 * a ThreeSlot with data-stack-anchor="hero" or "how". Each anchor shows a
 * poster rendered from the scene, so the live object takes its exact place.
 */
export type StackAnchor = "hero" | "how";

/** CSS top of the sticky How I build figure (md:top-28), where the explode completes. */
export const STACK_STICKY_TOP = 112;

let active = -1;
const listeners = new Set<() => void>();

/** The layer row being read in How I build (index into capabilities), or -1. */
export function getActiveLayer(): number {
    return active;
}

export function setActiveLayer(index: number) {
    if (index === active) return;
    active = index;
    listeners.forEach((l) => l());
}

export function subscribeStack(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/**
 * How far the Stack has separated into its layers, from the How I build
 * anchor's position: 0 while it is below the viewport, 1 once it reaches its
 * sticky position. Pure, so it is unit-tested.
 */
export function explodeProgress(anchorTop: number, viewportHeight: number, stickyTop = STACK_STICKY_TOP): number {
    const span = Math.max(1, viewportHeight - stickyTop);
    return Math.min(1, Math.max(0, (viewportHeight - anchorTop) / span));
}
