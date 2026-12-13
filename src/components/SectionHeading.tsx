import type { ReactNode } from "react";

interface SectionHeadingProps {
    id: string;
    title: string;
    children?: ReactNode;
    /** Content aligned to the right of the title on wide screens. */
    aside?: ReactNode;
}

/** Section title with an optional lede. Heading id is used for aria-labelledby. */
export function SectionHeading({ id, title, children, aside }: SectionHeadingProps) {
    return (
        <div className="grid gap-6 border-t border-rule pt-8 md:grid-cols-12 md:gap-8 md:pt-10">
            <h2 id={id} className="t-h2 md:col-span-5">
                {title}
            </h2>
            {(children || aside) && (
                <div className="flex flex-col gap-4 md:col-span-6 md:col-start-7 md:pt-2">
                    {children && <div className="max-w-[38rem] text-ink-2">{children}</div>}
                    {aside}
                </div>
            )}
        </div>
    );
}
