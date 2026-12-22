import { COLOR_SVG_STRINGS } from "../brand/brandIcons";
import { encodeSvgDataUrl } from "../brand/brands";
import { t } from "../i18n";

const DB = "shimmer-tab";
const STORE = "kv";
const MAX_INPUT_BYTES = 2 * 1024 * 1024;
const MAX_SVG_RAW_BYTES = 64 * 1024;
const MAX_ICON_PX = 128;
const MIRROR_LIMIT = 200 * 1024;

export type EngineIconKind = "normal" | "incognito";

const KIND_CFG: Record<EngineIconKind, { idbKey: string; mirrorKey: string }> = {
    normal: { idbKey: "engine:icon", mirrorKey: "engine-icon-mirror" },
    incognito: { idbKey: "engine:incognitoIcon", mirrorKey: "engine-incognito-icon-mirror" },
};

const ALLOWED_MIMES = new Set([
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/svg+xml",
    "image/x-icon",
    "image/vnd.microsoft.icon",
    "image/gif",
]);

const EXT_MIME: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".gif": "image/gif",
};

// Local bundled official search engine logos (no runtime fetches, no scripts).
// Attribution & trademark notices live in THIRD_PARTY_NOTICES.md.
const ENGINE_SVG_STRINGS: Record<string, string> = {
    google:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
        '<path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>' +
        '<path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>' +
        '<path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>' +
        '<path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>' +
        "</svg>",
    duckduckgo:
        '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 128 128">' +
        '<path fill="#DE5833" fill-rule="evenodd" d="M64 128c35.346 0 64-28.654 64-64S99.346 0 64 0 0 28.654 0 64s28.654 64 64 64" clip-rule="evenodd"/>' +
        '<path fill="#DDD" fill-rule="evenodd" d="M73 111.75c0-.5.123-.614-1.466-3.782-4.224-8.459-8.47-20.384-6.54-28.075.353-1.397-3.978-51.744-7.04-53.365-3.402-1.813-7.588-4.69-11.418-5.33-1.943-.31-4.49-.164-6.482.105-.353.047-.368.683-.03.798 1.308.443 2.895 1.212 3.83 2.375.178.22-.06.566-.342.577-.882.032-2.482.402-4.593 2.195-.244.207-.041.592.273.53 4.536-.897 9.17-.455 11.9 2.027.177.16.084.45-.147.512-23.694 6.44-19.003 27.05-12.696 52.344 5.619 22.53 7.733 29.792 8.4 32.004a.72.72 0 0 0 .423.467C55.228 118.38 73 118.524 73 113z" clip-rule="evenodd"/>' +
        '<path fill="#fff" fill-rule="evenodd" d="M122.75 64c0 32.447-26.303 58.75-58.75 58.75S5.25 96.447 5.25 64 31.553 5.25 64 5.25 122.75 31.553 122.75 64m-72.46 51.986c-1.624-5.016-6.161-19.551-10.643-37.92l-.447-1.828-.003-.016c-5.425-22.155-9.855-40.252 14.427-45.937.222-.052.33-.317.183-.492-2.786-3.305-8.005-4.388-14.604-2.111-.27.093-.506-.18-.338-.412 1.294-1.783 3.823-3.155 5.072-3.756.258-.124.242-.502-.031-.588a28 28 0 0 0-3.771-.9c-.37-.059-.404-.693-.032-.743 9.356-1.259 19.125 1.55 24.028 7.726a.33.33 0 0 0 .185.114c17.953 3.855 19.239 32.235 17.17 33.528-.407.255-1.714.108-3.438-.085-6.985-.781-20.818-2.329-9.401 18.948.113.21-.037.488-.272.525-6.416.997 1.755 21.034 7.812 34.323 23.815-5.52 41.563-26.868 41.563-52.362 0-29.685-24.065-53.75-53.75-53.75S10.25 34.315 10.25 64c0 24.947 16.995 45.924 40.04 51.986" clip-rule="evenodd"/>' +
        '<path fill="#3CA82B" d="M84.28 90.698c-1.367-.633-6.621 3.135-10.11 6.028-.728-1.031-2.103-1.78-5.203-1.242-2.713.472-4.211 1.126-4.88 2.254-4.283-1.623-11.488-4.13-13.229-1.71-1.902 2.646.476 15.161 3.003 16.786 1.32.849 7.63-3.208 10.926-6.005.532.749 1.388 1.178 3.148 1.137 2.662-.062 6.979-.681 7.649-1.921q.06-.113.105-.266c3.388 1.266 9.35 2.606 10.682 2.406 3.47-.521-.484-16.723-2.09-17.467"/>' +
        '<path fill="#4CBA3C" d="M74.49 97.097c.144.256.26.526.358.8.483 1.352 1.27 5.648.674 6.709-.595 1.062-4.459 1.574-6.843 1.615s-2.92-.831-3.403-2.181c-.387-1.081-.577-3.621-.572-5.075-.098-2.158.69-2.916 4.334-3.506 2.696-.436 4.121.071 4.944.94 3.828-2.857 10.215-6.889 10.838-6.152 3.106 3.674 3.499 12.42 2.826 15.939-.22 1.151-10.505-1.139-10.505-2.38 0-5.152-1.337-6.565-2.65-6.71M51.96 95.488c.843-1.333 7.674.325 11.424 1.993 0 0-.77 3.491.456 7.604.359 1.203-8.627 6.558-9.8 5.637-1.355-1.065-3.85-12.432-2.08-15.234"/>' +
        '<path fill="#FC3" fill-rule="evenodd" d="M55.269 68.407c.553-2.404 3.127-6.933 12.321-6.823 4.648-.019 10.422-.002 14.25-.436a51.312 51.312 0 0 0 12.726-3.095c3.98-1.519 5.392-1.18 5.887-.272.544.999-.097 2.722-1.488 4.309-2.656 3.03-7.431 5.38-15.865 6.076-8.433.698-14.02-1.565-16.425 2.118-1.038 1.589-.236 5.333 7.92 6.512 11.02 1.59 20.072-1.917 21.19.201s-5.323 6.428-16.362 6.518-17.934-3.865-20.379-5.83c-3.102-2.495-4.49-6.133-3.775-9.279" clip-rule="evenodd"/>' +
        '<g fill="#14307E" opacity=".8">' +
        '<path d="M69.327 42.127c.616-1.008 1.981-1.786 4.216-1.786 2.234 0 3.285.889 4.013 1.88.148.202-.076.44-.306.34l-.168-.073c-.817-.357-1.82-.795-3.54-.82-1.838-.026-2.997.435-3.727.831-.246.134-.634-.133-.488-.372m-25.157 1.29c2.17-.907 3.876-.79 5.081-.504.254.06.43-.213.227-.377-.935-.755-3.03-1.692-5.76-.674-2.437.909-3.585 2.796-3.592 4.038-.002.292.6.317.756.07.42-.67 1.12-1.646 3.289-2.553"/>' +
        '<path fill-rule="evenodd" d="M75.44 55.92a3.47 3.47 0 0 1-3.474-3.462 3.47 3.47 0 0 1 3.475-3.46 3.47 3.47 0 0 1 3.474 3.46 3.47 3.47 0 0 1-3.475 3.462m2.447-4.608a.899.899 0 0 0-1.799 0c0 .494.405.895.9.895.499 0 .9-.4.9-.895m-25.465 3.542a4.04 4.04 0 0 1-4.049 4.037 4.045 4.045 0 0 1-4.05-4.037 4.045 4.045 0 0 1 4.05-4.037 4.045 4.045 0 0 1 4.05 4.037m-1.193-1.338a1.05 1.05 0 0 0-2.097 0 1.048 1.048 0 0 0 2.097 0" clip-rule="evenodd"/>' +
        "</g></svg>",
    bing:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 388" preserveAspectRatio="xMidYMid">' +
        '<defs>' +
        '<radialGradient id="a" cx="93.717%" cy="77.818%" r="143.121%" fx="93.717%" fy="77.818%" gradientTransform="matrix(-.65486 -.5438 .75575 -.4712 .963 1.654)"><stop offset="0%" stop-color="#00CACC"/><stop offset="100%" stop-color="#048FCE"/></radialGradient>' +
        '<radialGradient id="b" cx="13.893%" cy="71.448%" r="150.086%" fx="13.893%" fy="71.448%" gradientTransform="matrix(.55155 -.39387 .23634 .91917 -.107 .112)"><stop offset="0%" stop-color="#00BBEC"/><stop offset="100%" stop-color="#2756A9"/></radialGradient>' +
        '<linearGradient id="c" x1="50%" x2="50%" y1="0%" y2="100%"><stop offset="0%" stop-color="#00BBEC"/><stop offset="100%" stop-color="#2756A9"/></linearGradient>' +
        '</defs>' +
        '<path fill="url(#a)" d="M129.424 122.047c-7.133.829-12.573 6.622-13.079 13.928-.218 3.147-.15 3.36 6.986 21.722 16.233 41.774 20.166 51.828 20.827 53.243 1.603 3.427 3.856 6.65 6.672 9.544 2.16 2.22 3.585 3.414 5.994 5.024 4.236 2.829 6.337 3.61 22.818 8.49 16.053 4.754 24.824 7.913 32.381 11.664 9.791 4.86 16.623 10.387 20.944 16.946 3.1 4.706 5.846 13.145 7.04 21.64.468 3.321.47 10.661.006 13.663-1.008 6.516-3.021 11.976-6.101 16.545-1.638 2.43-1.068 2.023 1.313-.939 6.74-8.379 13.605-22.7 17.108-35.687 4.24-15.718 4.817-32.596 1.66-48.57-6.147-31.108-25.786-57.955-53.444-73.06-1.738-.95-8.357-4.42-17.331-9.085-1.362-.708-3.219-1.678-4.127-2.154-.907-.477-2.764-1.447-4.126-2.154-1.362-.708-5.282-2.75-8.711-4.539l-8.528-4.446a6021.14 6021.14 0 0 1-8.344-4.357c-8.893-4.655-12.657-6.537-13.73-6.863-1.125-.343-3.984-.782-4.701-.723-.152.012-.838.088-1.527.168Z"/>' +
        '<path fill="url(#b)" d="M148.81 277.994c-.493.292-1.184.714-1.537.938-.354.225-1.137.712-1.743 1.083a8315.383 8315.383 0 0 0-13.204 8.137 2847.83 2847.83 0 0 0-8.07 4.997 388.04 388.04 0 0 1-3.576 2.198c-.454.271-2.393 1.465-4.31 2.654a2651.466 2651.466 0 0 1-7.427 4.586 3958.037 3958.037 0 0 0-8.62 5.316 3011.146 3011.146 0 0 1-7.518 4.637c-1.564.959-3.008 1.885-3.21 2.058-.3.257-14.205 8.87-21.182 13.121-5.3 3.228-11.43 5.387-17.705 6.235-2.921.395-8.45.396-11.363.003-7.9-1.067-15.176-4.013-21.409-8.666-2.444-1.826-7.047-6.425-8.806-8.8-4.147-5.598-6.829-11.602-8.218-18.396-.32-1.564-.622-2.884-.672-2.935-.13-.13.105 2.231.528 5.319.44 3.211 1.377 7.856 2.387 11.829 7.814 30.743 30.05 55.749 60.15 67.646 8.668 3.424 17.415 5.582 26.932 6.64 3.576.4 13.699.56 17.43.276 17.117-1.296 32.02-6.334 47.308-15.996 1.362-.86 3.92-2.474 5.685-3.585a877.227 877.227 0 0 0 4.952-3.14c.958-.615 2.114-1.341 2.567-1.614a91.312 91.312 0 0 0 2.018-1.268c.656-.424 3.461-2.2 6.235-3.944l11.092-7.006 3.809-2.406.137-.086.42-.265.199-.126 2.804-1.771 9.69-6.121c12.348-7.759 16.03-10.483 21.766-16.102 2.392-2.342 5.997-6.34 6.176-6.848.037-.104.678-1.092 1.424-2.197 3.036-4.492 5.06-9.995 6.064-16.484.465-3.002.462-10.342-.005-13.663-.903-6.42-2.955-13.702-5.167-18.339-3.627-7.603-11.353-14.512-22.453-20.076-3.065-1.537-6.23-2.943-6.583-2.924-.168.009-10.497 6.322-22.954 14.03-12.457 7.71-23.268 14.4-24.025 14.87-.756.47-2.056 1.263-2.888 1.764l-7.128 4.42Z"/>' +
        '<path fill="url(#c)" d="m.053 241.013.054 53.689.695 3.118c2.172 9.747 5.937 16.775 12.482 23.302 3.078 3.07 5.432 4.922 8.768 6.896 7.06 4.177 14.657 6.238 22.978 6.235 8.716-.005 16.256-2.179 24.025-6.928 1.311-.801 6.449-3.964 11.416-7.029l9.032-5.572v-127.4l-.002-58.273c-.002-37.177-.07-59.256-.188-60.988-.74-10.885-5.293-20.892-12.948-28.461-2.349-2.323-4.356-3.875-10.336-7.99-2.976-2.048-8.423-5.799-12.104-8.336A186532.885 186532.885 0 0 0 28.617 5.835C22.838 1.85 22.386 1.574 20.639.949 18.367.136 15.959-.163 13.67.084 6.998.804 1.657 5.622.269 12.171.053 13.191.013 26.751.01 100.35l-.003 86.975H0l.053 53.688Z"/>' +
        "</svg>",
    brave: COLOR_SVG_STRINGS.brave ?? "",
    ecosia:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
        '<circle cx="12" cy="11.5" r="9.2" fill="#fff"/>' +
        '<path fill="#008009" d="M15.198 6.818H8.786v10.48h6.412v-3.342h-3.98v-1.262H13.8V11.42h-2.584v-1.261h3.981zM11.972.06A12.003 12.003 0 0 0 0 12.064a12.003 12.003 0 0 0 10.083 11.848c.068-1.277.196-2.723.434-3.652v-.014c0-.005 0-.007-.01-.012 0-.005-.01-.007-.012-.009 0-.002-.01-.002-.014-.002h-.356c-2.307 0-5.943-.333-6.916-3.45-1.458-4.642 2.025-6.314 3.484-4.97 0 .004.012.008.019.008.01 0 .014 0 .02-.005.01-.005.013-.009.015-.016v-.021c-.322-.945-2.148-6.867 2.64-8.496 4.08-1.369 8.07 1.491 7.461 5.265v.017c0 .007.01.012.012.014 0 .002.012.005.016.005 0 0 .012-.002.016-.005.298-.246 1.603-1.186 2.919-.148 1.247.982.844 3.73-1.627 5.003-.01.002-.014.007-.02.014v.023c0 .01.01.014.015.02.01.004.016.004.023.001 1.596-.239 4.316 1.193 2.11 4.375-1.447 2.1-4.71 2.365-6.168 2.365h-1.071s-.01 0-.012.002c0 .002-.01.005-.012.007 0 .002 0 .005-.01.009v.012c-.021.751.331 2.304.693 3.688A12.003 12.003 0 0 0 24 12.063 12.003 12.003 0 0 0 11.997.06a12.003 12.003 0 0 0-.03 0z"/>' +
        "</svg>",
    startpage:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
        '<path fill="#6563FF" d="m16.885 14.254.04-.06a8.723 8.723 0 0 0 1.851-4.309c-1.334 0-2.648 0-3.982.04a4.901 4.901 0 0 1-4.758 3.696 4.948 4.948 0 0 1-4.56-3.044 89.632 89.632 0 0 0-3.941.514c1.035 3.697 4.46 6.405 8.501 6.405a8.76 8.76 0 0 0 3.743-.83l.06-.02.04.04 5.455 6.603c.378.454.916.711 1.513.711.458 0 .896-.158 1.234-.435.399-.336.657-.79.697-1.304.04-.514-.1-1.009-.438-1.424zM5.118 8.56c.1-2.59 2.27-4.685 4.918-4.685a4.911 4.911 0 0 1 4.898 4.389c1.314.02 2.608.04 3.922.099C18.616 3.717 14.754 0 10.036 0c-4.858 0-8.82 3.934-8.82 8.758v.178a86.7 86.7 0 0 1 3.902-.376z"/>' +
        "</svg>",
};

