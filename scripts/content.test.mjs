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
