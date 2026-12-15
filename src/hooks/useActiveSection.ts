import { useEffect, useState } from "react";

/**
 * The id of the section crossing a band just above the middle of the viewport,
 * or null. Pass an empty list to switch it off (e.g. on other pages).
 */
export function useActiveSection(ids: readonly string[]): string | null {
    const [active, setActive] = useState<string | null>(null);
    const key = ids.join(",");

    useEffect(() => {
        setActive(null);
        const sections = key
            .split(",")
            .filter(Boolean)
            .map((id) => document.getElementById(id))
            .filter((el): el is HTMLElement => el !== null);
        if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

        const visible = new Set<string>();
        const observer = new IntersectionObserver(
            (entries) => {
                for (const e of entries) {
                    if (e.isIntersecting) visible.add(e.target.id);
                    else visible.delete(e.target.id);
                }
                // In page order, the last section in the band wins: it's the one being read.
                const current = sections.filter((s) => visible.has(s.id)).at(-1);
                setActive(current?.id ?? null);
            },
            { rootMargin: "-40% 0px -55% 0px" },
        );
        sections.forEach((s) => observer.observe(s));
        return () => observer.disconnect();
    }, [key]);

    return active;
}
