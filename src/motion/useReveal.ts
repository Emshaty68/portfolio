import { useCallback, useEffect, useRef } from "react";
import { loadMotion, type Motion } from "./gsap.ts";
import { motionAllowed, whenIdle } from "./policy.ts";

interface RevealOptions {
    /** Elements to animate, relative to the ref. Default: its direct children. */
    targets?: string;
    /** Start offset in px; motion is transform and opacity only, so it never shifts layout. */
    y?: number;
    /** Seconds between targets. */
    stagger?: number;
}

/**
 * Shared engine for both hooks. Content is visible by default (no-JS,
 * prerender, reduced motion). Once GSAP has loaded after first paint, only an
 * element still below the viewport is put into its start state, so nothing
 * the reader has seen ever disappears. It plays when it scrolls into view, or
 * at once if focus moves into it, so keyboard users never land on hidden
 * content.
 */
function useScrollReveal<T extends HTMLElement>(
    prepare: (el: T, motion: Motion) => { play: () => void; revert: () => void } | undefined,
) {
    const ref = useRef<T>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || !motionAllowed()) return;
        let cleanup = () => {};
        let cancelled = false;
        const cancelIdle = whenIdle(() => {
            loadMotion().then((motion) => {
                if (cancelled || el.getBoundingClientRect().top < innerHeight) return;
                const reveal = prepare(el, motion);
                if (!reveal) return;
                let played = false;
                const play = () => {
                    if (played) return;
                    played = true;
                    observer.disconnect();
                    el.removeEventListener("focusin", play);
                    reveal.play();
                };
                const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && play(), {
                    rootMargin: "0px 0px -12% 0px",
                });
                observer.observe(el);
                el.addEventListener("focusin", play);
                cleanup = () => {
                    observer.disconnect();
                    el.removeEventListener("focusin", play);
                    reveal.revert();
                };
            });
        });
        return () => {
            cancelled = true;
            cancelIdle();
            cleanup();
        };
    }, [prepare]);
    return ref;
}

/** Fade and rise a group of elements as it enters the viewport. */
export function useReveal<T extends HTMLElement = HTMLElement>({ targets = ":scope > *", y = 24, stagger = 0.08 }: RevealOptions = {}) {
    return useScrollReveal<T>(
        useCallback((el: T, { gsap }: Motion) => {
            const items = el.querySelectorAll<HTMLElement>(targets);
            if (!items.length) return;
            gsap.set(items, { opacity: 0, y });
            return {
                play: () => gsap.to(items, { opacity: 1, y: 0, stagger, clearProps: "opacity,transform" }),
                revert: () => gsap.set(items, { clearProps: "opacity,transform" }),
            };
        }, [targets, y, stagger]),
    );
}

/**
 * Rise a heading line by line from behind a mask as it enters the viewport.
 * Use on headings only: SplitText puts aria-label on the element, which is
 * valid on a heading but not on a <p>. The split is reverted when the
 * animation ends, so the heading is plain text again for resizing and
 * assistive technology.
 */
export function useSplitReveal<T extends HTMLElement = HTMLHeadingElement>() {
    return useScrollReveal<T>(
        useCallback((el: T, { gsap, SplitText }: Motion) => {
            gsap.set(el, { opacity: 0 });
            let split: InstanceType<typeof SplitText> | undefined;
            return {
                play: () => {
                    split = SplitText.create(el, { type: "lines", mask: "lines", aria: "auto" });
                    gsap.set(el, { opacity: 1 });
                    gsap.from(split.lines, {
                        yPercent: 105,
                        stagger: 0.1,
                        duration: 1,
                        onComplete: () => {
                            split?.revert();
                            split = undefined;
                        },
                    });
                },
                revert: () => {
                    split?.revert();
                    gsap.set(el, { clearProps: "opacity" });
                },
            };
        }, []),
    );
}
