import { cpSync } from "node:fs";
import { resolve } from "node:path";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";

function bundleNotices(): Plugin {
    let outDir = "dist";
    return {
        name: "bundle-notices",
        configResolved(cfg) {
            outDir = cfg.build.outDir;
        },
        closeBundle() {
            const root = resolve(__dirname, "..");
            const dest = resolve(__dirname, outDir);
            for (const item of ["LICENSE", "THIRD_PARTY_NOTICES.md", "licenses"]) {
                cpSync(resolve(root, item), resolve(dest, item), { recursive: true });
            }
        },
    };
}

export default defineConfig({
    base: "./",
    plugins: [svelte(), bundleNotices()],
    build: {
        outDir: "dist",
        emptyOutDir: true,
        // extension pages: no inline scripts, no remote assets
        modulePreload: false,
        assetsInlineLimit: 0,
        // only ever runs in a current Chromium
        target: "chrome120",
    },
});
