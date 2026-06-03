<script lang="ts">
	let {
		name = 'Unknown',
		hp = 10,
		compact = false
	}: { name?: string; hp?: number; compact?: boolean } = $props();
</script>

<div class="actor-card" class:compact>
	<strong>{name}</strong> &mdash; HP {hp}
</div>

<style>
	.actor-card {
		border: 1px solid #8884;
		border-radius: 8px;
		padding: 0.75rem 1rem;
	}
	.actor-card.compact {
		padding: 0.25rem 0.5rem;
		font-size: 0.85rem;
	}
</style>
