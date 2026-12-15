import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { site } from "../content/site.ts";
import { useActiveSection } from "../hooks/useActiveSection.ts";
import { ThemeSwitch } from "./ThemeSwitch.tsx";

const sectionIds = site.nav.map((item) => item.href.split("#")[1]).filter(Boolean);

export function SiteHeader() {
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const location = useLocation();
    const onHome = location.pathname === "/";
    const activeSection = useActiveSection(onHome ? sectionIds : []);

    /** aria-current for a nav link: the section being read on the home page, or Work on the work pages. */
    const current = (href: string): "location" | "true" | undefined => {
        const id = href.split("#")[1];
        if (onHome) return id === activeSection ? "location" : undefined;
        return id === "work" && location.pathname.startsWith("/work") ? "true" : undefined;
    };

    useEffect(() => setOpen(false), [location.key]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            setOpen(false);
            toggleRef.current?.focus();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open]);

    return (
        <header
            className={`site-header vt-morph sticky top-0 z-40 border-b bg-bg transition-[border-color] duration-300 ${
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
                <Link to="/" className="header-wordmark" aria-label={`${site.brand}, home`}>
                    {site.brand}
                </Link>

                <nav aria-label="Main" className="ml-auto hidden md:block">
                    <ul className="flex items-center gap-8 text-[0.9375rem] text-ink-2">
                        {site.nav.map((item) => (
                            <li key={item.href}>
                                <Link to={item.href} className="nav-link" aria-current={current(item.href)}>
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <ThemeSwitch className="ml-auto md:ml-2" />

                <button
                    ref={toggleRef}
                    type="button"
                    className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-md md:hidden"
                    aria-expanded={open}
                    aria-controls="mobile-nav"
                    aria-label={open ? "Close menu" : "Open menu"}
                    onClick={() => setOpen((v) => !v)}
                >
                    {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
                </button>
            </div>

            <nav id="mobile-nav" aria-label="Main" hidden={!open} className="border-t border-rule bg-bg md:hidden">
                <ul className="container-page flex flex-col py-3">
                    {site.nav.map((item, i) => (
                        <li key={item.href} className="border-b border-rule last:border-b-0">
                            <Link
                                to={item.href}
                                aria-current={current(item.href)}
                                className="flex items-baseline gap-4 py-4 text-[1.5rem] font-[600] tracking-[-0.015em] [font-stretch:110%] aria-[current]:text-accent"
                            >
                                <span className="t-meta text-ink-3" aria-hidden="true">
                                    {String(i + 2).padStart(2, "0")}
                                </span>
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    );
}
