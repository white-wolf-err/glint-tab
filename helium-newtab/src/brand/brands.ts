import { COLOR_SVG_STRINGS, MONO_ICONS } from "./brandIcons";

export type BrowserId =
    | "helium"
    | "brave"
    | "brave-origin"
    | "chrome"
    | "chromium"
    | "edge"
    | "vivaldi"
    | "opera"
    | "opera-gx"
    | "arc"
    | "linux"
    | "freebsd"
    | "windows"
    | "macos"
    | "android"
    | "arch"
    | "debian"
    | "ubuntu"
    | "cachyos";

export type BrowserLogoSetting = "auto" | BrowserId | "custom";
export type LogoStyle = "mono" | "color";
export type FaviconMode = "match" | "custom";

export type BrowserMeta = {
    id: BrowserId;
    name: string;
    shortName: string;
    hasColor: boolean;
    group: "browser" | "os";
};

export const BROWSER_LIST: readonly BrowserMeta[] = [
    { id: "helium", name: "Helium", shortName: "Helium", hasColor: true, group: "browser" },
    { id: "brave", name: "Brave", shortName: "Brave", hasColor: true, group: "browser" },
    { id: "brave-origin", name: "Brave Origin", shortName: "Brave Origin", hasColor: true, group: "browser" },
    { id: "chrome", name: "Google Chrome", shortName: "Chrome", hasColor: true, group: "browser" },
    { id: "chromium", name: "Chromium", shortName: "Chromium", hasColor: true, group: "browser" },
    { id: "edge", name: "Microsoft Edge", shortName: "Edge", hasColor: true, group: "browser" },
    { id: "vivaldi", name: "Vivaldi", shortName: "Vivaldi", hasColor: true, group: "browser" },
    { id: "opera", name: "Opera", shortName: "Opera", hasColor: true, group: "browser" },
    { id: "opera-gx", name: "Opera GX", shortName: "Opera GX", hasColor: true, group: "browser" },
    { id: "arc", name: "Arc", shortName: "Arc", hasColor: true, group: "browser" },
    { id: "linux", name: "Linux", shortName: "Linux", hasColor: true, group: "os" },
    { id: "freebsd", name: "FreeBSD", shortName: "FreeBSD", hasColor: true, group: "os" },
    { id: "windows", name: "Windows", shortName: "Windows", hasColor: true, group: "os" },
    { id: "macos", name: "macOS", shortName: "macOS", hasColor: false, group: "os" },
    { id: "android", name: "Android", shortName: "Android", hasColor: true, group: "os" },
    { id: "arch", name: "Arch Linux", shortName: "Arch", hasColor: true, group: "os" },
    { id: "debian", name: "Debian", shortName: "Debian", hasColor: true, group: "os" },
    { id: "ubuntu", name: "Ubuntu", shortName: "Ubuntu", hasColor: true, group: "os" },
    { id: "cachyos", name: "CachyOS", shortName: "CachyOS", hasColor: true, group: "os" },
] as const;

export const BROWSER_IDS: readonly BrowserId[] = BROWSER_LIST.map((b) => b.id);

const BROWSER_MAP = new Map<BrowserId, BrowserMeta>(BROWSER_LIST.map((b) => [b.id, b]));

export function getBrowserMeta(id: BrowserId): BrowserMeta {
    return BROWSER_MAP.get(id) ?? BROWSER_LIST[0];
}

type NavigatorWithHints = Navigator & {
    brave?: { isBrave?: () => Promise<boolean> };
    userAgentData?: { brands?: ReadonlyArray<{ brand: string; version: string }> };
};

let cachedBrave: boolean | null = null;
let bravePromise: Promise<boolean> | null = null;

