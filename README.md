<div align="center">

<img src="previews/icon.png" width="112" alt="Glint Tab icon">

# Glint Tab

A customizable new tab extension for Chromium browsers — forked from [**Shimmer Tab**](https://github.com/dmitthedazed/shimmer-tab) by Dmytrii Savin.

Adds **10 browser & 9 OS logo presets**, **dynamic tab favicons**, **custom image uploads**, **12 built-in themes + hot-reloadable `themes/` loader**, **active search engine logos & modes**, **custom bangs**, **optional widgets**, and a **`Ctrl+K` command palette** — with zero analytics and zero extra permissions.

[![Fork of dmitthedazed/shimmer-tab](https://img.shields.io/badge/fork_of-dmitthedazed%2Fshimmer--tab-5c6bc0?style=flat-square&logo=github)](https://github.com/dmitthedazed/shimmer-tab)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-lightgrey?style=flat-square)](LICENSE)
[![Fork changes](https://img.shields.io/badge/changelog-FORK__CHANGES.md-3450d1?style=flat-square)](FORK_CHANGES.md)

> **Upstream Fork Notice:** Glint Tab is a community fork modified from [dmitthedazed/shimmer-tab](https://github.com/dmitthedazed/shimmer-tab) (commit `5ebf380`, v`1.4.1`) under **GPL-3.0**. The focused browser-logos subset was submitted upstream via [`feat/browser-logos`](https://github.com/white-wolf-err/glint-tab/tree/feat/browser-logos). Looking for the original Helium-focused release on the Chrome Web Store? Visit [the upstream repository](https://github.com/dmitthedazed/shimmer-tab).

<img src="previews/glint/hero.png" alt="Glint Tab running Tokyo Night Storm with the Brave logo, Google G inside the search bar, image/AI/Incognito controls, and brave://settings tile">

</div>

## What's New in Glint Tab

See [`FORK_CHANGES.md`](FORK_CHANGES.md) for the complete file-by-file breakdown from upstream `5ebf380`.

### Browser & OS Logos, Dynamic Favicons, and Custom Uploads
- **10 Chromium browser presets:** Helium, Brave, Brave Origin, Google Chrome, Chromium, Microsoft Edge, Vivaldi, Opera, Opera GX, and Arc — bundled locally with zero runtime fetches.
- **9 OS / distro presets:** Linux (Tux), FreeBSD, Windows, macOS, Android, Arch Linux, Debian, Ubuntu, and CachyOS.
- **Auto-detection:** Uses `navigator.brave?.isBrave()`, `userAgentData.brands`, and UA fallbacks without overwriting `"auto"` in saved settings. *(Helium, Arc, and masked Vivaldi share Chrome IDs; Brave Origin shares Brave IDs — pick manually whenever you want.)*
- **Monochrome & full-color styles:** Adaptive `currentColor` marks or official full-color icons across the greeting/wordmark/clock and internal shortcut tiles (`brave://`, `chrome://`, `helium://`, `edge://`, `vivaldi://`, `opera://`, `arc://`).
- **Dynamic tab favicon & custom uploads:** Keeps `<link rel="icon">` synced on frame 0 via `localStorage` mirroring. Upload custom **PNG, SVG (≤64 KB), WebP, JPG, GIF, or ICO** images (up to 2 MB) for the logo and/or favicon — stored locally in IndexedDB with Undo on remove.

<p align="center">
  <img src="previews/browser-logos.png" alt="Built-in Chromium browser logos in Glint Tab">
</p>

<table>
  <tr>
    <td width="50%"><b>Brand & Favicon Settings (Light / Dark)</b><br><img src="previews/brand-settings.png" alt="Brand settings showing browser logo, style, and tab favicon controls"></td>
    <td width="50%"><b>Custom Logo & Custom Tab Favicon</b><br><img src="previews/custom-brand.png" alt="Custom uploaded SVG logo and PNG favicon rendered live"></td>
  </tr>
</table>

### Themes & Live Hot Reload
- **12 built-in presets** (+ Default): **Brave Night**, **Catppuccin Latte** (light), **Catppuccin Mocha**, **Dracula**, **Everforest Dark**, **Gruvbox Dark**, **Kanagawa Wave**, **Nord**, **One Dark**, **Rosé Pine**, **Solarized Dark**, and **Tokyo Night Storm**.
- **Drop-in `themes/*.json` loader:** Edit files under [`themes/`](themes/) with schema validation and live hot reload via Vite HMR (`pnpm dev`), **Auto-reload** (2s poll, paused while hidden), or **Watch file…** (File System Access API, with `.json` upload fallback). See [`themes/README.md`](themes/README.md).

### Search Bar, Engine Icons & Modes
- **Active search engine logo:** Shows the active engine's bundled local icon (**Google**, **DuckDuckGo**, **Bing**, **Brave**, **Ecosia**, **Startpage**) in the search box, keeping the generic magnifying lens for **Browser default**.
- **Clickable engine switcher:** Click the leading search icon to switch engines or set an inline **Custom** `%s` URL — plus upload/replace/remove a **custom search icon** (separate normal & Incognito slots). Checks host permission before requesting autocomplete suggestions.
- **Image search, Google AI Mode & Incognito:** Direct URL reverse image search (plus one-click upload-page links) for **Google Lens**, **Bing Visual Search**, **Yandex Images**, and **TinEye**; opt-in **AI** mode (`udm=50`); and an **Incognito** toggle that launches searches in a new Incognito window with its own engine.
- **Custom bangs:** Define local `!trigger` shortcuts with `%s` URLs and Undo on remove.

### Widgets, Popups, Command Palette & Polish
- **4 optional draggable/resizable widgets:** **Notes**, **Pomodoro** timer, **Todo** checklist, and **World Clock** (all off by default).
- **Minimal weather & calendar popups:** Click the weather pill for current stats, sunrise/sunset, 6-hour forecast, and 5-day high/low bars (Open-Meteo, cached locally), or click the date for a mini calendar.
- **Command palette (`Ctrl+K` / `Cmd+K`):** Jump to shortcuts, custom bangs, Settings tabs, actions, widgets, logos, and themes.
- **Logo, greeting & clock tweaks:** Logo size (`S`/`M`/`L`), monochrome logo tint swatches, greeting style (`All` / `Calm` / `Custom`), and clock variants (`Minimal` / `Bold` / `Mono` / `Analog`).

<table>
  <tr>
    <td width="50%"><b>Theme Picker (12 Presets + Custom Files)</b><br><img src="previews/glint/themes.png" alt="Settings Look tab showing the Theme picker grid on Tokyo Night Storm"></td>
    <td width="50%"><b>Active Search Engine Logo & Dropdown</b><br><img src="previews/glint/search-menu.png" alt="Search box showing Google G logo and dropdown with all engine icons"></td>
  </tr>
  <tr>
    <td><b>Command Palette (Ctrl+K)</b><br><img src="previews/glint/command-palette.png" alt="Command palette showing shortcuts, actions, and settings navigation"></td>
    <td><b>Optional Widgets (Nord Theme)</b><br><img src="previews/glint/widgets.png" alt="Nord theme with Todo, Pomodoro, Notes, and World Clock widgets"></td>
  </tr>
</table>

## Core Shimmer Tab Features (from Upstream)

Everything from upstream [Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab) works out of the box:

- **Wallpapers:** Prism's animated shimmer, cursor-parallax starfield, live weather sky, and custom pictures/GIFs with crossfades, blur, dim, and adaptive colors.
- **Bangs & math:** `!yt lofi`, `cats !w` with autocomplete from Helium's catalog, plus inline math & unit conversions.
- **Shortcuts & folders:** Vector logos for ~600 services via svgl, site app icons, single-color tint, drag-to-reorder, most visited, and recently closed.
- **Performance & polish:** Left/center/right alignment, Focus mode, Speed / Balanced / Beauty effects slider, 0.5×–2× animation speed, Simple/Advanced settings, Undo toast, and JSON backup import/export (still imports legacy `shimmer-tab` backups).

No account, no analytics, no server of its own. See [`PRIVACY.md`](PRIVACY.md).

<div align="center">
  <img src="previews/gifs/warp.gif" alt="Opening a tab on the starfield: dropping out of hyperspace">
</div>

<table>
  <tr>
    <td width="50%"><b>Wallpapers that flow into each other</b><br><img src="previews/gifs/wallpapers.gif" alt="Switching between the starfield and the shimmer"></td>
    <td width="50%"><b>A live sky for the weather</b><br><img src="previews/gifs/weather.gif" alt="The weather wallpaper going from clear to rain, snow, fog and night"></td>
  </tr>
  <tr>
    <td><b>Bangs with autocomplete</b><br><img src="previews/gifs/bangs.gif" alt="Typing !y, picking YouTube, then !g for GitHub"></td>
    <td><b>Tiles, one color, names</b><br><img src="previews/gifs/icons.gif" alt="Icons on tiles, one color for all icons and names on or off"></td>
  </tr>
  <tr>
    <td><b>Left, center or right</b><br><img src="previews/gifs/layout.gif" alt="Moving the page to the left and right, then switching the logo text"></td>
    <td><b>Focus mode</b><br><img src="previews/gifs/focus.gif" alt="Weather details, then focus mode leaves only the search"></td>
  </tr>
  <tr>
    <td><b>Your pictures, your colors</b><br><img src="previews/gifs/pictures.gif" alt="Switching between three pictures, then the page takes its colors from the picture"></td>
    <td><b>Speed, Balanced or Beauty</b><br><img src="previews/gifs/effects.gif" alt="The Effects slider going from Speed to Beauty and back"></td>
  </tr>
</table>

## Install & Build from Source

> [!IMPORTANT]
> Use **`pnpm`** (not `npm`) to install dependencies so the required `patchedDependencies` in [`helium-newtab/pnpm-workspace.yaml`](helium-newtab/pnpm-workspace.yaml) are applied cleanly.

```sh
cd helium-newtab
pnpm install
pnpm build
```

Load the unpacked extension in your Chromium browser:

1. Open `brave://extensions`, `chrome://extensions`, `helium://extensions`, or `edge://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select `helium-newtab/dist`.

> [!NOTE]
> - For **Browser colors**, turn on **Allow access to file URLs** in the extension's details.
> - For the **Incognito** search toggle to open Incognito windows directly, enable **Allow in Incognito** in the extension's details.

<details>
<summary>Other scripts & repo layout</summary>

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Dev server with live HMR for `themes/*.json` |
| `pnpm build:web` | Build the standalone web version into `helium-newtab/dist-web` |
| `pnpm icons:refresh` | Update the shortcut vector logo catalog from svgl |
| `pnpm bangs:refresh` | Update the bundled bang catalog |
| `pnpm pages` | Build the web version into `gh-pages` (`--push` to publish) |

Fork additions live primarily in [`helium-newtab/src/brand/`](helium-newtab/src/brand/), [`helium-newtab/src/extras/`](helium-newtab/src/extras/), and [`themes/`](themes/) so upstream merges stay straightforward. See [`FORK_CHANGES.md`](FORK_CHANGES.md).

</details>

## Credits & Third-Party Notices

### Upstream Project
- **[Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab)** by **Dmytrii Savin** (GPL-3.0) — Glint Tab is forked from commit `5ebf380` (v`1.4.1`).
- [Helium Prism](https://github.com/imputnet/helium-prism) (GPL-3.0) for the UI components
- Starfield after [ErrorZeros' Helium New Tab](https://github.com/ErrorZeros/Helium-New-Tab-by-ErrorZeros)
- Bang resolver from [exsesx/helium-new-tab](https://github.com/exsesx/helium-new-tab) (MIT)
- Bang catalog by Kagi Search and imput (MIT)
- Shortcut logos via [svgl](https://svgl.app), trademarks of their owners
- Weather by [Open-Meteo](https://open-meteo.com), sky rendered with [Atmosphere](https://github.com/takustaqu/atmosphere) (MIT)

### Bundled Logo Assets & Trademarks
- Monochrome browser, OS, and search engine marks from [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0-1.0 dataset license; [`licenses/simple-icons-CC0-1.0.txt`](licenses/simple-icons-CC0-1.0.txt)).
- Full-color marks from [SVGL](https://github.com/pheralb/svgl) (MIT dataset license; [`licenses/svgl-MIT.txt`](licenses/svgl-MIT.txt)), Wikimedia Commons (`edge-logo-MIT.txt`), CachyOS-icons, and existing Helium/Chrome components.
- **Vivaldi** artwork is licensed under **[CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)** ([`licenses/CC-BY-4.0.txt`](licenses/CC-BY-4.0.txt)) and credited to **Vivaldi Technologies**.
- **Chromium** artwork incorporates material created and shared by Google under **[CC-BY-2.5](https://creativecommons.org/licenses/by/2.5/)** ([`licenses/CC-BY-2.5.txt`](licenses/CC-BY-2.5.txt)).
- Full per-asset provenance, license texts, and trademark attributions are documented in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and [`licenses/`](licenses).

**Trademark & Non-Affiliation Disclaimer:** Under GPL-3.0 §7(e), no trademark rights are granted by this repository's software license. All browser, OS, and search engine names and marks belong to their respective owners and are included strictly for nominative identification. Glint Tab is **not affiliated with, sponsored by, or endorsed by** any browser/OS vendor, search provider, or the upstream project.

## License

Released under the **[GNU General Public License v3.0](LICENSE)** (`GPL-3.0`), matching upstream Shimmer Tab and `@imput/helium-prism` (`GPL-3.0-only`). Individual MIT, CC0-1.0, CC-BY-2.5, and CC-BY-4.0 license texts for bundled libraries and icon datasets are preserved in [`licenses/`](licenses) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
