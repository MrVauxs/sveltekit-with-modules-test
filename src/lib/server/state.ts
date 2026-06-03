import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { STATE_FILE } from './config';

export async function getEnabledIds(): Promise<Set<string>> {
	try {
		const raw = await readFile(STATE_FILE, 'utf-8');
		return new Set<string>(JSON.parse(raw) as string[]);
	} catch {
		return new Set();
	}
}

export async function setEnabled(id: string, enabled: boolean): Promise<string[]> {
	const ids = await getEnabledIds();
	if (enabled) ids.add(id);
	else ids.delete(id);
	await mkdir(dirname(STATE_FILE), { recursive: true });
	await writeFile(STATE_FILE, JSON.stringify([...ids], null, 2));
	return [...ids];
}
