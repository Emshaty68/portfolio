import { test, expect } from "./fixtures.ts";

// The fixture fails any test with a CSP violation; this one walks every route,
// toggles the theme on each and brings the 3D island up, so every feature runs
// under the production policy at least once (plan task F-07).
const routes = ["/?tier=3", "/work", "/work/masar", "/work/learn2ux", "/work/donatella", "/__qa/three?tier=3"];

test("every route runs under the production CSP with the theme toggled", async ({ page }) => {
    for (const route of routes) {
        await page.goto(route, { waitUntil: "networkidle" });
        // The home page is always dark and has no switch.
        if (!route.startsWith("/?")) {
            await page.getByRole("button", { name: "Lights" }).click();
            await expect(page.locator("html")).toHaveAttribute("data-theme", /light|dark/);
        }
        if (route.startsWith("/?")) await expect(page.locator("html")).toHaveAttribute("data-dots-live", "", { timeout: 20_000 });
        if (route.includes("__qa")) await expect(page.locator(".three-slot")).toHaveAttribute("data-live", "true", { timeout: 20_000 });
        await page.mouse.wheel(0, 3000);
        await page.waitForTimeout(600);
    }
});
