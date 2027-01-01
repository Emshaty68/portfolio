import { projects } from "../lib/projects.ts";
import { camera, onFrame } from "./camera.ts";
import { currentLayout, LENS, screenIds, viewsFor, type View } from "./views.ts";

/**
 * Draws the home page's picture: one photo, as dots, seen by a camera that
 * moves around it, into it and through it.
 *
 * The dots are a fixed grid over the window. For each one the GPU works out
 * what the camera sees there, and lights it where that is brighter than an
 * 8×8 ordered-dither threshold. Because the photo is looked up again for every
 * dot, it stays as fine close up as from far away. A depth map gives the head
 * its relief, so it can turn. Everything follows camera.at and nothing else.
 */
const TRAIL = 10;
const SLABS = 6;

const VERTEX = `#version 300 es
precision highp float; precision highp int;
uniform ivec2 grid; uniform vec2 size; uniform float side; uniform float time;
uniform sampler2D photo; uniform sampler2D maps; uniform sampler2D before; uniform sampler2D after;
uniform vec2 focus; uniform vec2 centre; uniform float zoom; uniform vec2 turn;
uniform float apart; uniform float slabs[${SLABS}]; uniform float lit[${SLABS}];
uniform float lens; uniform float swap; uniform vec2 aspects;
uniform vec4 keep; uniform float soft; uniform float burst; uniform vec4 trail[${TRAIL}];
uniform vec3 ink; uniform vec3 amber;
out vec4 tone;

const vec2 MID = vec2(0.49, 0.46);
// Where the head comes apart: above the forehead, the glasses, the mouth, the beard and the neck.
const float CUTS[7] = float[7](0.02, 0.15, 0.255, 0.45, 0.585, 0.765, 0.955);
// The head's left and right edge at each cut, from the top down.
const vec2 EDGES[7] = vec2[7](vec2(0.44, 0.54), vec2(0.28, 0.69), vec2(0.249, 0.724), vec2(0.214, 0.77), vec2(0.268, 0.685), vec2(0.284, 0.694), vec2(0.42, 0.57));

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float bayer(ivec2 p) {
    int n = 0;
    for (int i = 0; i < 3; i++) { int x = (p.x >> i) & 1, y = (p.y >> i) & 1; n += ((x ^ y) * 2 + y) << (2 * (2 - i)); }
    return (float(n) + 0.5) / 64.0;
}
float depthAt(vec2 p) { return textureLod(maps, vec2(clamp(p.x, 0.002, 0.998) * 0.5, p.y), 0.0).r * 0.279 - 0.14; }

// The place in the photo behind a point of the turned head.
vec2 turned(vec2 p, vec2 by) {
    vec2 flat_ = p - MID, q = flat_;
    for (int i = 0; i < 5; i++) q = (flat_ - depthAt(q + MID) * sin(by)) / cos(by);
    return q + MID;
}
float light(vec2 p) {
    if (min(p.x, p.y) < 0.0 || max(p.x, p.y) > 1.0) return 0.0;
    return textureLod(photo, p, max(0.0, log2(768.0 * side / zoom) - 0.35)).r;
}
vec3 screenshot(sampler2D picture, float aspect, vec2 p) {
    // Fill the lens; keep the top of the page.
    float room = ${(LENS.width / LENS.height).toFixed(4)};
    vec2 part = aspect > room ? vec2(room / aspect, 1.0) : vec2(1.0, aspect / room);
    vec2 uv = vec2((p.x - 0.5) * part.x + 0.5, p.y * part.y);
    float wide = float(textureSize(picture, 0).x);
    return textureLod(picture, uv, max(0.0, log2(wide * part.x * side / (zoom * ${LENS.width.toFixed(4)})) - 0.4)).rgb;
}

void main() {
    ivec2 cell = ivec2(gl_VertexID % grid.x, gl_VertexID / grid.x);
    vec2 at = (vec2(cell) + 0.5) * side;
    float random = hash(vec2(cell));
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);

    vec2 seen = (at - centre) / zoom + focus;
    vec3 hue = ink;
    float bright = 0.0, shine = 0.0;

    if (apart > 0.001) {
        // Six slabs, seen a little from above: nearer things stand lower. The topmost one in the way wins.
        for (int i = 0; i < ${SLABS}; i++) {
            float shift = float(i) - ${((SLABS - 1) / 2).toFixed(1)};
            vec2 a = EDGES[i], b = EDGES[i + 1];
            float x = seen.x - slabs[i];
            float y = seen.y - shift * 0.078 * apart;
            float above = CUTS[i], tall = CUTS[i + 1] - above;
            float xa = (x - 0.5 * (a.x + a.y)) * 2.0 / (a.y - a.x), xb = (x - 0.5 * (b.x + b.y)) * 2.0 / (b.y - b.x);
            float bowA = 0.1 * apart * (a.y - a.x) * sqrt(max(0.0, 1.0 - xa * xa));
            float bowB = 0.1 * apart * (b.y - b.x) * sqrt(max(0.0, 1.0 - xb * xb));
            float from = above + bowA, to = above + tall + bowB;
            if (i == 0) from = -1.0;
            if (y >= from && y < to) {
                // The face of the slab, bent down by as much as its edges are.
                float part = clamp((y - above - bowA) / max(0.001, tall + bowB - bowA), 0.0, 1.0);
                vec2 p = vec2(x, i == 0 ? y - bowB * part : above + part * tall);
                bright = light(turned(p, turn));
                shine = lit[i];
                if (bright > 0.05) break;
                continue;
            }
            if (i > 0 && abs(xa) < 1.0 && abs(y - above) < bowA) {
                // The cut: rings, brightest at the rim.
                float ring = length(vec2(xa, (y - above) / (0.1 * apart * (a.y - a.x))));
                bright = (0.16 + 0.8 * smoothstep(0.93, 0.97, ring) + 0.3 * smoothstep(0.3, 1.0, sin(ring * 22.0))) * apart + 0.3 * lit[i];
                hue = amber;
                break;
            }
        }
    } else {
        vec2 p = turned(seen, turn);
        bright = light(p);
        if (lens > 0.0) {
            float glass = textureLod(maps, vec2(0.5 + p.x * 0.5, p.y), 0.0).r;
            bright *= mix(1.0, 0.8, lens);
            if (glass > 0.5 && random < lens * 1.02) {
                vec2 q = (p - vec2(${LENS.x}, ${LENS.y})) / vec2(${LENS.width}, ${LENS.height}) + 0.5;
                // The glass bends the picture a little towards its edge.
                vec2 r = q - 0.5; q = 0.5 + r * (0.9 + 0.3 * dot(r, r));
                vec3 colour = random < swap ? screenshot(after, aspects.y, q) : screenshot(before, aspects.x, q);
                bright = max(colour.r, max(colour.g, colour.b));
                hue = colour / max(0.02, bright);
                bright = max(bright, 0.07);
            }
        }
    }

    // Keep clear of the text.
    vec2 w = at / size;
    bright *= smoothstep(keep.x - soft, keep.x + soft, w.x) * (1.0 - smoothstep(keep.y - soft, keep.y + soft, w.x))
            * smoothstep(keep.z - soft, keep.z + soft, w.y) * (1.0 - smoothstep(keep.w - soft, keep.w + soft, w.y));
    if (bright < 0.06 || bright * 1.25 < bayer(cell)) return;

    // Dots come loose in flight, and under the pointer.
    float swirl = sin(at.x / size.y * 7.0 + time * 0.4) * 2.5 + cos(at.y / size.y * 8.0 - time * 0.3) * 2.5 + random * 3.0;
    vec2 away = (vec2(cos(swirl), sin(swirl)) * size.y * 0.07 * (0.15 + random * random) + (at - centre) * random * random * 0.5) * burst;
    for (int i = 0; i < ${TRAIL}; i++) {
        vec2 d = at - trail[i].xy;
        float near = max(0.0, 1.0 - length(d) / (size.y * 0.1));
        float turnBy = swirl * 2.0;
        away += (normalize(d + 0.001) * 0.6 + vec2(cos(turnBy), sin(turnBy))) * near * near * trail[i].z * size.y * 0.035 * (0.2 + random);
    }
    float loose = min(1.0, length(away) / (size.y * 0.02)) * step(0.5, random);
    vec3 colour = hue * (0.34 + 0.66 * min(1.0, bright * 1.1));
    tone = vec4(mix(mix(colour, amber, shine * 0.75), amber, loose), 1.0);
    vec2 q = at + away;
    gl_Position = vec4(q.x / size.x * 2.0 - 1.0, 1.0 - q.y / size.y * 2.0, 0.0, 1.0);
    gl_PointSize = side;
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 tone; out vec4 colour;
void main() { colour = tone; }`;

