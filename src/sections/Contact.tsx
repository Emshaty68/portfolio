import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { contactForm, site } from "../content/site.ts";
import { Screen } from "../dots/Screen.tsx";
import { Scroller } from "../dots/Scroller.tsx";
import { ContactForm } from "./ContactForm.tsx";

type CopyState = "idle" | "copied" | "failed";

const copyMessages: Record<CopyState, string> = {
    idle: "",
    copied: "Email address copied",
    failed: "Couldn't copy. Select the address to copy it.",
};

/** Copies the address and says so in a live region, so screen readers hear the result. */
function CopyEmail({ email }: { email: string }) {
    const [state, setState] = useState<CopyState>("idle");
    const timer = useRef<number>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    const copy = async () => {
        clearTimeout(timer.current);
        try {
            await navigator.clipboard.writeText(email);
            setState("copied");
        } catch {
            setState("failed");
        }
        timer.current = window.setTimeout(() => setState("idle"), 2500);
    };

    return (
        <>
            <button
                type="button"
                onClick={copy}
                className="inline-flex h-11 items-center border border-control px-5 t-small text-ink transition-colors hover:border-ink"
            >
                {state === "copied" ? "Copied" : "Copy address"}
            </button>
            <p role="status" className={state === "failed" ? "t-small text-ink-2" : "sr-only"}>
                {copyMessages[state]}
            </p>
        </>
    );
}

/** Screen 5: the address first, then the other ways to reach me and the form. */
export function Contact() {
    return (
        <Screen id="contact" title="Let's talk" side="under">
            <Scroller className="contact">
                <p className="contact-email">
                    <a href={`mailto:${site.email}`}>{site.email}</a>
                </p>
                <div className="contact-ways">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                        <CopyEmail email={site.email} />
                        {site.availability && (
                            <p className="t-meta inline-flex items-center gap-2.5 text-ink-2">
                                <span className="h-[0.45rem] w-[0.45rem] bg-success" aria-hidden />
                                {site.availability}
                            </p>
                        )}
                    </div>
                    <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Elsewhere">
                        {site.social.map((s) => (
                            <li key={s.label}>
                                <a href={s.href} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1 py-1">
                                    {s.label}
                                    <ArrowUpRight size={15} className="text-ink-3" aria-hidden />
                                    <span className="sr-only"> (opens in a new tab)</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
                {contactForm.enabled && (
                    <div className="contact-form">
                        <h3 className="sr-only">Send a message</h3>
                        <ContactForm />
                    </div>
                )}
            </Scroller>
        </Screen>
    );
}
