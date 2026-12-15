// Renders the brand assets from the design tokens and the site content:
//   public/og-image.png       1200×630 link preview (after-hours theme), with the
//                             Stack from public/posters/stack-dark.webp (npm run posters)
//   public/favicon.svg        "E" monogram, follows the system colour scheme
//   public/images/favicon.png 32×32 fallback for browsers without SVG icons
//   public/apple-touch-icon.png 180×180
//
// Run with `npm run brand`. Uses the preinstalled Playwright Chromium.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { site } from "../../src/content/site.ts";
import { capabilities, layerLabels } from "../../src/content/capabilities.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));
const at = (p) => pathToFileURL(root + p).href;

/** Reads one theme's colour tokens out of tokens.css. */
function themeTokens(selector) {
    const css = readFileSync(root + "src/theme/tokens.css", "utf8");
    const start = css.indexOf(selector);
    if (start < 0) throw new Error(`no ${selector} block in tokens.css`);
    const block = css.slice(start, css.indexOf("}", start));
    const out = {};
    for (const [, name, value] of block.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)) out[name] = value.trim();
    return out;
}

const dark = themeTokens(":root");
const light = themeTokens('[data-theme="light"]');

// --- Favicon: an "E" built from three bars, read as three stacked layers. ---
// Drawn as rectangles so it needs no font. The middle layer carries the accent.
function monogram({ bg, ink, accent }, { media = false } = {}) {
    const style = media
        ? `<style>.bg{fill:${bg}}.ink{fill:${ink}}.ac{fill:${accent}}` +
          `@media (prefers-color-scheme: light){.bg{fill:${light.bg}}.ink{fill:${light.ink}}.ac{fill:${light.accent}}}</style>`
        : `<style>.bg{fill:${bg}}.ink{fill:${ink}}.ac{fill:${accent}}</style>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${style}
<rect class="bg" width="32" height="32" rx="7"/>
<rect class="ink" x="8" y="7" width="4" height="18"/>
<rect class="ink" x="8" y="7" width="16" height="4"/>
<rect class="ac" x="12" y="14" width="9" height="4"/>
<rect class="ink" x="8" y="21" width="16" height="4"/>
</svg>
`;
}

const faviconSvg = monogram(dark, { media: true });
writeFileSync(root + "public/favicon.svg", faviconSvg);

const fonts = `
@font-face { font-family: "Mona Sans"; font-weight: 200 900; font-stretch: 75% 125%;
  src: url(${at("node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2")}) format("woff2"); }
@font-face { font-family: "Instrument Serif"; font-style: italic;
  src: url(${at("node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2")}) format("woff2"); }
@font-face { font-family: "Emshaty Mono";
  src: url(${at("src/theme/fonts/emshaty-mono-latin-400.woff2")}) format("woff2"); }
`;

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const labels = capabilities.map((c) => layerLabels[c.layer]);

const og = `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; }
body { background: ${dark.bg}; color: ${dark.ink}; font-family: "Mona Sans"; padding: 72px 80px;
  display: flex; flex-direction: column; position: relative; overflow: hidden; }
.meta { font-family: "Emshaty Mono"; font-size: 22px; letter-spacing: 0.04em; color: ${dark["ink-2"]};
  display: flex; align-items: center; gap: 14px; text-transform: uppercase; }
.dot { width: 10px; height: 10px; border-radius: 50%; background: ${dark.accent}; }
h1 { margin-top: 34px; font-size: 200px; font-weight: 640; font-stretch: 125%; line-height: 0.9; letter-spacing: -0.05em; }
.title { margin-top: 26px; font-size: 46px; font-weight: 500; font-stretch: 110%; letter-spacing: -0.02em; }
.title em { font-family: "Instrument Serif"; font-style: italic; font-weight: 400; color: ${dark.accent}; letter-spacing: 0; font-size: 1.16em; }
.layers { margin-top: auto; position: relative; display: grid; grid-template-columns: repeat(${labels.length}, 1fr); }
.layers::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 2px; background: ${dark.ink}; }
.layers span { position: relative; padding-top: 18px; font-family: "Emshaty Mono"; font-size: 20px; color: ${dark["ink-2"]}; }
.layers span::before { content: ""; position: absolute; left: 0; top: -6px; width: 2px; height: 14px; background: ${dark.ink}; }
.mark { position: absolute; top: 72px; right: 80px; width: 64px; height: 64px; }
.stack { position: absolute; left: 880px; top: 330px; width: 240px; height: auto; }
</style></head><body>
<p class="meta"><span class="dot"></span>${esc(site.availability ?? site.title)}</p>
<h1>${esc(site.brand)}</h1>
<p class="title">${esc(site.title.replace(/ (\S+)$/, ""))} <em>${esc(site.title.split(" ").at(-1))}</em></p>
<div class="layers">${labels.map((l) => `<span>${esc(l)}</span>`).join("")}</div>
<div class="mark">${monogram(dark)}</div>
<img class="stack" src="${at("public/posters/stack-dark.webp")}" alt="">
</body></html>`;

const browser = await chromium.launch();
try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    // A file:// page, so the @font-face rules can read the local font files.
    const dir = mkdtempSync(path.join(tmpdir(), "brand-"));
    writeFileSync(path.join(dir, "og.html"), og);
    await page.goto(pathToFileURL(path.join(dir, "og.html")).href, { waitUntil: "load" });
    rmSync(dir, { recursive: true });
    const loaded = await page.evaluate(async () => {
        await document.fonts.ready;
        return [...document.fonts].filter((f) => f.status === "loaded").length;
    });
    if (loaded < 3) throw new Error(`only ${loaded} of 3 brand fonts loaded`);
    if (!(await page.locator(".stack").evaluate((img) => img.complete && img.naturalWidth > 0)))
        throw new Error("the Stack poster did not load: run npm run posters first");
    await page.screenshot({ path: root + "public/og-image.png" });

    for (const [size, file] of [
        [32, "public/images/favicon.png"],
        [180, "public/apple-touch-icon.png"],
    ]) {
        await page.setViewportSize({ width: size, height: size });
        // Apple draws its own rounded mask, so the touch icon fills the square.
        const svg = monogram(dark).replace('rx="7"', size > 32 ? 'rx="0"' : 'rx="7"');
        await page.setContent(
            `<html><body style="margin:0;background:transparent">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`,
        );
        await page.screenshot({ path: root + file, omitBackground: true });
    }
} finally {
    await browser.close();
}
console.log("Wrote og-image.png, favicon.svg, images/favicon.png, apple-touch-icon.png");
