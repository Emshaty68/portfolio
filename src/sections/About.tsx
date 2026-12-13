import { experience } from "../content/experience.ts";
import { site } from "../content/site.ts";
import { SectionHeading } from "../components/SectionHeading.tsx";

export function About() {
    return (
        <section id="about" aria-labelledby="about-title" className="container-page py-16 md:py-24">
            <SectionHeading id="about-title" title="About" />

            <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-4">
                    <img
                        src="/images/portrait.webp"
                        alt={`Portrait of ${site.name}`}
                        width={668}
                        height={999}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/5] w-full max-w-[22rem] rounded-[var(--radius-lg)] bg-paper-2 object-cover object-top grayscale-[15%]"
                    />
                </div>

                <div className="flex flex-col gap-12 md:col-span-6 md:col-start-7">
                    <div className="flex flex-col gap-5 text-ink-2">
                        <p className="t-lead text-ink">
                            I'm a web developer focused on building scalable, high-performance applications with clean
                            architecture and thoughtful user experiences.
                        </p>
                        <p>
                            I like turning complex problems into simple, intuitive interfaces that feel fast,
                            accessible and refined. Over the past three years I've worked on real products across
                            different domains, from hiring platforms and educational tools to e-commerce, for startups
                            and production systems where performance, usability and maintainability matter.
                        </p>
                        <p>
                            Most of my experience is in the front end. On projects like Masar I also built the API and
                            database behind the interface, and that end-to-end work is where I'm taking my career.
                        </p>
                    </div>

                    <div>
                        <h3 className="t-h3">Experience</h3>
                        <ol className="mt-6 border-b border-rule">
                            {experience.map((e) => (
                                <li
                                    key={`${e.company}-${e.period}`}
                                    className="grid gap-2 border-t border-rule py-6 sm:grid-cols-[9rem_1fr] sm:gap-6"
                                >
                                    <p className="t-small text-ink-3 sm:pt-1">{e.period}</p>
                                    <div className="flex flex-col gap-2">
                                        <p className="font-[600]">
                                            {e.role}, {e.company}
                                        </p>
                                        <p className="text-ink-2">{e.summary}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </div>
        </section>
    );
}
