// Bundle budgets (plan §10, task Q-01). Run after `npm run build` and
// `npm run build:qa`:   node scripts/check-budgets.mjs
// Limits can be overridden to prove the check fails: --initial=50
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const limits = {
    initial: 130, // KB gz: JS needed to render the first page (entry + modulepreloads)
    three: 260, // KB gz: the lazy 3D code (the Stage chunk and the Stack scene it loads)
    motion: 45, // KB gz: GSAP and SplitText
    fonts: 70, // KB: every font the site ships
};
for (const arg of process.argv.slice(2)) {
    const m = arg.match(/^--(\w+)=(\d+(?:\.\d+)?)$/);
    if (m && m[1] in limits) limits[m[1]] = Number(m[2]);
}

const root = fileURLToPath(new URL("..", import.meta.url));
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
check("Motion (GSAP + SplitText)", prod.filter((f) => /[\\/](gsap|SplitText)-[^/]+\.js$/.test(f)).reduce((s, f) => s + gz(f), 0), limits.motion);
const fonts = readdirSync(join(root, "public/fonts")).filter((f) => f.endsWith(".woff2")).map((f) => join(root, "public/fonts", f));
check("Fonts (woff2)", fonts.reduce((s, f) => s + kb(readFileSync(f).length), 0), limits.fonts, "KB");

// The production build ships the 3D chunk (the hero's ThreeSlot refers to it) but never the QA-only test scene or routes.
// The QA-only URL overrides (?tier, ?dpr) count too: they must be compiled out, not merely switched off.
const qaMarkers = /__qa|get\("(?:tier|dpr)"\)/;
const qaOnly = prod.filter((f) => /[\\/]TestScene-[^/]+\.js$/.test(f) || (f.endsWith(".js") && qaMarkers.test(readFileSync(f, "utf8"))));
check("QA-only code in production", qaOnly.length, 0, "files");

// The 3D code a visitor downloads: the Stage chunk (three.js, fiber) and the Stack scene it loads.
// Measured from the production build when present, otherwise from the QA build.
const qa = existsSync(join(root, "dist-qa")) ? assets("dist-qa") : [];
const chunk = (name) => [...prod, ...qa].find((f) => new RegExp(`[\\\\/]${name}-[^/]+\\.js$`).test(f));
const three = ["Stage", "StackScene"].map(chunk);
if (three.every(Boolean)) check("3D (Stage + StackScene)", three.reduce((s, f) => s + gz(f), 0), limits.three);
else console.warn("3D chunks not found: run npm run build:qa to measure them");

for (const r of rows)
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name.padEnd(26)} ${r.value.toFixed(1).padStart(7)} ${r.unit}  (limit ${r.limit})`);
if (rows.some((r) => !r.ok)) process.exit(1);
