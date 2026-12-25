<script lang="ts">
    import { Dropdown, Toggle } from "@imput/helium-prism";
    import { t } from "../i18n";
    import { grow } from "../motion";
    import Row from "../Row.svelte";
    import List from "../settings/List.svelte";
    import Section from "../settings/Section.svelte";
    import { extras, saveExtras, WIDGET_POSITIONS, type WidgetId, type WidgetPos } from "./extrasState.svelte";

    const ITEMS: { id: WidgetId; nameKey: string; descKey: string }[] = [
        { id: "notes", nameKey: "widget_notes", descKey: "widget_notes_desc" },
        { id: "pomodoro", nameKey: "widget_pomodoro", descKey: "widget_pomodoro_desc" },
        { id: "todo", nameKey: "widget_todo", descKey: "widget_todo_desc" },
        { id: "worldClock", nameKey: "widget_world_clock", descKey: "widget_world_clock_desc" },
    ];
</script>

<Section title={t("optional_widgets")}>
    <List>
        {#each ITEMS as item (item.id)}
            <Toggle
                bind:checked={extras.widgets[item.id].enabled}
                onchange={saveExtras}
                name={t(item.nameKey)}
                desc={t(item.descKey)}
            />
            {#if extras.widgets[item.id].enabled}
                <div class="more" transition:grow>
                    <Row name={t("position")}>
                        <Dropdown
                            width="156px"
                            aria-label="{t(item.nameKey)} {t('position')}"
                            value={extras.widgets[item.id].pos}
                            options={WIDGET_POSITIONS}
                            onchange={(e) => {
                                extras.widgets[item.id].pos = e.currentTarget.value as WidgetPos;
                                saveExtras();
                            }}
                        />
                    </Row>
                </div>
            {/if}
        {/each}
    </List>
</Section>
