// Bundle budgets (plan §10, task Q-01). Run after `npm run build` and
// `npm run build:qa`:   node scripts/check-budgets.mjs
// Limits can be overridden to prove the check fails: --initial=50
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const limits = {
    initial: 130, // KB gz: JS needed to render the first page (entry + modulepreloads)
    three: 260, // KB gz: the lazy 3D chunk
    motion: 45, // KB gz: GSAP and SplitText
    fonts: 70, // KB: fonts added since the baseline (Instrument Serif regular and italic, Emshaty Mono)
};
for (const arg of process.argv.slice(2)) {
    const m = arg.match(/^--(\w+)=(\d+(?:\.\d+)?)$/);
    if (m && m[1] in limits) limits[m[1]] = Number(m[2]);
}

const root = new URL("..", import.meta.url).pathname;
const kb = (bytes) => bytes / 1024;
const gz = (file) => kb(gzipSync(readFileSync(file), { level: 9 }).length);
const rows = [];
const check = (name, value, limit, unit = "KB gz") => rows.push({ name, value, limit, unit, ok: value <= limit });

function assets(dir) {
    const path = join(root, dir, "assets");
    if (!existsSync(path)) throw new Error(`${dir}/ not found: run the build first`);
    return readdirSync(path).map((f) => join(path, f));
}

// Initial JS: what index.html loads before anything renders.
const html = readFileSync(join(root, "dist/index.html"), "utf8");
const initial = [...html.matchAll(/<(?:script[^>]+src|link[^>]+rel="modulepreload"[^>]+href)="(\/assets\/[^"]+\.js)"/g)].map((m) =>
    join(root, "dist", m[1]),
);
if (!initial.length) throw new Error("no entry script found in dist/index.html");
check("Initial JS", initial.reduce((sum, f) => sum + gz(f), 0), limits.initial);

const prod = assets("dist");
check("Motion (GSAP + SplitText)", prod.filter((f) => /\/(gsap|SplitText)-[^/]+\.js$/.test(f)).reduce((s, f) => s + gz(f), 0), limits.motion);
const fonts = prod.filter((f) => /\/(instrument-serif-latin|emshaty-mono-latin)-[^/]+\.woff2$/.test(f));
check("Added fonts (woff2)", fonts.reduce((s, f) => s + kb(readFileSync(f).length), 0), limits.fonts, "KB");

// The production build ships the 3D chunk (the hero's ThreeSlot refers to it) but never the QA-only test scene or routes.
const qaOnly = prod.filter((f) => /\/TestScene-[^/]+\.js$/.test(f) || (f.endsWith(".js") && readFileSync(f, "utf8").includes("__qa")));
check("QA-only code in production", qaOnly.length, 0, "files");

// Measured from the production build when present, otherwise from the QA build.
const stage = [...prod, ...(existsSync(join(root, "dist-qa")) ? assets("dist-qa") : [])].find((f) => /\/Stage-[^/]+\.js$/.test(f));
if (stage) check("3D chunk", gz(stage), limits.three);
else console.warn("3D chunk not found: run npm run build:qa to measure it");

for (const r of rows)
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name.padEnd(26)} ${r.value.toFixed(1).padStart(7)} ${r.unit}  (limit ${r.limit})`);
if (rows.some((r) => !r.ok)) process.exit(1);
