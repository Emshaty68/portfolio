import { Link } from "react-router";
import { site } from "../content/site.ts";
import { ThemeSwitch } from "./ThemeSwitch.tsx";

/** The way home and the light switch, on every page but the home page, which has neither. There is no menu. */
export function SiteHeader() {
    return (
        <header className="site-header vt-morph">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
            >
                Skip to content
            </a>
            <div className="container-page flex h-[4.5rem] items-center justify-between gap-6">
                <Link to="/" className="header-wordmark" aria-label={`${site.brand}, home`}>
                    {site.brand}
                </Link>
                <ThemeSwitch />
            </div>
        </header>
    );
}
