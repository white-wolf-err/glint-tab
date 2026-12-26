<script lang="ts">
    import { onMount } from "svelte";
    import { t } from "../i18n";
    import { pop } from "../motion";
    import {
        extras,
        IMAGE_ENGINES,
        openSearchTarget,
        saveExtras,
        validateHttpUrl,
        type ImageEngineId,
    } from "./extrasState.svelte";

    let {
        incognito = false,
        onclose,
        onUse,
        onError,
    }: {
        incognito?: boolean;
        onclose: () => void;
        onUse?: () => void;
        onError?: (msg: string) => void;
    } = $props();

    let root: HTMLElement | undefined = $state();
    let urlInput: HTMLInputElement | undefined = $state();
    let imgUrl = $state("");
    let error = $state("");

    const ids = Object.keys(IMAGE_ENGINES) as ImageEngineId[];
    const engine = $derived(IMAGE_ENGINES[extras.imageSearchEngine]);

    function selectEngine(id: ImageEngineId) {
        extras.imageSearchEngine = id;
        saveExtras();
        error = "";
    }

    function submitUrl(e: SubmitEvent) {
        e.preventDefault();
        e.stopPropagation();
        const valid = validateHttpUrl(imgUrl);
        if (!valid) {
            error = t("img_search_err_url");
            return;
        }
        error = "";
        const target = engine.byUrl.replace("%s", encodeURIComponent(valid));
        onclose();
        onUse?.();
        openSearchTarget(target, incognito, onError);
    }

    function openUploadPage() {
        onclose();
        onUse?.();
        openSearchTarget(engine.upload, incognito, onError);
    }

    onMount(() => {
        queueMicrotask(() => urlInput?.focus());
        const onDown = (e: PointerEvent) => {
            const target = e.target as HTMLElement | null;
            if (!root?.contains(target) && !target?.closest(".sa-img-btn")) onclose();
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.stopPropagation();
                onclose();
            }
        };
        addEventListener("pointerdown", onDown, true);
        addEventListener("keydown", onKey, true);
        return () => {
            removeEventListener("pointerdown", onDown, true);
            removeEventListener("keydown", onKey, true);
        };
    });
</script>

<div bind:this={root} class="img-pop" role="dialog" aria-label={t("img_search")} transition:pop={{ from: 0.95, duration: 140 }}>
    <div class="img-head">{t("img_search")}</div>

    <div class="img-engines" role="radiogroup" aria-label={t("img_search_engine")}>
        {#each ids as id (id)}
            <button
                type="button"
                role="radio"
                aria-checked={extras.imageSearchEngine === id}
                class={["eng-pill", extras.imageSearchEngine === id && "active"]}
                onclick={() => selectEngine(id)}
            >
                {IMAGE_ENGINES[id].short}
            </button>
        {/each}
    </div>

    <form class="img-url-form" onsubmit={submitUrl}>
        <input
            bind:this={urlInput}
            bind:value={imgUrl}
            id="glint-image-search-url"
            name="imageUrl"
            type="url"
            placeholder="https://example.com/image.jpg"
            aria-label={t("img_search_url")}
            spellcheck="false"
        />
        <button type="submit" class="go-btn">{t("search")}</button>
    </form>

    {#if error}
        <p class="img-err">{error}</p>
    {/if}

    <div class="img-foot">
        <span class="img-hint">{t("img_search_local_hint")}</span>
        <button type="button" class="upload-btn" onclick={openUploadPage}>
            {t("img_search_open_upload", { name: engine.name })}
        </button>
    </div>
</div>

<style>
    .img-pop {
        position: absolute;
        top: calc(100% + 8px);
        right: 0;
        z-index: 20;
        width: min(328px, calc(100vw - 32px));
        padding: 12px;
        border-radius: 16px;
        background: var(--surface-glass-bg);
        backdrop-filter: var(--glass-filter);
        outline: 1.5px solid var(--helium-elevated-15);
        outline-offset: -1.5px;
        box-shadow: 4px 8px 28px 0 var(--tooltip-shadow, rgb(0 0 0 / 0.3));
        transform-origin: top right;
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .img-head {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        color: var(--tertiary);
    }

    .img-engines {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 4px;
    }

    .eng-pill {
        all: unset;
        box-sizing: border-box;
        text-align: center;
        padding: 6px 6px !important;
        min-height: 0;
        border-radius: 9px;
        font-size: 12.5px;
        color: var(--secondary);
        background: var(--helium-elevated-7);
        cursor: pointer;
        transition: background-color 0.14s, color 0.14s;
    }

    .eng-pill:hover { color: var(--primary); background: var(--helium-elevated-15); }
    .eng-pill.active { color: var(--primary); background: var(--helium-elevated-25); font-weight: 600; }

    .img-url-form {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 6px;
    }

    .img-url-form input {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        padding: 7px 10px;
        border: none;
        border-radius: 10px;
        background: var(--helium-elevated-7);
        color: var(--primary);
        font: inherit;
        font-size: 13px;
        outline: none;
    }
    .img-url-form input:focus { box-shadow: 0 0 0 1.5px var(--helium-elevated-40); }
    .img-url-form input::placeholder { color: var(--tertiary); }

    .go-btn {
        all: unset;
        box-sizing: border-box;
        padding: 7px 12px !important;
        min-height: 0;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 500;
        color: #fff;
        background: var(--helium-blue, #3450d1);
        cursor: pointer;
    }
    .go-btn:hover { filter: brightness(1.08); }

    .img-err {
        margin: 0;
        font-size: 12px;
        color: var(--destructive, #e5534b);
    }

    .img-foot {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-top: 8px;
        border-top: 1px solid var(--helium-elevated-10);
    }

    .img-hint {
        font-size: 11.5px;
        color: var(--tertiary);
        line-height: 1.35;
    }

    .upload-btn {
        all: unset;
        box-sizing: border-box;
        width: 100%;
        text-align: center;
        padding: 7px 10px !important;
        min-height: 0;
        border-radius: 10px;
        font-size: 12.5px;
        font-weight: 500;
        color: var(--primary);
        background: var(--helium-elevated-10);
        cursor: pointer;
        transition: background-color 0.14s;
    }
    .upload-btn:hover { background: var(--helium-elevated-20); }
</style>
