import { Link } from "react-router";
import { morph, useWorkTransition } from "../motion/viewTransition.ts";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "../content/types.ts";
import { categoryLabels, displayUrl, statusLabels } from "../lib/projects.ts";
import { usePointerLight } from "../motion/usePointerLight.ts";
import { LayerStrip } from "./LayerStrip.tsx";

interface ProjectPlateProps {
    project: Project;
    /** Position in the list, shown as "01", "02"… */
    index: number;
    /** Puts the screenshot on the right, so a run of plates doesn't read as stamped out. */
    reverse?: boolean;
    headingLevel?: "h2" | "h3";
}

/**
 * A project on the light table (W-01): its screenshot on a plate, lit by the
 * studio's key light where the pointer is, beside its index, title, summary
 * and the layers it touched. The title's link covers the whole plate; the
 * live-site link sits above it so it stays its own target.
 */
export function ProjectPlate({ project, index, reverse = false, headingLevel = "h3" }: ProjectPlateProps) {
    const Heading = headingLevel;
    const ref = usePointerLight<HTMLElement>(".plate-media");
    const headingId = `project-${project.slug}`;
    const transition = useWorkTransition();
    return (
        <article ref={ref} aria-labelledby={headingId} className="plate group" data-reverse={reverse || undefined}>
            <figure className="plate-media vt-morph" style={morph.cover(project.slug)}>
                <img
                    src={project.cover.src}
                    alt=""
                    width={project.cover.width}
                    height={project.cover.height}
                    loading="lazy"
                    decoding="async"
                />
            </figure>

            <div className="plate-text">
                <p className="t-meta flex items-center gap-3 text-ink-3">
                    <span className="text-ink">{String(index + 1).padStart(2, "0")}</span>
                    <span className="h-px w-6 bg-rule" aria-hidden />
                    <span>
                        {categoryLabels[project.category]} · {statusLabels[project.status]}
                        {project.year && <> · {project.year}</>}
                    </span>
                </p>
                <Heading id={headingId} className="plate-title t-serif vt-morph" style={morph.title(project.slug)}>
                    <Link to={`/work/${project.slug}`} className="plate-link" viewTransition={transition}>
                        {project.title}
                    </Link>
                </Heading>
                <p className="text-ink-2">{project.summary}</p>
                <dl className="plate-facts t-small">
                    <dt className="text-ink-3">Role</dt>
                    <dd>{project.role}</dd>
                    <dt className="text-ink-3">Stack</dt>
                    <dd>{project.stack.join(", ")}</dd>
                    {project.timeline && (
                        <>
                            <dt className="text-ink-3">Timeline</dt>
                            <dd>{project.timeline}</dd>
                        </>
                    )}
                </dl>
                <LayerStrip layers={project.layers} />
                <p className="flex flex-wrap items-center gap-x-6 gap-y-2 t-small">
                    <span className="plate-cue" aria-hidden>
                        Read the case study
                    </span>
                    {project.links.live && (
                        <a
                            href={project.links.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="plate-external link inline-flex items-center gap-1 text-ink-2 hover:text-ink"
                        >
                            {displayUrl(project.links.live)}
                            <ArrowUpRight size={14} aria-hidden />
                            <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                    )}
                </p>
            </div>
        </article>
    );
}
