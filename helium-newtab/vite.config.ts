import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";

function buildThemeIndex(themesDir: string) {
    const entries: {
        id: string;
        file: string;
        name: string;
        author?: string;
        scheme: "dark" | "light";
        preview: { bg: string; primary: string; accent: string; gradStart: string; gradEnd: string };
    }[] = [];
    for (const file of readdirSync(themesDir).sort()) {
        if (!file.endsWith(".json") || file === "index.json") continue;
        try {
            const raw = JSON.parse(readFileSync(resolve(themesDir, file), "utf8"));
            if (!raw || typeof raw.name !== "string" || !raw.colors || typeof raw.colors !== "object") continue;
            const c = raw.colors as Record<string, string>;
            const id = file.replace(/\.json$/i, "");
            entries.push({
                id,
                file,
                name: raw.name,
                author: typeof raw.author === "string" ? raw.author : undefined,
                scheme: raw.scheme === "light" ? "light" : "dark",
                preview: {
                    bg: c["--background"] || "#151932",
                    primary: c["--primary"] || "#e3e6f2",
                    accent: c["--helium-blue"] || "#3450d1",
                    gradStart: c["--bg-gradient-start"] || c["--background"] || "#151932",
                    gradEnd: c["--bg-gradient-end"] || c["--background"] || "#2d3c7f",
                },
            });
        } catch {
            // skip invalid theme json
        }
    }
    return entries;
}

function bundleThemes(): Plugin {
    let outDir = "dist";
    const themesDir = resolve(__dirname, "..", "themes");
    return {
        name: "bundle-themes",
        configResolved(cfg) {
            outDir = cfg.build.outDir;
        },
        configureServer(server) {
            server.watcher.add(themesDir);
            const notify = (file: string) => {
                if (file.startsWith(themesDir) && file.endsWith(".json")) {
                    server.ws.send({ type: "custom", event: "shimmer:themes-updated", data: { file } });
                }
            };
            server.watcher.on("change", notify);
            server.watcher.on("add", notify);
            server.watcher.on("unlink", notify);
            server.middlewares.use((req, res, next) => {
                const url = (req.url ?? "").split("?")[0];
                if (!url.startsWith("/themes/")) return next();
                const name = url.slice("/themes/".length);
                res.setHeader("Content-Type", "application/json; charset=utf-8");
                res.setHeader("Cache-Control", "no-store");
                if (name === "index.json") {
                    res.end(JSON.stringify(buildThemeIndex(themesDir), null, 2));
                    return;
                }
                if (/^[a-zA-Z0-9._-]+\.json$/.test(name)) {
                    try {
                        res.end(readFileSync(resolve(themesDir, name), "utf8"));
                        return;
                    } catch {}
                }
                res.statusCode = 404;
                res.end("{}");
            });
        },
        closeBundle() {
            const dest = resolve(__dirname, outDir, "themes");
            mkdirSync(dest, { recursive: true });
            cpSync(themesDir, dest, { recursive: true });
            writeFileSync(resolve(dest, "index.json"), JSON.stringify(buildThemeIndex(themesDir), null, 2) + "\n");
        },
    };
}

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
    plugins: [svelte(), bundleNotices(), bundleThemes()],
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
