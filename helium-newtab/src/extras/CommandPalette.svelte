<script lang="ts">
    import { onMount } from "svelte";
    import { t } from "../i18n";
    import { pop } from "../motion";
    import { isFolder, type Settings, type Shortcut } from "../storage.svelte";
    import { BROWSER_LIST } from "../brand/brands";
    import { THEMES } from "../themes";
    import { extras, saveExtras, type WidgetId } from "./extrasState.svelte";
    import { selectTheme, themeState } from "./themes.svelte";

    type Props = {
        settings: Settings;
        onclose: () => void;
        onOpenSettings: (tab: string) => void;
        onReplayIntro: () => void;
        onFocusSearch: () => void;
    };
    let { settings = $bindable(), onclose, onOpenSettings, onReplayIntro, onFocusSearch }: Props = $props();

    type Cmd = { id: string; group: string; label: string; hint?: string; run: () => void };

    let query = $state("");
    let activeIdx = $state(0);
    let inputEl: HTMLInputElement | undefined = $state();

    function flatLinks(list: Shortcut[], prefix = ""): { title: string; url: string }[] {
        const out: { title: string; url: string }[] = [];
        for (const item of list) {
            if (isFolder(item) && item.items) {
                out.push(...flatLinks(item.items, prefix ? `${prefix} / ${item.title}` : item.title));
            } else if (item.url) {
                out.push({ title: prefix ? `${prefix} / ${item.title}` : item.title, url: item.url });
            }
        }
        return out;
    }

    const toggleWidget = (id: WidgetId) => {
        extras.widgets[id].enabled = !extras.widgets[id].enabled;
        saveExtras();
    };

    const commands = $derived.by<Cmd[]>(() => {
        const list: Cmd[] = [];
        for (const link of flatLinks(settings.links)) {
            list.push({
                id: `link:${link.url}`,
                group: t("shortcuts"),
                label: link.title || link.url,
                hint: link.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
                run: () => (location.href = link.url),
            });
        }
        for (const b of settings.customBangs ?? []) {
            list.push({
                id: `bang:${b.trigger}`,
                group: t("custom_bangs"),
                label: `!${b.trigger} · ${b.service}`,
                hint: b.url,
                run: () => onFocusSearch(),
            });
        }
        list.push(
            { id: "act:search", group: t("cmd_actions"), label: t("cmd_focus_search"), hint: "/", run: onFocusSearch },
            { id: "act:focus", group: t("cmd_actions"), label: t("focus_mode"), hint: settings.quiet ? "On" : "Off", run: () => (settings.quiet = !settings.quiet) },
            { id: "act:style", group: t("cmd_actions"), label: t("logo_style"), hint: settings.logoStyle === "mono" ? t("logo_style_color") : t("logo_style_mono"), run: () => (settings.logoStyle = settings.logoStyle === "mono" ? "color" : "mono") },
            { id: "act:intro", group: t("cmd_actions"), label: t("play_intro"), run: onReplayIntro },
            { id: "w:notes", group: t("optional_widgets"), label: t("widget_notes"), hint: extras.widgets.notes.enabled ? "On" : "Off", run: () => toggleWidget("notes") },
            { id: "w:pomodoro", group: t("optional_widgets"), label: t("widget_pomodoro"), hint: extras.widgets.pomodoro.enabled ? "On" : "Off", run: () => toggleWidget("pomodoro") },
            { id: "w:todo", group: t("optional_widgets"), label: t("widget_todo"), hint: extras.widgets.todo.enabled ? "On" : "Off", run: () => toggleWidget("todo") },
            { id: "w:world", group: t("optional_widgets"), label: t("widget_world_clock"), hint: extras.widgets.worldClock.enabled ? "On" : "Off", run: () => toggleWidget("worldClock") },
            { id: "s:home", group: t("settings"), label: `${t("settings")}: ${t("settings")}`, run: () => onOpenSettings("home") },
            { id: "s:logo", group: t("settings"), label: `${t("settings")}: ${t("logo")}`, run: () => onOpenSettings("logo") },
            { id: "s:search", group: t("settings"), label: `${t("settings")}: ${t("search")}`, run: () => onOpenSettings("search") },
            { id: "s:shortcuts", group: t("settings"), label: `${t("settings")}: ${t("shortcuts")}`, run: () => onOpenSettings("shortcuts") },
            { id: "s:clock", group: t("settings"), label: `${t("settings")}: ${t("date_and_time")}`, run: () => onOpenSettings("clock") },
            { id: "s:weather", group: t("settings"), label: `${t("settings")}: ${t("weather")}`, run: () => onOpenSettings("weather") },
            { id: "s:widgets", group: t("settings"), label: `${t("settings")}: ${t("optional_widgets")}`, run: () => onOpenSettings("widgets") },
            { id: "s:layout", group: t("settings"), label: `${t("settings")}: ${t("layout_and_effects")}`, run: () => onOpenSettings("layout") },
            { id: "s:data", group: t("settings"), label: `${t("settings")}: ${t("backup_and_about")}`, run: () => onOpenSettings("data") },
        );
        for (const b of BROWSER_LIST) {
            list.push({
                id: `logo:${b.id}`,
                group: t("browser_logo"),
                label: b.name,
                hint: b.group === "os" ? t("brand_group_os") : t("brand_group_browsers"),
                run: () => (settings.browserLogo = b.id),
            });
        }
        list.push({
            id: "theme:default",
            group: t("theme"),
            label: `${t("theme")}: ${t("theme_default")}`,
            hint: !settings.theme && !themeState.activeData ? "Active" : undefined,
            run: () => {
                settings.pictureColors = false;
                settings.browserTheme = false;
                settings.theme = "";
                void selectTheme("default");
            },
        });
        for (const [id, th] of Object.entries(THEMES)) {
            list.push({
                id: `theme:${id}`,
                group: t("theme"),
                label: th.name,
                hint: settings.theme === id && !themeState.activeData ? "Active" : th.scheme,
                run: () => {
                    settings.pictureColors = false;
                    settings.browserTheme = false;
                    settings.theme = id;
                    void selectTheme("default");
                },
            });
        }
        for (const th of themeState.list) {
            if (th.id in THEMES) continue;
            list.push({
                id: `custom-theme:${th.id}`,
                group: t("theme"),
                label: th.name,
                hint: themeState.activeId === th.id ? "Active" : th.scheme,
                run: () => void selectTheme(th.id),
            });
        }
        return list;
    });

    const filtered = $derived.by(() => {
        const q = query.trim().toLowerCase();
        if (!q) return commands.slice(0, 14);
        return commands
            .filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q) || c.hint?.toLowerCase().includes(q))
            .slice(0, 16);
    });

    $effect(() => {
        void query;
        activeIdx = 0;
    });

    function run(cmd: Cmd | undefined) {
        if (!cmd) return;
        onclose();
        cmd.run();
    }

    function onKey(e: KeyboardEvent) {
        if (e.key === "Escape") {
            e.preventDefault();
            onclose();
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            activeIdx = filtered.length ? (activeIdx + 1) % filtered.length : 0;
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            activeIdx = filtered.length ? (activeIdx - 1 + filtered.length) % filtered.length : 0;
        } else if (e.key === "Enter") {
            e.preventDefault();
            run(filtered[activeIdx]);
        }
    }

    onMount(() => {
        inputEl?.focus();
    });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
