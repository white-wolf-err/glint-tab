// Self-contained state for optional fork features (widgets, custom bangs, polish, clock variants).
// Persisted to localStorage so upstream storage.svelte.ts and chrome.storage.sync stay clean.

export type WidgetId = "notes" | "pomodoro" | "todo" | "worldClock";
export type WidgetPos =
    | "top-left"
    | "top-center"
    | "top-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right";

export type WidgetPlacement = { enabled: boolean; pos: WidgetPos; w?: number; h?: number };
export type TodoItem = { id: string; text: string; done: boolean };
export type WorldClockItem = { id: string; label: string; tz: string };
export type CustomBang = { trigger: string; service: string; url: string };
export type LogoSize = "sm" | "md" | "lg";
export type GreetingMode = "all" | "calm" | "custom";
export type ClockVariant = "minimal" | "bold" | "mono" | "analog";
export type ImageEngineId = "lens" | "bing" | "yandex" | "tineye";

export const IMAGE_ENGINES: Record<ImageEngineId, { name: string; short: string; byUrl: string; upload: string }> = {
    lens: {
        name: "Google Lens",
        short: "Lens",
        byUrl: "https://lens.google.com/uploadbyurl?url=%s",
        upload: "https://lens.google.com/",
    },
    bing: {
        name: "Bing Visual Search",
        short: "Bing",
        byUrl: "https://www.bing.com/images/search?view=detailv2&iss=sbi&form=SBIVSP&sbisrc=UrlPaste&q=imgurl:%s",
        upload: "https://www.bing.com/visualsearch",
    },
    yandex: {
        name: "Yandex Images",
        short: "Yandex",
        byUrl: "https://yandex.com/images/search?rpt=imageview&url=%s",
        upload: "https://yandex.com/images/",
    },
    tineye: {
        name: "TinEye",
        short: "TinEye",
        byUrl: "https://tineye.com/search?url=%s",
        upload: "https://tineye.com/",
    },
};

export const WIDGET_POSITIONS: readonly { value: WidgetPos; label: string }[] = [
    { value: "top-left", label: "Top left" },
    { value: "top-center", label: "Top center" },
    { value: "top-right", label: "Top right" },
    { value: "bottom-left", label: "Bottom left" },
    { value: "bottom-center", label: "Bottom center" },
    { value: "bottom-right", label: "Bottom right" },
] as const;

export const LOGO_SCALES: Record<LogoSize, number> = {
    sm: 0.85,
    md: 1,
    lg: 1.25,
};

export type ExtrasState = {
    widgets: Record<WidgetId, WidgetPlacement>;
    notesText: string;
    todos: TodoItem[];
    worldClocks: WorldClockItem[];
    customBangs: CustomBang[];
    logoSize: LogoSize;
    logoTint: string; // "" = default currentColor, "accent" = var(--primary), or hex
    greetingMode: GreetingMode;
    customGreeting: string;
    clockVariant: ClockVariant;
    aiMode: boolean;
    incognitoEngine: string;
    incognitoCustomEngine: string;
    imageSearchEngine: ImageEngineId;
};

const KEY = "shimmer-extras-v1";

const DEFAULTS: ExtrasState = {
    widgets: {
        notes: { enabled: false, pos: "bottom-left" },
        pomodoro: { enabled: false, pos: "top-right" },
        todo: { enabled: false, pos: "top-left" },
        worldClock: { enabled: false, pos: "bottom-right" },
    },
    notesText: "",
    todos: [],
    worldClocks: [
        { id: "utc", label: "UTC", tz: "UTC" },
        { id: "london", label: "London", tz: "Europe/London" },
        { id: "ny", label: "New York", tz: "America/New_York" },
        { id: "tokyo", label: "Tokyo", tz: "Asia/Tokyo" },
    ],
    customBangs: [],
    logoSize: "md",
    logoTint: "",
    greetingMode: "all",
    customGreeting: "",
    clockVariant: "minimal",
    aiMode: false,
    incognitoEngine: "duckduckgo",
    incognitoCustomEngine: "",
    imageSearchEngine: "lens",
};

const VALID_POS = new Set<string>(WIDGET_POSITIONS.map((p) => p.value));

function isSafeBangUrl(raw: string): boolean {
    if (!raw.includes("%s")) return false;
    try {
        const u = new URL(raw.replace("%s", "test"));
        return u.protocol === "https:" || u.protocol === "http:";
    } catch {
        return false;
    }
}

