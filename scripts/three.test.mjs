// Capability tier rules for the 3D island (plan §4.4, task F-05).
import { test } from "node:test";
import assert from "node:assert/strict";
import { tierFrom, SOFTWARE_RENDERER } from "../src/three/tier.ts";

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