<div class="pal-backdrop" onclick={onclose}>
    <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
    <div class="pal" role="dialog" aria-modal="true" tabindex="-1" aria-label={t("cmd_palette")} onclick={(e) => e.stopPropagation()} transition:pop={{ from: 0.95, duration: 150 }}>
        <input
            bind:this={inputEl}
            bind:value={query}
            onkeydown={onKey}
            placeholder={t("cmd_placeholder")}
            aria-label={t("cmd_palette")}
            spellcheck="false"
        />
        <div class="pal-list" role="listbox">
            {#if filtered.length}
                {#each filtered as cmd, i (cmd.id)}
                    <button
                        type="button"
                        role="option"
                        aria-selected={i === activeIdx}
                        class:active={i === activeIdx}
                        onmouseenter={() => (activeIdx = i)}
                        onclick={() => run(cmd)}
                    >
                        <span class="lbl">{cmd.label}</span>
                        <span class="meta">{cmd.hint ?? cmd.group}</span>
                    </button>
                {/each}
            {:else}
                <p class="empty">{t("cmd_empty")}</p>
            {/if}
        </div>
        <footer class="pal-foot">
            <span>↑↓</span><span>↵</span><span>esc</span>
        </footer>
    </div>
</div>

<style>
    .pal-backdrop {
        position: fixed; inset: 0; z-index: 60;
        display: flex; align-items: flex-start; justify-content: center;
        padding-top: min(16vh, 130px);
        background: rgb(0 0 0 / 0.36);
        backdrop-filter: blur(4px);
    }
    .pal {
        width: min(520px, calc(100vw - 28px));
        overflow: hidden;
        border-radius: 18px;
        background: color-mix(in srgb, var(--background) 86%, transparent);
        backdrop-filter: blur(26px) saturate(1.3);
        box-shadow: 0 0 0 1px var(--helium-elevated-15), 0 24px 64px rgb(0 0 0 / 0.45);
        color: var(--primary);
    }
    input {
        box-sizing: border-box; width: 100%; padding: 15px 18px;
        border: none; border-bottom: 1px solid var(--helium-elevated-10);
        background: transparent; color: var(--primary);
        font: inherit; font-size: 15.5px; outline: none;
    }
    input::placeholder { color: var(--tertiary); }
    .pal-list { max-height: 320px; overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 2px; }
    .pal-list button {
        all: unset; box-sizing: border-box;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 9px 12px; border-radius: 10px; font-size: 13.5px; cursor: pointer;
    }
    .pal-list button.active { background: var(--helium-elevated-15); }
    .lbl { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
    .meta { flex: 0 0 auto; max-width: 190px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; color: var(--tertiary); }
    .empty { margin: 0; padding: 18px; text-align: center; font-size: 13px; color: var(--tertiary); }
    .pal-foot {
        display: flex; gap: 10px; justify-content: flex-end;
        padding: 7px 14px; border-top: 1px solid var(--helium-elevated-10);
        font-size: 11px; color: var(--tertiary);
    }
    .pal-foot span { padding: 1px 6px; border-radius: 5px; background: var(--helium-elevated-10); }
</style>
