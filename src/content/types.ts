/**
 * Content model for the portfolio.
 *
 * Everything the site renders about projects, experience and capabilities is
 * typed here. To add a project, add one entry to `projects.ts` and drop its
 * images into `public/images/projects/<slug>/`. No component changes needed.
 */

/** The layers of a web application. Used to connect projects to capabilities. */
export type StackLayer = "interface" | "state" | "api" | "data" | "auth" | "delivery";

export type ProjectCategory = "full-stack" | "frontend" | "backend" | "mobile";

export type ProjectStatus = "live" | "in-progress" | "archived";

export interface ProjectImage {
    /** Path under /public, e.g. "/images/projects/masar/masar-1.webp". */
    src: string;
    /** Describe what the screenshot shows, for screen readers. */
    alt: string;
    width: number;
    height: number;
    /** Optional caption shown in the gallery. */
    caption?: string;
}

/**
 * A free-form block on the project page, for case-study detail such as
 * "Problem", "Architecture", "Backend", "Authentication" or "Deployment".
 * Use only the sections a project actually has evidence for.
 */
export interface ProjectSection {
    title: string;
    body?: string;
    points?: string[];
}

export interface Project {
    /** URL segment: /projects/<slug>. Must be unique, lowercase, kebab-case. */
    slug: string;
    title: string;
    /** One sentence. Shown in lists and as the page description. */
    summary: string;
    /** A short paragraph introducing the product. */
    description: string;
    category: ProjectCategory;
    status: ProjectStatus;
    /** Your role on the project, e.g. "Full-stack developer". */
    role: string;
    /** Technologies used, most important first. */
    stack: string[];
    /** Which layers of the application you worked on. Drives the capabilities section. */
    layers: StackLayer[];
    /** Featured projects get the large presentation on the home page. */
    featured?: boolean;
    /** Free text, e.g. "2 months". */
    timeline?: string;
    year?: string;
    /** Who the product was built for, if it can be named. */
    client?: string;
    links: {
        live?: string;
        source?: string;
    };
    cover: ProjectImage;
    gallery?: ProjectImage[];
    /** Notable features or results. Keep them factual. */
    highlights?: string[];
    /** What you personally did on the project. */
    contributions?: string[];
    /** Optional case-study sections. */
    sections?: ProjectSection[];
}

export interface ExperienceEntry {
    period: string;
    role: string;
    company: string;
    summary: string;
}

export interface Capability {
    layer: StackLayer;
    title: string;
    summary: string;
    tools: string[];
}

export interface SocialLink {
    label: string;
    href: string;
    /** Handle or short text shown next to the label. */
    handle: string;
}
