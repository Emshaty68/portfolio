import type { Poster } from "./ThreeSlot.tsx";

/**
 * The Stack, rendered from the scene at 2× and cropped to the object, one per
 * theme. Re-render when the layers in capabilities.ts change (task H-03 moves
 * this into a script).
 */
export const stackPoster: Poster = {
    dark: "/posters/stack-dark.webp",
    light: "/posters/stack-light.webp",
    width: 1078,
    height: 860,
};