const ENGINE_ICON_URLS: Record<string, string> = Object.fromEntries(
    Object.entries(ENGINE_SVG_STRINGS)
        .filter(([, svg]) => svg.length > 0)
        .map(([id, svg]) => [id, encodeSvgDataUrl(svg)]),
);

function readLs(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeLs(key: string, value: string | null) {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
    } catch {}
}

function openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function idbRun<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await openDb();
    try {
        return await new Promise<T>((resolve, reject) => {
            const req = work(db.transaction(STORE, mode).objectStore(STORE));
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    } finally {
        db.close();
    }
}

const isSafeDataImage = (s: string | null): s is string => typeof s === "string" && s.startsWith("data:image/");

function saveMirror(kind: EngineIconKind, dataUrl: string | null) {
    const { mirrorKey } = KIND_CFG[kind];
    if (dataUrl && dataUrl.length <= MIRROR_LIMIT) writeLs(mirrorKey, dataUrl);
    else writeLs(mirrorKey, null);
}

const initialNormal = readLs(KIND_CFG.normal.mirrorKey);
const initialIncognito = readLs(KIND_CFG.incognito.mirrorKey);

export const engineIcons = $state<Record<EngineIconKind, string | null>>({
    normal: isSafeDataImage(initialNormal) ? initialNormal : null,
    incognito: isSafeDataImage(initialIncognito) ? initialIncognito : null,
});

/** Resolves the icon URL for a search engine, or null to show the generic magnifying lens. */
export function resolveEngineIconSrc(
    engine: string,
    incognito = false,
    hasIncognitoCustomUrl = false,
): string | null {
    if (!engine || engine === "browser") return null;
    if (engine === "custom") {
        if (incognito) {
            if (engineIcons.incognito) return engineIcons.incognito;
            // Match App.svelte's fallback to settings.customEngine when no separate incognito URL is set.
            return hasIncognitoCustomUrl ? null : engineIcons.normal;
        }
        return engineIcons.normal;
    }
    return ENGINE_ICON_URLS[engine] ?? null;
}

let initialized = false;
const revs: Record<EngineIconKind, number> = { normal: 0, incognito: 0 };

/** Loads persisted custom search engine icons from IndexedDB. */
export async function initEngineIcons() {
    if (initialized) return;
    initialized = true;
    const startNormal = revs.normal;
    const startIncognito = revs.incognito;
    const [normal, incognito] = await Promise.all([
        idbRun<string | undefined>("readonly", (s) => s.get(KIND_CFG.normal.idbKey)).catch(() => undefined),
        idbRun<string | undefined>("readonly", (s) => s.get(KIND_CFG.incognito.idbKey)).catch(() => undefined),
    ]);
    if (revs.normal === startNormal) {
        const valid = isSafeDataImage(normal ?? null) ? normal! : null;
        engineIcons.normal = valid;
        saveMirror("normal", valid);
    }
    if (revs.incognito === startIncognito) {
        const valid = isSafeDataImage(incognito ?? null) ? incognito! : null;
        engineIcons.incognito = valid;
        saveMirror("incognito", valid);
    }
}

function bytesToBase64(bytes: Uint8Array): string {
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
}

function readAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => (typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("read")));
        reader.onerror = () => reject(reader.error ?? new Error("read"));
        reader.readAsDataURL(file);
    });
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("decode"));
        img.src = src;
    });
}

