'use strict';
(() => {
  const size=10;
  const colors=[['Mint','#a9edcc'],['Lavender','#c6b3f3'],['Sky','#86c5fa'],['Amber','#ffc680'],['Rose','#f59bb7'],['Ink','#213338'],['Eraser','']];
  const $=id=>document.getElementById(id);
  const grid=$('pixel-grid'), palette=$('pixel-palette'), undo=$('pixel-undo'), clear=$('pixel-clear'), save=$('pixel-save'), status=$('pixel-status');
  const picture=Array(size*size).fill(-1), history=[];
  let brush=0, focus=0, pointer=null, stroke=null;
  const swatches=colors.map(([name,color],index)=>{
    const button=document.createElement('button');button.type='button';button.className='pixel-swatch';
    button.setAttribute('aria-label',name);button.title=name;
    if(color)button.style.setProperty('--swatch',color);
    else button.textContent='×';
    button.addEventListener('click',()=>{brush=index;selectBrush();status.textContent=name+' selected.';});
    palette.append(button);return button;
  });
  const tiles=picture.map((_,i)=>{
    const b=document.createElement('button');
    b.type='button';b.className='pixel-tile';b.dataset.pixel=i;
    b.tabIndex=i===0?0:-1;
    b.addEventListener('focus',()=>setFocus(i));
    b.addEventListener('click',event=>{if(event.detail===0)record(new Map([[i,picture[i]]]),[i]);});
    b.addEventListener('keydown',event=>{
      const row=Math.floor(i/size), col=i%size;
      const options={ArrowLeft:col?i-1:i,ArrowRight:col<size-1?i+1:i,ArrowUp:row?i-size:i,ArrowDown:row<size-1?i+size:i};
      if(!Object.hasOwn(options,event.key))return;
      event.preventDefault();tiles[options[event.key]].focus();
    });
    grid.append(b);return b;
  });
  function setFocus(i){tiles[focus].tabIndex=-1;focus=i;tiles[i].tabIndex=0;}
  function selectBrush(){swatches.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===brush)));}
  function update(i){
    const value=picture[i], b=tiles[i];
    if(value<0)b.style.removeProperty('--pixel');
    else b.style.setProperty('--pixel',colors[value][1]);
    b.setAttribute('aria-label','Row '+(Math.floor(i/size)+1)+', column '+(i%size+1)+': '+(value<0?'empty':colors[value][0]));
  }
  function controls(){
    undo.disabled=!history.length;
    clear.disabled=save.disabled=picture.every(value=>value<0);
  }
  function paint(i){
    const value=colors[brush][1]?brush:-1;
    if(picture[i]===value)return false;
    picture[i]=value;update(i);return true;
  }
  function remember(changes){
    for(const [i,previous] of changes)if(picture[i]===previous)changes.delete(i);
    if(!changes.size)return;
    history.push(changes);if(history.length>50)history.shift();controls();
  }
  function record(before,indices){for(const i of indices)paint(i);remember(before);}
  function paintPoint(event){
    const tile=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-pixel]');
    if(!tile||!grid.contains(tile))return;
    const i=Number(tile.dataset.pixel);
    if(!stroke.has(i))stroke.set(i,picture[i]);
    paint(i);
  }
  grid.addEventListener('pointerdown',event=>{
    if(pointer!==null||event.button!==0||!event.target.closest('[data-pixel]'))return;
    pointer=event.pointerId;stroke=new Map();grid.setPointerCapture(pointer);
    paintPoint(event);
  });
  grid.addEventListener('pointermove',event=>{if(event.pointerId===pointer)paintPoint(event);});
  function end(event){
    if(event.pointerId!==pointer)return;
    remember(stroke);pointer=null;stroke=null;
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])grid.addEventListener(name,end);
  undo.addEventListener('click',()=>{
    for(const [i,old] of history.pop()||[]){picture[i]=old;update(i);}
    controls();status.textContent='Last change undone.';
  });
  clear.addEventListener('click',()=>{
    const changes=new Map();
    for(let i=0;i<picture.length;i++)if(picture[i]>=0){changes.set(i,picture[i]);picture[i]=-1;update(i);}
    remember(changes);status.textContent='Canvas cleared. You can undo that.';
  });
  save.addEventListener('click',()=>{
    const canvas=document.createElement('canvas'), scale=48;
    canvas.width=canvas.height=size*scale;
    const ctx=canvas.getContext('2d');
    if(!ctx){status.textContent='PNG export is unavailable in this browser.';return;}
    picture.forEach((value,i)=>{
      if(value<0)return;
      ctx.fillStyle=colors[value][1];ctx.fillRect((i%size)*scale,Math.floor(i/size)*scale,scale,scale);
    });
    canvas.toBlob(blob=>{
      if(!blob){status.textContent='Could not export the drawing.';return;}
      const url=URL.createObjectURL(blob), a=document.createElement('a');
      a.href=url;a.download='fs-pixel-art.png';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),2000);
      status.textContent='PNG ready. Check your downloads.';
    });
  });
  tiles.forEach((_,i)=>update(i));selectBrush();controls();
})();
