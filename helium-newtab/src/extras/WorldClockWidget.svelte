<script lang="ts">
    import { t } from "../i18n";
    import { extras, saveExtras } from "./extrasState.svelte";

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

    $effect(() => {
        const id = setInterval(() => (now = new Date()), 30_000);
        return () => clearInterval(id);
    });

    function fmt(tz: string) {
        try {
            const time = new Intl.DateTimeFormat([], { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
            const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hour12: false }).format(now));
            const day = hour >= 6 && hour < 19;
            // Offset diff from local timezone
            const localStr = now.toLocaleString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
            const targetStr = now.toLocaleString("en-US", { timeZone: tz });
            const diffHrs = Math.round((new Date(targetStr).getTime() - new Date(localStr).getTime()) / 3.6e6);
            const rel = diffHrs === 0 ? "local" : `${diffHrs > 0 ? "+" : ""}${diffHrs}h`;
            return { time, day, rel };
        } catch {
            return { time: "--:--", day: true, rel: "" };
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
</script>

<div class="wc">
    {#each extras.worldClocks as clk (clk.id)}
        {@const f = fmt(clk.tz)}
        <div class="wc-row">
            <span class={["dot", f.day ? "day" : "night"]} aria-hidden="true"></span>
            <span class="wc-name">{clk.label}</span>
            <span class="wc-rel">{f.rel}</span>
            <b class="wc-time">{f.time}</b>
            <button type="button" aria-label={t("remove")} onclick={() => removeZone(clk.id)}>×</button>
        </div>
    {/each}
    {#if available.length}
        <select bind:value={picked} onchange={addZone} aria-label={t("wc_add_zone")}>
            <option value="">+ {t("wc_add_zone")}</option>
            {#each available as z (z.tz)}
                <option value={z.tz}>{z.label}</option>
            {/each}
        </select>
    {/if}
</div>

<style>
    .wc { display: flex; flex-direction: column; gap: 6px; }
    .wc-row { display: grid; grid-template-columns: 7px 1fr auto auto 18px; align-items: center; gap: 7px; font-size: 12.5px; }
    .dot { width: 7px; height: 7px; border-radius: 50%; }
    .dot.day { background: #fbbf24; box-shadow: 0 0 6px rgb(251 191 36 / 0.55); }
    .dot.night { background: #818cf8; }
    .wc-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .wc-rel { font-size: 10.5px; color: var(--tertiary); font-variant-numeric: tabular-nums; }
    .wc-time { font-weight: 600; font-variant-numeric: tabular-nums; }
    .wc-row button { all: unset; cursor: pointer; text-align: center; color: var(--tertiary); font-size: 14px; border-radius: 4px; }
    .wc-row button:hover { color: var(--primary); background: var(--helium-elevated-15); }
    select {
        box-sizing: border-box; width: 100%; margin-top: 2px; padding: 5px 8px; border: none; border-radius: 8px;
        background: var(--helium-elevated-7); color: var(--secondary); font: inherit; font-size: 11.5px; cursor: pointer; outline: none;
    }
    select :global(option) { background: var(--background); color: var(--primary); }
</style>
