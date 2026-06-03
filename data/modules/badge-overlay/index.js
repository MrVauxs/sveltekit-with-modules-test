// Tier 2 module (singleton-free): takes over a slot's rendering entirely by
// mounting its OWN independent root. Because it's a separate root, it could
// bundle its own Svelte and `mount()` a component here without clashing with
// the host runtime; it coordinates with the host purely through the API.
export function init(app) {
	app.registry.mount('actor-card', (target, props, ctx) => {
		const el = document.createElement('div');
		el.style.cssText =
			'border:2px dashed teal;border-radius:8px;padding:.5rem .75rem;font:13px/1.4 system-ui';
		el.textContent = `🛡️ ${props.name ?? 'actor'} — rendered by badge-overlay (HP ${props.hp ?? '?'})`;
		target.appendChild(el);
		ctx.dispose(() => el.remove());
	});
	console.log('[badge-overlay] init; took over the actor-card slot');
}
