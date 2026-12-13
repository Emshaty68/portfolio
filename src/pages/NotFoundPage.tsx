import { Action } from "../components/Action.tsx";
import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";
import { useLocation } from "react-router";

export function NotFoundPage() {
    const { pathname } = useLocation();
    useDocumentMeta({ title: "Page not found", path: pathname });
    return (
        <div className="container-page flex flex-col gap-6 py-24 md:py-36">
            <h1 className="t-h1">This page doesn't exist</h1>
            <p className="t-lead max-w-[34rem] text-ink-2">
                The link may be out of date. You can find all of my work on the projects page.
            </p>
            <div className="flex flex-wrap gap-3">
                <Action href="/projects">See all projects</Action>
                <Action href="/" variant="secondary">
                    Go to the home page
                </Action>
            </div>
        </div>
    );
}
