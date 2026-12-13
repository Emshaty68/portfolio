import { defineConfig, loadEnv, type Plugin } from "vite";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

/** Replaces %SITE_URL% in index.html with VITE_SITE_URL (empty if unset, giving root-relative URLs). */
function siteUrl(url: string): Plugin {
    return {
        name: "site-url",
        transformIndexHtml: (html) => html.replaceAll("%SITE_URL%", url.replace(/\/$/, "")),
    };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "VITE_");
    return {
        plugins: [react(), tailwindcss(), siteUrl(env.VITE_SITE_URL ?? "")],
        resolve: {
            alias: { "@": path.resolve(__dirname, "./src") },
        },
        build: {
            target: "es2022",
        },
    };
});
