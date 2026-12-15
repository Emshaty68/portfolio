// QA build for the end-to-end tests (npm run test:e2e): the production build
// plus the /__qa test routes and the ?tier= override, with placeholder
// settings so every feature renders. Output: dist-qa/. Never deployed.
import { build } from "vite";

Object.assign(process.env, {
    VITE_QA_ROUTES: "1",
    VITE_SITE_URL: "https://example.test",
    // Placeholders so the contact form renders; the tests block the request.
    VITE_EMAIL_SERVICE_ID: "qa_service",
    VITE_EMAIL_TEMPLATE_ID: "qa_template",
    VITE_EMAIL_USER_ID: "qa_public_key",
    VITE_RECIPIENT_EMAIL: "qa@example.test",
});

await build({ mode: "qa", logLevel: "warn", build: { outDir: "dist-qa", emptyOutDir: true } });
