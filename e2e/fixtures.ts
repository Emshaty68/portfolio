import { readFileSync } from "node:fs";
import { test as base, expect, type Page } from "@playwright/test";

/** The production Content-Security-Policy, read from vercel.json so tests can't drift from it. */
export const CSP: string = (() => {
    const vercel = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
    for (const rule of vercel.headers) {
        const header = rule.headers.find((h: { key: string }) => h.key === "Content-Security-Policy");
        if (header) return header.value;
    }
    throw new Error("No Content-Security-Policy in vercel.json");
})();

/** Hosts a page may contact. EmailJS is the contact form; tests block it, so it is never really called. */
const ALLOWED_EXTERNAL = [/^https:\/\/api\.emailjs\.com\//];

interface Guard {
    /** Console errors, page errors and CSP violations seen so far. */
    issues: string[];
    /** Requests to any other origin (all are blocked). */
    external: string[];
}

/**
 * Every test runs under the production CSP, with other origins blocked, and
 * fails if the page logs an error, throws, violates the CSP or tries to reach
 * another origin.
 */
export const test = base.extend<{ guard: Guard }>({
    guard: [
        async ({ context, page, baseURL }, use) => {
            const guard: Guard = { issues: [], external: [] };
            await context.route("**/*", async (route) => {
                const request = route.request();
                if (!request.url().startsWith(baseURL!)) {
                    if (!ALLOWED_EXTERNAL.some((re) => re.test(request.url()))) guard.external.push(request.url());
                    return route.abort();
                }
                try {
                    const response = await route.fetch();
                    const headers = response.headers();
                    if (request.resourceType() === "document") headers["content-security-policy"] = CSP;
                    await route.fulfill({ response, headers });
                } catch {
                    // The test ended while this request was in flight.
                }
            });
            await context.addInitScript(() => {
                document.addEventListener("securitypolicyviolation", (e) => {
                    console.error(`CSP violation: ${e.violatedDirective} blocked ${e.blockedURI || "inline"}`);
                });
            });
            page.on("pageerror", (e) => guard.issues.push(`page error: ${e.message}`));
            page.on("console", (msg) => {
                if (msg.type() !== "error") return;
                if (ALLOWED_EXTERNAL.some((re) => re.test(msg.location().url))) return; // the blocked contact-form request
                guard.issues.push(`console error: ${msg.text()}`);
            });
            await use(guard);
            expect(guard.issues, "console errors, page errors or CSP violations").toEqual([]);
            expect(guard.external, "requests to other origins").toEqual([]);
        },
        { auto: true },
    ],
});

export { expect };

/** Store a theme before the page loads. */
export async function useStoredTheme(page: Page, theme: "dark" | "light") {
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
}
