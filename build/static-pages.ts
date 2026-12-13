import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Plugin } from "vite";
import { personJsonLd, resolveMeta, staticRoutes, type ResolvedMeta } from "../src/lib/meta.ts";
import { site } from "../src/content/site.ts";

const escapeAttr = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Fills the title, description, canonical and social tags in index.html. */
export function applyMeta(html: string, m: ResolvedMeta): string {
    const meta = (attr: "name" | "property", key: string, value: string) => (h: string) =>
        h.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`), `$1${escapeAttr(value)}$2`);

    return [
        meta("name", "description", m.description),
        meta("property", "og:title", m.title),
        meta("property", "og:description", m.description),
        meta("property", "og:url", m.url),
        meta("property", "og:image", m.image),
        meta("name", "twitter:title", m.title),
        meta("name", "twitter:description", m.description),
        meta("name", "twitter:image", m.image),
        (h: string) => h.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${escapeAttr(m.url)}$2`),
        (h: string) => h.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(m.title)}</title>`),
    ].reduce((h, fn) => fn(h), html);
}

/**
 * Build-time SEO for the single-page app:
 *  - index.html gets the home page's tags, site name and JSON-LD from src/content
 *  - every known route (projects index, each project) gets its own HTML file
 *    with the right tags, so link previews work without JavaScript
 *  - robots.txt, plus sitemap.xml when VITE_SITE_URL is set
 */
export function staticPages(origin: string): Plugin {
    let outDir = "dist";
    let isBuild = false;
    return {
        name: "static-pages",
        configResolved(config) {
            outDir = path.resolve(config.root, config.build.outDir);
            isBuild = config.command === "build";
        },
        configurePreviewServer(server) {
            // Serve /projects/masar from projects/masar/index.html, as static hosts like Vercel do.
            server.middlewares.use((req, _res, next) => {
                const url = req.url?.split("?")[0] ?? "/";
                if (url !== "/" && !path.extname(url) && existsSync(path.join(outDir, url, "index.html"))) {
                    req.url = `${url.replace(/\/$/, "")}/index.html`;
                }
                next();
            });
        },
        transformIndexHtml(html) {
            const jsonLd = JSON.stringify(personJsonLd(origin)).replace(/</g, "\\u003c");
            return applyMeta(html, resolveMeta({ path: "/" }, origin))
                .replaceAll("%SITE_NAME%", escapeAttr(site.name))
                .replace("%JSON_LD%", jsonLd);
        },
        async closeBundle() {
            // Also called when the dev server stops; only write files for real builds.
            if (!isBuild) return;
            const template = await readFile(path.join(outDir, "index.html"), "utf8");
            const routes = staticRoutes();

            for (const route of routes) {
                if (route.path === "/") continue;
                const file = path.join(outDir, route.path, "index.html");
                await mkdir(path.dirname(file), { recursive: true });
                // The Person JSON-LD belongs to the home page only.
                const html = applyMeta(template, resolveMeta(route, origin)).replace(
                    /\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/,
                    "",
                );
                await writeFile(file, html);
            }

            const robots = ["User-agent: *", "Allow: /"];
            if (origin) {
                const urls = routes.map((r) => `  <url><loc>${origin}${r.path}</loc></url>`).join("\n");
                await writeFile(
                    path.join(outDir, "sitemap.xml"),
                    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
                );
                robots.push("", `Sitemap: ${origin}/sitemap.xml`);
            }
            await writeFile(path.join(outDir, "robots.txt"), robots.join("\n") + "\n");
        },
    };
}
