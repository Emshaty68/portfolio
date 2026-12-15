import { Link } from "react-router";
import { capabilities } from "../content/capabilities.ts";
import { SectionHeading } from "../components/SectionHeading.tsx";
import { getProjectsByLayer } from "../lib/projects.ts";
import { useReveal } from "../motion/useReveal.ts";

/** A small vertical stack with the current layer filled in. */
function LayerMarker({ index, total }: { index: number; total: number }) {
    return (
        <span className="flex w-6 shrink-0 flex-col gap-[3px] pt-2" aria-hidden>
            {Array.from({ length: total }, (_, i) => (
                <span key={i} className={`h-[3px] rounded-full ${i === index ? "bg-accent" : "bg-rule"}`} />
            ))}
        </span>
    );
}

export function Capabilities() {
    const listRef = useReveal<HTMLOListElement>();
    return (
        <section id="how" aria-labelledby="capabilities-title" className="container-page py-16 md:py-24">
            <SectionHeading id="capabilities-title" title="Capabilities">
                <p>
                    The parts of a web application I work on, from the screen people use down to how it reaches
                    production.
                </p>
            </SectionHeading>

            <ol ref={listRef} className="mt-12 md:mt-16">
                {capabilities.map((c, i) => {
                    const used = getProjectsByLayer(c.layer);
                    return (
                        <li
                            key={c.layer}
                            className="grid gap-4 border-t border-rule py-8 first:border-t-0 md:grid-cols-12 md:gap-8 md:py-10"
                        >
                            <div className="flex gap-4 md:col-span-4">
                                <LayerMarker index={i} total={capabilities.length} />
                                <h3 className="t-h3">{c.title}</h3>
                            </div>
                            <div className="flex flex-col gap-3 pl-10 md:col-span-5 md:pl-0">
                                <p className="text-ink-2">{c.summary}</p>
                                {c.tools.length > 0 && <p className="t-small text-ink">{c.tools.join(", ")}</p>}
                            </div>
                            {used.length > 0 && (
                                <div className="pl-10 t-small md:col-span-3 md:pl-0">
                                    <p className="text-ink-3">Used in</p>
                                    <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                                        {used.map((p) => (
                                            <li key={p.slug}>
                                                <Link to={`/projects/${p.slug}`} className="link hover:text-accent">
                                                    {p.title}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
