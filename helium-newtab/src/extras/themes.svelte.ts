// Custom & preset themes loaded from themes/*.json (with live hot reload via Vite HMR,
// auto-polling dist/themes/*.json, and File System Access API local file watching).

export const ALLOWED_VARS = [
    "--bg-surface",
    "--background",
    "--primary",
    "--secondary",
    "--tertiary",
    "--white",
    "--helium-blue",
    "--helium-blue-hover",
    "--helium-blue-press",
    "--helium-elevated",
    "--tooltip-bg",
    "--bg-gradient-start",
    "--bg-gradient-end",
    "--stars-top",
    "--stars-bottom",
    "--star-color",
] as const;

const ALLOWED_SET = new Set<string>(ALLOWED_VARS);
const SAFE_COLOR_RE = /^(#[0-9a-f]{3,8}|rgba?\([^;{}()]+\)|hsla?\([^;{}()]+\))$/i;

export type ThemeMeta = {
    id: string;
    file: string;
    name: string;
    author?: string;
    scheme: "dark" | "light";
    preview: { bg: string; primary: string; accent: string; gradStart: string; gradEnd: string };
};

export type ThemeData = {
    id: string;
    name: string;
    author?: string;
    scheme: "dark" | "light";
    colors: Record<string, string>;
};

export type SavedThemePrefs = {
    activeId: string;
    autoReload: boolean;
    activeData: ThemeData | null;
    watchingName: string;
};

const STORE_KEY = "shimmer-theme-active-v1";
const DB_NAME = "shimmer-themes-db";
const DB_STORE = "handles";
const HANDLE_KEY = "watched-file";

function safeColor(val: unknown): string | null {
    if (typeof val !== "string") return null;
    const trimmed = val.trim();
    return SAFE_COLOR_RE.test(trimmed) ? trimmed : null;
}

export function parseTheme(raw: unknown, id: string): ThemeData | null {
    if (!raw || typeof raw !== "object") return null;
    const obj = raw as Record<string, unknown>;
    if (typeof obj.name !== "string" || !obj.name.trim()) return null;
    if (!obj.colors || typeof obj.colors !== "object") return null;
    const colors: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj.colors as Record<string, unknown>)) {
        if (!ALLOWED_SET.has(k)) continue;
        const c = safeColor(v);
        if (c) colors[k] = c;
    }
    if (!Object.keys(colors).length) return null;
    return {
        id,
        name: obj.name.trim(),
        author: typeof obj.author === "string" ? obj.author.trim() : undefined,
        scheme: obj.scheme === "light" ? "light" : "dark",
        colors,
    };
}

function parsePrefs(raw: unknown): SavedThemePrefs {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        return { activeId: "default", autoReload: false, activeData: null, watchingName: "" };
    }
    const obj = raw as Partial<SavedThemePrefs>;
    const activeId = typeof obj.activeId === "string" && obj.activeId ? obj.activeId : "default";
    const activeData = obj.activeData ? parseTheme(obj.activeData, activeId) : null;
    return {
        activeId: activeData ? activeId : "default",
        autoReload: obj.autoReload === true,
        activeData,
        watchingName: typeof obj.watchingName === "string" ? obj.watchingName : "",
    };
}

function loadPrefs(): SavedThemePrefs {
    try {
        return parsePrefs(JSON.parse(localStorage.getItem(STORE_KEY) ?? "null"));
    } catch {
        return { activeId: "default", autoReload: false, activeData: null, watchingName: "" };
    }
}

const initial = loadPrefs();

export const themeState = $state<{
    list: ThemeMeta[];
    activeId: string;
    activeData: ThemeData | null;
    autoReload: boolean;
    watchingName: string;
    error: string;
    version: number;
}>({
    list: [],
    activeId: initial.activeId,
    activeData: initial.activeData,
    autoReload: initial.autoReload,
    watchingName: initial.watchingName,
    error: "",
    version: 0,
});

/** Returns a plain JSON-serializable snapshot of the active theme preferences for backup exports. */
export function snapshotThemePrefs(): SavedThemePrefs {
    return {
        activeId: themeState.activeId,
        autoReload: themeState.autoReload,
        activeData: themeState.activeData ? $state.snapshot(themeState.activeData) : null,
        watchingName: themeState.watchingName,
    };
}

function persist() {
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify(snapshotThemePrefs()));
    } catch {}
}

/** Applies theme preferences from an imported backup after strict parseTheme() validation. */
export function applyImportedThemePrefs(raw: unknown) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    const next = parsePrefs(raw);
    watchedHandle = null;
    lastMtime = 0;
    lastJson = "";
    themeState.error = "";
    themeState.activeId = next.activeId;
    themeState.activeData = next.activeData;
    themeState.autoReload = next.autoReload;
    themeState.watchingName = next.activeId === "local" ? next.watchingName : "";
    saveHandle(null).catch(() => {});
    applyThemeDom(next.activeData);
    themeState.version++;
    persist();
    syncPoll();
}

