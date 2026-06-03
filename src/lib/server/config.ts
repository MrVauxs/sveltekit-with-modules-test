import { env } from '$env/dynamic/private';
import { resolve } from 'node:path';

// Userland install locations, à la Foundry's Data dir. Override with env vars.
export const DATA_DIR = resolve(env.DATA_DIR ?? 'data');
export const MODULES_DIR = resolve(env.MODULES_DIR ?? `${DATA_DIR}/modules`);
export const STATE_FILE = resolve(env.STATE_FILE ?? `${DATA_DIR}/enabled.json`);
