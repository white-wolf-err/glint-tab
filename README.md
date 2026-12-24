<div align="center">

<img src="previews/glint/icon.png" width="108" alt="Glint Tab icon">

# Glint Tab

**A fast, customizable new tab page for Chromium browsers** — forked from [**Shimmer Tab**](https://github.com/dmitthedazed/shimmer-tab) by Dmytrii Savin.

Built-in browser & OS logos · dynamic tab favicons · custom uploads · 12 themes with hot reload · active search engine icons & modes · custom bangs · optional widgets · `Ctrl+K` command palette — all local, with **zero analytics** and **zero extra permissions**.

[![Fork of dmitthedazed/shimmer-tab](https://img.shields.io/badge/fork_of-dmitthedazed%2Fshimmer--tab-5c6bc0?style=flat-square&logo=github)](https://github.com/dmitthedazed/shimmer-tab)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-lightgrey?style=flat-square)](LICENSE)
[![Fork changes](https://img.shields.io/badge/changelog-FORK__CHANGES.md-3450d1?style=flat-square)](FORK_CHANGES.md)
[![Privacy](https://img.shields.io/badge/privacy-PRIVACY.md-2e7d32?style=flat-square)](PRIVACY.md)

> **Upstream Fork Notice:** Glint Tab is an independent community fork of [dmitthedazed/shimmer-tab](https://github.com/dmitthedazed/shimmer-tab) (branched from commit `5ebf380`, v`1.4.1`) under **GPL-3.0**. A focused browser-logos-only subset was submitted upstream via [`feat/browser-logos`](https://github.com/white-wolf-err/glint-tab/tree/feat/browser-logos). If you want the original Helium-focused release on the Chrome Web Store, visit the [upstream repository](https://github.com/dmitthedazed/shimmer-tab).

<img src="previews/glint/hero.png" alt="Glint Tab on Tokyo Night Storm with the Brave logo, Google G search icon, image/AI/Incognito controls, and clean shortcuts">

</div>

## Highlights at a Glance

<table>
  <tr>
    <td align="center" width="33%">
      <b>12 Popular Themes + Hot Reload</b><br>
      <sub>Dark & light palettes persisted across reloads</sub><br><br>
      <img src="previews/glint/themes.gif" alt="Switching through Tokyo Night Storm, Catppuccin Mocha, Dracula, Gruvbox Dark, Nord, Rosé Pine, Everforest Dark, and Catppuccin Latte">
    </td>
    <td align="center" width="33%">
      <b>10 Browser &amp; 9 OS Logos</b><br>
      <sub>Auto-detected, color or mono, plus custom uploads</sub><br><br>
      <img src="previews/glint/logos.gif" alt="Switching between Brave, Helium, Chrome, Edge, Vivaldi, Arc, Arch, Linux, CachyOS, macOS, and Brave Origin logos">
    </td>
    <td align="center" width="33%">
      <b>Search Switcher &amp; Ctrl+K Palette</b><br>
      <sub>Instant engine icons, custom bangs &amp; navigation</sub><br><br>
      <img src="previews/glint/features.gif" alt="Switching search engines from the search bar icon and filtering themes in the Ctrl+K command palette">
    </td>
  </tr>
</table>

---

## Install

### Option A — Download a Release (Recommended)

1. Download `glint-tab-*.zip` from the [**latest GitHub Release**](https://github.com/white-wolf-err/glint-tab/releases/latest) and unzip it to a permanent folder.
2. Open `brave://extensions` (or `chrome://`, `helium://`, `edge://extensions`).
3. Toggle on **Developer mode**.
4. Click **Load unpacked** and select the unzipped folder.

### Option B — Build from Source

> [!IMPORTANT]
> Use **`pnpm`** (not `npm`) when installing dependencies so the required `patchedDependencies` in [`helium-newtab/pnpm-workspace.yaml`](helium-newtab/pnpm-workspace.yaml) are applied cleanly.

```sh
git clone https://github.com/white-wolf-err/glint-tab.git
cd glint-tab/helium-newtab
pnpm install
pnpm build
```

Then follow steps 2–4 above and select `helium-newtab/dist`.

> [!TIP]
> - Turn on **Allow access to file URLs** in the extension details if you want upstream **Browser colors** on unmanaged browsers.
> - Turn on **Allow in Incognito** if you want the search bar's **Incognito** toggle to launch searches directly in an Incognito window.

---

## How to Use

| Action | How |
| --- | --- |
| **Switch search engine** | Click the logo inside the left side of the search bar (shows **Browser default**, 6 built-ins, or inline **Custom** `%s` URL with icon upload). |
| **Open command palette** | Press **`Ctrl+K`** / **`Cmd+K`** to jump to shortcuts, custom bangs, themes, logos, widgets, actions, and Settings tabs. |
| **Focus search quickly** | Press **`/`** anywhere on the page (works even when the search bar is hidden). |
| **Use bangs & math** | Type `!yt lofi`, `cats !w`, or custom `!triggers`, plus inline math and unit conversions (`25 usd to eur`, `16 * 24`). |
| **AI Mode / Incognito / Image search** | Use the subtle buttons on the right of the search bar: **Camera** (Google Lens, Bing, Yandex, TinEye), **AI** (`udm=50`), and **Incognito** (uses its own engine). |
| **Change logo & favicon** | **Settings → Look → Browser logo** (`Auto`, 10 browsers, 9 OS/distros, or `Custom image`), **Logo style** (`Monochrome` / `Color`), **Tab favicon** (`Match logo` / `Custom`), and **Logo size** (`S` / `M` / `L`). |
| **Apply or edit themes** | **Settings → Look → Theme** for 12 built-in presets, **Upload** a `.json` theme, or edit files in [`themes/`](themes/) with **Auto-reload** or **Watch file…**. |
| **Turn on widgets** | **Settings → Widgets** to toggle **Notes**, **Pomodoro**, **Todo**, and **World Clock** (all off by default; drag to move or resize from the corner). |
| **Forecast & calendar** | Click the weather pill for sunrise/sunset, 6-hour forecast, and 5-day high/low bars (Open-Meteo, cached locally), or click the date pill for a mini calendar. |
| **Backup & restore** | **Settings → Data** exports `glint-tab-*.json` with **all** settings, extras, active theme, and custom uploaded icons/favicons — and uses `format: "shimmer-tab"` with top-level Fork sections so original Shimmer Tab still imports `settings` cleanly while ignoring Glint Tab extras. |

---

## What's New in Glint Tab

See [`FORK_CHANGES.md`](FORK_CHANGES.md) for the complete module-by-module breakdown from upstream `5ebf380`.

### Browser & OS Logos, Dynamic Favicons, and Custom Uploads
- **10 Chromium browser presets:** Helium, Brave, Brave Origin, Google Chrome, Chromium, Microsoft Edge, Vivaldi, Opera, Opera GX, and Arc — all bundled locally.
- **9 OS / distro presets:** Linux (Tux), FreeBSD, Windows, macOS, Android, Arch Linux, Debian, Ubuntu, and CachyOS.
- **Best-effort auto-detection:** Checks `navigator.brave?.isBrave()`, `userAgentData.brands`, and UA tokens without overwriting `"auto"` in saved settings. *(Helium, Arc, and masked Vivaldi share Chrome IDs; Brave Origin shares Brave IDs — pick manually whenever you prefer.)*
- **Monochrome & full-color styles:** Adaptive `currentColor` marks or full-color logos synced across the hero mark, wordmark, clock, and internal browser tiles (`brave://`, `chrome://`, `helium://`, `edge://`, `vivaldi://`, `opera://`, `arc://`).
- **Dynamic tab favicon & custom uploads:** Keeps `<link rel="icon">` synced on frame 0 via `localStorage` mirroring. Upload custom **PNG, SVG (≤64 KB, rendered strictly via `<img>`), WebP, JPG, GIF, or ICO** images up to 2 MB, stored locally in IndexedDB with Undo on remove.

### Themes & Live Hot Reload
- **12 built-in presets** (+ Default): **Brave Night**, **Catppuccin Latte** *(light)*, **Catppuccin Mocha**, **Dracula**, **Everforest Dark**, **Gruvbox Dark**, **Kanagawa Wave**, **Nord**, **One Dark**, **Rosé Pine**, **Solarized Dark**, and **Tokyo Night Storm**.
- **Drop-in `themes/*.json` loader:** Strict CSS variable allowlisting & color validation, frame-0 restore persisted across reloads, Vite HMR in `pnpm dev`, **Auto-reload** (2s poll, paused while hidden), and **Watch file…** (File System Access API with `.json` upload fallback). See [`themes/README.md`](themes/README.md).

### Search Bar, Engine Icons, Custom Bangs & Polish
- **Active search engine icon & switcher:** Displays the active engine's local icon (**Google**, **DuckDuckGo**, **Bing**, **Brave**, **Ecosia**, **Startpage**) or keeps the generic lens for **Browser default**; includes separate custom icon upload slots for normal and Incognito custom engines.
- **Permission-guarded suggestions:** Checks `chrome.permissions.contains` before requesting autocomplete so switching engines never spams CORS errors.
- **Image search, Google AI Mode & Incognito:** Direct URL reverse image search and upload links for **Google Lens**, **Bing Visual Search**, **Yandex Images**, and **TinEye**; opt-in **AI** (`udm=50`); and an **Incognito** toggle with its own engine.
- **Custom bangs, widgets & polish:** Add/remove local `!trigger` shortcuts with `%s` URLs, 4 optional corner widgets (**Notes**, **Pomodoro**, **Todo**, **World Clock**), logo size/tint swatches, greeting styles (`All` / `Calm` / `Custom`), and clock styles (`Minimal` / `Bold` / `Mono` / `Analog`).

<table>
  <tr>
    <td width="50%"><b>Theme Picker (12 Presets + Custom Files)</b><br><img src="previews/glint/themes.png" alt="Settings Look tab showing the Theme picker grid on Tokyo Night Storm"></td>
    <td width="50%"><b>Logo, Style, Favicon &amp; Size Settings</b><br><img src="previews/glint/brand-settings.png" alt="Settings Look tab showing browser logo, monochrome/color style, tab favicon, and logo size controls"></td>
  </tr>
  <tr>
    <td><b>Active Search Engine Logo &amp; Dropdown</b><br><img src="previews/glint/search-menu.png" alt="Search box showing Google G logo and engine switcher dropdown"></td>
    <td><b>Command Palette (Ctrl+K)</b><br><img src="previews/glint/command-palette.png" alt="Command palette showing shortcuts, custom bangs, actions, and settings navigation"></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Optional Widgets on Nord Theme</b><br><img src="previews/glint/widgets.png" alt="Nord theme with Todo, Pomodoro, Notes, and World Clock widgets enabled"></td>
  </tr>
</table>

---

## Core Shimmer Tab Features (from Upstream)

Everything from upstream [Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab) remains built in and intact:

- **Wallpapers:** Prism's animated shimmer, cursor-parallax starfield, live weather sky, and custom pictures/GIFs with crossfades, blur, dim, and adaptive colors.
- **Bangs & math:** `!yt lofi`, `cats !w` with autocomplete from Helium's catalog, plus inline math & unit conversions.
- **Shortcuts & folders:** Vector logos for ~600 services via svgl, site app icons, single-color tint, drag-to-reorder, most visited, and recently closed.
- **Performance & layout:** Left/center/right alignment, Focus mode, Speed / Balanced / Beauty effects slider, 0.5×–2× animation speed, Simple/Advanced settings, and Undo toast.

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

---

## Development & Project Structure

| Command (inside `helium-newtab/`) | Purpose |
| --- | --- |
| `pnpm dev` | Dev server with live HMR for `themes/*.json` |
| `pnpm build` | Build Chrome/Chromium extension into `helium-newtab/dist` |
| `pnpm build:web` | Build standalone web preview into `helium-newtab/dist-web` |
| `npx tsc --noEmit` | Run strict TypeScript typechecking |
| `pnpm icons:refresh` | Refresh shortcut vector logos from svgl |
| `pnpm bangs:refresh` | Refresh the bundled bang catalog |

Fork additions are isolated in [`helium-newtab/src/brand/`](helium-newtab/src/brand/), [`helium-newtab/src/extras/`](helium-newtab/src/extras/), [`themes/`](themes/), and [`previews/glint/`](previews/glint/) so upstream merges stay clean and low-conflict. See [`docs/README.md`](docs/README.md) for full developer docs (Quick starts, Learn, Guides, Reference) and [`AGENTS.md`](AGENTS.md) for AI agent instructions.

---

## Privacy & Security

- **No account, no analytics, no extension server.**
- **Zero extra manifest permissions** beyond upstream Shimmer Tab.
- Custom uploaded logos, favicons, and search icons stay **local in IndexedDB** (never synced to `chrome.storage.sync`) and are validated with a strict `data:image/*` regex; SVGs are rendered strictly via `<img>` / `<link rel="icon">`, never `{@html}`.
- Network calls only happen when you opt in (weather via Open-Meteo, autocomplete with host permission, Google AI Mode, or reverse image search links).
- Full details: [`PRIVACY.md`](PRIVACY.md).

---

## Credits & Third-Party Notices

### Upstream Project & Dependencies
- **[Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab)** by **Dmytrii Savin** (`GPL-3.0`) — Glint Tab is forked from commit `5ebf380` (v`1.4.1`).
- [Helium Prism](https://github.com/imputnet/helium-prism) (`GPL-3.0`) for UI components.
- Starfield inspired by [ErrorZeros' Helium New Tab](https://github.com/ErrorZeros/Helium-New-Tab-by-ErrorZeros).
- Bang resolver from [exsesx/helium-new-tab](https://github.com/exsesx/helium-new-tab) (`MIT`) and bang catalog by Kagi Search and imput (`MIT`).
- Shortcut logos via [svgl](https://svgl.app); weather by [Open-Meteo](https://open-meteo.com); sky rendered with [Atmosphere](https://github.com/takustaqu/atmosphere) (`MIT`).

### Bundled Logo Assets & Trademarks
- Monochrome browser, OS, and search engine marks from [Simple Icons](https://github.com/simple-icons/simple-icons) (`CC0-1.0`; [`licenses/simple-icons-CC0-1.0.txt`](licenses/simple-icons-CC0-1.0.txt)).
- Full-color marks from [SVGL](https://github.com/pheralb/svgl) (`MIT`; [`licenses/svgl-MIT.txt`](licenses/svgl-MIT.txt)), Wikimedia Commons ([`licenses/edge-logo-MIT.txt`](licenses/edge-logo-MIT.txt)), CachyOS-icons, and existing Helium/Chrome assets.
- **Vivaldi** artwork: **[CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)** ([`licenses/CC-BY-4.0.txt`](licenses/CC-BY-4.0.txt)), credited to **Vivaldi Technologies**.
- **Chromium** artwork incorporates material created and shared by Google under **[CC-BY-2.5](https://creativecommons.org/licenses/by/2.5/)** ([`licenses/CC-BY-2.5.txt`](licenses/CC-BY-2.5.txt)).
- Complete per-asset provenance lives in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and [`licenses/`](licenses).

**Trademark & Non-Affiliation Disclaimer:** Under GPL-3.0 §7(e), no trademark rights are granted by this repository's software license. All browser, OS, and search engine names and marks belong to their respective owners and are used strictly for nominative identification. Glint Tab is **not affiliated with, sponsored by, or endorsed by** any browser/OS vendor, search provider, or the upstream project.

## License

Released under the **[GNU General Public License v3.0](LICENSE)** (`GPL-3.0`), matching upstream Shimmer Tab and `@imput/helium-prism`. Individual MIT, CC0-1.0, CC-BY-2.5, and CC-BY-4.0 license texts for bundled libraries and icon datasets are preserved in [`licenses/`](licenses) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
