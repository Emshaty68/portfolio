import { defineConfig, loadEnv } from "vite";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { staticPages } from "./build/static-pages.ts";

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "VITE_");
    const origin = (env.VITE_SITE_URL ?? "").replace(/\/$/, "");
    return {
        plugins: [react(), tailwindcss(), staticPages(origin)],
        resolve: {
            alias: { "@": path.resolve(__dirname, "./src") },
        },
        build: {
            target: "es2022",
        },
    };
});
