<script lang="ts">
    import { Input } from "@imput/helium-prism";
    import Select from "./Select.svelte";
    import { t } from "../i18n";
    import { grow } from "../motion";
    import { ENGINES } from "../engines";
    import Row from "../Row.svelte";
    import List from "../settings/List.svelte";
    import Section from "../settings/Section.svelte";
    import {
        AI_ENGINES,
        extras,
        IMAGE_ENGINES,
        saveExtras,
        type AiEngineId,
        type ImageEngineId,
        type SearchActionId,
    } from "./extrasState.svelte";
    import CustomEngineIconControl from "./CustomEngineIconControl.svelte";
    import SearchActionIcon from "./SearchActionIcon.svelte";

    const engineOptions = [
        { value: "browser", label: t("browser_default") },
        ...Object.entries(ENGINES).map(([value, e]) => ({ value, label: e.name })),
        { value: "custom", label: t("custom") },
    ];

    const imageOptions = (Object.keys(IMAGE_ENGINES) as ImageEngineId[]).map((id) => ({
        value: id,
        label: IMAGE_ENGINES[id].name,
    }));

    const aiOptions = [
        ...(Object.keys(AI_ENGINES) as Exclude<AiEngineId, "custom">[]).map((id) => ({
            value: id,
            label: AI_ENGINES[id].name,
        })),
        { value: "custom", label: t("custom") },
    ];

    const aiShortLabel = $derived(
        extras.aiEngine === "custom" ? t("custom") : AI_ENGINES[extras.aiEngine].short,
    );

    const ACTION_META: Record<SearchActionId, { name: () => string; desc: () => string }> = {
        image: { name: () => t("img_search"), desc: () => t("sa_desc_image") },
        voice: { name: () => t("voice_search"), desc: () => t("sa_desc_voice") },
        ai: { name: () => t("ai_mode_label"), desc: () => t("sa_desc_ai_for", { name: aiShortLabel }) },
        incognito: { name: () => t("incognito"), desc: () => t("sa_desc_incognito") },
    };

    let dragId = $state<SearchActionId | null>(null);
    let dropTarget = $state<{ id: SearchActionId; after: boolean } | null>(null);

    function toggleAction(id: SearchActionId) {
        extras.searchActions.enabled[id] = !extras.searchActions.enabled[id];
        saveExtras();
    }

    function moveAction(from: number, to: number) {
        const order = [...extras.searchActions.order];
        if (from < 0 || to < 0 || from >= order.length || to >= order.length || from === to) return;
        const [item] = order.splice(from, 1);
        order.splice(to, 0, item);
        extras.searchActions.order = order;
        saveExtras();
    }

    function onDragStart(e: DragEvent, id: SearchActionId) {
        dragId = id;
        if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", id);
        }
    }

    function onDragOver(e: DragEvent, id: SearchActionId) {
        if (!dragId || dragId === id) {
            dropTarget = null;
            return;
        }
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        dropTarget = { id, after: e.clientY > rect.top + rect.height / 2 };
    }

    function onDrop(e: DragEvent, id: SearchActionId) {
        e.preventDefault();
        const sourceId = dragId;
        const after = dropTarget?.id === id ? dropTarget.after : false;
        dragId = null;
        dropTarget = null;
        if (!sourceId || sourceId === id) return;
        const order = extras.searchActions.order.filter((x) => x !== sourceId);
        let idx = order.indexOf(id);
        if (idx === -1) return;
        if (after) idx += 1;
        order.splice(idx, 0, sourceId);
        extras.searchActions.order = order;
        saveExtras();
    }

    function onDragEnd() {
        dragId = null;
        dropTarget = null;
    }
</script>

