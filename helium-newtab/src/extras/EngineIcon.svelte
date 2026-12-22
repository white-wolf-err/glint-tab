<script lang="ts">
    import { IconSearch } from "@imput/helium-prism";
    import { resolveEngineIconSrc } from "./engineIcons.svelte";

    let {
        engine,
        incognito = false,
        hasIncognitoCustomUrl = false,
        size = 18,
    }: {
        engine: string;
        incognito?: boolean;
        hasIncognitoCustomUrl?: boolean;
        size?: number;
    } = $props();

    const src = $derived(resolveEngineIconSrc(engine, incognito, hasIncognitoCustomUrl));
</script>

{#if src}
    <img
        class="eng-ico"
        {src}
        alt=""
        width={size}
        height={size}
        draggable="false"
    />
{:else}
    <span class="eng-fallback" style:width="{size}px" style:height="{size}px" aria-hidden="true">
        <IconSearch />
    </span>
{/if}

<style>
    .eng-ico {
        display: block;
        flex: 0 0 auto;
        border-radius: 3px;
        object-fit: contain;
    }

    .eng-fallback {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
    }

    .eng-fallback :global(svg) {
        width: 100%;
        height: 100%;
    }
</style>
