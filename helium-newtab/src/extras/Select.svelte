<script lang="ts">
    import { tick } from "svelte";
    import { menuPop, scrollFade } from "../motion";

    export type SelectOption = {
        value: string;
        label: string;
        disabled?: boolean;
        group?: string;
    };

    type Props = {
        id?: string;
        name?: string;
        value?: string;
        options: readonly SelectOption[];
        placeholder?: string;
        width?: string;
        fullWidth?: boolean;
        disabled?: boolean;
        "aria-label": string;
        onchange?: (e: { currentTarget: { value: string } }) => void;
    };

    let {
        id,
        name,
        value = $bindable(""),
        options,
        placeholder,
        width,
        fullWidth = false,
        disabled = false,
        "aria-label": ariaLabel,
        onchange,
    }: Props = $props();

    let open = $state(false);
    let activeIdx = $state(-1);
    let upward = $state(false);
    let triggerEl: HTMLButtonElement | undefined = $state();
    let menuEl: HTMLDivElement | undefined = $state();
    let posStyle = $state("");

    const selected = $derived(options.find((o) => o.value === value) ?? null);
    const displayLabel = $derived(selected?.label ?? placeholder ?? "");

    function firstEnabledIndex(from = 0, dir: 1 | -1 = 1): number {
        const n = options.length;
        if (!n) return -1;
        for (let step = 0; step < n; step++) {
            const idx = (from + dir * step + n) % n;
            if (!options[idx].disabled) return idx;
        }
        return -1;
    }

    function positionMenu() {
        if (!triggerEl) return;
        const r = triggerEl.getBoundingClientRect();
        const pad = 8;
        const gap = 6;
        const spaceBelow = window.innerHeight - r.bottom - gap - pad;
        const spaceAbove = r.top - gap - pad;
        const estH = Math.min(300, options.length * 36 + 18);
        upward = spaceBelow < Math.min(estH, 200) && spaceAbove > spaceBelow;
        const maxH = Math.max(120, Math.min(300, upward ? spaceAbove : spaceBelow));
        const minW = Math.max(r.width, 168);
        const maxW = Math.min(Math.max(minW, 240), window.innerWidth - pad * 2);
        const left = Math.max(pad, Math.min(r.right - maxW, window.innerWidth - pad - maxW));
        const actualRight = Math.max(pad, window.innerWidth - r.right);
        const useLeft = r.right - minW < pad ? `left:${pad}px;` : `right:${actualRight}px;`;
        if (upward) {
            posStyle = `bottom:${Math.max(pad, window.innerHeight - r.top + gap)}px;${useLeft}min-width:${Math.round(minW)}px;max-width:${Math.round(maxW)}px;max-height:${Math.round(maxH)}px;`;
        } else {
            void left;
            posStyle = `top:${Math.max(pad, r.bottom + gap)}px;${useLeft}min-width:${Math.round(minW)}px;max-width:${Math.round(maxW)}px;max-height:${Math.round(maxH)}px;`;
        }
    }

    async function show() {
        if (disabled || open) return;
        positionMenu();
        const curIdx = options.findIndex((o) => o.value === value && !o.disabled);
        activeIdx = curIdx >= 0 ? curIdx : firstEnabledIndex(0, 1);
        open = true;
        await tick();
        try {
            menuEl?.showPopover();
        } catch {}
        menuEl?.querySelector<HTMLElement>(`[data-idx="${activeIdx}"]`)?.scrollIntoView({ block: "nearest" });
    }

    function hide(restoreFocus = false) {
        if (!open) return;
        try {
            if (menuEl?.matches(":popover-open")) menuEl.hidePopover();
        } catch {}
        open = false;
        if (restoreFocus) triggerEl?.focus({ preventScroll: true });
    }

    function toggle() {
        if (open) hide(false);
        else void show();
    }

    function pick(opt: SelectOption) {
        if (opt.disabled) return;
        const changed = opt.value !== value;
        value = opt.value;
        hide(true);
        if (changed) onchange?.({ currentTarget: { value: opt.value } });
    }

    function onKeyDown(e: KeyboardEvent) {
        if (disabled) return;
        if (!open) {
            if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                void show();
            }
            return;
        }
        if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            hide(true);
            return;
        }
        if (e.key === "Tab") {
            hide(false);
            return;
        }
        if (e.key === "ArrowDown") {
            e.preventDefault();
            e.stopPropagation();
            activeIdx = firstEnabledIndex(activeIdx + 1, 1);
            menuEl?.querySelector<HTMLElement>(`[data-idx="${activeIdx}"]`)?.scrollIntoView({ block: "nearest" });
            return;
        }
        if (e.key === "ArrowUp") {
            e.preventDefault();
            e.stopPropagation();
            activeIdx = firstEnabledIndex(activeIdx - 1, -1);
            menuEl?.querySelector<HTMLElement>(`[data-idx="${activeIdx}"]`)?.scrollIntoView({ block: "nearest" });
            return;
        }
        if (e.key === "Home") {
            e.preventDefault();
            e.stopPropagation();
            activeIdx = firstEnabledIndex(0, 1);
            menuEl?.querySelector<HTMLElement>(`[data-idx="${activeIdx}"]`)?.scrollIntoView({ block: "nearest" });
            return;
        }
        if (e.key === "End") {
            e.preventDefault();
            e.stopPropagation();
            activeIdx = firstEnabledIndex(options.length - 1, -1);
            menuEl?.querySelector<HTMLElement>(`[data-idx="${activeIdx}"]`)?.scrollIntoView({ block: "nearest" });
            return;
        }
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            const opt = options[activeIdx];
            if (opt) pick(opt);
        }
    }

    $effect(() => {
        if (!open) return;
        const onPointerDown = (e: PointerEvent) => {
            const target = e.target as Node | null;
            if (!target) return;
            if (triggerEl?.contains(target) || menuEl?.contains(target)) return;
            hide(false);
        };
        const onScrollOrResize = (e: Event) => {
            if (e.type === "scroll" && menuEl?.contains(e.target as Node)) return;
            hide(false);
        };
        window.addEventListener("pointerdown", onPointerDown, true);
        window.addEventListener("resize", onScrollOrResize, { passive: true });
        document.addEventListener("scroll", onScrollOrResize, { capture: true, passive: true });
        return () => {
            window.removeEventListener("pointerdown", onPointerDown, true);
            window.removeEventListener("resize", onScrollOrResize);
            document.removeEventListener("scroll", onScrollOrResize, true);
        };
    });

    const listboxId = $derived(`${id || name || "glint-select"}-listbox`);
