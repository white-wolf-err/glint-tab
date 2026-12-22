<script lang="ts">
    import { Button, Toggle } from "@imput/helium-prism";
    import { t } from "../i18n";
    import { pop } from "../motion";
    import Row from "../Row.svelte";
    import List from "../settings/List.svelte";
    import Section from "../settings/Section.svelte";
    import {
        canWatchFile,
        importLocalThemeFile,
        reloadThemes,
        selectTheme,
        setAutoReload,
        stopWatchingLocalFile,
        themeState,
        watchLocalThemeFile,
    } from "./themes.svelte";

    let fileInput: HTMLInputElement | undefined = $state();
    let { emphasize }: { emphasize: () => void } = $props();

    async function pickPreset(id: string) {
        await selectTheme(id);
        emphasize();
    }

    async function onWatch() {
        if (canWatchFile()) await watchLocalThemeFile();
        else fileInput?.click();
        emphasize();
    }

    async function onFileChange(e: Event) {
        const file = (e.currentTarget as HTMLInputElement).files?.[0];
        if (file) {
            await importLocalThemeFile(file);
            emphasize();
        }
        (e.currentTarget as HTMLInputElement).value = "";
    }
</script>

<Section title={t("theme")}>
    <div class="theme-grid" role="radiogroup" aria-label={t("theme")}>
        <button
            type="button"
            role="radio"
            aria-checked={themeState.activeId === "default"}
            class={["theme-card", "is-default", themeState.activeId === "default" && "active"]}
            onclick={() => pickPreset("default")}
        >
            <span class="swatch default-sw" aria-hidden="true">
                <span class="dot" style:background="#3450d1"></span>
            </span>
            <span class="t-name">{t("default_tint")}</span>
        </button>

        {#each themeState.list as item (item.id)}
            <button
                type="button"
                role="radio"
                aria-checked={themeState.activeId === item.id}
                class={["theme-card", themeState.activeId === item.id && "active"]}
                title={item.author ? `${item.name} — ${item.author}` : item.name}
                onclick={() => pickPreset(item.id)}
            >
                <span
                    class="swatch"
                    style:background="linear-gradient(135deg, {item.preview.gradStart}, {item.preview.bg} 55%, {item.preview.gradEnd})"
                    aria-hidden="true"
                >
                    <span class="dot" style:background={item.preview.accent}></span>
                    <span class="bar" style:background={item.preview.primary}></span>
                </span>
                <span class="t-name">{item.name}</span>
            </button>
        {/each}

        {#if themeState.activeId === "local" && themeState.activeData}
            <button
                type="button"
                role="radio"
                aria-checked={true}
                class="theme-card active"
                onclick={onWatch}
            >
                <span
                    class="swatch"
                    style:background="linear-gradient(135deg, {themeState.activeData.colors['--bg-gradient-start'] ?? themeState.activeData.colors['--background'] ?? '#151932'}, {themeState.activeData.colors['--bg-gradient-end'] ?? '#2d3c7f'})"
                    aria-hidden="true"
                >
                    <span class="dot" style:background={themeState.activeData.colors["--helium-blue"] ?? "#3450d1"}></span>
                </span>
                <span class="t-name">{themeState.activeData.name}</span>
            </button>
        {/if}
    </div>

    <List>
        <Row
            name={t("theme_custom_file")}
            desc={themeState.watchingName ? t("theme_watching", { name: themeState.watchingName }) : t("theme_custom_desc")}
        >
            <div class="t-actions">
                {#if themeState.activeId === "local" && themeState.watchingName}
                    <Button transparent onclick={stopWatchingLocalFile}>{t("theme_stop")}</Button>
                {/if}
                <Button onclick={onWatch}>{canWatchFile() ? t("theme_watch") : t("upload")}</Button>
                <Button transparent onclick={() => reloadThemes()}>{t("theme_reload")}</Button>
            </div>
        </Row>
        <Toggle
            checked={themeState.autoReload}
            onchange={() => setAutoReload(!themeState.autoReload)}
            name={t("theme_auto_reload")}
            desc={t("theme_auto_reload_desc")}
        />
    </List>

    <input bind:this={fileInput} type="file" accept=".json,application/json" hidden onchange={onFileChange} />

    {#if themeState.error}
        <p class="s-note t-err" transition:pop={{ from: 0.96, duration: 150 }}>{themeState.error}</p>
    {/if}
</Section>

<style>
    .theme-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
        margin-bottom: 8px;
    }

    .theme-card {
        all: unset;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 6px;
        border-radius: 12px;
        background: var(--helium-elevated-7);
        cursor: pointer;
        transition: background-color 0.14s, box-shadow 0.14s;
    }

    .theme-card:hover {
        background: var(--helium-elevated-15);
    }

    .theme-card.active {
        background: var(--helium-elevated-15);
        box-shadow: inset 0 0 0 1.5px var(--helium-elevated);
    }

    .theme-card.is-default {
        grid-column: 1 / -1;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        padding: 7px 10px;
    }

    .theme-card.is-default .swatch {
        width: 44px;
        height: 22px;
        flex: none;
    }

    .theme-card.is-default .t-name {
        font-size: 12px;
        text-align: left;
    }

    .theme-card:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 1px;
    }

    .swatch {
        position: relative;
        height: 28px;
        border-radius: 7px;
        overflow: hidden;
        box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.12);
    }

    .default-sw {
        background: linear-gradient(135deg, #151932, #2d3c7f);
    }

    .dot {
        position: absolute;
        right: 6px;
        bottom: 6px;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        box-shadow: 0 0 0 1.5px rgb(0 0 0 / 0.25);
    }

    .bar {
        position: absolute;
        left: 6px;
        top: 7px;
        width: 18px;
        height: 3px;
        border-radius: 999px;
        opacity: 0.85;
    }

    .t-name {
        font-size: 11px;
        font-weight: 500;
        color: var(--primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-align: center;
    }

    .t-actions {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .t-err {
        color: var(--destructive, #e5534b);
    }
</style>
