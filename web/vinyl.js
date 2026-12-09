'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const audio = $('record-audio'), panel = $('sound'), deck = $('turntable'), mini = $('mini-player');
  const select = $('track-select'), play = $('record-play'), seek = $('seek'), input = $('local-tracks'), status = $('record-status');
  const {songs, render} = globalThis.PORTFOLIO_RECORDS;
  const tracks = [...songs], heard = new Set(), addedFiles = new Set();
  let selected = tracks[0], loaded, currentUrl, onScreen = true, playRequest = 0;
  let count = 0;
  const stamp = time => !Number.isFinite(time) ? '0:00' : Math.floor(time/60) + ':' + String(Math.floor(time%60)).padStart(2,'0');
  function addOption(track) {
    const option = document.createElement('option');
    option.value = track.id;
    option.textContent = track.title + ' · ' + track.style;
    select.append(option);
  }
  function updateTrack() {
    select.value = selected.id;
    $('track-title').textContent = selected.title;
    $('track-style').textContent = selected.style;
    deck.dataset.sleeve = selected.voice;
    $('track-prev').disabled = tracks.length < 2;
    $('track-next').disabled = tracks.length < 2;
  }
  function reflectProgress() {
    const duration = loaded === selected && Number.isFinite(audio.duration) ? audio.duration : 0;
    seek.disabled = !duration;
    seek.max = String(duration);
    seek.value = String(duration ? Math.min(duration,audio.currentTime) : 0);
    $('elapsed').textContent = stamp(duration ? audio.currentTime : 0);
    $('duration').textContent = stamp(duration);
    seek.setAttribute('aria-valuetext', stamp(duration ? audio.currentTime : 0) + ' of ' + stamp(duration));
  }
  let sounding = false;
  function reflectPlay() {
    deck.classList.toggle('record-playing', sounding);
    play.textContent = sounding ? 'Pause' : 'Play';
    mini.hidden = !sounding || onScreen;
  }
  function markPlayed(track) {
    if (heard.has(track.id)) return;
    heard.add(track.id);
    const li = document.createElement('li'), sleeve = document.createElement('button');
    const icon = document.createElement('span'), name = document.createElement('span');
    sleeve.type = 'button';
    sleeve.dataset.sleeve = track.voice;
    sleeve.setAttribute('aria-label','Play ' + track.title + ' from the crate');
    icon.textContent = '◉';
    icon.setAttribute('aria-hidden','true');
    name.textContent = track.title;
    sleeve.append(icon,name);li.append(sleeve);
    sleeve.addEventListener('click',()=>choose(track,true));
    $('album-stack').prepend(li);
    $('crate-empty').hidden = true;
    $('crate-count').textContent = heard.size + ' played';
  }
  function choose(track, start) {
    if (!track) return;
    if (selected !== track) {
      playRequest++;
      audio.pause();
      sounding = false;
      reflectPlay();
      selected = track;
      updateTrack();
      reflectProgress();
    }
    if (start) requestPlayback();
  }
  async function requestPlayback() {
    const token = ++playRequest;
    status.textContent = '';
    try {
      if (loaded !== selected) {
        const source = selected.file || render(selected);
        const url = URL.createObjectURL(source);
        if (currentUrl) URL.revokeObjectURL(currentUrl);
        currentUrl = url;
        audio.src = url;
        loaded = selected;
      }
      await audio.play();
    } catch (error) {
      if (token !== playRequest || error?.name === 'AbortError') return;
      status.textContent = 'This audio could not play. Try a different file or track.';
      sounding = false;
      reflectPlay();
    }
  }
  function step(direction) {
    const index = tracks.indexOf(selected);
    choose(tracks[(index + direction + tracks.length) % tracks.length],true);
  }
  tracks.forEach(addOption);
  audio.volume = Number($('record-volume').value);
  function pausePlayback() {
    playRequest++;
    audio.pause();
    status.textContent = 'Paused ' + selected.title + '.';
  }
  play.addEventListener('click',() => {
    if (loaded === selected && !audio.paused) pausePlayback();
    else requestPlayback();
  });
  mini.addEventListener('click',pausePlayback);
  select.addEventListener('change',()=>choose(tracks.find(track=>track.id===select.value),true));
  $('track-prev').addEventListener('click',()=>step(-1));
  $('track-next').addEventListener('click',()=>step(1));
  $('record-volume').addEventListener('input',event=>{audio.volume=Number(event.target.value);});
  seek.addEventListener('input',()=>{ if (loaded===selected && Number.isFinite(audio.duration)) audio.currentTime=Math.min(Number(seek.value),audio.duration);});
  audio.addEventListener('playing',()=>{
    if (loaded !== selected) return;
    sounding = true;
    status.textContent = 'Now playing ' + loaded.title + '.';
    markPlayed(loaded);
    reflectPlay();
  });
  for (const event of ['pause','ended','waiting','error']) audio.addEventListener(event,()=>{
    sounding = false;reflectPlay();
    if (event === 'ended' && loaded === selected) status.textContent = loaded.title + ' finished. Choose another record.';
  });
  for (const event of ['loadedmetadata','timeupdate','durationchange','emptied']) audio.addEventListener(event,reflectProgress);
  input.addEventListener('change',()=>{
    const files=[...input.files];
    const valid=files.filter(file=>file.type.startsWith('audio/') || /\.(wav|mp3|ogg|opus|m4a|flac|aac|aif|aiff|webm)$/i.test(file.name));
    let first, added=0;
    for(const file of valid){
      if(count>=24)break;
      const key=[file.name,file.size,file.lastModified].join('|');
      if(addedFiles.has(key))continue;
      addedFiles.add(key);
      const track={id:'local-'+(++count),title:(file.name.replace(/\.[^.]+$/,'') || 'Local track').slice(0,120),style:'From your device',voice:(count-1)%5,file};
      tracks.push(track);addOption(track);added++;first ||= track;
    }
    if(first && audio.paused)choose(first,false);
    status.textContent=added ? added+' local '+(added===1?'track':'tracks')+' added.' : valid.length ? 'No new tracks added. The crate supports up to 24 local tracks.' : 'Choose a supported audio file.';
    input.value='';
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;reflectPlay();},{threshold:.1}).observe(deck);
  }
  panel.hidden = false;
  updateTrack();reflectProgress();reflectPlay();
})();
