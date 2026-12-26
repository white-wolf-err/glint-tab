// Self-contained state for optional fork features (widgets, custom bangs, polish, clock variants).
// Persisted to localStorage so upstream storage.svelte.ts and chrome.storage.sync stay clean.

export type WidgetId = "notes" | "pomodoro" | "todo";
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
export type AmbientEffect =
    | "none"
    | "aurora"
    | "snow"
    | "fog"
    | "waves"
    | "prism"
    | "bokeh"
    | "dust"
    | "petals"
    | "leaves"
    | "bubbles"
    | "rain"
    | "meteor";
export type EffectIntensity = "subtle" | "normal" | "rich" | "extra";
export type ImageEngineId = "lens" | "bing" | "yandex" | "tineye";
export type AiEngineId = "google" | "perplexity" | "chatgpt" | "duckai" | "claude" | "custom";
export type SearchActionId = "image" | "voice" | "ai" | "incognito";

export const AI_ENGINES: Record<
    Exclude<AiEngineId, "custom">,
    { name: string; short: string; url: string }
> = {
    google: {
        name: "Google AI Mode",
        short: "Google AI",
        url: "https://www.google.com/search?udm=50&q=%s",
    },
    perplexity: {
        name: "Perplexity",
        short: "Perplexity",
        url: "https://www.perplexity.ai/search?q=%s",
    },
    chatgpt: {
        name: "ChatGPT Search",
        short: "ChatGPT",
        url: "https://chatgpt.com/?q=%s&hints=search",
    },
    duckai: {
        name: "Duck.ai",
        short: "Duck.ai",
        url: "https://duckduckgo.com/?q=%s&ia=chat&bang=true",
    },
    claude: {
        name: "Claude",
        short: "Claude",
        url: "https://claude.ai/new?q=%s",
    },
};

export const SEARCH_ACTION_IDS: readonly SearchActionId[] = ["image", "voice", "ai", "incognito"] as const;

export type SearchActionsConfig = {
    order: SearchActionId[];
    enabled: Record<SearchActionId, boolean>;
};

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

export const DATE_FORMAT_PRESETS: readonly { value: string; label: string }[] = [
    { value: "", label: "Auto" },
    { value: "DDD, D MMM", label: "Sat, 26 Dec" },
    { value: "DDDD, MMM D", label: "Saturday, Dec 26" },
    { value: "DD/MM/YYYY", label: "26/12/2026" },
    { value: "MM/DD/YYYY", label: "12/26/2026" },
    { value: "YYYY-MM-DD", label: "2026-12-26" },
] as const;

/** Formats a Date with simple tokens (YYYY, YY, MMMM, MMM, MM, M, DDDD, DDD, DD, D). */
export function formatCustomDate(date: Date, pattern: string): string {
    const p = pattern.trim();
    if (!p) {
        return date.toLocaleDateString([], { weekday: "short", day: "numeric", month: "long" });
    }
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const tokens: Record<string, string> = {
        YYYY: String(y),
        YY: String(y).slice(-2),
        MMMM: date.toLocaleDateString([], { month: "long" }),
        MMM: date.toLocaleDateString([], { month: "short" }),
        MM: String(m).padStart(2, "0"),
        M: String(m),
        DDDD: date.toLocaleDateString([], { weekday: "long" }),
        DDD: date.toLocaleDateString([], { weekday: "short" }),
        DD: String(d).padStart(2, "0"),
        D: String(d),
    };
    return p.replace(/YYYY|YY|MMMM|MMM|MM|M|DDDD|DDD|DD|D/g, (tok) => tokens[tok] ?? tok);
}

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
    dateFormat: string;
    barFontSize: number;
    ambientEffect: AmbientEffect;
    effectIntensity: EffectIntensity;
    /** Glass transparency percentage (0 = solid, 100 = fully clear), or null for Auto. */
    glassTransparency: number | null;
    aiEngine: AiEngineId;
    aiCustomEngine: string;
    incognitoEngine: string;
    incognitoCustomEngine: string;
    imageSearchEngine: ImageEngineId;
    searchActions: SearchActionsConfig;
    /** Custom scrim opacity in 0–100, or null to use the automatic per-picture dim level. */
    wallpaperDimIntensity: number | null;
};

