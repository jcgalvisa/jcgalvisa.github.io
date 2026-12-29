function makeMedium(source,layout){
 const n=60;
 if(source.length!==n*n)throw Error('Expected a 60 × 60 channel mask');
 return source.map((v,k)=>{
  const i=k%n,j=Math.floor(k/n),x=(i+.5)/n,y=(j+.5)/n;
  if(layout==='parallel')return +(i>=6&&i<54&&j%10>=4&&j%10<6);
  if(layout==='islands')return +((i%10-4.5)**2+(j%10-4.5)**2<=2.5**2);
  if(layout==='cut'&&Math.abs(x-.5)<.045)return 0;
  if(layout==='split')return +Array.from({length:11},(_,i)=>{
   const edge=.07+.016*((i+1)%4),a=(1-2*edge)/3;
   return x>edge+(i%3===2&&i<9?a:0)&&x<1-edge-(i%3===1&&i<8?a:0)&&Math.abs(y-.1-.078*i-.018*Math.sin(2*Math.PI*x+.33*(i+1)))<.009;
  }).some(Boolean);
  return v;
 });
}
if(typeof module!=='undefined')module.exports={makeMedium};
else (() => {
const el=id=>document.getElementById(id), base='assets/multiscale/', colors=['#586776','#ad5027','#265d9e','#097365'];
let mask,source,result,worker,seq=0,reference,angle=-.7,pitch=.6,drag,timer;
const num=x=>Number(x).toExponential(2),pct=x=>(100*x).toFixed(2)+'%';
const contrast=['eta','etaMS','etaDD'];
const layouts=['layout','layoutMS','layoutDD'];
for(const id of layouts.slice(1))el(id).innerHTML=el('layout').innerHTML;
for(const id of contrast.slice(1))el(id).innerHTML=el('eta').innerHTML;
for(let j=0;j<=6;j++)for(let i=0;i<=6;i++)el('node').add(new Option('('+i+', '+j+')',j*7+i));
el('node').value=24;
for(let i=1;i<=5;i++)el('mode').add(new Option('Mode '+i,i-1));
function canvas(id){
 const c=el(id),w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);
 c.width=w*d;c.height=h*d;
 const ctx=c.getContext('2d');ctx.scale(d,d);ctx.font='12px system-ui';ctx.fillStyle='#142d42';
 return {ctx,w,h};
}
function limits(...fields){let a=Infinity,b=-Infinity;for(const f of fields)for(const v of f){a=Math.min(a,v);b=Math.max(b,v)}return [a,b]}
function color(t){
 const stops=[[23,63,119],[32,145,140],[124,196,95],[246,210,65],[190,49,43]];
 const q=Math.min(4,Math.max(0,t*4)),i=Math.min(3,Math.floor(q));
 return 'rgb('+stops[i].map((v,k)=>Math.round(v+(q-i)*(stops[i+1][k]-v))).join(',')+')';
}
const palette=Array.from({length:256},(_,i)=>color(i/255));
function scaleBar(id,[lo,hi],kind='field'){
 const anchor=el(id),key=id+'Scale';
 let bar=el(key);
 if(!bar){
  bar=document.createElement('div');bar.id=key;bar.className='ml-scale';
  anchor.after(bar);
 }
 bar.replaceChildren();
 const title=document.createElement('strong');
 title.textContent=kind==='coefficient'?'κ':kind==='count'?'Bases':id==='sum'?'Correction':id==='patch'?'Local value':'Pressure';
 bar.append(title);
 const tick=x=>{
  const t=document.createElement('span');t.textContent=kind==='field'?num(x):String(x);bar.append(t);
 };
 tick(lo);
 const strip=document.createElement('div');strip.setAttribute('aria-hidden','true');
 if(kind==='coefficient')strip.style.background=hi===1?'#163e63':'linear-gradient(90deg,#163e63 50%,#efc04a 50%)';
 else if(lo===hi)strip.style.background=kind==='count'?'#14665f':palette[0];
 else if(kind==='count'){
  const colors=Array.from({length:hi-lo+1},(_,i)=>countColor(i/(hi-lo)));
  strip.style.background='linear-gradient(90deg,'+colors.map((c,i)=>c+' '+100*i/colors.length+'% '+100*(i+1)/colors.length+'%').join(',')+')';
 }else strip.style.background='linear-gradient(90deg,'+[0,.25,.5,.75,1].map(color).join(',')+')';
 bar.append(strip);
 if(hi!==lo)tick(hi);
}
function countColor(t){return 'rgb('+[213,239,233].map((v,i)=>Math.round(v+t*([12,87,82][i]-v))).join(',')+')'}
function field(id,v,range=limits(v),blocks=0,coef=false,n=Math.sqrt(v.length)){
 const {ctx,w,h}=canvas(id),s=Math.min(w,h)-16,d=s/Math.max(n,v.length/n),x=(w-d*n)/2,y=(h-d*v.length/n)/2;
 if(s<=0)return;
 const [lo,hi]=range;
 for(let j=0;j<v.length/n;j++)for(let i=0;i<n;i++){
  const f=v[j*n+i];
  ctx.fillStyle=coef?(f?'#efc04a':'#163e63'):palette[Math.round(255*(f-lo)/(hi-lo||1))];
  ctx.fillRect(x+i*d,y+d*(v.length/n-j-1),d+.45,d+.45);
 }
 if(blocks){
  ctx.strokeStyle='#ffffff99';ctx.lineWidth=1;
  for(let i=0;i<=blocks;i++){const t=i*s/blocks;ctx.beginPath();ctx.moveTo(x+t,y);ctx.lineTo(x+t,y+s);ctx.moveTo(x,y+t);ctx.lineTo(x+s,y+t);ctx.stroke()}
 }
 return {ctx,x,y,s};
}
function medium(){
 if(!mask)return;
 const {ctx,x,y,s}=field('medium',+el('eta').value===1?mask.map(()=>0):mask,[0,1],6,true);
 scaleBar('medium',[1,+el('eta').value],'coefficient');
 const k=+el('node').value,i=k%7,j=Math.floor(k/7);
 ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(x+Math.max(0,i-1)*s/6,y+Math.max(0,5-j)*s/6,(i%6?2:1)*s/6,(j%6?2:1)*s/6);
 for(let a=0;a<=6;a++)for(let b=0;b<=6;b++){
  ctx.beginPath();ctx.arc(x+a*s/6,y+(6-b)*s/6,a===i&&b===j?6:3,0,Math.PI*2);
  ctx.fillStyle=a===i&&b===j?'#ff693e':'#fff';ctx.fill();ctx.strokeStyle='#142d42';ctx.lineWidth=1;ctx.stroke();
 }
}
el('medium').onclick=e=>{
 const c=el('medium'),s=Math.min(c.clientWidth,c.clientHeight)-16;
 const i=Math.round((e.offsetX-(c.clientWidth-s)/2)*6/s),j=6-Math.round((e.offsetY-(c.clientHeight-s)/2)*6/s);
 if(i>=0&&i<=6&&j>=0&&j<=6){el('node').value=j*7+i;local();medium()}
};
function surface(v,n){
 const {ctx,w,h}=canvas('patch'),[lo,hi]=limits(v),a=Math.cos(angle),b=Math.sin(angle);
 const points=Array.from(v,(z,k)=>{
  const x=(k%n-(n-1)/2)/20,y=(Math.floor(k/n)-(v.length/n-1)/2)/20,r=x*b+y*a,t=(z-lo)/(hi-lo||1)-.5;
  return [w*.5+(x*a-y*b)*w*.61,h*.5+r*Math.sin(pitch)*h*.53-t*h*.42,z,r];
 });
 const cells=[];
 for(let i=0;i<v.length-n;i++)if(i%n<n-1)cells.push([points[i],points[i+1],points[i+n+1],points[i+n]]);
 cells.sort((a,b)=>a[0][3]-b[0][3]);
 for(const p of cells){
  ctx.beginPath();for(const [x,y] of p)ctx.lineTo(x,y);ctx.closePath();
  ctx.fillStyle=color((p.reduce((a,b)=>a+b[2],0)/4-lo)/(hi-lo||1));ctx.fill();ctx.strokeStyle='#203a4544';ctx.stroke();
 }
}
function local(){
 if(!result)return;
 const p=result.approx[+el('node').value],mode=+el('mode').value;
 el('shape').options[0].disabled=!p.ms;
 if(!p.ms&&el('shape').value==='ms')el('shape').value='basis';
 const shape=el('shape').value;
 el('mode').disabled=shape==='ms'||shape==='linear';
 const v=el('mode').disabled?p[shape]:p[shape][mode];
 const title=el('shape').selectedOptions[0].text;
 el('patchLabel').textContent=title+' · ω('+p.i+', '+p.j+')';
 if(el('rotate').dataset.active)surface(v,p.width);else field('patch',v,limits(v),0,false,p.width);
 scaleBar('patch',limits(v));
 const {ctx,w,h}=canvas('spectrum'),x=44,y=h-40,dx=(w-x-22)/(p.values.length-1),scale=(h-75)/Math.max(...p.values);
 ctx.textAlign='right';ctx.fillStyle='#52646b';
 for(let j=0;j<=4;j++){const t=j*Math.max(...p.values)/4;ctx.fillText(t.toFixed(0),x-8,y-t*scale+4);ctx.fillStyle='#d9e0df';ctx.fillRect(x,y-t*scale,w-x-16,1);ctx.fillStyle='#52646b'}
 ctx.textAlign='center';
 p.values.forEach((v,i)=>{
  const a=x+i*dx;ctx.fillStyle=i<p.cut+Number(el('extra').value)?colors[3]:'#8495a1';
  ctx.fillRect(a-3,y-v*scale,6,v*scale);ctx.beginPath();ctx.arc(a,y-v*scale,5,0,7);ctx.fill();
  ctx.fillStyle='#142d42';ctx.fillText(i+1,a,y+20);
 });
 ctx.fillText('Mode index',w/2,h-5);
 el('eigeninfo').textContent=(el('mode').disabled?'':'λ'+(mode+1)+' = '+num(p.values[mode])+' · ')+(p.i<=1||p.j<=1||p.i>=5||p.j>=5?'This neighborhood touches the global boundary.':'Interior neighborhood.');
 const L=p.cut+Number(el('extra').value);
 el('selection').textContent='ω('+p.i+', '+p.j+'): λ'+p.cut+' = '+num(p.values[p.cut-1])+' → λ'+(p.cut+1)+' = '+num(p.values[p.cut])+' · gap = '+num(p.values[p.cut]-p.values[p.cut-1])+' · L = '+p.cut+' + '+el('extra').value+' = '+L+'. First omitted eigenvalue: '+num(p.values[L])+'.';
}
el('rotate').onclick=()=>{const c=el('rotate');c.dataset.active=c.dataset.active?'':'yes';c.textContent=c.dataset.active?'Top view':'3D view';el('patch').style.touchAction=c.dataset.active?'none':'pan-y';local()};
el('patch').onpointerdown=e=>{if(el('rotate').dataset.active){drag=[e.clientX,e.clientY];el('patch').setPointerCapture(e.pointerId)}};
el('patch').onpointermove=e=>{if(drag){angle+=(e.clientX-drag[0])*.012;pitch=Math.max(.05,Math.min(1.5,pitch+(drag[1]-e.clientY)*.01));drag=[e.clientX,e.clientY];local()}};
el('patch').onlostpointercapture=()=>drag=null;
function compare(){
 if(!result)return;
 const classic=el('method').value==='classic',v=classic?result.classic:result.spectral;
 const range=limits(result.fine,v);
 field('fine',result.fine,range);field('approx',v,range);
 el('approxLabel').textContent=el('method').selectedOptions[0].text;
 scaleBar('livePair',range);
 el('errors').textContent='Relative energy error: '+pct(result.errors[+!classic])+' · '+(classic?25:result.dimension)+' coarse unknowns · η = '+el('eta').value+(classic?'':' · add = '+el('extra').value);
 el('assemblyCheck').textContent='GMsFEM · Relative coarse residual ‖R₀(b − Auₘₛ)‖₂ / ‖R₀b‖₂ = '+num(result.galerkin[0]);
}
function corrections(){
 if(!result)return;
 const v=new Float64Array(61*61),step=+el('step').value;
 el('stepValue').value=step;
 if(el('coarse').checked)v.set(result.coarse);
 for(const p of result.patches.slice(0,step))p.correction.forEach((u,k)=>v[((p.j-1)*10+1+Math.floor(k/19))*61+(p.i-1)*10+1+k%19]+=u);
 field('sum',v,limits(v),6);
 scaleBar('sum',limits(v));
 const [lo,hi]=limits(result.patches.map(p=>p.cut+Number(el('extra').value)));
 scaleBar('map',[lo,hi],'count');
 const {ctx,w,h}=canvas('map'),s=Math.min(w,h)-32,x=(w-s)/2,y=(h-s)/2;
 ctx.strokeStyle='#9bb6b1';ctx.textAlign='center';
 for(let i=0;i<=6;i++){ctx.beginPath();ctx.moveTo(x+i*s/6,y);ctx.lineTo(x+i*s/6,y+s);ctx.moveTo(x,y+i*s/6);ctx.lineTo(x+s,y+i*s/6);ctx.stroke()}
 for(const p of result.patches){
  const a=x+p.i*s/6,b=y+(6-p.j)*s/6;
  const count=p.cut+Number(el('extra').value),t=hi===lo?1:(count-lo)/(hi-lo);
  ctx.fillStyle=countColor(t);ctx.beginPath();ctx.arc(a,b,Math.min(16,s/15),0,7);ctx.fill();ctx.fillStyle=t>.55?'#fff':'#142d42';ctx.fillText(count,a,b+4);
 }
}
function pcg(id,table,curves){
 const labels=['One level','Linear','MsFEM','GMsFEM'].slice(4-curves.length);
 const {ctx,w,h}=canvas(id),x=52,y=h-40,top=42,max=Math.max(...curves.map(c=>c.residual.length-1));
 const upper=Math.max(0,Math.ceil(Math.log10(Math.max(...curves.flatMap(c=>c.residual))))),lower=-8;
 const yy=v=>y-(Math.log10(Math.max(1e-8,v))-lower)*(y-top)/(upper-lower);
 ctx.textAlign='right';
 for(let i=lower;i<=upper;i+=2){const t=yy(10**i);ctx.fillStyle='#d9e0df';ctx.fillRect(x,t,w-x-18,1);ctx.fillStyle='#52646b';ctx.fillText('10^'+i,x-7,t+4)}
 ctx.textAlign='center';const dx=(w-x-18)/max;
 for(let i=0;i<=5;i++){const j=Math.round(max*i/5);ctx.fillText(j,x+j*dx,y+17)}
 ctx.fillText('PCG iteration',w/2,h-5);
 el(table).replaceChildren();
 curves.forEach((c,i)=>{
  const col=colors[i+4-curves.length];ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=2;
  ctx.beginPath();c.residual.forEach((v,j)=>ctx.lineTo(x+j*dx,yy(v)));ctx.stroke();
  ctx.fillText(labels[i],(i+.5)*w/curves.length,22);
  const row=el(table).insertRow();row.style.color=col;
  const r=c.trueResidual??c.relres;
  for(const t of [labels[i],c.residual.length-1,Number(c.condition??c.conditionNumber).toPrecision(4),num(r)+(r>1e-6?' · above target':'')])row.insertCell().textContent=t;
 });
}
function saved(){
 if(!reference)return;
 const eta=+el('saved').value,c=reference.dd.find(v=>v.contrast===eta),a=reference.ms.find(v=>v.eta===eta);
 field('original',reference.mask.flat().map(v=>eta>1&&v),[0,1],12,true);
 scaleBar('original',[1,eta],'coefficient');
 pcg('savedCurves','savedStats',[c.linear,c.ms,c.spectral]);
 el('savedFields').hidden=!a;
 el('savedErrors').textContent=a?'Relative energy errors · MsFEM: '+pct(a.energy)+' · GMsFEM: '+pct(a.spectralEnergy)+' ('+a.dimension+' coarse unknowns).':'Only the PCG experiment is available at this contrast.';
 if(el('savedFieldsScale'))el('savedFieldsScale').hidden=!a;
 if(a){const fine=a.reference.flat(),range=limits(fine,a.spectral);field('savedFine',fine,range);field('savedApprox',a.spectral,range);scaleBar('savedFields',range)}
}
function draw(){medium();compare();local();corrections();if(result)pcg('curves','stats',result.curves);saved()}
function calculate(){
 if(!source)return;
 mask=makeMedium(source,el('layout').value);
 stop();result=null;
 for(const id of ['fine','approx','patch','spectrum','sum','map','curves']){const c=el(id);c.getContext('2d').clearRect(0,0,c.width,c.height)}
 for(const id of ['stats','selection','eigeninfo','patchScale','livePairScale','sumScale','mapScale'])el(id)?.replaceChildren();
 el('liveStatus').textContent='Solving…';el('assemblyCheck').textContent='';
 medium();el('extraValue').value=el('extra').value;
 el('status').textContent='Solving…';el('errors').textContent='Updating both experiments…';
 const id=++seq;
 worker.postMessage({id,eta:+el('eta').value,add:+el('extra').value,mask});
}
for(const id of contrast)el(id).onchange=()=>{for(const peer of contrast)el(peer).value=el(id).value;calculate()};
for(const id of layouts)el(id).onchange=()=>{for(const peer of layouts)el(peer).value=el(id).value;calculate()};
el('extra').oninput=calculate;
el('reset').onclick=()=>{for(const id of contrast)el(id).value='1000';for(const id of layouts)el(id).value='all';el('extra').value=0;el('node').value=24;calculate()};
el('node').onchange=()=>{medium();local()};el('method').onchange=compare;
el('shape').onchange=el('mode').onchange=local;
el('coarse').onchange=el('step').oninput=corrections;
el('saved').onchange=saved;
function stop(){clearInterval(timer);timer=null;el('play').textContent='Play'}
el('play').onclick=()=>{if(timer)return stop();el('play').textContent='Pause';el('step').value=0;timer=setInterval(()=>{el('step').value++;corrections();if(+el('step').value===25)stop()},220)};
let resize;window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(draw,100)});
async function read(name){const r=await fetch(base+name+'.json');if(!r.ok)throw Error('Data unavailable');return r.json()}
read('benchmark').then(a=>{reference=a;saved()}).catch(()=>el('savedErrors').textContent='Benchmark data unavailable.');
read('channels').then(a=>{
 source=a.flat();worker=new Worker(base+'solver.js');
 worker.onmessage=({data})=>{
  if(data.id!==seq)return;
  if(data.error){el('status').textContent=el('liveStatus').textContent=el('errors').textContent=data.error;return}
  el('liveStatus').textContent=el('layout').selectedOptions[0].text+' · η = '+el('eta').value+' · add = '+el('extra').value+' · '+data.result.dimension+' approximation bases · '+data.result.ddDimension+' Schwarz bases';
  result=data.result;el('status').textContent='Live solve complete · 49 approximation patches · 25 Schwarz patches.';draw();
 };
 worker.onerror=()=>el('status').textContent='The live solver could not start.';
 calculate();
}).catch(()=>el('status').textContent='Open this page through the local preview server to run the experiments.');
})();
