/**
 * The home page's one clock. The landscape and every piece of text are placed
 * from `camera`, in the same frame, so nothing can run ahead of anything else.
 *
 * `at` is how far into the screen the camera has gone: 0 at the first place,
 * 4 at the last, and every value between is a real place on the way.
 */
export const camera = {
    at: 0,
    /** Where the pointer looks, eased, from -1 to 1. */
    lookX: 0,
    lookY: 0,
    /** Seconds, for what lives in the landscape; 0 when motion is reduced. */
    time: 0,
};

/** How firmly the camera is drawn to where it is going: it gets there, without overshooting, in under two and a half seconds. */
const PULL = 3.8;

let target = 0;
let speed = 0;
let aimX = 0;
let aimY = 0;
let frame = 0;
let last = 0;
let drawn = 0;
let stirred = -Infinity;
let moving = true;
const listeners = new Set<() => void>();

export const travelling = () => camera.at !== target;

function tick(ms: number) {
    frame = requestAnimationFrame(tick);
    const now = ms / 1000;
    // Half the frames while nothing but the landscape's own small movements is going on.
    if (!travelling() && now - stirred > 1.5 && now - drawn < 0.03) return;
    const passed = Math.min(0.05, now - last || 0.016);
    last = drawn = now;
    camera.time = now % 3600;
    const ease = 1 - Math.exp(-4 * passed);
    camera.lookX += (aimX - camera.lookX) * ease;
    camera.lookY += (aimY - camera.lookY) * ease;
    if (travelling()) {
        // A critically damped spring, solved exactly, so the frame rate makes no difference.
        const away = camera.at - target;
        const push = (speed + PULL * away) * passed;
        const fade = Math.exp(-PULL * passed);
        camera.at = target + (away + push) * fade;
        speed = (speed - PULL * push) * fade;
        if (Math.abs(camera.at - target) < 0.001 && Math.abs(speed) < 0.01) {
            camera.at = target;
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

/** Start over at a place, with or without motion. */
export function resetCamera(at: number, motion: boolean) {
    Object.assign(camera, { at, lookX: 0, lookY: 0, time: 0 });
    target = at;
    speed = aimX = aimY = 0;
    moving = motion;
    cancelAnimationFrame(frame);
    frame = motion && listeners.size ? requestAnimationFrame(tick) : 0;
    listeners.forEach((l) => l());
}

/** Go to a place, or, while a wheel or a finger is at work, to anywhere between two. */
export function travelTo(to: number) {
    target = to;
    if (moving) return;
    camera.at = to;
    listeners.forEach((l) => l());
}

export function lookAt(x: number, y: number) {
    if (!moving) return;
    aimX = x;
    aimY = y;
    stirred = performance.now() / 1000;
}
