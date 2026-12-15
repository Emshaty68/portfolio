import { useEffect, useState, type RefObject } from "react";
import { Link } from "react-router";
import { capabilities } from "../content/capabilities.ts";
import { SectionHeading } from "../components/SectionHeading.tsx";
import { getProjectsByLayer } from "../lib/projects.ts";
import { useReveal } from "../motion/useReveal.ts";
import { ThreeSlot } from "../three/ThreeSlot.tsx";
import { stackExplodedPoster } from "../three/posters.ts";
import { setActiveLayer } from "../three/stack.ts";

/**
 * The index of the row being read: the row crossing a band just above the
 * middle of the viewport (the band useActiveSection uses), or -1. It is
 * shared with the Stack, which slides the matching slab out and lights it.
 */
function useActiveRow(listRef: RefObject<HTMLOListElement | null>): number {
    const [active, setActive] = useState(-1);
    useEffect(() => {
        const rows = [...(listRef.current?.children ?? [])];
        if (rows.length === 0 || typeof IntersectionObserver === "undefined") return;
        const inBand = new Set<Element>();
        const observer = new IntersectionObserver(
            (entries) => {
                for (const e of entries) e.isIntersecting ? inBand.add(e.target) : inBand.delete(e.target);
                // In page order, the last row in the band wins, as for the nav.
                let current = -1;
                rows.forEach((r, i) => inBand.has(r) && (current = i));
                setActive(current);
            },
            { rootMargin: "-40% 0px -55% 0px" },
        );
        rows.forEach((r) => observer.observe(r));
        return () => observer.disconnect();
    }, [listRef]);
    useEffect(() => setActiveLayer(active), [active]);
    useEffect(() => () => setActiveLayer(-1), []);
    return active;
}

/**
 * 03: the layers of a web application as a diagram. The Stack is pinned on
 * the left while the rows scroll past it: it separates into its layers as the
 * section arrives, and the layer being read slides out of it (src/three/).
 * Every fact is in the rows; the figure is decorative.
 */
export function HowIBuild() {
    const listRef = useReveal<HTMLOListElement>();
    const active = useActiveRow(listRef);
    return (
        <section id="how" aria-labelledby="how-title" className="section-pad container-page">
            <SectionHeading id="how-title" title="How I" accent="build" index="03 / 05">
                <p>
                    The parts of a web application I work on, from the screen people use down to how it reaches
                    production, and the projects where I built each one.
                </p>
            </SectionHeading>

            <div className="mt-12 grid gap-10 md:mt-20 md:grid-cols-12 md:gap-8">
                <div className="md:sticky md:top-28 md:col-span-5 md:self-start">
                    <ThreeSlot scene={null} anchor="how" poster={stackExplodedPoster} className="how-stack" />
                </div>

                <ol ref={listRef} className="md:col-span-7">
                    {capabilities.map((c, i) => {
                        const used = getProjectsByLayer(c.layer);
                        return (
                            <li key={c.layer} className="how-row" data-active={active === i || undefined}>
                                <span className="how-index t-meta pt-1.5" aria-hidden="true">
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                <div className="flex flex-col gap-3">
                                    <h3 className="t-h3">{c.title}</h3>
                                    <p className="max-w-[36rem] text-ink-2">{c.summary}</p>
                                    {c.tools.length > 0 && (
                                        <p className="t-meta text-ink-3">
                                            <span className="sr-only">Tools: </span>
                                            {c.tools.join(" · ")}
                                        </p>
                                    )}
                                    {used.length > 0 && (
                                        <p className="t-small text-ink-2">
                                            Used in{" "}
                                            {used.map((p, j) => (
                                                <span key={p.slug}>
                                                    {j > 0 && (j === used.length - 1 ? " and " : ", ")}
                                                    <Link to={`/work/${p.slug}`} className="link text-ink hover:text-accent">
                                                        {p.title}
                                                    </Link>
                                                </span>
                                            ))}
                                        </p>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}
