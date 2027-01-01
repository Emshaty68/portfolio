import type { Page } from "@playwright/test";
import { test, expect, useStoredTheme } from "./fixtures.ts";
import { projects } from "../src/content/projects.ts";

// Clicks inside a screen are forced: its content floats, so Playwright would wait for ever for it to stand still.
// The home page: five places one behind another, over a landscape. Scrolling goes into the screen; the page itself never scrolls.

const ids = ["home", "work", "how", "about", "contact"];
const isDots = (url: string) => /\/(engine-[^/]+\.js|face\.webp)$/.test(url);

/** The flight has ended at this screen, and its text is all there while every other screen's is gone. */
const onScreen = async (page: Page, id: string) => {
    await expect(page.locator(".deck[data-ready]")).toHaveAttribute("data-at", id, { timeout: 10_000 });
    const shown = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".screen")]
            .filter((s) => [...s.querySelectorAll<HTMLElement>("[data-depth]")].some((el) => el.style.opacity !== "0"))
            .map((s) => s.id),
    );
    expect(shown).toEqual([id]);
};

test("the page never scrolls, and every screen's content stays inside the window", async ({ page }, info) => {
    const sizes =
        info.project.name === "mobile"
            ? [page.viewportSize()!]
            : [[360, 640], [768, 1024], [844, 390], [1024, 768], [1280, 720], [1920, 1080], [2560, 1300]].map(([width, height]) => ({ width, height }));
    for (const size of sizes) {
        await page.setViewportSize(size);
        await page.goto("/?tier=0");
        await page.evaluate(() => document.fonts.ready);
        const problems = await page.evaluate(() => {
            const out: string[] = [];
            const root = document.documentElement;
            if (root.scrollHeight > innerHeight || root.scrollWidth > innerWidth) out.push("the page scrolls");
            for (const screen of document.querySelectorAll(".screen")) {
                const box = screen.getBoundingClientRect();
                for (const el of screen.querySelectorAll("h1, h2, .hero-role, .hero-statement, .hero-hint, .scroller, .screen-body > p")) {
                    const range = document.createRange();
                    range.selectNodeContents(el);
                    for (const r of [el.getBoundingClientRect(), ...(el.matches(".scroller") ? [] : [range.getBoundingClientRect()])])
                        if (r.left < box.left || r.right > box.right + 1 || r.top < 0 || r.bottom > innerHeight)
                            out.push(`${screen.id}: ${el.tagName}.${el.className} runs out of the window`);
                }
                const panel = screen.querySelector(".scroller");
                if (panel && panel.clientHeight < 100) out.push(`${screen.id}: the box is only ${panel.clientHeight}px high`);
            }
            return out;
        });
        expect(problems, `${size.width}×${size.height}`).toEqual([]);
    }
});

