import { Link } from "react-router";
import { site } from "../content/site.ts";
import { capabilities, layerLabels } from "../content/capabilities.ts";
import { Action } from "../components/Action.tsx";

export function Hero() {
    const [first, ...rest] = site.name.split(" ");
    return (
        <section aria-labelledby="hero-title" className="container-page pb-20 pt-14 md:pb-28 md:pt-24">
            <p className="hero-appear t-h3 font-[500] text-ink-2" style={{ animationDelay: "0.05s" }}>
                {site.title.charAt(0).toUpperCase() + site.title.slice(1)}
            </p>

            <h1 id="hero-title" className="t-display mt-5 md:mt-7">
                <span className="hero-rise block" style={{ animationDelay: "0.1s" }}>
                    {first}
                </span>
                {rest.length > 0 && (
                    <span className="hero-rise block" style={{ animationDelay: "0.2s" }}>
                        {rest.join(" ")}
                    </span>
                )}
            </h1>

            {/* The layers of a web application, drawn as one continuous line. */}
            <nav aria-label="Capabilities by layer" className="mt-12 md:mt-16">
                <div className="relative">
                    <div className="hero-draw h-px bg-ink" style={{ animationDelay: "0.45s" }} />
                    <ol className="grid grid-cols-5">
                        {capabilities.map((c, i) => (
                            <li
                                key={c.layer}
                                className="hero-appear relative pt-4"
                                style={{ animationDelay: `${0.6 + i * 0.08}s` }}
                            >
                                <span className="absolute left-0 top-[-4px] h-[9px] w-px bg-ink" aria-hidden />
                                <Link
                                    to="/#capabilities"
                                    className="t-small text-ink-2 transition-colors hover:text-accent"
                                >
                                    {layerLabels[c.layer]}
                                </Link>
                            </li>
                        ))}
                    </ol>
                </div>
            </nav>

            <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:gap-8">
                <div className="hero-appear flex flex-col gap-5 md:col-span-7" style={{ animationDelay: "0.9s" }}>
                    <p className="t-lead max-w-[36rem] text-ink">{site.headline}</p>
                    <p className="max-w-[34rem] text-ink-2">{site.intro}</p>
                </div>
                <div
                    className="hero-appear flex flex-wrap content-start gap-3 md:col-span-5 md:justify-end"
                    style={{ animationDelay: "1s" }}
                >
                    <Action href="/#work">Explore projects</Action>
                    <Action href="/#resume" variant="secondary">
                        View résumé
                    </Action>
                    <Action href="/#contact" variant="secondary">
                        Contact me
                    </Action>
                </div>
            </div>
        </section>
    );
}
