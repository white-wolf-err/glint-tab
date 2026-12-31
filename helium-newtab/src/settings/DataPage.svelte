<script lang="ts">
    import { onDestroy } from "svelte";
    import { Button, Link, Toggle } from "@imput/helium-prism";
    import { t } from "../i18n";
    import { grow, pop } from "../motion";
    import { WEB } from "../permissions.svelte";
    import {
        checkForUpdates,
        fromZip,
        lastUpdateCheck,
        openExtensionsPage,
        type UpdateCheckResult,
    } from "../updates";
    import { version } from "../../package.json";
    import { offerUndo } from "../undo.svelte";
    import { exportSettings, importSettings, resetSettings } from "../backup.svelte";
    import type { Settings } from "../storage.svelte";
    import Row from "../Row.svelte";
    import List from "./List.svelte";

    let { settings = $bindable(), emphasize }: { settings: Settings; emphasize: () => void } = $props();

    let importInput: HTMLInputElement | undefined = $state();
    let note = $state("");
    let noteError = $state(false);
    let confirmReset = $state(false);
    let resetTimer: ReturnType<typeof setTimeout> | undefined;
    onDestroy(() => clearTimeout(resetTimer));

    let checking = $state(false);
    let updateResult = $state<UpdateCheckResult | null>(!WEB && fromZip() ? lastUpdateCheck() : null);

    const relTime = (at: number | null) => {
        if (!at) return "";
        const mins = Math.floor((Date.now() - at) / 60_000);
        if (mins < 1) return t("update_just_now");
        if (mins < 60) return `${mins}m`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h`;
        return `${Math.floor(hrs / 24)}d`;
    };

    const updateDesc = $derived.by(() => {
        if (checking) return t("update_checking");
        if (!updateResult) return t("update_not_checked", { version });
        if (updateResult.status === "error") return t("update_error");
        if (updateResult.status === "available" && updateResult.latest) {
            return t("update_out", { version: updateResult.latest });
        }
        const ago = relTime(updateResult.checkedAt);
        return ago
            ? `${t("update_up_to_date", { version: updateResult.current })} · ${t("update_checked_ago", { time: ago })}`
            : t("update_up_to_date", { version: updateResult.current });
    });

    async function runCheck() {
        if (checking) return;
        checking = true;
        updateResult = await checkForUpdates(true);
        checking = false;
    }

    // a backup replaces everything: the old settings stay one Undo away
    const keep = () => {
        const before = $state.snapshot(settings);
        return () => {
            Object.assign(settings, before);
            note = "";
            noteError = false;
            emphasize();
        };
    };

    async function pickBackup(file: File | undefined) {
        if (!file) return;
        const restore = keep();
        const result = await importSettings(file, settings);
        noteError = !result.ok;
        note = result.ok ? "" : result.text;
        if (result.ok) offerUndo(result.text, restore);
        emphasize();
        if (importInput) importInput.value = "";
    }

    function reset() {
        clearTimeout(resetTimer);
        if (!confirmReset) {
            confirmReset = true;
            resetTimer = setTimeout(() => (confirmReset = false), 4000);
            return;
        }
        confirmReset = false;
        const restore = keep();
        note = "";
        noteError = false;
        offerUndo(resetSettings(settings), restore);
        emphasize();
    }
</script>

<List>
    <Row name={t("backup")} desc={t("backup_replaces")}>
        <div class="pair">
            <Button
                onclick={async () => {
                    noteError = false;
                    note = await exportSettings(settings);
                    emphasize();
                }}>{t("save")}</Button
            >
            <Button onclick={() => importInput?.click()}>{t("open")}</Button>
        </div>
    </Row>
    <Row name={t("defaults")} desc={t("reset_scope")}>
        <Button onclick={reset} class={[confirmReset && "danger"]}>
            {confirmReset ? t("sure") : t("reset")}
        </Button>
    </Row>
</List>
<input
    bind:this={importInput}
    id="glint-backup-file"
    name="backupFile"
    class="s-file"
    type="file"
    accept="application/json,.json"
    onchange={(e) => pickBackup(e.currentTarget.files?.[0])}
/>
{#if note}
    {#key note}
        <p class={["s-note", noteError && "error"]} role={noteError ? "alert" : "status"} transition:pop={{ from: 0.96, duration: 150 }}>{note}</p>
    {/key}
{/if}

<List>
    {#if !WEB && fromZip()}
        <Toggle bind:checked={settings.updateCheck} onchange={emphasize} name={t("check_for_updates")} desc={t("updates_source")} />
        <Row name={t("updates_status")} desc={updateDesc}>
            <Button disabled={checking} onclick={runCheck}>{checking ? t("update_checking_btn") : t("update_check_now")}</Button>
        </Row>
        {#if updateResult?.status === "available" && updateResult.url}
            <div class="more" transition:grow>
                <div class="update-actions">
                    {#if updateResult.zipUrl}
                        <a class="upd-btn primary" href={updateResult.zipUrl} target="_blank" rel="noopener">{t("update_download_zip")}</a>
                    {/if}
                    <a class="upd-btn" href={updateResult.url} target="_blank" rel="noopener">{t("view_release")}</a>
                    <button type="button" class="upd-btn" onclick={openExtensionsPage}>{t("update_open_extensions")}</button>
                </div>
            </div>
        {/if}
    {/if}
    <!-- Glint Tab version on fork row; upstream base attribution kept intact -->
    <Row name={t("fork_title")} desc="{t('version', { version })} · {t('fork_desc')}">
        <Link href="https://github.com/white-wolf-err/glint-tab">{t("fork_source")}</Link>
    </Row>
    <Row name="Shimmer Tab" desc="Base v2.0.0 · {t('made_by')} Dmytrii Savin">
        <Link href="https://github.com/dmitthedazed/shimmer-tab">{t("upstream")}</Link>
    </Row>
</List>
{#if !WEB && fromZip() && updateResult?.status === "available"}
    <p class="s-note" transition:pop={{ from: 0.96, duration: 150 }}>{t("update_replace_tip")}</p>
{/if}

<style>
    .pair {
        display: flex;
        gap: var(--gap-1);
    }

    .error {
        color: var(--danger);
    }

    .update-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 10px 14px;
    }

    .upd-btn {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 30px;
        min-height: 0;
        padding: 0 12px;
        border-radius: 9px;
        font-size: 13px;
        font-weight: 500;
        color: var(--primary);
        background: var(--helium-elevated-10);
        cursor: pointer;
        white-space: nowrap;
        transition:
            background-color calc(0.14s * var(--motion, 1)) var(--ease-out),
            filter calc(0.14s * var(--motion, 1)) var(--ease-out);
    }

    .upd-btn:hover {
        background: var(--helium-elevated-20);
    }

    .upd-btn.primary {
        color: #fff;
        background: var(--helium-blue, #3450d1);
    }

    .upd-btn.primary:hover {
        filter: brightness(1.08);
    }

    .upd-btn:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 2px;
    }
</style>
