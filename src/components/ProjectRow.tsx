import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "../content/types.ts";
import { displayUrl } from "../lib/projects.ts";
import { LayerStrip } from "./LayerStrip.tsx";

/**
 * Compact, scannable entry for project lists. The whole row opens the project
 * page; the live-site link sits above that hit area so it stays clickable.
 */
export function ProjectRow({ project, headingLevel = "h3" }: { project: Project; headingLevel?: "h2" | "h3" }) {
    const Heading = headingLevel;
    return (
        <li className="group relative grid grid-cols-[7rem_1fr] gap-x-5 gap-y-3 border-t border-rule py-6 sm:grid-cols-[11rem_1fr] md:grid-cols-12 md:gap-x-8 md:py-8">
            <div className="row-span-2 self-start overflow-hidden rounded-[var(--radius-sm)] bg-bg-raised md:col-span-3 md:row-span-1">
                <img
                    src={project.cover.src}
                    alt=""
                    width={project.cover.width}
                    height={project.cover.height}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-5">
                <Heading className="t-h3">
                    <Link
                        to={`/projects/${project.slug}`}
                        className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent transition-colors"
                    >
                        {project.title}
                    </Link>
                </Heading>
                <p className="text-ink-2 max-w-[34rem]">{project.summary}</p>
            </div>

            <div className="col-start-2 flex flex-col gap-1 t-small md:col-span-4 md:col-start-9">
                <p className="text-ink">{project.role}</p>
                <p className="text-ink-3">{project.stack.join(", ")}</p>
                <LayerStrip layers={project.layers} className="mt-3 max-w-[22rem]" />
                {project.links.live && (
                    <a
                        href={project.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 mt-2 inline-flex w-fit items-center gap-1 text-ink-2 link hover:text-accent"
                    >
                        {displayUrl(project.links.live)}
                        <ArrowUpRight size={14} aria-hidden />
                        <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                )}
            </div>
        </li>
    );
}
