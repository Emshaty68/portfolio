/**
 * Geometry of the Stack, without three.js, so the layout rules are unit-tested
 * (scripts/three.test.mjs) and shared by the scene and the poster script.
 */

/** Slab size in world units: width, height, depth; and the gap between slabs at rest. */
export const SLAB = { w: 3.0, h: 0.26, d: 2.0, gap: 0.07 } as const;

/** Extra distance between slab centres when fully exploded. */
export const SPREAD = 0.62;

/** How far the slab being read slides forward, out of the stack. */
export const ACTIVE_SHIFT = 0.42;

/** Camera: on the z axis, looking at the origin, narrow lens so the object barely distorts as it moves. */
export const CAMERA = { z: 14, fov: 18 } as const;

/** Orientation of the object for each anchor (radians); the How I build view turns it to show the layers. */
export const POSE = {
    hero: { x: 0.375, y: -0.575 },
    how: { x: 0.43, y: -0.3 },
} as const;

/** Smoothstep: eases the explode so it starts and settles gently. */
export const ease = (t: number) => t * t * (3 - 2 * t);

/** Vertical centre of slab i (0 = top) of n, at explode e (0..1, already eased). */
export function slabY(i: number, n: number, e: number): number {
    const center = (n - 1) / 2 - i;
    return center * (SLAB.h + SLAB.gap + SPREAD * e);
}

/** Total height of the stack of n slabs at explode e. */
export function stackHeight(n: number, e: number): number {
    return n * SLAB.h + (n - 1) * (SLAB.gap + SPREAD * e);
}

/**
 * Width and height on screen (world units, ignoring perspective) of a box
 * w×h×d rotated by x then y, as three.js applies Euler "XYZ" to an object:
 * R = Rx · Ry, so a corner p maps to Rx(Ry(p)).
 */
export function projectedExtent(w: number, h: number, d: number, rx: number, ry: number) {
    const [cx, sx, cy, sy] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry)];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const px of [-w / 2, w / 2])
        for (const py of [-h / 2, h / 2])
            for (const pz of [-d / 2, d / 2]) {
                // Ry
                const x1 = px * cy + pz * sy;
                const z1 = -px * sy + pz * cy;
                // Rx
                const y2 = py * cx - z1 * sx;
                minX = Math.min(minX, x1);
                maxX = Math.max(maxX, x1);
                minY = Math.min(minY, y2);
                maxY = Math.max(maxY, y2);
            }
    return { w: maxX - minX, h: maxY - minY };
}

/** World units per CSS pixel on the z = 0 plane, for a viewport this many pixels high. */
export function worldPerPixel(viewportHeight: number): number {
    return (2 * CAMERA.z * Math.tan(((CAMERA.fov / 2) * Math.PI) / 180)) / viewportHeight;
}

export interface Rect {
    left: number;
    top: number;
    width: number;
    height: number;
}

/**
 * Where to put the object so it fills an anchor box on the page: the centre
 * in world units and the scale that fits its on-screen extent (at scale 1)
 * inside the box. `fill` leaves a margin, as the posters are cropped with one.
 */
export function fitToRect(
    rect: Rect,
    viewport: { width: number; height: number },
    extent: { w: number; h: number },
    fill = 0.9,
) {
    const unit = worldPerPixel(viewport.height);
    return {
        x: (rect.left + rect.width / 2 - viewport.width / 2) * unit,
        y: (viewport.height / 2 - (rect.top + rect.height / 2)) * unit,
        scale: fill * Math.min((rect.width * unit) / extent.w, (rect.height * unit) / extent.h),
    };
}
