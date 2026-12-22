<script lang="ts">
    import { Dropdown, Input } from "@imput/helium-prism";
    import { t } from "../i18n";
    import { grow } from "../motion";
    import { ENGINES } from "../engines";
    import Row from "../Row.svelte";
    import List from "../settings/List.svelte";
    import Section from "../settings/Section.svelte";
    import { extras, IMAGE_ENGINES, saveExtras, type ImageEngineId } from "./extrasState.svelte";
    import CustomEngineIconControl from "./CustomEngineIconControl.svelte";

    const engineOptions = [
        { value: "browser", label: t("browser_default") },
        ...Object.entries(ENGINES).map(([value, e]) => ({ value, label: e.name })),
        { value: "custom", label: t("custom") },
    ];

    const imageOptions = (Object.keys(IMAGE_ENGINES) as ImageEngineId[]).map((id) => ({
        value: id,
        label: IMAGE_ENGINES[id].name,
    }));
</script>

<Section title={t("search_extras")}>
    <List>
        <Row name={t("incognito_engine")} desc={t("incognito_engine_desc")}>
            <Dropdown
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
            <Dropdown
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
    <p class="s-note">{t("incognito_perm_note")}</p>
</Section>
