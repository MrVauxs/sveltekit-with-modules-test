import { SvelteMap } from 'svelte/reactivity';

// Pub/sub + value-transform bus. Foundry analogue: Hooks.on/callAll + filters.
// Filters are keyed by event name and registered at runtime by modules, so the
// store MUST be a SvelteMap — a plain $state({}) does not reactively track keys
// that are added after first read, which silently breaks late registration.
// Listeners stay a plain Map (imperative side-effects, no reactivity needed).
type Listener = (...args: unknown[]) => void;
type Filter<T> = (value: T, ...args: unknown[]) => T;

class HookBus {
	#listeners = new Map<string, Set<Listener>>();
	#filters = new SvelteMap<string, Filter<unknown>[]>();

	on(event: string, fn: Listener): () => void {
		let set = this.#listeners.get(event);
		if (!set) this.#listeners.set(event, (set = new Set()));
		set.add(fn);
		return () => this.off(event, fn);
	}

	off(event: string, fn: Listener): void {
		this.#listeners.get(event)?.delete(fn);
	}

	emit(event: string, ...args: unknown[]): void {
		this.#listeners.get(event)?.forEach((f) => f(...args));
	}

	addFilter<T>(name: string, fn: Filter<T>): void {
		const arr = this.#filters.get(name) ?? [];
		this.#filters.set(name, [...arr, fn as Filter<unknown>]); // replace, don't mutate in place
	}

	applyFilters<T>(name: string, value: T, ...args: unknown[]): T {
		const arr = this.#filters.get(name);
		if (!arr) return value;
		return arr.reduce((v, f) => f(v, ...args), value as unknown) as T;
	}
}

export const hooks = new HookBus();
