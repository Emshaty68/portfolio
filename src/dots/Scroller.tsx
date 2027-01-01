import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface ScrollerProps {
    children: ReactNode;
    className?: string;
    /** Set when the content has no links of its own, so the keyboard can still reach and scroll it. */
    labelledBy?: string;
}

/**
 * The text beside the picture. It scrolls inside itself when it can't fit, and
 * an arrow under it says so until the end is reached.
 */
export function Scroller({ children, className = "", labelledBy }: ScrollerProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [more, setMore] = useState(false);

    useEffect(() => {
        const box = ref.current!;
        const check = () => setMore(box.scrollTop + box.clientHeight < box.scrollHeight - 8);
        const observer = new ResizeObserver(check);
        observer.observe(box);
        for (const child of box.children) observer.observe(child);
        box.addEventListener("scroll", check, { passive: true });
        return () => {
            observer.disconnect();
            box.removeEventListener("scroll", check);
        };
    }, []);

    return (
        <div className="scroller" data-depth="1">
            <div ref={ref} className={`scroller-box ${className}`} {...(labelledBy && { tabIndex: 0, role: "group", "aria-labelledby": labelledBy })}>
                {children}
            </div>
            {more && (
                <span className="scroller-more" aria-hidden="true">
                    <ChevronDown size={18} />
                </span>
            )}
        </div>
    );
}
