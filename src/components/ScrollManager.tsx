import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

/** Where each history entry was last scrolled to, by location key. */
const positions = new Map<string, number>();

/**
 * Scrolls to the top on page changes, or to the element named in the hash.
 * Back and Forward return to where that page was left, so a case study's
 * cover can morph back into its plate (W-04).
 *
 * Layout effects, so the scroll lands before the browser paints and before a
 * View Transition captures the new page. Keyed on location.key so clicking
 * the same in-page link twice still scrolls.
 */
export function ScrollManager() {
    const { pathname, hash, key } = useLocation();
    const navigationType = useNavigationType();

    useLayoutEffect(() => {
        history.scrollRestoration = "manual";
    }, []);

    // Remember this entry's position. Removed synchronously on navigation, so
    // the next page's scroll is never recorded against this entry.
    useLayoutEffect(() => {
        const save = () => positions.set(key, scrollY);
        addEventListener("scroll", save, { passive: true });
        return () => removeEventListener("scroll", save);
    }, [key]);

    useLayoutEffect(() => {
        const saved = navigationType === "POP" ? positions.get(key) : undefined;
        if (saved !== undefined) {
            window.scrollTo(0, saved);
            return;
        }
        if (hash) {
            const el = document.getElementById(decodeURIComponent(hash.slice(1)));
            if (el) {
                el.scrollIntoView();
                // Move focus for keyboard and screen reader users without scrolling again.
                const heading = el.querySelector<HTMLElement>("h1, h2");
                const target = heading ?? el;
                if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
                target.focus({ preventScroll: true });
                return;
            }
        }
        window.scrollTo(0, 0);
    }, [pathname, hash, key, navigationType]);

    return null;
}
