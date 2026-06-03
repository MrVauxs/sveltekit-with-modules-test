export interface Manifest {
	id: string;
	title: string;
	version: string;
	entry: string; // ESM entry, relative to the module dir, served at /modules/<id>/<entry>
	needsRuntime?: boolean; // true => ships components built against the host Svelte runtime
	dependencies?: { id: string; version?: string }[];
	compatibility?: { minimum?: string; maximum?: string };
	styles?: string[];
}

export function validateManifest(raw: unknown, dirId: string): Manifest {
	const m = raw as Partial<Manifest>;
	if (!m || typeof m !== 'object') throw new Error('not an object');
	if (!m.id || !m.version || !m.entry) throw new Error('missing id/version/entry');
	if (m.id !== dirId) throw new Error(`id "${m.id}" must match directory "${dirId}"`);
	return {
		id: m.id,
		title: m.title ?? m.id,
		version: m.version,
		entry: m.entry,
		needsRuntime: m.needsRuntime ?? false,
		dependencies: m.dependencies ?? [],
		compatibility: m.compatibility,
		styles: m.styles ?? []
	};
}
