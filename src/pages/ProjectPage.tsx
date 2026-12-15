import { Link, useParams } from "react-router";
import { getNextProject, getProject, categoryLabels, statusLabels } from "../lib/projects.ts";
import { projects } from "../content/projects.ts";
import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";
import { projectMeta } from "../lib/meta.ts";
import { ProjectMeta } from "../components/ProjectMeta.tsx";
import { ProjectLinks } from "../components/ProjectLinks.tsx";
import { Gallery } from "../components/Gallery.tsx";
import { LayerStrip } from "../components/LayerStrip.tsx";
import { NotFoundPage } from "./NotFoundPage.tsx";
import { morph, useWorkTransition } from "../motion/viewTransition.ts";

/**
 * A case study, set like an editorial spread: the project's name in the serif
 * at display size, the cover across the measure, then the facts beside the
 * text. Only the sections the project has evidence for are rendered.
 */
export function ProjectPage() {
    const { slug = "" } = useParams();
    const project = getProject(slug);
    useDocumentMeta(projectMeta(slug));
    const transition = useWorkTransition();

    if (!project) return <NotFoundPage />;

    const next = getNextProject(project.slug);
    const number = String(projects.indexOf(project) + 1).padStart(2, "0");
    const meta = [categoryLabels[project.category], statusLabels[project.status], project.year].filter(Boolean);

    return (
        <article aria-labelledby="project-title">
            <header className="container-page pt-10 md:pt-14">
                <Link to="/work" className="case-back t-meta text-ink-2 hover:text-ink" viewTransition={transition}>
                    <span aria-hidden>← </span>All work
                </Link>
                <p className="t-meta mt-10 flex items-center gap-3 text-ink-3 md:mt-14">
                    <span className="text-ink">{number}</span>
                    <span aria-hidden className="h-px w-8 bg-rule" />
                    {meta.join(" · ")}
                </p>
                <h1 id="project-title" className="case-title t-serif vt-morph" style={morph.title(project.slug)}>
                    {project.title}
                </h1>
                <p className="case-summary t-lead">{project.summary}</p>
            </header>

            <div className="container-page mt-12 md:mt-16">
                <figure className="case-media frame vt-morph" style={morph.cover(project.slug)}>
                    <img
                        src={project.cover.src}
                        alt={project.cover.alt}
                        width={project.cover.width}
                        height={project.cover.height}
                        decoding="async"
                        fetchPriority="high"
                    />
                </figure>
            </div>

            <div className="case-body container-page mt-14 md:mt-24">
                <aside aria-label="Project facts" className="case-facts">
                    <ProjectMeta project={project} variant="full" />
                    <div className="flex flex-col gap-3">
                        <p className="t-small text-ink-3">Parts of the application I worked on</p>
                        <LayerStrip layers={project.layers} />
                    </div>
                    <ProjectLinks project={project} />
                </aside>

                <div className="case-text">
                    <section aria-labelledby="overview-title">
                        <h2 id="overview-title" className="t-label">
                            Overview
                        </h2>
                        <p className="t-lead text-ink">{project.description}</p>
                    </section>
                    {project.sections?.map((s, i) => (
                        <section key={s.title} aria-labelledby={`section-${i}`}>
                            <h2 id={`section-${i}`} className="t-label">
                                {s.title}
                            </h2>
                            {s.body && <p>{s.body}</p>}
                            {s.points && s.points.length > 0 && <DashList items={s.points} />}
                        </section>
                    ))}
                    {project.contributions && project.contributions.length > 0 && (
                        <section aria-labelledby="contributions-title">
                            <h2 id="contributions-title" className="t-label">
                                What I did
                            </h2>
                            <DashList items={project.contributions} />
                        </section>
                    )}
                    {project.highlights && project.highlights.length > 0 && (
                        <section aria-labelledby="highlights-title">
                            <h2 id="highlights-title" className="t-label">
                                Highlights
                            </h2>
                            <DashList items={project.highlights} />
                        </section>
                    )}
                </div>
            </div>

            {project.gallery && project.gallery.length > 0 && (
                <section aria-labelledby="screens-title" className="container-page mt-20 md:mt-28">
                    <h2 id="screens-title" className="t-label mb-8">
                        Screens
                    </h2>
                    <Gallery images={project.gallery} />
                </section>
            )}

            {next && next.slug !== project.slug && (
                <nav aria-label="Next project" className="container-page mt-24 md:mt-32">
                    <Link to={`/work/${next.slug}`} className="case-next group" viewTransition={transition}>
                        <span className="t-meta text-ink-3">Next project</span>
                        <span className="case-next-title t-serif transition-colors group-hover:text-accent">
                            {next.title}
                        </span>
                        <span className="max-w-[36rem] text-ink-2">{next.summary}</span>
                    </Link>
                </nav>
            )}
        </article>
    );
}

/** A list set with em-dash markers, as in the case-study prototype. */
function DashList({ items }: { items: string[] }) {
    return (
        <ul className="case-list">
            {items.map((item) => (
                <li key={item}>{item}</li>
            ))}
        </ul>
    );
}
