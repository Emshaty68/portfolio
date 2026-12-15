import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";

/** Browser UI colour per theme; matches --color-bg in tokens.css and public/theme-init.js. */
export const THEME_COLOR: Record<Theme, string> = { dark: "#101113", light: "#F1F0EB" };

const STORAGE_KEY = "theme";
const root = () => document.documentElement;

export const getTheme = (): Theme => (root().dataset.theme === "light" ? "light" : "dark");

function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange);
    observer.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
}

/** The current theme. Server render and first hydration use the default (dark). */
export function useTheme(): Theme {
    return useSyncExternalStore(subscribe, getTheme, () => "dark");
}

export const prefersReducedMotion = () =>
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function applyTheme(theme: Theme) {
    root().dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        /* storage blocked: the theme still applies for this visit */
    }
}

/**
 * Switch theme as "turning the lights on": a View Transition whose new state is
 * revealed by a circle growing from the switch. Without View Transitions, or
 * with reduced motion, the swap is instant.
 */
export function toggleTheme(origin?: HTMLElement) {
    const next: Theme = getTheme() === "dark" ? "light" : "dark";
    if (!origin || typeof document.startViewTransition !== "function" || prefersReducedMotion()) {
        applyTheme(next);
        return;
    }

    const rect = origin.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    root().classList.add("theme-vt");
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready
        .then(() => {
            root().animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                { duration: 600, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
            );
        })
        .catch(() => {
            /* transition skipped: the theme is already applied */
        });
    transition.finished.finally(() => root().classList.remove("theme-vt"));
}
