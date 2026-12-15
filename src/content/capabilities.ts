import type { Capability, StackLayer } from "./types.ts";

/**
 * The layers of a web application and the work done in each, ordered from
 * what the user sees down to how it reaches production. Projects link to these
 * through their `layers` field.
 */
export const capabilities: Capability[] = [
    {
        layer: "interface",
        title: "Interface",
        summary:
            "Component-driven interfaces in React and Next.js, typed with TypeScript. Responsive layouts, semantic markup, and right-to-left Arabic alongside English.",
        tools: ["React", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS", "shadcn/ui"],
    },
    {
        layer: "state",
        title: "State and data fetching",
        summary:
            "Client and server state that stays predictable as an app grows, and interfaces wired to backend APIs with caching and loading states handled.",
        tools: ["TanStack Query", "Zustand", "Redux Toolkit"],
    },
    {
        layer: "api",
        title: "APIs and server logic",
        summary: "Application logic and HTTP APIs on Node.js with Express.",
        tools: ["Node.js", "Express.js"],
    },
    {
        layer: "data",
        title: "Data",
        summary: "Modelling and storing application data in MongoDB, with Supabase and PostgreSQL for relational needs.",
        tools: ["MongoDB", "Supabase", "PostgreSQL"],
    },
    {
        layer: "auth",
        title: "Login and permissions",
        summary: "Sign-in and the rules for who can see and change what, built into Masar and Learn2UX.",
        tools: [],
    },
    {
        layer: "delivery",
        title: "Build and deployment",
        summary: "Version control, fast build tooling and production deployments.",
        tools: ["Git", "Vite", "Vercel"],
    },
];

/** Canonical order of layers, from what the user sees to how it ships. */
export const layerOrder: StackLayer[] = ["interface", "state", "api", "data", "auth", "delivery"];

export const layerLabels: Record<StackLayer, string> = {
    interface: "Interface",
    state: "State",
    api: "API",
    data: "Data",
    auth: "Auth",
    delivery: "Deploy",
};
