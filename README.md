<div align="center">

<img src="previews/icon.png" width="112" alt="Shimmer Tab icon">

# Shimmer Tab — Brave & Chromium Edition

A community fork of [**Shimmer Tab**](https://github.com/dmitthedazed/shimmer-tab) by Dmytrii Savin, adding **official Chromium browser logos** (Brave, Brave Origin, Chrome, Chromium, Edge, Vivaldi, Opera, Opera GX, Arc, Helium), **dynamic tab favicons**, and **custom logo & favicon uploads** while keeping upstream merge compatibility intact.

[![Fork of dmitthedazed/shimmer-tab](https://img.shields.io/badge/fork_of-dmitthedazed%2Fshimmer--tab-5c6bc0?style=flat-square&logo=github)](https://github.com/dmitthedazed/shimmer-tab)
[![Browsers: Brave & Chromium](https://img.shields.io/badge/browsers-Brave_%7C_Brave_Origin_%7C_Chromium-fb542b?style=flat-square)](previews/browser-logos.png)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-lightgrey?style=flat-square)](LICENSE)

> **Upstream Fork Notice:** Modified from [dmitthedazed/shimmer-tab](https://github.com/dmitthedazed/shimmer-tab) on December 19, 2026 under GPL-3.0. Looking for the original Helium-focused release on the Chrome Web Store? Visit [the upstream repository](https://github.com/dmitthedazed/shimmer-tab).

<img src="previews/brave-hero.png" alt="Shimmer Tab running in Brave Origin with the Brave logo, starfield wallpaper, search bar, and brave://settings shortcut tile">

</div>

## What's New in This Fork

- **10 Official Chromium Browser Logos.** Choose from **Brave**, **Brave Origin**, **Helium**, **Google Chrome**, **Chromium**, **Microsoft Edge**, **Vivaldi**, **Opera**, **Opera GX**, or **Arc** — all bundled locally with zero runtime icon fetches and zero extra permissions.
- **Automatic Browser Detection.** Detects Brave (via `navigator.brave.isBrave()` and Client Hints), Edge, Opera, Opera GX, Vivaldi, Chromium, and Chrome automatically on load without overwriting your saved `"auto"` preference.
  - *Note:* Privacy-hardened or UA-masked browsers (such as Helium, Arc, or masked Vivaldi) share Chrome identifiers, and Brave Origin shares Brave identifiers — pick any mark manually in **Settings → Look → Browser logo** whenever you like.
- **Monochrome & Full-Color Styles.** Switch between clean `currentColor` monochrome marks that adapt to any light/dark wallpaper and authentic full-color browser logos (including matching internal shortcut tiles for `brave://`, `chrome://`, `helium://`, `edge://`, `vivaldi://`, `opera://`, and `arc://` pages).
- **Dynamic Tab Favicons.** Keeps `<link rel="icon">` in sync with your selected browser (adaptive dark/light SVG in monochrome, official mark in color) — or set an independent favicon image. Synchronous `localStorage` mirroring paints the tab icon on frame 0 with no Helium flash.
- **Custom Logo & Favicon Uploads.** Upload your own **PNG, SVG, WebP, JPG, GIF, or ICO** image (up to 2 MB) for the new-tab logo and/or tab favicon. Stored locally in IndexedDB with Undo support when removed, never synced or uploaded.

<p align="center">
  <img src="previews/browser-logos.png" alt="All 10 built-in Chromium browser logos in Shimmer Tab: Brave, Brave Origin, Helium, Chrome, Chromium, Edge, Vivaldi, Opera, Opera GX, and Arc">
</p>

<table>
  <tr>
    <td width="50%"><b>Light & Dark Brand Settings (Simple Mode)</b><br><img src="previews/brand-settings.png" alt="Appearance settings showing Auto (Brave), Logo style, Custom logo, and Tab favicon controls in light and dark mode"></td>
    <td width="50%"><b>Custom Logo & Custom Tab Favicon</b><br><img src="previews/custom-brand.png" alt="Custom uploaded SVG logo and PNG favicon rendered live alongside the Settings panel"></td>
  </tr>
</table>

## Core Shimmer Tab Features (from Upstream)

Everything from upstream [Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab) works out of the box:

- **Wallpapers.** Prism's animated shimmer, a starfield with cursor parallax, a live sky following your city's weather and time of day, or your own pictures and GIFs with smooth crossfades, blur, dim, and adaptive picture colors.
- **Search with bangs.** `!yt lofi`, `cats !w`, with autocomplete from Helium's catalog. Start typing anywhere on the page.
- **Shortcuts with sharp icons.** Vector logos for ~600 services via svgl, site app icons for the rest, optically scaled, with folders, single-color tint, and drag-to-reorder.
- **Widgets & Greetings.** Most visited, recently closed, date & time, weather, inline math & unit conversions, and local-clock greetings.
- **Focus mode, Layout, Effects & Speed.** Left/center/right alignment, Speed / Balanced / Beauty effects slider, 0.5×–2× animation speed, Simple/Advanced settings, Undo toast, and JSON export/import.

No account, no analytics, no server of its own. See [PRIVACY.md](PRIVACY.md).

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

<p align="center">
  <img src="previews/settings.png" alt="Settings in light and dark, simple by default">
</p>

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
> For **Browser colors**, turn on **Allow access to file URLs** in the extension's details. Shimmer Tab reads theme policies from `/etc/chromium/policies/` when present, or lets you choose an accent color manually.

<details>
<summary>Other build & capture scripts</summary>

| Command | Purpose |
| --- | --- |
| `pnpm build:web` | Build the standalone web version into `helium-newtab/dist-web` |
| `pnpm icons:refresh` | Update the shortcut vector logo catalog from svgl |
| `pnpm bangs:refresh` | Update the bundled bang catalog |
| `pnpm pages` | Build the web version into `gh-pages` (`--push` to publish) |
| `scripts/record-clips.sh` | Record upstream showcase clips via headless Helium |
| `scripts/clips-to-gifs.sh` | Convert recorded frames into README GIFs |
| `scripts/settings-shots.sh` | Rebuild `previews/settings.png` |

</details>

<details>
<summary>Upstream fork structure & merge friendliness</summary>

To keep future merges from `dmitthedazed/shimmer-tab` painless, all new browser logo SVGs, detection rules, custom image storage, and Settings UI live in self-contained modules under [`helium-newtab/src/brand/`](helium-newtab/src/brand/), with minimal surgical hooks in upstream files (`storage.svelte.ts`, `main.ts`, `App.svelte`, `SiteIcon.svelte`, `LookTab.svelte`, `DataTab.svelte`, `open.ts`, `updates.ts`, `locales/en.json`).

</details>

## Translations

Every UI string lives in [`helium-newtab/src/locales/en.json`](helium-newtab/src/locales/en.json) (inherited translations come from upstream's [Crowdin](https://crowdin.com) setup, with untranslated strings falling back to English at runtime).

## Credits & Third-Party Notices

### Upstream Project
- **[Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab)** by **Dmytrii Savin** (GPL-3.0) — this repository is a fork modified on **2026-12-19**.
- [Helium Prism](https://github.com/imputnet/helium-prism) (GPL-3.0) for the UI components
- Starfield after [ErrorZeros' Helium New Tab](https://github.com/ErrorZeros/Helium-New-Tab-by-ErrorZeros)
- Bang resolver from [exsesx/helium-new-tab](https://github.com/exsesx/helium-new-tab) (MIT)
- Bang catalog by Kagi Search and imput (MIT)
- Shortcut logos via [svgl](https://svgl.app), trademarks of their owners
- Weather by [Open-Meteo](https://open-meteo.com), sky rendered with [Atmosphere](https://github.com/takustaqu/atmosphere) (MIT)

### Browser Logo Assets & Trademarks
- Monochrome browser marks from [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0-1.0 dataset license; [`licenses/simple-icons-CC0-1.0.txt`](licenses/simple-icons-CC0-1.0.txt)).
- Full-color browser marks from [SVGL](https://github.com/pheralb/svgl) (MIT dataset license; [`licenses/svgl-MIT.txt`](licenses/svgl-MIT.txt)), Wikimedia Commons (`edge-logo-MIT.txt`), and existing Helium/Chrome components.
- **Vivaldi** artwork is licensed under **[CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)** ([`licenses/CC-BY-4.0.txt`](licenses/CC-BY-4.0.txt)) and credited to **Vivaldi Technologies** ([vivaldi.com/press](https://vivaldi.com/press/)).
- **Chromium** artwork incorporates material created and shared by Google under **[CC-BY-2.5](https://creativecommons.org/licenses/by/2.5/)** ([`licenses/CC-BY-2.5.txt`](licenses/CC-BY-2.5.txt)).
- Full per-asset provenance, license texts, and trademark attributions are documented in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and [`licenses/`](licenses).

**Trademark & Non-Affiliation Disclaimer:** Under GPL-3.0 §7(e), no trademark rights are granted by this repository's software license. All browser names and marks belong to their respective owners (Brave Software, Inc., Google LLC, Microsoft Corporation, Vivaldi Technologies, Opera Norway AS, The Browser Company of New York Inc., and the Helium project) and are bundled strictly for nominative identification. This fork is **not affiliated with, sponsored by, or endorsed by** any browser vendor or the upstream project.

## License

Released under the **[GNU General Public License v3.0](LICENSE)** (`GPL-3.0`), matching upstream Shimmer Tab and `@imput/helium-prism` (`GPL-3.0-only`). Individual MIT, CC0-1.0, CC-BY-2.5, and CC-BY-4.0 license texts for bundled libraries and icon datasets are preserved in [`licenses/`](licenses) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
