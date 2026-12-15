import { Color } from "three";
import type { Theme } from "../theme/theme.ts";

/** The 3D material and light tokens from tokens.css, parsed for three.js. */
export interface StageTokens {
    stackColor: Color;
    roughness: number;
    metalness: number;
    edge: Color;
    edgeIntensity: number;
    label: Color;
    keyColor: Color;
    keyIntensity: number;
    fillColor: Color;
    fill: number;
    env: number;
    shadow: number;
}

/**
 * Read a theme's tokens from tokens.css (one source of truth with the CSS),
 * through a hidden probe element carrying that theme.
 */
export function readStageTokens(theme: Theme): StageTokens {
    const probe = document.createElement("div");
    probe.dataset.theme = theme;
    probe.hidden = true;
    document.body.append(probe);
    const style = getComputedStyle(probe);
    const str = (name: string) => style.getPropertyValue(name).trim();
    const num = (name: string) => parseFloat(str(name));
    const col = (name: string) => new Color(str(name));
    const tokens: StageTokens = {
        stackColor: col("--stack-color"),
        roughness: num("--stack-roughness"),
        metalness: num("--stack-metalness"),
        edge: col("--stack-edge"),
        edgeIntensity: num("--stack-edge-intensity"),
        label: col("--stack-label"),
        keyColor: col("--key-light-color"),
        keyIntensity: num("--key-light-intensity"),
        fillColor: col("--fill-light-color"),
        fill: num("--fill-light-intensity"),
        env: num("--env-intensity"),
        shadow: num("--shadow-opacity"),
    };
    probe.remove();
    return tokens;
}

export function cloneTokens(t: StageTokens): StageTokens {
    return {
        ...t,
        stackColor: t.stackColor.clone(),
        edge: t.edge.clone(),
        label: t.label.clone(),
        keyColor: t.keyColor.clone(),
        fillColor: t.fillColor.clone(),
    };
}

/** Move `current` towards `target` by factor k (1 = snap). Returns true while still moving. */
export function stepTokens(current: StageTokens, target: StageTokens, k: number): boolean {
    const damp = (a: number, b: number) => a + (b - a) * k;
    current.stackColor.lerp(target.stackColor, k);
    current.edge.lerp(target.edge, k);
    current.label.lerp(target.label, k);
    current.keyColor.lerp(target.keyColor, k);
    current.fillColor.lerp(target.fillColor, k);
    current.roughness = damp(current.roughness, target.roughness);
    current.metalness = damp(current.metalness, target.metalness);
    current.edgeIntensity = damp(current.edgeIntensity, target.edgeIntensity);
    current.keyIntensity = damp(current.keyIntensity, target.keyIntensity);
    current.fill = damp(current.fill, target.fill);
    current.env = damp(current.env, target.env);
    current.shadow = damp(current.shadow, target.shadow);
    const far = (a: Color, b: Color) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) > 0.004;
    return far(current.stackColor, target.stackColor) || Math.abs(current.keyIntensity - target.keyIntensity) > 0.01;
}
