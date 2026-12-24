#!/usr/bin/env node
// Verifies /perfect-docs invariants with zero extra dependencies:
// 1. Internal links and GitHub-style heading anchors resolve.
// 2. Bidirectional Reference coverage for helium-newtab/src/{brand,extras}/*.ts exports.
// 3. Cross-links: Reference entries link to Learn; Learn/Guides link inline-code Fork exports to Reference.
// 4. Published URL/anchor manifest (docs/urls.txt) matches current headings (pass --write-urls to regenerate).
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "..");
const WRITE_URLS = process.argv.includes("--write-urls");
const DOC_FILES = [
    "AGENTS.md",
    "GLOSSARY.md",
    "README.md",
    "FORK_CHANGES.md",
    "PRIVACY.md",
    "THIRD_PARTY_NOTICES.md",
    "themes/README.md",
    ...readdirSync(join(ROOT, "docs"))
        .filter((f) => f.endsWith(".md"))
        .sort()
        .map((f) => `docs/${f}`),
];

const FORK_MODULES = [
    "helium-newtab/src/brand/brands.ts",
    "helium-newtab/src/brand/brandIcons.ts",
    "helium-newtab/src/brand/customBrand.svelte.ts",
    "helium-newtab/src/extras/engineIcons.svelte.ts",
    "helium-newtab/src/extras/extrasState.svelte.ts",
    "helium-newtab/src/extras/themes.svelte.ts",
];

const errors = [];
const fail = (msg) => errors.push(msg);

