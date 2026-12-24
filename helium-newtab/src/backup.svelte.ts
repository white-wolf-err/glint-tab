// Backup file: uses format "shimmer-tab" so original Shimmer Tab unwraps `settings` cleanly
// and ignores Glint Tab's top-level `fork`, `extras`, `theme`, and `customImages` fields.
import { brandState, restoreCustomImage } from "./brand/customBrand.svelte";
import { engineIcons, restoreEngineIcon } from "./extras/engineIcons.svelte";
import { extras, replaceExtras } from "./extras/extrasState.svelte";
import { applyImportedThemePrefs, snapshotThemePrefs } from "./extras/themes.svelte";
import { t } from "./i18n";
import { countLinks, defaults, normalize, parseShortcuts, type Settings } from "./storage.svelte";

const FORMAT = "shimmer-tab";
const FORK = "glint-tab";
const OLD_FORMATS = ["glint-tab", "helium-prism-newtab"];

type CustomImagesBackup = {
    logo?: string | null;
    favicon?: string | null;
    engineNormal?: string | null;
    engineIncognito?: string | null;
};

/** downloads all Glint Tab settings (plus extras, active theme, and custom images) as a JSON file */
export function exportSettings(settings: Settings) {
    const hasCustomImages =
        !!brandState.customLogo || !!brandState.customFavicon || !!engineIcons.normal || !!engineIcons.incognito;
    const data: Record<string, unknown> = {
        format: FORMAT,
        fork: FORK,
        version: 1,
        exported: new Date().toISOString(),
        settings: $state.snapshot(settings),
        extras: $state.snapshot(extras),
        theme: snapshotThemePrefs(),
    };
    if (hasCustomImages) {
        const customImages: CustomImagesBackup = {
            logo: brandState.customLogo,
            favicon: brandState.customFavicon,
            engineNormal: engineIcons.normal,
            engineIncognito: engineIcons.incognito,
        };
        data.customImages = customImages;
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `glint-tab-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return t("saved_to_your_downloads");
}

/** a backup replaces the settings (and optional Glint Tab extras/theme/images); a list of links is added to shortcuts */
export async function importSettings(file: File, settings: Settings) {
    try {
        const data = JSON.parse(await file.text());
        const added = Array.isArray(data) || Array.isArray(data?.shortcuts) || Array.isArray(data?.yasd?.bookmarks) ? parseShortcuts(JSON.stringify(data)) : [];
        if (added.length) {
            settings.links = [...settings.links, ...added];
            return { ok: true, text: t("shortcuts_added", { count: countLinks(added) }) };
        }
        const wrapped = data?.format === FORMAT || OLD_FORMATS.includes(data?.format);
        const raw = wrapped ? data.settings : data;
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error();
        Object.assign(settings, normalize(raw));
        if (wrapped) {
            if ("extras" in data) replaceExtras(data.extras);
            if ("theme" in data) applyImportedThemePrefs(data.theme);
            if (data.customImages && typeof data.customImages === "object" && !Array.isArray(data.customImages)) {
                const imgs = data.customImages as Record<string, unknown>;
                const tasks: Promise<void>[] = [];
                if ("logo" in imgs) tasks.push(restoreCustomImage("logo", imgs.logo));
                if ("favicon" in imgs) tasks.push(restoreCustomImage("favicon", imgs.favicon));
                if ("engineNormal" in imgs) tasks.push(restoreEngineIcon("normal", imgs.engineNormal));
                if ("engineIncognito" in imgs) tasks.push(restoreEngineIcon("incognito", imgs.engineIncognito));
                await Promise.all(tasks);
            }
        }
        return { ok: true, text: t("backup_loaded") };
    } catch {
        return { ok: false, text: t("that_file_isn_t") };
    }
}

export function resetSettings(settings: Settings) {
    Object.assign(settings, structuredClone(defaults));
    return t("back_to_defaults");
}
