import type { ReactNode } from "react";
import { Link } from "react-router";

type Variant = "primary" | "secondary" | "quiet";

const base =
    "inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-[550] text-[0.9375rem] leading-none whitespace-nowrap transition-[background-color,color,border-color,box-shadow] duration-200 select-none";

const variants: Record<Variant, string> = {
    primary: "h-12 px-5 bg-ink text-bg hover:bg-accent hover:text-on-accent",
    secondary: "h-12 px-5 border border-ink/25 text-ink hover:border-ink hover:bg-surface",
    quiet: "h-10 px-0 text-ink underline decoration-ink/30 underline-offset-[0.3em] hover:decoration-ink",
};

interface ActionProps {
    href: string;
    children: ReactNode;
    variant?: Variant;
    /** Opens in a new tab with rel="noopener noreferrer". Defaults to true for http(s) links. */
    external?: boolean;
    download?: boolean | string;
    className?: string;
    "aria-label"?: string;
}

/** A link styled as a button. Internal paths use the router; everything else is a plain anchor. */
export function Action({
    href,
    children,
    variant = "primary",
    external,
    download,
    className = "",
    ...rest
}: ActionProps) {
    const cls = `${base} ${variants[variant]} ${className}`;
    const isHttp = /^https?:\/\//.test(href);
    const newTab = external ?? isHttp;

    if (!isHttp && href.startsWith("/") && !download) {
        return (
            <Link to={href} className={cls} {...rest}>
                {children}
            </Link>
        );
    }

    return (
        <a
            href={href}
            className={cls}
            download={download}
            {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            {...rest}
        >
            {children}
            {newTab && <span className="sr-only"> (opens in a new tab)</span>}
        </a>
    );
}
