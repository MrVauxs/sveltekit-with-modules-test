import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { MODULES_DIR } from './config';
import { validateManifest, type Manifest } from '$lib/extension/manifest';
import { getEnabledIds } from './state';

export async function scanModules(): Promise<Manifest[]> {
	let entries;
	try {
		entries = await readdir(MODULES_DIR, { withFileTypes: true });
	} catch {
		return [];
	}
	const out: Manifest[] = [];
	for (const d of entries) {
		if (!d.isDirectory()) continue;
		try {
			const raw = await readFile(join(MODULES_DIR, d.name, 'module.json'), 'utf-8');
			out.push(validateManifest(JSON.parse(raw), d.name));
		} catch (e) {
			console.warn(`[modules] skipping "${d.name}": ${(e as Error).message}`);
		}
	}
	return out;
}

export async function allWithState(): Promise<Array<Manifest & { enabled: boolean }>> {
	const enabled = await getEnabledIds();
	return (await scanModules()).map((m) => ({ ...m, enabled: enabled.has(m.id) }));
}

export async function enabledManifests(): Promise<Manifest[]> {
	const enabled = await getEnabledIds();
	return (await scanModules()).filter((m) => enabled.has(m.id));
}
