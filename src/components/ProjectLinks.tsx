import { ArrowUpRight } from "lucide-react";
import type { Project } from "../content/types.ts";
import { Action } from "./Action.tsx";
import { GitHubIcon } from "./Icons.tsx";

interface ProjectLinksProps {
    project: Project;
    /** Include a link to the project page. */
    withCaseStudy?: boolean;
}

/** Case study, live site and source links. Only renders links that exist. */
export function ProjectLinks({ project, withCaseStudy = false }: ProjectLinksProps) {
    const { live, source } = project.links;
    return (
        <div className="flex flex-wrap items-center gap-3">
            {withCaseStudy && (
                <Action href={`/projects/${project.slug}`} variant="primary" aria-label={`View project: ${project.title}`}>
                    View project
                </Action>
            )}
            {live && (
                <Action href={live} variant="secondary" aria-label={`Visit the live ${project.title} site`}>
                    Visit site
                    <ArrowUpRight size={16} aria-hidden />
                </Action>
            )}
            {source && (
                <Action href={source} variant="secondary" aria-label={`${project.title} source code on GitHub`}>
                    <GitHubIcon size={16} />
                    Source
                </Action>
            )}
        </div>
    );
}
