import { useEffect } from "react";
import { site } from "../content/site.ts";

interface Meta {
    /** Page title without the site name. Omit on the home page. */
    title?: string;
    description?: string;
    /** Path of the current page, e.g. "/projects/masar". */
    path: string;
    /** Absolute or root-relative image for Open Graph previews. */
    image?: string;
}

function setMeta(selector: string, attr: "content" | "href", value: string) {
    const el = document.head.querySelector(selector);
    if (el) el.setAttribute(attr, value);
}

/** Keeps the document title and social/SEO meta tags in sync with the current page. */
export function useDocumentMeta({ title, description, path, image }: Meta) {
    useEffect(() => {
        const fullTitle = title ? `${title} | ${site.name}` : `${site.name}, ${site.title.toLowerCase()}`;
        const desc = description ?? site.description;
        const url = `${site.url}${path}`;
        const img = image ?? "/og-image.png";
        const absImg = img.startsWith("http") ? img : `${site.url}${img}`;

        document.title = fullTitle;
        setMeta('meta[name="description"]', "content", desc);
        setMeta('meta[property="og:title"]', "content", fullTitle);
        setMeta('meta[property="og:description"]', "content", desc);
        setMeta('meta[property="og:url"]', "content", url);
        setMeta('meta[property="og:image"]', "content", absImg);
        setMeta('meta[name="twitter:title"]', "content", fullTitle);
        setMeta('meta[name="twitter:description"]', "content", desc);
        setMeta('meta[name="twitter:image"]', "content", absImg);
        setMeta('link[rel="canonical"]', "href", url);
    }, [title, description, path, image]);
}