<Section title={t("search_bar_buttons")}>
    <div class="sa-order-list" role="list">
        {#each extras.searchActions.order as id, i (id)}
            {@const meta = ACTION_META[id]}
            {@const enabled = extras.searchActions.enabled[id]}
            <div
                role="listitem"
                draggable="true"
                class={[
                    "sa-order-row",
                    dragId === id && "dragging",
                    dropTarget?.id === id && !dropTarget.after && "drop-before",
                    dropTarget?.id === id && dropTarget.after && "drop-after",
                ]}
                ondragstart={(e) => onDragStart(e, id)}
                ondragover={(e) => onDragOver(e, id)}
                ondrop={(e) => onDrop(e, id)}
                ondragend={onDragEnd}
            >
                <span class="sa-grip" aria-hidden="true" title={t("drag_to_reorder")}>
                    <svg viewBox="0 0 12 16" width="10" height="14" fill="currentColor">
                        <circle cx="3.5" cy="3" r="1.25" />
                        <circle cx="8.5" cy="3" r="1.25" />
                        <circle cx="3.5" cy="8" r="1.25" />
                        <circle cx="8.5" cy="8" r="1.25" />
                        <circle cx="3.5" cy="13" r="1.25" />
                        <circle cx="8.5" cy="13" r="1.25" />
                    </svg>
                </span>
                <span class={["sa-icon-badge", enabled && "on"]} aria-hidden="true">
                    <SearchActionIcon kind={id} size={16} active={enabled} />
                </span>
                <div class="sa-meta">
                    <div class="sa-name">{meta.name()}</div>
                    <div class="sa-desc">{meta.desc()}</div>
                </div>
                <div class="sa-controls">
                    <button
                        type="button"
                        class="sa-move-btn"
                        aria-label="{t('move_up')}: {meta.name()}"
                        title={t("move_up")}
                        disabled={i === 0}
                        onclick={() => moveAction(i, i - 1)}
                    >
                        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10l4-4 4 4" /></svg>
                    </button>
                    <button
                        type="button"
                        class="sa-move-btn"
                        aria-label="{t('move_down')}: {meta.name()}"
                        title={t("move_down")}
                        disabled={i === extras.searchActions.order.length - 1}
                        onclick={() => moveAction(i, i + 1)}
                    >
                        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
                    </button>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={meta.name()}
                        class={["sa-switch", enabled && "on"]}
                        onclick={() => toggleAction(id)}
                    >
                        <span class="sa-thumb"></span>
                    </button>
                </div>
            </div>
        {/each}
    </div>
    <p class="s-note">{t("search_bar_buttons_desc")}</p>
</Section>

<Section title={t("search_extras")}>
    <List>
        <Row name={t("ai_engine")} desc={t("ai_engine_desc")}>
            <Select
                id="glint-ai-engine"
                name="aiEngine"
                width="176px"
                aria-label={t("ai_engine")}
                value={extras.aiEngine}
                options={aiOptions}
                onchange={(e) => {
                    extras.aiEngine = e.currentTarget.value as AiEngineId;
                    saveExtras();
                }}
            />
        </Row>
        {#if extras.aiEngine === "custom"}
            <div class="more" transition:grow>
                <Row name={t("custom_engine")} desc={t("custom_engine_url")}>
                    <Input
                        id="glint-ai-custom-engine"
                        name="aiCustomEngine"
                        small
                        width="190px"
                        bind:value={extras.aiCustomEngine}
                        oninput={saveExtras}
                        aria-label={t("custom_engine")}
                        placeholder="https://example.com/?q=%s"
                        spellcheck="false"
                    />
                </Row>
            </div>
        {/if}
        <Row name={t("incognito_engine")} desc={t("incognito_engine_desc")}>
            <Select
                id="glint-incognito-engine"
                name="incognitoEngine"
                width="176px"
                aria-label={t("incognito_engine")}
                value={extras.incognitoEngine}
                options={engineOptions}
                onchange={(e) => {
                    extras.incognitoEngine = e.currentTarget.value;
                    saveExtras();
                }}
            />
        </Row>
        {#if extras.incognitoEngine === "custom"}
            <div class="more" transition:grow>
                <Row name={t("custom_engine")} desc={t("custom_engine_url")}>
                    <Input
                        id="glint-incognito-custom-engine"
                        name="incognitoCustomEngine"
                        small
                        width="190px"
                        bind:value={extras.incognitoCustomEngine}
                        oninput={saveExtras}
                        aria-label={t("custom_engine")}
                        placeholder="https://example.com/?q=%s"
                        spellcheck="false"
                    />
                </Row>
                <CustomEngineIconControl kind="incognito" />
            </div>
        {/if}
        <Row name={t("img_search_engine")}>
            <Select
                id="glint-image-search-engine"
                name="imageSearchEngine"
                width="176px"
                aria-label={t("img_search_engine")}
                value={extras.imageSearchEngine}
                options={imageOptions}
                onchange={(e) => {
                    extras.imageSearchEngine = e.currentTarget.value as ImageEngineId;
                    saveExtras();
                }}
            />
        </Row>
    </List>
    <p class="s-note">
        {#if extras.aiEngine === "google"}
            {t("ai_engine_google_note")}
        {/if}
        {t("incognito_perm_note")}
    </p>
</Section>

<style>
    .sa-order-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .sa-order-row {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 54px;
        padding: 9px 12px 9px 10px;
        border-radius: 5px;
        background-color: var(--helium-elevated-7);
        transition:
            background-color 140ms cubic-bezier(0.23, 1, 0.32, 1),
            opacity 140ms cubic-bezier(0.23, 1, 0.32, 1),
            box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sa-order-row:first-child {
        border-top-left-radius: 14px;
        border-top-right-radius: 14px;
    }

    .sa-order-row:last-child {
        border-bottom-left-radius: 14px;
        border-bottom-right-radius: 14px;
    }

    .sa-order-row.dragging {
        opacity: 0.45;
    }

    .sa-order-row.drop-before {
        box-shadow: inset 0 2px 0 var(--helium-blue, #3450d1);
    }

    .sa-order-row.drop-after {
        box-shadow: inset 0 -2px 0 var(--helium-blue, #3450d1);
    }

    .sa-grip {
        display: grid;
        place-items: center;
        flex-shrink: 0;
        width: 18px;
        color: var(--tertiary);
        opacity: 0.65;
        cursor: grab;
    }

    .sa-grip:active {
        cursor: grabbing;
    }

    .sa-icon-badge {
        display: grid;
        place-items: center;
        flex-shrink: 0;
        width: 30px;
        height: 30px;
        border-radius: 9px;
        color: var(--secondary);
        background-color: var(--helium-elevated-10);
        transition: background-color 140ms cubic-bezier(0.23, 1, 0.32, 1), color 140ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sa-icon-badge.on {
        color: var(--primary);
        background-color: var(--helium-elevated-20);
    }

    .sa-meta {
        flex: 1;
        min-width: 0;
    }

    .sa-name {
        font-size: 14.5px;
        font-weight: 500;
        line-height: 1.25;
        color: var(--primary);
    }

    .sa-desc {
        font-size: 12px;
        line-height: 1.3;
        color: var(--tertiary);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .sa-controls {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        flex-shrink: 0;
    }

    .sa-move-btn {
        all: unset;
        box-sizing: border-box;
        display: grid;
        place-items: center;
        width: 24px;
        height: 24px;
        min-height: 0;
        /* override Prism's button:not(.card):not(.circle):has(svg) inline-start: 14px */
        padding: 0 !important;
        border-radius: 7px;
        color: var(--tertiary);
        cursor: pointer;
        transition:
            background-color 140ms cubic-bezier(0.23, 1, 0.32, 1),
            color 140ms cubic-bezier(0.23, 1, 0.32, 1),
            transform 120ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    @media (hover: hover) and (pointer: fine) {
        .sa-move-btn:not(:disabled):hover {
            color: var(--primary);
            background-color: var(--helium-elevated-15);
        }
    }

    .sa-move-btn:not(:disabled):active {
        transform: scale(0.9);
    }

    .sa-move-btn:disabled {
        opacity: 0.25;
        cursor: default;
    }

    .sa-move-btn:focus-visible,
    .sa-switch:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 2px;
    }

    .sa-switch {
        all: unset;
        box-sizing: border-box;
        position: relative;
        width: 38px;
        height: 22px;
        min-height: 0;
        padding: 0 !important;
        margin-left: 6px;
        border-radius: 999px;
        background-color: var(--helium-elevated-20);
        cursor: pointer;
        transition: background-color 160ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sa-switch.on {
        background-color: var(--helium-blue, #3450d1);
    }

    .sa-thumb {
        position: absolute;
        top: 3px;
        left: 3px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background-color: #fff;
        box-shadow: 0 1px 2px rgb(0 0 0 / 0.25);
        transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sa-switch.on .sa-thumb {
        transform: translateX(16px);
    }
</style>
