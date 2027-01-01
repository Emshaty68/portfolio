import { test, expect, useStoredTheme } from "./fixtures.ts";

const pages = [
    { path: "/", heading: "#hero-title" },
    { path: "/work", heading: "main h1" },
    { path: "/work/masar", heading: "#project-title" },
];

test("the HTML response already holds each page's content", async ({ request }) => {
    const home = await (await request.get("/")).text();
    expect(home).toContain('id="hero-title"'); // the LCP element, before any JavaScript runs
    expect(home).toContain('data-path="/"');
    const masar = await (await request.get("/work/masar")).text();
    expect(masar).toMatch(/<h1 id="project-title"[^>]*>Masar/);
    const shell = await (await request.get("/not-a-page")).text();
    expect(shell).toContain('<div id="root"></div>'); // unknown URLs get the empty shell, not the home page
});

for (const { path, heading } of pages) {
    test(`hydrates ${path} in place, without re-creating it`, async ({ page }) => {
        await useStoredTheme(page, "light"); // differs from the server's default theme: must still hydrate cleanly
        // Keep the server-rendered heading node, then check React adopted it rather than replacing it.
        await page.addInitScript((selector) => {
            new MutationObserver((_, observer) => {
                const el = document.querySelector(selector);
                if (!el) return;
                (window as unknown as { __ssrNode: Element }).__ssrNode = el;
                observer.disconnect();
            }).observe(document, { childList: true, subtree: true });
        }, heading);
        await page.goto(path, { waitUntil: "networkidle" });
        // Something only the client renders: the deck made ready on the home page, the stored theme elsewhere.
        if (path === "/") await expect(page.locator(".deck[data-ready]")).toBeVisible();
        else await expect(page.getByRole("button", { name: "Lights" })).toHaveAttribute("aria-pressed", "true");
        const same = await page.evaluate(
            (selector) => document.querySelector(selector) === (window as unknown as { __ssrNode: Element }).__ssrNode,
            heading,
        );
        expect(same).toBe(true);
    });
}

test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    for (const { path, heading } of pages) {
        test(`${path} shows its full content`, async ({ page }) => {
            await page.goto(path);
            await expect(page.locator(heading)).toBeVisible();
            await expect(page.locator("main")).not.toBeEmpty();
            if (path !== "/") await expect(page.locator("footer")).toBeVisible(); // the contact screen takes its place
            await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
        });
    }
    test("the home page shows every section", async ({ page }) => {
        await page.goto("/");
        for (const id of ["work", "how", "about", "contact"]) await expect(page.locator(`#${id}`)).toBeVisible();
        await expect(page.locator("#resume")).toHaveCount(0);
    });
});

test("a filtered URL renders on the client without hydration errors", async ({ page }) => {
    await page.goto("/work?type=full-stack");
    await expect(page.getByRole("button", { name: /Full stack/ })).toHaveAttribute("aria-pressed", "true");
});
