import type React from "react";
import { capabilities, layerLabels, layerOrder } from "../content/capabilities.ts";
import type { StackLayer } from "../content/types.ts";

interface LayerStripProps {
    /** The layers this project touched. */
    layers: StackLayer[];
    className?: string;
}

/**
 * The layers of a web application on one line, with the ones a project
 * involved marked. Same visual language as the hero's layer line, so a reader
 * can see at a glance how much of the stack each project covers.
 */
export function LayerStrip({ layers, className = "" }: LayerStripProps) {
    // Show every layer in the capabilities section, plus any the project uses that isn't listed there.
    const shown = layerOrder.filter((l) => capabilities.some((c) => c.layer === l) || layers.includes(l));
    const active = shown.filter((l) => layers.includes(l));
    const label = `Application layers: ${active.map((l) => layerLabels[l]).join(", ")}`;

    return (
        <div className={className}>
            <p className="sr-only">{label}</p>
            <ol
                aria-hidden
                className="layer-strip"
                style={{ "--layers": shown.length } as React.CSSProperties}
            >
                {shown.map((l) => {
                    const on = layers.includes(l);
                    return (
                        <li key={l} className="relative border-t border-rule pt-2.5">
                            <span
                                className={`absolute left-0 top-[-1px] h-[3px] w-full ${on ? "bg-ink" : "bg-transparent"}`}
                            />
                            <span className={`t-micro ${on ? "text-ink" : "text-ink-3"}`}>{layerLabels[l]}</span>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
