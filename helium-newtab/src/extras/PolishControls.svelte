<script lang="ts">
    import { Input } from "@imput/helium-prism";
    import { t } from "../i18n";
    import { grow } from "../motion";
    import type { Settings } from "../storage.svelte";
    import Row from "../Row.svelte";
    import Segmented from "../Segmented.svelte";
    import Swatches from "../Swatches.svelte";
    import { extras, saveExtras, type ClockVariant, type GreetingMode, type LogoSize } from "./extrasState.svelte";

    let { settings, emphasize, part = "all" }: { settings: Settings; emphasize: () => void; part?: "all" | "brand" | "clock" } = $props();

    const tintPresets = [
        { value: "", label: t("default_tint"), color: "var(--primary)" },
        { value: "accent", label: t("accent"), color: "var(--helium-blue, #3450d1)" },
        { value: "#FB542B", label: "Brave", color: "#FB542B" },
        { value: "#1dc7b5", label: "CachyOS", color: "#1dc7b5" },
        { value: "#1793D1", label: "Arch", color: "#1793D1" },
    ];

    const showTint = $derived(settings.logoShown && settings.logoStyle === "mono" && settings.browserLogo !== "custom");
    const showClockStyle = $derived(settings.clock || (settings.logoShown && (settings.logo === "clock" || settings.logo === "bigClock")));
</script>

{#if part !== "clock" && settings.logoShown}
    <div class="more" transition:grow>
        <Row name={t("logo_size")}>
            <Segmented
                small
                label={t("logo_size")}
                options={[
                    { value: "sm", label: "S" },
                    { value: "md", label: "M" },
                    { value: "lg", label: "L" },
                ]}
                value={extras.logoSize}
                onchange={(v) => {
                    extras.logoSize = v as LogoSize;
                    saveExtras();
                    emphasize();
                }}
            />
        </Row>

        {#if showTint}
            <div class="more" transition:grow>
                <Row name={t("logo_tint")}>
                    <Swatches
                        value={extras.logoTint}
                        presets={tintPresets}
                        label={t("logo_tint")}
                        onchange={(v) => {
                            extras.logoTint = v;
                            saveExtras();
                            emphasize();
                        }}
                    />
                </Row>
            </div>
        {/if}

        {#if settings.logo === "greeting"}
            <div class="more" transition:grow>
                <Row name={t("greeting_mode")}>
                    <Segmented
                        small
                        label={t("greeting_mode")}
                        options={[
                            { value: "all", label: t("greeting_all") },
                            { value: "calm", label: t("greeting_calm") },
                            { value: "custom", label: t("custom") },
                        ]}
                        value={extras.greetingMode}
                        onchange={(v) => {
                            extras.greetingMode = v as GreetingMode;
                            saveExtras();
                            emphasize();
                        }}
                    />
                </Row>
                {#if extras.greetingMode === "custom"}
                    <div class="more" transition:grow>
                        <Row name={t("custom_greeting")}>
                            <Input
                                id="glint-custom-greeting"
                                name="customGreeting"
                                small
                                width="190px"
                                bind:value={extras.customGreeting}
                                oninput={saveExtras}
                                aria-label={t("custom_greeting")}
                                placeholder={t("custom_greeting_placeholder")}
                            />
                        </Row>
                    </div>
                {/if}
            </div>
        {/if}
    </div>
{/if}

{#if part !== "brand" && showClockStyle}
    <div class="more" transition:grow>
        <Row name={t("clock_style")} desc={t("clock_style_desc")}>
            <Segmented
                small
                label={t("clock_style")}
                options={[
                    { value: "minimal", label: t("clock_minimal") },
                    { value: "bold", label: t("clock_bold") },
                    { value: "mono", label: t("clock_mono") },
                    { value: "analog", label: t("clock_analog") },
                ]}
                value={extras.clockVariant}
                onchange={(v) => {
                    extras.clockVariant = v as ClockVariant;
                    saveExtras();
                    emphasize();
                }}
            />
        </Row>
    </div>
{/if}
