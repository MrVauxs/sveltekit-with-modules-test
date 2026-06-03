<script lang="ts">
	import { hooks } from '../hooks.svelte';
	const props = $derived(hooks.applyFilters<{ compact?: boolean }>('probe:browser', {}));
</script>

<div data-testid="card" class:compact={props.compact}>card</div>
