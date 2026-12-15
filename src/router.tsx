import { redirect, type LoaderFunctionArgs, type RouteObject } from "react-router";
import { Layout } from "./pages/Layout.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { ProjectsPage } from "./pages/ProjectsPage.tsx";
import { ProjectPage } from "./pages/ProjectPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";
import { legacyDestination, legacyRedirects } from "./lib/redirects.ts";

/** Shared by the browser router (main.tsx) and the build-time prerender (entry-server.tsx). */
export const routes: RouteObject[] = [
    {
        path: "/",
        Component: Layout,
        children: [
            { index: true, Component: HomePage },
            { path: "work", Component: ProjectsPage },
            { path: "work/:slug", Component: ProjectPage },
            // Moved URLs, for links followed inside the app. The host answers them with a 308 first.
            ...legacyRedirects.map(({ source }) => ({
                path: source.slice(1),
                loader: ({ request }: LoaderFunctionArgs) => {
                    const url = new URL(request.url);
                    return redirect(`${legacyDestination(url.pathname)}${url.search}`, 308);
                },
            })),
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
