import { ArrowUpRight } from "lucide-react";
import { contactForm, site } from "../content/site.ts";
import { SectionHeading } from "../components/SectionHeading.tsx";
import { Action } from "../components/Action.tsx";
import { socialIcons } from "../components/Icons.tsx";
import { ContactForm } from "./ContactForm.tsx";

function SocialList() {
    return (
        <div className="flex flex-col gap-3">
            <p className="t-label">Elsewhere</p>
            <ul className="flex flex-col">
                {site.social.map((s) => {
                    const Icon = socialIcons[s.label];
                    return (
                        <li key={s.label} className="border-t border-rule last:border-b">
                            <a
                                href={s.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex items-center gap-3 py-4 transition-colors hover:text-accent"
                            >
                                {Icon && <Icon size={18} />}
                                <span className="font-[550]">{s.label}</span>
                                <span className="t-small text-ink-3">{s.handle}</span>
                                <ArrowUpRight
                                    size={16}
                                    className="ml-auto text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                    aria-hidden
                                />
                                <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export function Contact() {
    const linkedIn = site.social.find((s) => s.label === "LinkedIn");
    const hasForm = contactForm.enabled;

    return (
        <section id="contact" aria-labelledby="contact-title" className="container-page py-16 md:py-24">
            <SectionHeading id="contact-title" title="Contact">
                <p>Hiring, or have a product to build? Get in touch and I'll get back to you.</p>
            </SectionHeading>

            <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-12 md:gap-8">
                <div className="flex flex-col gap-10 md:col-span-5">
                    {site.availability && (
                        <p className="inline-flex w-fit items-center gap-2.5 rounded-full border border-rule bg-surface px-4 py-2 t-small">
                            <span className="relative flex h-2 w-2" aria-hidden>
                                <span className="absolute inset-0 animate-ping rounded-full bg-success/50 [animation-duration:2.4s]" />
                                <span className="relative h-2 w-2 rounded-full bg-success" />
                            </span>
                            {site.availability}
                        </p>
                    )}

                    {site.email && (
                        <div className="flex flex-col gap-2">
                            <p className="t-label">Email</p>
                            <a
                                href={`mailto:${site.email}`}
                                className="link w-fit break-all text-[clamp(1.375rem,2.6vw,2rem)] font-[600] tracking-[-0.02em] [font-stretch:110%] hover:text-accent"
                            >
                                {site.email}
                            </a>
                        </div>
                    )}

                    <div className="flex flex-wrap gap-3">
                        {site.email && <Action href={`mailto:${site.email}`}>Email me</Action>}
                        {linkedIn && (
                            <Action href={linkedIn.href} variant={site.email ? "secondary" : "primary"}>
                                Message on LinkedIn
                                <ArrowUpRight size={16} aria-hidden />
                            </Action>
                        )}
                    </div>

                    {hasForm && <SocialList />}
                </div>

                <div className="md:col-span-6 md:col-start-7">{hasForm ? <ContactForm /> : <SocialList />}</div>
            </div>
        </section>
    );
}