interface Options {
    /** False under reduced motion: no pointer, no drift, and it only draws on change. */
    motion: boolean;
    onLost: () => void;
}

/** A hex colour token as 0..1 channels. */
function token(el: Element, name: string): [number, number, number] {
    const hex = getComputedStyle(el).getPropertyValue(name).trim();
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
}

async function load(src: string): Promise<HTMLImageElement> {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

/** Start drawing into `canvas`. Returns a function that stops it and lets go of everything. */
export async function createDots(canvas: HTMLCanvasElement, { motion, onLost }: Options): Promise<() => void> {
    const images = await Promise.all(["/images/dots/face.webp", "/images/dots/maps.webp", ...projects.map((p) => p.cover.src)].map(load));

    const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, depth: false })!;
    if (!gl) throw new Error("WebGL2 is not available");
    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(`The dot shader did not compile: ${gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)).join("")}`);
    gl.useProgram(program);
    const places = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
        return places.get(name)!;
    };

    const textures = images.map((image, i) => {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        if (i < 2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return texture;
    });
    const show = (unit: number, texture: number) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, textures[texture]);
    };
    show(0, 0);
    show(1, 1);
    ["photo", "maps", "before", "after"].forEach((name, unit) => gl.uniform1i(at(name), unit));
    gl.uniform3f(at("ink"), ...token(canvas, "--color-ink"));
    gl.uniform3f(at("amber"), ...token(canvas, "--color-accent"));
    gl.clearColor(0, 0, 0, 0);

    let ratio = 1;
    let width = 0;
    let height = 0;
    let count = 0;
    let views: View[] = [];
    /** The project in the lens, the one it is giving way to, and how far along that is. */
    let from = camera.project;
    let to = camera.project;
    let swap = 1;
    const out = new Float32Array(SLABS);
    const shift = new Float32Array(SLABS);
    /** Where the pointer has just been: x, y, and how strongly it still pushes there. */
    const trail = new Float32Array(TRAIL * 4);
    let next = 0;
    let px = NaN;
    let py = NaN;
    let last = performance.now();

    function resize() {
        const layout = currentLayout();
        ratio = Math.min(devicePixelRatio || 1, layout === "narrow" ? 3 : 2);
        width = canvas.width = Math.round(innerWidth * ratio);
        height = canvas.height = Math.round(innerHeight * ratio);
        views = viewsFor(layout, width, height);
        // Dots are whole pixels. About 450 rows, and more on phones, where the picture is smaller.
        const side = Math.max(1, Math.round(layout === "narrow" ? Math.max(ratio * 1.35, height / 700) : height / 450));
        const columns = Math.ceil(width / side);
        const rows = Math.ceil(height / side);
        count = columns * rows;
        gl.viewport(0, 0, width, height);
        gl.uniform2i(at("grid"), columns, rows);
        gl.uniform2f(at("size"), width, height);
        gl.uniform1f(at("side"), side);
        draw();
    }

    function draw() {
        const { at: place, lookX, lookY, time } = camera;
        const index = Math.min(screenIds.length - 2, Math.max(0, Math.floor(place)));
        const part = Math.min(1, Math.max(0, place - index));
        const a = views[index];
        const b = views[index + 1];
        const now = performance.now();
        const passed = Math.min(0.05, (now - last) / 1000);
        last = now;

        // Zoom by the same factor in the same time. The place looked at keeps pace with it, so the flight goes straight in.
        const zoom = Math.exp(mix(Math.log(a.zoom), Math.log(b.zoom), part));
        const pan = Math.abs(a.zoom - b.zoom) < 0.01 ? part : (1 / a.zoom - 1 / zoom) / (1 / a.zoom - 1 / b.zoom);
        const ends = (from: number, to: number) => mix(from, to, part);
        gl.uniform1f(at("zoom"), zoom * height);
        gl.uniform2f(at("focus"), mix(a.focus[0], b.focus[0], pan), mix(a.focus[1], b.focus[1], pan));
        gl.uniform2f(
            at("centre"),
            ends(a.at[0], b.at[0]) * width - lookX * 6 * ratio,
            ends(a.at[1], b.at[1]) * height + (Math.sin(time * 0.8) * 3 - lookY * 3) * ratio,
        );
        // Close up, a small turn is a big one.
        const give = 1 / Math.max(1, zoom * 0.9);
        gl.uniform2f(
            at("turn"),
            ends(a.turn, b.turn) + (lookX * 0.3 + Math.sin(time * 0.45) * 0.07) * give,
            ends(a.tip, b.tip) + (lookY * 0.14 + Math.sin(time * 0.36) * 0.025) * give,
        );

        // Slabs part only once the head is whole in view, and close before it is left.
        const apart = smooth(0.35, 1, a.apart ? 1 - part : 0) * a.apart + smooth(0.35, 1, b.apart ? part : 0) * b.apart;
        gl.uniform1f(at("apart"), apart);
        for (let i = 0; i < SLABS; i++) {
            out[i] += (Number(camera.layer === i) - out[i]) * (motion ? 1 - Math.exp(-9 * passed) : 1);
            shift[i] = (Math.sin(i * 2.1 + time * 0.5) * 0.012 - out[i] * 0.07) * apart;
        }
        gl.uniform1fv(at("slabs"), shift);
        gl.uniform1fv(at("lit"), out);

        // The project appears as the lens fills the view.
        gl.uniform1f(at("lens"), smooth(0.55, 0.92, a.lens ? 1 - part : 0) + smooth(0.55, 0.92, b.lens ? part : 0));
        if (swap >= 1 && camera.project !== to) {
            from = to;
            to = camera.project;
            swap = motion ? 0 : 1;
        }
        swap = Math.min(1, swap + passed / 0.7);
        show(2, from + 2);
        show(3, to + 2);
        gl.uniform1f(at("swap"), swap >= 1 ? 2 : swap * swap * (3 - 2 * swap));
        gl.uniform2f(at("aspects"), images[from + 2].width / images[from + 2].height, images[to + 2].width / images[to + 2].height);

        gl.uniform4f(at("keep"), ...(a.keep.map((v, i) => ends(v, b.keep[i])) as View["keep"]));
        gl.uniform1f(at("soft"), ends(a.soft, b.soft) + Math.sin(Math.PI * part) * 0.06);
        gl.uniform1f(at("burst"), Math.sin(Math.PI * part) ** 2 * 0.42);
        gl.uniform1f(at("time"), time);

        for (let i = 2; i < trail.length; i += 4) trail[i] *= Math.exp(-3.2 * passed);
        gl.uniform4fv(at("trail"), trail);

        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, count);
    }

    function onPointer(e: PointerEvent) {
        const x = e.clientX * ratio;
        const y = e.clientY * ratio;
        const moved = Math.hypot(x - px, y - py);
        if (Number.isNaN(px) || moved > height * 0.035) {
            if (!Number.isNaN(px)) {
                trail.set([x, y, Math.min(1, moved / (height * 0.07)), 0], next * 4);
                next = (next + 1) % TRAIL;
            }
            px = x;
            py = y;
        }
    }
    /** A finger lifted: the next touch starts somewhere else, so forget where this one was. */
    function onPointerEnd(e: PointerEvent) {
        if (e.pointerType !== "mouse") px = py = NaN;
    }
    function onContextLost(e: Event) {
        e.preventDefault();
        onLost();
    }

    resize();
    const stop = onFrame(draw);
    addEventListener("resize", resize);
    canvas.addEventListener("webglcontextlost", onContextLost);
    if (motion) {
        addEventListener("pointermove", onPointer, { passive: true });
        addEventListener("pointerup", onPointerEnd);
        addEventListener("pointercancel", onPointerEnd);
    }

    return () => {
        stop();
        removeEventListener("resize", resize);
        removeEventListener("pointermove", onPointer);
        removeEventListener("pointerup", onPointerEnd);
        removeEventListener("pointercancel", onPointerEnd);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
}
