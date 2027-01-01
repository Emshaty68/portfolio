// Renders, from the live home page (run `npm run build:qa` first; `npm run brand` does both):
//   public/images/dots/scene-wide.png and -narrow.png     the landscape as a still, shown without WebGL
//   public/og-image.png                                    1200×630 link preview: the first screen
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { preview } from "vite";
import { smallPng } from "./small-png.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const server = await preview({ root, build: { outDir: "dist-qa" }, preview: { port: 4185, strictPort: true } });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

async function shoot(file, viewport, text) {
    // Reduced motion: nothing moves and there is no pointer, so every run gives the same picture.
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    await page.goto("http://localhost:4185/?tier=1");
    await page.waitForSelector("html[data-dots-live]", { state: "attached", timeout: 30000 });
    // Without its text the landscape is kept at its own size, one pixel a dot; the page shows it large.
    if (!text) await page.addStyleTag({ content: ".deck { display: none !important } .dot-stage { inset: 0 auto auto 0 !important; width: auto !important; height: auto !important }" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const dots = await page.evaluate(() => (({ width, height }) => ({ x: 0, y: 0, width, height }))(document.querySelector(".dot-stage")));
    const picture = await page.screenshot(text ? {} : { clip: dots });
    await page.goto("about:blank");
    writeFileSync(root + file, await smallPng(page, picture));
    await page.close();
}

try {
    await shoot("public/images/dots/scene-wide.png", { width: 1440, height: 900 });
    await shoot("public/images/dots/scene-narrow.png", { width: 390, height: 844 });
    await shoot("public/og-image.png", { width: 1200, height: 630 }, true);
} finally {
    await browser.close();
    await server.close();
}
console.log("Wrote the home page's still landscape and og-image.png");
