'use strict';
// An original, dependency-free instrumental catalog. Nothing is streamed.
(() => {
  const songs = [
    {id:'soft-focus', title:'Soft Focus', style:'Lo-fi keys', bpm:86, root:48, voice:0, chords:[[0,4,7,11],[-3,0,4,7],[-7,-3,0,4],[-5,-2,2,5]], melody:[2,1,-1,3,2,-1,1,-1]},
    {id:'afterimage', title:'Afterimage', style:'Night-drive synth', bpm:111, root:45, voice:1, chords:[[0,3,7,10],[-4,0,3,7],[3,7,10,14],[-2,2,5,9]], melody:[0,-1,2,0,3,2,-1,1]},
    {id:'copper-lines', title:'Copper Lines', style:'Downtempo funk', bpm:102, root:50, voice:2, chords:[[0,3,7,10],[-2,2,5,9],[-5,-2,2,5],[-7,-3,0,3]], melody:[-1,2,1,-1,3,-1,2,0]},
    {id:'low-orbit', title:'Low Orbit', style:'Ambient arpeggios', bpm:72, root:48, voice:3, chords:[[0,4,7,14],[5,9,12,16],[2,5,9,12],[7,11,14,17]], melody:[0,2,1,3,-1,2,1,-1]},
    {id:'daybreak', title:'Daybreak', style:'Warm electronic', bpm:123, root:47, voice:4, chords:[[0,4,7,11],[-5,-1,2,6],[-3,0,4,7],[2,5,9,12]], melody:[2,-1,3,2,0,1,-1,3]}
  ];
  const rate = 22050, tau = Math.PI * 2;
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  function render(song) {
    const beat = 60 / song.bpm, bars = 16, samples = Math.ceil((bars * 4 * beat + .8) * rate);
    const l = new Float32Array(samples), r = new Float32Array(samples);
    let seed = 997 + song.voice * 211;
    const random = () => {seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296;};
    function note(when, length, pitch, amp, type, pan = 0) {
      const start = Math.round(when * rate), end = Math.min(samples - start, Math.round(length * rate));
      const f = hz(pitch), g1 = amp * Math.sqrt((1 - pan) / 2), g2 = amp * Math.sqrt((1 + pan) / 2);
      const attack = type === 'pad' ? .19 : type === 'lead' && song.voice === 3 ? .045 : .006;
      let prior = 0;
      for (let i=0; i<end; i++) {
        const t = i / rate, phase = tau*f*t;
        let s;
        switch (type) {
          case 'pad': s = .7*Math.sin(phase) + .21*Math.sin(phase*1.003 + .65) + .09*Math.sin(2*phase); break;
          case 'bass': s = .8*Math.sin(phase) + .17*Math.sin(2*phase) + .07*Math.sin(3*phase); break;
          case 'kick': s = Math.sin(tau*(49*t + 1.65*(1-Math.exp(-45*t)))) * Math.exp(-19*t); break;
          case 'hat': {const white=random()-.5; s = (white-prior)*Math.exp(-61*t); prior=white; break;}
          case 'snare': s = ((random()-.5)*1.3 + .24*Math.sin(tau*182*t))*Math.exp(-22*t); break;
          default:
            if (song.voice === 1 || song.voice === 4) s=.74*Math.sin(phase+.25*Math.sin(phase*2))+.16*Math.sin(phase*3);
            else if (song.voice === 2) s=.66*Math.sin(phase)+.28*Math.sin(2*phase)+.06*Math.sin(4*phase);
            else s=.82*Math.sin(phase+.37*Math.exp(-10*t)*Math.sin(2*phase))+.12*Math.sin(phase*1.998);
            s*=Math.exp(-2.2*t);
        }
        const env = Math.min(1, t/attack, (end-i)/Math.min(rate*.17,end*.24));
        l[start+i]+=g1*s*env;
        r[start+i]+=g2*s*env;
      }
    }
    for (let bar=0;bar<bars;bar++) {
      const t=bar*4*beat, chord=song.chords[bar%song.chords.length], ambient=song.voice===3;
      chord.forEach((value,i)=>note(t+i*.018,beat*4.12,song.root+value,.077,'pad',(i-1.5)*.24));
      (ambient ? [0,2.5] : song.voice===2 ? [0,.75,1.5,2.5,3.3] : [0,1.5,2,3]).forEach((offset,i)=>
        note(t+offset*beat,beat*(i===0? .79:.42),song.root-12+chord[i%3===2?2:0],.25,'bass'));
      song.melody.forEach((step,i)=>{
        if(step<0 || (bar===15 && i>4))return;
        const time=t+(i*.5+(song.voice===0 && i%2 ? .075:0))*beat;
        const pitch=song.root+12+chord[(step+(bar%8===7?1:0))%4];
        note(time,beat*(ambient ? 1.32 : .68),pitch,.16,'lead',-.18);
        note(time+beat*.55,beat*.69,pitch,.034,'lead',.46);
      });
      if (!ambient || bar%2===0) {
        const kicks = song.voice===1 || song.voice===4 ? [0,1,2,3] : ambient ? [0] : [0,1.75,2.5];
        kicks.forEach(step=>note(t+step*beat,.20,40,ambient?.11:.26,'kick'));
        if(!ambient) {
          [1,3].forEach(step=>note(t+step*beat,.15,40,.12,'snare',-.08));
          [0,.5,1.5,2.5,3.5].forEach((step,i)=>note(t+step*beat,.07,40,i%2?.05:.07,'hat',.32));
        }
      }
    }
    const header = new ArrayBuffer(44), data = new ArrayBuffer(samples*4);
    const wav = new DataView(header), pcm = new DataView(data);
    const tag = (offset, value) => [...value].forEach((c,i)=>wav.setUint8(offset+i,c.charCodeAt(0)));
    tag(0,'RIFF');wav.setUint32(4,36+data.byteLength,true);tag(8,'WAVE');tag(12,'fmt ');
    wav.setUint32(16,16,true);wav.setUint16(20,1,true);wav.setUint16(22,2,true);
    wav.setUint32(24,rate,true);wav.setUint32(28,rate*4,true);wav.setUint16(32,4,true);
    wav.setUint16(34,16,true);tag(36,'data');wav.setUint32(40,data.byteLength,true);
    for(let i=0;i<samples;i++){
      const fade=Math.min(1,i/(rate*.2),(samples-i)/(rate*.9));
      const delay=i-Math.round(beat*.27*rate);
      pcm.setInt16(i*4,32760*fade*Math.tanh(l[i]+(delay>=0?.07*r[delay]:0)),true);
      pcm.setInt16(i*4+2,32760*fade*Math.tanh(r[i]+(delay>=0?.07*l[delay]:0)),true);
    }
    return new Blob([header,data],{type:'audio/wav'});
  }
  globalThis.PORTFOLIO_RECORDS = {songs, render};
})();
