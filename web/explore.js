'use strict';
(() => {
  const tour = {
    demo:['Interactive demo','Make a sample transaction.','Open the original Luna interface, add a coffee expense, and see the dashboard update. No account needed.','Open Luna’s case study','#project/luna'],
    build:['Behind the build','Same dashboard, separate data.','The demo keeps Luna’s original React interface and swaps the backend for fictional accounts and browser-local edits.','Read the implementation notes','https://github.com/farhansadat/dev-portfolio/blob/d60ad0797ecd705b2461c9f9786952c7a53e38a4/demos/luna/README.md']
  };
  const nav = document.querySelectorAll('[data-tour]');
  const fields = ['tour-label','tour-name','tour-copy','tour-link'].map(id=>document.getElementById(id));
  for (const button of nav) button.addEventListener('click',()=>{
    const [label,title,copy,link,url]=tour[button.dataset.tour];
    [label,title,copy,link].forEach((value,i)=>fields[i].textContent=value);
    fields[3].href=url;
    for(const choice of nav)choice.setAttribute('aria-pressed',String(choice===button));
  });
  const dialog=document.querySelector('#site-jump'), open=document.querySelector('.jump-open');
  if(typeof dialog.showModal!=='function')return;
  const query=document.querySelector('#jump-query'), list=document.querySelector('#jump-links'), empty=document.querySelector('#jump-empty');
  const entries=[['Home','#home','Portfolio overview'],['Projects','#projects','Browse and filter'],['Listening room','#sound','Search music and play records'],['Playroom','#play','Orbit Lab, Circuit Tiles, and Pocket Terminal'],['About','#about','Meet Farhan'],['CV','#cv','Experience and education · English / Deutsch'],['Contact','#contact','Message Farhan on LinkedIn'],...globalThis.PORTFOLIO.projects.map(project=>[project.title,'#project/'+project.id,'Case study · '+project.category])];
  open.hidden=false;
  function show(){
    if(dialog.open)return;
    query.value='';
    draw();
    dialog.showModal();
    query.focus();
  }
  function draw(){
    const value=query.value.trim().toLowerCase();
    list.replaceChildren();
    for(const [label,href,description] of entries.filter(entry=>entry.join(' ').toLowerCase().includes(value))){
      const li=document.createElement('li'), a=document.createElement('a'), small=document.createElement('small');
      a.href=href;a.textContent=label;small.textContent=description;
      a.append(small);li.append(a);list.append(li);
      a.addEventListener('click',()=>dialog.close());
    }
    empty.hidden=!!list.firstElementChild;
  }
  open.addEventListener('click',show);
  query.addEventListener('input',draw);
  query.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key==='ArrowDown'){
      const first=list.querySelector('a');
      if(!first)return;
      event.preventDefault();
      if(event.key==='Enter')first.click();
      else first.focus();
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='/'||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing)return;
    if(event.target instanceof HTMLElement && (event.target.isContentEditable||event.target.matches('input,textarea,select')))return;
    if(dialog.open)return;
    event.preventDefault();show();
  });
})();
