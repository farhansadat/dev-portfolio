import { readFile, access } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';
const root = new URL('../dist/', import.meta.url);
const html = await readFile(new URL('index.html', root), 'utf8');
for (const file of ['app.js', 'projects.js', 'style.css', 'emblem.js', 'assets/icon.svg', 'assets/afghan-emblem.svg']) {
  assert(html.includes('./'+file));
  await access(new URL(file, root));
}
const context = {};
vm.runInNewContext(await readFile(new URL('projects.js', root), 'utf8'), context);
const ids = new Set();
for (const p of context.PORTFOLIO.projects) {
  assert.match(p.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert(!ids.has(p.id)); ids.add(p.id);
  for (const field of ['title','category','status','summary','description']) assert(p[field]?.trim(),field);
  assert(Array.isArray(p.tech) && p.tech.length);
  assert(p.repository, 'Project must link to its source');
  if (p.image) assert(p.imageAlt?.trim(), 'Project images need alt text');
  for (const url of [p.repository,p.demo].filter(Boolean)) assert.equal(new URL(url).protocol,'https:');
  if (p.image && !/^https:\/\//.test(p.image)) await access(new URL(p.image,root));
}
assert.match(html, /id="projects"/);
assert.match(html, /href="#projects"/);
assert.match(html, /id="emblem-motion"/);
assert(ids.has('luna') && ids.has('portfolio'));
console.log('Build assets and project catalog passed.');
