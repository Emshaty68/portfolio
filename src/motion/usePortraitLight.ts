import { useEffect, useRef } from "react";
import { motionAllowed } from "./policy.ts";

/**
 * Moves the portrait's key light (--light-x, --light-y) toward the pointer.
 * Only on devices that hover and only when motion is allowed; elsewhere the
 * light stays where the CSS puts it. One rAF per pointer move, no layout reads
 * beyond the element's own rect.
 */
export function usePortraitLight<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || !motionAllowed() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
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
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
            cancelAnimationFrame(frame);
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
        };
    }, []);
    return ref;
}
