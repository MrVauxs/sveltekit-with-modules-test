import { describe, it, expect, vi } from 'vitest';
import { hooks } from './hooks.svelte';

// Unique event names per test keep the shared singleton from leaking state.
describe('hook bus behavior', () => {
	it('returns the value unchanged when no filter is registered', () => {
		expect(hooks.applyFilters('t:none', { n: 1 })).toEqual({ n: 1 });
	});

	it('composes filters in registration order', () => {
		hooks.addFilter<number>('t:compose', (v) => v + 1);
		hooks.addFilter<number>('t:compose', (v) => v * 2);
		expect(hooks.applyFilters('t:compose', 1)).toBe(4); // (1 + 1) * 2
	});

	it('emit notifies listeners; off removes them', () => {
		const spy = vi.fn();
		const off = hooks.on('t:event', spy);
		hooks.emit('t:event', 42);
		off();
		hooks.emit('t:event', 42);
		expect(spy).toHaveBeenCalledTimes(1);
		expect(spy).toHaveBeenCalledWith(42);
	});
});
