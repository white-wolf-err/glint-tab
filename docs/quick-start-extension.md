# Quick start: Install the extension

**End result:** Glint Tab replaces your browser's new tab page as an unpacked Chromium extension.

**Assumes:** no prior Learn section.

## Steps

1. Download `glint-tab-1.5.0.zip` (or newer) from the [latest GitHub Release](https://github.com/white-wolf-err/glint-tab/releases/latest) and extract it to a permanent folder.
2. Open your browser's extensions page:
   - Brave / Brave Origin: `brave://extensions`
   - Chrome / Chromium: `chrome://extensions`
   - Helium: `helium://extensions`
   - Edge: `edge://extensions`
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder (the directory containing `manifest.json`).
5. Open a new tab. Glint Tab loads immediately with auto-detected [brand preset](learn.md#brand-identity-and-custom-media) and [default settings](reference.md#defaults).

## Optional browser toggles

Enable these inside the Glint Tab extension's **Details** page if you use the matching feature:

- **Allow access to file URLs** — required for Upstream **Browser colors** on unmanaged browsers (see [`PRIVACY.md`](../PRIVACY.md)).
- **Allow in Incognito** — required for the **Incognito** search toggle to open searches directly in an Incognito window (see [search bar, engine icons, and modes](learn.md#search-bar-engine-icons-and-modes)).

## Complete result

Your new tab page renders Glint Tab's greeting, search bar, and shortcuts, and updates its tab favicon to match your detected or chosen logo. See [`../README.md`](../README.md#how-to-use) for everyday keyboard shortcuts and controls, or [Learn](learn.md) for how the codebase works.
