# Glint Tab Documentation

Glint Tab has two modes of use: installing the browser extension, and developing or maintaining the codebase. Start with the quick start for your mode.

## Quick starts

- [Quick start: Install the extension](quick-start-extension.md) — unpack a release zip or load the extension in any Chromium browser.
- [Quick start: Development setup](quick-start-development.md) — install dependencies with `pnpm`, run dev HMR, typecheck, and build both targets.

## Sections

| Section | Owns |
| --- | --- |
| [Learn](learn.md) | What each concept is, why it exists, and the dependency order to learn it. |
| [Guides](guides.md) | Step-by-step tasks titled the way developers search for them. |
| [Reference](reference.md) | One hand-written entry per public Fork export, touched Upstream export, config file, storage key, and script. |

## Related root documents

Each fact lives in one home. These root files own their specific subjects:

- [`../README.md`](../README.md) — user-facing overview, screenshots, GIFs, install summary, and credits.
- [`../GLOSSARY.md`](../GLOSSARY.md) — canonical vocabulary used across all docs.
- [`../AGENTS.md`](../AGENTS.md) — concise instructions, context pointers, invariants, and recommended skills for AI agents.
- [`../FORK_CHANGES.md`](../FORK_CHANGES.md) — feature and file diff summary from Upstream `5ebf380`.
- [`../PRIVACY.md`](../PRIVACY.md) — privacy policy, network requests, and manifest permissions.
- [`../THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) — per-asset provenance, license texts, and trademark notices.
- [`../CONTRIBUTING.md`](../CONTRIBUTING.md) — Upstream contribution rules and Crowdin translation policy.
- [`../themes/README.md`](../themes/README.md) — drop-in theme schema overview bundled alongside theme files.

## Automated documentation check

Run from the repository root after editing documentation or exports:

```sh
node scripts/check-docs.mjs
```

It validates internal links and `#anchors`, bidirectional Reference export coverage, cross-links between Learn/Guides and Reference, and the committed anchor manifest (`docs/urls.txt`).
