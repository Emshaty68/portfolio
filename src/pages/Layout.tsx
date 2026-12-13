import { Outlet } from "react-router";
import { SiteHeader } from "../components/SiteHeader.tsx";
import { SiteFooter } from "../components/SiteFooter.tsx";
import { ScrollManager } from "../components/ScrollManager.tsx";

export function Layout() {
    return (
        <div className="flex min-h-screen flex-col">
            <ScrollManager />
            <SiteHeader />
            <main id="main" className="flex-1">
                <Outlet />
            </main>
            <SiteFooter />
        </div>
    );
}
