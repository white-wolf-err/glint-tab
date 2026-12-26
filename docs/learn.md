# Learn

This section teaches the concepts behind Glint Tab in dependency order. Each concept has one home here and links to [Reference](reference.md) on every export mention.

## Why Glint Tab exists

Upstream [Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab) is built for Helium with a single browser logo, default palette, minimal search bar, and no widgets. People running Brave, Brave Origin, Chrome, Chromium, Edge, Vivaldi, Opera, or Arc want a new tab page that feels native to their browser, supports custom themes and search workflows, and keeps the same privacy posture: no account, no analytics, no extension server, and no extra manifest permissions.

Glint Tab solves those gaps while staying mergeable with Upstream `5ebf380` (v`1.4.1`).

---

## Fork isolation

**The problem.** Editing Upstream components directly across dozens of files causes painful merge conflicts whenever Upstream ships a release.

**The concept.** **Fork isolation** concentrates Fork modules inside self-contained folders:

- `helium-newtab/src/brand/` — browser/OS logos, detection, dynamic tab favicons, custom brand image uploads.
- `helium-newtab/src/extras/` — themes, search engine icons and modes, custom bangs, widgets, popups, command palette, polish controls.
- `themes/` — top-level drop-in `.json` theme files copied into the build output.
- `previews/glint/` — Fork screenshots and GIFs (Upstream `previews/` files stay untouched).

Upstream files (`App.svelte`, `SiteIcon.svelte`, `storage.svelte.ts`, `main.ts`, `open.ts`, `permissions.svelte.ts`, `bangs.svelte.ts`, `backup.svelte.ts`, `settings/*Tab.svelte`, `updates.ts`, `src/locales/en.json`, `vite.config.ts`) receive only small wiring edits.

<details>
<summary>Aside: the separate Upstream PR branch</summary>

The repository also keeps `feat/browser-logos`, a **PR branch** rooted directly at Upstream `5ebf380` containing only the 6 core Chromium browser logos (Helium, Brave, Brave Origin, Google Chrome, Chromium, Microsoft Edge), dynamic favicons, custom uploads, and matching license notices. Keep `main` and `feat/browser-logos` strictly separate when contributing upstream.

</details>

