<script lang="ts">
    import { Button, IconSearch } from "@imput/helium-prism";
    import { t } from "../i18n";
    import { pop } from "../motion";
    import { offerUndo } from "../undo.svelte";
    import Row from "../Row.svelte";
    import {
        engineIcons,
        removeEngineIcon,
        setEngineIcon,
        type EngineIconKind,
    } from "./engineIcons.svelte";

    let {
        kind,
        compact = false,
    }: {
        kind: EngineIconKind;
        compact?: boolean;
    } = $props();

    const ACCEPT = "image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,image/vnd.microsoft.icon,image/gif,.ico";

    let input: HTMLInputElement | undefined = $state();
    let error = $state("");

    const src = $derived(engineIcons[kind]);

    async function handleFile(file: File | undefined) {
        if (!file) return;
        error = "";
        const err = await setEngineIcon(kind, file);
        if (err) error = err;
        if (input) input.value = "";
    }

    function remove() {
        error = "";
        const restore = removeEngineIcon(kind);
        offerUndo(t("custom_engine_icon_removed"), restore);
    }
</script>

<input
    bind:this={input}
    id="glint-engine-icon-{kind}"
    name="engine-icon-{kind}"
    class="eng-file"
    type="file"
    accept={ACCEPT}
    onchange={(e) => handleFile(e.currentTarget.files?.[0])}
/>

{#if compact}
    <div class="compact-row">
        <div class="compact-left">
            <span class="preview" aria-hidden="true">
                {#if src}
                    <img {src} alt="" draggable="false" />
                {:else}
                    <IconSearch />
                {/if}
            </span>
            <span class="compact-label">{t("custom_engine_icon")}</span>
        </div>
        <div class="compact-btns">
            <button type="button" class="ghost-btn" onclick={() => input?.click()}>
                {src ? t("replace") : t("upload")}
            </button>
            {#if src}
                <button type="button" class="ghost-btn subtle" onclick={remove}>
                    {t("remove")}
                </button>
            {/if}
        </div>
    </div>
    {#if error}
        <p class="compact-err" transition:pop={{ from: 0.96, duration: 150 }}>{error}</p>
    {/if}
{:else}
    <Row name={t("custom_engine_icon")} desc={t("custom_image_desc")}>
        <div class="row-controls">
            {#if src}
                <img class="row-preview" {src} alt="" draggable="false" />
            {/if}
            <Button onclick={() => input?.click()}>
                {src ? t("replace") : t("upload")}
            </Button>
            {#if src}
                <Button transparent onclick={remove}>{t("remove")}</Button>
            {/if}
        </div>
    </Row>
    {#if error}
        <p class="s-note icon-err" transition:pop={{ from: 0.96, duration: 150 }}>{error}</p>
    {/if}
{/if}

<style>
    .eng-file {
        display: none;
    }

    .compact-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }

    .compact-left {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
    }

    .preview {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border-radius: 6px;
        background: var(--helium-elevated-7);
        color: var(--tertiary);
        overflow: hidden;
        flex: 0 0 auto;
    }

    .preview img {
        width: 18px;
        height: 18px;
        object-fit: contain;
        display: block;
    }

    .preview :global(svg) {
        width: 14px;
        height: 14px;
    }

    .compact-label {
        font-size: 12px;
        color: var(--secondary);
    }

    .compact-btns {
        display: inline-flex;
        align-items: center;
        gap: 4px;
    }

    .ghost-btn {
        all: unset;
        box-sizing: border-box;
        padding: 4px 10px !important;
        min-height: 0;
        border-radius: 7px;
        font-size: 12px;
        font-weight: 500;
        color: var(--primary);
        background: var(--helium-elevated-10);
        cursor: pointer;
        transition: background-color calc(0.14s * var(--motion, 1));
    }

    .ghost-btn:hover {
        background: var(--helium-elevated-15);
    }

    .ghost-btn.subtle {
        color: var(--secondary);
        background: transparent;
    }

    .ghost-btn.subtle:hover {
        color: var(--primary);
        background: var(--helium-elevated-10);
    }

    .ghost-btn:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 1px;
    }

    .compact-err {
        margin: 0;
        font-size: 11.5px;
        color: var(--destructive, #e5534b);
    }

    .row-controls {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .row-preview {
        width: 24px;
        height: 24px;
        border-radius: 5px;
        object-fit: contain;
        background: var(--helium-elevated-7);
        padding: 2px;
        box-sizing: border-box;
    }

    .icon-err {
        color: var(--destructive, var(--secondary));
    }
</style>
