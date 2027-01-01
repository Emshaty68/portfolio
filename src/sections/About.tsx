import { experience } from "../content/experience.ts";
import { site } from "../content/site.ts";
import { Screen } from "../dots/Screen.tsx";
import { Scroller } from "../dots/Scroller.tsx";

/** Who I am and where I've worked. */
export function About() {
    return (
        <Screen id="about" title="About me">
            <Scroller className="about" labelledBy="about-title">
                <div className="about-text">
                    <p className="about-lead">{site.about[0]}</p>
                    <p>{site.intro}</p>
                    {site.about.slice(1).map((para) => (
                        <p key={para}>{para}</p>
                    ))}
                </div>
                <div className="about-jobs">
                    <h3>Experience</h3>
                    <ol>
                        {experience.map((e) => (
                            <li key={`${e.company}-${e.period}`}>
                                <p className="t-meta text-accent">{e.period}</p>
                                <p className="text-ink">
                                    {e.role}, {e.company}
                                </p>
                                <p>{e.summary}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </Scroller>
        </Screen>
    );
}
