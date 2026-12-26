<script lang="ts">
    import { onMount } from "svelte";
    import { t } from "../i18n";
    import { pop } from "../motion";
    import { extras, saveExtras } from "./extrasState.svelte";

    let { onclose, hour12 = false }: { onclose: () => void; hour12?: boolean } = $props();

    const COMMON_ZONES = [
        { label: "UTC", tz: "UTC" },
        { label: "London", tz: "Europe/London" },
        { label: "Berlin", tz: "Europe/Berlin" },
        { label: "Paris", tz: "Europe/Paris" },
        { label: "Dubai", tz: "Asia/Dubai" },
        { label: "India (IST)", tz: "Asia/Kolkata" },
        { label: "Singapore", tz: "Asia/Singapore" },
        { label: "Tokyo", tz: "Asia/Tokyo" },
        { label: "Sydney", tz: "Australia/Sydney" },
        { label: "New York", tz: "America/New_York" },
        { label: "Chicago", tz: "America/Chicago" },
        { label: "San Francisco", tz: "America/Los_Angeles" },
    ];

    let now = $state(new Date());
    let picked = $state("");
    let root: HTMLElement | undefined = $state();

    function fmt(tz: string) {
        try {
            const time = new Intl.DateTimeFormat([], {
                timeZone: tz,
                hour: "2-digit",
                minute: "2-digit",
                hour12,
            }).format(now);
            const dateStr = new Intl.DateTimeFormat([], {
                timeZone: tz,
                weekday: "short",
                day: "numeric",
                month: "short",
            }).format(now);
            const hour = Number(
                new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hour12: false }).format(now),
            );
            const day = hour >= 6 && hour < 19;
            const localStr = now.toLocaleString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
            const targetStr = now.toLocaleString("en-US", { timeZone: tz });
            const diffHrs = Math.round(((new Date(targetStr).getTime() - new Date(localStr).getTime()) / 3.6e6) * 2) / 2;
            const rel = diffHrs === 0 ? t("wc_local") : `${diffHrs > 0 ? "+" : ""}${diffHrs}h`;
            return { time, dateStr, day, rel };
        } catch {
            return { time: "--:--", dateStr: "", day: true, rel: "" };
        }
    }

    function addZone() {
        const z = COMMON_ZONES.find((c) => c.tz === picked);
        if (!z || extras.worldClocks.some((w) => w.tz === z.tz)) return;
        extras.worldClocks = [...extras.worldClocks, { id: z.tz, label: z.label, tz: z.tz }];
        picked = "";
        saveExtras();
    }

    function removeZone(id: string) {
        extras.worldClocks = extras.worldClocks.filter((c) => c.id !== id);
        saveExtras();
    }

    const available = $derived(COMMON_ZONES.filter((z) => !extras.worldClocks.some((w) => w.tz === z.tz)));
    const localTime = $derived(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12 }));

    onMount(() => {
        const id = setInterval(() => (now = new Date()), 15_000);
        const onDown = (e: PointerEvent) => {
            if (!root?.contains(e.target as Node) && !(e.target as HTMLElement | null)?.closest(".wc-trigger")) {
                onclose();
            }
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onclose();
        addEventListener("pointerdown", onDown, true);
        addEventListener("keydown", onKey, true);
        return () => {
            clearInterval(id);
            removeEventListener("pointerdown", onDown, true);
            removeEventListener("keydown", onKey, true);
        };
    });
</script>

<div bind:this={root} class="wc-pop" role="dialog" aria-label={t("world_clock")} transition:pop={{ from: 0.95, y: -6, duration: 180 }}>
    <div class="wc-head">
        <h3>{t("world_clock")}</h3>
        <span class="wc-local">{localTime}</span>
    </div>

    <div class="wc-list">
        {#each extras.worldClocks as clk (clk.id)}
            {@const f = fmt(clk.tz)}
            <div class="wc-row">
                <span class={["dot", f.day ? "day" : "night"]} aria-hidden="true"></span>
                <div class="wc-info">
                    <span class="wc-name">{clk.label}</span>
                    <span class="wc-sub">{f.dateStr} · {f.rel}</span>
                </div>
                <b class="wc-time">{f.time}</b>
                <button type="button" class="wc-remove" aria-label="{t('remove')} {clk.label}" onclick={() => removeZone(clk.id)}>×</button>
            </div>
        {:else}
            <p class="wc-empty">{t("wc_empty")}</p>
        {/each}
    </div>

    {#if available.length}
        <select id="glint-world-clock-add" name="worldClockZone" bind:value={picked} onchange={addZone} aria-label={t("wc_add_zone")}>
            <option value="">+ {t("wc_add_zone")}</option>
            {#each available as z (z.tz)}
                <option value={z.tz}>{z.label}</option>
            {/each}
        </select>
    {/if}
</div>

<style>
    .wc-pop {
        position: fixed;
        top: calc(28px + var(--bar-font-size, 14px) * 1.45);
        inset-inline: 0;
        margin-inline: auto;
        z-index: 40;
        width: min(320px, calc(100vw - 24px));
        padding: 16px 18px;
        border-radius: 20px;
        color: var(--primary);
        background: var(--surface-glass-bg);
        backdrop-filter: var(--glass-filter);
        box-shadow: 0 0 0 1px var(--helium-elevated-15), 0 18px 48px rgb(0 0 0 / 0.35);
        transform-origin: top center;
    }

    .wc-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 12px;
    }

    h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        letter-spacing: -0.02em;
    }

    .wc-local {
        font-size: 13px;
        color: var(--tertiary);
        font-variant-numeric: tabular-nums;
    }

    .wc-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .wc-row {
        display: grid;
        grid-template-columns: 8px 1fr auto 22px;
        align-items: center;
        gap: 10px;
        padding: 8px 6px 8px 8px;
        border-radius: 10px;
        background: var(--helium-elevated-7);
    }

    .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
    }
    .dot.day {
        background: #fbbf24;
        box-shadow: 0 0 6px rgb(251 191 36 / 0.45);
    }
    .dot.night {
        background: #818cf8;
    }

    .wc-info {
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    .wc-name {
        font-size: 13.5px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .wc-sub {
        font-size: 11px;
        color: var(--tertiary);
        font-variant-numeric: tabular-nums;
    }

    .wc-time {
        font-size: 14px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }

    .wc-remove {
        all: unset;
        box-sizing: border-box;
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        border-radius: 6px;
        cursor: pointer;
        color: var(--tertiary);
        font-size: 15px;
        transition: background-color calc(120ms * var(--motion, 1)), color calc(120ms * var(--motion, 1));
    }

    .wc-remove:hover {
        color: var(--primary);
        background: var(--helium-elevated-15);
    }

    .wc-remove:focus-visible {
        outline: 2px solid var(--helium-elevated);
        outline-offset: 1px;
    }

    .wc-empty {
        margin: 8px 0;
        font-size: 13px;
        color: var(--tertiary);
        text-align: center;
    }

    select {
        box-sizing: border-box;
        width: 100%;
        margin-top: 10px;
        padding: 8px 10px;
        border: none;
        border-radius: 10px;
        background: var(--helium-elevated-10);
        color: var(--secondary);
        font: inherit;
        font-size: 13px;
        cursor: pointer;
        outline: none;
    }

    select:focus-visible {
        outline: 2px solid var(--helium-elevated);
        outline-offset: 1px;
    }

    select :global(option) {
        background: var(--background);
        color: var(--primary);
    }
</style>
