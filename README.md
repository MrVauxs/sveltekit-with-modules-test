# vtt-host

A SvelteKit app that loads **user-installed modules at runtime** — the Foundry VTT
model — built on Svelte 5 runes. Modules can change *how components render*, not just
their CSS, by going through a small extension layer (a hook bus + a component registry
+ explicit `<Slot>` seams).

Scaffolded with `sv create` (minimal, TypeScript). Svelte 5 / SvelteKit 2 / Vite.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
```

`quick-frame` ships enabled, so actor cards render compact on first load. Enable
`badge-overlay` in the UI (it then reloads) to watch a module take over the
`actor-card` slot's rendering entirely.

## How it works

1. **Discovery (server).** `src/lib/server/modules.ts` scans `data/modules/*/module.json`.
   Enabled state lives in `data/enabled.json` (swap for SQLite/Pocketbase — see below).
2. **Serving (server).** `src/routes/modules/[id]/[...file]/+server.ts` streams module
   files (path-traversal guarded) so the browser can `import()` them by URL.
3. **Boot (client).** `+layout.svelte` installs the global `app` API, then `onMount`
   calls `bootModules()` (`src/lib/extension/loader.ts`): resolve dependency order
   (topo sort), `import(/* @vite-ignore */ url)` each entry in isolation, then run the
   `init` → `setup` → `ready` phases across all modules. A throwing module is marked
   inactive and never aborts the rest.
4. **Render seams.** `<Slot slotName="..." props={{...}} />` resolves an entry from the
   reactive `registry` and renders it. Because the registry is `$state`, a module
   override/mount applies the instant it registers — no parent re-render needed.

## The two module tiers

**Tier 1 — pure JS, globals only.** No build step, no Svelte. Talks to the `app` API:
add prop filters, register hooks, swap among host-provided components, drive shared
state. Covers most of the long tail. See `data/modules/quick-frame`.

**Tier 2 — ships its own UI.** Two sub-options:

- **`registry.mount(key, fn)` (recommended, singleton-free).** The module mounts its
  own independent DOM/Svelte root into the slot and coordinates only through the API.
  Because it's a separate root, it may bundle its own Svelte without clashing. This is
  what `data/modules/badge-overlay` does, and it mirrors how Foundry apps are
  independent windows. No import map, no shared-runtime config.
- **`registry.register/override/wrap` with real components (advanced).** These nest
  into the host component tree, which requires **exactly one Svelte runtime** shared
  between host and module. Serve one prebuilt Svelte copy and wire it via the import
  map in `src/app.html` (commented), externalizing `svelte` in both the host build and
  module bundles. This is the fiddly path TyphonJS TRL solves for Foundry; prefer
  `mount()` unless you truly need nesting.

## Rendering precedence in a Slot

`mount` > `base` (+ `wrappers`). `register`/`override` set `base`; `wrap` pushes a
wrapper component that decorates `base` via a `children` snippet (see `Wrapped.svelte`).
Wrapper order = registration order; add an explicit priority arg if two modules wrap
the same slot.

## SSR note

Host defaults (`src/lib/host-defaults.ts`) register on both server and client, so SSR
shows the default render. Module customizations load in the browser on `onMount` and
apply after hydration. Enabling/disabling a module reloads the page (modules load on
boot — same as Foundry).

## Persisting state for real

`src/lib/server/state.ts` is a JSON file. For per-world toggles + module settings, back
it with a table keyed by `(world_id, module_id, enabled, settings_json)` in SQLite or a
Pocketbase collection, and keep the same `getEnabledIds` / `setEnabled` signatures.

## Security

Runtime-imported module code runs with full page privileges — same trust model as
Foundry, which trusts installed modules. If you need isolation, that's iframes/Workers
with a message-passing API: a heavier, different design.

## Gotchas

**Runtime-keyed collections must use `SvelteMap`, not `$state({})`.**
The hook bus, slot registry, and module manager are all keyed by names that
modules add at runtime (filter names, slot names, module ids). Reading a key on
a plain `$state({})` *before that key exists* does not create a reactive
dependency that fires when the key is later added — a consuming `$derived` may
even recompute via another reader, but the change won't propagate to effects, so
the DOM silently goes stale. `svelte/reactivity`'s `SvelteMap`/`SvelteSet` track
key addition/deletion correctly and are the right tool here. When a map value is
an object whose fields change (e.g. a registry entry's `base`/`mount`), replace
the whole value with `map.set(key, { ...old, ...change })` rather than mutating
in place, since map *values* are not deeply reactive.

## Testing

`npx sv add vitest` set up three Vitest projects (see `vite.config.ts`):

- **server** — pure logic in Node: manifest validation, dependency planning
  (`topoSort`/`planLoad`), filter composition.
- **reactivity** — runs in jsdom with Svelte's *browser* runtime (via
  `resolve.conditions: ['browser']`), so real `$effect`/`$derived` propagation
  executes with no browser binary. `reactivity.jsdom.test.ts` is the regression
  guard for the SvelteMap fix: it registers a filter / slot mount / module
  *after* a derived has first read the (absent) key and asserts the change
  reaches consumers. On the old plain-`$state` stores these assertions fail.
- **client** — component tests in real Chromium via Playwright
  (`*.svelte.test.ts`). Run `npx playwright install chromium` once first.

```sh
npm test            # all three projects (client needs a browser installed)
npm run test:logic  # server + reactivity only — no browser needed, CI-friendly
npm run test:unit   # vitest watch mode
```
