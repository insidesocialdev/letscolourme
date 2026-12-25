/* Turns any picture into numbered squares. Runs on the device; nothing is uploaded. */
window.PIXEL=(()=>{'use strict';
const lin=v=>(v/=255)<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
const lab=(r,g,b)=>{r=lin(r);g=lin(g);b=lin(b);const x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
const hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
function word(r,g,b){const M=Math.max(r,g,b)/255,m=Math.min(r,g,b)/255,c=M-m,L=(M+m)/2,s=M?c/M:0;if(M<.24)return'';if(s<.13)return L>.86?'':'grey';let h=M===r/255?((g-b)/255/c+6)%6:M===g/255?(b-r)/255/c+2:(r-g)/255/c+4;h*=60;
  if(h<14||h>=345)return L>.7?'pink':M<.5?'brown':'red';if(h<42)return M<.72||(s<.5&&M<.85)?'brown':s<.42?'yellow':'orange';if(h<70)return M<.5?'brown':'yellow';if(h<165)return'green';if(h<255)return'blue';if(h<295)return'purple';return'pink'}
/* shrink in halves, so fine texture blends instead of turning into speckles */
function shrink(src,x,y,s,n){let c=src,X=x,Y=y,S=s;for(;;){const t=S>n*2?Math.max(n,Math.ceil(S/2)):n,k=document.createElement('canvas');k.width=k.height=t;const g=k.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,t,t);g.drawImage(c,X,Y,S,S,0,0,t,t);c=k;X=Y=0;S=t;if(t===n)return g.getImageData(0,0,n,n).data}}
/* each square takes the most typical colour inside it, so thin lines stay crisp */
function typical(b,N){const o=new Float32Array(N*N*4),W=N*4;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=[];for(let q=0;q<16;q++){const i=((y*4+(q>>2))*W+x*4+(q&3))*4;v.push([b[i],b[i+1],b[i+2]])}let m=0,e=1e9;for(let q=0;q<16;q++){let t=0;for(const w of v)t+=Math.sqrt(d2(v[q],w));if(t<e){e=t;m=q}}for(let j=0;j<3;j++)o[(y*N+x)*4+j]=v[m][j]}return o}
function make(src,x,y,s,N,lines,K=12){
  const px=typical(shrink(src,x,y,s,N*4),N),n=N*N,rgb=[],L=[];
  /* gentle contrast and colour lift: photos look flat as squares */
  const lum=[];for(let i=0;i<n;i++)lum.push(.3*px[i*4]+.59*px[i*4+1]+.11*px[i*4+2]);const so=[...lum].sort((a,b)=>a-b),lo=Math.min(60,so[Math.floor(n*.02)]),hi=Math.max(190,so[Math.floor(n*.98)]),k=Math.min(1.35,255/(hi-lo));
  for(let i=0;i<n;i++){const a=[0,1,2].map(j=>255*Math.pow(Math.max(0,Math.min(1,(px[i*4+j]-lo)*k/255)),.84)),l=.3*a[0]+.59*a[1]+.11*a[2],c=a.map(v=>Math.max(0,Math.min(255,l+(v-l)*1.2)));rgb.push(c);const q=lab(...c);L.push([q[0],q[1]*1.35,q[2]*1.35])}
  /* spread-out starting colours, then k-means */
  let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;let C=[L.reduce((a,b)=>a.map((v,j)=>v+b[j]/n),[0,0,0])];const D=new Float64Array(n).fill(1e9);
  while(C.length<K){let sum=0;for(let i=0;i<n;i++){D[i]=Math.min(D[i],d2(L[i],C[C.length-1]));sum+=D[i]}if(sum<1)break;let best=-1,bs=1e18;for(let t=0;t<6;t++){let r=rnd()*sum,i=0;while(i<n-1&&(r-=D[i])>0)i++;let z=0;for(let q=0;q<n;q+=3)z+=Math.min(D[q],d2(L[q],L[i]));if(z<bs){bs=z;best=i}}C.push(L[best].slice())}
  const id=new Uint8Array(n);const assign=()=>{for(let i=0;i<n;i++){let b=0,m=1e9;for(let j=0;j<C.length;j++){const e=d2(L[i],C[j]);if(e<m){m=e;b=j}}id[i]=b}};
  const mean=()=>{const a=C.map(()=>[0,0,0,0]);for(let i=0;i<n;i++){const q=a[id[i]];q[0]+=L[i][0];q[1]+=L[i][1];q[2]+=L[i][2];q[3]++}C=C.map((c,j)=>a[j][3]?a[j].slice(0,3).map(v=>v/a[j][3]):c);return a.map(q=>q[3])};
  for(let t=0;t<14;t++){assign();mean()}
  for(;;){assign();const cnt=mean();let A=-1,B=-1,m=110;for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const e=d2(C[i],C[j]);if(e<m){m=e;A=i;B=j}}if(A<0||C.length<4){const z=cnt.findIndex(v=>!v);if(z<0||C.length<2)break;C.splice(z,1);continue}const w=cnt[A]+cnt[B]||1;C[A]=C[A].map((v,q)=>(v*cnt[A]+C[B][q]*cnt[B])/w);C.splice(B,1)}
  /* tidy lonely squares, but keep strong details such as eyes */
  for(let t=0;t<2;t++){const o=id.slice();for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,m={};let same=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const X=x+a,Y=y+b;if(X<0||Y<0||X>=N||Y>=N)continue;const c=o[Y*N+X];m[c]=(m[c]||0)+1;if(c===o[i])same++}const[b,v]=Object.entries(m).sort((p,q)=>q[1]-p[1])[0];if(same<=1&&v>=3&&d2(C[b],C[o[i]])<1900)id[i]=+b}}
  /* the outlines from the colouring page, as one dark colour */
  let ink=-1;if(lines){const f=lines.width/src.width,b=shrink(lines,x*f,y*f,s*f,N*4),W=N*4;ink=C.length;C.push([12,0,0]);for(let Y=0;Y<N;Y++)for(let X=0;X<N;X++){let k=0;for(let q=0;q<16;q++){const i=((Y*4+(q>>2))*W+X*4+(q&3))*4;k+=255-b[i]}if(k>16*255*.24){id[Y*N+X]=ink;rgb[Y*N+X]=[43,42,51]}}}
  const T=C.map(()=>[0,0,0,0]);for(let i=0;i<n;i++){const q=T[id[i]];for(let j=0;j<3;j++)q[j]+=rgb[i][j];q[3]++}
  const ord=T.map((_,i)=>i).filter(i=>T[i][3]).sort((a,b)=>T[b][3]-T[a][3]);const pos=[];ord.forEach((c,i)=>pos[c]=i);
  return{pal:ord.map(i=>{const c=T[i].slice(0,3).map(v=>v/T[i][3]);return{c:hex(c),say:word(...c)}}),g:[...id].map(v=>(pos[v]+1).toString(36)).join('')}}
/* small store on this device: finished squares, and one photo handed over by the main page */
const db=()=>new Promise((y,n)=>{const r=indexedDB.open('crayon-club',1);r.onupgradeneeded=()=>{r.result.createObjectStore('pics',{keyPath:'id'});r.result.createObjectStore('inbox')};r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const run=async(s,m,fn)=>{const d=await db();try{return await new Promise((y,n)=>{const t=d.transaction(s,m),q=fn(t.objectStore(s));t.oncomplete=()=>y(q&&q.result);t.onerror=t.onabort=()=>n(t.error)})}finally{d.close()}};
return{make,all:()=>run('pics','readonly',s=>s.getAll()),save:p=>run('pics','readwrite',s=>s.put(p)),remove:id=>run('pics','readwrite',s=>s.delete(id)),inbox:async()=>{const b=await run('inbox','readonly',s=>s.get(1));if(b)await run('inbox','readwrite',s=>s.delete(1));return b}}})();
