import { Link } from "react-router";
import type { Project } from "../content/types.ts";
import { ProjectMeta } from "./ProjectMeta.tsx";
import { ProjectLinks } from "./ProjectLinks.tsx";

interface ProjectFeatureProps {
    project: Project;
    /** Puts the image on the right. Alternating keeps a run of features from feeling stamped out. */
    reverse?: boolean;
    priority?: boolean;
}

/** Large presentation for featured projects on the home page. */
export function ProjectFeature({ project, reverse = false, priority = false }: ProjectFeatureProps) {
    const headingId = `project-${project.slug}`;
    return (
        <article aria-labelledby={headingId} className="grid items-center gap-8 md:grid-cols-12 md:gap-10">
            <Link
                to={`/projects/${project.slug}`}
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

            <div className={`flex flex-col gap-6 md:col-span-5 ${reverse ? "md:order-1 md:pr-6" : "md:pl-6"}`}>
                <div className="flex flex-col gap-3">
                    <h3 id={headingId} className="t-h1">
                        <Link to={`/projects/${project.slug}`} className="hover:text-accent transition-colors">
                            {project.title}
                        </Link>
                    </h3>
                    <p className="t-lead text-ink-2">{project.summary}</p>
                </div>
                <ProjectMeta project={project} />
                <ProjectLinks project={project} withCaseStudy />
            </div>
        </article>
    );
}
