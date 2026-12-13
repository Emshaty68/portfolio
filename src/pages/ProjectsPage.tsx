import { useSearchParams } from "react-router";
import type { ProjectCategory } from "../content/types.ts";
import { ProjectRow } from "../components/ProjectRow.tsx";
import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";
import { categoryLabels, getUsedCategories, projects } from "../lib/projects.ts";

export function ProjectsPage() {
    useDocumentMeta({
        title: "Projects",
        description: "Web applications and sites built by Mohamed Khaled, with role, stack and links for each.",
        path: "/projects",
    });

    const [params, setParams] = useSearchParams();
    const categories = getUsedCategories();
    const raw = params.get("type");
    const active = categories.includes(raw as ProjectCategory) ? (raw as ProjectCategory) : null;
    const list = active ? projects.filter((p) => p.category === active) : projects;

    const filters: { value: ProjectCategory | null; label: string; count: number }[] = [
        { value: null, label: "All", count: projects.length },
        ...categories.map((c) => ({
            value: c,
            label: categoryLabels[c],
            count: projects.filter((p) => p.category === c).length,
        })),
    ];

    return (
        <div className="container-page pb-8 pt-14 md:pt-24">
            <h1 className="t-h1">Projects</h1>
            <p className="t-lead mt-5 max-w-[40rem] text-ink-2">
                Everything I've shipped, with my role and the stack for each. Select a project for screenshots and
                details.
            </p>

            {categories.length > 1 && (
                <div role="group" aria-label="Filter by type" className="mt-10 flex flex-wrap gap-2">
                    {filters.map((f) => {
                        const pressed = active === f.value;
                        return (
                            <button
                                key={f.label}
                                type="button"
                                aria-pressed={pressed}
                                onClick={() => setParams(f.value ? { type: f.value } : {}, { replace: true })}
                                className={`h-10 rounded-full border px-4 t-small font-[550] transition-colors ${
                                    pressed
                                        ? "border-ink bg-ink text-paper"
                                        : "border-ink/20 text-ink-2 hover:border-ink hover:text-ink"
                                }`}
                            >
                                {f.label} <span className={pressed ? "text-paper/60" : "text-ink-3"}>{f.count}</span>
                            </button>
                        );
                    })}
                </div>
            )}

            <ul className="mt-10 border-b border-rule" aria-live="polite">
                {list.map((p) => (
                    <ProjectRow key={p.slug} project={p} headingLevel="h2" />
                ))}
            </ul>
        </div>
    );
}
