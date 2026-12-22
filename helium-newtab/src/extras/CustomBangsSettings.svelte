<script lang="ts">
    import { Button, Input } from "@imput/helium-prism";
    import { t } from "../i18n";
    import { pop } from "../motion";
    import { offerUndo } from "../undo.svelte";
    import Row from "../Row.svelte";
    import List from "../settings/List.svelte";
    import Section from "../settings/Section.svelte";
    import { extras, saveExtras, validateCustomBangUrl } from "./extrasState.svelte";

    let trigger = $state("");
    let service = $state("");
    let url = $state("");
    let error = $state("");

    function addBang(e: SubmitEvent) {
        e.preventDefault();
        error = "";
        const clean = trigger.trim().replace(/^!+/, "").toLowerCase();
        if (!clean || /\s/.test(clean)) return void (error = t("cbang_err_trigger"));
        if (!validateCustomBangUrl(url)) return void (error = t("cbang_err_url"));
        const next = { trigger: clean, service: service.trim() || clean, url: url.trim() };
        extras.customBangs = [...extras.customBangs.filter((b) => b.trigger !== clean), next];
        trigger = "";
        service = "";
        url = "";
        saveExtras();
    }

    function removeBang(tr: string) {
        const prev = [...extras.customBangs];
        extras.customBangs = extras.customBangs.filter((b) => b.trigger !== tr);
        saveExtras();
        offerUndo(t("cbang_removed", { trigger: `!${tr}` }), () => {
            extras.customBangs = prev;
            saveExtras();
        });
    }
</script>

<Section title={t("custom_bangs")}>
    <List>
        <form class="cb-form" onsubmit={addBang}>
            <div class="cb-top">
                <Input small width="88px" bind:value={trigger} placeholder="!aw" aria-label={t("cbang_trigger")} spellcheck="false" />
                <Input small width="100%" bind:value={service} placeholder={t("cbang_name")} aria-label={t("cbang_name")} />
            </div>
            <div class="cb-bot">
                <Input small width="100%" bind:value={url} placeholder="https://wiki.archlinux.org/?search=%s" aria-label={t("custom_engine")} spellcheck="false" />
                <Button type="submit">{t("add")}</Button>
            </div>
        </form>
        {#each extras.customBangs as b (b.trigger)}
            <Row name="!{b.trigger} · {b.service}" desc={b.url}>
                <Button transparent onclick={() => removeBang(b.trigger)}>{t("remove")}</Button>
            </Row>
        {/each}
    </List>
    <p class="s-note">{t("cbang_desc")}</p>
    {#if error}
        <p class="s-note cb-err" transition:pop={{ from: 0.96, duration: 150 }}>{error}</p>
    {/if}
</Section>

<style>
    .cb-form { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; }
    .cb-top { display: grid; grid-template-columns: 88px 1fr; gap: 8px; }
    .cb-bot { display: grid; grid-template-columns: 1fr auto; gap: 8px; align-items: center; }
    .cb-err { color: var(--destructive, var(--secondary)); }
</style>