function detectFromHintsAndUa(): BrowserId {
    if (typeof navigator === "undefined") return "helium";
    const nav = navigator as NavigatorWithHints;
    const ua = nav.userAgent ?? "";
    const brands = nav.userAgentData?.brands?.map((b) => b.brand) ?? [];
    const hasBrand = (target: string) => brands.some((b) => b === target);

    if (cachedBrave === true) return "brave";

    // 1. Client Hints brands (most specific first)
    if (hasBrand("Opera GX")) return "opera-gx";
    if (hasBrand("Opera")) return /OPRGX\//i.test(ua) ? "opera-gx" : "opera";
    if (hasBrand("Microsoft Edge")) return "edge";
    if (hasBrand("Vivaldi")) return "vivaldi";
    if (hasBrand("Brave")) return "brave";
    if (hasBrand("Chromium") && !hasBrand("Google Chrome")) return "chromium";

    // 2. Classic UA token fallbacks (specific before generic)
    if (/OPRGX\//i.test(ua)) return "opera-gx";
    if (/OPR\/|Opera\//i.test(ua)) return "opera";
    if (/Edg(?:A|iOS)?\//i.test(ua)) return "edge";
    if (/Vivaldi\//i.test(ua)) return "vivaldi";
    if (/Arc\//i.test(ua)) return "arc";
    if (/Chromium\//i.test(ua)) return "chromium";

    // 3. Generic Chrome (note: Helium, Arc, Comet, Dia, and masked Vivaldi spoof this)
    if (hasBrand("Google Chrome") || /Chrome\//i.test(ua)) return "chrome";

    return "helium";
}

/** Synchronous best-effort detection for flicker-free initial paint. */
export function detectBrowserSync(): BrowserId {
    return detectFromHintsAndUa();
}

/** Async detection refining Brave via navigator.brave.isBrave() when available. */
export async function detectBrowserAsync(): Promise<BrowserId> {
    if (typeof navigator === "undefined") return "helium";
    const nav = navigator as NavigatorWithHints;
    if (cachedBrave === null && typeof nav.brave?.isBrave === "function") {
        bravePromise ??= nav.brave
            .isBrave()
            .then((v) => {
                cachedBrave = v === true;
                return cachedBrave;
            })
            .catch(() => {
                cachedBrave = false;
                return false;
            });
        await bravePromise;
    }
    return detectFromHintsAndUa();
}

/** Resolves the effective logo ID without overwriting "auto" in persisted settings. */
export function resolveBrowserId(
    setting: BrowserLogoSetting,
    detected: BrowserId,
    hasCustomLogo: boolean,
): BrowserId | "custom" {
    if (setting === "auto") return detected;
    if (setting === "custom") return hasCustomLogo ? "custom" : detected;
    return BROWSER_MAP.has(setting) ? setting : detected;
}

export function encodeSvgDataUrl(svg: string): string {
    return `data:image/svg+xml,${encodeURIComponent(svg).replace(/['()]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`;
}

const SAFE_DATA_IMAGE_RE =
    /^data:image\/(?:(?:png|jpe?g|webp|gif|x-icon|vnd\.microsoft\.icon|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}|svg\+xml,(?:[A-Za-z0-9\-_.!~*'()]|%[0-9A-Fa-f]{2})+)$/;

/** Validates that a cached or uploaded image URL is a well-formed data:image/* payload. */
export const isSafeDataImage = (s: unknown): s is string =>
    typeof s === "string" && SAFE_DATA_IMAGE_RE.test(s);

/**
 * Builds an SVG data URL for <link rel="icon">.
 * Returns null for Helium monochrome so ./favicon.svg is reused directly.
 */
export function buildFaviconDataUrl(id: BrowserId, style: LogoStyle): string | null {
    if (id === "helium" && style === "mono") return null;
    if (style === "color" && getBrowserMeta(id).hasColor) {
        const colorSvg = COLOR_SVG_STRINGS[id];
        if (colorSvg) return encodeSvgDataUrl(colorSvg);
    }
    const icon = MONO_ICONS[id];
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${icon.viewBox}">` +
        `<style>path{fill:#0d1c64}@media (prefers-color-scheme:dark){path{fill:#e3e6f2}}</style>` +
        `<path d="${icon.d}"/>` +
        `</svg>`;
    return encodeSvgDataUrl(svg);
}
