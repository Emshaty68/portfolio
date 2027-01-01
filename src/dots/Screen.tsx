import type { ReactNode } from "react";
import type { screenIds } from "./views.ts";

interface ScreenProps {
    id: (typeof screenIds)[number];
    title: string;
    children: ReactNode;
}

/**
 * One place on the home page: a heading and a panel, floating above the
 * landscape. Each data-depth is how near that piece stands (see Deck.tsx).
 */
export function Screen({ id, title, children }: ScreenProps) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="screen">
            <div className="screen-body">
                <h2 id={`${id}-title`} className="t-h2" data-depth="1.3">
                    {title}
                </h2>
                {children}
            </div>
        </section>
    );
}
