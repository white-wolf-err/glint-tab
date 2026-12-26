<script lang="ts">
    import { t } from "../i18n";
    import { grow } from "../motion";
    import type { Settings } from "../storage.svelte";
    import { lookAt } from "../wallpaper.svelte";
    import { extras, saveExtras } from "./extrasState.svelte";

    let { settings, emphasize }: { settings: Settings; emphasize: () => void } = $props();

    const veil = $derived(settings.effects === "beauty" ? 0.5 : 1);
    const autoPct = $derived(Math.round(lookAt(settings.imageBlur, veil).scrim * 100));
    const isAuto = $derived(extras.wallpaperDimIntensity === null);
    const shownPct = $derived(extras.wallpaperDimIntensity ?? autoPct);
    const valueText = $derived(isAuto ? t("dim_auto_value", { percent: autoPct }) : `${shownPct}%`);

    function onInput(e: Event & { currentTarget: HTMLInputElement }) {
        extras.wallpaperDimIntensity = Number(e.currentTarget.value);
        saveExtras();
        emphasize();
    }

    function resetAuto() {
        extras.wallpaperDimIntensity = null;
        saveExtras();
        emphasize();
    }
</script>

{#if settings.wallpaperDim}
    <div class="more" transition:grow>
        <div class="dim-row">
            <div class="dim-head">
                <label class="dim-label" for="glint-dim-intensity">{t("dim_intensity")}</label>
                <div class="dim-readout">
                    {#if !isAuto}
                        <button type="button" class="dim-reset" onclick={resetAuto}>{t("dim_auto")}</button>
                    {/if}
                    <span class="dim-value">{valueText}</span>
                </div>
            </div>
            <input
                id="glint-dim-intensity"
                type="range"
                class="dim-slider"
                min="0"
                max="100"
                step="1"
                value={shownPct}
                aria-valuetext={valueText}
                style:--pct="{shownPct}%"
                oninput={onInput}
                ondblclick={resetAuto}
            />
        </div>
    </div>
{/if}

<style>
    .dim-row {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 14px 12px;
    }

    .dim-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }

    .dim-label {
        font-size: 15px;
        font-weight: 500;
        color: var(--primary);
    }

    .dim-readout {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-variant-numeric: tabular-nums;
    }

    .dim-value {
        font-size: 13px;
        color: var(--secondary);
        white-space: nowrap;
    }

    .dim-reset {
        all: unset;
        box-sizing: border-box;
        height: 22px;
        min-height: 0;
        padding: 0 8px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 500;
        line-height: 22px;
        color: var(--secondary);
        background: var(--helium-elevated-10);
        cursor: pointer;
        transition:
            background-color calc(0.14s * var(--motion, 1)) var(--ease-out),
            color calc(0.14s * var(--motion, 1)) var(--ease-out);
    }

    .dim-reset:hover {
        color: var(--primary);
        background: var(--helium-elevated-20);
    }

    .dim-reset:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 2px;
    }

    .dim-slider {
        -webkit-appearance: none;
        appearance: none;
        display: block;
        width: 100%;
        height: 20px;
        margin: 0;
        padding: 0;
        border: none;
        background: transparent;
        cursor: pointer;
    }

    .dim-slider:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 3px;
        border-radius: 999px;
    }

    .dim-slider::-webkit-slider-runnable-track {
        height: 6px;
        border-radius: 999px;
        background: linear-gradient(
            to right,
            var(--helium-elevated) 0%,
            var(--helium-elevated) var(--pct, 50%),
            var(--helium-elevated-15) var(--pct, 50%),
            var(--helium-elevated-15) 100%
        );
    }

    .dim-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        margin-top: -5px;
        border: none;
        border-radius: 50%;
        background: #fff;
        box-shadow:
            0 1px 3px rgb(0 0 0 / 0.32),
            0 0 0 1px rgb(0 0 0 / 0.12);
        transition: transform calc(0.12s * var(--motion, 1)) var(--ease-out);
    }

    .dim-slider:hover::-webkit-slider-thumb {
        transform: scale(1.1);
    }

    .dim-slider:active::-webkit-slider-thumb {
        transform: scale(0.98);
    }

    .dim-slider::-moz-range-track {
        height: 6px;
        border-radius: 999px;
        background: var(--helium-elevated-15);
    }

    .dim-slider::-moz-range-progress {
        height: 6px;
        border-radius: 999px;
        background: var(--helium-elevated);
    }

    .dim-slider::-moz-range-thumb {
        width: 16px;
        height: 16px;
        border: none;
        border-radius: 50%;
        background: #fff;
        box-shadow:
            0 1px 3px rgb(0 0 0 / 0.32),
            0 0 0 1px rgb(0 0 0 / 0.12);
    }

    @media (prefers-reduced-motion: reduce) {
        .dim-reset,
        .dim-slider::-webkit-slider-thumb {
            transition: none;
        }
    }
</style>
