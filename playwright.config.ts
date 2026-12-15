import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests against the QA build (scripts/build-qa.mjs), served the way
 * production is: every page gets the production CSP from vercel.json (see
 * e2e/fixtures.ts). Run: npm run test:e2e
 */
const PORT = 4174;

export default defineConfig({
    testDir: "e2e",
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [["github"], ["list"]] : "list",
    use: {
        baseURL: `http://localhost:${PORT}`,
        trace: "off",
    },
    webServer: {
        command: `node scripts/build-qa.mjs && npx vite preview --outDir dist-qa --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        timeout: 240_000,
    },
    projects: [
        { name: "desktop", use: { ...devices["Desktop Chrome"] } },
        { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /(smoke|home|work|case-study)\.spec/ },
        {
            // A browser with WebGL switched off: the 3D chunk must never be requested.
            name: "no-webgl",
            use: { ...devices["Desktop Chrome"], launchOptions: { args: ["--disable-3d-apis"] } },
            testMatch: /three\.spec/,
        },
    ],
});
