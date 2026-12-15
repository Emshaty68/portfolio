import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { routes } from "./router.tsx";
import "./index.css";

const router = createBrowserRouter(routes);
const app = (
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>
);

/**
 * Each route's HTML is prerendered at build time (build/static-pages.ts), and
 * #root records which path it holds. Hydrate when that is the page being
 * shown; otherwise (a query string that changes the page, or a URL served by
 * the SPA fallback) render from scratch.
 */
const container = document.getElementById("root")!;
const normalise = (path: string) => (path.length > 1 ? path.replace(/\/$/, "") : path);
const prerendered = container.dataset.path;
if (prerendered && normalise(location.pathname) === prerendered && !location.search) {
    hydrateRoot(container, app);
} else {
    container.textContent = "";
    createRoot(container).render(app);
}