test.describe("moving between screens", () => {
    test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "mouse and keyboard"));

    test("the arrow keys move one screen and stop at the ends, and there is no menu or button on screen", async ({ page }) => {
        await page.goto("/");
        await onScreen(page, "home");
        await expect(page.locator("header")).toHaveCount(0);
        await expect(page.locator("main").getByRole("button", { name: /screen/i })).toHaveCount(0);
        expect((await page.locator(".space-nav a").first().boundingBox())!.width).toBeLessThan(2);
        await page.keyboard.press("ArrowLeft");
        await onScreen(page, "home");
        for (const id of ids.slice(1)) {
            await page.keyboard.press("ArrowRight");
            await onScreen(page, id);
        }
        await page.keyboard.press("ArrowRight");
        await onScreen(page, "contact");
        await page.keyboard.press("ArrowLeft");
        await onScreen(page, "about");
    });

    test("one turn of the wheel moves one screen; over a long box it scrolls the box first", async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 720 });
        await page.goto("/");
        await onScreen(page, "home");
        await page.mouse.move(640, 300);
        for (let i = 0; i < 8; i++) await page.mouse.wheel(0, 100);
        await onScreen(page, "work");
        await page.waitForTimeout(1400);
        await page.mouse.wheel(0, 100);
        await onScreen(page, "how");
        await page.waitForTimeout(1400);

        // A shorter window, where the panel has more than it can show.
        await page.setViewportSize({ width: 1280, height: 480 });
        const box = page.locator("#how .scroller-box");
        await expect(page.locator("#how .scroller-more")).toBeVisible();
        await box.hover({ force: true });
        await page.mouse.wheel(0, 2000);
        await expect(page.locator("#how .scroller-more")).toHaveCount(0);
        await onScreen(page, "how");
        await page.waitForTimeout(1400);
        await page.mouse.wheel(0, 100);
        await onScreen(page, "about");
    });

    test("arrow keys inside the form stay in the form", async ({ page }) => {
        await page.goto("/#contact");
        await onScreen(page, "contact");
        await page.locator("#contact").getByLabel("Name").fill("Test");
        await page.keyboard.press("ArrowLeft");
        await page.waitForTimeout(400);
        await onScreen(page, "contact");
    });

    test("the text leaves and arrives with the camera, without the two ever showing together", async ({ page }) => {
        await page.goto("/?tier=0");
        await onScreen(page, "home");
        const flight = await page.evaluate(async () => {
            const name = document.querySelector<HTMLElement>(".hero-name")!;
            const title = document.querySelector<HTMLElement>("#work-title")!;
            const deck = document.querySelector<HTMLElement>(".deck")!;
            const start = performance.now();
            let both = false;
            let gone = 0;
            let came = 0;
            dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", cancelable: true }));
            while (deck.dataset.at !== "work" && performance.now() - start < 6000) {
                await new Promise(requestAnimationFrame);
                const now = performance.now() - start;
                const a = Number(name.style.opacity);
                const b = Number(title.style.opacity);
                if (a > 0 && b > 0) both = true;
                if (!a && !gone) gone = now;
                if (b && !came) came = now;
            }
            return { both, gone, came, ends: performance.now() - start };
        });
        expect(flight.both).toBe(false);
        expect(flight.gone).toBeGreaterThan(300);
        expect(flight.came).toBeGreaterThanOrEqual(flight.gone - 50);
        expect(flight.ends).toBeGreaterThan(1900);
        expect(flight.ends).toBeLessThan(3000);
    });

    test("the links for keyboards show when focused and go to their screen", async ({ page }) => {
        await page.goto("/");
        await onScreen(page, "home");
        const nav = page.getByRole("navigation", { name: "Main" });
        for (const [id, label] of [
            ["contact", "Contact"],
            ["work", "Work"],
            ["how", "How I build"],
            ["about", "About"],
            ["home", "Home"],
        ]) {
            const link = nav.getByRole("link", { name: label });
            await link.focus();
            await page.keyboard.press("Enter");
            await onScreen(page, id);
            await expect(page.locator(id === "home" ? "#hero-title" : `#${id}-title`)).toBeFocused();
        }
        await page.goto("/");
        await page.keyboard.press("Tab");
        await expect(nav.getByRole("link", { name: "Home" })).toBeFocused();
        expect((await nav.getByRole("link", { name: "Home" }).boundingBox())!.width).toBeGreaterThan(40);
    });

    test("tabbing to something on another screen brings that screen in", async ({ page }) => {
        await page.goto("/");
        await onScreen(page, "home");
        await page.locator("#work a").first().focus();
        await onScreen(page, "work");
        await onScreen(page, "work");
    });

    test("Back from a project returns to the screen it was opened from", async ({ page }) => {
        await page.goto("/");
        await onScreen(page, "home");
        await page.keyboard.press("ArrowRight");
        await onScreen(page, "work");
        await page.getByRole("tab", { name: projects[1].title }).click({ force: true });
        await page.getByRole("link", { name: `Read about ${projects[1].title}` }).click({ force: true });
        await expect(page).toHaveURL(new RegExp(`/work/${projects[1].slug}$`));
        await expect(page.locator("#project-title")).toBeVisible();
        await page.goBack();
        await onScreen(page, "work");
        await onScreen(page, "work");
    });
});

test("Work lists every project", async ({ page }) => {
    await page.goto("/#work");
    await expect(page.locator("#work h3")).toHaveText(projects.map((p) => p.title));
});

test("choosing a project shows it, by mouse and by keyboard", async ({ page }) => {
    await page.goto("/#work");
    await onScreen(page, "work");
    await expect(page.getByRole("tabpanel")).toHaveCount(1);
    await expect(page.getByRole("tabpanel")).toContainText(projects[0].summary);
    await page.getByRole("tab", { name: projects[2].title }).click({ force: true });
    await expect(page.getByRole("tabpanel")).toContainText(projects[2].summary);
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("tab", { name: projects[3].title })).toBeFocused();
    await expect(page.getByRole("tabpanel")).toContainText(projects[3].summary);
    await onScreen(page, "work");
});

test("How I build has its six layers", async ({ page }) => {
    await page.goto("/#how");
    await expect(page.locator("#how h3")).toHaveText([
        "Interface",
        "State and data fetching",
        "APIs and server logic",
        "Data",
        "Login and permissions",
        "Build and deployment",
    ]);
});

