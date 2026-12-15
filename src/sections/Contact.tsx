import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { contactForm, site } from "../content/site.ts";
import { SectionHeading } from "../components/SectionHeading.tsx";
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
                className="inline-flex h-11 items-center rounded-full border border-control px-5 t-small font-[550] text-ink transition-colors hover:border-ink"
            >
                {state === "copied" ? "Copied" : "Copy address"}
            </button>
            <p role="status" className={state === "failed" ? "t-small text-ink-2" : "sr-only"}>
                {copyMessages[state]}
            </p>
        </>
    );
}

/** 05: the finale. The address is the dominant object, then availability and the other ways to reach me. */
export function Contact() {
    return (
        <section id="contact" aria-labelledby="contact-title" className="section-pad container-page">
            <SectionHeading id="contact-title" title="Let's" accent="talk" index="05 / 05">
                <p>Hiring, or have a product to build? Email me and I'll get back to you.</p>
            </SectionHeading>

            <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-12 md:gap-8">
                <div className="flex flex-col gap-8 md:col-span-9 md:col-start-4">
                    <div className="contact-wrap">
                        <p className="contact-email">
                            <a href={`mailto:${site.email}`}>{site.email}</a>
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <CopyEmail email={site.email} />
                        {site.availability && (
                            <p className="t-meta inline-flex items-center gap-2.5 text-ink-2">
                                <span className="h-[0.45rem] w-[0.45rem] rounded-full bg-success" aria-hidden />
                                {site.availability}
                            </p>
                        )}
                    </div>

                    <ul className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-3" aria-label="Elsewhere">
                        {site.social.map((s) => (
                            <li key={s.label} className="border-t border-rule pt-4">
                                <a
                                    href={s.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex flex-col gap-1 transition-colors hover:text-accent"
                                >
                                    <span className="inline-flex items-center gap-1.5 font-[550]">
                                        {s.label}
                                        <ArrowUpRight
                                            size={15}
                                            className="text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                            aria-hidden
                                        />
                                    </span>
                                    <span className="t-meta text-ink-3">{s.handle}</span>
                                    <span className="sr-only"> (opens in a new tab)</span>
                                </a>
                            </li>
                        ))}
                    </ul>

                    {contactForm.enabled && (
                        <div className="mt-10 max-w-[40rem] border-t border-rule pt-10">
                            <h3 className="t-h3">Or send a message here</h3>
                            <div className="mt-6">
                                <ContactForm />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
