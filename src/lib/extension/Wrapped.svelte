<script lang="ts">
	import type { Component } from 'svelte';
	import Wrapped from './Wrapped.svelte';

	let {
		base,
		wrappers,
		props
	}: {
		base: Component<Record<string, unknown>>;
		wrappers: Component<Record<string, unknown>>[];
		props: Record<string, unknown>;
	} = $props();

	let Current = $derived(wrappers[0]);
	let rest = $derived(wrappers.slice(1));
	let Base = $derived(base);
</script>

{#if Current}
	<Current {props}>
		{#snippet children()}
			<Wrapped {base} wrappers={rest} {props} />
		{/snippet}
	</Current>
{:else}
	<Base {...props} />
{/if}
