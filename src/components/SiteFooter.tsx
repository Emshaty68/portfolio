import { Link } from "react-router";
import { site } from "../content/site.ts";

export function SiteFooter() {
    return (
        <footer className="mt-24 border-t border-rule">
            <div className="container-page flex flex-col gap-6 py-10 t-small text-ink-3 md:flex-row md:items-center md:justify-between">
                <p>
                    © {new Date().getFullYear()} {site.brand}. Built with React, TypeScript and Vite.
                </p>
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                    <li>
                        <Link to="/projects" className="hover:text-ink">
                            All projects
                        </Link>
                    </li>
                    {site.social.map((s) => (
                        <li key={s.label}>
                            <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                                {s.label}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </footer>
    );
}
