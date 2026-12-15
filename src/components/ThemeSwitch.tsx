import { toggleTheme, useTheme } from "../theme/theme.ts";

/**
 * The theme switch, drawn as a light switch: pressed means the lights are on
 * (light theme). The visible label is the accessible name; aria-pressed
 * carries the state.
 */
export function ThemeSwitch({ className = "" }: { className?: string }) {
    const on = useTheme() === "light";
    return (
        <button
            type="button"
            className={`theme-switch ${className}`}
            aria-pressed={on}
            onClick={(e) => toggleTheme(e.currentTarget)}
        >
            <span className="t-meta">Lights</span>
            <span className="theme-switch-track" aria-hidden="true">
                <span className="theme-switch-knob" />
            </span>
        </button>
    );
}
