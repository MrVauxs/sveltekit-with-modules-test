import { describe, it, expect } from 'vitest';
import {
	lateFilterPropagates,
	lateSlotMountPropagates,
	lateModuleRegisterPropagates
} from './reactivity.svelte';

// Runs in the `reactivity` project: jsdom + Svelte's browser runtime, so real
// $effect propagation happens without a Playwright browser.
describe('runtime-keyed stores stay reactive when a key is added after first read', () => {
	it('hook bus: a filter registered late reaches its consumers', () => {
		expect(lateFilterPropagates()).toBe(true);
	});

	it('slot registry: a mount set late reaches its consumers', () => {
		expect(lateSlotMountPropagates()).toBe(true);
	});

	it('module manager: a module registered late reaches its consumers', () => {
		expect(lateModuleRegisterPropagates()).toBe(true);
	});
});
