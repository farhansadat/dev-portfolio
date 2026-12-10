import { readFile, access } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';
const root = new URL('../dist/', import.meta.url);
const html = await readFile(new URL('index.html', root), 'utf8');
for (const file of ['app.js', 'projects.js', 'style.css', 'signature.js', 'tracks.js', 'vinyl.js', 'discovery.js', 'explore.js', 'playroom.js', 'pixels.js', 'cv.js', 'ambient.js', 'contact-form.js', 'assets/icon.svg']) {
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
const discovery = {URL};
vm.runInNewContext(await readFile(new URL('discovery.js',root),'utf8'),discovery);
const normalize = discovery.PORTFOLIO_DISCOVERY.normalize;
const track = {id:'855cb4ec-3ea3-4928-923f-6d4104800784',category:'music',title:'Jazz Cantina',creator:'Mazelo Nostra',url:'https://prod-1.storage.jamendo.com/?trackid=1227396&format=mp32',foreign_landing_url:'https://www.jamendo.com/track/1227396',license:'by-sa',license_version:'3.0',license_url:'https://creativecommons.org/licenses/by-sa/3.0/',duration:255000};
assert.equal(normalize(track)?.licenseName,'CC BY-SA 3.0');
assert.equal(normalize(track)?.duration,255);
for(const patch of [{category:'podcast'},{mature:true},{url:'http://jamendo.com/file'},{url:'https://jamendo.com.evil.invalid/file'},{license:'by-nc'},{creator:''},{license_url:'https://creativecommons.org/licenses/by/3.0/'}]) assert.equal(normalize({...track,...patch}),null);
console.log('Open catalog source and license rules passed.');

assert.match(html, /class="dust-cover"/);
assert.match(await readFile(new URL('style.css',root),'utf8'), /\.record-open \.dust-cover/);
const games = {};
vm.runInNewContext(await readFile(new URL('playroom.js',root),'utf8'),games);
const {flipMask,boardFrom}=games.PORTFOLIO_CIRCUIT;
assert.equal(flipMask(0),(1<<0)|(1<<1)|(1<<4));
assert.equal(flipMask(15),(1<<15)|(1<<14)|(1<<11));
assert.equal(flipMask(5),(1<<5)|(1<<1)|(1<<9)|(1<<4)|(1<<6));
for(const mask of [1,512,0b0001010011100110,65535]){
  let lights=boardFrom(mask);
  assert(lights>0);
  for(let i=0;i<16;i++)if(mask&(1<<i))lights^=flipMask(i);
  assert.equal(lights,0);
}
assert.match(html,/id="play"/);
console.log('Circuit rules, solvable boards, and Playroom assets passed.');
assert.match(html,/id="pixel-grid"/);
assert.match(html,/id="github-projects"/);
assert(ids.has('stormsight')&&ids.has('queueup')&&ids.has('original-portfolio'));

const cv = {};
const cvCode = await readFile(new URL('cv.js',root),'utf8');
vm.runInNewContext(cvCode,cv);
const {en,de} = vm.runInNewContext('CV',cv);
assert.deepEqual(Object.keys(en),Object.keys(de));
for(const key of ['roles','studies']) {
  assert.equal(en[key].length,de[key].length);
  for (const [i,row] of en[key].entries()) assert.equal(row.length,de[key][i].length);
}
assert.equal(en.title,'CV');
assert.equal(de.title,'Lebenslauf');
assert.match(html,/id="cv"/);
assert.match(html,/href="#cv"/);
assert.match(html,/id="ambient-motion"/);
assert.doesNotMatch(cvCode,/@|\+49|\.pdf\b/);
console.log('CV language parity and ambient motion assets passed.');

assert.match(html,/class="ambient ambient-stage"/);
assert.match(html,/class="brand-mark"/);
assert.equal((html.match(/data-ambient-motion/g)||[]).length,2);
assert.equal((html.match(/class="launch-card"/g)||[]).length,3);
assert.match(await readFile(new URL('assets/icon.svg',root),'utf8'), /id="ink"/);
console.log('Brand assets, hero particles, and quick launch passed.');

const appScript = await readFile(new URL('app.js', root), 'utf8');
assert.match(appScript, /setAttribute\('sandbox', '[^']*\ballow-forms\b[^']*'\)/, 'Embedded Luna must allow form submission');

assert.match(html, /id="contact"/);
assert.equal((html.match(/href="#contact"/g)||[]).length,4);
assert.match(html, /href="https:\/\/de\.linkedin\.com\/in\/alimullahsadat"/);
assert.doesNotMatch(html, /mailto:/i);
console.log('Contact entry points and professional profile link passed.');

const relayScript = await readFile(new URL('contact-form.js', root), 'utf8');
const relay = {};
vm.runInNewContext(relayScript, relay);
assert.equal(relay.contactRelayUrl('0123456789abcdef0123456789abcdef'), 'https://formsubmit.co/0123456789abcdef0123456789abcdef');
for (const value of ['', 'example@example.com', '../track', 'https://example.com/form']) assert.equal(relay.contactRelayUrl(value), null);
assert.match(html, /id="contact-form" method="post"/);
assert.match(html, /<button class="primary" type="submit" disabled><span/);
assert.match(html, /name="portfolio-contact-relay" content="[a-zA-Z0-9_-]*"/);
console.log('Contact relay validation, fields and fail-closed behavior passed.');

assert.equal((html.match(/type="radio" name="topic"/g)||[]).length,4);
assert.match(html,/id="contact-count"/);
assert.match(html,/id="contact-message-hint"/);
assert.match(html,/class="contact-signal" aria-hidden="true"/);
console.log('Interactive contact topics and message guidance passed.');

const handlers = {};
const timers = new Map();
let timerId = 0;
const mockedMessage = {value:'short',maxLength:3000,setCustomValidity(){},reportValidity(){},addEventListener(){}};
const mockedTopic = {value:'Project question'};
const mockNode = () => ({textContent:'',hidden:true,disabled:true});
const formFields = Object.fromEntries(['contact-form-status','contact-count','contact-message-hint','contact-channel','contact-send-label','contact-send-progress'].map(id=>[id,mockNode()]));
const mockSubmit = mockNode(), mockIndicator = mockNode();
formFields['contact-form'] = {
  elements:{namedItem:n=>n==='message'?mockedMessage:mockedTopic},
  querySelector:s=>s==='.send-indicator'?mockIndicator:mockSubmit,
  addEventListener(name,fn){handlers[name]=fn;}
};
vm.runInNewContext(relayScript,{
  document:{getElementById:id=>formFields[id],querySelector:s=>s.startsWith('meta')
    ? {content:'0123456789abcdef0123456789abcdef'}
    : {classList:{add(){},remove(){}}}},
  window:{addEventListener(name,fn){handlers[name]=fn;}},
  setTimeout(fn){timers.set(++timerId, fn);return timerId;},
  clearTimeout(id){timers.delete(id);}
});
let blocked=false;
const fakeEvent={preventDefault(){blocked=true;}};
handlers.submit(fakeEvent);
assert.equal(blocked,true);
assert.equal(mockSubmit.disabled,false);
mockedMessage.value='My mock submission has enough characters.';
blocked=false;
handlers.submit(fakeEvent);
assert.equal(blocked,false);
assert.equal(mockSubmit.disabled,true);
assert.equal(mockIndicator.hidden,false);
assert.equal(formFields['contact-send-label'].textContent,'Sending…');
handlers.submit(fakeEvent);
assert.equal(blocked,true,'A second send is blocked during navigation');
for(const callback of timers.values()) callback();
assert.match(formFields['contact-send-progress'].textContent,/Still waiting/);
handlers.pageshow();
assert.equal(mockSubmit.disabled,false);
assert.equal(formFields['contact-send-progress'].hidden,true);
console.log('Contact send feedback, duplicate protection, and Back navigation passed.');

assert.match(html, /class="cv-portrait" src="\.\/assets\/farhan-portrait\.jpg"/);
assert.match(html, /loading="lazy" decoding="async" alt="Portrait of Farhan Sadat"/);
const portrait = await readFile(new URL('assets/farhan-portrait.jpg',root));
assert.equal(portrait.readUInt16BE(0),0xffd8);
assert(portrait.length < 310000);
console.log('CV portrait asset and alternative text passed.');

assert.doesNotMatch(html,/href="#about"|id="about"/);
assert.doesNotMatch(await readFile(new URL('explore.js',root),'utf8'), /#about/);
assert.doesNotMatch(await readFile(new URL('playroom.js',root),'utf8'), /#about/);
assert.match(appScript,/path === 'about'\s*\)\s*\{\s*path = 'home'/);
console.log('Removed About navigation and preserved old About links.');

assert.equal(context.PORTFOLIO.projects.filter(p=>p.featureRank===1).length,1);
assert(context.PORTFOLIO.projects.filter(p=>p.featureRank).every(p=>Number.isInteger(p.featureRank)));
for (const slug of ['luna','stormsight','queueup']) {
  const shot=context.PORTFOLIO.projects.find(p=>p.id===slug);
  assert.match(shot.image,/dashboard[.]jpg$/);
  assert(shot.imageCaption);
}
assert.match(html,/data-availability="live"/);
assert.match(html,/data-availability="source"/);
assert.match(html,/property="og:image" content="https:\/\/farhansadat.github.io\/dev-portfolio\/assets\/portfolio-share[.]jpg"/);
await access(new URL('assets/portfolio-share.jpg',root));
await access(new URL('assets/luna-demo-login.jpg',root));
assert.match(appScript,/Start the walkthrough/);
assert.match(appScript,/A key technical choice/);
console.log('Featured gallery, genuine captures, Luna guide, and social preview assets passed.');
