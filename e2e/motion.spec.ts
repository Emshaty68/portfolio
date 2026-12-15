import { test, expect } from "./fixtures.ts";

const opacity = (page: import("@playwright/test").Page, selector: string) =>
    page.locator(selector).first().evaluate((el) => getComputedStyle(el).opacity);

test("reduced motion: GSAP is never requested and nothing is hidden", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const requested: string[] = [];
    page.on("request", (r) => /gsap|SplitText/.test(r.url()) && requested.push(r.url()));
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);
    expect(requested).toEqual([]);
    const hidden = await page.evaluate(
        () => [...document.querySelectorAll("main *")].filter((el) => getComputedStyle(el).opacity === "0").length,
    );
    expect(hidden).toBe(0);
});

test("the hero heading is the LCP element, and GSAP loads only after load", async ({ page }) => {
    await page.addInitScript(() => {
        new PerformanceObserver((list) => {
            const entry = list.getEntries().at(-1) as PerformanceEntry & { element?: Element };
            (window as unknown as { __lcpInH1: boolean }).__lcpInH1 = Boolean(entry.element?.closest("h1#hero-title"));
        }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    let loaded = false;
    const early: string[] = [];
    page.on("load", () => (loaded = true));
    page.on("request", (r) => /gsap|SplitText/.test(r.url()) && !loaded && early.push(r.url()));
    await page.goto("/");
    await page.waitForResponse((r) => /gsap/.test(r.url()));
    expect(early).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as { __lcpInH1: boolean }).__lcpInH1)).toBe(true);
});

test("reveals wait below the fold, play on scroll, and leave plain text and no layout shift", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addInitScript(() => {
        const w = window as unknown as { __cls: number };
        w.__cls = 0;
        new PerformanceObserver((list) => {
            for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
                if (!e.hadRecentInput) w.__cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/");
    await page.waitForResponse((r) => /SplitText/.test(r.url()));
    await expect.poll(() => opacity(page, "#capabilities-title")).toBe("0");
    for (let y = 0; y < 10000; y += 400) {
        await page.mouse.wheel(0, 400);
        await page.waitForTimeout(80);
    }
    await expect.poll(() => opacity(page, "#capabilities-title")).toBe("1");
    const heading = page.locator("#capabilities-title");
    await expect(heading.locator("div, span")).toHaveCount(0);
    await expect(heading).not.toHaveAttribute("aria-label", /.*/);
    await expect
        .poll(() => page.evaluate(() => [...document.querySelectorAll("main *")].filter((el) => getComputedStyle(el).opacity === "0").length))
        .toBe(0);
    expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.05);
});

test("focus reveals hidden content at once", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.waitForResponse((r) => /SplitText/.test(r.url()));
    const item = "#capabilities ol > li";
    await expect.poll(() => opacity(page, item)).toBe("0");
    await page.locator(`${item} a`).first().focus();
    await expect.poll(() => opacity(page, item)).toBe("1");
});

test("a deep link shows its section without waiting for a reveal", async ({ page }) => {
    await page.goto("/#contact");
    await page.waitForTimeout(2500);
    expect(await opacity(page, "#contact-title")).toBe("1");
});
