# AGENTS.md

Glint Tab is a GPL-3.0 Chromium new tab extension forked from [Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab) (`5ebf380`, v`1.4.1`).

## Read on demand

- **Architecture, lifecycle, or concepts** → [`docs/learn.md`](docs/learn.md)
- **Step-by-step tasks** (logos, themes, search modes, widgets, upstream sync, PR branch, releases, media, debugging) → [`docs/guides.md`](docs/guides.md)
- **Export signatures, storage keys, permissions, or Vite config** → [`docs/reference.md`](docs/reference.md)
- **Terminology** → [`GLOSSARY.md`](GLOSSARY.md)
- **Diff from Upstream `5ebf380`** → [`FORK_CHANGES.md`](FORK_CHANGES.md)
- **Privacy, network calls, or permissions** → [`PRIVACY.md`](PRIVACY.md)
- **Asset provenance or licenses** → [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)

## Invariants

- **Isolation:** Place new Fork code in `helium-newtab/src/brand/`, `helium-newtab/src/extras/`, `themes/`, or `previews/glint/`. Keep edits to Upstream files minimal so `upstream/main` merges stay clean.
- **Branch separation:** Keep `main` (Glint Tab) and `feat/browser-logos` (Upstream PR: 6 Chromium browsers + dynamic favicon + custom uploads + notices only) strictly separate.
- **Install with `pnpm`:** `helium-newtab/pnpm-workspace.yaml` applies required patches using `globalThis.__shimmerMotion` (`@imput/helium-prism`, `@takustaqu/atmosphere`).
- **Storage stability:** Preserve existing IndexedDB (`"shimmer-tab"` v1 `kv`, `"shimmer-themes-db"`) and `localStorage` keys (`shimmer-extras-v1`, `shimmer-theme-active-v1`) so existing user data survives upgrades. Store Fork-only prefs in `shimmer-extras-v1`, keeping `chrome.storage.sync` clean.
- **Theme precedence:** Keep `themeState.activeData` guarded in `App.svelte` so `refreshBrowserTheme()` and `clearBrowserTheme()` never overwrite an active custom theme on reload.
- **Dual target & permissions:** Guard `chrome.*` APIs using `WEB`, check `hasOrigin()` before suggestion fetches, and record any new network request or permission in [`PRIVACY.md`](PRIVACY.md).
- **Safety:** Validate image URLs with `isSafeDataImage()`, render uploaded SVGs strictly via `<img>` or `<link rel="icon">` (never `{@html}`), quote CSS `mask-image: url("...")`, parse themes through `parseTheme()`/`ALLOWED_VARS`, and validate web URLs for `http:`/`https:`.
- **i18n & motion:** Put UI strings in `helium-newtab/src/locales/en.json` only (Crowdin owns other `src/locales/*.json`). Respect `prefers-reduced-motion`, `settings.intro`, and `settings.effects`.
- **Media captures:** Spawn the real Chromium binary directly (never a shell wrapper) so cleanup leaves zero orphan processes; keep Upstream `previews/` files untouched.

## Done means

Run from `helium-newtab/` (then root for docs), with every command exiting `0`:

```sh
npx tsc --noEmit && pnpm build && pnpm build:web   # npm run build / build:web also work if pnpm is absent
cd .. && node scripts/check-docs.mjs
```

- When changing any export in `src/brand/*.ts` or `src/extras/*.ts`, update its entry in [`docs/reference.md`](docs/reference.md) and regenerate `docs/urls.txt` (`node scripts/check-docs.mjs --write-urls`).
- When changing visual UI, capture/inspect the affected screen in headless or live Chromium (use `Stars` or `None` wallpaper to verify dark theme colors).
- When cutting a release, bump `"version"` in both `helium-newtab/package.json` and `helium-newtab/public/manifest.json`.

## Recommended skills

Reach for the matching skill when installed in your environment:

| Task | Skill |
| --- | --- |
| Editing `docs/`, `GLOSSARY.md`, or Reference coverage | `perfect-docs` |
| Editing `AGENTS.md`, skills, or agent-facing docs | `writing-for-agents` |
| Debugging flicker, storage, theme-reload, or perf issues | `diagnosing-bugs` |
| Reviewing a branch, PR, or diff before merging | `code-review` |
| Designing or refining UI polish, motion, popovers | `emil-design-eng`, `impeccable`, `frontend-design` |
| Auditing accessibility or Web Interface Guidelines | `web-design-guidelines` |
| Test-first work on parsers, validation, or migrations | `tdd` |
| Designing module boundaries between Fork and Upstream | `codebase-design` |
| Drafting an Upstream PR body (`feat/browser-logos`) | `pr` |
| Verifying browser APIs or icon/license provenance | `research` |
