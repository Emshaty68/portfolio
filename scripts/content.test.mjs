// Validates project content: run with `npm test`.
// Node 22.18+ strips TypeScript types natively, so the content files load as-is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { projects } from "../src/content/projects.ts";
import { capabilities } from "../src/content/capabilities.ts";

const publicDir = fileURLToPath(new URL("../public", import.meta.url));
const layers = new Set(capabilities.map((c) => c.layer).concat(["auth"]));

test("project slugs are unique kebab-case", () => {
    const seen = new Set();
    for (const p of projects) {
        assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad slug: ${p.slug}`);
        assert.ok(!seen.has(p.slug), `duplicate slug: ${p.slug}`);
        seen.add(p.slug);
    }
});

test("required text fields are filled in", () => {
    for (const p of projects) {
        for (const key of ["title", "summary", "description", "role"]) {
            assert.ok(p[key]?.trim(), `${p.slug}: missing ${key}`);
        }
        assert.ok(p.stack.length > 0, `${p.slug}: empty stack`);
        assert.ok(p.layers.length > 0, `${p.slug}: no layers`);
        for (const l of p.layers) assert.ok(layers.has(l), `${p.slug}: unknown layer ${l}`);
    }
});

test("every referenced image exists in /public and has alt text", () => {
    for (const p of projects) {
        for (const img of [p.cover, ...(p.gallery ?? [])]) {
            assert.ok(img.alt?.trim(), `${p.slug}: image without alt text (${img.src})`);
            assert.ok(img.width > 0 && img.height > 0, `${p.slug}: image without dimensions (${img.src})`);
            const file = path.join(publicDir, img.src);
            assert.ok(existsSync(file), `${p.slug}: missing file ${img.src}`);
        }
    }
});

test("external links use https", () => {
    for (const p of projects) {
        for (const url of Object.values(p.links)) {
            if (url) assert.match(url, /^https:\/\//, `${p.slug}: link must be https: ${url}`);
        }
    }
});

test("at least one project is featured", () => {
    assert.ok(projects.some((p) => p.featured));
});

// --- Site identity, résumé and build-time SEO --------------------------------

const { site } = await import("../src/content/site.ts");
const { staticRoutes, resolveMeta } = await import("../src/lib/meta.ts");
const { applyMeta } = await import("../build/static-pages.ts");
const { readFileSync, readdirSync, statSync } = await import("node:fs");

test("site identity is filled in", () => {
    for (const key of ["name", "title", "headline", "intro", "description"]) {
        assert.ok(site[key]?.trim(), `site.${key} is empty`);
    }
    assert.ok(site.description.includes(site.name), "description should name the site owner");
    assert.ok(site.about.length > 0, "about copy is empty");
});

test("the previous display name no longer appears in source or the HTML template", () => {
    const root = fileURLToPath(new URL("..", import.meta.url));
    const files = ["index.html", "README.md"];
    const walk = (dir) => {
        for (const name of readdirSync(dir)) {
            const p = path.join(dir, name);
            if (statSync(p).isDirectory()) walk(p);
            else if (/\.(ts|tsx|css)$/.test(name)) files.push(path.relative(root, p));
        }
    };
    walk(path.join(root, "src"));
    for (const f of files) {
        assert.ok(!readFileSync(path.join(root, f), "utf8").includes("Mohamed Khaled"), `old name found in ${f}`);
    }
});

test("résumé has at least one working target", () => {
    const { pdf, viewUrl } = site.resume;
    assert.ok(pdf || viewUrl, "set site.resume.pdf or site.resume.viewUrl");
    if (pdf) {
        assert.match(pdf, /^\/.+\.pdf$/, "resume.pdf must be a root-relative .pdf path");
        assert.ok(existsSync(path.join(publicDir, pdf)), `résumé file missing: public${pdf}`);
    }
    if (viewUrl) assert.match(viewUrl, /^https:\/\//);
});

test("social links use https", () => {
    for (const s of site.social) assert.match(s.href, /^https:\/\//, `${s.label}: ${s.href}`);
});

test("every project gets a static route with its own title", () => {
    const paths = staticRoutes().map((r) => r.path);
    assert.ok(paths.includes("/") && paths.includes("/projects"));
    for (const p of projects) assert.ok(paths.includes(`/projects/${p.slug}`), `no route for ${p.slug}`);
    const m = resolveMeta(staticRoutes().find((r) => r.path === `/projects/${projects[0].slug}`), "https://x.dev");
    assert.equal(m.title, `${projects[0].title} | ${site.name}`);
    assert.equal(m.url, `https://x.dev/projects/${projects[0].slug}`);
    assert.ok(m.image.startsWith("https://x.dev/"));
});

test("applyMeta fills tags and escapes values", () => {
    const html =
        '<title>x</title><meta name="description" content="" /><meta property="og:title" content="" /><link rel="canonical" href="" />';
    const out = applyMeta(html, { title: 'A "B" <C>', description: "d & e", url: "https://x.dev/", image: "/i.png" });
    assert.ok(out.includes("<title>A &quot;B&quot; &lt;C&gt;</title>"));
    assert.ok(out.includes('<meta name="description" content="d &amp; e" />'));
    assert.ok(out.includes('<meta property="og:title" content="A &quot;B&quot; &lt;C&gt;" />'));
    assert.ok(out.includes('<link rel="canonical" href="https://x.dev/" />'));
});