const KEY = "shimmer-extras-v1";

const DEFAULTS: ExtrasState = {
    widgets: {
        notes: { enabled: false, pos: "bottom-left" },
        pomodoro: { enabled: false, pos: "top-right" },
        todo: { enabled: false, pos: "top-left" },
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
    dateFormat: "",
    barFontSize: 14,
    ambientEffect: "none",
    effectIntensity: "normal",
    glassTransparency: null,
    aiEngine: "google",
    aiCustomEngine: "",
    incognitoEngine: "duckduckgo",
    incognitoCustomEngine: "",
    imageSearchEngine: "lens",
    searchActions: {
        order: [...SEARCH_ACTION_IDS],
        enabled: {
            image: false,
            voice: false,
            ai: false,
            incognito: false,
        },
    },
    wallpaperDimIntensity: null,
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

function normalizeExtras(raw: unknown): ExtrasState {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return structuredClone(DEFAULTS);
    const obj = raw as Partial<ExtrasState>;
    const widgets = structuredClone(DEFAULTS.widgets);
    if (obj.widgets && typeof obj.widgets === "object") {
        for (const id of Object.keys(widgets) as WidgetId[]) {
            const entry = obj.widgets[id];
            if (!entry) continue;
            widgets[id] = {
                enabled: entry.enabled === true,
                pos: VALID_POS.has(entry.pos) ? entry.pos : widgets[id].pos,
                w:
                    typeof entry.w === "number" && Number.isFinite(entry.w)
                        ? Math.min(620, Math.max(220, Math.round(entry.w)))
                        : undefined,
                h:
                    typeof entry.h === "number" && Number.isFinite(entry.h)
                        ? Math.min(600, Math.max(120, Math.round(entry.h)))
                        : undefined,
            };
        }
    }
    return {
        widgets,
        notesText: typeof obj.notesText === "string" ? obj.notesText : "",
        todos: Array.isArray(obj.todos)
            ? obj.todos.filter(
                  (t): t is TodoItem =>
                      !!t && typeof t.id === "string" && typeof t.text === "string" && typeof t.done === "boolean",
              )
            : [],
        worldClocks: Array.isArray(obj.worldClocks)
            ? obj.worldClocks.filter(
                  (c): c is WorldClockItem =>
                      !!c && typeof c.id === "string" && typeof c.label === "string" && typeof c.tz === "string",
              )
            : structuredClone(DEFAULTS.worldClocks),
        customBangs: Array.isArray(obj.customBangs)
            ? obj.customBangs.filter(
                  (b): b is CustomBang =>
                      !!b &&
                      typeof b.trigger === "string" &&
                      typeof b.service === "string" &&
                      typeof b.url === "string" &&
                      isSafeBangUrl(b.url),
              )
            : [],
        logoSize: obj.logoSize === "sm" || obj.logoSize === "lg" ? obj.logoSize : "md",
        logoTint: typeof obj.logoTint === "string" ? obj.logoTint : "",
        greetingMode: obj.greetingMode === "calm" || obj.greetingMode === "custom" ? obj.greetingMode : "all",
        customGreeting: typeof obj.customGreeting === "string" ? obj.customGreeting : "",
        clockVariant:
            obj.clockVariant === "bold" || obj.clockVariant === "mono" || obj.clockVariant === "analog"
                ? obj.clockVariant
                : "minimal",
        dateFormat: typeof obj.dateFormat === "string" ? obj.dateFormat.slice(0, 64) : "",
        barFontSize:
            typeof obj.barFontSize === "number" && Number.isFinite(obj.barFontSize)
                ? Math.min(28, Math.max(11, Math.round(obj.barFontSize)))
                : 14,
        ambientEffect:
            obj.ambientEffect === "aurora" ||
            obj.ambientEffect === "snow" ||
            obj.ambientEffect === "fog" ||
            obj.ambientEffect === "waves" ||
            obj.ambientEffect === "prism" ||
            obj.ambientEffect === "bokeh" ||
            obj.ambientEffect === "dust" ||
            obj.ambientEffect === "petals" ||
            obj.ambientEffect === "leaves" ||
            obj.ambientEffect === "bubbles" ||
            obj.ambientEffect === "rain" ||
            obj.ambientEffect === "meteor"
                ? obj.ambientEffect
                : "none",
        effectIntensity:
            obj.effectIntensity === "subtle" ||
            obj.effectIntensity === "rich" ||
            obj.effectIntensity === "extra"
                ? obj.effectIntensity
                : "normal",
        glassTransparency:
            typeof obj.glassTransparency === "number" && Number.isFinite(obj.glassTransparency)
                ? Math.min(100, Math.max(0, Math.round(obj.glassTransparency)))
                : null,
        aiEngine:
            obj.aiEngine === "custom" || (obj.aiEngine && obj.aiEngine in AI_ENGINES)
                ? obj.aiEngine
                : "google",
        aiCustomEngine: typeof obj.aiCustomEngine === "string" ? obj.aiCustomEngine : "",
        incognitoEngine:
            typeof obj.incognitoEngine === "string" && obj.incognitoEngine ? obj.incognitoEngine : "duckduckgo",
        incognitoCustomEngine: typeof obj.incognitoCustomEngine === "string" ? obj.incognitoCustomEngine : "",
        imageSearchEngine:
            obj.imageSearchEngine && obj.imageSearchEngine in IMAGE_ENGINES ? obj.imageSearchEngine : "lens",
        searchActions: normalizeSearchActions(obj.searchActions),
        wallpaperDimIntensity:
            typeof obj.wallpaperDimIntensity === "number" && Number.isFinite(obj.wallpaperDimIntensity)
                ? Math.min(100, Math.max(0, Math.round(obj.wallpaperDimIntensity)))
                : null,
    };
}

const VALID_SEARCH_ACTIONS = new Set<string>(SEARCH_ACTION_IDS);

function normalizeSearchActions(raw: unknown): SearchActionsConfig {
    const enabled = structuredClone(DEFAULTS.searchActions.enabled);
    const order: SearchActionId[] = [];
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
        const cfg = raw as Partial<SearchActionsConfig>;
        if (Array.isArray(cfg.order)) {
            for (const id of cfg.order) {
                if (typeof id === "string" && VALID_SEARCH_ACTIONS.has(id) && !order.includes(id as SearchActionId)) {
                    order.push(id as SearchActionId);
                }
            }
        }
        if (cfg.enabled && typeof cfg.enabled === "object" && !Array.isArray(cfg.enabled)) {
            for (const id of SEARCH_ACTION_IDS) {
                if ((cfg.enabled as Partial<Record<SearchActionId, unknown>>)[id] === true) {
                    enabled[id] = true;
                }
            }
        }
    }
    for (const id of SEARCH_ACTION_IDS) {
        if (!order.includes(id)) order.push(id);
    }
    return { order, enabled };
}

function loadExtras(): ExtrasState {
    try {
        return normalizeExtras(JSON.parse(localStorage.getItem(KEY) ?? "null"));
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

/** Replaces extras state from an imported backup after full field validation. */
export function replaceExtras(raw: unknown) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    Object.assign(extras, normalizeExtras(raw));
    saveExtras();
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

/** Builds a validated http(s) URL for the selected AI provider, or null if a custom template is invalid. */
export function resolveAiSearchUrl(query: string): string | null {
    const template =
        extras.aiEngine === "custom"
            ? extras.aiCustomEngine.trim()
            : AI_ENGINES[extras.aiEngine].url;
    if (!isSafeBangUrl(template)) return null;
    try {
        const parsed = new URL(template.replace("%s", encodeURIComponent(query)));
        return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
    } catch {
        return null;
    }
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
