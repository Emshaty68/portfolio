import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";

/**
 * A text label as a texture, drawn with the page's own mono font (--font-mono,
 * already loaded for the "Lights" label). This replaces troika 3D text: no extra
 * ~30 KB gz of code, no font fetch, no Web Worker and no CDN glyph fallback,
 * so nothing for the CSP to block (Phase 1 findings 2 and 3).
 *
 * Text is drawn white; tint it with the material colour, so a theme change
 * needs no redraw. Returns the texture and the label's aspect (width/height).
 */
export async function labelTexture(text: string, px = 96): Promise<{ texture: CanvasTexture; aspect: number }> {
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "monospace";
    const font = `400 ${px}px ${family}`;
    try {
        await document.fonts.load(font, text);
    } catch {
        /* fall back to the system monospace */
    }
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    ctx.font = font;
    const pad = Math.round(px * 0.25);
    canvas.width = Math.ceil(ctx.measureText(text).width) + pad * 2;
    canvas.height = Math.round(px * 1.4);
    ctx.font = font; // resizing the canvas resets its state
    ctx.fillStyle = "white"; // a mask, tinted by the material colour
    ctx.textBaseline = "middle";
    ctx.fillText(text, pad, canvas.height / 2);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    return { texture, aspect: canvas.width / canvas.height };
}
