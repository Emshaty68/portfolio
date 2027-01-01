import { site } from "../content/site.ts";

/** The first place: the name, high and wide, over the landscape. */
export function Hero() {
    const { before, accent, after } = site.statement;
    return (
        <section id="home" aria-labelledby="hero-title" className="screen">
            <h1 id="hero-title" className="hero-name" data-depth="0.8">
                {site.name}
            </h1>
            <div className="hero-text" data-depth="1.1">
                <p className="hero-role">{site.title}</p>
                <p className="hero-statement">
                    {before}
                    {accent}
                    {after}
                </p>
            </div>
            <p className="hero-hint" data-depth="1.4">
                Scroll to go in
            </p>
        </section>
    );
}