**What it unlocks.** [Storage and frame-0 mirrors](#storage-and-frame-0-mirrors), [build and dual targets](#build-and-dual-targets), and clean Upstream merges ([guide](guides.md#sync-upstream-shimmer-tab-changes-into-glint-tab)).

---

## Storage and frame-0 mirrors

**The problem.** Browser extensions load `chrome.storage.sync` asynchronously. Painting with defaults first and updating later causes visible flashes of Helium's logo, default colors, or the wrong favicon on every new tab. Syncing large image binaries or Fork-only fields also breaks `chrome.storage.sync` quotas and pollutes Upstream backups.

**The concept.** Glint Tab splits persistence across three tiers and uses synchronous **frame-0 mirrors** in `localStorage` before Svelte mounts (`helium-newtab/src/main.ts`):

1. **`chrome.storage.sync` (Core settings):** Upstream [`Settings`](reference.md#settings) only, plus 3 tiny Fork flags (`browserLogo`, `logoStyle`, `faviconMode`). Mirrored synchronously to `localStorage["settings-mirror"]` and restored via [`loadCached`](reference.md#loadcached).
2. **`localStorage` (Extras state, themes, and mirrors):**
   - [`extras`](reference.md#extras) lives in `shimmer-extras-v1`, persisted by [`saveExtras`](reference.md#saveextras), so Fork widgets, custom bangs, polish, and search modes never touch `chrome.storage.sync`.
   - [`themeState`](reference.md#themestate) lives in `shimmer-theme-active-v1` for instant first-frame restore.
   - Compact image data URLs (logo, favicon, favicon href, normal/incognito engine icons) mirror inside `localStorage` only when their active `custom` mode needs them and the payload stays within the byte cap.
3. **IndexedDB (Binaries and file handles):**
   - `"shimmer-tab"` v1 `kv` store holds Upstream wallpapers plus Fork keys `brand:logo`, `brand:favicon`, `engine:icon`, and `engine:incognitoIcon` — keeping the original DB name preserves existing user data and avoids a DB version bump.
   - `"shimmer-themes-db"` v1 `handles` store holds the optional File System Access handle for a watched theme file.

`helium-newtab/src/main.ts` executes the three frame-0 helpers in order before `mount(App, ...)`: Upstream `applyCachedBrowserTheme()`, Fork [`applyCachedTheme`](reference.md#applycachedtheme), and Fork [`applyCachedFavicon`](reference.md#applycachedfavicon).

<details>
<summary>Aside: why brand and engine modules batch IndexedDB reads</summary>

Each startup read uses [`idbGetMany`](reference.md#idbgetmany) to fetch both keys for its module inside a single `readonly` transaction and closes the database in `finally`. Writes and deletes go through [`idbRun`](reference.md#idbrun). Using [`readLs`](reference.md#readls) and [`writeLs`](reference.md#writels) wraps `localStorage` access against quota or privacy-mode failures.

</details>

**What it unlocks.** [Brand identity and custom media](#brand-identity-and-custom-media), [theme system](#theme-system), and [search bar, engine icons, and modes](#search-bar-engine-icons-and-modes).

---

## Build and dual targets

**The problem.** Glint Tab must ship as a Manifest V3 Chromium extension **and** as a standalone web page (for previews and GitHub Pages), and Upstream animations require runtime speed scaling inside two third-party npm packages.

**The concept.** One Vite config (`helium-newtab/vite.config.ts`) drives both targets:

- **Extension build (`pnpm build`):** outputs to `helium-newtab/dist/` with `base: "./"`, `modulePreload: false`, `assetsInlineLimit: 0`, and `target: "chrome120"` (strict MV3 CSP compatibility: no inline scripts or remote bundled assets).
- **Web build (`pnpm build:web`):** runs `vite build --mode web --outDir dist-web` and deletes `manifest.json` and `_locales/`.
- **Patched dependencies:** `helium-newtab/pnpm-workspace.yaml` applies patches in `helium-newtab/patches/` to `@imput/helium-prism` and `@takustaqu/atmosphere` so both read `globalThis.__shimmerMotion` to scale animation speed. Installing with `pnpm` is mandatory so those patches apply.
- **Custom Vite plugins:**
  - `bundleThemes()` copies top-level `themes/` into `<outDir>/themes/`, generates `index.json` with swatch metadata, serves `/themes/*` with `Cache-Control: no-store` during `pnpm dev`, and emits custom HMR event `glint:themes-updated` when any `.json` file changes.
  - `bundleNotices()` copies `LICENSE`, `THIRD_PARTY_NOTICES.md`, and `licenses/` into `<outDir>/` so every distributed zip retains required attributions.

**What it unlocks.** [Permissions and web mode](#permissions-and-web-mode), [theme system](#theme-system), and [localization, accessibility, and motion](#localization-accessibility-and-motion).

---

## Permissions and web mode

**The problem.** Extension-only APIs (`chrome.storage`, `chrome.permissions`, `chrome.windows`, `chrome.topSites`, `chrome.sessions`) do not exist in the plain web build, and querying an unpermitted host for autocomplete spams CORS console errors.

**The concept.** [`WEB`](reference.md#web) (`import.meta.env.MODE === "web"`) identifies the web build so every `chrome.*` call degrades cleanly. Optional permissions are requested only when the user enables the matching feature (documented in [`PRIVACY.md`](../PRIVACY.md)).

For optional host access, [`hasOrigin`](reference.md#hasorigin) wraps `chrome.permissions.contains({ origins: [...] })` and serves as the **host permission guard** before network fetches such as search suggestions.

**What it unlocks.** Safe [theme file watching](#theme-system) and permission-guarded [search suggestions](#search-bar-engine-icons-and-modes).

---

## Brand identity and custom media

**The problem.** Hardcoding Helium's logo and `./favicon.svg` misidentifies the browser when running on Brave, Chrome, Edge, Vivaldi, Opera, or Arc. Also, browsers share or spoof user-agent tokens (Helium, Arc, and masked Vivaldi report Chrome; Brave Origin reports Brave), and user-uploaded SVGs can execute scripts if injected via `{@html}`.

**The concept.** Glint Tab separates logo selection, detection, rendering, and upload validation into three modules under `helium-newtab/src/brand/`:

1. **Presets and detection (`brands.ts`):**
   - [`BROWSER_LIST`](reference.md#browser_list) defines 19 **brand presets** (10 browsers + 9 OS/distro marks), indexed by [`BROWSER_IDS`](reference.md#browser_ids) and [`getBrowserMeta`](reference.md#getbrowsermeta).
   - [`detectBrowserSync`](reference.md#detectbrowsersync) inspects Client Hints (`navigator.userAgentData.brands`) and UA tokens synchronously for frame 0.
   - [`detectBrowserAsync`](reference.md#detectbrowserasync) refines Brave via `navigator.brave.isBrave()`.
   - [`resolveBrowserId`](reference.md#resolvebrowserid) computes the **effective logo** without overwriting `"auto"` in saved [`Settings`](reference.md#settings).
   - [`buildFaviconDataUrl`](reference.md#buildfavicondataurl) generates an adaptive light/dark SVG favicon via [`encodeSvgDataUrl`](reference.md#encodesvgdataurl) (returning `null` for Helium monochrome so `./favicon.svg` is reused).
2. **Icons (`brandIcons.ts`):**
   - [`MONO_ICONS`](reference.md#mono_icons) holds single-path `currentColor` marks for crisp contrast.
   - [`COLOR_SVG_STRINGS`](reference.md#color_svg_strings) and [`COLOR_SVG_ASPECT`](reference.md#color_svg_aspect) hold bundled full-color SVGs (no runtime network fetches).
3. **State and safe uploads (`customBrand.svelte.ts`):**
   - [`isSafeDataImage`](reference.md#issafedataimage) validates every cached or uploaded image URL against an exact MIME + base64/encoded-SVG regex before rendering.
   - [`processImageUpload`](reference.md#processimageupload) enforces format, 2 MB raw input cap, 64 KB raw SVG cap (base64 data URL, rendered strictly via `<img>` and `<link rel="icon">`, never `{@html}`), animated GIF preservation, ICO fallback, and canvas resizing.
   - [`brandState`](reference.md#brandstate), [`initBrand`](reference.md#initbrand), [`syncBrandState`](reference.md#syncbrandstate), [`applyFavicon`](reference.md#applyfavicon), [`setCustomImage`](reference.md#setcustomimage), and [`removeCustomImage`](reference.md#removecustomimage) coordinate state, IndexedDB persistence, frame-0 mirrors, and undo callbacks.

Legacy backups containing `chromeLogo: true` are migrated to `browserLogo: "chrome"` inside [`normalize`](reference.md#normalize).

### Internal browser schemes

Clicking or rendering shortcuts like `brave://settings` or `edge://history` must recognize each Chromium fork's internal scheme and open it through `chrome.tabs` rather than treating it as an external web link.

[`INTERNAL_SCHEMES`](reference.md#internal_schemes) lists all 8 supported internal prefixes (`chrome:`, `helium:`, `brave:`, `edge:`, `vivaldi:`, `opera:`, `arc:`, `about:`). [`isInternal`](reference.md#isinternal) detects them, [`openInternal`](reference.md#openinternal) routes them safely, and `SiteIcon.svelte` displays the active browser logo on internal tiles with quoted `style:mask-image="url(\"...\")"`.

**What it unlocks.** Shared upload/IDB helpers reused by [search engine custom icons](#search-bar-engine-icons-and-modes), and theme-aware logos inside the [command palette](#optional-widgets-popups-and-command-palette).

---

## Theme system

**The problem.** Users want popular palettes (Tokyo Night, Catppuccin, Dracula, Gruvbox, Nord, etc.) and live editing of their own JSON theme files. Untrusted JSON must not inject arbitrary CSS, and Upstream's `clearBrowserTheme()`/`syncTheme()` lifecycle must not erase an active custom theme when a new tab loads.

**The concept.** `helium-newtab/src/extras/themes.svelte.ts` manages **themes** strictly through an allowlist:

- [`ALLOWED_VARS`](reference.md#allowed_vars) permits exactly 16 CSS color variables (`--bg-surface` through `--star-color`).
- [`parseTheme`](reference.md#parsetheme) drops unknown keys and validates every color against `SAFE_COLOR_RE` (`#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, `hsl()`, `hsla()`).
- [`themeState`](reference.md#themestate) holds the loaded index ([`ThemeMeta`](reference.md#thememeta)), active [`ThemeData`](reference.md#themedata), `autoReload` flag, `watchingName`, error string, and reactive `version` counter (used to re-key Prism's `<GradientShimmer>`).
- **Precedence invariant:** Whenever `themeState.activeData` is set, `App.svelte` skips `refreshBrowserTheme()` and `clearBrowserTheme()` and calls [`reapplyActiveTheme`](reference.md#reapplyactivetheme) instead. Switching back to `"default"` clears the variables and restores Upstream browser/picture coloring.
- **Three hot-reload paths** orchestrated by [`initThemes`](reference.md#initthemes):
  1. **Dev HMR:** `bundleThemes()` emits `glint:themes-updated`, triggering [`reloadThemes`](reference.md#reloadthemes).
  2. **Folder polling:** [`setAutoReload`](reference.md#setautoreload) polls `./themes/<file>` every 2 s (`cache: "no-store"`), skipping ticks when `document.hidden`.
  3. **Watched file:** When [`canWatchFile`](reference.md#canwatchfile) is true, [`watchLocalThemeFile`](reference.md#watchlocalthemefile) stores the handle in `"shimmer-themes-db"` and polls every 1.2 s while visible. When unsupported, [`importLocalThemeFile`](reference.md#importlocalthemefile) accepts a manual `.json` upload. [`stopWatchingLocalFile`](reference.md#stopwatchinglocalfile) clears the handle.

<details>
<summary>Aside: wallpaper behavior with themes</summary>

The **Stars** wallpaper (`--stars-top`, `--stars-bottom`, `--star-color`) and **None** wallpaper (`--bg-gradient-start`, `--bg-gradient-end`) visibly recolor the entire canvas for every dark and light theme. The **Shimmer** wallpaper renders its vertical stripes inside Prism's WebGL shader, so dark themes recolor UI chrome, buttons, menus, and widgets while Shimmer keeps its shader palette.

</details>

**What it unlocks.** Live customization in `ThemePicker.svelte`, theme switching from the [command palette](#optional-widgets-popups-and-command-palette), and consistent theming for [optional widgets](#optional-widgets-popups-and-command-palette).

---

## Search bar, engine icons, and modes

**The problem.** The Upstream search bar shows a generic magnifying glass even when Google or DuckDuckGo is selected, offers no quick switcher, can trigger CORS errors when autocomplete lacks optional host permission, and lacks Incognito, AI Mode, reverse image search, or user-defined bangs.

**The concept.** `helium-newtab/src/extras/` extends Upstream `engines.ts` and `bangs.svelte.ts` without replacing them:

- **Engine icons (`engineIcons.svelte.ts`):**
  - [`resolveEngineIconSrc`](reference.md#resolveengineiconsrc) returns a bundled local SVG data URL for the 6 built-in engines, `null` for `"browser"` (keeps the generic magnifying lens), or the custom icon slot for `"custom"`.
  - [`engineIcons`](reference.md#engineicons) holds separate `"normal"` and `"incognito"` slots ([`EngineIconKind`](reference.md#engineiconkind)).
  - [`initEngineIcons`](reference.md#initengineicons), [`setEngineIcon`](reference.md#setengineicon), and [`removeEngineIcon`](reference.md#removeengineicon) reuse [`idbGetMany`](reference.md#idbgetmany), [`idbRun`](reference.md#idbrun), [`processImageUpload`](reference.md#processimageupload), and [`isSafeDataImage`](reference.md#issafedataimage) from `customBrand.svelte.ts` and `brands.ts`.
- **Host permission guard:** Before fetching suggestions, `App.svelte` calls [`hasOrigin`](reference.md#hasorigin) on the engine's suggestion endpoint so unpermitted switches stay quiet.
- **Search modes (`extrasState.svelte.ts`, `voiceSearch.ts`, `SearchActionIcon.svelte`):**
  - **Configurable action buttons (hidden by default):** [`SEARCH_ACTION_IDS`](reference.md#search_action_ids) (`image`, `voice`, `ai`, `incognito`) are all off by default, toggled and reordered (drag-and-drop or Up/Down arrows) in **Settings → Search** via [`extras`](reference.md#extras)`.searchActions` ([`SearchActionsConfig`](reference.md#searchactionsconfig)).
  - **One-shot search modes:** AI Mode and Incognito mode live as ephemeral state in `App.svelte` (never persisted to `localStorage`), reset immediately after submitting a single search or image search, and always start off on every new tab (unless the tab itself is already in an incognito window). [`AI_ENGINES`](reference.md#ai_engines) configures Google AI Mode (`udm=50`), Perplexity, ChatGPT Search, Duck.ai, Claude, or a validated custom `%s` URL via [`resolveAiSearchUrl`](reference.md#resolveaisearchurl).
  - **Voice search (`voiceSearch.ts`):** [`startVoiceSearch`](reference.md#startvoicesearch) wraps the browser's built-in Web Speech API only when explicitly clicked (no extra manifest permission); streams live transcripts into the search input and runs the query on completion (honoring any active one-shot AI or Incognito mode).
  - **Reverse image search:** [`IMAGE_ENGINES`](reference.md#image_engines) configures Lens, Bing, Yandex, and TinEye. [`validateHttpUrl`](reference.md#validatehttpurl) allows only `http:` / `https:` URLs before opening `byUrl`.
  - **Incognito search:** [`inIncognitoContext`](reference.md#inincognitocontext) detects whether the current tab is already incognito. [`openSearchTarget`](reference.md#opensearchtarget) opens searches via `chrome.windows.create({ url, incognito: true })` (or falls back to `window.open` on web) using `extras.incognitoEngine` / `extras.incognitoCustomEngine`.
- **Custom bangs (`extrasState.svelte.ts`):**
  - [`validateCustomBangUrl`](reference.md#validatecustombangurl) requires `%s` and an `http:` or `https:` protocol.
  - [`resolveCustomBangMatch`](reference.md#resolvecustombangmatch) and [`suggestCustomBangs`](reference.md#suggestcustombangs) integrate ahead of Upstream's bundled bang catalog inside `bangs.svelte.ts`.

**What it unlocks.** Fast navigation from the [command palette](#optional-widgets-popups-and-command-palette) and full search customization in `SearchTab.svelte`.

---

## Optional widgets, popups, and command palette

**The problem.** Some users want lightweight productivity tools on their new tab page (notes, todos, Pomodoro, world clock, forecast, calendar, keyboard navigation), while others want a completely bare page.

**The concept.** Everything optional defaults to **off** inside [`extras`](reference.md#extras) and mounts only when enabled:

- **Widgets (`WidgetHost.svelte`):** 3 corner widgets defined by [`WidgetId`](reference.md#widgetid) and placed across [`WIDGET_POSITIONS`](reference.md#widget_positions) with clamped resize bounds (`220–620 px` wide, `120–600 px` tall). Timers (`PomodoroWidget`) run only while mounted/active; world clocks live in the top-bar clock popover (`WorldClockPopover.svelte`).
- **Popups:** `WeatherPopup.svelte` calls Open-Meteo only when opened and caches responses in `localStorage["weather-ext-v1"]`. `MiniCalendar.svelte` runs entirely offline.
- **Command palette (`CommandPalette.svelte`):** Opened with `Ctrl+K` / `Cmd+K`; searches shortcuts, **custom bangs**, **themes**, **brand presets**, **widgets**, actions, and Settings tabs.
- **Logo, greeting, and clock polish:** [`LOGO_SCALES`](reference.md#logo_scales) (`sm`, `md`, `lg`), [`resolveLogoTint`](reference.md#resolvelogotint) (`""`, `"accent"`, or hex), [`GreetingMode`](reference.md#greetingmode) (`"all"`, `"calm"`, `"custom"`), and [`ClockVariant`](reference.md#clockvariant) (`"minimal"`, `"bold"`, `"mono"`, `"analog"`).

**What it unlocks.** Full desktop-style productivity with zero idle cost when disabled.

---

## Localization, accessibility, and motion

**The problem.** Editing translated locale files directly conflicts with Crowdin, and animations without motion guards degrade accessibility and low-end hardware performance.

**The concept.**

- **UI strings:** Edit only `helium-newtab/src/locales/en.json` by hand (never hardcode user-visible strings in components, and leave non-English `src/locales/*.json` for Crowdin). Browser extension names live in `helium-newtab/public/_locales/*/messages.json`.
- **Reduced motion:** Every new animation and entrance respects `prefers-reduced-motion: reduce`, `settings.intro`, `settings.effects` (`"performance"` disables blur/transitions/intro), and `settings.animSpeed` (forwarded to Prism and Atmosphere through `globalThis.__shimmerMotion`).
- **Keyboard and ARIA:** Popovers and modals expose roles (`role="dialog"`, `role="menu"`, `role="radiogroup"`), focus management, and `Escape` dismissal.

---

## Security, provenance, and licensing

**The problem.** Bundling third-party logos, accepting user file uploads, and parsing local JSON themes create XSS, CSS-injection, and licensing risks.

**The concept.**

- **SVG & upload safety:** Built-in SVGs contain zero `<script>`, `<foreignObject>`, inline event handlers, or external references. User-uploaded SVGs (≤64 KB) are stored as `data:image/svg+xml;base64,...`, validated by [`isSafeDataImage`](reference.md#issafedataimage), and rendered exclusively inside `<img>` / `<link rel="icon">` (never `{@html}`). CSS `mask-image` URLs are always double-quoted.
- **Theme safety:** [`parseTheme`](reference.md#parsetheme) allowlists the 16 keys in [`ALLOWED_VARS`](reference.md#allowed_vars) and checks values against `SAFE_COLOR_RE`.
- **URL safety:** [`validateHttpUrl`](reference.md#validatehttpurl), [`validateCustomBangUrl`](reference.md#validatecustombangurl), and `normalizeUrl()` permit only `http:` / `https:` for web targets, and [`INTERNAL_SCHEMES`](reference.md#internal_schemes) routes strictly through `chrome.tabs`.
- **Licensing & trademarks:** Glint Tab is GPL-3.0, matching Upstream and `@imput/helium-prism`. Every bundled logo dataset's license text lives under `licenses/`, and per-asset attribution plus the GPL-3.0 §7(e) trademark non-affiliation notice live in [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md). `bundleNotices()` copies all of them into every build.
