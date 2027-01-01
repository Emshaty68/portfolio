import { experience } from "../content/experience.ts";
import { site } from "../content/site.ts";
import { Screen } from "../dots/Screen.tsx";
import { Scroller } from "../dots/Scroller.tsx";

/** Screen 4: who I am and where I've worked. */
export function About() {
    return (
        <Screen id="about" title="About me" side="left">
            <Scroller className="about-text" labelledBy="about-title">
                <p className="about-lead">{site.about[0]}</p>
                <p>{site.intro}</p>
                {site.about.slice(1).map((para) => (
                    <p key={para}>{para}</p>
                ))}
                <h3 className="sr-only">Experience</h3>
                <ol>
                    {experience.map((e) => (
                        <li key={`${e.company}-${e.period}`}>
                            <p className="t-meta text-ink-3">{e.period}</p>
                            <p className="text-ink">
                                {e.role}, {e.company}
                            </p>
                            <p>{e.summary}</p>
                        </li>
                    ))}
                </ol>
            </Scroller>
        </Screen>
    );
}
