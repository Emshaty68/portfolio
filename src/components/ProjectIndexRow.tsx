import { Link } from "react-router";
import { useWorkTransition } from "../motion/viewTransition.ts";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "../content/types.ts";
import { displayUrl } from "../lib/projects.ts";

/**
 * A project in the index under the plates: type only, deliberately the
 * opposite density to a plate. The whole row opens the project page; the
 * live-site link sits above that hit area so it stays clickable.
 */
export function ProjectIndexRow({ project, index }: { project: Project; index: number }) {
    const transition = useWorkTransition();
    return (
        <li className="index-row group">
            <span className="t-meta text-ink-3" aria-hidden>
                {String(index + 1).padStart(2, "0")}
            </span>
            <div className="flex flex-col gap-1">
                <h3 className="t-h3">
                    <Link
                        to={`/work/${project.slug}`}
                        className="index-link transition-colors group-hover:text-accent"
                        viewTransition={transition}
                    >
                        {project.title}
                    </Link>
                </h3>
                <p className="max-w-[34rem] text-ink-2">{project.summary}</p>
            </div>
            <p className="t-small flex flex-col gap-1">
                <span>{project.role}</span>
                <span className="text-ink-3">{project.stack.join(", ")}</span>
            </p>
            <p className="t-small">
                {project.links.live && (
                    <a
                        href={project.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 link inline-flex items-center gap-1 text-ink-2 hover:text-ink"
                    >
                        {displayUrl(project.links.live)}
                        <ArrowUpRight size={14} aria-hidden />
                        <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                )}
            </p>
        </li>
    );
}
