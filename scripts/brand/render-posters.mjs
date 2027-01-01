// Renders the Stack's fallback posters from the production scene (task H-03):
//   public/posters/stack-{dark,light}.webp           the hero: assembled
//   public/posters/stack-exploded-{dark,light}.webp  How I build: separated into its layers
//
// They stand in for the canvas at tier 0 (no WebGL, data saver, ?static) and
// before its first frame, so they are drawn by the scene itself, in the box
// of the anchor slot they fill, at the anchor's own pose. Tier 2 keeps the
// key light at rest and nothing drifts, so each run gives the same image.
//
// Run with `npm run posters` (it builds the QA bundle first, for ?tier and
// ?dpr). Re-run when the layers in capabilities.ts or the 3D tokens change,
// then `npm run brand`, whose OG image shows the dark hero poster.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { preview } from "vite";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../../", import.meta.url));

/** The poster size in pixels (2× its anchor box). Must match src/three/posters.ts. */
const SIZE = { width: 1078, height: 860 };
/** The How I build figure on phones is taller (src/index.css .how-stack), so the layers can be larger. */
const TALL = { width: 1078, height: 1290 };
const VARIANTS = [
    { anchor: "hero", file: "stack", size: SIZE },
    { anchor: "how", file: "stack-exploded", size: SIZE },
    { anchor: "how", file: "stack-exploded-tall", size: TALL },
];
const MAX_BYTES = 60 * 1024;
const STICKY_TOP = 112; // STACK_STICKY_TOP in src/three/stack.ts

const server = await preview({ root, logLevel: "warn", build: { outDir: "dist-qa" }, preview: { port: 4196, strictPort: true } });
const base = server.resolvedUrls.local[0].replace(/\/$/, "");

// Headless Chromium renders WebGL in software; these flags let SwiftShader run it.
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const written = [];
try {
    for (const theme of ["dark", "light"])
        for (const { anchor, file: base_, size } of VARIANTS) {
            const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
            await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
            const page = await ctx.newPage();
            page.on("pageerror", (e) => console.error(`page error: ${e.message}`));
            await page.goto(`${base}/?tier=2&dpr=2`);
            await page.waitForSelector("html[data-stack-live]", { timeout: 30_000 });

            // Only the canvas, on a transparent page; the anchor box at exactly half the poster size.
            await page.addStyleTag({
                content: `
                    html, body { background: transparent !important; }
                    body * { visibility: hidden !important; }
                    .stack-stage, .stack-stage * { visibility: visible !important; }
                    [data-stack-anchor] { width: ${size.width / 2}px !important; max-width: none !important; aspect-ratio: ${size.width} / ${size.height} !important; }
                    #how ol { display: none !important; } /* no row being read, so no slab slid out */
                `,
            });
            await page.evaluate(
                ({ anchor, top }) => {
                    const el = document.querySelector(`[data-stack-anchor="${anchor}"]`);
                    scrollTo(0, anchor === "hero" ? 0 : el.getBoundingClientRect().top + scrollY - top);
                    // Tier 2 draws on demand: make sure it redraws for the resized anchor even if
                    // the page did not scroll (the hero is already at the top).
                    dispatchEvent(new Event("resize"));
                },
                { anchor, top: STICKY_TOP },
            );
            await page.waitForTimeout(2000); // let the explode and the theme settle
            const box = await page.locator(`[data-stack-anchor="${anchor}"]`).boundingBox();
            if (Math.round(box.width * 2) !== size.width || Math.round(box.height * 2) !== size.height)
                throw new Error(`${anchor} anchor is ${box.width}×${box.height}, expected half of ${size.width}×${size.height}`);
            const png = await page.screenshot({ clip: box, omitBackground: true });

            // Encode as WebP in the browser (no image library needed), and check that nothing
            // visible touches the edges, which would show as a cut in the poster.
            const { webp, edgeAlpha } = await page.evaluate(async (b64) => {
                const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
                const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
                const ctx2d = canvas.getContext("2d");
                ctx2d.drawImage(bitmap, 0, 0);
                const { data, width, height } = ctx2d.getImageData(0, 0, bitmap.width, bitmap.height);
                let edgeAlpha = 0;
                for (let x = 0; x < width; x++)
                    edgeAlpha = Math.max(edgeAlpha, data[x * 4 + 3], data[((height - 1) * width + x) * 4 + 3]);
                for (let y = 0; y < height; y++)
                    edgeAlpha = Math.max(edgeAlpha, data[y * width * 4 + 3], data[(y * width + width - 1) * 4 + 3]);
                const blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.82 });
                const bytes = new Uint8Array(await blob.arrayBuffer());
                let s = "";
                for (const b of bytes) s += String.fromCharCode(b);
                return { webp: btoa(s), edgeAlpha };
            }, png.toString("base64"));

            const file = `public/posters/${base_}-${theme}.webp`;
            const bytes = Buffer.from(webp, "base64");
            if (bytes.length > MAX_BYTES) throw new Error(`${file} is ${bytes.length} bytes, over the ${MAX_BYTES} budget`);
            if (edgeAlpha > 8) console.warn(`warning: ${file} has content at its edge (alpha ${edgeAlpha}), it may look cut`);
            writeFileSync(root + file, bytes);
            written.push(`${file} ${(bytes.length / 1024).toFixed(1)} KB`);
            await ctx.close();
        }
} finally {
    await browser.close();
    await server.close();
}
console.log(written.join("\n"));
