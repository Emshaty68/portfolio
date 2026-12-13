import type { SocialLink } from "./types.ts";

/**
 * Site-wide identity, links and settings.
 *
 * Values marked "confirm" are taken from the previous version of the site and
 * should be checked by the owner.
 */
export const site = {
    /** Confirm: full name as it should appear publicly. */
    name: "Mohamed Khaled",
    shortName: "Mohamed",
    title: "Full stack web developer",

    /** Hero statement. Keep it factual: what you build and how. */
    headline:
        "I build complete web applications, from the interface people use to the APIs and data behind it, and ship them to production.",
    intro:
        "Over the past three years I've built hiring platforms, learning tools and e-commerce products for startups and production systems, most of them in both English and Arabic.",

    /** Shown in the contact section. Set to null to hide. Confirm it is current. */
    availability: "Available for freelance work" as string | null,

    /** Public origin without trailing slash, used for canonical and Open Graph URLs. */
    url: (import.meta.env.VITE_SITE_URL ?? "").replace(/\/$/, ""),

    description:
        "Mohamed Khaled is a full stack web developer building complete web applications with React, Next.js, TypeScript, Node.js and MongoDB.",

    resume: {
        /** Online version of the résumé. */
        viewUrl: "https://flowcv.com/resume/76esk441qbn1",
        /**
         * Optional PDF in /public, e.g. "/resume/mohamed-khaled-resume.pdf".
         * When set, the site shows "Download PDF" and "Open PDF" actions.
         */
        pdf: null as string | null,
        /** Optional, e.g. "December 2026". */
        updated: null as string | null,
    },

    email: import.meta.env.VITE_RECIPIENT_EMAIL ?? "",

    social: [
        { label: "GitHub", href: "https://github.com/Mohamedkhaled68", handle: "Mohamedkhaled68" },
        {
            label: "LinkedIn",
            href: "https://www.linkedin.com/in/mohamed-elemshaty-b0ab7a270/",
            handle: "mohamed-elemshaty",
        },
        { label: "X", href: "https://x.com/MohamedKhaledev", handle: "@MohamedKhaledev" },
    ] satisfies SocialLink[],

    /** Main navigation. Hash links point at sections on the home page. */
    nav: [
        { label: "Work", href: "/#work" },
        { label: "Capabilities", href: "/#capabilities" },
        { label: "About", href: "/#about" },
        { label: "Résumé", href: "/#resume" },
        { label: "Contact", href: "/#contact" },
    ],
};

/** EmailJS settings for the contact form. The form is hidden unless all three are set. */
export const contactForm = {
    serviceId: import.meta.env.VITE_EMAIL_SERVICE_ID ?? "",
    templateId: import.meta.env.VITE_EMAIL_TEMPLATE_ID ?? "",
    publicKey: import.meta.env.VITE_EMAIL_USER_ID ?? "",
    get enabled() {
        return Boolean(this.serviceId && this.templateId && this.publicKey);
    },
};
