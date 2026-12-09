import { cp, mkdir, rm } from 'node:fs/promises';
const local = new URL('../', import.meta.url);
await rm(new URL('dist/', local), {recursive: true, force: true});
await mkdir(new URL('dist/', local), {recursive: true});
await cp(new URL('web/', local), new URL('dist/', local), {recursive: true});
