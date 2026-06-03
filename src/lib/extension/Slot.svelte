<script lang="ts">
	import { registry } from './registry.svelte';
	import { hooks } from './hooks.svelte';
	import Wrapped from './Wrapped.svelte';

	// `slotName` is the extension-point id; `props` is the data payload handed to
	// whatever fills it (host default, override, wrapper chain, or mounted root).
	let { slotName, props: data = {} }: { slotName: string; props?: Record<string, unknown> } =
		$props();

	let entry = $derived(registry.resolve(slotName));
	let props = $derived(hooks.applyFilters(`props:${slotName}`, data));

	let container = $state<HTMLElement>();

	$effect(() => {
		const mount = entry?.mount;
		const target = container;
		if (!mount || !target) return;
		const disposers: Array<() => void> = [];
		mount(target, props, { dispose: (fn) => disposers.push(fn) });
		return () => {
			for (const d of disposers) d();
			target.replaceChildren();
		};
	});
</script>

{#if entry?.mount}
	<div bind:this={container}></div>
{:else if entry?.base}
	<Wrapped base={entry.base} wrappers={entry.wrappers} {props} />
{/if}
