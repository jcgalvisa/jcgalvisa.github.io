document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('#presentations');if(!root)return;
 const rows=[...root.querySelectorAll('.presentation')],search=document.querySelector('#talk-search');
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const selects={};
 for(const key of ['year','topic','type']){
  const select=selects[key]=document.querySelector('#talk-'+key);
  const values=[...new Set(rows.flatMap(row=>key==='topic'?row.dataset[key].split('|'):[row.dataset[key]]))].sort((a,b)=>key==='year'?Number(b)-Number(a):a.localeCompare(b));
  for(const value of values){const option=document.createElement('option');option.value=value;option.textContent=value;select.append(option);}
 }
 const filter=()=>{const q=normalize(search.value.trim());let count=0;
  for(const row of rows){const match=(!q||normalize(row.textContent).includes(q))&&Object.entries(selects).every(([key,select])=>!select.value||(key==='topic'?row.dataset[key].split('|').includes(select.value):row.dataset[key]===select.value));row.hidden=!match;if(match)count++;}
  document.querySelector('#talk-count').textContent=`${count} of ${rows.length} presentations`;
  document.querySelector('#talk-empty').hidden=count!==0;
 };
 search.addEventListener('input',filter);Object.values(selects).forEach(s=>s.addEventListener('change',filter));
 document.querySelector('#talk-reset').addEventListener('click',()=>{search.value='';Object.values(selects).forEach(s=>s.value='');filter();search.focus();});filter();
});
