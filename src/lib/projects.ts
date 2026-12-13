import { projects } from "../content/projects.ts";
import type { Project, ProjectCategory, StackLayer } from "../content/types.ts";

export const categoryLabels: Record<ProjectCategory, string> = {
    "full-stack": "Full stack",
    frontend: "Front end",
    backend: "Back end",
    mobile: "Mobile",
};

export const statusLabels = {
    live: "Live",
    "in-progress": "In progress",
    archived: "Archived",
} as const;

export function getProject(slug: string): Project | undefined {
    return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects(): Project[] {
    return projects.filter((p) => p.featured);
}

export function getOtherProjects(): Project[] {
    return projects.filter((p) => !p.featured);
}

export function getProjectsByLayer(layer: StackLayer): Project[] {
    return projects.filter((p) => p.layers.includes(layer));
}

/** Categories that have at least one project, in a stable order. */
export function getUsedCategories(): ProjectCategory[] {
    const order: ProjectCategory[] = ["full-stack", "frontend", "backend", "mobile"];
    return order.filter((c) => projects.some((p) => p.category === c));
}

/** The project after this one, wrapping around, for "next project" links. */
export function getNextProject(slug: string): Project | undefined {
    if (projects.length < 2) return undefined;
    const i = projects.findIndex((p) => p.slug === slug);
    return projects[(i + 1) % projects.length];
}

/** "masar.work" from "https://masar.work/". */
export function displayUrl(url: string): string {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export { projects };
