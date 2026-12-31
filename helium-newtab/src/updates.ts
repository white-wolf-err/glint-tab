// Update notices: after the extension was updated (no network, a link to its release), and
// optionally a daily look at GitHub's latest release for those who install the zip by hand.
const REPO = "white-wolf-err/glint-tab";
const SEEN = "seen-version";
const CHECKED = "update-checked";
const DISMISSED = "update-dismissed";
const DAY = 864e5;
const SAFE_ZIP_PREFIX = `https://github.com/${REPO}/releases/download/`;

/** `thanks`: the first 2.x after a 1.x, the update made from what people asked for */
export type Notice = {
    kind: "updated" | "available";
    version: string;
    url: string;
    zipUrl?: string;
    thanks?: boolean;
};

export type UpdateCheckResult = {
    status: "up-to-date" | "available" | "error";
    current: string;
    latest: string | null;
    url: string | null;
    zipUrl: string | null;
    checkedAt: number | null;
};

type CachedCheck = {
    at: number;
    version: string;
    zipUrl: string | null;
};

const read = (key: string) => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};
const write = (key: string, value: string) => {
    try {
        localStorage.setItem(key, value);
    } catch {}
};

export function currentVersion(): string | null {
    try {
        return chrome.runtime.getManifest().version;
    } catch {
        return null; // the plain web page
    }
}

/** a store install updates itself and its manifest carries the store's update_url; a zip does not */
export function fromZip(): boolean {
    try {
        return !chrome.runtime.getManifest().update_url;
    } catch {
        return false;
    }
}

const release = (version: string) => `https://github.com/${REPO}/releases/tag/v${version}`;

function safeZipUrl(raw: unknown): string | null {
    if (typeof raw !== "string") return null;
    return raw.startsWith(SAFE_ZIP_PREFIX) && raw.toLowerCase().endsWith(".zip") ? raw : null;
}

function findZipAsset(assets: unknown): string | null {
    if (!Array.isArray(assets)) return null;
    for (const item of assets) {
        if (!item || typeof item !== "object") continue;
        const { name, browser_download_url } = item as { name?: unknown; browser_download_url?: unknown };
        if (typeof name === "string" && /^glint-tab-.*\.zip$/i.test(name)) {
            const url = safeZipUrl(browser_download_url);
            if (url) return url;
        }
    }
    for (const item of assets) {
        if (!item || typeof item !== "object") continue;
        const url = safeZipUrl((item as { browser_download_url?: unknown }).browser_download_url);
        if (url) return url;
    }
    return null;
}

function readCached(): CachedCheck | null {
    const raw = read(CHECKED);
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as Partial<CachedCheck>;
        if (typeof parsed?.at === "number" && typeof parsed?.version === "string") {
            return { at: parsed.at, version: parsed.version, zipUrl: safeZipUrl(parsed.zipUrl) };
        }
    } catch {
        // Legacy format: "<timestamp> <version>"
        const [atStr, ver] = raw.split(" ");
        const at = Number(atStr);
        if (Number.isFinite(at) && ver) return { at, version: ver, zipUrl: null };
    }
    return null;
}

function writeCached(entry: CachedCheck) {
    write(CHECKED, JSON.stringify(entry));
}

/** the version this one replaced is remembered; a first install just records itself */
export function updatedNotice(): Notice | null {
    const now = currentVersion();
    if (!now) return null;
    const seen = read(SEEN);
    if (!seen) write(SEEN, now);
    if (!seen || seen === now) return null;
    return { kind: "updated", version: now, url: release(now), thanks: parseInt(seen, 10) < 2 && parseInt(now, 10) === 2 };
}

export function dismiss(notice: Notice) {
    if (notice.kind === "updated") write(SEEN, notice.version);
    else write(DISMISSED, notice.version);
}

const newer = (a: string, b: string) => {
    const [x, y] = [a, b].map((v) => v.split(".").map((n) => parseInt(n, 10) || 0));
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
        if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
    }
    return false;
};

function toResult(current: string, cached: CachedCheck): UpdateCheckResult {
    const latest = cached.version.trim();
    const isNewer = !!latest && newer(latest, current);
    return {
        status: isNewer ? "available" : "up-to-date",
        current,
        latest: latest || null,
        url: latest ? release(latest) : null,
        zipUrl: isNewer ? cached.zipUrl : null,
        checkedAt: cached.at,
    };
}

/** Returns the last cached update check without making a network request. */
export function lastUpdateCheck(): UpdateCheckResult | null {
    const now = currentVersion();
    const cached = readCached();
    if (!now || !cached) return null;
    return toResult(now, cached);
}

/** Checks GitHub for the latest release (cached 24h unless `force` is true). */
export async function checkForUpdates(force = false): Promise<UpdateCheckResult | null> {
    const now = currentVersion();
    if (!now) return null;
    let cached = readCached();
    if (force || !cached || Date.now() - cached.at > DAY) {
        try {
            const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
                credentials: "omit",
                cache: "no-store",
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = (await res.json()) as { tag_name?: unknown; assets?: unknown };
            const version = typeof data.tag_name === "string" ? data.tag_name.replace(/^v/i, "").trim() : "";
            cached = { at: Date.now(), version, zipUrl: findZipAsset(data.assets) };
            writeCached(cached);
        } catch {
            return {
                status: "error",
                current: now,
                latest: cached?.version || null,
                url: cached?.version ? release(cached.version) : null,
                zipUrl: null,
                checkedAt: cached?.at ?? null,
            };
        }
    }
    return toResult(now, cached);
}

/** asks GitHub for the latest release at most once a day */
export async function checkLatest(): Promise<Notice | null> {
    const res = await checkForUpdates(false);
    if (!res || res.status !== "available" || !res.latest || !res.url) return null;
    if (read(DISMISSED) === res.latest) return null;
    return { kind: "available", version: res.latest, url: res.url, zipUrl: res.zipUrl ?? undefined };
}

/** Opens the browser's extensions management page (works on Chrome, Brave, Helium, Edge). */
export function openExtensionsPage() {
    try {
        chrome.tabs.create({ url: "chrome://extensions" });
    } catch {}
}
