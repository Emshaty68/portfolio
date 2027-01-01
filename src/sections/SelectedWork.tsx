import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { camera, onFrame } from "../dots/camera.ts";
import { Screen } from "../dots/Screen.tsx";
import { Scroller } from "../dots/Scroller.tsx";
import { projects } from "../lib/projects.ts";
import { motionAllowed } from "../motion/policy.ts";

/** Seconds each project stays in the lens while nobody is choosing. */
const EACH = 4;

/** Screen 2: the projects by name. The one named brightest is the one showing in the glasses. */
export function SelectedWork() {
    const [shown, setShown] = useState(0);
    const list = useRef<HTMLUListElement>(null);

    useEffect(() => {
        camera.project = shown;
        camera.changed();
    }, [shown]);
    useEffect(() => () => void (camera.project = 0), []);

    useEffect(() => {
        if (!motionAllowed()) return;
        let since = camera.time;
        return onFrame(() => {
            if (camera.at !== 1 || list.current?.matches(":hover, :focus-within")) since = camera.time;
            else if (camera.time - since > EACH) {
                since = camera.time;
                setShown((n) => (n + 1) % projects.length);
            }
        });
    }, []);

    return (
        <Screen id="work" title="Selected work" side="right">
            <Scroller>
                <ul ref={list} className="work-list">
                    {projects.map((p, i) => (
                        <li key={p.slug} data-shown={i === shown || undefined}>
                            <Link to={`/work/${p.slug}`} onPointerEnter={() => setShown(i)} onFocus={() => setShown(i)}>
                                <h3>{p.title}</h3>
                                <p>{p.summary}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </Scroller>
            <p data-depth="1.25">
                <Link to="/work" className="link t-small">
                    All work ({projects.length})
                </Link>
            </p>
        </Screen>
    );
}
