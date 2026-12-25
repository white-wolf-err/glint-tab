# Quick start: Development setup

**End result:** Both the [extension build](learn.md#build-and-dual-targets) (`helium-newtab/dist/`) and the [web build](learn.md#build-and-dual-targets) (`helium-newtab/dist-web/`) compile cleanly, typecheck passes, and the docs checker passes.

**Assumes:** no prior Learn section.

## Steps

1. Confirm Node.js and `pnpm` are installed. Use `pnpm` so the `patchedDependencies` in [`helium-newtab/pnpm-workspace.yaml`](../helium-newtab/pnpm-workspace.yaml) apply cleanly.

   ```sh
   node --version
   pnpm --version
   ```

2. Install dependencies inside `helium-newtab/`:

   ```sh
   cd helium-newtab
   pnpm install
   ```

3. Run typechecking and both builds:

   ```sh
   npx tsc --noEmit
   pnpm build
   pnpm build:web
   ```

   *(If `pnpm` is not on your `PATH`, `npm run build` and `npm run build:web` still work after `pnpm install` has populated `node_modules/`.)*

4. Start live development with theme HMR when iterating on UI or `themes/*.json`:

   ```sh
   pnpm dev
   ```

5. Load `helium-newtab/dist/` unpacked on your browser's extensions page (follow steps 2–4 of [Quick start: Install the extension](quick-start-extension.md)).

6. Run the documentation verifier from the repository root:

   ```sh
   cd ..
   node scripts/check-docs.mjs
   ```

## Complete result

- `helium-newtab/dist/` contains `manifest.json`, `index.html`, `_locales/`, `themes/index.json`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, `licenses/`, and bundled `assets/`.
- `helium-newtab/dist-web/` contains the standalone web build without `manifest.json` or `_locales/`.
- `npx tsc --noEmit` and `node scripts/check-docs.mjs` both exit `0`.

Next: read [Learn](learn.md) in order before modifying architecture, or jump to a task in [Guides](guides.md).
