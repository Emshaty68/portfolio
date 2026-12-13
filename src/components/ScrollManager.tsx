import { useEffect } from "react";
import { useLocation } from "react-router";

/**
 * Scrolls to the top on page changes, or to the element named in the hash.
 * Keyed on location.key so clicking the same in-page link twice still scrolls.
 */
export function ScrollManager() {
    const { pathname, hash, key } = useLocation();

    useEffect(() => {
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
    }, [pathname, hash, key]);

    return null;
}
