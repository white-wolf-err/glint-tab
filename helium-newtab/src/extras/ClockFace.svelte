<script lang="ts">
    let {
        now,
        size = 56,
        seconds = false,
    }: { now: Date; size?: number; seconds?: boolean } = $props();

    const s = $derived(now.getSeconds());
    const m = $derived(now.getMinutes() + s / 60);
    const h = $derived((now.getHours() % 12) + m / 60);
    const ticks = Array.from({ length: 12 }, (_, i) => i * 30);
</script>

<svg
    class="analog-clock"
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    aria-hidden="true"
>
    <circle cx="50" cy="50" r="46" fill="var(--helium-elevated-7)" stroke="currentColor" stroke-opacity="0.24" stroke-width="2.5" />
    {#each ticks as deg, i}
        <line
            x1="50"
            y1={i % 3 === 0 ? 10 : 12}
            x2="50"
            y2={i % 3 === 0 ? 17 : 15}
            stroke="currentColor"
            stroke-opacity={i % 3 === 0 ? 0.85 : 0.38}
            stroke-width={i % 3 === 0 ? 2.6 : 1.6}
            stroke-linecap="round"
            transform="rotate({deg} 50 50)"
        />
    {/each}
    <line
        x1="50" y1="50" x2="50" y2="27"
        stroke="currentColor" stroke-width="4" stroke-linecap="round"
        transform="rotate({h * 30} 50 50)"
    />
    <line
        x1="50" y1="50" x2="50" y2="18"
        stroke="currentColor" stroke-width="2.8" stroke-linecap="round"
        transform="rotate({m * 6} 50 50)"
    />
    {#if seconds}
        <line
            x1="50" y1="57" x2="50" y2="15"
            stroke="#fb542b" stroke-width="1.5" stroke-linecap="round"
            transform="rotate({s * 6} 50 50)"
        />
    {/if}
    <circle cx="50" cy="50" r="3.4" fill="currentColor" />
</svg>

<style>
    .analog-clock {
        display: block;
        flex: 0 0 auto;
        color: var(--primary);
    }
</style>
