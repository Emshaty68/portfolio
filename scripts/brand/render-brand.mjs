// Renders the brand assets from the design tokens:
//   public/favicon.svg        "E" monogram, follows the system colour scheme
//   public/images/favicon.png 32×32 fallback for browsers without SVG icons
//   public/apple-touch-icon.png 180×180
//
// Run with `npm run brand`. Uses the preinstalled Playwright Chromium.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../../", import.meta.url));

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
<rect class="bg" width="32" height="32"/>
<rect class="ink" x="8" y="7" width="4" height="18"/>
<rect class="ink" x="8" y="7" width="16" height="4"/>
<rect class="ac" x="12" y="14" width="9" height="4"/>
<rect class="ink" x="8" y="21" width="16" height="4"/>
</svg>
`;
}

const faviconSvg = monogram(dark, { media: true });
writeFileSync(root + "public/favicon.svg", faviconSvg);

const browser = await chromium.launch();
try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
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
console.log("Wrote favicon.svg, images/favicon.png, apple-touch-icon.png");
