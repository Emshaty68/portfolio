import type { ReactNode } from "react";
import { useReveal, useSplitReveal } from "../motion/useReveal.ts";

interface SectionHeadingProps {
    id: string;
    /** Plain part of the title. */
    title: string;
    /** One word set in the serif italic after the title, e.g. "Selected" + "work". */
    accent?: string;
    /** Position on the page, e.g. "02 / 05". Decorative; hidden from screen readers. */
    index?: string;
    children?: ReactNode;
    /** Content aligned under the lede on wide screens. */
    aside?: ReactNode;
}

/** Section title with an optional lede. Heading id is used for aria-labelledby. */
export function SectionHeading({ id, title, accent, index, children, aside }: SectionHeadingProps) {
    const titleRef = useSplitReveal<HTMLHeadingElement>();
    const bodyRef = useReveal<HTMLDivElement>();
    return (
        <div className="grid gap-6 border-t border-rule pt-6 md:grid-cols-12 md:gap-8 md:pt-8">
            <p className="t-meta text-ink-3 md:col-span-3 md:pt-3" aria-hidden="true">
                {index}
            </p>
            <div className="flex flex-col gap-6 md:col-span-9">
                <h2 ref={titleRef} id={id} className="t-h2">
                    {title}
                    {accent && (
                        <>
                            {" "}
                            <em className="t-serif section-accent">{accent}</em>
                        </>
                    )}
                </h2>
                {(children || aside) && (
                    <div ref={bodyRef} className="flex flex-col gap-4">
                        {children && <div className="max-w-[38rem] text-ink-2">{children}</div>}
                        {aside}
                    </div>
                )}
            </div>
        </div>
    );
}
