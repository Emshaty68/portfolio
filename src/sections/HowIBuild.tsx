import { Link } from "react-router";
import { capabilities } from "../content/capabilities.ts";
import { SectionHeading } from "../components/SectionHeading.tsx";
import { getProjectsByLayer } from "../lib/projects.ts";
import { useReveal } from "../motion/useReveal.ts";
import { ThreeSlot } from "../three/ThreeSlot.tsx";
import { stackPoster } from "../three/posters.ts";

/**
 * 03: the layers of a web application as a diagram. The Stack is pinned on
 * the left while the rows scroll past it (Phase 4 explodes it and lights the
 * active layer). Every fact is in the rows; the figure is decorative.
 */
export function HowIBuild() {
    const listRef = useReveal<HTMLOListElement>();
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
                    <ThreeSlot scene={null} anchor="how" poster={stackPoster} className="how-stack" />
                </div>

                <ol ref={listRef} className="md:col-span-7">
                    {capabilities.map((c, i) => {
                        const used = getProjectsByLayer(c.layer);
                        return (
                            <li key={c.layer} className="how-row">
                                <span className="t-meta text-ink-3 pt-1.5" aria-hidden="true">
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
