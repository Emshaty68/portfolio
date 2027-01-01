import { test, expect } from "./fixtures.ts";

test("reduced motion: nothing on the home page is hidden or still moving", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(1000);
    const state = await page.evaluate(() => ({
        hidden: [...document.querySelectorAll("#home *")].filter((el) => getComputedStyle(el).opacity === "0").length,
        running: document.getAnimations().filter((a) => a.playState === "running").length,
    }));
    expect(state).toEqual({ hidden: 0, running: 0 });
});

test("the home page does not shift while it loads and moves through its screens", async ({ page }) => {
    await page.addInitScript(() => {
        const w = window as unknown as { __cls: number };
        w.__cls = 0;
        new PerformanceObserver((list) => {
            for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
                if (!e.hadRecentInput) w.__cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/", { waitUntil: "networkidle" });
    for (let i = 0; i < 4; i++) {
        await page.keyboard.press("ArrowRight");
        await page.waitForTimeout(2300);
    }
    expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.05);
});
