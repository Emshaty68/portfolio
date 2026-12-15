import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { site } from "../content/site.ts";
import { ThemeSwitch } from "./ThemeSwitch.tsx";

export function SiteHeader() {
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();

    useEffect(() => setOpen(false), [location.key]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open]);

    return (
        <header
            className={`sticky top-0 z-40 bg-bg transition-[border-color] duration-300 border-b ${
                scrolled || open ? "border-rule" : "border-transparent"
            }`}
        >
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
            >
                Skip to content
            </a>
            <div className="container-page flex h-[4.5rem] items-center justify-between gap-6">
                <Link
                    to="/"
                    className="text-[1.0625rem] font-[650] tracking-[-0.01em] [font-stretch:112%]"
                    aria-label={`${site.brand}, home`}
                >
                    {site.brand}
                </Link>

                <nav aria-label="Main" className="ml-auto hidden md:block">
                    <ul className="flex items-center gap-8 text-[0.9375rem] text-ink-2">
                        {site.nav.map((item) => (
                            <li key={item.href}>
                                <Link to={item.href} className="transition-colors hover:text-ink">
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <ThemeSwitch className="ml-auto md:ml-2" />

                <button
                    type="button"
                    className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-md md:hidden"
                    aria-expanded={open}
                    aria-controls="mobile-nav"
                    aria-label={open ? "Close menu" : "Open menu"}
                    onClick={() => setOpen((v) => !v)}
                >
                    {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
                </button>
            </div>

            <nav
                id="mobile-nav"
                aria-label="Main"
                hidden={!open}
                className="border-t border-rule bg-bg md:hidden"
            >
                <ul className="container-page flex flex-col py-3">
                    {site.nav.map((item) => (
                        <li key={item.href}>
                            <Link
                                to={item.href}
                                className="block py-3 text-[1.375rem] font-[600] [font-stretch:110%] tracking-[-0.015em]"
                            >
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    );
}
