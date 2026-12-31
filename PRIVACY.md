# Privacy policy

_Glint Tab (fork of Shimmer Tab v2.0.0), last updated December 25, 2026_

Glint Tab is modified from [Shimmer Tab](https://github.com/dmitthedazed/shimmer-tab) (`ffe00af`, v`2.0.0`) to add extra browser/OS logos, custom theme hot-reload, search bar action buttons (hidden by default), one-shot AI provider & incognito search modes, optional voice search, reverse image search, custom search engine icons, optional widgets, and a `Ctrl+K` command palette. Glint Tab replaces your browser's new tab page. It has no account, no analytics, no ads and no server of its own. Nothing you do on the page is sent to the developer.

## What stays in your browser

- **Settings and shortcuts** are saved with `chrome.storage.sync`, so your browser can sync them between your own devices if you use browser sync. A copy is kept in local storage so the page draws correctly on its first frame.
- **Your wallpaper picture, GIF or video** is stored in this browser only (IndexedDB, plus a few brightness numbers and a tiny blurred preview in localStorage); it is never uploaded or synced.
- **Icons, logo, favicon and custom search engine icons you upload** are stored in this browser only (IndexedDB, plus compact localStorage mirrors for instant first-frame painting). They are never uploaded or synced, though they are included when you export a settings backup file. Built-in browser, OS, and search engine logos are bundled locally with no network requests or extra permissions.
- **Open tabs, bookmarks and history** (optional, off by default) are searched on your device as you type, only to list matches under the search bar. They are not stored or sent anywhere.
- **Optional widgets, custom theme state and search button preferences** (`shimmer-extras-v1`, `shimmer-theme-active-v1`, and optional File System Access watched-theme handles in `shimmer-themes-db`) stay in this browser only.
- **Icon, weather and top sites caches** are kept in local storage on your device.
- **Most visited sites** (optional) are read from your browser with the `topSites` API and only shown on the page. They are never sent anywhere.
- **Exported settings** are saved as a file on your computer only when you click Save.

## What leaves your browser, and to whom

The page talks to third parties only to show what you asked for:

| When | Request goes to | What it sends |
|---|---|---|
| Weather is turned on, or the weather wallpaper is picked | [Open-Meteo](https://open-meteo.com) (geocoding and forecast APIs) | The city name you typed and its coordinates; no device location is used. The same request returns current weather, next hours and days |
| A shortcut's or search engine's logo is shown | [svgl.app](https://svgl.app) | Which logo file to download (for example `github_dark.svg`) |
| "Icons for every site" is turned on | The websites in your shortcuts and most visited list | A normal request for the site's page, web app manifest and icon files, without cookies |
| "Check for updates" is turned on (on by default only when installed from the zip, off for store installs), or you click **Check now** | [GitHub](https://github.com) (`white-wolf-err/glint-tab` releases API) | A plain request for the latest release of this fork; no cookies or identifiers |
| You search | The search engine you chose in settings (your browser's default unless you pick another), or the site of a bang you used | Your search text, the same as searching from the address bar |
| "Suggestions" is turned on (off by default) | The suggestion service of the engine you chose | What you type in the search bar, after a short pause, without cookies (only if host permission is granted) |
| You toggle **AI Mode** and submit a search | The AI provider you chose (Google AI Mode, Perplexity, ChatGPT Search, Duck.ai, Claude, or your custom URL) | Your search query for that single search (resets immediately afterward) |
| You click the **Voice search** mic button (optional, hidden by default) | Local on-device speech model when installed (`processLocally`), otherwise your browser's built-in Web Speech API speech service | Audio captured only while listening; stays on-device when a local model is available, never runs in the background, and requires no extra manifest permission |
| You submit an image search | The engine you picked (Google Lens, Bing Visual Search, Yandex Images, or TinEye) | The image URL you entered (or opens the engine's official upload page for local files) |

These requests are made only from your browser, directly to those services. Their own privacy policies apply to them.

## Permissions

- `storage`: save your settings and caches.
- `search`: send searches to your default search engine.
- `favicon`: show the browser's own small site icons.
- Access to `svgl.app`: download vector logos for popular services.
- Optional, asked for when you turn the matching option on:
  - `topSites` for **Most visited**.
  - `sessions` for **Recently closed**.
  - `tabs`, `bookmarks` and `history` for **Tabs, bookmarks and history**.
  - Access to the chosen engine's suggestion service for **Suggestions**.
  - Access to websites (`http://*/*`, `https://*/*`) for **Icons for every site**.
  - Access to `file:///etc/chromium/policies/*` for **Browser colors**, to read the theme color your system set for the browser. Only that folder, and only on your computer.

You can turn these options off and remove the permissions from the extension's details page at any time.

## Selling or sharing data

The extension does not collect, sell, rent or share personal data, and does not use data for advertising, credit scoring or anything unrelated to drawing your new tab page.

## Contact

Questions or issues for this fork: [github.com/white-wolf-err/glint-tab/issues](https://github.com/white-wolf-err/glint-tab/issues) (upstream: [github.com/dmitthedazed/shimmer-tab](https://github.com/dmitthedazed/shimmer-tab))
