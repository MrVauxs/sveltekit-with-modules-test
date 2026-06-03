import { describe, it, expect } from 'vitest';
import { topoSort, planLoad } from './loader';
import type { Manifest } from './manifest';

const mk = (id: string, deps: string[] = []): Manifest => ({
	id,
	title: id,
	version: '1.0.0',
	entry: 'index.js',
	dependencies: deps.map((d) => ({ id: d }))
});

describe('topoSort', () => {
	it('orders dependencies before dependents', () => {
		const out = topoSort([mk('b', ['a']), mk('a')]).map((m) => m.id);
		expect(out.indexOf('a')).toBeLessThan(out.indexOf('b'));
	});

	it('throws on a dependency cycle', () => {
		expect(() => topoSort([mk('a', ['b']), mk('b', ['a'])])).toThrow(/cycle/);
	});
});

describe('planLoad', () => {
	it('blocks modules whose dependencies are absent', () => {
		const { ordered, blocked } = planLoad([mk('needs', ['missing'])]);
		expect(ordered).toEqual([]);
		expect(blocked).toHaveLength(1);
		expect(blocked[0].reason).toMatch(/missing/);
	});

	it('orders the loadable set by dependency', () => {
		const { ordered, blocked } = planLoad([mk('b', ['a']), mk('a')]);
		expect(blocked).toEqual([]);
		expect(ordered.map((m) => m.id)).toEqual(['a', 'b']);
	});
});
