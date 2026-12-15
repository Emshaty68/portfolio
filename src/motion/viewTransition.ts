import type { CSSProperties } from "react";
import { useMotionAllowed } from "./policy.ts";

/**
 * W-04: the cover and title morph between a project's plate and its case
 * study, in both directions (React Router replays the transition in reverse
 * on Back). Each project has its own names, so plates can carry them all the
 * time without clashing; the theme switch turns them off (.vt-morph in
 * index.css) so its reveal stays a single circle.
 */
export const morph = {
    cover: (slug: string): CSSProperties => ({ viewTransitionName: `cover-${slug}` }),
    title: (slug: string): CSSProperties => ({ viewTransitionName: `title-${slug}` }),
};

/**
 * Whether a link between work pages should use a View Transition. Off under
 * reduced motion or Save-Data, where the page simply changes; browsers
 * without View Transitions also change instantly.
 */
export function useWorkTransition(): boolean {
    return useMotionAllowed();
}
