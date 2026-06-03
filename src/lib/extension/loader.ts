import type { Manifest } from './manifest';
import { modules } from './modules.svelte';
import { hooks } from './hooks.svelte';
import { getApp, type AppApi } from './api';

const PHASES = ['init', 'setup', 'ready'] as const;
type Phase = (typeof PHASES)[number];

const entryUrl = (m: Manifest) => `/modules/${m.id}/${m.entry}`;

export function topoSort(list: Manifest[]): Manifest[] {
	const byId = new Map(list.map((m) => [m.id, m]));
	const done = new Set<string>();
	const stack = new Set<string>();
	const out: Manifest[] = [];
	const visit = (m: Manifest) => {
		if (done.has(m.id)) return;
		if (stack.has(m.id)) throw new Error(`dependency cycle at "${m.id}"`);
		stack.add(m.id);
		for (const dep of m.dependencies ?? []) {
			const d = byId.get(dep.id);
			if (d) visit(d); // missing deps are filtered out before we get here
		}
		stack.delete(m.id);
		done.add(m.id);
		out.push(m);
	};
	for (const m of list) visit(m);
	return out;
}

export function planLoad(list: Manifest[]): { ordered: Manifest[]; blocked: { m: Manifest; reason: string }[] } {
	const present = new Set(list.map((m) => m.id));
	const ok: Manifest[] = [];
	const blocked: { m: Manifest; reason: string }[] = [];
	for (const m of list) {
		const missing = (m.dependencies ?? []).filter((d) => !present.has(d.id));
		if (missing.length) blocked.push({ m, reason: `missing dependencies: ${missing.map((d) => d.id).join(', ')}` });
		else ok.push(m);
	}
	return { ordered: topoSort(ok), blocked };
}

export async function bootModules(manifests: Manifest[]): Promise<void> {
	const app: AppApi = getApp();
	const { ordered, blocked } = planLoad(manifests);

	for (const { m, reason } of blocked) {
		console.error(`[modules] "${m.id}" blocked: ${reason}`);
		modules.register({ manifest: m, exports: null, active: false, error: new Error(reason) });
	}

	// 1) import every entry (isolated: one failure can't abort the rest)
	for (const manifest of ordered) {
		try {
			const exports = (await import(/* @vite-ignore */ entryUrl(manifest))) as Record<string, unknown>;
			modules.register({ manifest, exports, active: true });
			for (const href of manifest.styles ?? []) {
				const link = document.createElement('link');
				link.rel = 'stylesheet';
				link.href = `/modules/${manifest.id}/${href}`;
				document.head.appendChild(link);
			}
		} catch (error) {
			console.error(`[modules] "${manifest.id}" failed to load`, error);
			modules.register({ manifest, exports: null, active: false, error });
		}
	}

	// 2) run lifecycle phases across all loaded modules, in dependency order
	for (const phase of PHASES) {
		for (const m of modules.list()) {
			if (!m.active) continue;
			const fn = m.exports?.[phase] as ((api: AppApi) => unknown) | undefined;
			if (typeof fn !== 'function') continue;
			try {
				await fn(app);
			} catch (error) {
				console.error(`[modules] "${m.manifest.id}" ${phase} threw`, error);
				modules.register({ ...m, active: false, error }); // re-set so the map signal fires
			}
		}
		hooks.emit(`phase:${phase}` satisfies `phase:${Phase}`);
	}
}
