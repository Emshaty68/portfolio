import { useSearchParams } from "react-router";
import type { ProjectCategory } from "../content/types.ts";
import { ProjectPlate } from "../components/ProjectPlate.tsx";
import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";
import { projectsPageMeta } from "../lib/meta.ts";
import { categoryLabels, getUsedCategories, projects } from "../lib/projects.ts";

export function ProjectsPage() {
    useDocumentMeta(projectsPageMeta);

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
            <h1 className="t-h1">Work</h1>
            <p className="t-lead mt-5 max-w-[40rem] text-ink-2">
                Everything I've shipped, with my role, the stack and the parts of the application I worked on. Select a
                project for its case study.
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
                                        ? "border-ink bg-ink text-bg"
                                        : "border-ink/20 text-ink-2 hover:border-ink hover:text-ink"
                                }`}
                            >
                                {f.label} <span className={pressed ? "text-bg/60" : "text-ink-3"}>{f.count}</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Every project on the light table here; the home page keeps plates for the featured ones. */}
            <div className="mt-14 flex flex-col gap-20 md:mt-20 md:gap-32" aria-live="polite">
                {list.map((p, i) => (
                    <ProjectPlate key={p.slug} project={p} index={projects.indexOf(p)} reverse={i % 2 === 1} headingLevel="h2" />
                ))}
            </div>
        </div>
    );
}
