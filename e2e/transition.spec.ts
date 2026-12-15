import { test, expect } from "./fixtures.ts";
import type { Page } from "@playwright/test";

// W-04: the cover and title morph between a plate and its case study.

/** Records the view-transition groups of every transition the page starts. */
async function recordTransitions(page: Page) {
    await page.addInitScript(() => {
        const w = window as unknown as { __vt: string[][] };
        w.__vt = [];
        if (typeof document.startViewTransition !== "function") return;
        const start = document.startViewTransition.bind(document);
        document.startViewTransition = ((arg: Parameters<typeof start>[0]) => {
            const t = start(arg);
            const groups: string[] = [];
            w.__vt.push(groups);
            t.ready
                .then(() => {
                    for (const a of document.getAnimations()) {
                        const m = (a.effect as KeyframeEffect | null)?.pseudoElement?.match(/^::view-transition-group\((.+)\)$/);
                        if (m && !groups.includes(m[1])) groups.push(m[1]);
                    }
                })
                .catch(() => {});
            return t;
        }) as typeof document.startViewTransition;
    });
}

const transitions = (page: Page) => page.evaluate(() => (window as unknown as { __vt: string[][] }).__vt);
const settle = (page: Page) => page.waitForFunction(() => document.getAnimations().length === 0 || !document.documentElement.matches(":active-view-transition"));

test.describe("cover morph", () => {
    test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "Chromium desktop"));

    test("plate to case study and back: the cover and title morph, and Back returns to the plate", async ({ page }) => {
        await recordTransitions(page);
        await page.goto("/work");
        const plate = page.locator(".plate").nth(1);
        await plate.scrollIntoViewIfNeeded();
        const before = await page.evaluate(() => scrollY);

        await plate.locator(".plate-link").click();
        await expect(page).toHaveURL(/\/work\/learn2ux$/);
        await expect.poll(() => transitions(page)).toHaveLength(1);
        await expect.poll(async () => (await transitions(page))[0]).toEqual(
            expect.arrayContaining(["cover-learn2ux", "title-learn2ux", "site-header"]),
        );
        await settle(page);
        expect(await page.evaluate(() => scrollY)).toBe(0);

        await page.goBack();
        await expect(page).toHaveURL(/\/work$/);
        await expect.poll(() => transitions(page)).toHaveLength(2);
        await expect.poll(async () => (await transitions(page))[1]).toEqual(
            expect.arrayContaining(["cover-learn2ux", "title-learn2ux"]),
        );
        await settle(page);
        expect(await page.evaluate(() => scrollY)).toBe(before);
    });

    test("the case study's back link and next-project link transition too", async ({ page }) => {
        await recordTransitions(page);
        await page.goto("/work/masar");
        await page.getByRole("navigation", { name: "Next project" }).getByRole("link").click();
        await expect(page.locator("#project-title")).toHaveText("Learn2UX");
        await page.getByRole("link", { name: "All work" }).first().click();
        await expect(page).toHaveURL(/\/work$/);
        await expect.poll(() => transitions(page)).toHaveLength(2);
        await expect.poll(async () => (await transitions(page))[1]).toEqual(expect.arrayContaining(["cover-learn2ux"]));
    });

    test("the theme switch keeps a single reveal: no project names in its transition", async ({ page }) => {
        await recordTransitions(page);
        await page.goto("/work");
        await page.getByRole("button", { name: /lights/i }).click();
        await expect.poll(() => transitions(page)).toHaveLength(1);
        await expect.poll(async () => (await transitions(page))[0]).toEqual(["root"]);
    });

    test("reduced motion: pages change without a transition", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await recordTransitions(page);
        await page.goto("/work");
        await page.locator(".plate-link").first().click();
        await expect(page).toHaveURL(/\/work\/masar$/);
        await page.goBack();
        await expect(page).toHaveURL(/\/work$/);
        expect(await transitions(page)).toEqual([]);
    });
});
