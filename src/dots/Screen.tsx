import type { ReactNode } from "react";
import { DotPoster } from "./DotStage.tsx";
import { screenIds } from "./views.ts";

interface ScreenProps {
    id: (typeof screenIds)[number];
    title: string;
    /** Which side of the picture the text sits on, on wide screens. */
    side: "left" | "right" | "under";
    children: ReactNode;
}

/**
 * One screen of the home page: a heading and its content beside the dot picture.
 * Each data-depth is how near that piece stands (see Deck.tsx).
 */
export function Screen({ id, title, side, children }: ScreenProps) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="screen">
            <DotPoster screen={screenIds.indexOf(id)} />
            <div className="screen-body" data-side={side}>
                <h2 id={`${id}-title`} className="t-h2" data-depth="1.5">
                    {title}
                </h2>
                {children}
            </div>
        </section>
    );
}
