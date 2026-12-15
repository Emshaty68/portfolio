import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
import { routes } from "./router.tsx";

/**
 * Render one route to HTML at build time (build/static-pages.ts). The client
 * then hydrates it (main.tsx). Theme-dependent and browser-only details
 * render in their defaults here (dark theme, no 3D, no motion) and update
 * after hydration.
 */
export async function render(path: string): Promise<string> {
    const handler = createStaticHandler(routes);
    const context = await handler.query(new Request(`http://prerender.invalid${path}`));
    if (context instanceof Response) throw new Error(`prerender: ${path} answered with a redirect`);
    const router = createStaticRouter(handler.dataRoutes, context);
    return renderToString(
        <StrictMode>
            <StaticRouterProvider router={router} context={context} hydrate={false} />
        </StrictMode>,
    );
}
