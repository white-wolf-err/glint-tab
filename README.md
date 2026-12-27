<div align="center">

<img src="previews/glint/icon.png" width="108" alt="Glint Tab icon">

# Glint Tab

**A fast, customizable new tab page for Chromium browsers** — forked from [**Shimmer Tab 2.0**](https://github.com/dmitthedazed/shimmer-tab) by Dmytrii Savin.

Built-in browser & OS logos · custom theme hot reload · reorderable search bar buttons (hidden by default) · one-shot AI provider picker · voice search · incognito & image search · optional widgets · `Ctrl+K` command palette — built on top of **Shimmer Tab 2.0**'s video wallpapers, picture framing, tab/bookmark/history search, folder tabs, custom shortcut icons, and New Year snow.

[![Fork of dmitthedazed/shimmer-tab](https://img.shields.io/badge/fork_of-dmitthedazed%2Fshimmer--tab-5c6bc0?style=flat-square&logo=github)](https://github.com/dmitthedazed/shimmer-tab)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-lightgrey?style=flat-square)](LICENSE)
[![Fork changes](https://img.shields.io/badge/changelog-FORK__CHANGES.md-3450d1?style=flat-square)](FORK_CHANGES.md)
[![Privacy](https://img.shields.io/badge/privacy-PRIVACY.md-2e7d32?style=flat-square)](PRIVACY.md)

> **Upstream Credit:** Glint Tab is an independent community fork of [dmitthedazed/shimmer-tab](https://github.com/dmitthedazed/shimmer-tab) (rebased onto `ffe00af`, v`2.0.0`) under **GPL-3.0**. The base browser logos PR (`#17`) and all 12 theme palettes were contributed upstream into Shimmer Tab 2.0. If you want the Helium-focused release on the Chrome Web Store, visit the [upstream repository](https://github.com/dmitthedazed/shimmer-tab).

<img src="previews/glint/hero.png" alt="Glint Tab on Tokyo Night Storm with the Brave logo and clean shortcuts">

</div>

## Highlights at a Glance

<table>
  <tr>
    <td align="center" width="33%">
      <b>14 Built-in Themes + Hot Reload</b><br>
      <sub>OLED Black, White, 12 palettes &amp; local file watch</sub><br><br>
      <img src="previews/glint/themes.gif" alt="Switching between color themes">
    </td>
    <td align="center" width="33%">
      <b>10 Browser &amp; 9 OS Logos</b><br>
      <sub>Auto-detected, color or mono, plus custom uploads</sub><br><br>
      <img src="previews/glint/logos.gif" alt="Switching between browser and OS logos">
    </td>
    <td align="center" width="33%">
      <b>Search Switcher &amp; Ctrl+K Palette</b><br>
      <sub>Instant engine icons, custom bangs &amp; navigation</sub><br><br>
      <img src="previews/glint/features.gif" alt="Switching search engines and opening the Ctrl+K command palette">
    </td>
  </tr>
</table>

---

## Install

### Option A — Download a Release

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
> - Turn on **Allow access to file URLs** in the extension details for **Browser colors** on unmanaged browsers.
> - Turn on **Allow in Incognito** if you enable the one-shot **Incognito** search bar button.
> - On Brave, enable `brave://flags/#brave-on-device-speech-recognition` and download the local model under `brave://settings/privacy` to use **Voice search** 100% locally.

---

## How to Use

| Action | How |
| --- | --- |
| **Switch search engine** | Click the icon inside the left side of the search bar (shows **Browser default**, built-in engines, or your **Custom** `%s` URL with custom icon upload). |
| **Toggle & reorder search bar buttons** | Open **Settings → Search → Search bar buttons**. All 4 (**Image search**, **Voice search**, **AI Mode**, **Incognito**) start hidden; drag or use the arrows to reorder. |
| **AI Mode & Incognito (one-shot)** | Click once for the next search only — resets automatically on submit or new tab. Pick your **AI provider** (Google AI Mode, Perplexity, ChatGPT Search, Duck.ai, Claude, or Custom) in **Settings → Search**. |
| **Open command palette** | Press **`Ctrl+K`** / **`Cmd+K`** to jump to shortcuts, custom bangs, themes, logos, widgets, actions, and Settings pages. |
| **Open clock, calendar, or weather** | Click the time (**World clock**), date (**Calendar**), or temperature (**Weather**) in the top bar (only one opens at a time). |
| **Enable optional widgets** | Open **Settings → Optional widgets** to toggle **Notes**, **Pomodoro**, or **Todo** (drag headers to move, drag corners to resize). |
| **Tune dim, glass & ambient effects** | Adjust **Dim intensity** in **Settings → Pictures**, and **Transparency** + **12 ambient effects** (4 intensity tiers) in **Settings → Layout and effects**. |
| **Hot-reload a custom theme** | Open **Settings → Theme → Custom theme file** and click **Watch file…** (or edit `themes/*.json` during `pnpm dev`). |
| **Backup & restore** | Open **Settings → Backup and about** — exports `format: "shimmer-tab", version: 2` (compatible with upstream Shimmer Tab) plus Glint Tab's `extras`, `theme`, and `engineIcons`. |

---

## What Glint Tab Adds on Top of Shimmer Tab 2.0

- **Extra browser & OS logos:** Adds **Vivaldi**, **Opera**, **Opera GX**, **Arc**, and **9 OS marks** (Linux, FreeBSD, Windows, macOS, Android, Arch, Debian, Ubuntu, CachyOS) on top of upstream's base 6 Chromium logos (`#17`).
- **Search bar action buttons (hidden by default):** Uniform, reorderable icon buttons for **Image search** (`Lens`, `Bing`, `Yandex`, `TinEye`), **Voice search** (on-device `processLocally` first), one-shot **AI Mode** with provider picker (**Google AI Mode**, **Perplexity**, **ChatGPT Search**, **Duck.ai**, **Claude**, **Custom**), and one-shot **Incognito search** with its own engine & custom engine icon upload.
- **Custom theme hot reload:** Keep `themes/*.json` synced live via Vite HMR (`glint:themes-updated`), **Watch file…** (`showOpenFilePicker`), or auto-reload polling — alongside all 14 built-in upstream themes (including OLED **Black** and **White**).
- **Visual controls & 12 ambient effects:** **Wallpaper dim intensity** (`0–100%` + `Auto`, synced in `boot.js`), **global transparency** slider across the search bar, corner buttons, shortcut/folder plates, Settings, popovers, widgets, Command Palette, and dialogs, plus 12 lazy-loaded ambient effects (**Aurora**, **Snow**, **Mist drift**, **Silk waves**, **Prism rays**, **Bokeh orbs**, **Floating dust**, **Sakura petals**, **Autumn leaves**, **Glass bubbles**, **Rain**, **Shooting stars**) with **Subtle / Medium / Rich / Extra** intensity tiers.
- **Optional widgets, popovers & UI polish:** **Notes**, **Pomodoro**, **Todo**, **MiniCalendar** (date click), **World clock popover** (clock click), click-only mutually exclusive top-bar popovers, **`Ctrl+K` command palette**, **Minimal / Bold / Mono / Analog** clock styles, **custom date formats**, **clock & date font size** (`11–28px`), logo size/tint, greeting modes, and bright-wallpaper dark/light theme decoupling.

Everything from **Shimmer Tab 2.0** is preserved: video wallpapers (up to 100 MB), picture pan/zoom framing, folder tabs, custom shortcut icons & 2-line names, local tab/bookmark/history search, `Ctrl+Enter` `www. .com`, focus-in-search, New Year snow, redesigned 9-page Settings, and the updated Prism performance patches.

---

## Development

See [`docs/README.md`](docs/README.md) for architecture, guides, and API reference, and [`AGENTS.md`](AGENTS.md) for repo invariants.

```sh
cd helium-newtab
npx tsc --noEmit && pnpm build && pnpm build:web
cd .. && node scripts/check-docs.mjs
```

---

## Privacy & Credits

- Zero accounts, zero analytics, zero extra mandatory permissions — see [`PRIVACY.md`](PRIVACY.md).
- Upstream **Shimmer Tab** by **Dmytrii Savin** ([`dmitthedazed/shimmer-tab`](https://github.com/dmitthedazed/shimmer-tab)), plus contributors (`youssbm` / Float, `ErrorZeros`, `u/the_rs43`, and Crowdin translators).
- Asset provenance, licenses, and trademark notices: [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and [`licenses/`](licenses/).
- Licensed under **GPL-3.0** ([`LICENSE`](LICENSE)). Not affiliated with any browser, OS, or AI vendor whose marks or endpoints appear as user-selectable options.
