<script lang="ts">
	import { enhance } from '$app/forms';
	import Slot from '$lib/extension/Slot.svelte';
	import { modules } from '$lib/extension/modules.svelte';

	let { data } = $props();
</script>

<main>
	<h1>VTT Host</h1>
	<p>
		The cards below render through extensible <code>&lt;Slot&gt;</code>s. Enable modules to change how
		they render at runtime &mdash; beyond CSS.
	</p>

	<section>
		<h2>Actor cards</h2>
		<div class="cards">
			<Slot slotName="actor-card" props={{ name: 'Gandalf', hp: 42 }} />
			<Slot slotName="actor-card" props={{ name: 'Aragorn', hp: 68 }} />
		</div>
	</section>

	<section>
		<h2>Modules</h2>
		<p class="hint">Toggling reloads the page (modules load on boot, à la Foundry).</p>
		<ul class="modules">
			{#each data.modules as m (m.id)}
				{@const loaded = modules.get(m.id)}
				<li>
					<span class="meta">
						<strong>{m.title}</strong>
						<code>{m.id}</code>
						<span class="v">v{m.version}</span>
						{#if loaded?.error}<span class="err">⚠ error</span>{/if}
						{#if loaded?.active}<span class="ok">● active</span>{/if}
					</span>
					<form
						method="POST"
						action="?/toggle"
						use:enhance={() => async ({ update }) => {
							await update();
							location.reload();
						}}
					>
						<input type="hidden" name="id" value={m.id} />
						<input type="hidden" name="enabled" value={(!m.enabled).toString()} />
						<button>{m.enabled ? 'Disable' : 'Enable'}</button>
					</form>
				</li>
			{:else}
				<li>No modules found in the data/modules directory.</li>
			{/each}
		</ul>
	</section>
</main>

<style>
	main { max-width: 44rem; margin: 2rem auto; padding: 0 1rem; font-family: system-ui, sans-serif; }
	.cards { display: flex; gap: 1rem; flex-wrap: wrap; }
	.modules { list-style: none; padding: 0; }
	.modules li { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.5rem 0; border-bottom: 1px solid #8883; }
	.meta { display: flex; gap: 0.5rem; align-items: baseline; flex-wrap: wrap; }
	.v { color: #888; font-size: 0.85rem; }
	.err { color: #c0392b; }
	.ok { color: #27ae60; }
	.hint { color: #888; font-size: 0.85rem; }
</style>
