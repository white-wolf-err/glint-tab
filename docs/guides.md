# Guides

Step-by-step tasks titled the way developers search for them. Each guide links to [Learn](learn.md) for concepts and [Reference](reference.md) for exports.

## Add a new browser or OS logo preset

**End result:** A new built-in browser or OS mark appears in **Settings → Look → Browser logo**, renders in monochrome and full-color styles, drives the dynamic tab favicon, and carries verified licensing.

**Assumes:** [Brand identity and custom media](learn.md#brand-identity-and-custom-media), [Security, provenance, and licensing](learn.md#security-provenance-and-licensing).

1. Confirm the SVG license is compatible with GPL-3.0 redistribution, place any new license text under `licenses/`, and record provenance in [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md).
2. Add the new literal ID to [`BrowserId`](reference.md#browserid) and append a [`BrowserMeta`](reference.md#browsermeta) object to [`BROWSER_LIST`](reference.md#browser_list) in `helium-newtab/src/brand/brands.ts`. Set `group` to `"browser"` or `"os"` and `hasColor` to `true` only if you provide a full-color SVG.
3. Add the monochrome path (`{ viewBox, d }`) to [`MONO_ICONS`](reference.md#mono_icons) in `helium-newtab/src/brand/brandIcons.ts`. Confirm the SVG contains no `<script>`, `<foreignObject>`, inline `on*=` attributes, or external references.
4. If `hasColor` is `true`, add the sanitized full-color SVG string to [`COLOR_SVG_STRINGS`](reference.md#color_svg_strings) and (if non-square) its aspect ratio to [`COLOR_SVG_ASPECT`](reference.md#color_svg_aspect).
5. If it is a Chromium browser with a distinct Client Hint or UA token, add the check (most specific first) inside [`detectBrowserSync`](reference.md#detectbrowsersync) in `brands.ts`, and add its internal URL scheme (if new) to [`INTERNAL_SCHEMES`](reference.md#internal_schemes) in `helium-newtab/src/open.ts`.
6. Verify typecheck, builds, and docs:

   ```sh
   cd helium-newtab && npx tsc --noEmit && pnpm build && pnpm build:web
   cd .. && node scripts/check-docs.mjs
   ```

**Complete result:** Selecting the new preset updates the greeting/wordmark/clock logo, `<link rel="icon">` via [`buildFaviconDataUrl`](reference.md#buildfavicondataurl), internal shortcut tiles, and the **Command palette** search list.

---

## Create and hot-reload a custom theme

**End result:** A validated `.json` theme appears in **Settings → Look → Theme** and updates live on save without reloading the extension.

**Assumes:** [Theme system](learn.md#theme-system), [Build and dual targets](learn.md#build-and-dual-targets).

1. Create a `.json` file (for example `themes/my-theme.json`) using a subset of the 16 keys in [`ALLOWED_VARS`](reference.md#allowed_vars) and valid color values matching [`parseTheme`](reference.md#parsetheme):

   ```json
   {
     "name": "My Theme",
     "author": "You",
     "scheme": "dark",
     "colors": {
       "--bg-surface": "#1e2030",
       "--background": "#1e2030",
       "--primary": "#c8d3f5",
       "--secondary": "#a9b8e8",
       "--tertiary": "#7a88cf",
       "--white": "#1e2030",
       "--helium-blue": "#82aaff",
       "--helium-blue-hover": "#98b8ff",
       "--helium-blue-press": "#5a82e0",
       "--helium-elevated": "#82aaff",
       "--tooltip-bg": "#2f334d",
       "--bg-gradient-start": "#191b29",
       "--bg-gradient-end": "#2f334d",
       "--stars-top": "#191b29",
       "--stars-bottom": "#2f334d",
       "--star-color": "#e2e8ff"
     }
   }
   ```

2. Choose your hot-reload path:
   - **During `pnpm dev`:** save the file in `themes/`. `bundleThemes()` emits `shimmer:themes-updated`, calling [`reloadThemes`](reference.md#reloadthemes) automatically.
   - **On the built extension (`Watch file…`):** open **Settings → Look → Theme**, click **Watch file…** (available when [`canWatchFile`](reference.md#canwatchfile) is true), and select your `.json` file. Saving updates colors every 1.2 s via [`watchLocalThemeFile`](reference.md#watchlocalthemefile).
   - **On the built extension (`Auto-reload`):** edit the copy inside `helium-newtab/dist/themes/` and enable **Auto-reload** ([`setAutoReload`](reference.md#setautoreload)) to poll every 2 s.
3. To ship the theme inside the extension, rebuild with `pnpm build` so `bundleThemes()` regenerates `themes/index.json`.

**Complete result:** Selecting the theme applies its CSS variables on frame 0 and preserves them across tab reloads.

---

## Add a custom search engine icon or search mode

**End result:** Users can select or upload a search engine icon (separate normal and incognito slots) or add a new search option without triggering CORS errors.

**Assumes:** [Search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes), [Permissions and web mode](learn.md#permissions-and-web-mode).

1. To bundle a built-in engine icon, add its key (matching `ENGINES` in `helium-newtab/src/engines.ts`) and sanitized SVG string to `ENGINE_SVG_STRINGS` in `helium-newtab/src/extras/engineIcons.svelte.ts`. Attribute it in [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md).
2. To verify custom icon upload behavior, call [`setEngineIcon`](reference.md#setengineicon) with `"normal"` or `"incognito"` (it reuses [`processImageUpload`](reference.md#processimageupload)) and [`removeEngineIcon`](reference.md#removeengineicon) for undoable deletion.
3. To add a new reverse image search provider, add an entry with `name`, `short`, `byUrl` (containing `%s`), and `upload` to [`IMAGE_ENGINES`](reference.md#image_engines) in `helium-newtab/src/extras/extrasState.svelte.ts`.
4. Gate any new suggestion or fetch endpoint behind [`hasOrigin`](reference.md#hasorigin) and document the new request in [`PRIVACY.md`](../PRIVACY.md).
5. Rebuild and verify:

   ```sh
   cd helium-newtab && npx tsc --noEmit && pnpm build && pnpm build:web
   ```

**Complete result:** [`resolveEngineIconSrc`](reference.md#resolveengineiconsrc) returns the icon URL for the search bar and dropdown, and unpermitted hosts fail silently without CORS errors.

---

## Add an optional widget

**End result:** A new draggable, resizable corner widget defaults to off, persists locally in Extras state, and stays unloaded until enabled.

**Assumes:** [Optional widgets, popups, and command palette](learn.md#optional-widgets-popups-and-command-palette), [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors).

1. Add the new ID to [`WidgetId`](reference.md#widgetid) and its default `{ enabled: false, pos: "..." }` entry to `DEFAULTS.widgets` in `helium-newtab/src/extras/extrasState.svelte.ts`.
2. Create `helium-newtab/src/extras/<Name>Widget.svelte`. Persist its user data on [`extras`](reference.md#extras) and call [`saveExtras`](reference.md#saveextras) on edits; keep any timers scoped to the mounted component.
3. Add UI strings to `helium-newtab/src/locales/en.json` only (see [localization, accessibility, and motion](learn.md#localization-accessibility-and-motion)).
4. Mount the widget inside `WidgetHost.svelte` (guarded by `extras.widgets.<id>.enabled`), add its toggle/corner row to `WidgetsExtras.svelte`, and add a quick-toggle command in `CommandPalette.svelte`.
5. Run typecheck, builds, and docs checks (and add a Reference entry for any new exported type/constant).

**Complete result:** The widget stays dormant on default installs and persists position, size, and content locally when enabled.

---

## Sync Upstream Shimmer Tab changes into Glint Tab

**End result:** New commits from `dmitthedazed/shimmer-tab` merge cleanly into `main` without losing Fork isolation or breaking builds.

**Assumes:** [Fork isolation](learn.md#fork-isolation), [Build and dual targets](learn.md#build-and-dual-targets).

1. Fetch Upstream (add the remote once if missing):

   ```sh
   git remote add upstream https://github.com/dmitthedazed/shimmer-tab.git 2>/dev/null || true
   git fetch upstream
   ```

2. Create a merge branch from `main` and merge `upstream/main`:

   ```sh
   git checkout -b chore/sync-upstream main
   git merge upstream/main
   ```

3. Resolve conflicts primarily in the minimal hook files listed in [`FORK_CHANGES.md`](../FORK_CHANGES.md#upstream-merge-strategy):
   - Preserve `applyCachedTheme()` and `applyCachedFavicon()` calls in `helium-newtab/src/main.ts`.
   - Preserve the `themeState.activeData` precedence guards in `helium-newtab/src/App.svelte`.
   - Preserve `INTERNAL_SCHEMES` in `open.ts` and `hasOrigin()` in `permissions.svelte.ts`.
   - Preserve `glint-tab` display names in `public/_locales/*/messages.json` and `bundleThemes()`/`bundleNotices()` in `vite.config.ts`.
4. Verify `pnpm install` (if lockfile changed), `npx tsc --noEmit`, `pnpm build`, `pnpm build:web`, and `node scripts/check-docs.mjs`.
5. Merge back into `main` and bump the version only when ready to release.

**Complete result:** Upstream fixes are integrated while all Fork modules and tests remain intact.

---

## Update the `feat/browser-logos` upstream PR branch

**End result:** Your open Upstream PR stays strictly scoped to the 6 core Chromium browser logos, dynamic favicons, custom uploads, and license notices.

**Assumes:** [Fork isolation](learn.md#fork-isolation) (aside on the PR branch).

1. Switch to `feat/browser-logos` (never merge `main` into it):

   ```sh
   git checkout feat/browser-logos
   ```

2. Apply or cherry-pick only logo/favicon/license changes. Keep OS logos, `src/extras/`, `themes/`, and Glint Tab renames out of this branch.
3. Verify diff scope against Upstream `5ebf380`, plus typecheck and both builds:

   ```sh
   git diff --stat 5ebf380..HEAD
   cd helium-newtab && npx tsc --noEmit && pnpm build && pnpm build:web
   ```

4. Push `feat/browser-logos` to `origin` and return to `main`.

**Complete result:** `origin/feat/browser-logos` updates the PR cleanly with zero bleed from `main`.

---

## Cut and publish a Glint Tab release

**End result:** A tagged GitHub Release publishes `glint-tab-<version>.zip` matching `package.json` and `manifest.json`.

**Assumes:** [Build and dual targets](learn.md#build-and-dual-targets).

1. Bump `"version"` in both `helium-newtab/package.json` and `helium-newtab/public/manifest.json` (semver above the previous tag so [`checkLatest`](reference.md#checklatest) detects it).
2. Run full verification:

   ```sh
   cd helium-newtab && npx tsc --noEmit && pnpm build && pnpm build:web
   cd .. && node scripts/check-docs.mjs
   ```

3. Build the zip from `helium-newtab/dist/` (or `pnpm zip` when `zip` is installed) and confirm it contains `manifest.json`, `index.html`, `_locales/`, `themes/index.json`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, and `licenses/`.
4. Commit the version bump, create an annotated tag `v<version>`, push `main` and the tag:

   ```sh
   git commit -am "chore(release): prepare Glint Tab v<version>"
   git tag -a v<version> -m "Glint Tab v<version>"
   git push origin main v<version>
   ```

5. Publish the release with `gh release create v<version> <zip-path> --latest --notes ...`. Note that `.github/workflows/release.yml` also attaches a CI-built zip (`--clobber`) and updates `gh-pages` when Actions runs on `release: published`.

**Complete result:** Users can download and unpack the release zip directly, and existing zip installs see the update notice via [`checkLatest`](reference.md#checklatest).

---

## Capture fresh README screenshots and GIFs

**End result:** Lean PNG screenshots and looping GIFs under `previews/glint/` match the current UI.

**Assumes:** [Theme system](learn.md#theme-system), [Build and dual targets](learn.md#build-and-dual-targets).

1. Build the latest extension into `helium-newtab/dist/`.
2. Capture with headless Chromium/Brave Origin using CDP `Page.captureScreenshot` (spawning the real browser binary directly rather than a shell wrapper so killing the child never leaves orphan processes).
   - Use **Stars** (or **None** for light themes) when demonstrating theme palettes; **Shimmer** renders its stripes inside a WebGL shader.
   - Close modal overlays (such as the **Command palette** via `.pal-backdrop`) before capturing Settings drawers.
   - Update `settings-mirror` alongside `chrome.storage.sync` before reloading between logo frames.
3. Encode PNG frame sequences into optimized looping GIFs with `ffmpeg` (`scale=640:-1:flags=lanczos`, `palettegen=max_colors=128`, `paletteuse=dither=bayer`).
4. Visually inspect every PNG and a contact strip of every GIF before committing, and keep Upstream `previews/` files untouched.

**Complete result:** Fresh media lives exclusively in `previews/glint/` and all `README.md` links resolve.

---

## Debug theme, logo, or storage persistence bugs

**End result:** The root cause is isolated to the exact persistence layer (frame-0 mirror, `chrome.storage.sync`, `localStorage`, IndexedDB, or `App.svelte` lifecycle).

**Assumes:** [Storage and frame-0 mirrors](learn.md#storage-and-frame-0-mirrors), [Theme system](learn.md#theme-system).

1. **Theme reverts to default blue after reload:** inspect `document.documentElement.getAttribute("data-theme")` alongside `getComputedStyle(document.documentElement).getPropertyValue("--helium-blue")`. If `data-theme` is set while inline vars are empty, check whether `clearBrowserTheme()` or `refreshBrowserTheme()` ran in `App.svelte` without guarding `themeState.activeData`.
2. **Logo flashes Helium on tab open:** inspect `localStorage["settings-mirror"]` and `localStorage["brand-favicon-href"]` (or `brand-logo-mirror` / `brand-favicon-mirror` when in `custom` mode). Confirm [`applyCachedFavicon`](reference.md#applycachedfavicon) runs before `mount(App, ...)`.
3. **Custom upload vanishes after reload:** verify the value passes [`isSafeDataImage`](reference.md#issafedataimage) and exists in IndexedDB `"shimmer-tab"` (`kv` keys `brand:logo`, `brand:favicon`, `engine:icon`, `engine:incognitoIcon`).
4. **Search suggestions stay empty with no errors:** check whether [`hasOrigin`](reference.md#hasorigin) returns `false` for the active engine's suggestion origin (`chrome://extensions` → **Site access**).
5. **Watched theme file stops updating:** verify [`canWatchFile`](reference.md#canwatchfile) is true, `document.hidden` is `false`, and the saved handle in `"shimmer-themes-db"` still has `read` permission granted.

**Complete result:** You can pinpoint which storage layer or lifecycle guard dropped the state and verify the fix across a full new-tab reload.
