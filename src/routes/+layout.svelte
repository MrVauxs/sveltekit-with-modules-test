<script lang="ts">
	import { onMount } from 'svelte';
	import { browser, version } from '$app/environment';
	import { installGlobalApi } from '$lib/extension/api';
	import { bootModules } from '$lib/extension/loader';
	import '$lib/host-defaults'; // register built-in slot fillers (server + client)

	let { data, children } = $props();

	// Install the global before any module's code runs. Browser-only so we don't
	// leak a shared singleton across SSR requests.
	if (browser) installGlobalApi(version);

	onMount(() => {
		bootModules(data.enabledModules);
	});
</script>

{@render children()}
