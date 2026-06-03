// Tier 1 module: plain ESM, no build step, no Svelte. Talks only to the host
// `app` API (passed into lifecycle fns; also available as the global `app`).
export function init(app) {
	// Change how every actor-card renders by transforming its props.
	app.hooks.addFilter('props:actor-card', (props) => ({ ...props, compact: true }));
	console.log('[quick-frame] init on host', app.version);
}

export function ready(app) {
	console.log(
		'[quick-frame] ready; active modules:',
		app.modules.list().filter((m) => m.active).map((m) => m.manifest.id)
	);
}
