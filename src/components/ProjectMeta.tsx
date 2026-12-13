import type { Project } from "../content/types.ts";
import { categoryLabels, statusLabels } from "../lib/projects.ts";

interface ProjectMetaProps {
    project: Project;
    /** "compact" shows role, stack and timeline; "full" adds type and status. */
    variant?: "compact" | "full";
    className?: string;
}

/** Key facts about a project as a definition list. Empty fields are skipped. */
export function ProjectMeta({ project, variant = "compact", className = "" }: ProjectMetaProps) {
    const rows: [string, string | undefined][] = [
        ["Role", project.role],
        ["Stack", project.stack.join(", ")],
        ["Timeline", project.timeline],
    ];
    if (variant === "full") {
        rows.push(["Type", categoryLabels[project.category]], ["Status", statusLabels[project.status]]);
        if (project.client) rows.push(["Client", project.client]);
        if (project.year) rows.push(["Year", project.year]);
    }

    return (
        <dl className={`grid gap-x-6 gap-y-3 t-small sm:grid-cols-[6.5rem_1fr] ${className}`}>
            {rows
                .filter(([, v]) => v)
                .map(([label, value]) => (
                    <div key={label} className="contents">
                        <dt className="text-ink-3">{label}</dt>
                        <dd className="-mt-2 text-ink sm:mt-0">{value}</dd>
                    </div>
                ))}
        </dl>
    );
}
