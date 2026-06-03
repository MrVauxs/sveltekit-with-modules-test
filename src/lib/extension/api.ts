import { registry } from './registry.svelte';
import { hooks } from './hooks.svelte';
import { modules } from './modules.svelte';

export interface AppApi {
	version: string;
	registry: typeof registry;
	hooks: typeof hooks;
	modules: typeof modules;
}

declare global {
	// The Foundry-style global. Name it `game` if you want to cosplay harder.
	// eslint-disable-next-line no-var
	var app: AppApi | undefined;
}

export function installGlobalApi(version: string): AppApi {
	const api: AppApi = { version, registry, hooks, modules };
	globalThis.app = api;
	return api;
}

export function getApp(): AppApi {
	if (!globalThis.app) throw new Error('app API not installed yet');
	return globalThis.app;
}
