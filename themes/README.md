# Custom Themes

Drop any `.json` theme file into this folder and rebuild (or copy it straight into `helium-newtab/dist/themes/`), or use **Watch file…** in **Settings → Look → Theme** to hot-reload any `.json` file from disk the moment you save it.

## Schema

```json
{
  "name": "My Theme",
  "author": "You",
  "scheme": "dark",
  "colors": {
    "--bg-surface": "#2e3440",
    "--background": "#2e3440",
    "--primary": "#eceff4",
    "--secondary": "#d8dee9",
    "--tertiary": "#81a1c1",
    "--white": "#2e3440",
    "--helium-blue": "#88c0d0",
    "--helium-blue-hover": "#8fbcbb",
    "--helium-blue-press": "#5e81ac",
    "--helium-elevated": "#88c0d0",
    "--tooltip-bg": "#3b4252",
    "--bg-gradient-start": "#242933",
    "--bg-gradient-end": "#3b4252",
    "--stars-top": "#242933",
    "--stars-bottom": "#434c5e",
    "--star-color": "#e5e9f0"
  }
}
```

- `scheme`: `"dark"` or `"light"`.
- Allowed color formats: `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb(...)`, `rgba(...)`, `hsl(...)`, `hsla(...)`.
- Only the 16 CSS color variables listed above are accepted; unknown keys and invalid values are ignored safely.

## Hot Reload

- **Dev (`pnpm dev`)**: Editing any file in `themes/*.json` hot-reloads the extension automatically.
- **Built extension (`brave://extensions`)**:
  - Click **Watch file…** in **Settings → Look → Theme** and pick a `.json` file anywhere on disk — saving the file updates colors live (~1.2s polling, zero extension reload needed).
  - Or edit a file inside `helium-newtab/dist/themes/` with **Auto-reload** turned on (polls every 2s with `cache: "no-store"`).
