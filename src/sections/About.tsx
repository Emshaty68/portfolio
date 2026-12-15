import { experience } from "../content/experience.ts";
import { site } from "../content/site.ts";
import { SectionHeading } from "../components/SectionHeading.tsx";
import { usePortraitLight } from "../motion/usePortraitLight.ts";

const [first, ...rest] = site.name.split(" ");

/**
 * 04: an editorial spread. The portrait is lit like the rest of the studio:
 * the theme's key light falls across it, follows the pointer on devices that
 * hover, and the photo drifts slightly as the page scrolls. All of it is CSS
 * on top of a plain image, and all of it is off under reduced motion.
 */
export function About() {
    const portraitRef = usePortraitLight<HTMLElement>();
    return (
        <section id="about" aria-labelledby="about-title" className="section-pad container-page">
            <SectionHeading id="about-title" title={first} accent={rest.join(" ")} index="04 / 05" />

            <div className="mt-12 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-8">
                <figure ref={portraitRef} className="portrait md:col-span-5 md:self-start">
                    <img
                        src="/images/portrait.webp"
                        alt={`Portrait of ${site.name}`}
                        width={668}
                        height={999}
                        loading="lazy"
                        decoding="async"
                    />
                </figure>

                <div className="flex flex-col gap-14 md:col-span-6 md:col-start-7">
                    <div className="flex flex-col gap-5 text-ink-2">
                        <p className="t-lead text-ink">{site.about[0]}</p>
                        <p>{site.intro}</p>
                        {site.about.slice(1).map((para, i) => (
                            <p key={i}>{para}</p>
                        ))}
                    </div>

                    <div>
                        <h3 className="t-meta text-ink-3">Experience</h3>
                        <ol className="mt-4 border-b border-rule">
                            {experience.map((e) => (
                                <li
                                    key={`${e.company}-${e.period}`}
                                    className="grid gap-2 border-t border-rule py-6 sm:grid-cols-[9rem_1fr] sm:gap-6"
                                >
                                    <p className="t-meta text-ink-3 sm:pt-0.5">{e.period}</p>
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
