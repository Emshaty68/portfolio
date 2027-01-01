/** The home page's screens, in order. The ids are the sections' ids, so /#work and the rest keep working. */
export const screenIds = ["home", "work", "how", "about", "contact"] as const;

export type Layout = "wide" | "narrow";

/** Phones and upright tablets, or everything else. The same query as in index.css. */
export function currentLayout(): Layout {
    return matchMedia("(max-width: 47.99rem), (max-aspect-ratio: 1/1)").matches ? "narrow" : "wide";
}

/**
 * How one screen looks at the one photo. Lengths are window heights unless
 * they say otherwise; places in the photo go from 0 to 1.
 */
export interface View {
    /** The place in the photo the camera looks at, and where in the window (0 to 1) it stands. */
    focus: [number, number];
    at: [number, number];
    /** How tall the whole photo is. */
    zoom: number;
    /** How far the head is turned and tipped, in radians. */
    turn: number;
    tip: number;
    /** 0 to 1: the head apart in six slabs. */
    apart: number;
    /** 0 to 1: a project showing in the lens of the glasses. */
    lens: number;
    /** The part of the window the dots keep to (left, right, top, bottom), and how softly they end there. */
    keep: [number, number, number, number];
    soft: number;
}

const OPEN: View["keep"] = [-1, 2, -1, 2];
/** The lens's middle and size in the photo. */
export const LENS = { x: 0.3755, y: 0.349, width: 0.193, height: 0.161 };

/** The five views, for a window of this shape. */
export function viewsFor(layout: Layout, width: number, height: number): View[] {
    const wide = width / height;
    if (layout === "narrow") {
        // The name's two lines, as in index.css.
        const name = (Math.min(0.2 * width, 0.13 * height) * 1.9) / height + 0.03;
        return [
            { focus: [0.49, 0.02], at: [0.5, name + 0.015], zoom: Math.min(0.72, 1.55 * wide), turn: 0, tip: 0, apart: 0, lens: 0, keep: [-1, 2, -1, 0.7], soft: 0.08 },
            { focus: [LENS.x, LENS.y], at: [0.5, 0.19], zoom: Math.min(0.3 / LENS.height, (0.86 * wide) / LENS.width), turn: 0, tip: 0, apart: 0, lens: 1, keep: [-1, 2, -1, 0.37], soft: 0.06 },
            { focus: [0.49, 0.48], at: [0.5, 0.18], zoom: 0.25, turn: 0, tip: 0, apart: 1, lens: 0, keep: OPEN, soft: 0.1 },
            { focus: [0.49, 0.36], at: [0.55, 0.17], zoom: 0.55, turn: -0.4, tip: 0, apart: 0, lens: 0, keep: [-1, 2, -1, 0.34], soft: 0.1 },
            { focus: [0.492, 0.33], at: [0.5, 0.13], zoom: 1.75 * wide, turn: 0, tip: 0, apart: 0, lens: 0, keep: [-1, 2, 0, 0.25], soft: 0.004 },
        ];
    }
    const name = Math.min(0.108 * wide, 0.26) * 0.9 + 0.045;
    return [
        { focus: [0.49, 0.02], at: [0.5, name], zoom: 0.98, turn: 0, tip: 0, apart: 0, lens: 0, keep: OPEN, soft: 0.1 },
        { focus: [LENS.x, LENS.y], at: [0.285, 0.5], zoom: Math.min(0.78 / LENS.height, (0.5 * wide) / LENS.width), turn: 0, tip: 0, apart: 0, lens: 1, keep: [-1, 0.53, -1, 2], soft: 0.07 },
        { focus: [0.49, 0.48], at: [0.72, 0.5], zoom: 0.7, turn: 0, tip: 0, apart: 1, lens: 0, keep: OPEN, soft: 0.1 },
        { focus: [0.49, 0.37], at: [0.82, 0.5], zoom: 1.85, turn: -0.42, tip: 0, apart: 0, lens: 0, keep: [0.53, 2, -1, 2], soft: 0.14 },
        { focus: [0.492, 0.335], at: [0.5, 0.2], zoom: 1.62 * wide, turn: 0, tip: 0, apart: 0, lens: 0, keep: [-1, 2, 0, 0.4], soft: 0.003 },
    ];
}
