import { SvelteMap } from 'svelte/reactivity';
import type { Component } from 'svelte';

// A slot can be filled three ways, in precedence order:
//   1. mount  - module-supplied independent root (singleton-free)
//   2. base   - a component built against the host runtime
//   3. wrappers - components that decorate `base` via a children snippet
// Slots are keyed at runtime by modules, so #slots is a SvelteMap. Each mutation
// REPLACES the entry object (immutably) and re-sets it, so a single reactive
// signal (the map key) covers base/wrappers/mount changes — avoiding the
// "property added later isn't tracked" trap of plain $state objects.
export type MountFn = (
	target: HTMLElement,
	props: Record<string, unknown>,
	ctx: { dispose: (fn: () => void) => void }
) => void;

export interface Entry {
	base?: Component<Record<string, unknown>>;
	wrappers: Component<Record<string, unknown>>[];
	mount?: MountFn;
}

class Registry {
	#slots = new SvelteMap<string, Entry>();

	#current(key: string): Entry {
		return this.#slots.get(key) ?? { wrappers: [] };
	}

	register(key: string, base: Component<Record<string, unknown>>): void {
		this.#slots.set(key, { ...this.#current(key), base });
	}

	override(key: string, base: Component<Record<string, unknown>>): void {
		this.register(key, base);
	}

	wrap(key: string, wrapper: Component<Record<string, unknown>>): void {
		const e = this.#current(key);
		this.#slots.set(key, { ...e, wrappers: [...e.wrappers, wrapper] });
	}

	mount(key: string, fn: MountFn): void {
		this.#slots.set(key, { ...this.#current(key), mount: fn });
	}

	resolve(key: string): Entry | undefined {
		return this.#slots.get(key);
	}
}

export const registry = new Registry();
