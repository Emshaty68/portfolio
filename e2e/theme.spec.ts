import { test, expect, useStoredTheme } from "./fixtures.ts";

const BG = { dark: "#14161A", light: "#F1F0EB" };

for (const stored of [null, "dark", "light"] as const) {
    test(`no flash of the wrong theme (stored: ${stored ?? "none"})`, async ({ page }) => {
        if (stored) await useStoredTheme(page, stored);
        // Record the theme at the moment <body> first exists, before anything is painted.
        await page.addInitScript(() => {
            new MutationObserver((_, observer) => {
                if (!document.body) return;
                observer.disconnect();
                const w = window as unknown as Record<string, unknown>;
                w.__themeAtBody = document.documentElement.dataset.theme;
                w.__colorAtBody = document.querySelector('meta[name="theme-color"]')?.getAttribute("content");
            }).observe(document, { childList: true, subtree: true });
        });
        await page.goto("/work");
        const want = stored ?? "dark";
        expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).__themeAtBody)).toBe(want);
        expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).__colorAtBody)).toBe(BG[want]);
    });
}

test("the Lights switch toggles by keyboard, persists and updates the browser colour", async ({ page }) => {
    await page.goto("/work");
    const lights = page.getByRole("button", { name: "Lights" });
    await expect(lights).toHaveAttribute("aria-pressed", "false");
    await lights.focus();
    await page.keyboard.press("Space");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(lights).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", BG.light);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("light");
    await expect(page.locator("html")).not.toHaveClass(/theme-vt/);
    await page.goto("/work/learn2ux");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("the switch uses a View Transition, and none under reduced motion", async ({ page }) => {
    const countTransitions = () =>
        page.evaluate(() => {
            const w = window as unknown as { __vt: number };
            w.__vt = 0;
            const start = document.startViewTransition.bind(document);
            document.startViewTransition = ((cb: () => void) => {
                w.__vt++;
                return start(cb);
            }) as typeof document.startViewTransition;
        });
    await page.goto("/work");
    await countTransitions();
    await page.getByRole("button", { name: "Lights" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    expect(await page.evaluate(() => (window as unknown as { __vt: number }).__vt)).toBe(1);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await countTransitions();
    await page.getByRole("button", { name: "Lights" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => (window as unknown as { __vt: number }).__vt)).toBe(0);
});