test("the email is one Tab from the Contact heading, and copying it is announced", async ({ page, context }, info) => {
    test.skip(info.project.name !== "desktop", "clipboard permission");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/#contact");
    await expect(page.locator("#contact-title")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveAttribute("href", "mailto:mohamed.emshaty68@gmail.com");
    await page.getByRole("button", { name: "Copy address" }).click({ force: true });
    await expect(page.locator("#contact").getByRole("status").filter({ hasText: "Email address copied" })).toHaveCount(1);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("mohamed.emshaty68@gmail.com");
});

test("the home page is dark in the light theme too, and gives the theme back", async ({ page }) => {
    await useStoredTheme(page, "light");
    await page.goto("/");
    const background = () => page.evaluate(() => getComputedStyle(document.querySelector(".home")!).backgroundColor);
    const bar = page.locator('meta[name="theme-color"]');
    await expect(bar).toHaveAttribute("content", "#14161A");
    expect(await background()).toBe("rgb(20, 22, 26)");
    await expect(page.getByRole("button", { name: "Lights" })).toHaveCount(0);
    await page.goto("/#work");
    await onScreen(page, "work");
    await page.getByRole("link", { name: /^All work \(/ }).click({ force: true });
    await expect(page.getByRole("button", { name: "Lights" })).toHaveAttribute("aria-pressed", "true");
    await expect(bar).toHaveAttribute("content", "#F1F0EB");
});

test.describe("the landscape", () => {
    const poster = (page: Page) => page.locator(".dot-poster");

    test("tier 0: the still picture stays, and the live version is never requested", async ({ page }) => {
        const requested: string[] = [];
        page.on("request", (r) => isDots(r.url()) && requested.push(r.url()));
        await page.goto("/?tier=0", { waitUntil: "networkidle" });
        await page.waitForTimeout(1800);
        expect(requested).toEqual([]);
        await expect(page.locator("canvas")).toHaveCount(0);
        await expect(poster(page)).toBeVisible();
    });

    test.describe("live", () => {
        test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "software rendering is slow: once is enough"));

        test("loads after the page, replaces the still, and a lost context brings it back", async ({ page }) => {
            let loaded = false;
            const early: string[] = [];
            page.on("load", () => (loaded = true));
            page.on("request", (r) => isDots(r.url()) && !loaded && early.push(r.url()));
            await page.goto("/?tier=3");
            await expect(page.locator("html")).toHaveAttribute("data-dots-live", "", { timeout: 20_000 });
            expect(early).toEqual([]);
            await expect(poster(page)).toBeHidden();
            await page.keyboard.press("ArrowRight");
            await onScreen(page, "work");
            await page.keyboard.press("ArrowLeft");
            await page.locator("canvas").evaluate((c: HTMLCanvasElement) => {
                (c.getContext("webgl2") as WebGL2RenderingContext).getExtension("WEBGL_lose_context")!.loseContext();
            });
            await expect(page.locator("canvas")).toHaveCount(0);
            await expect(poster(page)).toBeVisible();
        });

        test("leaving the home page removes it", async ({ page }) => {
            await page.goto("/?tier=3#work");
            await expect(page.locator("html")).toHaveAttribute("data-dots-live", "", { timeout: 20_000 });
            await page.getByRole("link", { name: /^All work \(/ }).click({ force: true });
            await expect(page).toHaveURL(/\/work$/);
            await expect(page.locator("canvas")).toHaveCount(0);
            await expect(page.locator("html")).not.toHaveAttribute("data-dots-live");
        });

        test("under reduced motion it draws once and stops", async ({ page }) => {
            await page.addInitScript(() => {
                const draw = WebGL2RenderingContext.prototype.drawArrays;
                const w = window as unknown as { __draws: number };
                w.__draws = 0;
                WebGL2RenderingContext.prototype.drawArrays = function (...args) {
                    w.__draws++;
                    return draw.apply(this, args);
                };
            });
            await page.emulateMedia({ reducedMotion: "reduce" });
            await page.goto("/?tier=1");
            await expect(page.locator("html")).toHaveAttribute("data-dots-live", "", { timeout: 20_000 });
            await page.waitForTimeout(1000);
            const draws = () => page.evaluate(() => (window as unknown as { __draws: number }).__draws);
            const before = await draws();
            expect(before).toBeGreaterThan(0);
            await page.waitForTimeout(500);
            expect(await draws()).toBe(before);
        });
    });
});

test("on a phone the largest paint lands within the 2.5 s budget", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "phone layout");
    await page.addInitScript(() => {
        new PerformanceObserver((list) => {
            (window as unknown as { __lcp: number }).__lcp = list.getEntries().at(-1)!.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => (window as unknown as { __lcp: number }).__lcp)).toBeLessThan(2500);
});

test("a swipe moves one screen; over a long box it scrolls the box first", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "touch");
    await page.goto("/?tier=0");
    await onScreen(page, "home");
    const touch = await page.context().newCDPSession(page);
    const { width, height } = page.viewportSize()!;
    const swipe = async (dx: number, dy: number, y = height * 0.75) => {
        const x = width / 2;
        await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
        for (let i = 1; i <= 8; i++) {
            await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }] });
            await page.waitForTimeout(16);
        }
        await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await swipe(0, -200);
    await onScreen(page, "work");
    await swipe(-150, 0);
    await onScreen(page, "how");
    await swipe(0, -200);
    await expect.poll(() => page.locator("#how .scroller-box").evaluate((el) => el.scrollTop)).toBeGreaterThan(50);
    await onScreen(page, "how");
    await swipe(150, 0);
    await onScreen(page, "work");
});
