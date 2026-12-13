import { Link } from "react-router";
import type { Project } from "../content/types.ts";
import { categoryLabels, statusLabels } from "../lib/projects.ts";
import { ProjectMeta } from "./ProjectMeta.tsx";
import { ProjectLinks } from "./ProjectLinks.tsx";
import { LayerStrip } from "./LayerStrip.tsx";

interface ProjectFeatureProps {
    project: Project;
    /** Position in the list, shown as "01", "02"… */
    index: number;
    /** Puts the image on the right. Alternating keeps a run of features from feeling stamped out. */
    reverse?: boolean;
    priority?: boolean;
}

/** Large presentation for featured projects on the home page. */
export function ProjectFeature({ project, index, reverse = false, priority = false }: ProjectFeatureProps) {
    const headingId = `project-${project.slug}`;
    const href = `/projects/${project.slug}`;
    return (
        <article aria-labelledby={headingId} className="grid items-center gap-8 md:grid-cols-12 md:gap-10">
            <Link
                to={href}
                className={`frame md:col-span-7 ${reverse ? "md:order-2 md:col-start-6" : ""}`}
                tabIndex={-1}
                aria-hidden
            >
                <img
                    src={project.cover.src}
                    alt=""
                    width={project.cover.width}
                    height={project.cover.height}
                    loading={priority ? "eager" : "lazy"}
                    decoding="async"
                />
            </Link>

            <div className={`flex flex-col gap-7 md:col-span-5 ${reverse ? "md:order-1 md:pr-6" : "md:pl-6"}`}>
                <div className="flex flex-col gap-3">
                    <p className="t-small flex items-center gap-3 text-ink-3">
                        <span className="font-[600] tabular-nums text-ink">{String(index + 1).padStart(2, "0")}</span>
                        <span className="h-px w-6 bg-rule" aria-hidden />
                        <span>
                            {categoryLabels[project.category]} · {statusLabels[project.status]}
                            {project.year && <> · {project.year}</>}
                        </span>
                    </p>
                    <h3 id={headingId} className="t-h1">
                        <Link to={href} className="transition-colors hover:text-accent">
                            {project.title}
                        </Link>
                    </h3>
                    <p className="t-lead text-ink-2">{project.summary}</p>
                </div>
                <LayerStrip layers={project.layers} />
                <ProjectMeta project={project} />
                <ProjectLinks project={project} withCaseStudy />
            </div>
        </article>
    );
}