/** GitHub-compatible heading slugifier (handles duplicate headings with -1, -2). */
function extractAnchors(md) {
    const anchors = new Set();
    const counts = new Map();
    let inFence = false;
    for (const line of md.split(/\r?\n/)) {
        if (/^```/.test(line.trim())) {
            inFence = !inFence;
            continue;
        }
        if (inFence) continue;
        const m = line.match(/^(#{1,6})\s+(.+?)\s*$/);
        if (!m) continue;
        const raw = m[2]
            .replace(/`([^`]*)`/g, "$1")
            .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
            .replace(/<[^>]+>/g, "")
            .trim()
            .toLowerCase()
            .replace(/[^\p{L}\p{N}\s_-]/gu, "")
            .replace(/\s+/g, "-");
        const n = counts.get(raw) ?? 0;
        counts.set(raw, n + 1);
        anchors.add(n === 0 ? raw : `${raw}-${n}`);
    }
    return anchors;
}

function stripFences(md) {
    const out = [];
    let inFence = false;
    for (const line of md.split(/\r?\n/)) {
        if (/^```/.test(line.trim())) {
            inFence = !inFence;
            out.push("");
            continue;
        }
        out.push(inFence ? "" : line);
    }
    return out.join("\n");
}

function parseModuleExports(relPath) {
    const src = readFileSync(join(ROOT, relPath), "utf8");
    const names = [];
    const re = /^export\s+(?:async\s+)?(?:function|const|let|type|interface|class)\s+([A-Za-z0-9_]+)/gm;
    let m;
    while ((m = re.exec(src))) names.push(m[1]);
    return names;
}

// 1. Load docs & anchors
const fileText = new Map();
const fileAnchors = new Map();
for (const rel of DOC_FILES) {
    const abs = join(ROOT, rel);
    if (!existsSync(abs)) {
        fail(`Missing doc file: ${rel}`);
        continue;
    }
    const text = readFileSync(abs, "utf8");
    fileText.set(rel, text);
    fileAnchors.set(rel, extractAnchors(text));
}

// 2. Check internal links & #anchors across all docs
for (const [rel, text] of fileText) {
    const body = stripFences(text);
    const dir = dirname(join(ROOT, rel));
    const patterns = [
        /\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
        /(?:src|href)="([^"]+)"/g,
    ];
    for (const re of patterns) {
        let m;
        while ((m = re.exec(body))) {
            const target = m[1];
            if (/^(https?:|mailto:|data:|chrome:|brave:|edge:|helium:|vivaldi:|opera:|arc:|about:)/i.test(target)) continue;
            const [pathPart, hashPart] = target.split("#");
            const absTarget = pathPart ? resolve(dir, pathPart) : join(ROOT, rel);
            if (!existsSync(absTarget)) {
                fail(`${rel}: broken link "${target}"`);
                continue;
            }
            if (hashPart) {
                const relTarget = relative(ROOT, absTarget).replaceAll("\\", "/");
                if (!fileAnchors.has(relTarget) && relTarget.endsWith(".md")) {
                    fileAnchors.set(relTarget, extractAnchors(readFileSync(absTarget, "utf8")));
                }
                const anchors = fileAnchors.get(relTarget);
                if (anchors && !anchors.has(hashPart)) {
                    fail(`${rel}: broken anchor "${target}" (available check failed for #${hashPart} in ${relTarget})`);
                }
            }
        }
    }
}

// 3. Bidirectional Reference coverage for all 6 Fork TS modules + Reference -> Learn link check
const refMd = fileText.get("docs/reference.md") ?? "";
const refLines = refMd.split(/\r?\n/);
const refEntriesByModule = new Map();
const allRefEntries = [];
let currentModule = null;
let currentEntry = null;

function flushEntry() {
    if (!currentEntry) return;
    allRefEntries.push(currentEntry);
    if (currentEntry.module) {
        if (!refEntriesByModule.has(currentEntry.module)) refEntriesByModule.set(currentEntry.module, []);
        refEntriesByModule.get(currentEntry.module).push(currentEntry.name);
    }
    currentEntry = null;
}

for (const line of refLines) {
    const h2 = line.match(/^##\s+`([^`]+)`\s*$/);
    if (h2) {
        flushEntry();
        currentModule = FORK_MODULES.includes(h2[1]) ? h2[1] : null;
        continue;
    }
    if (/^##\s+/.test(line)) {
        flushEntry();
        currentModule = null;
        continue;
    }
    const h3 = line.match(/^###\s+([A-Za-z0-9_ ]+)\s*$/);
    if (h3) {
        flushEntry();
        currentEntry = { name: h3[1].trim(), module: currentModule, body: "" };
        continue;
    }
    if (currentEntry) currentEntry.body += line + "\n";
}
flushEntry();

const allForkExports = new Set();
for (const mod of FORK_MODULES) {
    const actual = parseModuleExports(mod);
    const documented = refEntriesByModule.get(mod) ?? [];
    for (const name of actual) {
        allForkExports.add(name);
        if (!documented.includes(name)) fail(`docs/reference.md: missing entry for export "${name}" (${mod})`);
    }
    for (const name of documented) {
        if (!actual.includes(name)) fail(`docs/reference.md: stale entry "${name}" not exported by ${mod}`);
    }
}

for (const entry of allRefEntries) {
    if (!/\]\(learn\.md#[^)]+\)/.test(entry.body)) {
        fail(`docs/reference.md#${entry.name.toLowerCase()}: missing cross-link to learn.md#<concept>`);
    }
}

// 4. Cross-link check: Learn & Guides must link inline-code Fork export mentions to reference.md#<slug>
for (const rel of ["docs/learn.md", "docs/guides.md"]) {
    const body = stripFences(fileText.get(rel) ?? "");
    for (const line of body.split(/\r?\n/)) {
        if (/^#/.test(line)) continue;
        // Skip inline code already inside a markdown link label [`Foo`](reference.md#foo)
        const withoutLinkedCode = line.replace(/\[`[^`]+`\]\(reference\.md#[^)]+\)/g, "");
        const re = /`([A-Za-z_][A-Za-z0-9_]*)`/g;
        let m;
        while ((m = re.exec(withoutLinkedCode))) {
            const sym = m[1];
            if (allForkExports.has(sym)) {
                fail(`${rel}: unlinked export mention \`${sym}\` (link to reference.md#${sym.toLowerCase()})`);
            }
        }
    }
}

// 5. Published URL / anchor manifest (docs/urls.txt)
const urlList = [];
for (const rel of DOC_FILES.filter((f) => f.startsWith("docs/")).sort()) {
    urlList.push(rel);
    for (const anchor of [...(fileAnchors.get(rel) ?? [])].sort()) {
        urlList.push(`${rel}#${anchor}`);
    }
}
const urlsPath = join(ROOT, "docs/urls.txt");
const expectedUrls = urlList.join("\n") + "\n";
if (WRITE_URLS) {
    writeFileSync(urlsPath, expectedUrls);
    console.log(`Wrote docs/urls.txt (${urlList.length} URLs/anchors)`);
} else if (!existsSync(urlsPath)) {
    fail("Missing docs/urls.txt (run: node scripts/check-docs.mjs --write-urls)");
} else {
    const committed = readFileSync(urlsPath, "utf8");
    const committedSet = new Set(committed.trim().split(/\r?\n/).filter(Boolean));
    const currentSet = new Set(urlList);
    for (const old of committedSet) {
        if (!currentSet.has(old)) fail(`docs/urls.txt: removed URL/anchor "${old}" (add redirect/alias or update intentionally)`);
    }
    for (const cur of currentSet) {
        if (!committedSet.has(cur)) fail(`docs/urls.txt: new URL/anchor "${cur}" (run: node scripts/check-docs.mjs --write-urls)`);
    }
}

if (errors.length) {
    console.error(`DOCS CHECK FAILED (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
    for (const e of errors) console.error("  - " + e);
    process.exit(1);
}
console.log(
    `DOCS CHECK PASSED: ${DOC_FILES.length} files, ${allForkExports.size} Fork exports covered, ${urlList.length} URLs/anchors verified.`,
);
