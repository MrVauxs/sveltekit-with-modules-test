import { enabledManifests } from '$lib/server/modules';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async () => ({
	enabledModules: await enabledManifests()
});