</script>

<div class={["glint-select", fullWidth && "full"]} style:width={fullWidth ? "100%" : width}>
    {#if name}
        <input type="hidden" {name} {value} />
    {/if}
    <button
        bind:this={triggerEl}
        {id}
        type="button"
        class={["trigger", open && "open", !selected && placeholder && "is-placeholder"]}
        {disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onclick={toggle}
        onkeydown={onKeyDown}
    >
        <span class="label">{displayLabel}</span>
        <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 9l6 6l6 -6" />
        </svg>
    </button>

    {#if open}
        <div
            bind:this={menuEl}
            id={listboxId}
            popover="manual"
            role="listbox"
            aria-label={ariaLabel}
            class={["select-pop", upward && "upward"]}
            style={posStyle}
            {@attach scrollFade}
            transition:menuPop={{ y: upward ? 5 : -5, duration: 150, outDuration: 100 }}
        >
            {#each options as opt, i (opt.value)}
                {#if opt.group && opt.group !== options[i - 1]?.group}
                    <div class="group-label" role="presentation">{opt.group}</div>
                {/if}
                <button
                    type="button"
                    role="option"
                    tabindex="-1"
                    data-idx={i}
                    disabled={opt.disabled}
                    aria-selected={opt.value === value}
                    class={["opt", opt.value === value && "selected", i === activeIdx && "active"]}
                    onpointerenter={() => !opt.disabled && (activeIdx = i)}
                    onpointerdown={(e) => e.preventDefault()}
                    onclick={() => pick(opt)}
                >
                    <span class="opt-label">{opt.label}</span>
                    {#if opt.value === value}
                        <svg class="check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M5 12l5 5l10 -10" />
                        </svg>
                    {/if}
                </button>
            {/each}
        </div>
    {/if}
</div>

<style>
    .glint-select {
        position: relative;
        display: inline-flex;
        max-width: 100%;
    }

    .glint-select.full {
        display: flex;
        width: 100%;
    }

    .trigger {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        min-height: 38px;
        padding: 0 11px 0 13px !important;
        border-radius: 12px;
        font: inherit;
        font-size: 14.5px;
        font-weight: 500;
        color: var(--primary);
        background: var(--helium-elevated-7);
        box-shadow: inset 0 0 0 1px var(--surface-edge);
        cursor: pointer;
        user-select: none;
        transition:
            background-color calc(0.16s * var(--motion, 1)) var(--ease-out),
            box-shadow calc(0.16s * var(--motion, 1)) var(--ease-out);
    }

    .trigger.is-placeholder {
        color: var(--secondary);
    }

    .trigger:hover:not(:disabled) {
        background: var(--helium-elevated-10);
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary) 18%, transparent);
    }

    .trigger.open,
    .trigger:focus-visible {
        background: var(--helium-elevated-10);
        box-shadow:
            inset 0 0 0 1.5px color-mix(in srgb, var(--helium-elevated) 55%, var(--surface-edge)),
            0 0 0 3px color-mix(in srgb, var(--helium-elevated) 14%, transparent);
    }

    .trigger:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .label {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        text-align: left;
    }

    .chev {
        flex: none;
        width: 15px;
        height: 15px;
        color: var(--tertiary);
        transition:
            transform calc(0.18s * var(--motion, 1)) var(--ease-out),
            color calc(0.16s * var(--motion, 1)) var(--ease-out);
    }

    .trigger:hover .chev,
    .trigger.open .chev {
        color: var(--primary);
    }

    .trigger.open .chev {
        transform: rotate(180deg);
    }

    .select-pop {
        position: fixed;
        inset: auto;
        margin: 0;
        padding: 5px;
        border: none;
        border-radius: 14px;
        overflow-y: auto;
        overscroll-behavior: contain;
        background: var(--surface-dialog-bg);
        backdrop-filter: var(--glass-filter);
        color: var(--primary);
        outline: 1px solid var(--surface-edge);
        outline-offset: -1px;
        box-shadow: var(--shadow-window);
        transform-origin: top right;
        display: flex;
        flex-direction: column;
        gap: 1px;
        z-index: 60;
    }

    .select-pop.upward {
        transform-origin: bottom right;
    }

    .group-label {
        padding: 8px 10px 4px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--tertiary);
        user-select: none;
    }

    .opt {
        all: unset;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        width: 100%;
        min-height: 34px;
        padding: 6px 10px !important;
        border-radius: 9px;
        font: inherit;
        font-size: 14px;
        font-weight: 500;
        color: var(--secondary);
        cursor: pointer;
        user-select: none;
        transition:
            background-color calc(0.12s * var(--motion, 1)) var(--ease-out),
            color calc(0.12s * var(--motion, 1)) var(--ease-out);
    }

    .opt.active:not(:disabled) {
        background: var(--helium-elevated-10);
        color: var(--primary);
    }

    .opt.selected {
        color: var(--primary);
        background: color-mix(in srgb, var(--helium-elevated) 14%, transparent);
    }

    .opt.selected.active:not(:disabled) {
        background: color-mix(in srgb, var(--helium-elevated) 22%, transparent);
    }

    .opt:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }

    .opt-label {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    .check {
        flex: none;
        width: 15px;
        height: 15px;
        color: var(--helium-elevated);
    }

    @media (prefers-reduced-motion: reduce) {
        .trigger,
        .chev,
        .opt {
            transition: none;
        }
    }
</style>
