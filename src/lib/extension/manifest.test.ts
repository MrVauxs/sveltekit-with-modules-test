import { describe, it, expect } from 'vitest';
import { validateManifest } from './manifest';

describe('validateManifest', () => {
	it('accepts a minimal manifest and fills defaults', () => {
		const m = validateManifest({ id: 'foo', version: '1.0.0', entry: 'index.js' }, 'foo');
		expect(m.title).toBe('foo');
		expect(m.needsRuntime).toBe(false);
		expect(m.dependencies).toEqual([]);
		expect(m.styles).toEqual([]);
	});

	it('throws when required fields are missing', () => {
		expect(() => validateManifest({ id: 'foo', version: '1' }, 'foo')).toThrow(/id\/version\/entry/);
	});

	it('throws when the manifest id does not match its directory', () => {
		expect(() => validateManifest({ id: 'foo', version: '1', entry: 'i.js' }, 'bar')).toThrow(
			/must match directory/
		);
	});

	it('rejects non-objects', () => {
		expect(() => validateManifest(null, 'foo')).toThrow();
	});
});
