import { capabilities } from "../content/capabilities.ts";
import { Screen } from "../dots/Screen.tsx";
import { Scroller } from "../dots/Scroller.tsx";

/** The layers of a web application, with what I use for each. */
export function HowIBuild() {
    return (
        <Screen id="how" title="How I build">
            <Scroller labelledBy="how-title">
                <ol className="how-list">
                    {capabilities.map((c) => (
                        <li key={c.layer}>
                            <h3>{c.title}</h3>
                            <p>{c.summary}</p>
                            {c.tools.length > 0 && (
                                <ul className="tags" aria-label="Tools">
                                    {c.tools.map((t) => (
                                        <li key={t}>{t}</li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                </ol>
            </Scroller>
        </Screen>
    );
}
