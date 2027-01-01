import { camera, onFrame } from "./camera.ts";

/**
 * The landscape behind the home page: ridges under a night sky, drawn small and
 * shown large, in six colours mixed by an ordered dither.
 *
 * The ridges stand one behind another along the way into the screen, without
 * end. Going forward passes them by; new ones come out of the haze. The sun
 * comes up as the journey goes on. The portrait is scenery: large, faint and
 * still, far away in the sky.
 */

/** Ridges passed between one place and the next. */
const STRIDE = 5;
const COLOURS = 6;

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size; uniform float go; uniform float part; uniform vec2 look; uniform float time;
uniform sampler2D photo; uniform vec3 colours[${COLOURS}];
out vec4 colour;

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
}
float bayer(ivec2 p) {
    int n = 0;
    for (int i = 0; i < 3; i++) { int x = (p.x >> i) & 1, y = (p.y >> i) & 1; n += ((x ^ y) * 2 + y) << (2 * (2 - i)); }
    return (float(n) + 0.5) / 64.0;
}

// How high ridge k is at x: low in the middle, where the way goes through, and mountains at the sides.
float ridge(float k, float x) {
    float seed = hash(k) * 300.0;
    float side = smoothstep(0.5, 5.0, abs(x - sin(k * 0.7) * 0.5));
    float rough = noise(x * 0.8 + seed) * 0.55 + noise(x * 2.1 + seed) * 0.28 + noise(x * 5.3 + seed) * 0.12 + noise(x * 13.0 + seed) * 0.05;
    return rough * (0.22 + 2.5 * side);
}

void main() {
    vec2 at = vec2(gl_FragCoord.x, gl_FragCoord.y);
    float wide = size.x / size.y;
    // From the middle, in window heights; v is 0 on the horizon and up is more.
    float u = (at.x - 0.5 * size.x) / size.y;
    float v = at.y / size.y - 0.36 + look.y * 0.012;
    float line = 1.0 / size.y;

    // Sky: the glow over the horizon, the sun in it, thin clouds.
    float glow = (0.26 + 0.34 * part) * exp(-max(v, 0.0) / (0.1 + 0.13 * part)) * (1.0 - 0.35 * smoothstep(0.2, 1.1, abs(u)));
    float tone = glow;
    vec2 sun = vec2(u + look.x * 0.008, v - (-0.09 + 0.43 * part));
    float near = length(sun) / 0.1;
    tone += 0.3 * part * exp(-near * 0.9);
    if (near < 1.0) tone = mix(tone, 1.0, smoothstep(0.02, 0.35, part));
    float cloud = smoothstep(0.52, 0.85, noise2(vec2(u * 1.7 + time * 0.006, v * 9.0)) * 0.65 + noise2(vec2(u * 5.0 + time * 0.01, v * 22.0)) * 0.35);
    tone += cloud * 0.16 * smoothstep(0.03, 0.2, v) * (0.5 + part);

    // The portrait, far off to one side.
    float tall = wide > 1.0 ? 0.9 : 0.62;
    vec2 middle = wide > 1.0 ? vec2(min(0.28 * wide, 0.54), 0.13) : vec2(0.08, 0.2);
    vec2 face = vec2(u + look.x * 0.014 - middle.x, middle.y - v) / (tall * (1.0 + 0.05 * part)) + vec2(0.49, 0.49);
    float seen = 0.0;
    if (face.x > 0.0 && face.x < 1.0 && face.y > 0.0 && face.y < 1.0) {
        float light = texture(photo, face).r;
        seen = smoothstep(0.02, 0.12, light);
        float clear = (1.0 - smoothstep(0.55, 0.92, face.y)) * mix(1.0, 0.42, smoothstep(0.0, 0.25, part));
        tone = mix(tone, light * 0.5, seen * clear);
    }

    // Stars, which the sunrise puts out.
    float star = hash2(floor(at));
    if (star > 0.9982 && seen < 0.1 && v > 0.1)
        tone += (0.35 + 0.5 * hash2(at + 7.0)) * (0.7 + 0.3 * sin(time * 1.3 + star * 9e4)) * (1.0 - part * 0.7) * smoothstep(0.1, 0.35, v);

    // The ridges, nearest first. The first one in the way is what shows.
    float first = floor(go) + 1.0;
    for (int i = 0; i < 15; i++) {
        float k = first + float(i), far = k - go;
        float x = u * far * 1.15 + look.x * 0.22;
        float top = (ridge(k, x) - 0.72 - look.y * 0.05) * 0.8 / far;
        if (v > top) continue;
        float haze = smoothstep(0.0, 15.0, far);
        float below = top - v;
        // Light catches the crest and sinks into mist below it.
        float lit = 0.5 * haze * (0.5 + 0.5 * exp(-below * (5.0 + 20.0 * haze)));
        float facing = exp(-abs(u) * 1.1) * (0.55 + 0.75 * part);
        lit += step(below, line * 1.3) * (0.1 + 0.4 * facing) * smoothstep(0.3, 4.0, far);
        lit += glow * haze * haze * 0.8;
        // Far ridges come out of the sky rather than popping up in front of it.
        tone = mix(lit, tone, smoothstep(11.0, 14.0, far));
        if (far < 14.0) break;
    }

    float step_ = clamp(tone, 0.0, 1.0) * ${(COLOURS - 1).toFixed(1)};
    int index = int(floor(step_ + bayer(ivec2(at))));
    colour = vec4(colours[clamp(index, 0, ${COLOURS - 1})], 1.0);
}`;

interface Options {
    onLost: () => void;
}

/** A hex colour token as 0..1 channels. */
function token(el: Element, name: string): number[] {
    const hex = getComputedStyle(el).getPropertyValue(name).trim();
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

/** Start drawing into `canvas`. Returns a function that stops it and lets go of everything. */
export async function createDots(canvas: HTMLCanvasElement, { onLost }: Options): Promise<() => void> {
    const photo = new Image();
    photo.src = "/images/dots/face.webp";
    await photo.decode();

    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false })!;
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
    // Compiling can take a while; let the browser do it beside the page, with the still picture showing meanwhile.
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
        await new Promise((done) => setTimeout(done, 16));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(`The landscape did not compile: ${gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)).join("")}`);
    gl.useProgram(program);
    const at = Object.fromEntries(["size", "go", "part", "look", "time", "colours"].map((name) => [name, gl.getUniformLocation(program, name)]));

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, photo);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform3fv(at.colours, Array.from({ length: COLOURS }, (_, i) => token(canvas, `--scene-${i}`)).flat());

    function draw() {
        gl.uniform1f(at.go, camera.at * STRIDE);
        gl.uniform1f(at.part, camera.at / 4);
        gl.uniform2f(at.look, camera.lookX, camera.lookY);
        gl.uniform1f(at.time, camera.time);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function resize() {
        // One dot is three pixels of the page, or two on small windows.
        const dot = Math.min(innerWidth, innerHeight) < 600 ? 2 : 3;
        canvas.width = Math.ceil(innerWidth / dot);
        canvas.height = Math.ceil(innerHeight / dot);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(at.size, canvas.width, canvas.height);
        draw();
    }
    function onContextLost(e: Event) {
        e.preventDefault();
        onLost();
    }

    resize();
    const stop = onFrame(draw);
    addEventListener("resize", resize);
    canvas.addEventListener("webglcontextlost", onContextLost);
    return () => {
        stop();
        removeEventListener("resize", resize);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
}
