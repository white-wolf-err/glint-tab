<script lang="ts">
    import { onMount } from "svelte";
    import { t } from "../i18n";
    import { pop } from "../motion";
    import { ENGINES, suggestEndpoint } from "../engines";
    import { grantOrigin } from "../permissions.svelte";
    import type { Settings } from "../storage.svelte";
    import { extras, saveExtras, validateCustomBangUrl } from "./extrasState.svelte";
    import EngineIcon from "./EngineIcon.svelte";
    import CustomEngineIconControl from "./CustomEngineIconControl.svelte";

    let {
        settings = $bindable(),
        incognito = false,
        onclose,
        onpick,
    }: {
        settings: Settings;
        incognito?: boolean;
        onclose: () => void;
        onpick?: () => void;
    } = $props();

    let root: HTMLElement | undefined = $state();
    let customInput: HTMLInputElement | undefined = $state();
    let showCustom = $state(false);
    let customUrl = $state("");
    let error = $state("");

    const options = $derived([
        { value: "browser", label: t("browser_default") },
        ...Object.entries(ENGINES).map(([value, e]) => ({ value, label: e.name })),
        { value: "custom", label: t("custom") },
    ]);

    const current = $derived(incognito ? extras.incognitoEngine : settings.engine);
    const savedCustom = $derived(incognito ? extras.incognitoCustomEngine : settings.customEngine);

    function pick(value: string) {
        if (value === "custom") {
            customUrl = savedCustom;
            showCustom = true;
            error = "";
            queueMicrotask(() => customInput?.focus());
            return;
        }
        if (incognito) {
            extras.incognitoEngine = value;
            saveExtras();
        } else {
            settings.engine = value;
            if (settings.suggestions) {
                const endpoint = suggestEndpoint(value);
                if (endpoint) {
                    void grantOrigin(endpoint).then((ok) => {
                        if (!ok) settings.suggestions = false;
                    });
                }
            }
        }
        onclose();
        onpick?.();
    }

    function saveCustom(e: SubmitEvent) {
        e.preventDefault();
        e.stopPropagation();
        const trimmed = customUrl.trim();
        if (!validateCustomBangUrl(trimmed)) {
            error = t("cbang_err_url");
            return;
        }
        error = "";
        if (incognito) {
            extras.incognitoEngine = "custom";
            extras.incognitoCustomEngine = trimmed;
            saveExtras();
        } else {
            settings.engine = "custom";
            settings.customEngine = trimmed;
        }
        onclose();
        onpick?.();
    }

    onMount(() => {
        if (current === "custom") {
            customUrl = savedCustom;
            showCustom = true;
        }
        const onDown = (e: PointerEvent) => {
            const target = e.target as HTMLElement | null;
            if (!root?.contains(target) && !target?.closest(".search-icon-btn")) onclose();
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.stopPropagation();
                onclose();
            }
        };
        addEventListener("pointerdown", onDown, true);
        addEventListener("keydown", onKey, true);
        return () => {
            removeEventListener("pointerdown", onDown, true);
            removeEventListener("keydown", onKey, true);
        };
    });
</script>

<div bind:this={root} class="eng-menu" role="menu" aria-label={incognito ? t("incognito_engine") : t("search_engine")} transition:pop={{ from: 0.95, duration: 140 }}>
    <div class="eng-head">
        <span>{incognito ? t("incognito_engine") : t("search_engine")}</span>
        {#if incognito}
            <span class="inc-badge">{t("incognito")}</span>
        {/if}
    </div>
    <div class="eng-grid">
        {#each options as opt (opt.value)}
            <button
                type="button"
                role="menuitemradio"
                aria-checked={current === opt.value}
                class={["eng-item", current === opt.value && "active"]}
                onclick={() => pick(opt.value)}
            >
                <span class="eng-label">
                    <EngineIcon
                        engine={opt.value}
                        {incognito}
                        hasIncognitoCustomUrl={!!extras.incognitoCustomEngine}
                        size={15}
                    />
                    <span>{opt.label}</span>
                </span>
                {#if current === opt.value}
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5l10 -10" /></svg>
                {/if}
            </button>
        {/each}
    </div>

    {#if showCustom}
        <form class="custom-form" onsubmit={saveCustom}>
            <input
                bind:this={customInput}
                bind:value={customUrl}
                type="url"
                placeholder="https://example.com/?q=%s"
                aria-label={t("custom_engine")}
                spellcheck="false"
            />
            <CustomEngineIconControl kind={incognito ? "incognito" : "normal"} compact />
            <div class="custom-row">
                <span class="custom-hint">{t("custom_engine_url")}</span>
                <button type="submit" class="save-btn">{t("save")}</button>
            </div>
            {#if error}
                <p class="custom-err">{error}</p>
            {/if}
        </form>
    {/if}
</div>

<style>
    .eng-menu {
        position: absolute;
        top: calc(100% + 8px);
        left: 0;
        z-index: 20;
        width: min(348px, calc(100vw - 32px));
        padding: 8px;
        border-radius: 16px;
        background: var(--background);
        outline: 1.5px solid var(--helium-elevated-15);
        outline-offset: -1.5px;
        box-shadow: 4px 8px 28px 0 var(--tooltip-shadow, rgb(0 0 0 / 0.3));
        transform-origin: top left;
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .eng-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 3px;
    }

    .eng-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 10px 4px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        color: var(--tertiary);
    }

    .inc-badge {
        padding: 1px 6px;
        border-radius: 999px;
        background: var(--helium-elevated-15);
        color: var(--primary);
        font-size: 10px;
    }

    .eng-item {
        all: unset;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        width: 100%;
        min-height: 0;
        padding: 7px 10px !important;
        border-radius: 10px;
        font-size: 13.5px;
        color: var(--secondary);
        cursor: pointer;
        transition: background-color calc(0.14s * var(--motion, 1)), color calc(0.14s * var(--motion, 1));
    }

    .eng-label {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
    }

    .eng-label > span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .eng-item:hover,
    .eng-item.active {
        background: var(--helium-elevated-10);
        color: var(--primary);
    }

    .eng-item:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: -2px;
    }

    .custom-form {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: 4px;
        padding: 8px 6px 4px;
        border-top: 1px solid var(--helium-elevated-10);
    }

    .custom-form input {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        padding: 7px 10px;
        border: none;
        border-radius: 9px;
        background: var(--helium-elevated-7);
        color: var(--primary);
        font: inherit;
        font-size: 12.5px;
        outline: none;
    }
    .custom-form input:focus { box-shadow: 0 0 0 1.5px var(--helium-elevated-40); }
    .custom-form input::placeholder { color: var(--tertiary); }

    .custom-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }
    .custom-hint {
        font-size: 11px;
        color: var(--tertiary);
    }
    .save-btn {
        all: unset;
        box-sizing: border-box;
        padding: 5px 12px !important;
        min-height: 0;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 500;
        color: #fff;
        background: var(--helium-blue, #3450d1);
        cursor: pointer;
    }
    .save-btn:hover { filter: brightness(1.08); }
    .custom-err {
        margin: 0;
        font-size: 11.5px;
        color: var(--destructive, #e5534b);
    }
</style>
