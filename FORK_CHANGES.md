# Glint Tab — Changes from Upstream Shimmer Tab

**Glint Tab** (`white-wolf-err/glint-tab`) is a community fork of [**Shimmer Tab**](https://github.com/dmitthedazed/shimmer-tab) by **Dmytrii Savin**, branched from upstream commit **`5ebf380`** (v`1.4.1`) under the **GNU General Public License v3.0** (`LICENSE`).

> Looking for the focused upstream pull request? Only the 6 core Chromium browser logos, auto-detection, dynamic tab favicons, custom logo/favicon uploads, and license notices were sent upstream on branch [`feat/browser-logos`](https://github.com/white-wolf-err/glint-tab/tree/feat/browser-logos) (`e9ff361`). Everything else listed below lives exclusively on this fork's `main` branch.

---

## Summary of Features Added

### 1. Browser & OS Logos, Dynamic Favicons, and Custom Uploads (`helium-newtab/src/brand/`)
- **10 Chromium browser presets:** Helium, Brave, Brave Origin, Google Chrome, Chromium, Microsoft Edge, Vivaldi, Opera, Opera GX, and Arc.
- **9 OS / distro presets:** Linux (Tux), FreeBSD, Windows, macOS, Android, Arch Linux, Debian, Ubuntu, and CachyOS.
- **Auto-detection (`brands.ts`):** Sync + async detection via `navigator.brave?.isBrave()`, `navigator.userAgentData?.brands`, and UA token fallbacks without overwriting `"auto"` in saved settings (with a Settings hint for browsers that share Chrome/Brave identifiers).
- **Monochrome & full-color styles (`BrowserLogo.svelte`):** Default `currentColor` monochrome marks for light/dark contrast, plus full-color toggle synced to greeting/wordmark/clock and internal shortcut tiles (`SiteIcon.svelte`).
- **Dynamic tab favicon (`customBrand.svelte.ts`):** Keeps `<link rel="icon">` synced with the active browser/OS mark (adaptive dark/light SVG in monochrome) or a separate custom image, with `localStorage` mirroring for flicker-free first-frame paint.
- **Custom logo & favicon uploads (`BrandSettings.svelte`):** PNG, SVG (≤64 KB kept as base64 data URL and rendered strictly via `<img>`, never `{@html}`), WebP, JPG, GIF, or ICO up to 2 MB, stored locally in IndexedDB (`"shimmer-tab"` v1 `kv` store) with Undo toast on remove.
- **Backward compatibility:** Migrates legacy `chromeLogo: true` → `browserLogo: "chrome"` in `normalize()` (`storage.svelte.ts`).
- **Internal browser schemes (`open.ts`):** Added `brave:`, `edge:`, `vivaldi:`, `opera:`, and `arc:` alongside `chrome:`, `helium:`, and `about:`.

### 2. Active Search Engine Logos, Engine Switcher & Search Modes (`helium-newtab/src/extras/`)
- **Active search engine icon (`EngineIcon.svelte`, `engineIcons.svelte.ts`):** Search bar shows the active engine's bundled local logo (Google, DuckDuckGo, Bing, Brave, Ecosia, Startpage) and keeps the generic magnifying lens when **Browser default** is selected.
- **Custom search engine icon (`CustomEngineIconControl.svelte`):** Upload/replace/remove a custom icon (separate slots for normal and Incognito custom URLs) right from the dropdown's inline **Custom** form, **Settings → Search**, or **Settings → Search → Search modes**, persisted in IndexedDB with `localStorage` mirrors and Undo on remove.
- **Search engine switcher (`EngineMenu.svelte`):** Click the search box icon to switch engines (`Browser default`, 6 built-ins, or inline `Custom` `%s` URL with validation). In Incognito mode, switches to editing `incognitoEngine` / `incognitoCustomEngine`.
- **Host permission guard (`permissions.svelte.ts`):** Checks `chrome.permissions.contains` (`hasOrigin()`) before requesting autocomplete suggestions, avoiding CORS console errors when switching engines via the dropdown without optional host permission.
- **Google AI Mode toggle:** Opt-in `AI` button submits searches via `https://www.google.com/search?udm=50&q=%s`.
- **Incognito toggle + separate engine (`SearchExtrasSettings.svelte`):** Opens submitted searches (or image searches) in a new Incognito window via `chrome.windows.create({ url, incognito: true })` using its own engine (defaults to DuckDuckGo).
- **Reverse image search popover (`ImageSearchMenu.svelte`):** Direct `http(s)` URL search plus one-click upload-page links for **Google Lens**, **Bing Visual Search**, **Yandex Images**, and **TinEye**.

### 3. Themes System & Live Hot Reload (`themes/`, `helium-newtab/src/extras/themes.svelte.ts`, `ThemePicker.svelte`)
- **12 built-in presets** (+ Default): **Brave Night**, **Catppuccin Latte** (light), **Catppuccin Mocha**, **Dracula**, **Everforest Dark**, **Gruvbox Dark**, **Kanagawa Wave**, **Nord**, **One Dark**, **Rosé Pine**, **Solarized Dark**, and **Tokyo Night Storm**.
- **Top-level `themes/` loader & bundling (`vite.config.ts`):** `bundleThemes()` copies `themes/` into `dist/themes/` & `dist-web/themes/`, generates `themes/index.json`, serves `/themes/*` with `no-store` in `pnpm dev`, and emits HMR updates on edits.
- **Strict validation:** Allowlists only extension CSS color variables with strict color-value regex checks (`SAFE_COLOR_RE`).
- **Hot reload:** Vite HMR in dev, **Auto-reload** toggle polling `themes/*.json` every 2s (paused when `document.hidden`), and **Watch file…** (File System Access API, persisted handle in IndexedDB) with clean `.json` upload fallback.

### 4. Optional Widgets, Popups & Command Palette (`helium-newtab/src/extras/`)
- **4 draggable/resizable widgets (`WidgetHost.svelte`, `WidgetsExtras.svelte`):** **Notes**, **Pomodoro** timer, **Todo** checklist, and **World Clock** (all off by default, configurable screen corner positions).
- **Minimal weather forecast popup (`WeatherPopup.svelte`):** Opens from the weather pill with current conditions, stats, sunrise/sunset, 6-hour row, and 5-day high/low bars (uses Open-Meteo, cached in `localStorage`, no heavy canvas/WebGL animations).
- **Mini calendar popup (`MiniCalendar.svelte`):** Opens from the date pill with month navigation.
- **Command palette (`CommandPalette.svelte`):** `Ctrl+K` / `Cmd+K` quick launcher for shortcuts, custom bangs, actions, widgets, Settings tabs, browser/OS logos, and themes.
- **Custom bangs (`CustomBangsSettings.svelte`):** Add/remove custom `!trigger` search shortcuts with `%s` URL validation and Undo.
- **Logo, greeting & clock polish (`PolishControls.svelte`, `ClockFace.svelte`):** Logo size (`S`/`M`/`L`), monochrome logo tint swatches, greeting style (`All` / `Calm` / `Custom`), and clock variants (`Minimal` / `Bold` / `Mono` / `Analog`).

### 5. Fork Branding, Hardening, Attribution & Legal (`README.md`, `PRIVACY.md`, `THIRD_PARTY_NOTICES.md`, `licenses/`)
- Renamed extension display name to **Glint Tab** across all 30 `_locales/*/messages.json` files, `package.json`, `updates.ts`, `backup.svelte.ts` (still imports legacy `shimmer-tab` backups), `DataTab.svelte`, GitHub templates/workflows, and `store-assets.sh`.
- **Audit hardening & theme persistence (`2c1a4ec`, `57a2e47`):** Tightened `isSafeDataImage()` regex and quoted `mask-image` URLs, batched IndexedDB reads into single transactions (`idbGetMany()`), gated `localStorage` mirror reads to active `custom` modes, closed theme handle DB connections cleanly, and prevented `clearBrowserTheme()`/`syncTheme()` from overwriting active custom themes across tab reloads.
- Preserved GPL-3.0 license, upstream credits to **Shimmer Tab** / Dmytrii Savin, and bundled license texts under `licenses/` (`CC-BY-2.5`, `CC-BY-4.0`, `edge-logo-MIT`, `simple-icons-CC0-1.0`, `svgl-MIT`) plus full provenance and trademark notices in `THIRD_PARTY_NOTICES.md`.

---

## Upstream Merge Strategy

Fork code is concentrated inside self-contained folders (`helium-newtab/src/brand/`, `helium-newtab/src/extras/`, `themes/`, `licenses/`), keeping edits to upstream files minimal and isolated:

| File | Scope of change |
| --- | --- |
| `helium-newtab/src/App.svelte` | Mount brand, themes, engine icons, popups, command palette, widgets, and permission-guarded suggestions |
| `helium-newtab/src/SiteIcon.svelte` | Internal browser tile logo rendering + `INTERNAL_SCHEMES` |
| `helium-newtab/src/storage.svelte.ts` | `browserLogo`, `logoStyle`, `faviconMode`, legacy `chromeLogo` migration, `INTERNAL_SCHEMES` |
| `helium-newtab/src/main.ts` | Frame-0 `applyCachedTheme()` and `applyCachedFavicon()` |
| `helium-newtab/src/open.ts` | Export `INTERNAL_SCHEMES` with Chromium browser schemes |
| `helium-newtab/src/permissions.svelte.ts` | Export `hasOrigin()` permission check |
| `helium-newtab/src/bangs.svelte.ts` | Integrate custom bangs |
| `helium-newtab/src/backup.svelte.ts` | Export full backups (`format: "shimmer-tab"`, `fork: "glint-tab"`, top-level `extras`/`theme`/`customImages`) so Upstream Shimmer Tab unwraps `settings` cleanly and ignores Fork sections; still imports legacy `glint-tab` and `shimmer-tab` backups |
| `helium-newtab/src/settings/{Look,Search,Widgets,Data}Tab.svelte` | Mount brand/polish/theme/search-extras/widgets settings + fork attribution row |
| `helium-newtab/src/updates.ts` | Point release check to `white-wolf-err/glint-tab` |
| `helium-newtab/src/locales/en.json` | New English UI strings (other `src/locales/*.json` untouched) |
| `helium-newtab/vite.config.ts` | `bundleThemes()` build/dev HMR plugin |

---

## Local Storage & Privacy Footprint

- **No new manifest permissions** and **no analytics or developer server**.
- **IndexedDB keys:** `"shimmer-tab"` v1 `kv` store holds `"brand:logo"`, `"brand:favicon"`, `"engine:icon"`, and `"engine:incognitoIcon"` (kept under the original DB name so existing wallpapers/data are preserved); `"shimmer-themes-db"` holds optional watched-file handles.
- **`localStorage` keys:** `shimmer-extras-v1`, `shimmer-theme-active-v1`, `brand-logo-mirror`, `brand-favicon-mirror`, `brand-favicon-href`, `engine-icon-mirror`, `engine-incognito-icon-mirror`, and weather popup cache.
- **Third-party requests:** Only on explicit user action (existing Open-Meteo for Weather/popup, Google AI Mode `udm=50`, or reverse image search pages).
