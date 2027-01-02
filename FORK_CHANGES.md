# Fork Changes from Upstream Shimmer Tab

- **Upstream repo:** `https://github.com/dmitthedazed/shimmer-tab`
- **Base commit:** `ffe00af` (v`2.0.0` Community Update + README refresh)
- **Fork version:** `2.1.1` (`backup/v1.5` preserves the pre-rebase v1.5 history)
- **License:** GPL-3.0 (`LICENSE`, `THIRD_PARTY_NOTICES.md`, `licenses/`)

## Merged upstream into Shimmer Tab 2.0 (adopted directly)

- Base 6 Chromium browser logos + dynamic favicons + custom logo/favicon uploads (PR `#17`)
- All 12 built-in theme palettes + upstream `black` (OLED) and `white` (`src/themes.json`)
- Native `EngineMenu.svelte`, `EngineIcon.svelte`, `CustomBangs.svelte`, `WeatherPopover.svelte`
- Video wallpapers (100 MB), picture pan/zoom framing, folder tabs, custom shortcut icons & 2-line names, search over open tabs/bookmarks/history, `Ctrl+Enter` `www. .com`, focus-in-search option, New Year snow, redesigned 9-page Settings, and updated `patches/@imput__helium-prism.patch` (`__shimmerFps`, `visibilitychange`, `webglcontextlost`, `cachedGrainNoise`, `low-power`)

## Kept in Glint Tab (isolated extras on top of 2.0)

- **Brand & OS logos:** Extended `src/brand/` with **Vivaldi, Opera, Opera GX, Arc** and **9 OS logos** (Linux, FreeBSD, Windows, macOS, Android, Arch, Debian, Ubuntu, CachyOS) grouped in the custom glass `Select` menu, plus **Glint Tab** branding and the **New-Tab Horizon** icon (`previews/glint/icon.png`).
- **Theme hot reload:** `themes/*.json` bundle + `Watch file…` (`showOpenFilePicker`), auto-reload polling, and Vite HMR `glint:themes-updated` wired into `src/settings/ThemePicker.svelte` while preserving all 14 built-in themes.
- **Search bar action buttons (`src/extras/SearchExtrasSettings.svelte`, `SearchActionIcon.svelte`, `voiceSearch.ts`, `ImageSearchMenu.svelte`):**
  - Hidden by default (`extras.searchActions`), individually toggleable and reorderable via drag-and-drop or Up/Down arrows.
  - One-shot non-persistent **AI Mode** with **provider picker** (`Google AI Mode`, `Perplexity`, `ChatGPT Search`, `Duck.ai`, `Claude`, `Custom`).
  - One-shot non-persistent **Incognito search** + dedicated incognito engine and **custom search engine icon uploads** (`CustomEngineIconControl.svelte`, `engineIcons.svelte.ts`).
  - **Voice search** (prefers on-device `SpeechRecognition` with `processLocally: true` when installed, e.g., Brave, and falls back gracefully).
  - **Reverse image search** popup (`Lens`, `Bing`, `Yandex`, `TinEye`).
- **Optional widgets & popovers:** `Notes`, `Pomodoro`, `Todo` (new `widgets` Settings page), `MiniCalendar` on date click, `WorldClockPopover` on clock click, click-only mutually exclusive top-bar popovers (`Clock`, `Calendar`, `Weather`), `Ctrl+K` `CommandPalette`, analog/bold/mono `ClockFace` styles, custom date format tokens, clock & date font size slider (`11–28px`), and `PolishControls` (logo size, tint, greeting style).
- **Visual polish & ambient effects:**
  - **Wallpaper dim intensity** slider (`0–100%` + `Auto`, synced in `public/boot.js` for frame 0).
  - **Global transparency** slider (`0–100%` + `Auto`) across search bar, corner buttons, shortcut/folder plates, Settings, popovers, widgets, Command Palette, and dialogs.
  - **7 lazy-loaded ambient effects** (`Snow`, `Floating dust`, `Sakura petals`, `Autumn leaves`, `Glass bubbles`, `Rain`, `Shooting stars`) rendered with cached offscreen sprites at 1× CSS resolution and 4 intensity tiers (`Subtle`, `Medium`, `Rich`, `Extra`), pausing when hidden and honoring `Speed` mode and `prefers-reduced-motion`.
  - Custom frosted-glass `Select.svelte` listbox replacing all stock `<select>` / `<Dropdown>` controls across Settings and `WorldClockPopover`.
  - Unified `--glass-plate-bg` transparency across search bar, corner buttons, shortcut/folder tiles, Settings, popovers, widgets, Command Palette, and dialogs; refined accent search focus ring; readable opacity floor (`84%`/`90%`) and picture-matched rim/highlight when theme polarity clashes with wallpaper polarity (e.g., Catppuccin Latte on a dark picture).
  - Decoupled explicit theme scheme (`data-dark`/`data-light`) from bare-wallpaper contrast (`data-over-light`), guarded startup/reactive custom-theme precedence, eliminated redundant DOM churn and theme auto-reload remount flashes, softened `--text-halo`, deferred `ResizeObserver` measurements (`Settings`, `SnowCap`), and added `id`/`name` attributes across form controls.
- **In-settings updater:** Added manual **Check now**, last-checked status, validated direct GitHub release `.zip` download, and `chrome://extensions` shortcut in **Settings → Backup and about** (plus direct `.zip` link in `UpdateNotice.svelte`).
- **Backup compatibility:** `backup.svelte.ts` keeps upstream `format: "shimmer-tab", version: 2` (`settings`, `icons`, `brand`) and appends top-level `extras`, `theme`, and `engineIcons` (while still importing legacy `glint-tab` backups and migrating legacy `extras.customBangs` into `settings.customBangs` once on load).
- **Documentation & verification:** `AGENTS.md`, `GLOSSARY.md`, `docs/`, `scripts/check-docs.mjs`.

## Upstream merge strategy

Keep fork-specific code isolated in `helium-newtab/src/brand/`, `helium-newtab/src/extras/`, `themes/`, and `previews/glint/`, and keep `backup/v1.5` until you confirm v`2.1.0` is settled. When syncing future `upstream/main` releases, touch only these minimal hook files:

- `helium-newtab/src/main.ts` (`applyCachedTheme()` before `applyCachedFavicon()`)
- `helium-newtab/src/App.svelte` (`themeState.activeData` precedence guards, search action buttons, `WidgetHost`, `CommandPalette`, `ClockFace`, `MiniCalendar`, `PolishControls` wiring)
- `helium-newtab/src/Settings.svelte`, `src/settings/{pages.ts,HomePage.svelte,LogoPage.svelte,ClockPage.svelte,SearchPage.svelte,DataPage.svelte,ThemePicker.svelte}`
- `helium-newtab/src/EngineIcon.svelte`, `src/EngineMenu.svelte`, `src/backup.svelte.ts`, `src/locales/en.json`
- `helium-newtab/vite.config.ts` (`bundleThemes()`, `bundleNotices()`), `helium-newtab/public/_locales/en/messages.json`

