import type { SocialLink } from "./types.ts";

/** Vite replaces import.meta.env in the browser build; in Node (build scripts, tests) it is undefined. */
const env: Partial<ImportMetaEnv> = import.meta.env ?? {};

/**
 * Site-wide identity, copy, links and settings.
 *
 * Every factual statement here comes from the previous version of the site
 * (its home, about and contact pages and src/lib/data.ts). Keep it that way:
 * if something isn't true or isn't current, change it here and it updates
 * everywhere it is used (hero, about, footer, page titles, structured data).
 */
export const site = {
    name: "Mohamed Elemshaty",
    /** Used for the monogram and short references. */
    initials: "ME",
    title: "Full stack web developer",

    /** Hero statement: what you build and with what. */
    headline:
        "I build web applications end to end: interfaces in React and Next.js, APIs in Node.js and Express, data in MongoDB, deployed to production.",
    /** Hero supporting line. */
    intro:
        "For more than three years I've worked on real products for startups and production systems: hiring platforms, educational tools and e-commerce, most of them in Arabic and English.",

    /** About section, first paragraph is set larger. */
    about: [
        "I'm a web developer focused on building scalable, high-performance applications with clean architecture and thoughtful user experiences.",
        "I enjoy turning complex problems into simple, intuitive interfaces that feel fast, accessible and refined, on products where performance, usability and maintainability are priorities.",
        "Most of my work has been on the front end, in React and Next.js. On Masar I worked across the whole stack, with Next.js on the front end and Express.js and MongoDB behind it.",
    ],

    /** Shown in the contact section. Set to null to hide. */
    availability: "Available for freelance work" as string | null,

    /** Public origin without trailing slash, used for canonical and Open Graph URLs. */
    url: (env.VITE_SITE_URL ?? "").replace(/\/$/, ""),

    /** Default meta description. Also used in index.html at build time. */
    description:
        "Mohamed Elemshaty is a full stack web developer building complete web applications with React, Next.js, TypeScript, Node.js, Express and MongoDB.",

    resume: {
        /**
         * PDF in /public, e.g. "/resume/mohamed-elemshaty-resume.pdf".
         * When set, the site shows "Download PDF" and "Open PDF".
         */
        pdf: null as string | null,
        /** Online version of the résumé, shown alongside or instead of the PDF. */
        viewUrl: "https://flowcv.com/resume/76esk441qbn1" as string | null,
        /** Optional, e.g. "December 2026". */
        updated: null as string | null,
    },

    email: env.VITE_RECIPIENT_EMAIL ?? "",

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
    serviceId: env.VITE_EMAIL_SERVICE_ID ?? "",
    templateId: env.VITE_EMAIL_TEMPLATE_ID ?? "",
    publicKey: env.VITE_EMAIL_USER_ID ?? "",
    get enabled() {
        return Boolean(this.serviceId && this.templateId && this.publicKey);
    },
};
