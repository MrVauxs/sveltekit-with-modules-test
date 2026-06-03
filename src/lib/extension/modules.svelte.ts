import { SvelteMap } from 'svelte/reactivity';
import type { Manifest } from './manifest';

export interface LoadedModule {
	manifest: Manifest;
	exports: Record<string, unknown> | null;
	active: boolean;
	error?: unknown;
}

// Module ids are registered at runtime during boot — SvelteMap so a settings UI
// that reads modules.get(id) before boot reactively updates once it loads.
class ModuleManager {
	#mods = new SvelteMap<string, LoadedModule>();

	register(m: LoadedModule): void {
		this.#mods.set(m.manifest.id, m);
	}
	get(id: string): LoadedModule | undefined {
		return this.#mods.get(id);
	}
	isActive(id: string): boolean {
		return this.#mods.get(id)?.active ?? false;
	}
	list(): LoadedModule[] {
		return [...this.#mods.values()];
	}
}

export const modules = new ModuleManager();
