/**
 * Capability tiers for 3D (plan §4.4). Pure logic plus a browser probe, so the
 * rules are unit-tested (scripts/three.test.mjs) and the probe stays tiny.
 *
 *   0 static  poster images only; the 3D code is never downloaded
 *   1 still   renders once per theme change; no idle or scroll motion
 *   2 lite    DPR ≤ 1.25, renders on demand
 *   3 full    DPR ≤ 2, continuous while on screen
 *
 * The tier is computed once per visit and can only go down (a performance
 * decline or a lost WebGL context), never up.
 */
export type Tier = 0 | 1 | 2 | 3;

export interface Capabilities {
    webgl2: boolean;
    /** SwiftShader, llvmpipe and similar: WebGL that runs on the CPU. */
    softwareRenderer: boolean;
    /** ?static in the URL. */
    staticFlag: boolean;
    saveData: boolean;
    reducedData: boolean;
    reducedMotion: boolean;
    coarsePointer: boolean;
    /** navigator.deviceMemory in GB, where the browser reports it. */
    deviceMemory?: number;
}

export function tierFrom(c: Capabilities): { tier: Tier; reason: string } {
    if (c.staticFlag) return { tier: 0, reason: "static flag" };
    if (!c.webgl2) return { tier: 0, reason: "no WebGL2" };
    if (c.softwareRenderer) return { tier: 0, reason: "software renderer" };
    if (c.saveData || c.reducedData) return { tier: 0, reason: "data saver" };
    if (c.reducedMotion) return { tier: 1, reason: "reduced motion" };
    if (c.coarsePointer || (c.deviceMemory !== undefined && c.deviceMemory <= 4)) return { tier: 2, reason: "mobile or low memory" };
    return { tier: 3, reason: "full" };
}

export const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/** Read the browser's capabilities. Creates and immediately releases one WebGL2 context. */
export function probeCapabilities(): Capabilities {
    const media = (q: string) => typeof matchMedia === "function" && matchMedia(q).matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    let webgl2 = false;
    let softwareRenderer = false;
    try {
        const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
        if (gl) {
            webgl2 = true;
            const info = gl.getExtension("WEBGL_debug_renderer_info");
            const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
            softwareRenderer = SOFTWARE_RENDERER.test(renderer);
            gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
    } catch {
        webgl2 = false;
    }
    return {
        webgl2,
        softwareRenderer,
        staticFlag: new URLSearchParams(location.search).has("static"),
        saveData: Boolean(nav.connection?.saveData),
        reducedData: media("(prefers-reduced-data: reduce)"),
        reducedMotion: media("(prefers-reduced-motion: reduce)"),
        coarsePointer: media("(pointer: coarse)"),
        deviceMemory: nav.deviceMemory,
    };
}

let current: Tier | undefined;
const listeners = new Set<() => void>();

/**
 * QA builds only (VITE_QA_ROUTES=1): ?tier=0..3 forces a tier, because
 * headless browsers render WebGL in software and would always get tier 0.
 * Production builds drop this branch.
 */
function forcedTier(): Tier | undefined {
    // No optional chaining: Vite replaces only the plain `import.meta.env.X` form, which lets production builds drop this.
    if (!import.meta.env.VITE_QA_ROUTES) return undefined;
    const t = Number(new URLSearchParams(location.search).get("tier"));
    return t === 0 || t === 1 || t === 2 || t === 3 ? t : undefined;
}

/** This visit's tier, probed on first use. */
export function getTier(): Tier {
    current ??= forcedTier() ?? tierFrom(probeCapabilities()).tier;
    return current;
}

/** Lower the tier for the rest of the visit (never raises it). */
export function lowerTier(to: Tier) {
    if (to >= getTier()) return;
    current = to;
    listeners.forEach((l) => l());
}

export function subscribeTier(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}
