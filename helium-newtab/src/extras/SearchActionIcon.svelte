<script lang="ts">
    import type { SearchActionId } from "./extrasState.svelte";

    let {
        kind,
        size = 17,
        active = false,
    }: {
        kind: SearchActionId;
        size?: number;
        active?: boolean;
    } = $props();
</script>

{#if kind === "image"}
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
        <path
            d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15"
            stroke="currentColor"
            stroke-width="1.85"
            stroke-linecap="round"
            stroke-linejoin="round"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.85" fill={active ? "currentColor" : "none"} />
        <circle cx="16.5" cy="16.5" r="1.2" fill="currentColor" />
    </svg>
{:else if kind === "voice"}
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
        <rect
            x="9"
            y="3.5"
            width="6"
            height="10.5"
            rx="3"
            fill={active ? "currentColor" : "none"}
            stroke="currentColor"
            stroke-width="1.85"
        />
        <path
            d="M5.75 11.25a6.25 6.25 0 0 0 12.5 0M12 17.5v3M9.2 20.5h5.6"
            stroke="currentColor"
            stroke-width="1.85"
            stroke-linecap="round"
        />
    </svg>
{:else if kind === "ai"}
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
        <path
            d="M10.2 5.4Q11.55 11.05 17.2 12.4Q11.55 13.75 10.2 19.4Q8.85 13.75 3.2 12.4Q8.85 11.05 10.2 5.4Z"
            fill={active ? "currentColor" : "none"}
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linejoin="round"
        />
        <path
            d="M17.8 3.2Q18.4 5.5 20.7 6.1Q18.4 6.7 17.8 9Q17.2 6.7 14.9 6.1Q17.2 5.5 17.8 3.2Z"
            fill="currentColor"
        />
    </svg>
{:else}
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
        <path
            d="M6.6 10.4L8.2 5.2a1.65 1.65 0 0 1 1.58-1.15h4.44a1.65 1.65 0 0 1 1.58 1.15l1.6 5.2Z"
            fill="currentColor"
        />
        <path
            d="M3.2 10.6h17.6"
            stroke="currentColor"
            stroke-width="1.95"
            stroke-linecap="round"
        />
        <circle cx="7.75" cy="16.1" r="2.85" stroke="currentColor" stroke-width="1.8" fill="none" />
        <circle cx="16.25" cy="16.1" r="2.85" stroke="currentColor" stroke-width="1.8" fill="none" />
        <path d="M10.6 15.7c.8-.7 2-.7 2.8 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
    </svg>
{/if}
