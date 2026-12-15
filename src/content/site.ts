import type { SocialLink } from "./types.ts";

/** Vite replaces import.meta.env in the browser build; in Node (build scripts, tests) it is undefined. */
const env: Partial<ImportMetaEnv> = import.meta.env ?? {};

/**
 * Site-wide identity, copy, links and settings.
 *
 * Every factual statement here comes from the previous version of the site
 * (its home, about and contact pages and src/lib/data.ts) or from Mohamed's
 * own answers during the redesign (brand, title, email, availability, the
 * backend and auth work on Masar and Learn2UX). Keep it that way:
 * if something isn't true or isn't current, change it here and it updates
 * everywhere it is used (hero, about, footer, page titles, structured data).
 */
export const site = {
    /** The brand: header wordmark, page titles, share image and favicon. */
    brand: "Emshaty",
    /** Full name: About section and structured data. */
    name: "Mohamed Elemshaty",
    title: "Fullstack Engineer",

    /**
     * Hero statement: what you build and with what. `accent` is set in the
     * serif italic, so keep it to a word or two.
     */
    statement: {
        before: "I build web applications ",
        accent: "end to end",
        after: ": interfaces in React and Next.js, APIs in Node.js and Express, data in MongoDB and PostgreSQL, deployed to production.",
    },
    /** Hero supporting line. */
    intro:
        "For more than three years I've worked on real products for startups and production systems: hiring platforms, educational tools and e-commerce, most of them in Arabic and English.",

    /** About section, first paragraph is set larger. */
    about: [
        "I'm a fullstack engineer focused on building scalable, high-performance applications with clean architecture and thoughtful user experiences.",
        "I enjoy turning complex problems into simple, intuitive interfaces that feel fast, accessible and refined, on products where performance, usability and maintainability are priorities.",
        "Most of my roles have been on the front end, in React and Next.js. On Masar and Learn2UX I also did all of the backend work, including login and permissions: Express.js and MongoDB for Masar, Supabase and PostgreSQL for Learn2UX.",
    ],

    /** Shown in the contact section. Set to null to hide. */
    availability: "Open to opportunities" as string | null,

    /** Public origin without trailing slash, used for canonical and Open Graph URLs. */
    url: (env.VITE_SITE_URL ?? "").replace(/\/$/, ""),

    /** Default meta description. Also used in index.html at build time. */
    description:
        "Emshaty (Mohamed Elemshaty) is a fullstack engineer building complete web applications with React, Next.js, TypeScript, Node.js, Express, MongoDB and PostgreSQL.",

    /** Public email: the contact section's main action. */
    email: "mohamed.emshaty68@gmail.com",

    social: [
        {
            label: "LinkedIn",
            href: "https://www.linkedin.com/in/mohamed-elemshaty-b0ab7a270/",
            handle: "mohamed-elemshaty",
        },
        { label: "GitHub", href: "https://github.com/Mohamedkhaled68", handle: "Mohamedkhaled68" },
        { label: "X", href: "https://x.com/MohamedKhaledev", handle: "@MohamedKhaledev" },
    ] satisfies SocialLink[],

    /** Main navigation. Hash links point at sections on the home page. */
    nav: [
        { label: "Work", href: "/#work" },
        { label: "How I build", href: "/#how" },
        { label: "About", href: "/#about" },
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
