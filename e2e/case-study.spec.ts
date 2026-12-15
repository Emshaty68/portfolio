import { test, expect } from "./fixtures.ts";
import { projects } from "../src/content/projects.ts";

// W-03: every case study renders its evidence, and nothing it doesn't have.

for (const project of projects) {
    test(`case study: ${project.slug}`, async ({ page }) => {
        await page.goto(`/work/${project.slug}`);
        await expect(page.locator("#project-title")).toHaveText(project.title);
        await expect(page.locator(".case-summary")).toHaveText(project.summary);

        // No empty sections: each heading in the text column has content after it.
        const sections = page.locator(".case-text section");
        const expected = [
            "Overview",
            ...(project.sections ?? []).map((s) => s.title),
            ...(project.contributions?.length ? ["What I did"] : []),
            ...(project.highlights?.length ? ["Highlights"] : []),
        ];
        await expect(sections.locator("h2")).toHaveText(expected);
        for (const section of await sections.all()) {
            expect((await section.evaluate((s) => s.lastElementChild!.textContent ?? "")).trim()).not.toBe("");
        }

        // The cover is the page's lead image; the gallery only appears with screenshots.
        await expect(page.locator(".case-media img")).toHaveAttribute("fetchpriority", "high");
        await expect(page.locator("#screens-title")).toHaveCount(project.gallery?.length ? 1 : 0);

        // The back link stays clickable above the display title.
        const back = page.getByRole("link", { name: "All work" }).first();
        const box = (await back.boundingBox())!;
        const hit = await page.evaluate(
            ({ x, y }) => document.elementFromPoint(x, y)?.closest("a")?.getAttribute("href"),
            { x: box.x + box.width / 2, y: box.y + box.height / 2 },
        );
        expect(hit).toBe("/work");

        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    });
}

test("the case-study title fits a 360 px screen for every project", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "sets its own viewport");
    await page.setViewportSize({ width: 360, height: 780 });
    for (const project of projects) {
        await page.goto(`/work/${project.slug}`);
        await page.evaluate(() => document.fonts.ready);
        const m = await page.evaluate(() => {
            const title = document.querySelector("#project-title")!;
            const range = document.createRange();
            range.selectNodeContents(title);
            return { right: range.getBoundingClientRect().right, overflow: document.documentElement.scrollWidth - innerWidth };
        });
        expect(m.overflow, project.slug).toBe(0);
        expect(m.right, project.slug).toBeLessThanOrEqual(360);
    }
});

test("the next-project link leads through every case study and back to the first", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "one pass is enough");
    await page.goto(`/work/${projects[0].slug}`);
    for (let i = 1; i <= projects.length; i++) {
        await page.getByRole("navigation", { name: "Next project" }).getByRole("link").click();
        await expect(page.locator("#project-title")).toHaveText(projects[i % projects.length].title);
    }
});
