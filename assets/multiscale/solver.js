// P1 on the two triangles of each square. Local indices run along x first.
const N=6,q=10,n=N*q,w=n+1,m=w*w,vec=n=>new Float64Array(n);
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
function axpy(a,x,y){for(let i=0;i<x.length;i++)y[i]+=a*x[i]}
function grid(x,y,s){return Array.from({length:(s+1)**2},(_,i)=>x+i%(s+1)+w*(y+Math.floor(i/(s+1))))}
function matrix(ids,bw){return {ids,bw,d:vec(ids.length*(bw+1))}}
function put(A,i,j,v){
 if(i<j)[i,j]=[j,i];
 A.d[i*(A.bw+1)+i-j]+=v;
}
function multiply({d,bw,ids},x){
 const y=vec(ids.length);
 for(let i=0;i<y.length;i++){
  const p=i*(bw+1);y[i]+=d[p]*x[i];
  for(let j=1;j<=Math.min(i,bw);j++){const a=d[p+j];y[i]+=a*x[i-j];y[i-j]+=a*x[i]}
 }
 return y;
}
function factor({ids,bw,d}){
 const L=d.slice(),s=bw+1;
 for(let i=0;i<ids.length;i++){
  const p=i*s;
  for(let j=Math.max(0,i-bw);j<=i;j++){
   let v=L[p+i-j];
   for(let k=Math.max(0,i-bw);k<j;k++)v-=L[p+i-k]*L[j*s+j-k];
   if(i===j&&!(v>0))throw Error('Non-positive pivot');
   L[p+i-j]=i===j?Math.sqrt(v):v/L[j*s];
  }
 }
 return b=>{
  const x=b.slice();
  for(let i=0;i<x.length;i++){const p=i*s;for(let j=1;j<=Math.min(i,bw);j++)x[i]-=L[p+j]*x[i-j];x[i]/=L[p]}
  for(let i=x.length-1;i>=0;i--){const p=i*s;x[i]/=L[p];for(let j=1;j<=Math.min(i,bw);j++)x[i-j]-=L[p+j]*x[i]}
  return x;
 };
}
const border=i=>i%w===0||i%w===n||i<w||i>=m-w;
function assemble(k,x,y,s,height=s){
 const ids=grid(x,y,s).slice(0,(s+1)*(height+1));
 if(height>s)for(let j=s+1;j<=height;j++)for(let i=0;i<=s;i++)ids.push(x+i+w*(y+j));
 const A=matrix(ids,s+2),B=matrix(ids,s+2),b=vec(ids.length);
 for(let j=0;j<height;j++)for(let i=0;i<s;i++){
  let a=j*(s+1)+i,d=a+s+2,c=d-1,e=a+1,t=k[(y+j)*n+x+i];
  for(const [u,v] of [[a,c],[a,e],[d,c],[d,e]]){
   put(A,u,u,t/2);put(A,v,v,t/2);put(A,u,v,-t/2);
  }
  for(const tri of [[a,e,d],[a,d,c]])for(const u of tri){
   b[u]+=1/(6*n*n);
   // Consistent P1 mass with weight κ, on triangles of area 1/(2n²).
   for(const v of tri)if(v<=u)put(B,u,v,t*(u===v?2:1)/(24*n*n));
  }
 }
 return {A,B,b};
}
function restrict(A,keep){
 const ids=A.ids.filter(keep),R=matrix(ids,Math.min(A.bw,ids.length-1)),map=new Int32Array(A.ids.length).fill(-1);
 let j=0;A.ids.forEach((v,i)=>{if(keep(v,i))map[i]=j++});
 for(let i=0;i<map.length;i++)if(map[i]>=0)for(let l=0;l<=Math.min(i,A.bw);l++)if(map[i-l]>=0)put(R,map[i],map[i-l],A.d[i*(A.bw+1)+l]);
 return R;
}
function gather(ids,x){return Float64Array.from(ids,i=>x[i])}
function scatter(ids,x,y){ids.forEach((v,i)=>y[v]+=x[i])}
function jacobi(M){
 const n=M.length,V=M.map((_,i)=>Float64Array.from(M,(_,j)=>+(i===j)));
 for(let sweep=0;sweep<60;sweep++){
  let changed=false;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   const a=M[i][i],b=M[j][j],d=M[i][j];
   if(Math.abs(d)<1e-14*Math.max(1,Math.abs(a),Math.abs(b)))continue;
   changed=true;
   const t=(b-a)/(2*d),h=(t<0?-1:1)/(Math.abs(t)+Math.hypot(1,t)),c=1/Math.hypot(1,h),s=h*c;
   for(let k=0;k<n;k++){
    if(k!==i&&k!==j){const x=M[k][i],y=M[k][j];M[k][i]=M[i][k]=c*x-s*y;M[k][j]=M[j][k]=s*x+c*y}
    const x=V[k][i],y=V[k][j];V[k][i]=c*x-s*y;V[k][j]=s*x+c*y;
   }
   M[i][i]=a-h*d;M[j][j]=b+h*d;M[i][j]=M[j][i]=0;
  }
  if(!changed)break;
 }
 return M.map((r,i)=>({value:r[i],v:Float64Array.from(V,row=>row[i])})).sort((a,b)=>a.value-b.value);
}
// Shifted block inverse iteration in the weighted mass inner product.
function modes(A,B){
 const shifted={...A,d:A.d.map((v,i)=>v+B.d[i])},solve=factor(shifted);
 const size=20;
 let X=Array.from({length:size},(_,j)=>Float64Array.from(A.ids,(v,i)=>Math.sin((i+1)*(j+1)*1.618)+Math.cos((v+1)*(j+2)*.73)));
 let eig;
 for(let it=0;it<64;it++){
  const Y=[],BY=[];
  for(const x of X){
   const y=solve(multiply(B,x));
   for(let pass=0;pass<2;pass++)for(let i=0;i<Y.length;i++)axpy(-dot(BY[i],y),Y[i],y);
   const by=multiply(B,y),scale=1/Math.sqrt(dot(y,by));
   for(let j=0;j<y.length;j++){y[j]*=scale;by[j]*=scale}
   Y.push(y);BY.push(by);
  }
  const AY=Y.map(y=>multiply(A,y));
  eig=jacobi(Y.map(a=>AY.map(b=>dot(a,b))));
  X=eig.map(({v})=>{const x=vec(A.ids.length);v.forEach((t,j)=>axpy(t,Y[j],x));return x});
  if(it%4===3){
   const gap=eig.findIndex((e,i)=>i>0&&e.value-eig[i-1].value>2);
   if(gap>0&&gap+10<size&&X.slice(0,Math.max(6,gap+11)).every((v,i)=>{
    const r=multiply(A,v);axpy(-eig[i].value,multiply(B,v),r);
    return Math.sqrt(dot(r,r))<1e-6;
   }))break;
  }
 }
 const values=eig.map(e=>Math.max(0,e.value)),cut=values.findIndex((v,i)=>i>0&&v-values[i-1]>2);
 if(cut<1||cut+10>=size)throw Error('No resolved spectral gap. Try a different channel layout.');
 return {values,cut,X};
}
function build(mask,eta){
 const k=Float64Array.from(mask,v=>v?eta:1),{A,b}=assemble(k,0,0,n);
 const free=restrict(A,i=>!border(i)),rhs=gather(free.ids,b),fine=vec(m);
 scatter(free.ids,factor(free)(rhs),fine);
 for(let i=0;i<m;i++)if(border(i))b[i]=0;
 const blocks=[],patches=[],approx=[],sum=vec(m),fullSum=vec(m);
 for(let y=0;y<n;y+=q)for(let x=0;x<n;x+=q){
  const {A}=assemble(k,x,y,q),inside=restrict(A,(_,i)=>i%(q+1)&&i%(q+1)!==q&&i>q&&i<q*(q+1));
  blocks.push({A,inside,solve:factor(inside)});
 }
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const interior=i>0&&i<N&&j>0&&j<N;
  const width=1+(i===0||i===N?q:2*q),height=1+(j===0||j===N?q:2*q);
  const {A:local,B}=assemble(k,Math.max(0,i-1)*q,Math.max(0,j-1)*q,width-1,height-1);
  const E=restrict(local,v=>!border(v)),M=restrict(B,v=>!border(v));
  const {values,cut,X}=modes(E,M);
  const linear=vec(m),chi=vec(m),hat=(x,i)=>Math.max(0,1-Math.abs(x-i));
  const edge=(x,i)=>i===1&&x<1||i===N-1&&x>N-1?1:hat(x,i);
  for(const v of local.ids){
   const x=v%w/q,y=Math.floor(v/w)/q;
   linear[v]=hat(x,i)*hat(y,j);fullSum[v]+=linear[v];
   if(interior){chi[v]=edge(x,i)*edge(y,j);sum[v]+=chi[v]}
  }
  function harmonic(trace){
  const ms=trace.slice();
  for(const block of blocks){
   if(!block.A.ids.some(v=>trace[v]))continue;
   const f=multiply(block.A,gather(block.A.ids,trace));
   const interior=block.inside.ids.map(v=>-f[block.A.ids.indexOf(v)]);
   const u=block.solve(Float64Array.from(interior));
   block.inside.ids.forEach((v,l)=>ms[v]=trace[v]+u[l]);
  }
  for(const v of local.ids)if(border(v))ms[v]=0;
  return ms;
  }
  const weighted=weight=>X.slice(0,cut+10).map((mode,index)=>{
   const phi=vec(m);
   let peak=0;
   E.ids.forEach((v,l)=>{
    const value=phi[v]=weight[v]*mode[l];
    if(!Number.isFinite(value)||Math.abs(value)>Math.abs(peak)||
       (Math.abs(value)===Math.abs(peak)&&value>peak))peak=value;
   });
   if(!Number.isFinite(peak)||peak===0)throw Error('Invalid basis at ('+i+', '+j+'), mode '+(index+1));
   for(const v of E.ids)phi[v]/=peak;
   return phi;
  });
  const eigen=X.slice(0,5).map(mode=>{const v=vec(m);scatter(E.ids,mode,v);return gather(local.ids,v)});
  const patch={i,j,width,height,values,cut,linear,basis:weighted(linear),eigen,ids:local.ids};
  approx.push(patch);
  if(interior){
   const inside=restrict(local,(_,a)=>a%width&&a%width!==width-1&&a>=width&&a<width*(height-1));
   patch.classic=harmonic(linear);
   patches.push({...patch,ms:harmonic(chi),basis:weighted(chi),inside,solve:factor(inside)});
  }
 }
 if([sum,fullSum].some(a=>a.some(v=>Math.abs(v-1)>1e-12)))throw Error('Partition check failed');
 return {A,b,fine,patches,approx,mask,eta};
}
function space(A,b,cols){
 // R0 is stored by rows: the same normalized vectors used for reconstruction.
 const R0=cols.slice(),A0=matrix(R0,R0.length-1);
 const restrictCoarse=r=>Float64Array.from(R0,phi=>dot(phi,r));
 for(let i=0;i<R0.length;i++){
  const row=multiply(A,R0[i]);
  for(let j=0;j<=i;j++)put(A0,i,j,dot(row,R0[j]));
 }
 const solve=factor(A0);
 const project=r=>{
  const z=solve(restrictCoarse(r)),out=vec(m);
  R0.forEach((phi,i)=>axpy(z[i],phi,out));
  return out;
 };
 project.check=u=>{
  const residual=multiply(A,u);axpy(-1,b,residual);
  const defect=restrictCoarse(residual),load=restrictCoarse(b);
  const relative=Math.sqrt(dot(defect,defect)/dot(load,load));
  if(!Number.isFinite(relative)||relative>1e-5)throw Error('Coarse Galerkin residual too large: '+relative);
  return relative;
 };
 return project;
}
function pcg(A,b,pre){
 const x=vec(m),r=b.slice(),norm=Math.sqrt(dot(b,b)),residual=[1],d=[],s=[];
 let p=vec(m),old=1;
 for(let it=0;it<350;it++){
  const z=pre(r),rho=dot(r,z),beta=it?rho/old:0;
  for(let i=0;i<m;i++)p[i]=z[i]+beta*p[i];
  const Ap=multiply(A,p),alpha=rho/dot(p,Ap);
  if(!(alpha>0))throw Error('PCG breakdown');
  d.push(1/alpha+(it?beta*oldAlpha:0));if(it)s.push(-Math.sqrt(beta)*oldAlpha);
  var oldAlpha=1/alpha;
  axpy(alpha,p,x);for(const i of A.ids)if(!border(i))r[i]-=alpha*Ap[i];old=rho;
  residual.push(Math.sqrt(dot(r,r))/norm);
  if(residual.at(-1)<1e-6)break;
 }
 const check=multiply(A,x);axpy(-1,b,check);for(const i of A.ids)if(border(i))check[i]=0;
 const trueResidual=Math.sqrt(dot(check,check))/norm;
 function bound(max){
  let a=0,b=2*Math.max(...d)+2*Math.max(...s.map(Math.abs),0);
  for(let l=0;l<65;l++){
   const t=(a+b)/2;let p=d[0]-t,count=+(p<0);
   for(let i=1;i<d.length;i++){p=d[i]-t-s[i-1]**2/(p||1e-30);count+=+(p<0)}
   if(count>=(max?d.length:1))b=t;else a=t;
  }
  return (a+b)/2;
 }
 return {residual,trueResidual,condition:bound(true)/bound(false)};
}
function run(system,add){
 const {A,b,fine,patches,approx}=system;
 if(!Number.isInteger(add)||add<0||add>10)throw Error('Invalid enrichment');
 const local=r=>{const out=vec(m);for(const p of patches)scatter(p.inside.ids,p.solve(gather(p.inside.ids,r)),out);return out};
 const linear=space(A,b,patches.map(p=>p.linear)),ms=space(A,b,patches.map(p=>p.ms));
 const cols=patches.flatMap(p=>p.basis.slice(0,p.cut+add)),gms=space(A,b,cols);
 const error=u=>{const e=fine.slice();axpy(-1,u,e);return Math.sqrt(dot(e,multiply(A,e))/dot(fine,multiply(A,fine)))};
 const all=approx.flatMap(p=>p.basis.slice(0,p.cut+add));
 const approximation=space(A,b,all);
 const classic=space(A,b,patches.map(p=>p.classic))(b),spectral=approximation(b);
 const galerkin=[approximation.check(spectral),gms.check(gms(b))];
 const curves=[null,linear,ms,gms].map(P=>pcg(A,b,r=>{const z=local(r);if(P)axpy(1,P(r),z);return z}));
 return {fine,classic,spectral,galerkin,errors:[error(classic),error(spectral)],dimension:all.length,ddDimension:cols.length,curves,
  approx:approx.map(p=>({i:p.i,j:p.j,width:p.width,height:p.height,cut:p.cut,values:p.values,eigen:p.eigen,linear:gather(p.ids,p.linear),ms:p.classic?gather(p.ids,p.classic):null,basis:p.basis.slice(0,5).map(v=>gather(p.ids,v))})),
  patches:patches.map(p=>({i:p.i,j:p.j,cut:p.cut,values:p.values,correction:p.solve(gather(p.inside.ids,b))})),
  coarse:linear(b)};
}
if(typeof module!=='undefined')module.exports={build,run,msError({A,b,patches,fine}){
 const e=fine.slice();axpy(-1,space(A,b,patches.map(p=>p.ms))(b),e);
 return Math.sqrt(dot(e,multiply(A,e))/dot(fine,multiply(A,fine)));
}};
else {
 let last,key;
 self.onmessage=({data:{mask,eta,add,id}})=>{
  try{
   const k=eta+':'+mask.join('');
   if(key!==k){last=build(mask,eta);key=k}
   self.postMessage({id,result:run(last,add)});
  }catch(e){self.postMessage({id,error:e.message})}
 };
}
