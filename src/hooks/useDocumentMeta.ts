import { useEffect } from "react";
import { resolveMeta, type PageMeta } from "../lib/meta.ts";

function setMeta(selector: string, attr: "content" | "href", value: string) {
    document.head.querySelector(selector)?.setAttribute(attr, value);
}

/**
 * Keeps the document title and social/SEO tags in sync during client-side
 * navigation. The build writes the same values into each route's HTML file.
 */
export function useDocumentMeta(meta: PageMeta) {
    const { title, description, path, image } = meta;
    useEffect(() => {
        const m = resolveMeta({ title, description, path, image });
        document.title = m.title;
        setMeta('meta[name="description"]', "content", m.description);
        setMeta('meta[property="og:title"]', "content", m.title);
        setMeta('meta[property="og:description"]', "content", m.description);
        setMeta('meta[property="og:url"]', "content", m.url);
        setMeta('meta[property="og:image"]', "content", m.image);
        setMeta('meta[name="twitter:title"]', "content", m.title);
        setMeta('meta[name="twitter:description"]', "content", m.description);
        setMeta('meta[name="twitter:image"]', "content", m.image);
        setMeta('link[rel="canonical"]', "href", m.url);
    }, [title, description, path, image]);
}
