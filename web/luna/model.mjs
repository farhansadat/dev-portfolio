export const GOAL = 100000;
export const ACCOUNT_NAMES = {everyday:'Everyday',reserve:'Reserve'};
export const CATEGORIES = {expense:['Housing','Food','Transport','Leisure','Other'],income:['Salary','Freelance','Other']};
export function seed(){
  const rows=[
    ['Salary',245000,'income','Salary','everyday'],
    ['Groceries',6845,'expense','Food','everyday'],
    ['Monthly rent',82500,'expense','Housing','everyday'],
    ['Train pass',4900,'expense','Transport','everyday'],
    ['Dinner with friends',3840,'expense','Leisure','everyday'],
    ['Design project',32000,'income','Freelance','reserve'],
    ['Coffee and lunch',2510,'expense','Food','everyday']
  ].map(([description,cents,kind,category,account],id)=>({description,cents,kind,category,account,id:id+1}));
  return {rows,goal:42500,transferred:0};
}
export function toCents(value){
  const str=String(value).trim();
  if(!/^\d{1,6}(\.\d{1,2})?$/.test(str)) return null;
  const [whole,fraction='']=str.split('.');
  const amount=Number(whole)*100+Number(fraction.padEnd(2,'0'));
  return amount>0&&amount<=10000000?amount:null;
}
export function totals(s){
  const accounts={everyday:70000-s.transferred,reserve:90000+s.transferred};
  const categories={};
  let income=0,spending=0;
  for(const row of s.rows){
    if(row.kind==='income'){income+=row.cents;accounts[row.account]+=row.cents;}
    else{spending+=row.cents;accounts[row.account]-=row.cents;categories[row.category]=(categories[row.category]||0)+row.cents;}
  }
  return {income,spending,accounts,categories,balance:accounts.everyday+accounts.reserve};
}
export function addTransaction(s,row){
  if(!row.description.trim()||row.description.trim().length>45) throw Error('Enter a description between 1 and 45 characters.');
  if(!Number.isSafeInteger(row.cents)||row.cents<1||row.cents>10000000) throw Error('Enter an amount between €0.01 and €100,000.');
  if(!CATEGORIES[row.kind]?.includes(row.category)||!Object.hasOwn(ACCOUNT_NAMES,row.account)) throw Error('Choose a valid category and account.');
  if(s.rows.length>=250) throw Error('This demo holds up to 250 transactions. Reset it to start again.');
  return {...s,rows:[...s.rows,{...row,description:row.description.trim(),id:(s.rows.at(-1)?.id||0)+1}]};
}
export function contribute(s,cents){
  if(!Number.isSafeInteger(cents)||cents<1) throw Error('Enter a valid contribution.');
  if(cents>GOAL-s.goal) throw Error('That contribution exceeds the remaining amount for this goal.');
  if(cents>totals(s).accounts.everyday) throw Error('There isn’t enough demo money in Everyday for that contribution.');
  return {...s,goal:s.goal+cents,transferred:s.transferred+cents};
}
export function visibleRows(rows,term,kind){
  const q=term.trim().toLowerCase();
  return rows.filter(r=>(!kind||r.kind===kind)&&[r.description,r.category,ACCOUNT_NAMES[r.account]].join(' ').toLowerCase().includes(q)).reverse();
}
