import { createBrowserRouter, redirect } from "react-router";
import { Layout } from "./pages/Layout.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { ProjectsPage } from "./pages/ProjectsPage.tsx";
import { ProjectPage } from "./pages/ProjectPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";

export const router = createBrowserRouter([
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
            { path: "*", Component: NotFoundPage },
        ],
    },
]);
