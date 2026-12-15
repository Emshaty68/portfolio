import { useEffect, useRef } from "react";
import { motionAllowed } from "./policy.ts";

/**
 * Moves a key light (--light-x, --light-y, in % of the lit element) toward the
 * pointer: the About portrait and the work plates. Only on devices that hover
 * and only when motion is allowed; elsewhere the light stays where the CSS
 * puts it. One rAF per pointer move, no layout reads beyond one rect.
 *
 * The listeners go on the returned ref's element; `lit` names a descendant to
 * measure and light instead (a plate lights its screenshot while the whole
 * plate takes the pointer).
 */
export function usePointerLight<T extends HTMLElement>(lit?: string) {
    const ref = useRef<T>(null);
    useEffect(() => {
        const host = ref.current;
        if (!host || !motionAllowed() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        const el = (lit ? host.querySelector<HTMLElement>(lit) : null) ?? host;
        let frame = 0;
        const move = (e: PointerEvent) => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const r = el.getBoundingClientRect();
                const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
                const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
                el.style.setProperty("--light-x", `${(x * 100).toFixed(1)}%`);
                el.style.setProperty("--light-y", `${(y * 100).toFixed(1)}%`);
            });
        };
        const leave = () => {
            cancelAnimationFrame(frame);
            el.style.removeProperty("--light-x");
            el.style.removeProperty("--light-y");
        };
        host.addEventListener("pointermove", move);
        host.addEventListener("pointerleave", leave);
        return () => {
            cancelAnimationFrame(frame);
            host.removeEventListener("pointermove", move);
            host.removeEventListener("pointerleave", leave);
        };
    }, [lit]);
    return ref;
}
