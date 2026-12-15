import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createServer, type Plugin, type ResolvedConfig } from "vite";
import { personJsonLd, resolveMeta, staticRoutes, type ResolvedMeta } from "../src/lib/meta.ts";
import { site } from "../src/content/site.ts";
import { legacyDestination } from "../src/lib/redirects.ts";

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
 *  - every known route (home, projects index, each project) gets its own HTML
 *    file with the right tags and its content prerendered (src/entry-server.tsx),
 *    so the page reads and previews without JavaScript; the client hydrates it
 *  - spa.html, an empty shell for every other URL (404s, legacy redirects and
 *    test pages), which the client renders from scratch
 *  - robots.txt, plus sitemap.xml when VITE_SITE_URL is set
 */
export function staticPages(origin: string): Plugin {
    let outDir = "dist";
    let isBuild = false;
    let resolved: ResolvedConfig;
    return {
        name: "static-pages",
        configResolved(config) {
            resolved = config;
            outDir = path.resolve(config.root, config.build.outDir);
            isBuild = config.command === "build";
        },
        configurePreviewServer(server) {
            // Serve /work/masar from work/masar/index.html, as static hosts like Vercel do,
            // and any other path from spa.html.
            server.middlewares.use((req, res, next) => {
                const [url, query = ""] = (req.url ?? "/").split("?");
                // Moved URLs get the same permanent redirect as vercel.json gives them.
                const moved = legacyDestination(url);
                if (moved) {
                    res.statusCode = 308;
                    res.setHeader("Location", moved + (query ? `?${query}` : ""));
                    return res.end();
                }
                if (url === "/" || path.extname(url)) return next();
                const page = path.join(outDir, url, "index.html");
                // Prerendered route, or else the empty shell (vercel.json rewrites to it the same way).
                req.url = (existsSync(page) ? `${url.replace(/\/$/, "")}/index.html` : "/spa.html") + (query ? `?${query}` : "");
                next();
            });
        },
        transformIndexHtml(html) {
            const jsonLd = JSON.stringify(personJsonLd(origin)).replace(/</g, "\\u003c");
            return applyMeta(html, resolveMeta({ path: "/" }, origin))
                .replaceAll("%SITE_NAME%", escapeAttr(site.brand))
                .replace("%JSON_LD%", jsonLd);
        },
        async closeBundle() {
            // Also called when the dev server stops; only write files for real builds.
            if (!isBuild) return;
            const template = await readFile(path.join(outDir, "index.html"), "utf8");
            const routes = staticRoutes();
            await writeFile(path.join(outDir, "spa.html"), template);

            const markup = await prerender(resolved, routes.map((r) => r.path));
            for (const route of routes) {
                const file = path.join(outDir, route.path, "index.html");
                await mkdir(path.dirname(file), { recursive: true });
                let html = applyMeta(template, resolveMeta(route, origin));
                // The Person JSON-LD belongs to the home page only.
                if (route.path !== "/") html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
                html = html.replace(
                    '<div id="root"></div>',
                    () => `<div id="root" data-path="${escapeAttr(route.path)}">${markup.get(route.path)}</div>`,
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

/**
 * Render each path with src/entry-server.tsx, loaded through a short-lived
 * Vite server so it sees the same config, aliases and environment as the build.
 */
async function prerender(config: ResolvedConfig, paths: string[]): Promise<Map<string, string>> {
    const server = await createServer({
        configFile: config.configFile,
        mode: config.mode,
        logLevel: "error",
        appType: "custom",
        server: { middlewareMode: true, hmr: false, ws: false },
    });
    try {
        const { render } = (await server.ssrLoadModule("/src/entry-server.tsx")) as {
            render: (path: string) => Promise<string>;
        };
        const out = new Map<string, string>();
        for (const p of paths) {
            const html = await render(p);
            if (!html.includes("<main")) throw new Error(`prerender: ${p} produced no <main>`);
            out.set(p, html);
        }
        return out;
    } finally {
        await server.close();
    }
}