function inferMime(file: File): string | null {
    const type = file.type.split(";")[0].trim().toLowerCase();
    if (type) return ALLOWED_MIMES.has(type) ? type : null;
    const lower = file.name.toLowerCase();
    for (const [ext, mime] of Object.entries(EXT_MIME)) {
        if (lower.endsWith(ext)) return mime;
    }
    return null;
}

function rasterize(img: HTMLImageElement): string | null {
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    if (!nw || !nh) return null;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const side = Math.min(MAX_ICON_PX, Math.max(nw, nh));
    canvas.width = side;
    canvas.height = side;
    const scale = Math.min(side / nw, side / nh);
    const w = nw * scale;
    const h = nh * scale;
    ctx.drawImage(img, (side - w) / 2, (side - h) / 2, w, h);
    return canvas.toDataURL("image/png");
}

/** Validates, normalizes, and saves a custom search engine icon locally. Returns an error string or null. */
export async function setEngineIcon(kind: EngineIconKind, file: File): Promise<string | null> {
    const mime = inferMime(file);
    if (!mime) return t("brand_invalid_format");
    if (file.size === 0) return t("not_an_image");
    if (file.size > MAX_INPUT_BYTES) return t("brand_image_too_big");

    let dataUrl: string | null = null;
    if (mime === "image/svg+xml" && file.size <= MAX_SVG_RAW_BYTES) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
        if (!/<svg[\s>]/i.test(text)) return t("not_an_image");
        const candidate = `data:image/svg+xml;base64,${bytesToBase64(bytes)}`;
        try {
            await loadImage(candidate);
            dataUrl = candidate;
        } catch {
            return t("not_an_image");
        }
    } else {
        const objUrl = URL.createObjectURL(file);
        try {
            const img = await loadImage(objUrl);
            if (mime === "image/gif") {
                const raw = await readAsDataUrl(file);
                if (isSafeDataImage(raw)) dataUrl = raw;
            } else {
                try {
                    dataUrl = rasterize(img);
                } catch {
                    dataUrl = null;
                }
                if (!dataUrl && file.size <= 128 * 1024) {
                    const raw = await readAsDataUrl(file);
                    if (isSafeDataImage(raw)) dataUrl = raw;
                }
            }
        } catch {
            if ((mime === "image/x-icon" || mime === "image/vnd.microsoft.icon") && file.size <= 128 * 1024) {
                try {
                    const raw = await readAsDataUrl(file);
                    const normalized = raw.replace(/^data:[^;,]+/, `data:${mime}`);
                    if (isSafeDataImage(normalized)) dataUrl = normalized;
                } catch {}
            }
        } finally {
            URL.revokeObjectURL(objUrl);
        }
    }

    if (!dataUrl || !isSafeDataImage(dataUrl)) return t("not_an_image");

    const rev = ++revs[kind];
    try {
        await idbRun("readwrite", (s) => s.put(dataUrl, KIND_CFG[kind].idbKey));
    } catch {}
    if (revs[kind] === rev) {
        engineIcons[kind] = dataUrl;
        saveMirror(kind, dataUrl);
    }
    return null;
}

/** Removes a custom search engine icon and returns an undo callback. */
export function removeEngineIcon(kind: EngineIconKind): () => void {
    const prev = engineIcons[kind];
    const rev = ++revs[kind];
    engineIcons[kind] = null;
    saveMirror(kind, null);
    idbRun("readwrite", (s) => s.delete(KIND_CFG[kind].idbKey)).catch(() => {});

    return () => {
        if (!prev || revs[kind] !== rev) return;
        revs[kind]++;
        engineIcons[kind] = prev;
        saveMirror(kind, prev);
        idbRun("readwrite", (s) => s.put(prev, KIND_CFG[kind].idbKey)).catch(() => {});
    };
}
