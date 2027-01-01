import { test, expect } from "./fixtures.ts";
import { projects } from "../src/content/projects.ts";


/** Clicks the middle of an element with the mouse, so whatever is on top there (the link's overlay) gets the click. */
async function clickThrough(page: import("@playwright/test").Page, target: import("@playwright/test").Locator) {
    await target.scrollIntoViewIfNeeded();
    const b = (await target.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}

/** Sum of layout shifts (without recent input) while scrolling the page from top to bottom in steps. */
async function scrollCls(page: import("@playwright/test").Page): Promise<number> {
    return page.evaluate(async () => {
        let cls = 0;
        new PerformanceObserver((list) => {
            for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
                if (!e.hadRecentInput) cls += e.value;
        }).observe({ type: "layout-shift", buffered: false });
        const step = innerHeight * 0.6;
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
            scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 120));
        }
        await new Promise((r) => setTimeout(r, 500));
        return cls;
    });
}

test.describe("the light table (W-01)", () => {
    test("the whole plate opens the case study; the live site stays its own link", async ({ page }) => {
        const first = projects[0];
        await page.goto("/work");
        const plate = page.locator(".plate").first();
        const external = plate.locator(".plate-external");
        await external.scrollIntoViewIfNeeded();
        // The live-site link is on top of the plate's link area, so a click there reaches it.
        const box = (await external.boundingBox())!;
        const onTop = await page.evaluate(
            ({ x, y }) => document.elementFromPoint(x, y)?.closest("a")?.getAttribute("href"),
            { x: box.x + box.width / 2, y: box.y + box.height / 2 },
        );
        expect(onTop).toBe(first.links.live);
        await expect(external).toHaveAttribute("target", "_blank");
        // The screenshot is not a link itself: the title link's overlay covers it.
        await clickThrough(page, plate.locator(".plate-media"));
        await expect(page).toHaveURL(new RegExp(`/work/${first.slug}$`));
        await expect(page.locator("#project-title")).toHaveText(first.title);
    });

    test("/work puts every project on the table, and the filter narrows it", async ({ page }) => {
        await page.goto("/work");
        await expect(page.locator(".plate h2")).toHaveText(projects.map((p) => p.title));
        await page.getByRole("button", { name: /Front end/ }).click();
        await expect(page.locator(".plate h2")).toHaveText(projects.filter((p) => p.category === "frontend").map((p) => p.title));
    });

    test("no layout shift while scrolling /work, and no sideways scroll", async ({ page }) => {
        for (const path of ["/work"]) {
            await page.goto(path);
            expect(await scrollCls(page), `CLS on ${path}`).toBeLessThan(0.01);
            expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `overflow on ${path}`).toBe(0);
        }
    });
});
