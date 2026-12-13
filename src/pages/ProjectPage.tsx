import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { getNextProject, getProject } from "../lib/projects.ts";
import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";
import { projectMeta } from "../lib/meta.ts";
import { ProjectMeta } from "../components/ProjectMeta.tsx";
import { ProjectLinks } from "../components/ProjectLinks.tsx";
import { Gallery } from "../components/Gallery.tsx";
import { LayerStrip } from "../components/LayerStrip.tsx";
import { NotFoundPage } from "./NotFoundPage.tsx";

export function ProjectPage() {
    const { slug = "" } = useParams();
    const project = getProject(slug);
    useDocumentMeta(projectMeta(slug));

    if (!project) return <NotFoundPage />;

    const next = getNextProject(project.slug);
    const hasDetail =
        (project.sections?.length ?? 0) > 0 ||
        (project.highlights?.length ?? 0) > 0 ||
        (project.contributions?.length ?? 0) > 0;

    return (
        <article aria-labelledby="project-title">
            <header className="container-page pt-10 md:pt-16">
                <Link to="/projects" className="inline-flex items-center gap-2 t-small text-ink-2 hover:text-ink">
                    <ArrowLeft size={16} aria-hidden />
                    All projects
                </Link>

                <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:gap-8">
                    <div className="flex flex-col gap-6 md:col-span-7">
                        <h1 id="project-title" className="t-display !text-[clamp(3rem,8vw,7rem)]">
                            {project.title}
                        </h1>
                        <p className="t-lead max-w-[38rem] text-ink-2">{project.summary}</p>
                    </div>
                    <div className="flex flex-col gap-8 md:col-span-4 md:col-start-9 md:pt-4">
                        <ProjectMeta project={project} variant="full" />
                        <div className="flex flex-col gap-3">
                            <p className="t-small text-ink-3">Parts of the application I worked on</p>
                            <LayerStrip layers={project.layers} />
                        </div>
                        <ProjectLinks project={project} />
                    </div>
                </div>
            </header>

            <div className="container-page mt-14 md:mt-20">
                <div className="frame">
                    <img
                        src={project.cover.src}
                        alt={project.cover.alt}
                        width={project.cover.width}
                        height={project.cover.height}
                        decoding="async"
                        fetchPriority="high"
                    />
                </div>
            </div>

            <div className="container-page mt-16 grid md:mt-24 md:grid-cols-12 md:gap-8">
                <div className="flex flex-col gap-12 md:col-span-7 md:col-start-6">
                    <section aria-labelledby="overview-title" className="flex flex-col gap-3">
                        <h2 id="overview-title" className="t-h3">
                            Overview
                        </h2>
                        <p className="t-lead text-ink">{project.description}</p>
                    </section>

                    {hasDetail && (
                        <div className="flex flex-col gap-12">
                            {project.sections?.map((s) => (
                                <section key={s.title} className="flex flex-col gap-3">
                                    <h2 className="t-h3">{s.title}</h2>
                                    {s.body && <p className="text-ink-2">{s.body}</p>}
                                    {s.points && <BulletList items={s.points} />}
                                </section>
                            ))}
                            {project.contributions && project.contributions.length > 0 && (
                                <section className="flex flex-col gap-3">
                                    <h2 className="t-h3">What I did</h2>
                                    <BulletList items={project.contributions} />
                                </section>
                            )}
                            {project.highlights && project.highlights.length > 0 && (
                                <section className="flex flex-col gap-3">
                                    <h2 className="t-h3">Highlights</h2>
                                    <BulletList items={project.highlights} />
                                </section>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {project.gallery && project.gallery.length > 0 && (
                <section aria-labelledby="screens-title" className="container-page mt-20 md:mt-28">
                    <h2 id="screens-title" className="t-h3 mb-8">
                        Screens
                    </h2>
                    <Gallery images={project.gallery} />
                </section>
            )}

            {next && next.slug !== project.slug && (
                <nav aria-label="Next project" className="container-page mt-24 md:mt-32">
                    <Link
                        to={`/projects/${next.slug}`}
                        className="group grid gap-2 border-t border-rule pt-8 md:grid-cols-12 md:gap-8"
                    >
                        <span className="t-label md:col-span-4 md:pt-3">Next project</span>
                        <span className="md:col-span-8">
                            <span className="t-h1 block transition-colors group-hover:text-accent">{next.title}</span>
                            <span className="mt-3 block max-w-[36rem] text-ink-2">{next.summary}</span>
                        </span>
                    </Link>
                </nav>
            )}
        </article>
    );
}

function BulletList({ items }: { items: string[] }) {
    return (
        <ul className="flex flex-col gap-2 text-ink-2">
            {items.map((item) => (
                <li key={item} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-ink-3">
                    {item}
                </li>
            ))}
        </ul>
    );
}
