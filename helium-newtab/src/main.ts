import { mount } from "svelte";
import "@fontsource-variable/instrument-sans";
import "@imput/helium-prism/styles.css";
import "./lock.css";
import "./lock";
import "./pointer";
import App from "./App.svelte";
import { initI18n, needsLocaleLoad } from "./i18n";
import { applyCachedBrowserTheme } from "./theme";
import { applyCachedFavicon } from "./brand/customBrand.svelte";
import { applyCachedTheme, themeState } from "./extras/themes.svelte";
import { reopenForFocus } from "./focus";
import { loadCached } from "./storage.svelte";

applyCachedTheme();
const cached = loadCached();
if (
    !themeState.activeData &&
    !cached.theme &&
    (cached.browserTheme || (cached.pictureColors && cached.background === "image"))
) {
    applyCachedBrowserTheme();
}
applyCachedFavicon();

if (!reopenForFocus()) {
    const start = () => mount(App, { target: document.getElementById("app")! });
    if (needsLocaleLoad()) void initI18n().then(start);
    else start();
}
