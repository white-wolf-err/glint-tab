<script lang="ts">
    import { t } from "../i18n";
    import { offerUndo } from "../undo.svelte";
    import { extras, saveExtras } from "./extrasState.svelte";

    let draft = $state("");

    function addTodo(e: SubmitEvent) {
        e.preventDefault();
        const text = draft.trim();
        if (!text) return;
        extras.todos = [...extras.todos, { id: crypto.randomUUID(), text, done: false }];
        draft = "";
        saveExtras();
    }

    function toggle(id: string) {
        extras.todos = extras.todos.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
        saveExtras();
    }

    function remove(id: string) {
        const prev = [...extras.todos];
        extras.todos = extras.todos.filter((item) => item.id !== id);
        saveExtras();
        offerUndo(t("todo_removed"), () => {
            extras.todos = prev;
            saveExtras();
        });
    }

    function clearDone() {
        const prev = [...extras.todos];
        extras.todos = extras.todos.filter((item) => !item.done);
        saveExtras();
        offerUndo(t("todo_cleared"), () => {
            extras.todos = prev;
            saveExtras();
        });
    }

    const doneCount = $derived(extras.todos.filter((i) => i.done).length);
</script>

<div class="todo">
    <form onsubmit={addTodo}>
        <input id="glint-todo-draft" name="todoDraft" bind:value={draft} placeholder={t("todo_add_placeholder")} aria-label={t("todo_add_placeholder")} />
    </form>
    {#if extras.todos.length}
        <ul>
            {#each extras.todos as item (item.id)}
                <li class:done={item.done}>
                    <label>
                        <input id="glint-todo-{item.id}" name="todo-{item.id}" type="checkbox" checked={item.done} onchange={() => toggle(item.id)} />
                        <span>{item.text}</span>
                    </label>
                    <button type="button" aria-label={t("remove")} onclick={() => remove(item.id)}>×</button>
                </li>
            {/each}
        </ul>
        {#if doneCount > 0}
            <button type="button" class="clear-done" onclick={clearDone}>{t("todo_clear_done", { count: doneCount })}</button>
        {/if}
    {:else}
        <p class="empty">{t("todo_empty")}</p>
    {/if}
</div>

<style>
    .todo { display: flex; flex-direction: column; gap: 8px; }
    form input {
        box-sizing: border-box; width: 100%; padding: 7px 10px; border: none; border-radius: 9px;
        background: var(--helium-elevated-7); color: var(--primary); font: inherit; font-size: 12.5px; outline: none;
    }
    form input:focus { box-shadow: 0 0 0 1.5px var(--helium-elevated-40); }
    ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; max-height: 180px; overflow-y: auto; }
    li { display: flex; align-items: center; gap: 6px; padding: 3px 4px; border-radius: 7px; }
    li:hover { background: var(--helium-elevated-7); }
    li label { display: flex; align-items: center; gap: 7px; flex: 1; min-width: 0; cursor: pointer; font-size: 12.5px; }
    li label span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    li.done label span { text-decoration: line-through; opacity: 0.5; }
    li button { all: unset; cursor: pointer; padding: 0 5px; font-size: 15px; color: var(--tertiary); border-radius: 5px; }
    li button:hover { color: var(--primary); background: var(--helium-elevated-15); }
    .clear-done { all: unset; cursor: pointer; align-self: flex-end; font-size: 11px; color: var(--secondary); padding: 2px 6px; border-radius: 6px; }
    .clear-done:hover { background: var(--helium-elevated-15); color: var(--primary); }
    .empty { margin: 2px 0 0; font-size: 12px; color: var(--tertiary); text-align: center; }
</style>
