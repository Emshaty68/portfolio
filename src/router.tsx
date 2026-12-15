import { redirect, type RouteObject } from "react-router";
import { Layout } from "./pages/Layout.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { ProjectsPage } from "./pages/ProjectsPage.tsx";
import { ProjectPage } from "./pages/ProjectPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";

/** Shared by the browser router (main.tsx) and the build-time prerender (entry-server.tsx). */
export const routes: RouteObject[] = [
    {
        path: "/",
        Component: Layout,
        children: [
            { index: true, Component: HomePage },
            { path: "projects", Component: ProjectsPage },
            { path: "projects/:slug", Component: ProjectPage },
            // Pages from the previous version of the site now live on the home page.
            { path: "about", loader: () => redirect("/#about") },
            { path: "contact", loader: () => redirect("/#contact") },
            // Test pages for QA builds only; the condition is replaced at build time, so production has none of this.
            ...(import.meta.env.VITE_QA_ROUTES === "1"
                ? [{ path: "__qa/three", lazy: async () => ({ Component: (await import("./pages/QaThreePage.tsx")).default }) }]
                : []),
            { path: "*", Component: NotFoundPage },
        ],
    },
];
