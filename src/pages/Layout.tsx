import { Outlet, useLocation } from "react-router";
import { SiteHeader } from "../components/SiteHeader.tsx";
import { SiteFooter } from "../components/SiteFooter.tsx";
import { ScrollManager } from "../components/ScrollManager.tsx";

export function Layout() {
    // The home page is one fixed, always dark page: light dots need a dark ground (on a light one the
    // portrait would read as a negative). It has no header or footer: the page is the place (src/dots/Deck.tsx).
    const home = useLocation().pathname === "/";
    return (
        <div data-theme={home ? "dark" : undefined} className={home ? "home bg-bg text-ink" : "flex min-h-screen flex-col"}>
            <ScrollManager />
            {!home && <SiteHeader />}
            {/* isolate: the home page's fixed dot canvas (z-index -1) sits behind the content, above the page colour */}
            <main id="main" className="isolate flex-1">
                <Outlet />
            </main>
            {!home && <SiteFooter />}
        </div>
    );
}