function sameThemeData(a: ThemeData | null, b: ThemeData | null): boolean {
    if (a === b) return true;
    if (!a || !b) return false;
    if (a.id !== b.id || a.name !== b.name || a.author !== b.author || a.scheme !== b.scheme) return false;
    const ak = Object.keys(a.colors);
    const bk = Object.keys(b.colors);
    if (ak.length !== bk.length) return false;
    for (const k of ak) {
        if (a.colors[k] !== b.colors[k]) return false;
    }
    return true;
}

/** Updates only changed theme vars/attributes in-place so reapplying never causes DOM churn. */
function applyThemeDom(data: ThemeData | null): boolean {
    if (typeof document === "undefined") return false;
    const root = document.documentElement;
    const style = root.style;
    let changed = false;
    const nextId = data ? data.id : null;
    if (root.getAttribute("data-theme") !== nextId) {
        if (nextId !== null) root.setAttribute("data-theme", nextId);
        else root.removeAttribute("data-theme");
        changed = true;
    }
    if (data) {
        const wantDark = data.scheme === "dark";
        const wantLight = data.scheme === "light";
        if (root.hasAttribute("data-dark") !== wantDark) {
            root.toggleAttribute("data-dark", wantDark);
            changed = true;
        }
        if (root.hasAttribute("data-light") !== wantLight) {
            root.toggleAttribute("data-light", wantLight);
            changed = true;
        }
    }
    for (const prop of ALLOWED_VARS) {
        const want = data?.colors[prop] ?? "";
        const cur = style.getPropertyValue(prop).trim();
        if (cur !== want) {
            if (want) style.setProperty(prop, want);
            else style.removeProperty(prop);
            changed = true;
        }
    }
    return changed;
}

/** Synchronous first-paint restore so tabs never flash default colors. */
export function applyCachedTheme() {
    if (themeState.activeId !== "default" && themeState.activeData) {
        applyThemeDom(themeState.activeData);
    }
}

/** Re-applies active custom theme after upstream scheme changes (e.g. Stars <-> Shimmer). */
export function reapplyActiveTheme() {
    if (themeState.activeId !== "default" && themeState.activeData) {
        applyThemeDom(themeState.activeData);
    }
}

export async function loadThemeIndex(): Promise<ThemeMeta[]> {
    try {
        const res = await fetch("./themes/index.json", { cache: "no-store" });
        if (!res.ok) return themeState.list;
        const data = (await res.json()) as ThemeMeta[];
        if (Array.isArray(data)) {
            themeState.list = data.filter((t) => t && typeof t.id === "string" && typeof t.file === "string" && typeof t.name === "string");
        }
    } catch {}
    return themeState.list;
}

let lastJson = "";
let lastMtime = 0;
let pollTimer: ReturnType<typeof setInterval> | undefined;
let watchedHandle: FileSystemFileHandle | null = null;

