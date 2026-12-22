<script lang="ts">
    import { t } from "../i18n";
    import { pop } from "../motion";
    import { extras, saveExtras, WIDGET_POSITIONS, type WidgetId, type WidgetPos } from "./extrasState.svelte";
    import NotesWidget from "./NotesWidget.svelte";
    import PomodoroWidget from "./PomodoroWidget.svelte";
    import TodoWidget from "./TodoWidget.svelte";
    import WorldClockWidget from "./WorldClockWidget.svelte";

    const META: { id: WidgetId; titleKey: string }[] = [
        { id: "notes", titleKey: "widget_notes" },
        { id: "pomodoro", titleKey: "widget_pomodoro" },
        { id: "todo", titleKey: "widget_todo" },
        { id: "worldClock", titleKey: "widget_world_clock" },
    ];

    let dragging = $state<WidgetId | null>(null);
    let hoverSlot = $state<WidgetPos | null>(null);
    let resizing = $state<WidgetId | null>(null);

    const activeWidgets = $derived(META.filter((m) => extras.widgets[m.id].enabled));
    const grouped = $derived.by(() => {
        const map = new Map<WidgetPos, typeof activeWidgets>();
        for (const w of activeWidgets) {
            const p = extras.widgets[w.id].pos;
            const arr = map.get(p) ?? [];
            arr.push(w);
            map.set(p, arr);
        }
        return map;
    });

    function slotFor(x: number, y: number): WidgetPos {
        const col = x < innerWidth / 3 ? "left" : x > (innerWidth * 2) / 3 ? "right" : "center";
        const row = y < innerHeight / 2 ? "top" : "bottom";
        return `${row}-${col}` as WidgetPos;
    }

    function startDrag(id: WidgetId, e: PointerEvent) {
        if (e.button !== 0) return;
        e.preventDefault();
        dragging = id;
        hoverSlot = slotFor(e.clientX, e.clientY);
        const onMove = (ev: PointerEvent) => {
            hoverSlot = slotFor(ev.clientX, ev.clientY);
        };
        const onUp = () => {
            if (dragging && hoverSlot) {
                extras.widgets[dragging].pos = hoverSlot;
                saveExtras();
            }
            dragging = null;
            hoverSlot = null;
            removeEventListener("pointermove", onMove);
            removeEventListener("pointerup", onUp);
        };
        addEventListener("pointermove", onMove);
        addEventListener("pointerup", onUp);
    }

    function closeWidget(id: WidgetId) {
        extras.widgets[id].enabled = false;
        saveExtras();
    }

    function startResize(id: WidgetId, card: HTMLElement | null, e: PointerEvent) {
        if (e.button !== 0 || !card) return;
        e.preventDefault();
        e.stopPropagation();
        const rect = card.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const startW = rect.width;
        const startH = rect.height;
        const pos = extras.widgets[id].pos;
        const flipX = pos.endsWith("right") ? -1 : 1;
        const flipY = pos.startsWith("bottom") ? -1 : 1;
        resizing = id;
        const onMove = (ev: PointerEvent) => {
            const w = Math.min(620, Math.max(220, Math.round(startW + (ev.clientX - startX) * flipX)));
            const h = Math.min(600, Math.max(120, Math.round(startH + (ev.clientY - startY) * flipY)));
            extras.widgets[id].w = w;
            extras.widgets[id].h = h;
        };
        const onUp = () => {
            resizing = null;
            saveExtras();
            removeEventListener("pointermove", onMove);
            removeEventListener("pointerup", onUp);
        };
        addEventListener("pointermove", onMove);
        addEventListener("pointerup", onUp);
    }

    function resetSize(id: WidgetId) {
        delete extras.widgets[id].w;
        delete extras.widgets[id].h;
        saveExtras();
    }
</script>

