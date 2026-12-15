#!/usr/bin/env node
/**
 * WCAG 2.2 contrast check for the colour tokens in src/theme/tokens.css.
 *
 * Reads the hex values of each theme block ([data-theme="dark"], [data-theme="light"])
 * and checks every text/background pairing the design uses. Exits non-zero if any
 * pairing falls below its threshold.
 *
 *   node scripts/check-contrast.mjs            # table + pass/fail
 *   node scripts/check-contrast.mjs --markdown  # markdown table for the docs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL("../src/theme/tokens.css", import.meta.url));
const css = readFileSync(file, "utf8");

/** Collect `--color-*: #hex` declarations inside the block that starts with `selector`. */
function readTheme(selector) {
    const start = css.indexOf(selector);
    if (start === -1) throw new Error(`No block for ${selector} in tokens.css`);
    const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
    const tokens = {};
    for (const [, name, hex] of body.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)) {
        tokens[name] = hex;
    }
    return tokens;
}

function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}

/** [foreground, background, minimum ratio, what it is used for] */
const pairs = [
    ["ink", "bg", 7, "Body text"],
    ["ink", "bg-raised", 7, "Body text on bands and plates"],
    ["ink", "surface", 7, "Text in inputs"],
    ["ink-2", "bg", 4.5, "Secondary text"],
    ["ink-2", "bg-raised", 4.5, "Secondary text on plates"],
    ["ink-2", "surface", 4.5, "Placeholder and help text in inputs"],
    ["ink-3", "bg", 4.5, "Metadata (14 px Monaspace)"],
    ["ink-3", "bg-raised", 4.5, "Metadata on plates"],
    ["accent", "bg", 4.5, "Links and accent text"],
    ["accent", "bg-raised", 4.5, "Links on plates"],
    ["accent-ink", "bg", 4.5, "Link hover"],
    ["on-accent", "accent", 4.5, "Text on accent buttons"],
    ["on-accent", "accent-ink", 4.5, "Text on accent buttons, hover"],
    ["accent", "bg", 3, "Focus ring (non-text, 3:1)"],
    ["control", "bg", 3, "Input borders and toggles (non-text, 3:1)"],
    ["control", "surface", 3, "Input borders against the input fill (non-text, 3:1)"],
    ["danger", "bg", 4.5, "Form error text"],
    ["danger", "surface", 4.5, "Form error text in inputs"],
    ["success", "bg", 4.5, "Form success text"],
];

const themes = {
    dark: readTheme('[data-theme="dark"]'),
    light: readTheme('[data-theme="light"]'),
};

const markdown = process.argv.includes("--markdown");
let failures = 0;
const rows = [];

for (const [fg, bg, min, use] of pairs) {
    const cells = [];
    for (const [theme, t] of Object.entries(themes)) {
        if (!t[fg] || !t[bg]) throw new Error(`Missing --color-${!t[fg] ? fg : bg} in ${theme} theme`);
        const ratio = contrast(t[fg], t[bg]);
        const ok = ratio >= min;
        if (!ok) failures++;
        cells.push({ theme, ratio, ok });
    }
    rows.push({ fg, bg, min, use, cells });
}

if (markdown) {
    console.log("| Foreground | Background | Minimum | Dark | Light | Use |");
    console.log("|---|---|---|---|---|---|");
    for (const r of rows) {
        const [d, l] = r.cells.map((c) => `${c.ratio.toFixed(2)}:1 ${c.ok ? "✓" : "✗"}`);
        console.log(`| \`${r.fg}\` | \`${r.bg}\` | ${r.min}:1 | ${d} | ${l} | ${r.use} |`);
    }
} else {
    for (const r of rows) {
        const cells = r.cells.map((c) => `${c.theme} ${c.ratio.toFixed(2).padStart(5)} ${c.ok ? "ok  " : "FAIL"}`);
        console.log(`${`${r.fg} on ${r.bg}`.padEnd(26)} ≥${String(r.min).padEnd(4)} ${cells.join("   ")}  ${r.use}`);
    }
    console.log(failures ? `\n${failures} pairing(s) below threshold.` : "\nAll pairings pass.");
}

process.exit(failures ? 1 : 0);
