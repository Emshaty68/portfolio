import { useId, useState, type FormEvent } from "react";
import { contactForm } from "../content/site.ts";

type Status = { state: "idle" } | { state: "sending" } | { state: "sent"; email: string } | { state: "error"; message: string };

const fieldClass =
    "w-full rounded-[var(--radius-md)] border border-ink/20 bg-surface px-4 py-3 text-ink placeholder:text-ink-3 transition-colors focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent";

/**
 * Sends messages through EmailJS. The EmailJS SDK is loaded only when the form
 * is submitted, so it never weighs on the initial page load.
 * Template variables: name, email, message (same as the previous site).
 */
export function ContactForm() {
    const [status, setStatus] = useState<Status>({ state: "idle" });
    const id = useId();

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);

        // Honeypot: real visitors never see or fill this field.
        if (data.get("company")) return;

        const params = {
            name: String(data.get("name") ?? "").trim(),
            email: String(data.get("email") ?? "").trim(),
            message: String(data.get("message") ?? "").trim(),
        };

        setStatus({ state: "sending" });
        try {
            const { default: emailjs } = await import("@emailjs/browser");
            await emailjs.send(contactForm.serviceId, contactForm.templateId, params, {
                publicKey: contactForm.publicKey,
            });
            form.reset();
            setStatus({ state: "sent", email: params.email });
        } catch {
            setStatus({
                state: "error",
                message: "Your message wasn't sent. Check your connection and try again, or email me directly.",
            });
        }
    }

    if (status.state === "sent") {
        return (
            <div role="status" className="rounded-[var(--radius-lg)] border border-rule bg-surface p-8">
                <p className="t-h3">Message sent</p>
                <p className="mt-2 text-ink-2">Thanks for getting in touch. I'll reply to {status.email}.</p>
                <button type="button" className="link mt-6 t-small text-ink-2" onClick={() => setStatus({ state: "idle" })}>
                    Send another message
                </button>
            </div>
        );
    }

    const sending = status.state === "sending";

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-5" aria-describedby={`${id}-status`} noValidate={false}>
            <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                    <label htmlFor={`${id}-name`} className="t-label">
                        Name
                    </label>
                    <input id={`${id}-name`} name="name" type="text" required maxLength={100} autoComplete="name" className={fieldClass} />
                </div>
                <div className="flex flex-col gap-2">
                    <label htmlFor={`${id}-email`} className="t-label">
                        Email
                    </label>
                    <input id={`${id}-email`} name="email" type="email" required maxLength={200} autoComplete="email" className={fieldClass} />
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <label htmlFor={`${id}-message`} className="t-label">
                    Message
                </label>
                <textarea
                    id={`${id}-message`}
                    name="message"
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={6}
                    className={`${fieldClass} resize-y`}
                />
            </div>
            <div className="hidden" aria-hidden>
                <label htmlFor={`${id}-company`}>Company</label>
                <input id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="flex flex-wrap items-center gap-4">
                <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex h-12 items-center justify-center rounded-[var(--radius-md)] bg-ink px-6 text-[0.9375rem] font-[550] text-bg transition-colors hover:bg-accent hover:text-on-accent disabled:cursor-wait disabled:opacity-70"
                >
                    {sending ? "Sending…" : "Send message"}
                </button>
                <p id={`${id}-status`} role="status" aria-live="polite" className="t-small text-danger">
                    {status.state === "error" ? status.message : ""}
                </p>
            </div>
        </form>
    );
}
