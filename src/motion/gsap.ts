import type { gsap as Gsap } from "gsap";
import type { SplitText as SplitTextType } from "gsap/SplitText";

export interface Motion {
    gsap: typeof Gsap;
    SplitText: typeof SplitTextType;
}

let loading: Promise<Motion> | undefined;

/**
 * GSAP core and SplitText, loaded once and on demand (about 31 KB gz), so they
 * stay out of the initial bundle. ScrollTrigger is not loaded here: reveals
 * use IntersectionObserver, and scrubbed scenes (Phase 4) load it with the
 * scene that needs it.
 */
export function loadMotion(): Promise<Motion> {
    loading ??= Promise.all([import("gsap"), import("gsap/SplitText")]).then(([{ gsap }, { SplitText }]) => {
        gsap.registerPlugin(SplitText);
        gsap.defaults({ ease: "expo.out", duration: 0.9 });
        return { gsap, SplitText };
    });
    return loading;
}
