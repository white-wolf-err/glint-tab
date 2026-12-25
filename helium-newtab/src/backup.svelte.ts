// Backup file: everything lives in `settings` (shortcuts included), so that's the file.
// Version 2 adds the uploaded shortcut icons (`icons`, id → base64 picture) and the user's own
// logo and tab icon (`brand`), which live in IndexedDB and don't sync. Wallpapers stay out: they are far bigger.
import { brandImages, restoreBrandImages, restoreCustomImage } from "./brand/customBrand.svelte";
import { engineIcons, restoreEngineIcon } from "./extras/engineIcons.svelte";
import { extras, replaceExtras } from "./extras/extrasState.svelte";
import { applyImportedThemePrefs, snapshotThemePrefs } from "./extras/themes.svelte";
import { t } from "./i18n";
import { iconData, restoreIcon } from "./customIcons";
import { countLinks, defaults, iconIds, normalize, parseShortcuts, type Settings } from "./storage.svelte";

const FORMAT = "shimmer-tab";
const FORK = "glint-tab";
const OLD_FORMATS = ["glint-tab", "helium-prism-newtab"];

/** downloads the settings as a file; returns the note to show */
export async function exportSettings(settings: Settings) {
    const snapshot = $state.snapshot(settings);
    const icons: Record<string, { type: string; data: string }> = {};
    for (const id of new Set(iconIds(snapshot.links))) {
        const icon = await iconData(id);
        if (icon) icons[id] = icon;
    }
    const engineImgs = {
        normal: engineIcons.normal,
        incognito: engineIcons.incognito,
    };
    const data = {
        format: FORMAT,
        fork: FORK,
        version: 2,
        exported: new Date().toISOString(),
        settings: snapshot,
        icons,
        brand: brandImages(),
        extras: $state.snapshot(extras),
        theme: snapshotThemePrefs(),
        ...(engineImgs.normal || engineImgs.incognito ? { engineIcons: engineImgs } : {}),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `glint-tab-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return t("saved_to_your_downloads");
}

/** a backup replaces the settings; a list of links (or a Yet Another Speed Dial export) is added to the shortcuts */
export async function importSettings(file: File, settings: Settings) {
    try {
        const data = JSON.parse(await file.text());
        const added = Array.isArray(data) || Array.isArray(data?.shortcuts) || Array.isArray(data?.yasd?.bookmarks) ? parseShortcuts(JSON.stringify(data)) : [];
        if (added.length) {
            settings.links = [...settings.links, ...added];
            return { ok: true, text: t("shortcuts_added", { count: countLinks(added) }) };
        }
        const raw = data?.format === FORMAT || OLD_FORMATS.includes(data?.format) ? data.settings : data;
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error();
        // pictures first, so the shortcuts that use them show them right away
        const icons = data?.icons && typeof data.icons === "object" ? data.icons : {};
        for (const [id, icon] of Object.entries(icons)) await restoreIcon(id, icon);
        await restoreBrandImages(data?.brand);
        if (data?.customImages && typeof data.customImages === "object") {
            const ci = data.customImages as Record<string, unknown>;
            if (ci.logo) await restoreCustomImage("logo", ci.logo);
            if (ci.favicon) await restoreCustomImage("favicon", ci.favicon);
            if (ci.engineNormal) await restoreEngineIcon("normal", ci.engineNormal);
            if (ci.engineIncognito) await restoreEngineIcon("incognito", ci.engineIncognito);
        }
        if (data?.engineIcons && typeof data.engineIcons === "object") {
            const ei = data.engineIcons as Record<string, unknown>;
            if (ei.normal) await restoreEngineIcon("normal", ei.normal);
            if (ei.incognito) await restoreEngineIcon("incognito", ei.incognito);
        }
        if (data?.extras && typeof data.extras === "object") replaceExtras(data.extras);
        if (data?.theme && typeof data.theme === "object") applyImportedThemePrefs(data.theme);
        Object.assign(settings, normalize(raw));
        return { ok: true, text: t("backup_loaded") };
    } catch {
        return { ok: false, text: t("that_file_isn_t") };
    }
}

export function resetSettings(settings: Settings) {
    Object.assign(settings, structuredClone(defaults));
    return t("back_to_defaults");
}
