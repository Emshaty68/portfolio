/**
 * URLs from earlier versions of the site that moved. Vercel answers them with a
 * 308 (vercel.json "redirects", which a test keeps equal to this list), the
 * preview server does the same, and the router covers client-side navigation.
 * Query strings carry over, so /projects?type=full-stack keeps its filter.
 */
export const legacyRedirects = [
    { source: "/projects", destination: "/work" },
    { source: "/projects/:slug", destination: "/work/:slug" },
] as const;

/** The destination for a path, or null when the path has not moved. */
export function legacyDestination(pathname: string): string | null {
    const parts = pathname.replace(/(.)\/$/, "$1").split("/");
    for (const { source, destination } of legacyRedirects) {
        const pattern = source.split("/");
        if (pattern.length !== parts.length) continue;
        const params = new Map<string, string>();
        const matches = pattern.every((seg, i) => {
            if (!seg.startsWith(":")) return seg === parts[i];
            params.set(seg, parts[i]);
            return parts[i] !== "";
        });
        if (matches) return destination.replace(/:[a-z]+/g, (k) => params.get(k) ?? "");
    }
    return null;
}
