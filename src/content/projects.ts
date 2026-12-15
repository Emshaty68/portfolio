import type { Project } from "./types.ts";

/**
 * All projects, in display order. The first featured projects appear large on
 * the home page; the rest are listed below them and on /projects.
 *
 * Adding a project:
 *   1. Put screenshots in public/images/projects/<slug>/ (WebP, ~1600px wide).
 *   2. Add an entry below. Only `slug`, `title`, `summary`, `description`,
 *      `category`, `status`, `role`, `stack`, `layers`, `links` and `cover`
 *      are required.
 *   3. Run `npm test` to check slugs, images and links.
 */
export const projects: Project[] = [
    {
        slug: "masar",
        title: "Masar",
        summary: "A teacher recruitment platform connecting educators with schools across Oman.",
        description:
            "Masar is a dedicated teacher recruitment platform for the Sultanate of Oman. Teachers use it to find roles at schools; schools use it to reach verified, qualified candidates. The product is Arabic-first, with a right-to-left interface and separate registration flows for teachers and schools.",
        category: "full-stack",
        status: "live",
        role: "Full-stack developer",
        stack: ["Next.js", "Tailwind CSS", "Express.js", "MongoDB", "Arabic RTL"],
        layers: ["interface", "api", "data", "auth"],
        featured: true,
        timeline: "2 months",
        links: { live: "https://masar.work" },
        cover: {
            src: "/images/projects/masar/masar-1.webp",
            alt: "Masar landing page in Arabic, with the headline and platform statistics",
            width: 1016,
            height: 542,
        },
        gallery: [
            {
                src: "/images/projects/masar/masar-2.webp",
                alt: "Section explaining why schools and teachers use Masar",
                width: 1016,
                height: 542,
                caption: "Value proposition for schools and teachers",
            },
            {
                src: "/images/projects/masar/masar-3.webp",
                alt: "Account type selection: register as a school or as a teacher",
                width: 1016,
                height: 546,
                caption: "Choosing an account type",
            },
            {
                src: "/images/projects/masar/masar-4.webp",
                alt: "Multi-step registration form, basic information step",
                width: 1016,
                height: 541,
                caption: "Multi-step registration",
            },
            {
                src: "/images/projects/masar/masar-5.webp",
                alt: "School registration form asking for the school's basic information",
                width: 1015,
                height: 547,
                caption: "School registration",
            },
        ],
        sections: [
            {
                title: "Problem",
                body: "Omani schools struggled to find qualified teachers efficiently, while educators had no central, trustworthy place to discover and apply for roles at leading institutions.",
            },
        ],
        highlights: [
            "Separate onboarding for teachers and schools",
            "Arabic, right-to-left interface throughout",
            "Platform figures published on the site: 95% placement rate, 2,000+ teachers, 500+ partner schools",
        ],
        contributions: [
            "All of the backend: the Express.js API and its MongoDB database",
            "Login and permissions",
            "The Next.js front end, Arabic and right to left",
        ],
    },
    {
        slug: "learn2ux",
        title: "Learn2UX",
        summary: "A bilingual guide that answers the questions beginners ask when starting out in UX design.",
        description:
            "Learn2UX is a structured, bilingual (Arabic and English) learning resource for people entering interface design. It organises more than 130 curated answers into eight categories, from getting started and career paths to tools, challenges and finances.",
        category: "full-stack",
        status: "live",
        role: "Full-stack developer",
        stack: ["Next.js", "React", "Tailwind CSS", "Supabase", "PostgreSQL", "i18n"],
        layers: ["interface", "api", "data", "auth"],
        featured: true,
        timeline: "2 months",
        links: { live: "https://learn2ux.com" },
        cover: {
            src: "/images/projects/learn2ux/learn2ux-1.webp",
            alt: "Learn2UX home page in English showing eight knowledge categories",
            width: 1358,
            height: 637,
        },
        gallery: [
            {
                src: "/images/projects/learn2ux/learn2ux-2.webp",
                alt: "Learn2UX home page in Arabic with a right-to-left layout",
                width: 1350,
                height: 631,
                caption: "The same content in Arabic, right to left",
            },
        ],
        sections: [
            {
                title: "Problem",
                body: "Arabic-speaking UX beginners had no localised, structured resource. Existing material was English-only, scattered and overwhelming for newcomers.",
            },
            {
                title: "Architecture",
                body: "The front end and the backend are separate codebases. The data lives in PostgreSQL on Supabase.",
            },
        ],
        highlights: [
            "130+ answers across 8 categories",
            "Full Arabic and English experience",
        ],
        contributions: [
            "All of the backend, in its own codebase",
            "The database, in PostgreSQL on Supabase",
            "Login and permissions",
            "The bilingual Next.js front end, Arabic and English",
        ],
    },
    {
        slug: "donatella",
        title: "Donatella",
        summary: "A hiring platform where creative talent shows its work and organisations find people to hire.",
        description:
            "Donatella connects creative professionals with organisations looking to hire. Talents build profiles to present their work and skills; registered organisations browse, discover and reach out. The product has a cinematic, brand-led landing experience, multilingual support and distinct account types for talents and organisations.",
        category: "frontend",
        status: "live",
        role: "Front-end developer",
        stack: ["React", "Vite", "Tailwind CSS", "i18n"],
        layers: ["interface"],
        timeline: "6 months",
        links: { live: "https://ksadonatella.tech" },
        cover: {
            src: "/images/projects/donatella/donatella-1.webp",
            alt: "Donatella landing page with a dark, cinematic hero",
            width: 1351,
            height: 629,
        },
        gallery: [
            {
                src: "/images/projects/donatella/donatella-2.webp",
                alt: "Talent category selection showing men and women model categories",
                width: 1039,
                height: 546,
                caption: "Browsing talent by category",
            },
        ],
        sections: [
            {
                title: "Problem",
                body: "Creative talent had no dedicated space to present work to serious organisations, and companies lacked a focused way to discover creative professionals beyond generic job boards.",
            },
        ],
        highlights: [
            "Separate account types for talents and organisations",
            "English and Arabic from launch",
        ],
    },
    {
        slug: "amen",
        title: "Amen",
        summary: "An e-commerce store for personalised children's storybooks.",
        description:
            "Amen lets parents create illustrated books starring their child. Customers pick a story, personalise it with the child's name and details, and order a printed or digital book. The store includes a story browser, a magazine section, multilingual support and a cart with promotional offers.",
        category: "frontend",
        status: "live",
        role: "Front-end developer",
        stack: ["Next.js", "Tailwind CSS", "Vercel"],
        layers: ["interface", "delivery"],
        timeline: "7 months",
        links: { live: "https://amenstories.com" },
        cover: {
            src: "/images/projects/amen/amen-1.webp",
            alt: "Amen home page with an illustrated hero inviting parents to create a story",
            width: 1342,
            height: 637,
        },
        gallery: [
            {
                src: "/images/projects/amen/amen-2.webp",
                alt: "Carousel of the most popular personalised books",
                width: 1342,
                height: 634,
                caption: "Story catalogue",
            },
        ],
        sections: [
            {
                title: "Problem",
                body: "Parents wanted personalised reading experiences for their children but couldn't find one place that combined customisation, quality illustration and easy purchasing.",
            },
        ],
        highlights: [
            "Story personalisation flow",
            "Cart with promotional offers",
            "English and Arabic",
        ],
    },
    {
        slug: "antje-k-art",
        title: "Antje-K Art",
        summary: "An online gallery for a fine artist's mixed-media work.",
        description:
            "A minimal online gallery for original fine art, mostly mixed-media pieces on canvas. It presents the collection in a gallery-style layout with individual pages for each work, dimensions and medium, and a direct contact route for collectors.",
        category: "frontend",
        status: "live",
        role: "Front-end developer",
        stack: ["Next.js", "React", "Tailwind CSS"],
        layers: ["interface"],
        timeline: "1 month",
        links: { live: "https://www.antje-k.art/" },
        cover: {
            src: "/images/projects/antje-k-art/antje-1.webp",
            alt: "Artwork page showing a blue mixed-media canvas with its title and dimensions",
            width: 1018,
            height: 551,
        },
        gallery: [
            {
                src: "/images/projects/antje-k-art/antje-2.webp",
                alt: "Gallery view with several canvases arranged on a light background",
                width: 1012,
                height: 545,
                caption: "Gallery view",
            },
        ],
        sections: [
            {
                title: "Problem",
                body: "The artist needed a refined digital presence that put the artwork first, something closer to a gallery visit than a generic website template.",
            },
        ],
        highlights: [
            "Page per artwork with dimensions and medium",
            "Direct enquiries from collectors",
        ],
    },
];
