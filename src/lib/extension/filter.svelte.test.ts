import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from 'vitest-browser-svelte';
import { flushSync } from 'svelte';
import { hooks } from './hooks.svelte';
import FilterProbe from './__fixtures__/FilterProbe.svelte';

afterEach(() => cleanup());

// Browser project (real Chromium via Playwright). Mirrors the jsdom probe but
// through an actual rendered component + DOM, the way a slot is consumed in app.
describe('Slot filtering (browser)', () => {
	it('applies a props filter registered after the component has rendered', async () => {
		const { container } = await render(FilterProbe);
		const card = container.querySelector('[data-testid="card"]') as HTMLElement;
		expect(card.classList.contains('compact')).toBe(false);

		hooks.addFilter('probe:browser', (p: { compact?: boolean }) => ({ ...p, compact: true }));
		flushSync();

		expect(card.classList.contains('compact')).toBe(true);
	});
});
