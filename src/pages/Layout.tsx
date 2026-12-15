import { Outlet } from "react-router";
import { SiteHeader } from "../components/SiteHeader.tsx";
import { SiteFooter } from "../components/SiteFooter.tsx";
import { ScrollManager } from "../components/ScrollManager.tsx";

export function Layout() {
    return (
        <div className="flex min-h-screen flex-col">
            <ScrollManager />
            <SiteHeader />
            {/* isolate: the home page's fixed Stack canvas (z-index -1) sits behind the content, above the page colour */}
            <main id="main" className="isolate flex-1">
                <Outlet />
            </main>
            <SiteFooter />
        </div>
    );
}
