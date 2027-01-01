// Rewrites a PNG with a palette of 16 colours (4 bits a pixel). The dot pictures
// are little more than ink on the background, so they look the same at a fraction of the size.
import * as zlib from "node:zlib";

const COLOURS = 16;

// zlib.crc32 needs Node 22.2.
const table = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n;
});
const crc32 = zlib.crc32 ?? ((data) => ~data.reduce((c, byte) => table[(c ^ byte) & 255] ^ (c >>> 8), ~0) >>> 0);

function chunk(type, data) {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
}

const distance = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

/** The 16 colours that suit the picture best: start from the commonest and those furthest from it, then k-means. */
function choosePalette(counts) {
    const colours = [...counts].map(([rgb, n]) => ({ c: [rgb >> 16, (rgb >> 8) & 255, rgb & 255], n }));
    const palette = [colours.reduce((a, b) => (b.n > a.n ? b : a)).c];
    const gap = colours.map(() => Infinity);
    while (palette.length < Math.min(COLOURS, colours.length)) {
        let best = 0;
        let most = -1;
        colours.forEach(({ c, n }, i) => {
            gap[i] = Math.min(gap[i], distance(c, palette.at(-1)));
            if (gap[i] * n > most) [best, most] = [i, gap[i] * n];
        });
        palette.push(colours[best].c);
    }
    const nearest = (c) => palette.reduce((best, p, i) => (distance(c, p) < distance(c, palette[best]) ? i : best), 0);
    for (let round = 0; round < 12; round++) {
        const sums = palette.map(() => [0, 0, 0, 0]);
        for (const { c, n } of colours) {
            const sum = sums[nearest(c)];
            for (let k = 0; k < 3; k++) sum[k] += c[k] * n;
            sum[3] += n;
        }
        // The first is the page's background, which has to match it exactly.
        sums.forEach((sum, i) => i && sum[3] && (palette[i] = sum.slice(0, 3).map((v) => v / sum[3])));
    }
    return { palette: palette.map((p) => p.map(Math.round)), nearest };
}

/** `page` is any blank browser page: it does the decoding. */
export async function smallPng(page, png) {
    const { width, height, data } = await page.evaluate(async (base64) => {
        const img = new Image();
        img.src = `data:image/png;base64,${base64}`;
        await img.decode();
        const canvas = new OffscreenCanvas(img.width, img.height);
        const context = canvas.getContext("2d");
        context.drawImage(img, 0, 0);
        const bytes = context.getImageData(0, 0, img.width, img.height).data;
        const url = await new Promise((done) => {
            const reader = new FileReader();
            reader.onload = () => done(reader.result);
            reader.readAsDataURL(new Blob([bytes]));
        });
        return { width: img.width, height: img.height, data: url.slice(url.indexOf(",") + 1) };
    }, png.toString("base64"));
    const rgba = Buffer.from(data, "base64");

    const counts = new Map();
    for (let i = 0; i < rgba.length; i += 4) {
        const rgb = rgba.readUIntBE(i, 3);
        counts.set(rgb, (counts.get(rgb) ?? 0) + 1);
    }
    const { palette, nearest } = choosePalette(counts);
    const index = new Map([...counts.keys()].map((rgb) => [rgb, nearest([rgb >> 16, (rgb >> 8) & 255, rgb & 255])]));

    // One filter byte (0: none) and then two pixels to a byte, for each row.
    const row = 1 + Math.ceil(width / 2);
    const pixels = Buffer.alloc(row * height);
    for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++)
            pixels[y * row + 1 + (x >> 1)] |= index.get(rgba.readUIntBE((y * width + x) * 4, 3)) << (x & 1 ? 0 : 4);

    const header = Buffer.alloc(13);
    header.writeUInt32BE(width);
    header.writeUInt32BE(height, 4);
    header.set([4, 3, 0, 0, 0], 8); // 4 bits, palette
    return Buffer.concat([
        Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
        chunk("IHDR", header),
        chunk("PLTE", Buffer.from(palette.flat())),
        chunk("IDAT", zlib.deflateSync(pixels, { level: 9, memLevel: 9 })),
        chunk("IEND", Buffer.alloc(0)),
    ]);
}
