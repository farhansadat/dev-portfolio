'use strict';
(() => {
  const size=4;
  function flipMask(i) {
    const row=Math.floor(i/size), col=i%size;
    return (1<<i) | (row>0?1<<(i-size):0) | (row<size-1?1<<(i+size):0) | (col>0?1<<(i-1):0) | (col<size-1?1<<(i+1):0);
  }
  function boardFrom(mask) {
    let board=0;
    for(let i=0;i<16;i++)if(mask&(1<<i))board^=flipMask(i);
    return board;
  }
  globalThis.PORTFOLIO_CIRCUIT={flipMask,boardFrom};
  if(typeof document==='undefined')return;
  const $=id=>document.getElementById(id);
  const dots=$('particle-field'), ctx=dots.getContext('2d'), motion=$('field-pause');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const modes=[...document.querySelectorAll('[data-field]')];
  let pattern='orbit', running=!media.matches, shown=false, frame=0, step=0, last=0;
  let attract=null, x=.5, y=.5;
  if(ctx){
    const palette=['#a9edcc','#69d9bb','#a4cafa','#d9c6fa','#fbce9c'];
    function paint() {
      const w=dots.clientWidth,h=dots.clientHeight;
      if(!w||!h)return;
      const scale=Math.min(2,window.devicePixelRatio||1);
      const width=Math.round(w*scale),height=Math.round(h*scale);
      if(dots.width!==width||dots.height!==height){dots.width=width;dots.height=height;}
      ctx.setTransform(scale,0,0,scale,0,0);
      ctx.clearRect(0,0,w,h);
      const t=step*.001,left=w*.5,top=h*.5,r=Math.min(w,h)*.43;
      const nodes=[];
      for(let i=0;i<90;i++){
        const fraction=i/89;
        let a=i*2.399963+t*(i%2?.55:-.32), radius=r*Math.sqrt(fraction), px,py;
        if(pattern==='wave'){
          px=w*(.08+.84*fraction);
          py=top+Math.sin(fraction*15+t*1.6+(i%3)*.65)*h*.24;
        }else{
          if(pattern==='orbit'){radius=r*(.29+(i%5)*.177);a+=Math.floor(i/5)*.12;}
          else {a+=radius*.024;radius*=.68+.32*Math.sin(i*1.95)**2;}
          px=left+Math.cos(a)*radius*(pattern==='orbit'?1.42:1.75);
          py=top+Math.sin(a)*radius*.84;
        }
        if(attract){
          const dx=attract.x*w-px,dy=attract.y*h-py;
          const weight=.78/(1+(dx*dx+dy*dy)/(r*r*.85));
          px+=dx*weight;py+=dy*weight;
        }
        nodes.push([px,py,i]);
      }
      ctx.lineWidth=.85;
      for(let i=0;i<nodes.length-1;i++){
        const [px,py]=nodes[i], [nx,ny]=nodes[i+(pattern==='wave'?1:Math.min(5,nodes.length-1-i))];
        if(Math.hypot(px-nx,py-ny)>r*.8)continue;
        ctx.strokeStyle='#9bbdef2c';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(nx,ny);ctx.stroke();
      }
      for(const [px,py,i] of nodes){
        ctx.fillStyle=palette[i%5];ctx.globalAlpha=i%9===0?.95:.53;
        ctx.beginPath();ctx.arc(px,py,i%9===0?2.45:1.3,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
      if(attract){
        ctx.strokeStyle='#dbf6ed99';ctx.beginPath();ctx.arc(attract.x*w,attract.y*h,9,0,Math.PI*2);ctx.stroke();
      }
    }
    function loop(time){
      frame=0;
      if(!running||!shown||document.hidden)return;
      step+=last?Math.min(35,time-last):0;
      last=time;paint();frame=requestAnimationFrame(loop);
    }
    function refresh(){
      cancelAnimationFrame(frame);frame=0;last=0;
      motion.textContent=running?'Pause motion':'Play motion';
      paint();
      if(running&&shown&&!document.hidden)frame=requestAnimationFrame(loop);
    }
    for(const mode of modes)mode.addEventListener('click',()=>{
      pattern=mode.dataset.field;
      for(const m of modes)m.setAttribute('aria-pressed',String(m===mode));
      paint();
    });
    function point(event){
      const rect=dots.getBoundingClientRect();
      x=Math.max(.02,Math.min(.98,(event.clientX-rect.left)/rect.width));
      y=Math.max(.02,Math.min(.98,(event.clientY-rect.top)/rect.height));
      attract={x,y};paint();
    }
    dots.addEventListener('pointermove',event=>{if(event.pointerType==='mouse')point(event);});
    dots.addEventListener('pointerdown',point);
    dots.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){attract=null;paint();}});
    dots.addEventListener('keydown',event=>{
      const offsets={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]};
      if(event.key==='Escape'){attract=null;paint();return;}
      if(!offsets[event.key])return;
      const [dx,dy]=offsets[event.key];event.preventDefault();
      x=Math.max(.02,Math.min(.98,x+dx));y=Math.max(.02,Math.min(.98,y+dy));attract={x,y};paint();
    });
    motion.addEventListener('click',()=>{running=!running;refresh();});
    const preference=event=>{running=!event.matches;refresh();};
    if(media.addEventListener)media.addEventListener('change',preference);
    else media.addListener(preference);
    if('ResizeObserver' in window)new ResizeObserver(paint).observe(dots);
    else addEventListener('resize',paint);
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;refresh();}).observe(dots);
    else {shown=true;addEventListener('hashchange',refresh);}
    document.addEventListener('visibilitychange',refresh);
    refresh();
  }else{
    dots.hidden=true;motion.hidden=true;
    for(const m of modes)m.hidden=true;
    $('field-help').textContent='The particle field is unavailable in this browser. You can still play Circuit Tiles and use the terminal.';
  }

  const boardEl=$('circuit-board'), readout=$('circuit-status'), hintButton=$('circuit-hint');
  const starter=(1<<5)|(1<<10)|(1<<15);
  let seed=starter, pending, board, moves, hint=-1;
  const tiles=Array.from({length:16},(_,i)=>{
    const b=document.createElement('button');b.type='button';b.className='circuit-tile';
    const lamp=document.createElement('span');lamp.setAttribute('aria-hidden','true');b.append(lamp);boardEl.append(b);
    b.addEventListener('click',()=>{
      if(!board)return;
      board^=flipMask(i);pending^=1<<i;moves++;hint=-1;renderBoard();
    });
    b.addEventListener('keydown',event=>{
      const row=Math.floor(i/4),col=i%4;
      const target={ArrowUp:row>0?i-4:i,ArrowDown:row<3?i+4:i,ArrowLeft:col>0?i-1:i,ArrowRight:col<3?i+1:i}[event.key];
      if(target===undefined)return;event.preventDefault();tiles[target].focus();
    });
    return b;
  });
  function renderBoard(){
    let lit=0;
    tiles.forEach((b,i)=>{
      const lamp=!!(board&(1<<i));
      if(lamp)lit++;
      b.setAttribute('aria-pressed',String(lamp));
      b.setAttribute('aria-label','Row '+(Math.floor(i/4)+1)+', column '+(i%4+1)+(hint===i?', hinted tile':''));
      b.setAttribute('aria-disabled',String(!board));
      b.classList.toggle('hinted',hint===i);
    });
    hintButton.disabled=!board;
    readout.textContent=board ? moves+' '+(moves===1?'move':'moves')+' · '+lit+' lit'+(hint>=0?' · Try row '+(Math.floor(hint/4)+1)+', column '+(hint%4+1)+'.':'') : 'Circuit solved in '+moves+' '+(moves===1?'move':'moves')+'!';
  }
  function load(){pending=seed;board=boardFrom(seed);moves=0;hint=-1;renderBoard();}
  $('circuit-reset').addEventListener('click',load);
  $('circuit-new').addEventListener('click',()=>{
    let next;
    do{
      next=0;for(let i=0;i<6;i++)next|=1<<Math.floor(Math.random()*16);
    }while(!boardFrom(next)||boardFrom(next)===boardFrom(seed));
    seed=next;load();
  });
  hintButton.addEventListener('click',()=>{hint=tiles.findIndex((_,i)=>pending&(1<<i));renderBoard();});
  load();

  const feed=$('console-feed'), input=$('console-input');
  const destinations={home:'#home',projects:'#projects',luna:'#project/luna',music:'#sound',about:'#about',cv:'#cv',play:'#play'};
  function write(message){
    const line=document.createElement('p');line.textContent=message;
    feed.append(line);if(feed.childElementCount>20)feed.firstElementChild.remove();
    feed.scrollTop=feed.scrollHeight;
  }
  function run(raw){
    const cmd=raw.trim().toLowerCase();if(!cmd)return;
    if(cmd==='clear'){feed.replaceChildren();return;}
    write('› '+cmd);
    if(cmd==='help')write('home · projects · luna · music · about · cv · play · theme · clear');
    else if(cmd==='theme'){
      $('theme').click();
      write('Theme set to '+document.documentElement.dataset.theme+'.');
    }else if(Object.hasOwn(destinations,cmd)){
      write('Opening '+cmd+'…');location.hash=destinations[cmd];
    }else write('Command not found. Type help for the list.');
  }
  $('console-form').addEventListener('submit',event=>{event.preventDefault();run(input.value);input.value='';});
  for(const button of document.querySelectorAll('[data-command]'))button.addEventListener('click',()=>run(button.dataset.command));
})();
