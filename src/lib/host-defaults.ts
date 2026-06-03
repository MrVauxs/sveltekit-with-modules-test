import { registry } from '$lib/extension/registry.svelte';
import ActorCard from '$lib/components/ActorCard.svelte';

// Host-provided defaults. Modules may override/wrap/mount over these at runtime.
registry.register('actor-card', ActorCard);
