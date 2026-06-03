import { error } from '@sveltejs/kit';
import { readFile } from 'node:fs/promises';
import { join, normalize, sep } from 'node:path';
import { MODULES_DIR } from '$lib/server/config';
import type { RequestHandler } from './$types';

const MIME: Record<string, string> = {
	js: 'text/javascript',
	mjs: 'text/javascript',
	css: 'text/css',
	json: 'application/json',
	svg: 'image/svg+xml'
};

export const GET: RequestHandler = async ({ params }) => {
	const rel = normalize(join(params.id, params.file));
	if (rel.startsWith('..') || rel.split(sep).includes('..')) throw error(403, 'path traversal');
	const ext = rel.split('.').pop() ?? '';
	try {
		const body = await readFile(join(MODULES_DIR, rel));
		return new Response(new Uint8Array(body), {
			headers: { 'content-type': MIME[ext] ?? 'application/octet-stream' }
		});
	} catch {
		throw error(404, 'not found');
	}
};
