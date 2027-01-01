import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { Screen } from "../dots/Screen.tsx";
import { Scroller } from "../dots/Scroller.tsx";
import { displayUrl, projects } from "../lib/projects.ts";

/** The projects: names on one side, the chosen one on the other. */
export function SelectedWork() {
    const [chosen, setChosen] = useState(0);
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);

    const onKey = (e: KeyboardEvent) => {
        const to = { ArrowDown: chosen + 1, ArrowUp: chosen - 1, Home: 0, End: projects.length - 1 }[e.key];
        if (to === undefined) return;
        // Handled here, so the page doesn't travel (Deck.tsx).
        e.preventDefault();
        const next = (to + projects.length) % projects.length;
        setChosen(next);
        tabs.current[next]?.focus();
    };

    return (
        <Screen id="work" title="Selected work">
            <Scroller className="work">
                <div className="work-side">
                    <div role="tablist" aria-label="Projects" aria-orientation="vertical" className="work-list" onKeyDown={onKey}>
                        {projects.map((p, i) => (
                            <button
                                key={p.slug}
                                ref={(el) => void (tabs.current[i] = el)}
                                type="button"
                                role="tab"
                                id={`tab-${p.slug}`}
                                aria-controls={`panel-${p.slug}`}
                                aria-selected={i === chosen}
                                tabIndex={i === chosen ? 0 : -1}
                                onClick={() => setChosen(i)}
                            >
                                {p.title}
                            </button>
                        ))}
                    </div>
                    <Link to="/work" className="link t-small work-all">
                        All work ({projects.length})
                    </Link>
                </div>
                {projects.map((p, i) => (
                    <div key={p.slug} role="tabpanel" id={`panel-${p.slug}`} aria-labelledby={`tab-${p.slug}`} hidden={i !== chosen} className="work-project">
                        <img src={p.cover.src} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} loading="lazy" decoding="async" />
                        <div className="work-about">
                            <div className="work-head">
                                <h3>{p.title}</h3>
                                <p className="t-meta text-ink-3">{[p.role, p.timeline].filter(Boolean).join(" · ")}</p>
                            </div>
                            <p>{p.summary}</p>
                            <ul className="tags" aria-label="Built with">
                                {p.stack.map((s) => (
                                    <li key={s}>{s}</li>
                                ))}
                            </ul>
                            <p className="work-links">
                                <Link to={`/work/${p.slug}`} className="link text-accent">
                                    Read about {p.title}
                                </Link>
                                {p.links.live && (
                                    <a href={p.links.live} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
                                        {displayUrl(p.links.live)}
                                        <ArrowUpRight size={15} className="text-ink-3" aria-hidden />
                                        <span className="sr-only"> (opens in a new tab)</span>
                                    </a>
                                )}
                            </p>
                        </div>
                    </div>
                ))}
            </Scroller>
        </Screen>
    );
}
