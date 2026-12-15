import { test, expect } from "./fixtures.ts";

// Phase 3 acceptance: hero, How I build, About, Contact and the header.

test.describe("desktop and wider", () => {
    test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "sets its own viewports"));

    test("the hero wordmark fits from 360 to 2560 px wide, with no sideways scroll", async ({ page }) => {
        for (const width of [360, 768, 1280, 1920, 2560]) {
            await page.setViewportSize({ width, height: 900 });
            await page.goto("/");
            await page.evaluate(() => document.fonts.ready);
            const m = await page.evaluate(() => {
                const word = document.querySelector(".hero-wordmark")!;
                const range = document.createRange();
                range.selectNodeContents(word);
                const text = range.getBoundingClientRect();
                const box = document.querySelector(".hero-title")!.getBoundingClientRect();
                return { overflow: document.documentElement.scrollWidth - innerWidth, right: text.right, edge: box.right };
            });
            expect(m.overflow, `${width}px`).toBe(0);
            expect(m.right, `${width}px: wordmark runs past its column`).toBeLessThanOrEqual(m.edge + 1);
        }
    });

    test("the email is one Tab from the Contact heading, and copying it is announced", async ({ page, context }) => {
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.goto("/#contact");
        await expect(page.locator("#contact-title")).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(page.locator(":focus")).toHaveAttribute("href", "mailto:mohamed.emshaty68@gmail.com");
        await page.getByRole("button", { name: "Copy address" }).click();
        await expect(page.locator("#contact").getByRole("status").filter({ hasText: "Email address copied" })).toHaveCount(1);
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("mohamed.emshaty68@gmail.com");
    });

    test("the header marks the section being read", async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto("/");
        const nav = page.locator("header nav[aria-label='Main']").first();
        for (const [id, label] of [
            ["how", "How I build"],
            ["about", "About"],
            ["contact", "Contact"],
        ]) {
            await page.evaluate((id) => document.getElementById(id)!.scrollIntoView(), id);
            await expect(nav.getByRole("link", { name: label })).toHaveAttribute("aria-current", "location");
            await expect(nav.locator("[aria-current]")).toHaveCount(1);
        }
        await page.goto("/work/masar");
        await expect(nav.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "true");
    });

    test("the portrait's light and drift are off under reduced motion", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto("/#about");
        const img = page.locator(".portrait img");
        await expect(img).toBeVisible();
        expect(await img.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
        await page.locator(".portrait").hover({ position: { x: 20, y: 20 } });
        expect(await page.locator(".portrait").evaluate((el) => el.style.getPropertyValue("--light-x"))).toBe("");
    });

    test("How I build is complete without WebGL: six layers, each with its projects", async ({ page }) => {
        await page.goto("/");
        const rows = page.locator("#how ol > li");
        await expect(rows).toHaveCount(6);
        await expect(rows.locator("h3")).toHaveText([
            "Interface",
            "State and data fetching",
            "APIs and server logic",
            "Data",
            "Login and permissions",
            "Build and deployment",
        ]);
        await expect(page.locator("#how .three-slot canvas")).toHaveCount(0);
        await expect(page.locator("#how .three-slot-poster:visible")).toHaveCount(1);
    });

    test("How I build marks the layer being read, and only while it is read", async ({ page }) => {
        await page.goto("/");
        const rows = page.locator("#how ol > li");
        for (const i of [0, 3, 5, 2]) {
            // Put the row's top just inside the reading band (40-45% down the viewport).
            await rows.nth(i).evaluate((row) => scrollBy(0, row.getBoundingClientRect().top - innerHeight * 0.41));
            await expect(rows.nth(i)).toHaveAttribute("data-active", "true");
            await expect(page.locator("#how li[data-active]")).toHaveCount(1);
        }
        await page.evaluate(() => scrollTo(0, 0));
        await expect(page.locator("#how li[data-active]")).toHaveCount(0);
    });
});

test("on a phone the hero's largest paint (wordmark or Stack poster) lands within the 2.5 s budget", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "phone layout");
    await page.addInitScript(() => {
        new PerformanceObserver((list) => {
            const entry = list.getEntries().at(-1) as PerformanceEntry & { element?: Element };
            (window as unknown as { __lcp: { el: string; t: number } }).__lcp = {
                el: entry.element?.className ?? "",
                t: entry.startTime,
            };
        }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator(".hero-stack .three-slot-poster:visible")).toBeVisible();
    await page.waitForTimeout(500);
    const lcp = await page.evaluate(() => (window as unknown as { __lcp: { el: string; t: number } }).__lcp);
    // The Stack is large on phones (it was a small, off-centre thumbnail), so its poster may be
    // the largest paint; what matters is that it arrives with the first screen.
    expect(lcp.el).toMatch(/hero-wordmark|three-slot-poster/);
    expect(lcp.t).toBeLessThan(2500);
});

test("Escape closes the mobile menu and returns focus to its button", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "mobile navigation");
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await toggle.click();
    await expect(page.locator("#mobile-nav")).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-nav")).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});
