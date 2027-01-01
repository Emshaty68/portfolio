import { test, expect } from "./fixtures.ts";

const QA = "/__qa/three";
const isStage = (url: string) => /\/assets\/(Stage|StackScene)-[^/]+\.js$/.test(url);

test("without usable WebGL the 3D chunk is never requested", async ({ page }) => {
    // Headless Chromium renders WebGL in software (tier 0), and the no-webgl project has none at all.
    const requested: string[] = [];
    page.on("request", (r) => isStage(r.url()) && requested.push(r.url()));
    await page.goto(QA, { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);
    await expect(page.getByTestId("tier")).toHaveText("Tier 0");
    expect(requested).toEqual([]);
    await expect(page.locator(".three-slot-poster:visible")).toBeVisible();
    await expect(page.locator(".three-slot canvas")).toHaveCount(0);
});

test("only the current theme's poster is fetched", async ({ page }) => {
    const posters: string[] = [];
    page.on("request", (r) => r.url().includes("/posters/") && posters.push(new URL(r.url()).pathname));
    await page.goto(QA, { waitUntil: "networkidle" });
    expect(posters).toEqual(["/posters/stack-dark.webp"]);
    await page.getByRole("button", { name: "Lights" }).click();
    await expect(page.locator(".three-slot-poster:visible")).toHaveAttribute("src", "/posters/stack-light.webp");
    await expect.poll(() => posters).toEqual(["/posters/stack-dark.webp", "/posters/stack-light.webp"]);
});

test.describe("with 3D", () => {
    test.beforeEach(({}, info) => test.skip(info.project.name === "no-webgl", "needs WebGL"));

    test("loads after load and idle, shows the poster until its first frame, under the CSP", async ({ page }) => {
        let loaded = false;
        const early: string[] = [];
        page.on("load", () => (loaded = true));
        page.on("request", (r) => isStage(r.url()) && !loaded && early.push(r.url()));
        await page.goto(`${QA}?tier=3`);
        expect(early).toEqual([]);
        const slot = page.locator(".three-slot");
        await expect(slot.locator(".three-slot-poster:visible")).toBeVisible();
        await expect(slot).toHaveAttribute("data-live", "true", { timeout: 20_000 });
        await expect(slot.locator("canvas")).toHaveCount(1);
        // Theme change while the scene is live: no errors (checked by the fixture).
        await page.getByRole("button", { name: "Lights" }).click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
        await expect(slot.locator(".three-slot-poster:visible")).toHaveAttribute("src", "/posters/stack-light.webp");
        await page.waitForTimeout(800);
    });

    test("still tier (reduced motion) renders on demand", async ({ page }) => {
        await page.goto(`${QA}?tier=1`);
        await expect(page.locator(".three-slot")).toHaveAttribute("data-live", "true", { timeout: 20_000 });
    });

    test("a lost WebGL context falls back to the poster", async ({ page }) => {
        await page.goto(`${QA}?tier=3`);
        const slot = page.locator(".three-slot");
        await expect(slot).toHaveAttribute("data-live", "true", { timeout: 20_000 });
        await slot.locator("canvas").evaluate((c: HTMLCanvasElement) => {
            (c.getContext("webgl2") as WebGL2RenderingContext).getExtension("WEBGL_lose_context")!.loseContext();
        });
        await expect(slot).not.toHaveAttribute("data-live");
        await expect(slot.locator("canvas")).toHaveCount(0);
        await expect(slot.locator(".three-slot-poster:visible")).toBeVisible();
    });

    test("leaving the page unmounts the canvas", async ({ page }) => {
        await page.goto(`${QA}?tier=3`);
        await expect(page.locator(".three-slot")).toHaveAttribute("data-live", "true", { timeout: 20_000 });
        await page.locator("header").getByRole("link", { name: /home/ }).click();
        await expect(page).toHaveURL(/\/$/);
        await expect(page.locator(".three-slot canvas")).toHaveCount(0);
    });
});
