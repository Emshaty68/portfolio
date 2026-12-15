import AxeBuilder from "@axe-core/playwright";
import { test, expect, useStoredTheme } from "./fixtures.ts";
import { projects } from "../src/content/projects.ts";

const routes = ["/", "/work", ...projects.map((p) => `/work/${p.slug}`), "/work/not-a-project", "/not-a-page"];

for (const theme of ["dark", "light"] as const) {
    test.describe(`${theme} theme`, () => {
        test.beforeEach(async ({ page }) => {
            await useStoredTheme(page, theme);
            // Content in its final state: axe checks what readers see, not a reveal mid-flight.
            await page.emulateMedia({ reducedMotion: "reduce" });
        });
        for (const route of routes) {
            test(`axe: ${route}`, async ({ page }) => {
                await page.goto(route);
                await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
                await expect(page.locator("main")).toBeVisible();
                const { violations } = await new AxeBuilder({ page })
                    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"])
                    .analyze();
                expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
            });
        }
    });
}

test("project page has its own title and an image lightbox", async ({ page }) => {
    await page.goto("/work/learn2ux");
    await expect(page).toHaveTitle(/^Learn2UX \|/);
    const enlarge = page.locator('button[aria-label^="Enlarge"]').first();
    await enlarge.click();
    await expect(page.locator("dialog")).toHaveJSProperty("open", true);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog")).toHaveJSProperty("open", false);
});

test("legacy /about redirects to the section", async ({ page }) => {
    await page.goto("/about");
    await expect(page).toHaveURL(/\/#about$/);
});

test("old project URLs redirect permanently to /work, keeping the query", async ({ page, request }) => {
    for (const [from, to] of [
        ["/projects", "/work"],
        ["/projects/masar", "/work/masar"],
        ["/projects?type=full-stack", "/work?type=full-stack"],
    ]) {
        const res = await request.get(from, { maxRedirects: 0 });
        expect(res.status(), from).toBe(308);
        expect(res.headers()["location"], from).toBe(to);
    }
    await page.goto("/projects/learn2ux");
    await expect(page).toHaveURL(/\/work\/learn2ux$/);
    await expect(page.locator("#project-title")).toBeVisible();
});

test("the router redirects old project URLs during client-side navigation", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
        history.pushState(null, "", "/projects/masar");
        dispatchEvent(new PopStateEvent("popstate"));
    });
    await expect(page).toHaveURL(/\/work\/masar$/);
    await expect(page.locator("#project-title")).toBeVisible();
});

test("skip link is first in the tab order", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveText("Skip to content");
});

test("contact form validates, then reports a failed send", async ({ page }) => {
    await page.goto("/#contact");
    const form = page.locator("#contact form");
    await form.getByRole("button", { name: "Send message" }).click();
    expect(await form.evaluate((f: HTMLFormElement) => f.checkValidity())).toBe(false);
    await form.getByLabel("Name").fill("Test");
    await form.getByLabel("Email").fill("test@example.com");
    await form.getByLabel("Message").fill("Hello there, testing the form.");
    await form.getByRole("button", { name: "Send message" }).click();
    // The fixture blocks EmailJS, so the send fails and the form must say so.
    await expect(page.getByText("Your message wasn't sent")).toBeVisible();
});

test("header navigation reaches sections from another page", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "desktop navigation");
    await page.goto("/work");
    await page.locator("header nav").getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/#contact$/);
    await expect(page.locator("#contact-title")).toBeInViewport();
});

test("mobile menu opens, navigates and closes; no sideways scroll", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "mobile navigation");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.locator("#mobile-nav");
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "Work" }).click();
    await expect(menu).toBeHidden();
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(page.viewportSize()!.width);
});
