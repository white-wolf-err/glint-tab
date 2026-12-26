# Reference

Hand-written entries for every public export in `helium-newtab/src/brand/` and `helium-newtab/src/extras/`, key touched Upstream exports, configuration files, storage keys, and scripts. Each export entry's anchor matches its exact symbol name and links back to its concept in [Learn](learn.md).

---

## `helium-newtab/src/brand/brands.ts`

### BrowserId

```ts
export type BrowserId =
    | "helium" | "brave" | "brave-origin" | "chrome" | "chromium" | "edge"
    | "vivaldi" | "opera" | "opera-gx" | "arc"
    | "linux" | "freebsd" | "windows" | "macos" | "android"
    | "arch" | "debian" | "ubuntu" | "cachyos";
```

Union of all 19 built-in **brand preset** identifiers (10 Chromium browsers + 9 OS/distro marks). Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### BrowserLogoSetting

```ts
export type BrowserLogoSetting = "auto" | BrowserId | "custom";
```

Persisted value of `settings.browserLogo` in [`Settings`](reference.md#settings). `"auto"` triggers detection; `"custom"` displays the uploaded logo when available. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### LogoStyle

```ts
export type LogoStyle = "mono" | "color";
```

Persisted value of `settings.logoStyle`. `"mono"` uses `currentColor` paths; `"color"` uses bundled full-color SVGs when `hasColor` is `true`. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### FaviconMode

```ts
export type FaviconMode = "match" | "custom";
```

Persisted value of `settings.faviconMode`. `"match"` mirrors the active logo; `"custom"` uses the separate uploaded favicon image. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### BrowserMeta

```ts
export type BrowserMeta = {
    id: BrowserId;
    name: string;
    shortName: string;
    hasColor: boolean;
    group: "browser" | "os";
};
```

Metadata record describing one preset inside [`BROWSER_LIST`](reference.md#browser_list). Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### BROWSER_LIST

```ts
export const BROWSER_LIST: readonly BrowserMeta[];
```

Ordered catalog of all 19 built-in presets (`10` browsers with `group: "browser"`, `9` OS/distros with `group: "os"`). Only `macos` has `hasColor: false`. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### BROWSER_IDS

```ts
export const BROWSER_IDS: readonly BrowserId[];
```

Derived array of valid [`BrowserId`](reference.md#browserid) strings used by [`normalize`](reference.md#normalize) when validating saved settings. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### getBrowserMeta

```ts
export function getBrowserMeta(id: BrowserId): BrowserMeta;
```

Looks up metadata for `id` in an internal `Map`, falling back to `BROWSER_LIST[0]` (`helium`) if missing. Never throws. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### detectBrowserSync

```ts
export function detectBrowserSync(): BrowserId;
```

Synchronously detects the current Chromium browser from `navigator.userAgentData.brands` (most specific first) and `navigator.userAgent` token fallbacks. Returns `"helium"` when `navigator` is undefined or no token matches; returns `"chrome"` for generic Chromium forks that spoof Chrome. Never throws. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### detectBrowserAsync

```ts
export async function detectBrowserAsync(): Promise<BrowserId>;
```

Refines [`detectBrowserSync`](reference.md#detectbrowsersync) by calling `navigator.brave.isBrave()` once (caching the boolean result and swallowing errors) before running detection again. Never rejects. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### resolveBrowserId

```ts
export function resolveBrowserId(
    setting: BrowserLogoSetting,
    detected: BrowserId,
    hasCustomLogo: boolean,
): BrowserId | "custom";
```

Computes the **effective logo** from the saved setting without overwriting `"auto"`. Returns `detected` when `setting === "auto"`, when `setting === "custom"` with no uploaded logo, or when `setting` is unknown. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### encodeSvgDataUrl

```ts
export function encodeSvgDataUrl(svg: string): string;
```

Returns `` `data:image/svg+xml,${encodeURIComponent(svg)}` `` for safe inline SVG usage in `<img>`, `<link rel="icon">`, and CSS `url("...")`. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### isSafeDataImage

```ts
export const isSafeDataImage: (s: unknown) => s is string;
```

Type guard validating that `s` is a string matching `SAFE_DATA_IMAGE_RE`: base64 `png`, `jpg`/`jpeg`, `webp`, `gif`, `x-icon`, `vnd.microsoft.icon`, `svg+xml`, or URI-encoded `svg+xml`. Rejects malformed strings, non-strings, and unsafe schemes. Concept: [Security, provenance, and licensing](learn.md#security-provenance-and-licensing).

### buildFaviconDataUrl

```ts
export function buildFaviconDataUrl(id: BrowserId, style: LogoStyle): string | null;
```

Builds the `<link rel="icon">` SVG data URL for `id` and `style`. Returns `null` for `helium` + `"mono"` so `./favicon.svg` is reused directly. In `"mono"` mode, embeds a `prefers-color-scheme: dark` `<style>` rule switching fill between `#0d1c64` and `#e3e6f2`. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

---

## `helium-newtab/src/brand/brandIcons.ts`

### MonoIconDef

```ts
export type MonoIconDef = { viewBox: string; d: string };
```

Single-path vector definition rendered with `fill="currentColor"` in monochrome logo mode. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### MONO_ICONS

```ts
export const MONO_ICONS: Record<BrowserId, MonoIconDef>;
```

Complete map of monochrome icon definitions for every [`BrowserId`](reference.md#browserid). Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### COLOR_SVG_STRINGS

```ts
export const COLOR_SVG_STRINGS: Partial<Record<BrowserId, string>>;
```

Locally bundled, sanitized full-color SVG strings keyed by [`BrowserId`](reference.md#browserid) (omits `macos`, which is monochrome only). Reused by `engineIcons.svelte.ts` for Brave's search engine icon. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### COLOR_SVG_ASPECT

```ts
export const COLOR_SVG_ASPECT: Partial<Record<BrowserId, string>>;
```

Optional CSS aspect-ratio hints for non-square full-color SVGs so marks scale without distortion. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

---

## `helium-newtab/src/brand/customBrand.svelte.ts`

### BrandImageKind

```ts
export type BrandImageKind = "logo" | "favicon";
```

Slot identifier for custom brand uploads (`brand:logo` vs `brand:favicon`). Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### readLs

```ts
export function readLs(key: string): string | null;
```

Safe wrapper around `localStorage.getItem(key)` that returns `null` if storage is unavailable or throws. Shared with `engineIcons.svelte.ts`. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### writeLs

```ts
export function writeLs(key: string, value: string | null): void;
```

Safe wrapper around `localStorage.setItem` / `removeItem` (removes the key when `value === null`), ignoring quota or privacy errors. Shared with `engineIcons.svelte.ts`. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### idbRun

```ts
export async function idbRun<T>(
    mode: IDBTransactionMode,
    work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T>;
```

Opens IndexedDB `"shimmer-tab"` (v1, store `"kv"`), runs one object-store request in `mode`, resolves with `req.result`, rejects on IndexedDB error, and closes the DB in `finally`. Shared with `engineIcons.svelte.ts`. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### idbGetMany

```ts
export async function idbGetMany(keys: readonly string[]): Promise<(unknown | undefined)[]>;
```

Reads all `keys` from IndexedDB `"shimmer-tab"` (`"kv"`) inside a single `readonly` transaction, returning results in input order (or `[]` when `keys` is empty), and closes the DB in `finally`. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### brandState

```ts
export const brandState: {
    id: BrowserId | "custom";
    style: LogoStyle;
    customLogo: string | null;
    customFavicon: string | null;
    hasCustomLogo: boolean;
    hasCustomFavicon: boolean;
    detected: BrowserId;
};
```

Reactive Svelte `$state` initialized synchronously from cached [`Settings`](reference.md#settings), [`detectBrowserSync`](reference.md#detectbrowsersync), and gated `localStorage` mirrors (`brand-logo-mirror` only when `browserLogo === "custom"`; `brand-favicon-mirror` only when `faviconMode === "custom"`). Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### applyCachedFavicon

```ts
export function applyCachedFavicon(): void;
```

Synchronous frame-0 helper called from `helium-newtab/src/main.ts` before mounting Svelte. Reuses `brandState.customFavicon` (when `faviconMode === "custom"`), `brandState.customLogo` (when `browserLogo === "custom"`), or `localStorage["brand-favicon-href"]`, applying it only if [`isSafeDataImage`](reference.md#issafedataimage) passes. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### syncBrandState

```ts
export function syncBrandState(settings: Pick<Settings, "browserLogo" | "logoStyle">): void;
```

Keeps `brandState.id` and `brandState.style` synchronized with current settings, `brandState.detected`, and `brandState.hasCustomLogo`. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### applyFavicon

```ts
export function applyFavicon(
    settings: Pick<Settings, "browserLogo" | "logoStyle" | "faviconMode">,
): void;
```

Updates `<link rel="icon">` (skipping redundant writes via `lastFaviconHref`) and mirrors compact built-in favicon data URLs into `brand-favicon-href` without duplicating payloads already mirrored in `brand-logo-mirror` or `brand-favicon-mirror`. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### initBrand

```ts
export async function initBrand(): Promise<void>;
```

Runs once on app mount: loads `brand:logo` and `brand:favicon` via one [`idbGetMany`](reference.md#idbgetmany) call (guarding against races via revision counters), refreshes mirrors, and calls [`detectBrowserAsync`](reference.md#detectbrowserasync). Never rejects. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### ImageUploadOptions

```ts
export type ImageUploadOptions = {
    maxPx: number;
    square?: boolean;
    webpFallback?: boolean;
};
```

Resize and encoding options for [`processImageUpload`](reference.md#processimageupload). `square: true` centers the image inside a square PNG canvas; `webpFallback: true` switches PNGs over 256 KB to WebP (`0.92`) when smaller. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### processImageUpload

```ts
export async function processImageUpload(
    file: File,
    opts: ImageUploadOptions,
): Promise<{ dataUrl?: string; error?: string }>;
```

Validates MIME/extension (`png`, `jpg`/`jpeg`, `webp`, `svg`, `ico`, `gif`), rejects empty files and files over 2 MB, keeps SVGs ≤64 KB as base64 data URLs (after `<svg` tag check and image decode), preserves animated GIFs, rasterizes other images via canvas (with ≤128 KB raw fallback and ICO MIME normalization), and validates output with [`isSafeDataImage`](reference.md#issafedataimage). Returns `{ error }` localized via `t(...)` on failure. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### setCustomImage

```ts
export async function setCustomImage(kind: BrandImageKind, file: File): Promise<string | null>;
```

Calls [`processImageUpload`](reference.md#processimageupload) (`maxPx: 512, webpFallback: true` for `"logo"`; `maxPx: 128, square: true` for `"favicon"`), stores the result in IndexedDB `"shimmer-tab"` (`brand:logo` or `brand:favicon`), updates [`brandState`](reference.md#brandstate) and mirrors (still applies in memory if IDB write fails). Returns an error message or `null` on success. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### restoreCustomImage

```ts
export async function restoreCustomImage(kind: BrandImageKind, raw: unknown): Promise<void>;
```

Restores a custom logo or favicon data URL from an imported backup after strict [`isSafeDataImage`](reference.md#issafedataimage) validation (or leaves invalid values untouched). Updates [`brandState`](reference.md#brandstate), its `localStorage` mirror, and IndexedDB `"shimmer-tab"`. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### brandImages

```ts
export const brandImages: () => { logo: string | null; favicon: string | null };
```

Returns the active custom logo and favicon data URLs for inclusion in Upstream v2 backups (`backup.svelte.ts`). Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### restoreBrandImages

```ts
export async function restoreBrandImages(raw: unknown): Promise<void>;
```

Validates and restores `{ logo, favicon }` payloads from an imported v2 backup into IndexedDB `"shimmer-tab"`, [`brandState`](reference.md#brandstate), and mirror storage. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### removeCustomImage

```ts
export function removeCustomImage(kind: BrandImageKind): () => void;
```

Clears the custom image from [`brandState`](reference.md#brandstate), its `localStorage` mirror, and IndexedDB. Returns an undo callback that restores the previous image if no newer upload superseded it. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

---

## `helium-newtab/src/extras/engineIcons.svelte.ts`

### EngineIconKind

```ts
export type EngineIconKind = "normal" | "incognito";
```

Slot identifier for custom search engine icon uploads (`engine:icon` vs `engine:incognitoIcon`). Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### engineIcons

```ts
export const engineIcons: Record<EngineIconKind, string | null>;
```

Reactive Svelte `$state` initialized synchronously from `engine-icon-mirror` / `engine-incognito-icon-mirror` only when the corresponding `custom` engine mode is active. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### resolveEngineIconSrc

```ts
export function resolveEngineIconSrc(
    engine: string,
    incognito?: boolean,
    hasIncognitoCustomUrl?: boolean,
): string | null;
```

Returns the bundled SVG data URL for built-in engines (`google`, `duckduckgo`, `bing`, `brave`, `ecosia`, `startpage`), `null` for `""` or `"browser"` (shows the generic magnifying lens), or the appropriate custom slot for `"custom"` (falling back from incognito to normal only when `hasIncognitoCustomUrl` is `false`). Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### initEngineIcons

```ts
export async function initEngineIcons(): Promise<void>;
```

Runs once on app mount: reads `engine:icon` and `engine:incognitoIcon` in one [`idbGetMany`](reference.md#idbgetmany) transaction, validates with [`isSafeDataImage`](reference.md#issafedataimage), and refreshes mirrors. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### setEngineIcon

```ts
export async function setEngineIcon(kind: EngineIconKind, file: File): Promise<string | null>;
```

Processes `file` with [`processImageUpload`](reference.md#processimageupload) (`{ maxPx: 128, square: true }`), saves to IndexedDB, updates [`engineIcons`](reference.md#engineicons) and its 200 KB mirror. Returns an error message or `null` on success. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### restoreEngineIcon

```ts
export async function restoreEngineIcon(kind: EngineIconKind, raw: unknown): Promise<void>;
```

Restores a custom search engine icon data URL from an imported backup after strict [`isSafeDataImage`](reference.md#issafedataimage) validation (or clears the slot when `raw === null`). Non-null invalid values are ignored without overwriting existing media. Updates [`engineIcons`](reference.md#engineicons), its `localStorage` mirror, and IndexedDB `"shimmer-tab"`. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### removeEngineIcon

```ts
export function removeEngineIcon(kind: EngineIconKind): () => void;
```

Clears the engine icon slot from state, mirror, and IndexedDB. Returns an undo callback guarded by revision counters. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

---

## `helium-newtab/src/extras/extrasState.svelte.ts`

### WidgetId

```ts
export type WidgetId = "notes" | "pomodoro" | "todo";
```

Identifiers for the 4 optional corner widgets. Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### WidgetPos

```ts
export type WidgetPos =
    | "top-left" | "top-center" | "top-right"
    | "bottom-left" | "bottom-center" | "bottom-right";
```

Screen-corner anchor position for a widget. Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### WidgetPlacement

```ts
export type WidgetPlacement = { enabled: boolean; pos: WidgetPos; w?: number; h?: number };
```

Toggle, corner position, and optional resized dimensions (clamped to `w: 220–620`, `h: 120–600` on load). Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### TodoItem

```ts
export type TodoItem = { id: string; text: string; done: boolean };
```

Single checklist item in `extras.todos`. Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### WorldClockItem

```ts
export type WorldClockItem = { id: string; label: string; tz: string };
```

Single IANA time zone row in `extras.worldClocks` (defaults: UTC, London, New York, Tokyo). Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### CustomBang

```ts
export type CustomBang = { trigger: string; service: string; url: string };
```

User-defined `!trigger` shortcut whose `url` must include `%s` and use `http:` or `https:`. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### LogoSize

```ts
export type LogoSize = "sm" | "md" | "lg";
```

Hero logo scale key mapped by [`LOGO_SCALES`](reference.md#logo_scales). Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### GreetingMode

```ts
export type GreetingMode = "all" | "calm" | "custom";
```

Controls which greeting lines display next to the logo (`"custom"` renders `extras.customGreeting`). Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### ClockVariant

```ts
export type ClockVariant = "minimal" | "bold" | "mono" | "analog";
```

Visual style variant rendered by `ClockFace.svelte`. Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### AmbientEffect

```ts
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
```

Optional ambient overlay rendered by `AmbientEffects.svelte` (`none` by default). Concept: [Internationalization, accessibility, and motion](learn.md#localization-accessibility-and-motion).

### EffectIntensity

```ts
export type EffectIntensity = "subtle" | "normal" | "rich" | "extra";
```

Density and opacity multiplier for `extras.ambientEffect`. Concept: [Internationalization, accessibility, and motion](learn.md#localization-accessibility-and-motion).

### ImageEngineId

```ts
export type ImageEngineId = "lens" | "bing" | "yandex" | "tineye";
```

Reverse image search provider ID key for [`IMAGE_ENGINES`](reference.md#image_engines). Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### AiEngineId

```ts
export type AiEngineId = "google" | "perplexity" | "chatgpt" | "duckai" | "claude" | "custom";
```

AI search provider ID key for [`AI_ENGINES`](reference.md#ai_engines) (or a custom `%s` template stored in `extras.aiCustomEngine`). Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### AI_ENGINES

```ts
export const AI_ENGINES: Record<
    Exclude<AiEngineId, "custom">,
    { name: string; short: string; url: string }
>;
```

Provider templates for Google AI Mode (`udm=50`), Perplexity, ChatGPT Search (`hints=search`), Duck.ai, and Claude. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### SearchActionId

```ts
export type SearchActionId = "image" | "voice" | "ai" | "incognito";
```

ID union for the optional right-side search bar action buttons (`SearchActionIcon.svelte`). Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### SEARCH_ACTION_IDS

```ts
export const SEARCH_ACTION_IDS: readonly SearchActionId[];
```

Default button order (`["image", "voice", "ai", "incognito"]`) used to normalize missing/new entries inside [`SearchActionsConfig`](reference.md#searchactionsconfig). Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### SearchActionsConfig

```ts
export type SearchActionsConfig = {
    order: SearchActionId[];
    enabled: Record<SearchActionId, boolean>;
};
```

Order and visibility flags for search bar action buttons; all entries default to `false` (hidden). Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### IMAGE_ENGINES

```ts
export const IMAGE_ENGINES: Record<
    ImageEngineId,
    { name: string; short: string; byUrl: string; upload: string }
>;
```

Provider templates for Google Lens, Bing Visual Search, Yandex Images, and TinEye (`byUrl` accepts `%s`; `upload` opens the provider's upload page). Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### WIDGET_POSITIONS

```ts
export const WIDGET_POSITIONS: readonly { value: WidgetPos; label: string }[];
```

Ordered selector options for widget anchor positions. Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### LOGO_SCALES

```ts
export const LOGO_SCALES: Record<LogoSize, number>;
```

CSS scale multipliers: `{ sm: 0.85, md: 1, lg: 1.25 }`. Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### ExtrasState

```ts
export type ExtrasState = {
    widgets: Record<WidgetId, WidgetPlacement>;
    notesText: string;
    todos: TodoItem[];
    worldClocks: WorldClockItem[];
    customBangs: CustomBang[];
    logoSize: LogoSize;
    logoTint: string;
    greetingMode: GreetingMode;
    customGreeting: string;
    clockVariant: ClockVariant;
    dateFormat: string;
    barFontSize: number;
    ambientEffect: AmbientEffect;
    effectIntensity: EffectIntensity;
    glassTransparency: number | null;
    aiEngine: AiEngineId;
    aiCustomEngine: string;
    incognitoEngine: string;
    incognitoCustomEngine: string;
    imageSearchEngine: ImageEngineId;
    searchActions: SearchActionsConfig;
    wallpaperDimIntensity: number | null;
};
```

Full schema persisted inside `localStorage["shimmer-extras-v1"]`. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### extras

```ts
export const extras: ExtrasState;
```

Reactive Svelte `$state` loaded synchronously from `localStorage["shimmer-extras-v1"]` with per-field validation and defaults (all widgets off, all search bar buttons hidden, `aiEngine: "google"`, `incognitoEngine: "duckduckgo"`, `imageSearchEngine: "lens"`). Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### saveExtras

```ts
export function saveExtras(): void;
```

Snapshots [`extras`](reference.md#extras) and writes JSON to `localStorage["shimmer-extras-v1"]`, ignoring storage errors. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### replaceExtras

```ts
export function replaceExtras(raw: unknown): void;
```

Validates `raw` through `normalizeExtras()` (dropping unsafe bang URLs, clamping widget sizes, defaulting invalid enums), replaces reactive [`extras`](reference.md#extras), and persists to `localStorage["shimmer-extras-v1"]`. No-ops on non-object inputs. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### formatCustomDate

```ts
export function formatCustomDate(date: Date, pattern: string): string;
```

Formats the top-bar date with `YYYY`, `YY`, `MMMM`, `MMM`, `MM`, `M`, `DDDD`, `DDD`, `DD`, and `D` tokens (empty pattern uses the locale default). Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### DATE_FORMAT_PRESETS

```ts
export const DATE_FORMAT_PRESETS: readonly { value: string; label: string }[];
```

Built-in presets shown in **Settings → Date and time** alongside the custom pattern input. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### resolveLogoTint

```ts
export function resolveLogoTint(raw: string): string | null;
```

Returns `null` for `""` (use default `currentColor`), `"var(--primary)"` for `"accent"`, a validated `#hex` color (`3–8` hex digits), or `null` otherwise. Concept: [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette).

### resolveCustomBangMatch

```ts
export function resolveCustomBangMatch(
    text: string,
): { url: string; service: string; siteOrigin: string } | null;
```

Matches the first `!trigger` token in `text` case-insensitively against `extras.customBangs`, encodes the remaining query into `%s`, validates `http:` / `https:`, and returns the resolved target or `null`. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### suggestCustomBangs

```ts
export function suggestCustomBangs(
    prefix: string,
): { trigger: string; service: string; origin: string }[];
```

Returns custom bang suggestions whose trigger starts with `prefix` (case-insensitive), merged ahead of Upstream suggestions in `bangs.svelte.ts`. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### validateCustomBangUrl

```ts
export function validateCustomBangUrl(raw: string): boolean;
```

Returns `true` only when `raw.trim()` includes `%s` and parses as an `http:` or `https:` URL with `%s` substituted. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### resolveAiSearchUrl

```ts
export function resolveAiSearchUrl(query: string): string | null;
```

Builds a validated `http:` / `https:` URL for the active `extras.aiEngine` ([`AI_ENGINES`](reference.md#ai_engines) template or `extras.aiCustomEngine`), returning `null` if a custom template is missing `%s` or uses a non-HTTP scheme. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### validateHttpUrl

```ts
export function validateHttpUrl(raw: string): string | null;
```

Trims and validates `raw` as an `http:` or `https:` URL, returning the normalized `URL.toString()` or `null`. Concept: [Security, provenance, and licensing](learn.md#security-provenance-and-licensing).

### inIncognitoContext

```ts
export function inIncognitoContext(): boolean;
```

Returns `true` when `chrome.extension.inIncognitoContext === true`; safely returns `false` on web builds or errors. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### openSearchTarget

```ts
export function openSearchTarget(
    url: string,
    incognito: boolean,
    onError?: (msg: string) => void,
): void;
```

Navigates the current tab when `!incognito` or already in incognito; otherwise calls `chrome.windows.create({ url, incognito: true })` (reporting `chrome.runtime.lastError` via `onError`) or falls back to `window.open(url, "_blank", "noopener")` in web builds. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

---

## `helium-newtab/src/extras/voiceSearch.ts`

### VoiceSession

```ts
export type VoiceSession = {
    stop: () => void;
    abort: () => void;
};
```

Handle returned by [`startVoiceSearch`](reference.md#startvoicesearch) to stop recognition gracefully or abort without running a search. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### VoiceCallbacks

```ts
export type VoiceCallbacks = {
    lang?: string;
    onInterim: (text: string) => void;
    onFinal: (text: string) => void;
    onError: (code: string) => void;
    onEnd: () => void;
};
```

Event callbacks passed to [`startVoiceSearch`](reference.md#startvoicesearch) for streaming transcripts, errors, and lifecycle cleanup. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### isVoiceSearchSupported

```ts
export const isVoiceSearchSupported: () => boolean;
```

Returns `true` when `window.SpeechRecognition` or `window.webkitSpeechRecognition` is available. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

### startVoiceSearch

```ts
export function startVoiceSearch(cb: VoiceCallbacks): VoiceSession | null;
```

Starts a single-utterance Web Speech API session using `cb.lang` (default `navigator.language`). Automatically prefers `processLocally: true` when `SpeechRecognition.available()` reports an installed on-device language pack (with `en-US` fallback for English locales), ignores `"aborted"` errors, and returns `null` if the API is unavailable. Concept: [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes).

---

## `helium-newtab/src/extras/themes.svelte.ts`

### ALLOWED_VARS

```ts
export const ALLOWED_VARS: readonly [
    "--bg-surface", "--background", "--primary", "--secondary", "--tertiary", "--white",
    "--helium-blue", "--helium-blue-hover", "--helium-blue-press", "--helium-elevated",
    "--tooltip-bg", "--bg-gradient-start", "--bg-gradient-end",
    "--stars-top", "--stars-bottom", "--star-color",
];
```

Exact 16 CSS custom properties accepted inside theme JSON files. Unknown keys are silently dropped by [`parseTheme`](reference.md#parsetheme). Concept: [Theme system](learn.md#theme-system).

### ThemeMeta

```ts
export type ThemeMeta = {
    id: string;
    file: string;
    name: string;
    author?: string;
    scheme: "dark" | "light";
    preview: { bg: string; primary: string; accent: string; gradStart: string; gradEnd: string };
};
```

Index entry generated by `bundleThemes()` inside `themes/index.json`. Concept: [Theme system](learn.md#theme-system).

### ThemeData

```ts
export type ThemeData = {
    id: string;
    name: string;
    author?: string;
    scheme: "dark" | "light";
    colors: Record<string, string>;
};
```

Validated runtime theme payload applied to `document.documentElement`. Concept: [Theme system](learn.md#theme-system).

### SavedThemePrefs

```ts
export type SavedThemePrefs = {
    activeId: string;
    autoReload: boolean;
    activeData: ThemeData | null;
    watchingName: string;
};
```

JSON-serializable snapshot shape stored inside `localStorage["shimmer-theme-active-v1"]` and embedded under `theme` in Glint Tab backup exports. Concept: [Theme system](learn.md#theme-system).

### parseTheme

```ts
export function parseTheme(raw: unknown, id: string): ThemeData | null;
```

Validates `raw` (`name` non-empty string, `colors` object), filters keys against [`ALLOWED_VARS`](reference.md#allowed_vars), checks each value against `SAFE_COLOR_RE` (`#rgb`/`#rrggbb`/`#rrggbbaa`, `rgb()`, `rgba()`, `hsl()`, `hsla()`), defaults `scheme` to `"dark"` unless `"light"`, and returns `null` if zero valid colors survive. Concept: [Theme system](learn.md#theme-system).

### themeState

```ts
export const themeState: {
    list: ThemeMeta[];
    activeId: string;
    activeData: ThemeData | null;
    autoReload: boolean;
    watchingName: string;
    error: string;
    version: number;
};
```

Reactive Svelte `$state` initialized synchronously from `localStorage["shimmer-theme-active-v1"]`. `version` increments on every applied change so Prism's `<GradientShimmer>` re-keys cleanly. Concept: [Theme system](learn.md#theme-system).

### snapshotThemePrefs

```ts
export function snapshotThemePrefs(): SavedThemePrefs;
```

Returns a plain JSON-serializable snapshot of the active theme preferences for `localStorage` persistence and backup exports. Concept: [Theme system](learn.md#theme-system).

### applyImportedThemePrefs

```ts
export function applyImportedThemePrefs(raw: unknown): void;
```

Validates `raw` through [`parseTheme`](reference.md#parsetheme), clears any previously watched file handle, applies the theme (or clears CSS variables when `activeId === "default"`), bumps `themeState.version`, persists to `localStorage`, and restarts polling. No-ops on non-object inputs. Concept: [Theme system](learn.md#theme-system).

### applyCachedTheme

```ts
export function applyCachedTheme(): void;
```

Synchronously applies `themeState.activeData` to `document.documentElement` before Svelte mounts so new tabs never flash default colors. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### reapplyActiveTheme

```ts
export function reapplyActiveTheme(): void;
```

Re-applies `themeState.activeData` after Upstream scheme changes or `App.svelte` theme effects so custom theme CSS variables retain precedence. Concept: [Theme system](learn.md#theme-system).

### loadThemeIndex

```ts
export async function loadThemeIndex(): Promise<ThemeMeta[]>;
```

Fetches `./themes/index.json` with `cache: "no-store"`, updates `themeState.list`, and returns it (silently keeping the previous list on failure). Concept: [Theme system](learn.md#theme-system).

### selectTheme

```ts
export async function selectTheme(id: string): Promise<void>;
```

Selects `"default"` (clears CSS vars and restores Upstream coloring) or fetches `./themes/<file>` with `cache: "no-store"`, parses via [`parseTheme`](reference.md#parsetheme), applies to DOM, persists to `localStorage`, and restarts polling if needed. Sets `themeState.error` on fetch or parse failure. Concept: [Theme system](learn.md#theme-system).

### reloadThemes

```ts
export async function reloadThemes(): Promise<void>;
```

Refreshes `./themes/index.json`, then re-reads either the watched local file (when `activeId === "local"`) or the active folder theme JSON (applying only if raw text changed). Sets `themeState.error` on failure. Concept: [Theme system](learn.md#theme-system).

### setAutoReload

```ts
export function setAutoReload(on: boolean): void;
```

Toggles 2-second folder polling (`cache: "no-store"`, skipped while `document.hidden`), persists the preference, and syncs the poll timer. Concept: [Theme system](learn.md#theme-system).

### canWatchFile

```ts
export const canWatchFile: () => boolean;
```

Returns `true` when `window.showOpenFilePicker` (File System Access API) is available in the current browser context. Concept: [Theme system](learn.md#theme-system).

### watchLocalThemeFile

```ts
export async function watchLocalThemeFile(): Promise<void>;
```

Opens a `.json` file picker via `showOpenFilePicker`, saves the handle in IndexedDB `"shimmer-themes-db"`, reads and applies the theme, and starts 1.2-second visible polling. Ignores user cancellation (`AbortError`); sets `themeState.error` on other errors. Concept: [Theme system](learn.md#theme-system).

### importLocalThemeFile

```ts
export async function importLocalThemeFile(file: File): Promise<void>;
```

Fallback for browsers without File System Access: parses `file` with [`parseTheme`](reference.md#parsetheme), clears any saved watched handle, applies the theme as `activeId: "local"`, and persists it. Sets `themeState.error` on invalid JSON or schema. Concept: [Theme system](learn.md#theme-system).

### stopWatchingLocalFile

```ts
export async function stopWatchingLocalFile(): Promise<void>;
```

Clears the in-memory and IndexedDB watched handle and `watchingName`, resets to `"default"` if `activeId === "local"`, and stops polling. Concept: [Theme system](learn.md#theme-system).

### initThemes

```ts
export async function initThemes(): Promise<void>;
```

Runs once on app mount: loads `./themes/index.json`, loads the saved watched handle from `"shimmer-themes-db"` **only** when `activeId === "local"` or `watchingName` is set (re-using it if `queryPermission({ mode: "read" }) === "granted"`), starts polling if enabled, and subscribes to Vite HMR event `glint:themes-updated`. Concept: [Theme system](learn.md#theme-system).

---

## Touched Upstream exports

### INTERNAL_SCHEMES

```ts
// helium-newtab/src/open.ts
export const INTERNAL_SCHEMES = [
    "chrome:", "helium:", "brave:", "edge:", "vivaldi:", "opera:", "arc:", "about:",
];
```

Allowlisted internal Chromium URL prefixes recognized by `SiteIcon.svelte` and `storage.svelte.ts`. Concept: [Internal browser schemes](learn.md#internal-browser-schemes).

### isInternal

```ts
// helium-newtab/src/open.ts
export const isInternal: (url: string) => boolean;
```

Returns `true` if `url` starts with any prefix in [`INTERNAL_SCHEMES`](reference.md#internal_schemes). Concept: [Internal browser schemes](learn.md#internal-browser-schemes).

### openInternal

```ts
// helium-newtab/src/open.ts
export function openInternal(url: string, newTab?: boolean): void;
```

Opens an internal browser page via `chrome.tabs`. Concept: [Internal browser schemes](learn.md#internal-browser-schemes).

### WEB

```ts
// helium-newtab/src/permissions.svelte.ts
export const WEB: boolean;
```

`true` when built with `--mode web` (`pnpm build:web`); gates extension-only APIs. Concept: [Permissions and web mode](learn.md#permissions-and-web-mode).

### hasOrigin

```ts
// helium-newtab/src/permissions.svelte.ts
export async function hasOrigin(url: string): Promise<boolean>;
```

Returns `true` if the extension currently holds optional host permission for `url`'s origin. Used as the **host permission guard** before suggestion fetches. Concept: [Permissions and web mode](learn.md#permissions-and-web-mode).

### Settings

```ts
// helium-newtab/src/storage.svelte.ts (Fork additions shown)
export type Settings = {
    /* ...Upstream fields... */
    browserLogo: BrowserLogoSetting;
    logoStyle: LogoStyle;
    faviconMode: FaviconMode;
};
```

Synced **Core settings** stored in `chrome.storage.sync` and mirrored to `localStorage["settings-mirror"]`. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### defaults

```ts
// helium-newtab/src/storage.svelte.ts (Fork defaults shown)
browserLogo: "auto",
logoStyle: "mono",
faviconMode: "match",
```

Default values for [`Settings`](reference.md#settings). Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### normalize

```ts
// helium-newtab/src/storage.svelte.ts
export function normalize(raw: Record<string, unknown> | null | undefined): Settings;
```

Sanitizes stored or imported backups, migrates legacy `chromeLogo: true` → `browserLogo: "chrome"`, validates `browserLogo`, `logoStyle`, and `faviconMode`, and cleans shortcut links. Concept: [Brand identity and custom media](learn.md#brand-identity-and-custom-media).

### loadCached

```ts
// helium-newtab/src/storage.svelte.ts
export function loadCached(): Settings;
```

Synchronously reads and normalizes `localStorage["settings-mirror"]` for first-frame rendering. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### checkLatest

```ts
// helium-newtab/src/updates.ts
export async function checkLatest(): Promise<Notice | null>;
```

Checks `https://api.github.com/repos/white-wolf-err/glint-tab/releases/latest` at most once every 24 hours (only when `updateCheck` is on and installed from a zip) and returns an update notice when the latest semver tag exceeds `manifest.json`'s `version`. Concept: [Build and dual targets](learn.md#build-and-dual-targets).

### exportSettings

```ts
// helium-newtab/src/backup.svelte.ts
export function exportSettings(settings: Settings): string;
```

Downloads `glint-tab-YYYY-MM-DD.json` with `format: "shimmer-tab"` and `fork: "glint-tab"` so Upstream Shimmer Tab unwraps `settings` cleanly and ignores top-level `extras`, `theme`, and `customImages` (omitted when all 4 image slots are empty). Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### importSettings

```ts
// helium-newtab/src/backup.svelte.ts
export async function importSettings(
    file: File,
    settings: Settings,
): Promise<{ ok: boolean; text: string }>;
```

Accepts `shimmer-tab`, legacy `glint-tab`, and `helium-prism-newtab` backups, plus plain shortcut exports. Passes `settings` through [`normalize`](reference.md#normalize) and restores top-level `extras` ([`replaceExtras`](reference.md#replaceextras)), `theme` ([`applyImportedThemePrefs`](reference.md#applyimportedthemeprefs)), and `customImages` ([`restoreCustomImage`](reference.md#restorecustomimage) / [`restoreEngineIcon`](reference.md#restoreengineicon)) only when those keys are present. Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

---

## Configuration, storage keys, and scripts

### Storage keys

| Store | Key | Owner | Purpose |
| --- | --- | --- | --- |
| `chrome.storage.sync` | `settings` | `storage.svelte.ts` | Synced [`Settings`](reference.md#settings) |
| `localStorage` | `settings-mirror` | `storage.svelte.ts` | Frame-0 mirror of [`Settings`](reference.md#settings) |
| `localStorage` | `shimmer-extras-v1` | `extrasState.svelte.ts` | Persisted [`ExtrasState`](reference.md#extrasstate) |
| `localStorage` | `shimmer-theme-active-v1` | `themes.svelte.ts` | Active [`ThemeData`](reference.md#themedata) + `autoReload` + `watchingName` |
| `localStorage` | `brand-logo-mirror` | `customBrand.svelte.ts` | ≤512 KB mirror when `browserLogo === "custom"` |
| `localStorage` | `brand-favicon-mirror` | `customBrand.svelte.ts` | ≤200 KB mirror when `faviconMode === "custom"` |
| `localStorage` | `brand-favicon-href` | `customBrand.svelte.ts` | ≤200 KB mirror for built-in dynamic favicons |
| `localStorage` | `engine-icon-mirror` | `engineIcons.svelte.ts` | ≤200 KB mirror when normal custom engine is active |
| `localStorage` | `engine-incognito-icon-mirror` | `engineIcons.svelte.ts` | ≤200 KB mirror when incognito custom engine is active |
| `localStorage` | `weather-ext-v1` | `WeatherPopup.svelte` | Cached Open-Meteo forecast for the weather popup |
| IndexedDB `"shimmer-tab"` v1 (`kv`) | `brand:logo`, `brand:favicon` | `customBrand.svelte.ts` | Full custom brand uploads (never synced) |
| IndexedDB `"shimmer-tab"` v1 (`kv`) | `engine:icon`, `engine:incognitoIcon` | `engineIcons.svelte.ts` | Full custom search engine icons (never synced) |
| IndexedDB `"shimmer-themes-db"` v1 (`handles`) | `watched-file` | `themes.svelte.ts` | Optional `FileSystemFileHandle` for live theme watching |

Concept: [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

### Manifest permissions

Defined in `helium-newtab/public/manifest.json` (unchanged from Upstream):

- Required: `storage`, `search`, `favicon`, host `https://svgl.app/*`
- Optional: `topSites`, `sessions`, hosts `https://*/*`, `http://*/*`, `file:///etc/chromium/policies/*`

See [`PRIVACY.md`](../PRIVACY.md#permissions) for what each permission enables. Concept: [Permissions and web mode](learn.md#permissions-and-web-mode).

### Vite plugins and scripts

`helium-newtab/vite.config.ts` registers `svelte()`, `bundleNotices()` (copies `LICENSE`, `THIRD_PARTY_NOTICES.md`, `licenses/`), and `bundleThemes()` (copies `themes/`, builds `index.json`, serves `/themes/*` with `no-store` + HMR event `glint:themes-updated`). Concept: [Build and dual targets](learn.md#build-and-dual-targets).

Scripts in `helium-newtab/package.json`:

| Command | Output / Purpose |
| --- | --- |
| `pnpm dev` | Vite dev server with live `themes/*.json` HMR |
| `pnpm build` | Extension build in `helium-newtab/dist/` |
| `pnpm build:web` | Web build in `helium-newtab/dist-web/` (strips `manifest.json` & `_locales/`) |
| `pnpm zip` | Builds and writes `store/glint-tab-<version>.zip` |
| `pnpm pages` | Runs `scripts/deploy-pages.sh` to update `gh-pages` |
| `pnpm bangs:refresh` | Updates `public/bangs.json` |
| `pnpm icons:refresh` | Updates `public/svg-icons.json` from svgl |

Root verification script: `node scripts/check-docs.mjs` (validates links, anchors, export coverage, cross-links, and `docs/urls.txt`). Concept: [Build and dual targets](learn.md#build-and-dual-targets).
