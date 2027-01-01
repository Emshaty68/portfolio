// Theme guards (plan tasks F-02 and F-03): colours come only from the tokens,
// the pre-paint script agrees with them, and every pairing passes contrast.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path/posix";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (p) => readFileSync(join(root, p), "utf8");

function walk(dir) {
    return readdirSync(join(root, dir)).flatMap((name) => {
        const p = join(dir, name);
        return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
    });
}

/** --color-bg in each theme block of tokens.css. */
function tokenBg() {
    const css = read("src/theme/tokens.css");
    const block = (selector) => css.slice(css.indexOf(selector)).split("}")[0];
    const bg = (b) => b.match(/--color-bg:\s*(#[0-9a-f]{6})/i)[1].toUpperCase();
    return { dark: bg(block('[data-theme="dark"]')), light: bg(block('[data-theme="light"] {')) };
}

test("no hard-coded colours outside the tokens", () => {
    const allowed = new Set(["src/theme/tokens.css", "src/theme/theme.ts"]);
    const colour = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i;
    // Tailwind palette names would bypass the tokens (the palette is removed, so they would also do nothing).
    const palette = /\b(?:bg|text|border|ring|fill|stroke|outline|decoration|from|via|to)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b/;
    const offenders = walk("src")
        .filter((p) => /\.(css|tsx?)$/.test(p) && !allowed.has(p))
        .flatMap((p) =>
            read(p)
                .split("\n")
                .map((line, i) => ({ line, at: `${p}:${i + 1}` }))
                .filter(({ line }) => colour.test(line) || palette.test(line))
                .map(({ at, line }) => `${at}  ${line.trim()}`),
        );
    assert.deepEqual(offenders, [], "use a token from src/theme/tokens.css instead");
});

test("theme colour copies agree with tokens.css", () => {
    const bg = tokenBg();
    const init = read("public/theme-init.js").toUpperCase();
    assert.ok(init.includes(`"${bg.light}"`) && init.includes(`"${bg.dark}"`), "public/theme-init.js theme-color");
    const ts = read("src/theme/theme.ts").toUpperCase();
    assert.ok(ts.includes(`DARK: "${bg.dark}"`) && ts.includes(`LIGHT: "${bg.light}"`), "THEME_COLOR in src/theme/theme.ts");
    const html = read("index.html").toUpperCase();
    assert.ok(html.includes(`NAME="THEME-COLOR" CONTENT="${bg.dark}"`), "index.html default theme-color is the dark bg");
});

test("pre-paint theme script loads before anything else renders", () => {
    const html = read("index.html");
    const script = html.indexOf('<script src="/theme-init.js"></script>');
    assert.ok(script > 0 && script < html.indexOf("</head>"), "theme-init.js is a blocking script in <head>");
    assert.ok(!/<script>(?!\s*<\/script>)/.test(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")), "no inline script (CSP)");
});

test("every text/background pairing passes WCAG AA", () => {
    execFileSync(process.execPath, [join(root, "scripts/check-contrast.mjs")], { stdio: "pipe" });
});
