<script lang="ts">
    import { onMount } from "svelte";
    import { t } from "../i18n";
    import { pop } from "../motion";

    let { onclose }: { onclose: () => void } = $props();

    const now = new Date();
    let view = $state(new Date(now.getFullYear(), now.getMonth(), 1));
    let root: HTMLElement | undefined = $state();

    const monthLabel = $derived(view.toLocaleDateString([], { month: "long", year: "numeric" }));
    const isCurrentMonth = $derived(view.getFullYear() === now.getFullYear() && view.getMonth() === now.getMonth());

    const weekdays = Array.from({ length: 7 }, (_, i) =>
        new Date(2024, 0, 1 + i).toLocaleDateString([], { weekday: "short" }).slice(0, 2),
    );

    const cells = $derived.by(() => {
        const y = view.getFullYear();
        const m = view.getMonth();
        // Monday-first grid (matches ISO & most desktop calendars)
        const firstDow = (new Date(y, m, 1).getDay() + 6) % 7;
        const daysInMonth = new Date(y, m + 1, 0).getDate();
        const prevDays = new Date(y, m, 0).getDate();
        const out: { day: number; muted: boolean; today: boolean; weekend: boolean }[] = [];

        for (let i = firstDow - 1; i >= 0; i--) {
            out.push({ day: prevDays - i, muted: true, today: false, weekend: out.length % 7 >= 5 });
        }
        for (let d = 1; d <= daysInMonth; d++) {
            const today = y === now.getFullYear() && m === now.getMonth() && d === now.getDate();
            out.push({ day: d, muted: false, today, weekend: out.length % 7 >= 5 });
        }
        while (out.length % 7 !== 0 || out.length < 42) {
            out.push({ day: out.length - firstDow - daysInMonth + 1, muted: true, today: false, weekend: out.length % 7 >= 5 });
        }
        return out;
    });

    const shift = (delta: number) => (view = new Date(view.getFullYear(), view.getMonth() + delta, 1));
    const jumpToday = () => (view = new Date(now.getFullYear(), now.getMonth(), 1));

    onMount(() => {
        const onDown = (e: PointerEvent) => {
            if (!root?.contains(e.target as Node) && !(e.target as HTMLElement | null)?.closest(".cal-trigger")) {
                onclose();
            }
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onclose();
        addEventListener("pointerdown", onDown, true);
        addEventListener("keydown", onKey, true);
        return () => {
            removeEventListener("pointerdown", onDown, true);
            removeEventListener("keydown", onKey, true);
        };
    });
</script>

<div bind:this={root} class="cal-pop" role="dialog" aria-label={monthLabel} transition:pop={{ from: 0.95, y: -6, duration: 180 }}>
    <div class="cal-head">
        <h3>{monthLabel}</h3>
        <div class="cal-nav">
            {#if !isCurrentMonth}
                <button type="button" class="today-btn" onclick={jumpToday}>{t("wx_today")}</button>
            {/if}
            <button type="button" class="nav-btn" aria-label={t("cal_prev")} onclick={() => shift(-1)}>‹</button>
            <button type="button" class="nav-btn" aria-label={t("cal_next")} onclick={() => shift(1)}>›</button>
        </div>
    </div>

    <div class="cal-grid cal-dow">
        {#each weekdays as wd, i}
            <span class:weekend={i >= 5}>{wd}</span>
        {/each}
    </div>

    <div class="cal-grid">
        {#each cells as cell}
            <span class={["day", cell.muted && "muted", cell.today && "today", cell.weekend && "weekend"]}>
                {cell.day}
            </span>
        {/each}
    </div>

    <div class="cal-foot">
        {now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
    </div>
</div>

<style>
    .cal-pop {
        position: fixed;
        top: calc(28px + var(--bar-font-size, 14px) * 1.45);
        inset-inline: 0;
        margin-inline: auto;
        z-index: 40;
        width: min(332px, calc(100vw - 24px));
        padding: 18px 20px 16px;
        border-radius: 20px;
        color: var(--primary);
        background: var(--surface-glass-bg);
        backdrop-filter: var(--glass-filter);
        box-shadow: 0 0 0 1px var(--helium-elevated-15), 0 18px 48px rgb(0 0 0 / 0.35);
        transform-origin: top center;
    }

    .cal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 14px;
    }

    h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        letter-spacing: -0.02em;
    }

    .cal-nav {
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .nav-btn, .today-btn {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 28px;
        border-radius: 8px;
        background: var(--helium-elevated-10);
        color: var(--primary);
        cursor: pointer;
        transition: background-color calc(0.15s * var(--motion, 1));
    }

    .nav-btn { width: 28px; font-size: 18px; line-height: 1; }
    .today-btn { padding: 0 10px; font-size: 12px; font-weight: 500; }
    .nav-btn:hover, .today-btn:hover { background: var(--helium-elevated-20); }
    .nav-btn:focus-visible, .today-btn:focus-visible { outline: 2px solid var(--helium-elevated); outline-offset: 2px; }

    .cal-grid {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 6px;
        text-align: center;
    }

    .cal-dow {
        margin-bottom: 8px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--tertiary);
    }

    .cal-dow .weekend { opacity: 0.65; }

    .day {
        display: grid;
        place-items: center;
        height: 34px;
        border-radius: 10px;
        font-size: 13.5px;
        font-variant-numeric: tabular-nums;
        color: var(--primary);
    }

    .day.weekend { color: var(--secondary); }
    .day.muted { opacity: 0.3; }
    .day.today {
        background: var(--helium-blue, #3450d1);
        color: #fff;
        font-weight: 600;
        box-shadow: 0 2px 10px color-mix(in srgb, var(--helium-blue, #3450d1) 50%, transparent);
    }

    .cal-foot {
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid var(--helium-elevated-10);
        font-size: 12px;
        color: var(--tertiary);
        text-align: center;
    }
</style>
