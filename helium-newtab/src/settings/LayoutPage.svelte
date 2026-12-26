<script lang="ts">
    import { Button, Dropdown, Toggle } from "@imput/helium-prism";
    import { t } from "../i18n";
    import { grow, SPEEDS } from "../motion";
    import { isNewYearSeason } from "../season";
    import { extras, saveExtras, type AmbientEffect, type EffectIntensity } from "../extras/extrasState.svelte";
    import type { Settings } from "../storage.svelte";
    import Row from "../Row.svelte";
    import Segmented from "../Segmented.svelte";
    import List from "./List.svelte";
    import PositionPad from "./PositionPad.svelte";
    import Switch from "./Switch.svelte";

    type Props = {
        settings: Settings;
        emphasize: () => void;
        /** plays the whole entrance again, wallpaper and page (App.svelte) */
        replayIntro?: () => void;
    };
    let { settings = $bindable(), emphasize, replayIntro }: Props = $props();

    // 0.5×, 0.75×, 1×, … in the page's language
    const number = new Intl.NumberFormat(document.documentElement.lang.replace("_", "-"));
    const speeds = SPEEDS.map((s) => ({ value: String(s), label: `${number.format(s)}×` }));
    const ambientOptions: { value: AmbientEffect; label: string }[] = [
        { value: "none", label: t("off") },
        { value: "aurora", label: t("fx_aurora") },
        { value: "snow", label: t("fx_snow") },
        { value: "fog", label: t("fx_fog") },
        { value: "waves", label: t("fx_waves") },
        { value: "prism", label: t("fx_prism") },
        { value: "bokeh", label: t("fx_bokeh") },
        { value: "dust", label: t("fx_dust") },
        { value: "petals", label: t("fx_petals") },
        { value: "leaves", label: t("fx_leaves") },
        { value: "bubbles", label: t("fx_bubbles") },
        { value: "rain", label: t("fx_rain") },
        { value: "meteor", label: t("fx_meteor") },
    ];

    const isGlassAuto = $derived(extras.glassTransparency === null);
    const autoGlassPct = $derived(settings.effects === "beauty" ? 78 : settings.effects === "balanced" ? 68 : 20);
    const glassPct = $derived(extras.glassTransparency ?? autoGlassPct);
    const glassText = $derived(isGlassAuto ? t("glass_auto_value", { percent: autoGlassPct }) : `${glassPct}%`);

    function onGlassInput(e: Event & { currentTarget: HTMLInputElement }) {
        extras.glassTransparency = Number(e.currentTarget.value);
        saveExtras();
        emphasize();
    }

    function resetGlass() {
        extras.glassTransparency = null;
        saveExtras();
        emphasize();
    }
</script>

