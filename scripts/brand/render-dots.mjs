// Renders, from the live home page (run `npm run build:qa` first; `npm run brand` does both):
//   public/images/dots/<screen>-wide.png and -narrow.png   the still pictures shown without WebGL
//   public/og-image.png                                    1200×630 link preview: the first screen
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { preview } from "vite";
import { screenIds } from "../../src/dots/views.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));
const server = await preview({ root, build: { outDir: "dist-qa" }, preview: { port: 4185, strictPort: true } });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

async function shoot(file, screen, viewport, deviceScaleFactor, text) {
    // Reduced motion: no drift and no pointer, so every run gives the same picture.
    const page = await browser.newPage({ viewport, deviceScaleFactor, reducedMotion: "reduce" });
    await page.goto(`http://localhost:4185/?tier=1#${screen}`);
    await page.waitForSelector("html[data-dots-live]", { state: "attached", timeout: 30000 });
    if (!text) await page.addStyleTag({ content: ".deck { visibility: hidden }" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({ path: root + file });
    await page.close();
}

try {
    await Promise.all(screenIds.map((id) => shoot(`public/images/dots/${id}-wide.png`, id, { width: 1440, height: 900 }, 1)));
    await Promise.all(screenIds.map((id) => shoot(`public/images/dots/${id}-narrow.png`, id, { width: 390, height: 844 }, 1.5)));
    await shoot("public/og-image.png", "home", { width: 1200, height: 630 }, 1, true);
} finally {
    await browser.close();
    await server.close();
}
console.log("Wrote the home page's still pictures and og-image.png");
