// Capability tier rules for the 3D island (plan §4.4, task F-05).
import { test } from "node:test";
import assert from "node:assert/strict";
import { tierFrom, SOFTWARE_RENDERER } from "../src/three/tier.ts";
import { explodeProgress, STACK_STICKY_TOP } from "../src/three/stack.ts";
import { SLAB, ease, fitToRect, projectedExtent, slabY, stackHeight, worldPerPixel } from "../src/three/stackLayout.ts";
import { capabilities, layerOrder } from "../src/content/capabilities.ts";

const full = {
    webgl2: true,
    softwareRenderer: false,
    staticFlag: false,
    saveData: false,
    reducedData: false,
    reducedMotion: false,
    coarsePointer: false,
    deviceMemory: 8,
};
const tier = (over) => tierFrom({ ...full, ...over }).tier;

test("a capable desktop gets the full tier", () => assert.equal(tier({}), 3));

test("tier 0: no WebGL2, software rendering, data saver or ?static", () => {
    assert.equal(tier({ webgl2: false }), 0);
    assert.equal(tier({ softwareRenderer: true }), 0);
    assert.equal(tier({ saveData: true }), 0);
    assert.equal(tier({ reducedData: true }), 0);
    assert.equal(tier({ staticFlag: true }), 0);
});

test("tier 1: reduced motion, unless a tier-0 condition also holds", () => {
    assert.equal(tier({ reducedMotion: true }), 1);
    assert.equal(tier({ reducedMotion: true, saveData: true }), 0);
    assert.equal(tier({ reducedMotion: true, coarsePointer: true }), 1);
});

test("tier 2: touch screens and devices with 4 GB or less", () => {
    assert.equal(tier({ coarsePointer: true }), 2);
    assert.equal(tier({ deviceMemory: 4 }), 2);
    assert.equal(tier({ deviceMemory: 2 }), 2);
    assert.equal(tier({ deviceMemory: undefined }), 3);
});

test("software renderers are recognised", () => {
    for (const r of [
        "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)",
        "llvmpipe (LLVM 15.0.7, 256 bits)",
        "Microsoft Basic Render Driver",
    ])
        assert.ok(SOFTWARE_RENDERER.test(r), r);
    for (const r of ["ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)", "Mali-G78", "Adreno (TM) 730"])
        assert.ok(!SOFTWARE_RENDERER.test(r), r);
});

// The Stack (H-01, H-02): layout rules shared by the scene and the poster script.
const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg ?? ""} ${a} ≠ ${b}`);

test("the slabs follow the layer order, top to bottom", () => {
    assert.deepEqual(capabilities.map((c) => c.layer), layerOrder);
});

test("explode runs from 0 as How I build enters to 1 when its Stack is pinned", () => {
    const vh = 900;
    assert.equal(explodeProgress(vh, vh), 0);
    assert.equal(explodeProgress(vh + 200, vh), 0);
    assert.equal(explodeProgress(STACK_STICKY_TOP, vh), 1);
    assert.equal(explodeProgress(-500, vh), 1);
    close(explodeProgress((vh + STACK_STICKY_TOP) / 2, vh), 0.5);
    // A viewport no taller than the pin offset never divides by zero.
    assert.ok(Number.isFinite(explodeProgress(50, 100)));
});

test("ease starts and settles gently", () => {
    assert.equal(ease(0), 0);
    assert.equal(ease(1), 1);
    close(ease(0.5), 0.5);
    assert.ok(ease(0.1) < 0.1 && ease(0.9) > 0.9);
});

test("slabs are centred on the origin and stack as tall as stackHeight says", () => {
    for (const e of [0, 0.5, 1]) {
        const ys = layerOrder.map((_, i) => slabY(i, layerOrder.length, e));
        close(ys.reduce((a, b) => a + b, 0), 0, "centred");
        ys.slice(1).forEach((y, i) => assert.ok(y < ys[i], "slab 0 on top"));
        close(ys[0] - ys.at(-1) + SLAB.h, stackHeight(layerOrder.length, e), "height");
    }
    close(slabY(0, 2, 0) - slabY(1, 2, 0), SLAB.h + SLAB.gap, "assembled spacing");
});

test("projected extent of a rotated box", () => {
    const { w, h } = projectedExtent(3, 1, 2, 0, 0);
    close(w, 3);
    close(h, 1);
    const turned = projectedExtent(3, 1, 2, 0, Math.PI / 2);
    close(turned.w, 2, "a quarter turn shows the depth");
    const tilted = projectedExtent(3, 1, 2, 0.4, -0.5);
    assert.ok(tilted.h > 1 && tilted.w > 3, "a tilt shows top and side");
});

test("fitToRect centres the object in the box and fits it inside", () => {
    const viewport = { width: 1440, height: 900 };
    const extent = { w: 4, h: 2 };
    const centred = fitToRect({ left: 520, top: 250, width: 400, height: 400 }, viewport, extent, 1);
    close(centred.x, 0);
    close(centred.y, 0);
    // The wider side fills the box exactly at fill = 1.
    close(centred.scale * extent.w, 400 * worldPerPixel(900));
    const rightHalf = fitToRect({ left: 720, top: 0, width: 720, height: 450 }, viewport, extent);
    assert.ok(rightHalf.x > 0 && rightHalf.y > 0, "right and up are positive");
    assert.ok(rightHalf.scale * extent.w <= 720 * worldPerPixel(900) * 0.9 + 1e-9);
});
