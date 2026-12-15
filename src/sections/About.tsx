import { experience } from "../content/experience.ts";
import { site } from "../content/site.ts";
import { SectionHeading } from "../components/SectionHeading.tsx";

export function About() {
    return (
        <section id="about" aria-labelledby="about-title" className="container-page py-16 md:py-24">
            <SectionHeading id="about-title" title="About" />

            <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-12 md:gap-8">
                <div className="md:sticky md:top-28 md:col-span-4 md:self-start">
                    <img
                        src="/images/portrait.webp"
                        alt={`Portrait of ${site.name}`}
                        width={668}
                        height={999}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/5] w-full max-w-[22rem] rounded-[var(--radius-lg)] bg-bg-raised object-cover object-top grayscale-[15%]"
                    />
                </div>

                <div className="flex flex-col gap-12 md:col-span-6 md:col-start-7">
                    <div className="flex flex-col gap-5 text-ink-2">
                        {site.about.map((para, i) => (
                            <p key={i} className={i === 0 ? "t-lead text-ink" : undefined}>
                                {para}
                            </p>
                        ))}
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
