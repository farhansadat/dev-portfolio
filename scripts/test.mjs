import { readFile, access } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';
const root = new URL('../dist/', import.meta.url);
const html = await readFile(new URL('index.html', root), 'utf8');
for (const file of ['app.js', 'projects.js', 'style.css', 'signature.js', 'tracks.js', 'vinyl.js', 'assets/icon.svg']) {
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
assert.match(html, /id="signature-motion"/);
assert(ids.has('luna') && ids.has('portfolio'));
console.log('Build assets and project catalog passed.');
const music = {Blob, Math};
vm.runInNewContext(await readFile(new URL('tracks.js',root),'utf8'),music);
const {songs,render} = music.PORTFOLIO_RECORDS;
assert.equal(new Set(songs.map(song=>song.id)).size,5);
for(const song of songs){
  const audio = render(song);
  assert.equal(audio.type,'audio/wav');
  assert.match(await audio.slice(0,12).text(),/^RIFF....WAVE/s);
  assert(audio.size>2e6 && audio.size<5.5e6);
  const sample=new DataView(await audio.slice(44+22050*4,44+22050*4+2048).arrayBuffer());
  let peak=0;for(let i=0;i<sample.byteLength;i+=2)peak=Math.max(peak,Math.abs(sample.getInt16(i,true)));
  assert(peak>100 && peak<32000,'Audio should contain unclipped sound');
}
console.log('Five original stereo tracks passed.');