{#if activeWidgets.length}
    {#if dragging}
        <div class="drop-grid" aria-hidden="true">
            {#each WIDGET_POSITIONS as slot}
                <div class={["drop-zone", hoverSlot === slot.value && "hot"]}>
                    <span>{slot.label}</span>
                </div>
            {/each}
        </div>
    {/if}

    {#each [...grouped.entries()] as [pos, list] (pos)}
        <div class={["slot", pos]}>
            {#each list as item (item.id)}
                {@const placement = extras.widgets[item.id]}
                <section
                    class={["w-card", dragging === item.id && "lifting", resizing === item.id && "resizing", item.id === "notes" && "is-notes"]}
                    style:width={placement.w ? `${placement.w}px` : undefined}
                    style:height={placement.h ? `${placement.h}px` : undefined}
                    aria-label={t(item.titleKey)}
                    transition:pop={{ from: 0.94, duration: 180 }}
                >
                    <!-- svelte-ignore a11y_no_static_element_interactions -->
                    <header class="w-drag" onpointerdown={(e) => startDrag(item.id, e)}>
                        <span class="w-title">{t(item.titleKey)}</span>
                        <span class="w-actions">
                            <span class="grip" title={t("widget_drag_hint")} aria-hidden="true">⋮⋮</span>
                            <button type="button" aria-label={t("remove")} onpointerdown={(e) => e.stopPropagation()} onclick={() => closeWidget(item.id)}>×</button>
                        </span>
                    </header>
                    <div class="w-content">
                        {#if item.id === "notes"}
                            <NotesWidget />
                        {:else if item.id === "pomodoro"}
                            <PomodoroWidget />
                        {:else if item.id === "todo"}
                            <TodoWidget />
                        {:else}
                            <WorldClockWidget />
                        {/if}
                    </div>
                    <!-- svelte-ignore a11y_no_static_element_interactions -->
                    <div
                        class={["w-resize", placement.pos]}
                        title={t("widget_resize_hint")}
                        onpointerdown={(e) => startResize(item.id, e.currentTarget.parentElement, e)}
                        ondblclick={() => resetSize(item.id)}
                    ></div>
                </section>
            {/each}
        </div>
    {/each}
{/if}

<style>
    .slot {
        position: fixed;
        z-index: 2;
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-width: calc(100vw - 32px);
        pointer-events: none;
    }
    .slot.top-left { top: 20px; left: 20px; align-items: flex-start; }
    .slot.top-center { top: 58px; left: 50%; transform: translateX(-50%); align-items: center; }
    .slot.top-right { top: 20px; right: 20px; align-items: flex-end; }
    .slot.bottom-left { bottom: 20px; left: 20px; align-items: flex-start; }
    .slot.bottom-center { bottom: 20px; left: 50%; transform: translateX(-50%); align-items: center; }
    .slot.bottom-right { bottom: 72px; right: 20px; align-items: flex-end; }

    .w-card {
        position: relative;
        display: flex;
        flex-direction: column;
        width: 288px;
        min-width: 220px;
        max-width: calc(100vw - 32px);
        max-height: calc(100vh - 48px);
        pointer-events: auto;
        border-radius: 16px;
        color: var(--primary);
        background: color-mix(in srgb, var(--background) 68%, transparent);
        backdrop-filter: blur(18px) saturate(1.25);
        box-shadow: 0 0 0 1px var(--helium-elevated-15), 0 10px 30px rgb(0 0 0 / 0.22);
        transition: opacity calc(0.15s * var(--motion, 1)), scale calc(0.15s * var(--motion, 1));
    }
    .w-card.lifting { opacity: 0.45; scale: 0.96; }
    .w-card.resizing { user-select: none; box-shadow: 0 0 0 1.5px var(--helium-elevated-40), 0 14px 36px rgb(0 0 0 / 0.28); }

    .w-drag {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 10px 10px 7px 14px; cursor: grab; user-select: none; flex: 0 0 auto;
    }
    .w-drag:active { cursor: grabbing; }
    .w-title { font-size: 11.5px; font-weight: 600; letter-spacing: 0.03em; text-transform: uppercase; color: var(--secondary); }
    .w-actions { display: flex; align-items: center; gap: 4px; }
    .grip { font-size: 12px; color: var(--tertiary); letter-spacing: -1px; padding: 0 2px; }
    .w-actions button { all: unset; cursor: pointer; width: 18px; height: 18px; display: grid; place-items: center; border-radius: 5px; font-size: 15px; color: var(--tertiary); }
    .w-actions button:hover { color: var(--primary); background: var(--helium-elevated-15); }
    .w-content { flex: 1; min-height: 0; overflow: auto; padding: 0 14px 14px; display: flex; flex-direction: column; }

    /* Inner corner resize handle faces the open canvas */
    .w-resize {
        position: absolute;
        width: 16px;
        height: 16px;
        opacity: 0.35;
        transition: opacity 0.15s;
        touch-action: none;
    }
    .w-card:hover .w-resize,
    .w-card.resizing .w-resize { opacity: 0.85; }
    .w-resize::after {
        content: "";
        position: absolute;
        width: 8px;
        height: 8px;
        border-color: var(--secondary);
        border-style: solid;
        border-width: 0;
    }
    .w-resize.top-left,
    .w-resize.top-center { right: 3px; bottom: 3px; cursor: nwse-resize; }
    .w-resize.top-left::after,
    .w-resize.top-center::after { right: 3px; bottom: 3px; border-right-width: 2px; border-bottom-width: 2px; border-bottom-right-radius: 3px; }
    .w-resize.top-right { left: 3px; bottom: 3px; cursor: nesw-resize; }
    .w-resize.top-right::after { left: 3px; bottom: 3px; border-left-width: 2px; border-bottom-width: 2px; border-bottom-left-radius: 3px; }
    .w-resize.bottom-left,
    .w-resize.bottom-center { right: 3px; top: 3px; cursor: nesw-resize; }
    .w-resize.bottom-left::after,
    .w-resize.bottom-center::after { right: 3px; top: 3px; border-right-width: 2px; border-top-width: 2px; border-top-right-radius: 3px; }
    .w-resize.bottom-right { left: 3px; top: 3px; cursor: nwse-resize; }
    .w-resize.bottom-right::after { left: 3px; top: 3px; border-left-width: 2px; border-top-width: 2px; border-top-left-radius: 3px; }

    .drop-grid {
        position: fixed; inset: 16px; z-index: 30;
        display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 14px;
        pointer-events: none;
    }
    .drop-zone {
        display: grid; place-items: center; border-radius: 18px;
        border: 1.5px dashed var(--helium-elevated-25);
        background: color-mix(in srgb, var(--background) 28%, transparent);
        color: var(--tertiary); font-size: 13px; font-weight: 500;
        transition: border-color 0.12s, background-color 0.12s, color 0.12s;
    }
    .drop-zone.hot {
        border-color: var(--primary);
        background: color-mix(in srgb, var(--helium-blue, #3450d1) 20%, transparent);
        color: var(--primary);
    }
</style>
