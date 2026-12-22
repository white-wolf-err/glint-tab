<script lang="ts">
    import { t } from "../i18n";

    type Mode = "focus" | "short" | "long";
    const DURATIONS: Record<Mode, number> = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };

    let mode = $state<Mode>("focus");
    let remaining = $state(DURATIONS.focus);
    let running = $state(false);
    let endAt = 0;

    function chime() {
        try {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = 587.33;
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
            osc.connect(gain).connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.75);
        } catch {}
    }

    $effect(() => {
        if (!running) return;
        endAt = Date.now() + remaining * 1000;
        const id = setInterval(() => {
            const next = Math.max(0, Math.round((endAt - Date.now()) / 1000));
            remaining = next;
            if (next === 0) {
                running = false;
                chime();
            }
        }, 250);
        return () => clearInterval(id);
    });

    function switchMode(next: Mode) {
        mode = next;
        running = false;
        remaining = DURATIONS[next];
    }

    const total = $derived(DURATIONS[mode]);
    const pct = $derived(1 - remaining / total);
    const mm = $derived(String(Math.floor(remaining / 60)).padStart(2, "0"));
    const ss = $derived(String(remaining % 60).padStart(2, "0"));
    const R = 32;
    const C = 2 * Math.PI * R;
</script>

<div class="pomo">
    <div class="pomo-modes">
        {#each (["focus", "short", "long"] as const) as m}
            <button type="button" class:active={mode === m} onclick={() => switchMode(m)}>
                {t(m === "focus" ? "pomo_focus" : m === "short" ? "pomo_short" : "pomo_long")}
            </button>
        {/each}
    </div>

    <div class="pomo-ring">
        <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r={R} fill="none" stroke="var(--helium-elevated-15)" stroke-width="5" />
            <circle
                cx="40"
                cy="40"
                r={R}
                fill="none"
                stroke="var(--primary)"
                stroke-width="5"
                stroke-linecap="round"
                stroke-dasharray={C}
                stroke-dashoffset={C * (1 - pct)}
                transform="rotate(-90 40 40)"
            />
        </svg>
        <span class="pomo-time">{mm}:{ss}</span>
    </div>

    <div class="pomo-actions">
        <button type="button" class="primary" onclick={() => (running = !running)}>
            {running ? t("pomo_pause") : t("pomo_start")}
        </button>
        <button type="button" onclick={() => switchMode(mode)}>{t("reset")}</button>
    </div>
</div>

<style>
    .pomo { display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .pomo-modes { display: flex; gap: 4px; width: 100%; }
    .pomo-modes button {
        all: unset; flex: 1; text-align: center; padding: 4px 6px; border-radius: 8px;
        font-size: 11px; color: var(--secondary); cursor: pointer; background: transparent;
    }
    .pomo-modes button.active { background: var(--helium-elevated-15); color: var(--primary); font-weight: 500; }
    .pomo-ring { position: relative; width: 88px; height: 88px; display: grid; place-items: center; }
    .pomo-ring svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .pomo-time { font-size: 18px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
    .pomo-actions { display: flex; gap: 6px; width: 100%; }
    .pomo-actions button {
        all: unset; flex: 1; text-align: center; padding: 6px 10px; border-radius: 9px;
        font-size: 12px; font-weight: 500; cursor: pointer; background: var(--helium-elevated-10); color: var(--primary);
    }
    .pomo-actions button.primary { background: var(--helium-blue, #3450d1); color: #fff; }
    .pomo-actions button:hover { filter: brightness(1.08); }
</style>
