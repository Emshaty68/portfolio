/**
 * The home page's one clock. Everything that moves (the portrait's
 * dots and every piece of text) is placed from `camera`, in the same frame, so
 * nothing can run ahead of anything else.
 *
 * `at` is the position along the journey: 0 on the first screen, 4 on the
 * last, and every value between is a real place part-way.
 */
export const camera = {
    at: 0,
    /** Where the pointer looks, eased, from -1 to 1. */
    lookX: 0,
    lookY: 0,
    /** Seconds, for the slow drift; 0 when motion is reduced. */
    time: 0,
    /** The project in the lens, and the layer being read (-1: none). */
    project: 0,
    layer: -1,
    /** Draw again after changing one of those; only needed when motion is reduced. */
    changed: () => {
        if (!moving) listeners.forEach((l) => l());
    },
};

/** Seconds from one screen to the next, and for each further one. */
const STEP = 2;
const FURTHER = 0.45;

interface Journey {
    from: number;
    to: number;
    /** Speed at the start, in screens per journey, so a change of mind part-way has no jolt. */
    speed: number;
    start: number;
    seconds: number;
}

let journey: Journey | null = null;
let speed = 0;
let aimX = 0;
let aimY = 0;
let frame = 0;
let last = 0;
let drawn = 0;
let stirred = -Infinity;
let moving = true;
const listeners = new Set<() => void>();

export const travelling = () => journey !== null;

/** Ease from rest to rest (smootherstep), or from the current speed to rest. */
function place({ from, to, speed, start, seconds }: Journey, now: number): number {
    const s = Math.min(1, Math.max(0, (now - start) / seconds));
    const s3 = s * s * s;
    return from + speed * (s - 6 * s3 + 8 * s3 * s - 3 * s3 * s * s) + (to - from) * (10 * s3 - 15 * s3 * s + 6 * s3 * s * s);
}

function tick(ms: number) {
    frame = requestAnimationFrame(tick);
    const now = ms / 1000;
    // Half the frames while only the slow drift is going on.
    if (!journey && now - stirred > 1.5 && now - drawn < 0.03) return;
    const passed = Math.min(0.05, now - last || 0.016);
    last = drawn = now;
    camera.time = now % 3600;
    const ease = 1 - Math.exp(-4 * passed);
    camera.lookX += (aimX - camera.lookX) * ease;
    camera.lookY += (aimY - camera.lookY) * ease;
    if (journey) {
        const before = camera.at;
        camera.at = place(journey, now);
        speed = (camera.at - before) / passed;
        if (now >= journey.start + journey.seconds) {
            camera.at = journey.to;
            journey = null;
            speed = 0;
        }
    }
    listeners.forEach((l) => l());
}

/** Run `draw` every frame, or, with motion reduced, whenever something changes. Returns a function that stops it. */
export function onFrame(draw: () => void): () => void {
    listeners.add(draw);
    if (moving && !frame) frame = requestAnimationFrame(tick);
    return () => {
        listeners.delete(draw);
        if (listeners.size) return;
        cancelAnimationFrame(frame);
        frame = 0;
    };
}

/** Start over at a screen, with or without motion. */
export function resetCamera(at: number, motion: boolean) {
    Object.assign(camera, { at, lookX: 0, lookY: 0, time: 0 });
    journey = null;
    speed = aimX = aimY = 0;
    moving = motion;
    cancelAnimationFrame(frame);
    frame = motion && listeners.size ? requestAnimationFrame(tick) : 0;
    listeners.forEach((l) => l());
}

export function travelTo(to: number) {
    if (!moving) {
        camera.at = to;
        listeners.forEach((l) => l());
        return;
    }
    const distance = Math.abs(to - camera.at);
    if (distance < 0.001) return;
    const seconds = distance <= 1 ? STEP * (0.55 + 0.45 * distance) : STEP + FURTHER * (distance - 1);
    journey = { from: camera.at, to, speed: speed * seconds, start: performance.now() / 1000, seconds };
}

/** Move by hand (a finger dragging). */
export function holdAt(at: number) {
    journey = null;
    speed = 0;
    stirred = performance.now() / 1000;
    camera.at = at;
    if (!moving) listeners.forEach((l) => l());
}

export function lookAt(x: number, y: number) {
    if (!moving) return;
    aimX = x;
    aimY = y;
    stirred = performance.now() / 1000;
}
