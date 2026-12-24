# Glossary

Canonical terms for Glint Tab documentation. Each term has one meaning across `docs/`, `AGENTS.md`, and code comments.

| Term | Meaning |
| --- | --- |
| **Upstream** | The original [Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab) repository by Dmytrii Savin (`5ebf380`, v`1.4.1`), licensed under GPL-3.0. |
| **Fork** | Glint Tab (`white-wolf-err/glint-tab`), this repository's `main` branch and releases built on top of Upstream. |
| **PR branch** | `feat/browser-logos`, the isolated branch based directly on Upstream `5ebf380` containing only the 6 core Chromium browser logos, dynamic favicons, custom uploads, and license notices. |
| **Fork isolation** | The convention of placing Fork code inside `helium-newtab/src/brand/`, `helium-newtab/src/extras/`, `themes/`, and `previews/glint/`, keeping edits to Upstream files minimal. |
| **Extension build** | The Chromium Manifest V3 bundle written to `helium-newtab/dist/` by `pnpm build` (or `vite build`). |
| **Web build** | The standalone browser page written to `helium-newtab/dist-web/` by `pnpm build:web` with `manifest.json` and `_locales/` removed and `WEB` set to `true`. |
| **Core setting** | A field on upstream `Settings` stored in `chrome.storage.sync` and mirrored synchronously to `localStorage["settings-mirror"]`. |
| **Extras state** | Fork-only preferences stored locally in `localStorage["shimmer-extras-v1"]` (`widgets`, `notesText`, `todos`, `worldClocks`, `customBangs`, polish, search modes) to avoid polluting `chrome.storage.sync`. |
| **Frame-0 mirror** | A compact copy in `localStorage` read synchronously before Svelte mounts so the first painted frame matches the saved theme, logo, or tab favicon without flashing defaults. |
| **Brand preset** | One of the 19 built-in `BrowserId` entries in `BROWSER_LIST`: 10 Chromium browsers (`group: "browser"`) and 9 OS/distro marks (`group: "os"`). |
| **Effective logo** | The resolved `BrowserId \| "custom"` value returned by `resolveBrowserId()` without overwriting `"auto"` in persisted settings. |
| **Custom media** | A user-uploaded image for logo, favicon, normal search engine icon, or incognito search engine icon, validated by `processImageUpload()` and stored locally in IndexedDB `"shimmer-tab"` (`kv` store). |
| **Theme** | A validated JSON palette conforming to `ThemeData` containing a `name`, `scheme` (`"dark"` or `"light"`), and a subset of the 16 `ALLOWED_VARS` CSS custom properties. |
| **Watched file** | A local `.json` theme file opened via the File System Access API (`showOpenFilePicker`), whose handle is persisted in IndexedDB `"shimmer-themes-db"` (`handles` store). |
| **Engine icon** | A locally bundled SVG icon (or uploaded custom icon) displayed inside the left side of the search bar and inside the engine switcher dropdown. |
| **Custom bang** | A user-defined `!trigger` search shortcut with a `%s` `http(s)` template stored inside Extras state and resolved ahead of the bundled catalog. |
| **Widget** | One of the 4 optional, draggable, resizable corner panels (`notes`, `pomodoro`, `todo`, `worldClock`), all disabled by default. |
| **Command palette** | The `Ctrl+K` / `Cmd+K` modal launcher (`CommandPalette.svelte`) searching shortcuts, custom bangs, themes, logos, widgets, actions, and Settings tabs. |
| **Host permission guard** | Checking `hasOrigin()` before requesting search suggestions so engines switched via the dropdown do not trigger CORS errors without optional host permission. |
| **Internal scheme** | A browser-internal URL prefix listed in `INTERNAL_SCHEMES` (`chrome:`, `helium:`, `brave:`, `edge:`, `vivaldi:`, `opera:`, `arc:`, `about:`). |
