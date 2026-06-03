# Writing a module

A module is a directory under `data/modules/<id>/` with a `module.json` and an ESM entry.

## Manifest (`module.json`)

```json
{
  "id": "my-module",            // must equal the directory name
  "title": "My Module",
  "version": "1.0.0",
  "entry": "index.js",          // served at /modules/my-module/index.js
  "needsRuntime": false,        // true only for the shared-runtime path
  "dependencies": [{ "id": "quick-frame" }],
  "styles": ["style.css"],
  "compatibility": { "minimum": "0.0.1" }
}
```

## Lifecycle

Your entry may export any of these; each runs across all modules in dependency order:

```js
export function init(app)  {}  // register hooks/filters/components
export function setup(app) {}  // cross-module wiring (deps' init has run)
export function ready(app) {}  // everything loaded
```

`app` is also the global `app`. Phases emit `phase:init` / `phase:setup` / `phase:ready`
on the hook bus.

## The `app` API

- `app.hooks.on(event, fn)` / `emit(event, ...args)` — side-effect events.
- `app.hooks.addFilter(name, (value, ...args) => value)` — transform a value.
  Slots run `props:<slotName>` over their data before rendering.
- `app.registry.register/override(key, Component)` — set a slot's base component
  (shared-runtime path).
- `app.registry.wrap(key, Wrapper)` — decorate the base; `Wrapper` gets `props` and a
  `children` snippet to render the inner content.
- `app.registry.mount(key, (target, props, ctx) => { ...; ctx.dispose(cleanup) })` —
  take over a slot with your own root. **Preferred for shipping UI.**
- `app.modules.get(id)` / `list()` / `isActive(id)`.

## Three ways to change a render

1. **Filter the data** (Tier 1, trivial):
   ```js
   export const init = (app) => app.hooks.addFilter('props:actor-card', (p) => ({ ...p, compact: true }));
   ```
2. **Mount your own root** (Tier 2, recommended):
   ```js
   export const init = (app) => app.registry.mount('actor-card', (el, props, ctx) => {
     // el is yours: appendChild vanilla DOM, or `mount()` your own Svelte bundle here
     ctx.dispose(() => { /* teardown */ });
   });
   ```
3. **Register/wrap a host-runtime component** (Tier 2, advanced — needs the shared
   Svelte runtime; see README). Build with `svelte` marked external so there's one copy.

## Building a Tier 2 bundle

Bundle your entry to a single ESM file with Vite/Rollup. For `mount()` modules you may
bundle Svelte in. For `register/wrap`, mark `svelte` (and `svelte/internal/client`)
external and rely on the host import map.
