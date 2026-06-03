import { allWithState } from '$lib/server/modules';
import { setEnabled } from '$lib/server/state';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	modules: await allWithState()
});

export const actions: Actions = {
	toggle: async ({ request }) => {
		const data = await request.formData();
		const id = String(data.get('id'));
		const enabled = data.get('enabled') === 'true';
		await setEnabled(id, enabled);
		return { ok: true };
	}
};
