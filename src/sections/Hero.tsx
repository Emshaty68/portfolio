import { site } from "../content/site.ts";
import { DotPoster } from "../dots/DotStage.tsx";

/** Screen 1: the name from edge to edge, and the head rising under it. */
export function Hero() {
    const { before, accent, after } = site.statement;
    return (
        <section id="home" aria-labelledby="hero-title" className="screen">
            <DotPoster screen={0} />
            <h1 id="hero-title" className="hero-name" data-depth="0.7">
                {site.name}
            </h1>
            <p className="hero-role" data-depth="0.9">
                {site.title}
            </p>
            <p className="hero-statement" data-depth="1.1">
                {before}
                {accent}
                {after}
            </p>
        </section>
    );
}
