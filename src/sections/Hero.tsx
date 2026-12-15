import { site } from "../content/site.ts";
import { Action } from "../components/Action.tsx";
import { ThreeSlot } from "../three/ThreeSlot.tsx";
import { stackPoster } from "../three/posters.ts";

/**
 * 01: the brand at editorial scale, the title, one statement and three
 * actions. The Stack sits on the right on wide screens and behind the copy,
 * smaller, on narrow ones. The wordmark is the LCP element: its entrance moves
 * it with transform only, so it paints at once.
 */
export function Hero() {
    return (
        <section aria-labelledby="hero-title" className="hero container-page">
            <div className="hero-top">
                <div className="hero-copy">
                    {site.availability && (
                        <p className="enter-fade t-meta inline-flex items-center gap-2.5 text-ink-2" style={{ animationDelay: "0.05s" }}>
                            <span className="h-[0.45rem] w-[0.45rem] rounded-full bg-success" aria-hidden />
                            {site.availability}
                        </p>
                    )}
                    <p className="hero-statement enter-fade" style={{ animationDelay: "0.25s" }}>
                        {site.statement.before}
                        <em className="t-serif text-accent">{site.statement.accent}</em>
                        {site.statement.after}
                    </p>
                    <ul aria-label="Jump to" className="enter-fade flex flex-wrap items-center gap-3" style={{ animationDelay: "0.4s" }}>
                        <li>
                            <Action href="/#work">Selected work</Action>
                        </li>
                        <li>
                            <Action href="/#how" variant="secondary">
                                How I build
                            </Action>
                        </li>
                        <li>
                            <Action href="/#contact" variant="quiet">
                                Contact
                            </Action>
                        </li>
                    </ul>
                </div>
                <ThreeSlot scene={null} anchor="hero" poster={stackPoster} className="hero-stack enter-fade" />
            </div>

            <h1 id="hero-title" className="hero-title">
                <span className="hero-wordmark enter-rise" style={{ animationDelay: "0.1s" }}>
                    {site.brand}
                </span>
                <span className="hero-role t-meta enter-fade" style={{ animationDelay: "0.5s" }}>
                    <span>{site.title}</span>
                    <span aria-hidden="true">01 / 05</span>
                </span>
            </h1>
        </section>
    );
}
