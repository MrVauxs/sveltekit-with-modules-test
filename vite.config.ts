import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [sveltekit()],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				// Component tests in a real browser (runs on your machine / CI with browsers).
				extends: './vite.config.ts',
				test: {
					name: 'client',
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [{ browser: 'chromium', headless: true }]
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},
			{
				// Reactivity tests: jsdom + the `browser` resolve condition pulls Svelte's
				// CLIENT runtime, so real $effect/$derived propagation runs here WITHOUT a
				// browser binary. This is what guards the SvelteMap regression in CI.
				extends: './vite.config.ts',
				resolve: { conditions: ['browser'] },
				test: {
					name: 'reactivity',
					environment: 'jsdom',
					include: ['src/**/*.jsdom.test.ts']
				}
			},
			{
				// Pure unit tests (no DOM): manifest validation, dependency planning, filters.
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}', 'src/**/*.jsdom.test.ts']
				}
			}
		]
	}
});
