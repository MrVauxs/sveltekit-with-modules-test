import { flushSync } from 'svelte';
import { hooks } from './hooks.svelte';
import { registry } from './registry.svelte';
import { modules } from './modules.svelte';

// These probes guard the SvelteMap regression. Each one wires an effect to a
// $derived over one of the runtime-keyed stores, then performs a LATE
// registration under a key that did not exist when the derived first ran — the
// exact situation that a plain `$state({})` fails to track. They return whether
// the effect observed the change. With SvelteMap-backed stores they return true;
// the bug they replaced returned false.

export function lateFilterPropagates(): boolean {
	const seen: (boolean | undefined)[] = [];
	const stop = $effect.root(() => {
		const out = $derived(hooks.applyFilters<{ compact?: boolean }>('probe:filter', {}));
		$effect(() => void seen.push(out.compact));
	});
	flushSync();
	hooks.addFilter('probe:filter', (p: { compact?: boolean }) => ({ ...p, compact: true }));
	flushSync();
	stop();
	return seen.at(-1) === true;
}

export function lateSlotMountPropagates(): boolean {
	const mountFn = () => {};
	const seen: unknown[] = [];
	const stop = $effect.root(() => {
		const entry = $derived(registry.resolve('probe:slot'));
		$effect(() => void seen.push(entry?.mount));
	});
	flushSync();
	registry.mount('probe:slot', mountFn);
	flushSync();
	stop();
	return seen.at(-1) === mountFn;
}

export function lateModuleRegisterPropagates(): boolean {
	const seen: boolean[] = [];
	const stop = $effect.root(() => {
		const active = $derived(modules.isActive('probe:mod'));
		$effect(() => void seen.push(active));
	});
	flushSync();
	modules.register({
		manifest: { id: 'probe:mod', title: 'probe', version: '1.0.0', entry: 'index.js' },
		exports: {},
		active: true
	});
	flushSync();
	stop();
	return seen.at(-1) === true;
}
