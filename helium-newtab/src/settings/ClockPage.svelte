<script lang="ts">
    import { Input, Toggle } from "@imput/helium-prism";
    import Select from "../extras/Select.svelte";
    import { t } from "../i18n";
    import { grow } from "../motion";
    import type { Settings } from "../storage.svelte";
    import Row from "../Row.svelte";
    import Segmented from "../Segmented.svelte";
    import {
        DATE_FORMAT_PRESETS,
        extras,
        formatCustomDate,
        saveExtras,
        type ClockVariant,
    } from "../extras/extrasState.svelte";
    import List from "./List.svelte";

    let { settings = $bindable(), emphasize }: { settings: Settings; emphasize: () => void } = $props();

    // a clock in place of the logo's text follows these too
    const used = $derived(
        settings.clock || (settings.logoShown && (settings.logo === "clock" || settings.logo === "bigClock")),
    );

    const presetValues = new Set(DATE_FORMAT_PRESETS.map((p) => p.value));
    let customMode = $state(!presetValues.has(extras.dateFormat));
    const dateDropdownValue = $derived(customMode ? "custom" : extras.dateFormat);
    const previewDate = $derived(formatCustomDate(new Date(), extras.dateFormat));
    const dateOptions = [
        ...DATE_FORMAT_PRESETS.map((p) => ({
            value: p.value,
            label: p.value ? p.label : t("date_format_auto"),
        })),
        { value: "custom", label: t("custom") },
    ];

    function onPresetChange(val: string) {
        if (val === "custom") {
            customMode = true;
            if (!extras.dateFormat) extras.dateFormat = "DDD, D MMM";
        } else {
            customMode = false;
            extras.dateFormat = val;
        }
        saveExtras();
        emphasize();
    }

    function onFontSizeInput(e: Event & { currentTarget: HTMLInputElement }) {
        extras.barFontSize = Number(e.currentTarget.value);
        saveExtras();
        emphasize();
    }

    function resetFontSize() {
        extras.barFontSize = 14;
        saveExtras();
        emphasize();
    }
</script>

<List>
    <div class={["more", !used && "off"]} inert={!used}>
        <Row name={t("format")}>
            <Segmented
                small
                options={[
                    { value: "24", label: t("24h") },
                    { value: "12", label: t("12h") },
                ]}
                value={settings.hour12 ? "12" : "24"}
                label={t("clock_format")}
                onchange={(v) => {
                    settings.hour12 = v === "12";
                    emphasize();
                }}
            />
        </Row>
        <Toggle bind:checked={settings.seconds} onchange={emphasize} name={t("seconds")} />
        <Row name={t("clock_style")} desc={t("clock_style_desc")}>
            <Segmented
                small
                options={[
                    { value: "minimal", label: t("clock_minimal") },
                    { value: "bold", label: t("clock_bold") },
                    { value: "mono", label: t("clock_mono") },
                    { value: "analog", label: t("clock_analog") },
                ]}
                value={extras.clockVariant}
                label={t("clock_style")}
                onchange={(v) => {
                    extras.clockVariant = v as ClockVariant;
                    saveExtras();
                    emphasize();
                }}
            />
        </Row>
        <Row name={t("date_format")} desc={previewDate}>
            <Select
                id="glint-date-format-preset"
                name="dateFormatPreset"
                width="166px"
                aria-label={t("date_format")}
                value={dateDropdownValue}
                options={dateOptions}
                onchange={(e) => onPresetChange(e.currentTarget.value)}
            />
        </Row>
        {#if customMode}
            <div class="more" transition:grow>
                <Row name={t("date_format_custom")} desc={t("date_format_hint")}>
                    <Input
                        id="glint-date-format"
                        name="dateFormat"
                        small
                        width="166px"
                        bind:value={extras.dateFormat}
                        oninput={() => {
                            saveExtras();
                            emphasize();
                        }}
                        aria-label={t("date_format_custom")}
                        placeholder="DDD, D MMM YYYY"
                        spellcheck="false"
                    />
                </Row>
            </div>
        {/if}
        <div class="size-row">
            <div class="size-head">
                <label class="size-label" for="glint-bar-font-size">{t("bar_font_size")}</label>
                <div class="size-readout">
                    {#if extras.barFontSize !== 14}
                        <button type="button" class="size-reset" onclick={resetFontSize}>{t("bar_font_reset")}</button>
                    {/if}
                    <span class="size-value">{extras.barFontSize}px</span>
                </div>
            </div>
            <input
                id="glint-bar-font-size"
                name="barFontSize"
                type="range"
                class="size-slider"
                min="11"
                max="28"
                step="1"
                value={extras.barFontSize}
                aria-valuetext="{extras.barFontSize} pixels"
                style:--pct="{((extras.barFontSize - 11) / (28 - 11)) * 100}%"
                oninput={onFontSizeInput}
                ondblclick={resetFontSize}
            />
        </div>
    </div>
</List>

<style>
    .size-row {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 14px 12px;
    }

    .size-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }

    .size-label {
        font-size: 15px;
        font-weight: 500;
        color: var(--primary);
    }

    .size-readout {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-variant-numeric: tabular-nums;
    }

    .size-value {
        font-size: 13px;
        color: var(--secondary);
        white-space: nowrap;
    }

    .size-reset {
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

    .size-reset:hover {
        color: var(--primary);
        background: var(--helium-elevated-20);
    }

    .size-reset:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 2px;
    }

    .size-slider {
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

    .size-slider:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 3px;
        border-radius: 999px;
    }

    .size-slider::-webkit-slider-runnable-track {
        height: 6px;
        border-radius: 999px;
        background: linear-gradient(
            to right,
            var(--helium-elevated) 0%,
            var(--helium-elevated) var(--pct, 18%),
            var(--helium-elevated-15) var(--pct, 18%),
            var(--helium-elevated-15) 100%
        );
    }

    .size-slider::-webkit-slider-thumb {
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

    .size-slider:hover::-webkit-slider-thumb {
        transform: scale(1.1);
    }

    .size-slider:active::-webkit-slider-thumb {
        transform: scale(0.98);
    }

    .size-slider::-moz-range-track {
        height: 6px;
        border-radius: 999px;
        background: var(--helium-elevated-15);
    }

    .size-slider::-moz-range-progress {
        height: 6px;
        border-radius: 999px;
        background: var(--helium-elevated);
    }

    .size-slider::-moz-range-thumb {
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
        .size-reset,
        .size-slider::-webkit-slider-thumb {
            transition: none;
        }
    }
</style>
