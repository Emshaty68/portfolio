import type { Poster } from "./ThreeSlot.tsx";

/**
 * The Stack's fallback posters, one per theme, rendered from the scene itself
 * in the box of the anchor they fill (npm run posters,
 * scripts/brand/render-posters.mjs). Re-render when the layers in
 * capabilities.ts or the 3D tokens change.
 */

/** The hero: the Stack assembled. */
export const stackPoster: Poster = {
    dark: "/posters/stack-dark.webp",
    light: "/posters/stack-light.webp",
    width: 1078,
    height: 860,
};

/** How I build: the Stack separated into its layers, as the scene shows it there. */
export const stackExplodedPoster: Poster = {
    dark: "/posters/stack-exploded-dark.webp",
    light: "/posters/stack-exploded-light.webp",
    width: 1078,
    height: 860,
    /** Phones: the figure is taller there (.how-stack), so the layers can be drawn larger. */
    tall: {
        dark: "/posters/stack-exploded-tall-dark.webp",
        light: "/posters/stack-exploded-tall-light.webp",
        width: 1078,
        height: 1290,
    },
};
