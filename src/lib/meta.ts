import { site } from "../content/site.ts";
import { projects } from "../content/projects.ts";

/**
 * Page metadata, shared by the browser (useDocumentMeta) and the build, which
 * writes a static HTML file per route so link previews and search engines see
 * the right title, description and image without running JavaScript.
 */
export interface PageMeta {
    /** Page title without the site name. Omit on the home page. */
    title?: string;
    description?: string;
    /** Path of the page, e.g. "/projects/masar". */
    path: string;
    /** Root-relative or absolute image for link previews. */
    image?: string;
}

export interface ResolvedMeta {
    title: string;
    description: string;
    url: string;
    image: string;
}

export function resolveMeta({ title, description, path, image }: PageMeta, origin = site.url): ResolvedMeta {
    const img = image ?? "/og-image.png";
    return {
        title: title ? `${title} | ${site.brand}` : `${site.brand} · ${site.title}`,
        description: description ?? site.description,
        url: `${origin}${path}`,
        image: /^https?:\/\//.test(img) ? img : `${origin}${img}`,
    };
}

export const projectsPageMeta: PageMeta = {
    title: "Projects",
    description: `Web applications built by ${site.name}, with role, stack and links for each.`,
    path: "/projects",
};

export function projectMeta(slug: string): PageMeta {
    const p = projects.find((x) => x.slug === slug);
    return {
        title: p?.title ?? "Project not found",
        description: p?.summary,
        path: `/projects/${slug}`,
        image: p?.cover.src,
    };
}

/** Every route that exists ahead of time, for static HTML and the sitemap. */
export function staticRoutes(): PageMeta[] {
    return [{ path: "/" }, projectsPageMeta, ...projects.map((p) => projectMeta(p.slug))];
}

/** schema.org Person, embedded in the home page. */
export function personJsonLd(origin = site.url) {
    return {
        "@context": "https://schema.org",
        "@type": "Person",
        name: site.name,
        alternateName: site.brand,
        jobTitle: site.title,
        email: `mailto:${site.email}`,
        description: site.description,
        url: `${origin}/`,
        image: `${origin}/images/portrait.webp`,
        sameAs: site.social.map((s) => s.href),
    };
}