export async function selectTheme(id: string) {
    themeState.error = "";
    if (id === "default") {
        themeState.activeId = "default";
        themeState.activeData = null;
        lastJson = "";
        applyThemeDom(null);
        themeState.version++;
        persist();
        syncPoll();
        return;
    }
    if (!themeState.list.length) await loadThemeIndex();
    const meta = themeState.list.find((t) => t.id === id);
    if (!meta) return;
    try {
        const res = await fetch(`./themes/${meta.file}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        const parsed = parseTheme(JSON.parse(text), meta.id);
        if (!parsed) throw new Error("Invalid theme JSON");
        lastJson = text;
        themeState.activeId = meta.id;
        themeState.activeData = parsed;
        applyThemeDom(parsed);
        themeState.version++;
        persist();
        syncPoll();
    } catch (e) {
        themeState.error = e instanceof Error ? e.message : "Failed to load theme";
    }
}

export async function reloadThemes() {
    themeState.error = "";
    await loadThemeIndex();
    if (themeState.activeId === "local" && watchedHandle) {
        await readWatchedFile(true);
        return;
    }
    if (themeState.activeId !== "default" && themeState.activeId !== "local") {
        const meta = themeState.list.find((t) => t.id === themeState.activeId);
        if (!meta) return;
        try {
            const res = await fetch(`./themes/${meta.file}`, { cache: "no-store" });
            if (!res.ok) return;
            const text = await res.text();
            if (text === lastJson) return;
            const parsed = parseTheme(JSON.parse(text), meta.id);
            if (!parsed) return;
            lastJson = text;
            if (sameThemeData(themeState.activeData, parsed)) return;
            themeState.activeData = parsed;
            if (applyThemeDom(parsed)) themeState.version++;
            persist();
        } catch (e) {
            themeState.error = e instanceof Error ? e.message : "Failed to reload theme";
        }
    }
}

export function setAutoReload(on: boolean) {
    themeState.autoReload = on;
    persist();
    syncPoll();
}

// --- IndexedDB persistence for watched local FileSystemFileHandle ---
function openDb(): Promise<IDBDatabase | null> {
    return new Promise((resolve) => {
        try {
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => {
                if (!req.result.objectStoreNames.contains(DB_STORE)) {
                    req.result.createObjectStore(DB_STORE);
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        } catch {
            resolve(null);
        }
    });
}

async function saveHandle(handle: FileSystemFileHandle | null) {
    const db = await openDb();
    if (!db) return;
    try {
        await new Promise<void>((resolve) => {
            const tx = db.transaction(DB_STORE, "readwrite");
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
            tx.onabort = () => resolve();
            if (handle) tx.objectStore(DB_STORE).put(handle, HANDLE_KEY);
            else tx.objectStore(DB_STORE).delete(HANDLE_KEY);
        });
    } catch {
    } finally {
        db.close();
    }
}

async function loadHandle(): Promise<FileSystemFileHandle | null> {
    const db = await openDb();
    if (!db) return null;
    try {
        return await new Promise<FileSystemFileHandle | null>((resolve) => {
            const req = db.transaction(DB_STORE, "readonly").objectStore(DB_STORE).get(HANDLE_KEY);
            req.onsuccess = () => resolve((req.result as FileSystemFileHandle) ?? null);
            req.onerror = () => resolve(null);
        });
    } catch {
        return null;
    } finally {
        db.close();
    }
}

async function readWatchedFile(force = false) {
    if (!watchedHandle) return;
    try {
        const file = await watchedHandle.getFile();
        if (!force && file.lastModified === lastMtime) return;
        const text = await file.text();
        if (!force && text === lastJson) {
            lastMtime = file.lastModified;
            return;
        }
        const parsed = parseTheme(JSON.parse(text), "local");
        if (!parsed) throw new Error("Invalid theme JSON (check name & colors)");
        lastMtime = file.lastModified;
        lastJson = text;
        themeState.error = "";
        if (!force && themeState.activeId === "local" && sameThemeData(themeState.activeData, parsed)) {
            if (themeState.watchingName !== file.name) {
                themeState.watchingName = file.name;
                persist();
            }
            return;
        }
        themeState.activeId = "local";
        themeState.activeData = parsed;
        themeState.watchingName = file.name;
        if (applyThemeDom(parsed)) themeState.version++;
        persist();
    } catch (e) {
        themeState.error = e instanceof Error ? e.message : "Failed to read theme file";
    }
}

export const canWatchFile = () => typeof window !== "undefined" && "showOpenFilePicker" in window;

export async function watchLocalThemeFile() {
    themeState.error = "";
    try {
        const picker = (window as unknown as {
            showOpenFilePicker: (opts?: unknown) => Promise<FileSystemFileHandle[]>;
        }).showOpenFilePicker;
        const [handle] = await picker({
            multiple: false,
            types: [{ description: "Theme JSON", accept: { "application/json": [".json"] } }],
        });
        if (!handle) return;
        watchedHandle = handle;
        lastMtime = 0;
        await saveHandle(handle);
        await readWatchedFile(true);
        syncPoll();
    } catch (e) {
        // user cancelled picker
        if (e instanceof DOMException && e.name === "AbortError") return;
        themeState.error = e instanceof Error ? e.message : "Could not watch file";
    }
}

export async function importLocalThemeFile(file: File) {
    themeState.error = "";
    try {
        const text = await file.text();
        const parsed = parseTheme(JSON.parse(text), "local");
        if (!parsed) throw new Error("Invalid theme JSON (check name & colors)");
        watchedHandle = null;
        await saveHandle(null);
        lastJson = text;
        themeState.activeId = "local";
        themeState.activeData = parsed;
        themeState.watchingName = file.name;
        applyThemeDom(parsed);
        themeState.version++;
        persist();
        syncPoll();
    } catch (e) {
        themeState.error = e instanceof Error ? e.message : "Invalid theme JSON";
    }
}

export async function stopWatchingLocalFile() {
    watchedHandle = null;
    lastMtime = 0;
    themeState.watchingName = "";
    await saveHandle(null);
    if (themeState.activeId === "local") await selectTheme("default");
    else persist();
    syncPoll();
}

function syncPoll() {
    if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = undefined;
    }
    const shouldWatchLocal = themeState.activeId === "local" && !!watchedHandle;
    const shouldPollFolder =
        themeState.autoReload && themeState.activeId !== "default" && themeState.activeId !== "local";
    if (!shouldWatchLocal && !shouldPollFolder) return;
    pollTimer = setInterval(() => {
        if (document.hidden) return;
        if (shouldWatchLocal) void readWatchedFile(false);
        else void reloadThemes();
    }, shouldWatchLocal ? 1200 : 2000);
}

/** Called once on app mount to hydrate the themes list, handle, polling, and dev HMR. */
export async function initThemes() {
    await loadThemeIndex();
    const handle = themeState.activeId === "local" || !!themeState.watchingName ? await loadHandle() : null;
    if (handle) {
        try {
            const qp = await (
                handle as unknown as { queryPermission?: (opts: { mode: string }) => Promise<string> }
            ).queryPermission?.({ mode: "read" });
            if (qp === "granted") {
                watchedHandle = handle;
                if (themeState.activeId === "local") await readWatchedFile(false);
            }
        } catch {}
    }
    syncPoll();
    if (import.meta.hot) {
        import.meta.hot.on("glint:themes-updated", () => {
            void reloadThemes();
        });
    }
}
