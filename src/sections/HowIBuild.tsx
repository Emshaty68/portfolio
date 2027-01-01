import { useEffect } from "react";
import { Link } from "react-router";
import { capabilities } from "../content/capabilities.ts";
import { camera } from "../dots/camera.ts";
import { Screen } from "../dots/Screen.tsx";
import { Scroller } from "../dots/Scroller.tsx";
import { getProjectsByLayer } from "../lib/projects.ts";

/** The head comes apart in as many slabs as there are layers; the one being read slides out. */
function point(layer: number) {
    camera.layer = layer;
    camera.changed();
}

/** Screen 3: the layers of a web application, with the tools and the projects for each. */
export function HowIBuild() {
    useEffect(() => () => void (camera.layer = -1), []);
    return (
        <Screen id="how" title="How I build" side="left">
            <Scroller>
                <ol className="how-list">
                    {capabilities.map((c, i) => {
                        const used = getProjectsByLayer(c.layer);
                        return (
                            <li key={c.layer} onPointerEnter={() => point(i)} onPointerLeave={() => point(-1)} onFocus={() => point(i)} onBlur={() => point(-1)}>
                                <h3>{c.title}</h3>
                                <p>{c.summary}</p>
                                {c.tools.length > 0 && (
                                    <p className="t-meta text-ink-3">
                                        <span className="sr-only">Tools: </span>
                                        {c.tools.join(" · ")}
                                    </p>
                                )}
                                {used.length > 0 && (
                                    <p className="t-small">
                                        Used in{" "}
                                        {used.map((p, j) => (
                                            <span key={p.slug}>
                                                {j > 0 && (j === used.length - 1 ? " and " : ", ")}
                                                <Link to={`/work/${p.slug}`} className="link text-ink hover:text-accent">
                                                    {p.title}
                                                </Link>
                                            </span>
                                        ))}
                                    </p>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </Scroller>
        </Screen>
    );
}
