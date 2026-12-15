import { SectionHeading } from "../components/SectionHeading.tsx";
import { ProjectPlate } from "../components/ProjectPlate.tsx";
import { ProjectIndexRow } from "../components/ProjectIndexRow.tsx";
import { Action } from "../components/Action.tsx";
import { useReveal } from "../motion/useReveal.ts";
import { getFeaturedProjects, getOtherProjects, projects } from "../lib/projects.ts";

/** How many non-featured projects to list on the home page before linking to /work. */
const MORE_LIMIT = 4;

export function SelectedWork() {
    const featured = getFeaturedProjects();
    const others = getOtherProjects();
    const shown = others.slice(0, MORE_LIMIT);
    const moreRef = useReveal<HTMLUListElement>();

    return (
        <section id="work" aria-labelledby="work-title" className="section-pad container-page">
            <SectionHeading id="work-title" title="Selected" accent="work" index="02 / 05">
                <p>
                    Products built for clients and startups and running in production. Each one lists my role, the
                    parts of the application I worked on and the stack.
                </p>
            </SectionHeading>

            <div className="mt-14 flex flex-col gap-20 md:mt-20 md:gap-32">
                {featured.map((p, i) => (
                    <ProjectPlate key={p.slug} project={p} index={i} reverse={i % 2 === 1} />
                ))}
            </div>

            {shown.length > 0 && (
                <div className="mt-20 md:mt-28">
                    <h3 className="t-label mb-4">More projects</h3>
                    <ul ref={moreRef} className="border-b border-rule">
                        {shown.map((p, i) => (
                            <ProjectIndexRow key={p.slug} project={p} index={featured.length + i} />
                        ))}
                    </ul>
                </div>
            )}

            {projects.length > featured.length + shown.length || shown.length > 0 ? (
                <div className="mt-10">
                    <Action href="/work" variant="secondary">
                        All work ({projects.length})
                    </Action>
                </div>
            ) : null}
        </section>
    );
}
