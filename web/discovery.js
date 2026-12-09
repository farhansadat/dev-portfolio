'use strict';
(() => {
  const clean = (value,max) => typeof value==='string' ? value.replace(/&(?:amp|quot|apos|lt|gt|#39);/g,entity=>({'&amp;':'&','&quot;':'"','&apos;':"'",'&#39;':"'",'&lt;':'<','&gt;':'>'})[entity]).trim().slice(0,max) : '';
  function https(value) {
    try {const url=new URL(value);return url.protocol==='https:' && !url.username && !url.password ? url : null;}
    catch {return null;}
  }
  function trustedHost(url,root) {return url.hostname===root || url.hostname.endsWith('.'+root);}
  function normalize(hit,index=0) {
    if(!hit || hit.category!=='music' || hit.mature || !/^[0-9a-f-]{36}$/i.test(hit.id||''))return null;
    const stream=https(hit.url), landing=https(hit.foreign_landing_url), license=https(hit.license_url);
    const names={cc0:'CC0',pdm:'Public Domain Mark',by:'CC BY','by-sa':'CC BY-SA'};
    const label=names[hit.license], version=clean(hit.license_version,10);
    if(!label||!stream||!landing||!license||license.hostname!=='creativecommons.org')return null;
    if(!(trustedHost(stream,'jamendo.com')||stream.hostname==='upload.wikimedia.org'||trustedHost(stream,'archive.org')))return null;
    const expectedLicense = hit.license==='cc0' ? '/publicdomain/zero/' : hit.license==='pdm' ? '/publicdomain/mark/' : '/licenses/'+hit.license+'/';
    if(!license.pathname.startsWith(expectedLicense))return null;
    const title=clean(hit.title,160);
    if(!title)return null;
    const creator=clean(hit.creator,120);
    if(!creator && (hit.license==='by'||hit.license==='by-sa'))return null;
    return {
      id:'open-'+hit.id, title, style:creator || 'Artist not listed', stream:stream.href, landing:landing.href,
      license:license.href,licenseName:label+(version?' '+version:''),
      voice:index%5,duration:Number.isFinite(hit.duration) && hit.duration>0 ? hit.duration/1000 : 0
    };
  }
  globalThis.PORTFOLIO_DISCOVERY = {normalize};
  if(typeof document==='undefined')return;
  const $=id=>document.getElementById(id);
  const input=$('music-query'), form=$('music-search'), status=$('music-status'), results=$('music-results');
  const player=globalThis.PORTFOLIO_PLAYER;
  const cache=new Map();
  let active;
  const viewDeck=$('view-deck');
  viewDeck.addEventListener('click',()=>{$('turntable').focus({preventScroll:true});$('turntable').scrollIntoView();});
  const duration=time=>Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  function node(tag,text,className){
    const el=document.createElement(tag);if(text)el.textContent=text;if(className)el.className=className;return el;
  }
  function draw(tracks,query){
    results.replaceChildren();
    status.textContent=tracks.length ? tracks.length+' '+(tracks.length===1?'record':'records')+' for “'+query+'”.' : 'No playable matches for “'+query+'”. Try a broader search.';
    for(const track of tracks){
      const li=node('li','','music-hit'), swatch=node('span','◉','hit-swatch'), meta=node('div','','hit-meta');
      swatch.dataset.sleeve=track.voice;swatch.setAttribute('aria-hidden','true');
      meta.append(node('strong',track.title),node('p',track.style+(track.duration?' · '+duration(track.duration):''),'muted'));
      const links=node('div','','hit-links');
      for(const [text,href] of [['Recording',track.landing],[track.licenseName,track.license]]){
        const a=node('a',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';links.append(a);
      }
      meta.append(links);
      const buttons=node('div','','hit-actions'), play=node('button','Play','primary'), queue=node('button','Queue','secondary');
      play.type=queue.type='button';
      play.setAttribute('aria-label','Play '+track.title);
      queue.setAttribute('aria-label','Queue '+track.title);
      play.addEventListener('click',()=>{
        player.play(track);
        status.textContent='Selected “'+track.title+'”.';
        viewDeck.hidden=false;
      });
      queue.addEventListener('click',()=>{
        const added=player.enqueue(track);
        status.textContent=added ? 'Added “'+track.title+'” to the queue.' : '“'+track.title+'” is already queued.';
        $('queue-panel').open=true;
      });
      buttons.append(play,queue);li.append(swatch,meta,buttons);results.append(li);
    }
  }
  async function search() {
    const query=input.value.trim();
    if(query.length<2){status.textContent='Enter at least two characters to search.';return;}
    active?.abort();
    const key=query.toLowerCase(), saved=cache.get(key);
    if(saved){active=null;results.removeAttribute('aria-busy');draw(saved,query);return;}
    const call=new AbortController();active=call;
    let timedOut=false;
    const timer=setTimeout(()=>{timedOut=true;call.abort();},11000);
    results.replaceChildren();results.setAttribute('aria-busy','true');
    status.textContent='Searching the open music catalog…';
    try {
      const url=new URL('https://api.openverse.org/v1/audio/');
      url.search=new URLSearchParams({q:query,category:'music',license:'cc0,pdm,by,by-sa',page_size:'14',mature:'false'}).toString();
      const response=await fetch(url,{signal:call.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if(active!==call)return;
      if(response.status===429){status.textContent='The catalog is busy. Wait a minute and try again, or play a built-in track.';return;}
      if(!response.ok)throw new Error('Catalog unavailable');
      const body=await response.json();
      if(active!==call)return;
      if(!Array.isArray(body.results))throw new Error('Invalid catalog response');
      const ids=new Set();
      const matches=body.results.map(normalize).filter(track=>{if(!track||ids.has(track.id))return false;ids.add(track.id);return true;}).slice(0,8);
      if(cache.size>=20)cache.delete(cache.keys().next().value);
      cache.set(key,matches);
      draw(matches,query);
    }catch(error){
      if(active!==call)return;
      if(timedOut || error?.name!=='AbortError')status.textContent='Music search is unavailable right now. Try again or choose a built-in track.';
    }finally{
      clearTimeout(timer);
      if(active===call){results.removeAttribute('aria-busy');active=null;}
    }
  }
  form.addEventListener('submit',event=>{event.preventDefault();search();});
  for(const station of document.querySelectorAll('[data-station]'))station.addEventListener('click',()=>{input.value=station.dataset.station;search();});
})();
