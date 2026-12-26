<script lang="ts">
    import { t } from "../i18n";
    import { offerUndo } from "../undo.svelte";
    import { extras, saveExtras } from "./extrasState.svelte";

    function clearNotes() {
        const prev = extras.notesText;
        if (!prev) return;
        extras.notesText = "";
        saveExtras();
        offerUndo(t("notes_cleared"), () => {
            extras.notesText = prev;
            saveExtras();
        });
    }
</script>

<div class="notes-body">
    <textarea
        bind:value={extras.notesText}
        id="glint-notes"
        name="notes"
        oninput={saveExtras}
        placeholder={t("notes_placeholder")}
        aria-label={t("widget_notes")}
        rows="5"
        spellcheck="false"
    ></textarea>
    <div class="notes-foot">
        <span>{extras.notesText.length}</span>
        {#if extras.notesText}
            <button type="button" class="mini-btn" onclick={clearNotes}>{t("clear")}</button>
        {/if}
    </div>
</div>

<style>
    .notes-body { flex: 1; display: flex; flex-direction: column; gap: 6px; min-height: 0; }
    textarea {
        box-sizing: border-box;
        flex: 1;
        width: 100%;
        min-height: 112px;
        resize: none;
        padding: 9px 11px;
        border: none;
        border-radius: 10px;
        background: var(--helium-elevated-7);
        color: var(--primary);
        font: inherit;
        font-size: 13px;
        line-height: 1.45;
        outline: none;
    }
    textarea:focus { box-shadow: 0 0 0 1.5px var(--helium-elevated-40); }
    textarea::placeholder { color: var(--tertiary); }
    .notes-foot { display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: var(--tertiary); font-variant-numeric: tabular-nums; }
    .mini-btn { all: unset; cursor: pointer; padding: 2px 6px; border-radius: 6px; color: var(--secondary); font-size: 11px; }
    .mini-btn:hover { background: var(--helium-elevated-15); color: var(--primary); }
</style>