<List>
    <Row name={t("position")}>
        <PositionPad bind:settings onchange={emphasize} />
    </Row>
    <Toggle bind:checked={settings.idleFade} name={t("hide_when_idle")} />
    <!-- only when it does something -->
    {#if isNewYearSeason(new Date()) && settings.effects !== "performance" && !["stars", "weather"].includes(settings.background)}
        <Toggle bind:checked={settings.snow} name={t("new_year_snow")} />
    {/if}
</List>

<List>
    <Row name={t("effects")}>
        <Segmented
            small
            label={t("effects")}
            options={[
                { value: "performance", label: t("fx_performance") },
                { value: "balanced", label: t("fx_balanced") },
                { value: "beauty", label: t("fx_beauty") },
            ]}
            bind:value={settings.effects}
            onchange={() => {
                // set by hand: never switched to Speed on our own again (App.svelte, perf.ts)
                settings.effectsChosen = true;
                settings.effectsAuto = false;
            }}
        />
    </Row>
    <div class="glass-row">
        <div class="glass-head">
            <label class="glass-label" for="glint-glass-transparency">{t("glass_transparency")}</label>
            <div class="glass-readout">
                {#if !isGlassAuto}
                    <button type="button" class="glass-reset" onclick={resetGlass}>{t("dim_auto")}</button>
                {/if}
                <span class="glass-value">{glassText}</span>
            </div>
        </div>
        <input
            id="glint-glass-transparency"
            name="glassTransparency"
            type="range"
            class="glass-slider"
            min="0"
            max="100"
            step="1"
            value={glassPct}
            aria-valuetext={glassText}
            style:--pct="{glassPct}%"
            oninput={onGlassInput}
            ondblclick={resetGlass}
        />
    </div>
    <!-- Speed has no motion at all -->
    {#if settings.effects !== "performance"}
        <div class="more" transition:grow>
            <Row name={t("animation_speed")}>
                <Dropdown
                    width="104px"
                    aria-label={t("animation_speed")}
                    options={speeds}
                    value={String(settings.animSpeed)}
                    onchange={(e) => (settings.animSpeed = Number(e.currentTarget.value))}
                />
            </Row>
            <Row name={t("intro_animation")}>
                <div class="intro">
                    {#if replayIntro}<Button onclick={replayIntro}>{t("play_intro")}</Button>{/if}
                    <Switch bind:checked={settings.intro} label={t("intro_animation")} />
                </div>
            </Row>
            <Row name={t("ambient_effect")} desc={t("ambient_effect_desc")}>
                <Dropdown
                    id="glint-ambient-effect"
                    name="ambientEffect"
                    width="148px"
                    aria-label={t("ambient_effect")}
                    options={ambientOptions}
                    value={extras.ambientEffect}
                    onchange={(e) => {
                        extras.ambientEffect = e.currentTarget.value as AmbientEffect;
                        saveExtras();
                        emphasize();
                    }}
                />
            </Row>
            {#if extras.ambientEffect !== "none"}
                <div class="more" transition:grow>
                    <Row name={t("effect_intensity")}>
                        <Segmented
                            small
                            label={t("effect_intensity")}
                            options={[
                                { value: "subtle", label: t("fx_subtle") },
                                { value: "normal", label: t("medium") },
                                { value: "rich", label: t("fx_rich") },
                                { value: "extra", label: t("fx_extra") },
                            ]}
                            value={extras.effectIntensity}
                            onchange={(v) => {
                                extras.effectIntensity = v as EffectIntensity;
                                saveExtras();
                                emphasize();
                            }}
                        />
                    </Row>
                </div>
            {/if}
        </div>
    {/if}
</List>

<style>
    .intro {
        display: flex;
        align-items: center;
        gap: 12px;
        padding-right: 4px;
    }

    .glass-row {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 14px 12px;
    }

    .glass-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }

    .glass-label {
        font-size: 15px;
        font-weight: 500;
        color: var(--primary);
    }

    .glass-readout {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-variant-numeric: tabular-nums;
    }

    .glass-value {
        font-size: 13px;
        color: var(--secondary);
        white-space: nowrap;
    }

    .glass-reset {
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

    .glass-reset:hover {
        color: var(--primary);
        background: var(--helium-elevated-20);
    }

    .glass-reset:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 2px;
    }

    .glass-slider {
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

    .glass-slider:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 3px;
        border-radius: 999px;
    }

    .glass-slider::-webkit-slider-runnable-track {
        height: 6px;
        border-radius: 999px;
        background: linear-gradient(
            to right,
            var(--helium-elevated) 0%,
            var(--helium-elevated) var(--pct, 78%),
            var(--helium-elevated-15) var(--pct, 78%),
            var(--helium-elevated-15) 100%
        );
    }

    .glass-slider::-webkit-slider-thumb {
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

    .glass-slider:hover::-webkit-slider-thumb {
        transform: scale(1.1);
    }

    .glass-slider:active::-webkit-slider-thumb {
        transform: scale(0.98);
    }

    .glass-slider::-moz-range-track {
        height: 6px;
        border-radius: 999px;
        background: var(--helium-elevated-15);
    }

    .glass-slider::-moz-range-progress {
        height: 6px;
        border-radius: 999px;
        background: var(--helium-elevated);
    }

    .glass-slider::-moz-range-thumb {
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
        .glass-reset,
        .glass-slider::-webkit-slider-thumb {
            transition: none;
        }
    }
</style>
