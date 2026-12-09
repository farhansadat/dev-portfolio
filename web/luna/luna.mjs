import {GOAL,ACCOUNT_NAMES,CATEGORIES,seed,toCents,totals,addTransaction,contribute,visibleRows} from './model.mjs';
const $=id=>document.getElementById(id);
const currency=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'});
const money=n=>currency.format(n/100);
const key='luna-public-sample-v1';
let state=seed(), timer;
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved&&Array.isArray(saved.rows)&&Number.isSafeInteger(saved.goal)&&Number.isSafeInteger(saved.transferred)) {
    const checked=saved.rows.reduce((s,row)=>addTransaction(s,row),{rows:[],goal:saved.goal,transferred:saved.transferred});
    if(saved.goal>=42500&&saved.goal<=GOAL&&saved.transferred===saved.goal-42500) state=checked;
  }
}catch{}
function el(tag,content,cls){
  const node=document.createElement(tag);if(content)node.textContent=content;if(cls)node.className=cls;return node;
}
function notify(text){
  clearTimeout(timer);$('message').textContent=text;
  timer=setTimeout(()=>$('message').textContent='',7000);
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state));return true;}catch{return false;}
}
function drawTransactions(){
  const list=$('transactions');const rows=visibleRows(state.rows,$('search').value,$('type').value);
  $('results').textContent=rows.length===1?'1 transaction':rows.length+' transactions';
  list.replaceChildren();
  for(const row of rows){
    const item=el('li'), info=el('div');
    info.append(el('strong',row.description),el('small',row.category+' · '+ACCOUNT_NAMES[row.account]));
    item.append(info,el('span',(row.kind==='income'?'+':'−')+money(row.cents),row.kind==='income'?'positive':'negative'));list.append(item);
  }
  if(!rows.length)list.append(el('li','No transactions match these filters.','muted'));
}
function draw(){
  const t=totals(state);
  for(const metric of ['balance','income','spending']) $(metric).textContent=money(t[metric]);
  $('accounts').replaceChildren();$('breakdown').replaceChildren();
  for(const [id,value] of Object.entries(t.accounts)){
    const row=el('li');row.append(el('span',ACCOUNT_NAMES[id]),el('strong',money(value)));$('accounts').append(row);
  }
  for(const [category,value] of Object.entries(t.categories).sort((a,b)=>b[1]-a[1])){
    const row=el('li');const bar=el('progress');bar.max=t.spending;bar.value=value;bar.setAttribute('aria-label',category+' share of spending');
    row.append(el('span',category),el('strong',money(value)),bar);$('breakdown').append(row);
  }
  $('goal-total').textContent=money(state.goal)+' / '+money(GOAL);
  $('goal-progress').value=state.goal;
  drawTransactions();
}
const tx=$('transaction-form');
function pickCategories(){
  const select=tx.elements.category;select.replaceChildren();
  for(const category of CATEGORIES[tx.elements.kind.value]){const opt=el('option',category);opt.value=category;select.append(opt);}
}
tx.elements.kind.addEventListener('change',pickCategories);
tx.addEventListener('submit',e=>{
  e.preventDefault();const f=new FormData(tx);
  try{
    state=addTransaction(state,{description:f.get('description'),cents:toCents(f.get('amount')),kind:f.get('kind'),category:f.get('category'),account:f.get('account')});
    const saved=save();tx.reset();pickCategories();draw();notify(saved?'Transaction added.':'Transaction added for this session only.');
  }catch(error){notify(error.message);}
});
$('goal-form').addEventListener('submit',e=>{
  e.preventDefault();
  try{state=contribute(state,toCents(new FormData(e.target).get('amount')));const saved=save();e.target.reset();draw();notify(saved?'Savings goal updated.':'Savings goal updated for this session only.');}
  catch(error){notify(error.message);}
});
$('search').addEventListener('input',drawTransactions);$('type').addEventListener('change',drawTransactions);
const dialog=$('reset-dialog');
$('reset').addEventListener('click',()=>{dialog.returnValue='cancel';dialog.showModal();});
dialog.addEventListener('close',()=>{
  if(dialog.returnValue!=='reset')return;
  state=seed();save();tx.reset();$('goal-form').reset();$('search').value='';$('type').value='';pickCategories();draw();notify('Original sample data restored.');
});
pickCategories();draw();