function loadExtras(): ExtrasState {
    try {
        const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<ExtrasState> | null;
        if (!raw || typeof raw !== "object") return structuredClone(DEFAULTS);
        const widgets = structuredClone(DEFAULTS.widgets);
        if (raw.widgets && typeof raw.widgets === "object") {
            for (const id of Object.keys(widgets) as WidgetId[]) {
                const entry = raw.widgets[id];
                if (!entry) continue;
                widgets[id] = {
                    enabled: entry.enabled === true,
                    pos: VALID_POS.has(entry.pos) ? entry.pos : widgets[id].pos,
                    w: typeof entry.w === "number" && Number.isFinite(entry.w) ? Math.min(620, Math.max(220, Math.round(entry.w))) : undefined,
                    h: typeof entry.h === "number" && Number.isFinite(entry.h) ? Math.min(600, Math.max(120, Math.round(entry.h))) : undefined,
                };
            }
        }
        return {
            widgets,
            notesText: typeof raw.notesText === "string" ? raw.notesText : "",
            todos: Array.isArray(raw.todos)
                ? raw.todos.filter(
                      (t): t is TodoItem =>
                          !!t && typeof t.id === "string" && typeof t.text === "string" && typeof t.done === "boolean",
                  )
                : [],
            worldClocks: Array.isArray(raw.worldClocks)
                ? raw.worldClocks.filter(
                      (c): c is WorldClockItem =>
                          !!c && typeof c.id === "string" && typeof c.label === "string" && typeof c.tz === "string",
                  )
                : structuredClone(DEFAULTS.worldClocks),
            customBangs: Array.isArray(raw.customBangs)
                ? raw.customBangs.filter(
                      (b): b is CustomBang =>
                          !!b &&
                          typeof b.trigger === "string" &&
                          typeof b.service === "string" &&
                          typeof b.url === "string" &&
                          isSafeBangUrl(b.url),
                  )
                : [],
            logoSize: raw.logoSize === "sm" || raw.logoSize === "lg" ? raw.logoSize : "md",
            logoTint: typeof raw.logoTint === "string" ? raw.logoTint : "",
            greetingMode: raw.greetingMode === "calm" || raw.greetingMode === "custom" ? raw.greetingMode : "all",
            customGreeting: typeof raw.customGreeting === "string" ? raw.customGreeting : "",
            clockVariant:
                raw.clockVariant === "bold" || raw.clockVariant === "mono" || raw.clockVariant === "analog"
                    ? raw.clockVariant
                    : "minimal",
            aiMode: raw.aiMode === true,
            incognitoEngine: typeof raw.incognitoEngine === "string" && raw.incognitoEngine ? raw.incognitoEngine : "duckduckgo",
            incognitoCustomEngine: typeof raw.incognitoCustomEngine === "string" ? raw.incognitoCustomEngine : "",
            imageSearchEngine:
                raw.imageSearchEngine && raw.imageSearchEngine in IMAGE_ENGINES ? raw.imageSearchEngine : "lens",
        };
    } catch {
        return structuredClone(DEFAULTS);
    }
}

export const extras = $state<ExtrasState>(loadExtras());

export function saveExtras() {
    try {
        localStorage.setItem(KEY, JSON.stringify($state.snapshot(extras)));
    } catch {}
}

export function resolveLogoTint(raw: string): string | null {
    if (!raw) return null;
    if (raw === "accent") return "var(--primary)";
    return /^#[0-9a-fA-F]{3,8}$/.test(raw) ? raw : null;
}

export function resolveCustomBangMatch(text: string): { url: string; service: string; siteOrigin: string } | null {
    if (!extras.customBangs.length) return null;
    const match = text.match(/(?:^|\s)!(\S+)(?:\s|$)/);
    if (!match) return null;
    const trigger = match[1].toLowerCase();
    const entry = extras.customBangs.find((b) => b.trigger.toLowerCase() === trigger);
    if (!entry) return null;
    const query = (text.slice(0, match.index ?? 0) + " " + text.slice((match.index ?? 0) + match[0].length)).trim();
    try {
        const target = entry.url.replace("%s", encodeURIComponent(query));
        const parsed = new URL(target);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
        return { url: parsed.toString(), service: entry.service || entry.trigger, siteOrigin: parsed.origin };
    } catch {
        return null;
    }
}

export function suggestCustomBangs(prefix: string): { trigger: string; service: string; origin: string }[] {
    const p = prefix.toLowerCase();
    return extras.customBangs
        .filter((b) => b.trigger.toLowerCase().startsWith(p))
        .map((b) => {
            let origin = "";
            try {
                origin = new URL(b.url.replace("%s", "")).origin;
            } catch {}
            return { trigger: b.trigger, service: b.service || b.trigger, origin };
        });
}

export function validateCustomBangUrl(raw: string): boolean {
    return isSafeBangUrl(raw.trim());
}

export function validateHttpUrl(raw: string): string | null {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    try {
        const u = new URL(trimmed);
        return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
    } catch {
        return null;
    }
}

export function inIncognitoContext(): boolean {
    try {
        return typeof chrome !== "undefined" && chrome.extension?.inIncognitoContext === true;
    } catch {
        return false;
    }
}

export function openSearchTarget(url: string, incognito: boolean, onError?: (msg: string) => void) {
    if (!incognito || inIncognitoContext()) {
        location.href = url;
        return;
    }
    if (typeof chrome !== "undefined" && chrome.windows?.create) {
        try {
            chrome.windows.create({ url, incognito: true }, () => {
                const err = chrome.runtime?.lastError?.message;
                if (err) onError?.(err);
            });
            return;
        } catch (e) {
            onError?.(e instanceof Error ? e.message : "Failed to open incognito window");
            return;
        }
    }
    window.open(url, "_blank", "noopener");
}
