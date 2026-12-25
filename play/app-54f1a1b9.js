(()=>{'use strict';
const $=s=>document.querySelector(s),P=window.PICS,INK='#2b2a33',KEY='tabt-crayon-2';
const WORLDS=[['Animals','#e8873a'],['Sea','#2f7fd6'],['Go','#e8473f'],['Yummy','#d4608a'],['Garden','#4a9a43'],['Wow','#8c5cc4'],['My photos','#2c4a86']];
/* prizes: what flies off the finger */
const FX=[['star',2,'Star trail'],['rainbow',5,'Rainbow trail'],['bubble',9,'Bubble trail'],['heart',14,'Heart trail'],['flower',20,'Flower trail']];
const MODES=[['num','1 2 3','Numbers'],['abt','\u0627 \u0628 \u062A','Alif Ba Ta']];
const LEVELS=[[40,'Bigger','1,600 squares'],[48,'Small','2,304 squares'],[64,'Tiny','4,096 squares']];
const MINE='My photos',ABT=['\u0627','\u0628','\u062A','\u062B','\u062C','\u062D','\u062E','\u062F','\u0630','\u0631','\u0632','\u0633','\u0634','\u0635','\u0636'];
const BR=[0,23,46];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- saved progress ---------- */
const OPT={mode:'num',voice:1,music:1,level:0,brush:1,trail:''};
let st={fill:{},done:{},opt:{...OPT},world:'Animals'};
try{let o=JSON.parse(localStorage.getItem(KEY)||'null');
  if(!o){const q=JSON.parse(localStorage.getItem('tabt-crayon-1')||'null');if(q&&q.done){o={done:q.done,opt:{voice:q.opt&&q.opt.voice,music:q.opt&&q.opt.music}};for(const k of['voice','music'])if(o.opt[k]==null)delete o.opt[k]}}
  if(o&&typeof o==='object'){st=Object.assign(st,o);st.opt=Object.assign({...OPT},o.opt||{});for(const k of['fill','done'])if(!st[k]||typeof st[k]!=='object')st[k]={}}}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const auto=()=>Math.min(innerWidth,innerHeight)>=700?64:48;
const level=()=>LEVELS.some(l=>l[0]===st.opt.level)?st.opt.level:auto();
const BASE=P.length,nDone=()=>P.filter(p=>!p.mine&&st.done[p.id]).length;
const pack=a=>{let s='';for(let i=0;i<a.length;i+=8){let b=0;for(let k=0;k<8;k++)if(a[i+k])b|=1<<k;s+=String.fromCharCode(b)}return btoa(s)};
const unpack=(t,n)=>{const a=new Uint8Array(n);try{const s=atob(t);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i>>3)>>(i&7)&1}catch(e){}return a};
const prep=p=>{for(const n in p.v){const v=p.v[n];v.n=+n;v.i=Uint8Array.from(v.g,c=>parseInt(c,36)-1);v.g=null;v.tot=v.pal.map(()=>0);v.i.forEach(c=>v.tot[c]++)}return p};P.forEach(prep);
const gridOf=p=>{const f=st.fill[p.id],n=f?f.n:st.done[p.id]>1?st.done[p.id]:level();return p.v[n]?n:64};
/* ---------- crayon texture ---------- */
const tiles={},hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(h,t,a)=>{const x=hex(h),y=hex(t);return'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*a)).join()+')'};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tile(key){
  if(tiles[key])return tiles[key];
  const [c,fx]=key.split('|'),T=256,cv=document.createElement('canvas');cv.width=cv.height=T;const g=cv.getContext('2d');seed=77;
  const wrap=f=>{for(const x of[-T,0,T])for(const y of[-T,0,T]){g.save();g.translate(x,y);f();g.restore()}};
  if(fx==='rainbow'){const R=['#e8473f','#f58a1f','#ffcb2e','#4fae4a','#2f7fd6','#8c5cc4','#f58fb0','#e8473f'];const q=g.createLinearGradient(0,0,0,T);R.forEach((r,i)=>q.addColorStop(i/7,r));g.fillStyle=q;g.fillRect(0,0,T,T)}
  else{g.fillStyle=c;g.fillRect(0,0,T,T)}
  if(fx==='spots'){g.fillStyle=mix(c,'#ffffff',.62);for(const[x,y]of[[32,32],[96,96],[160,32],[224,96],[32,160],[96,224],[160,160],[224,224]]){g.beginPath();g.arc(x,y,17,0,7);g.fill()}}
  if(fx==='stripes'){g.strokeStyle=mix(c,'#ffffff',.55);g.lineWidth=22;wrap(()=>{for(let i=-4;i<8;i++){g.beginPath();g.moveTo(i*64,-10);g.lineTo(i*64+T+20,T+10);g.stroke()}})}
  if(fx==='stars'){g.fillStyle=mix(c,'#ffffff',.7);for(const[x,y,r]of[[60,56,26],[188,120,30],[70,200,20],[200,226,18],[140,30,14]])starPath(g,x,y,r),g.fill()}
  g.lineCap='round';
  for(let i=0;i<150;i++){const x=rnd()*T,y=rnd()*T,l=30+rnd()*90,w=1+rnd()*3.4,d=rnd()<.62;g.globalAlpha=.05+rnd()*.11;g.strokeStyle=d?'#fff':'#000';g.lineWidth=w;const k=(rnd()-.5)*12;wrap(()=>{g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5+k,y-l*.42,x+l,y-l*.8);g.stroke()})}
  g.globalAlpha=1;
  if(fx==='glitter')for(let i=0;i<90;i++){g.fillStyle=['#fff','#fff7c9',mix(c,'#ffffff',.6),mix(c,'#000000',.25)][i%4];const r=1.5+rnd()*4.5;starPath(g,8+rnd()*(T-16),8+rnd()*(T-16),r,4,.35);g.fill()}
  return tiles[key]=cv;
}
function starPath(g,x,y,r,n=5,k=.48){g.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,q=i%2?r*k:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}

/* ---------- drawing the squares ---------- */
const TINT={};
const tint=c=>TINT[c]||(TINT[c]=(()=>{const[r,g,b]=hex(c),L=.3*r+.59*g+.11*b,k=Math.round(255-(255-L)*.27);return`rgb(${k},${k},${Math.min(255,k+3)})`})());
function pats(g,v,k,ox,oy){return v.pal.map(q=>{const t=g.createPattern(tile(q.c),'repeat');if(t.setTransform)t.setTransform(new DOMMatrix([k,0,0,k,ox,oy]));return t})}
/* small picture: filled squares in colour, the rest a pale grey ghost */
function small(g,W,v,on){const n=v.n,pt=pats(g,v,W/1000,0,0),e=i=>Math.round(i*W/n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,c=v.i[i];g.fillStyle=on(i)?pt[c]:tint(v.pal[c].c);g.fillRect(e(x),e(y),e(x+1)-e(x),e(y+1)-e(y))}}
function thumb(cv,p,size){const d=Math.min(2,devicePixelRatio||1),v=p.v[gridOf(p)],f=st.fill[p.id],a=f?unpack(f.b,v.n*v.n):null;cv.width=cv.height=Math.round(size*d);small(cv.getContext('2d'),cv.width,v,a?i=>a[i]:()=>!!st.done[p.id])}
const STAR='<svg class="star" viewBox="0 0 64 64"><path d="M32 4l8.6 17.6 19.4 2.7-14 13.7 3.3 19.3L32 48.2 14.7 57.300l3.300-19.300-14-13.700 19.400-2.700Z" fill="#ffcb2e" stroke="#2b2a33" stroke-width="4" stroke-linejoin="round"/><path d="M25 31v3M39 31v3M26 39q6 5 12 0" fill="none" stroke="#2b2a33" stroke-width="3.500" stroke-linecap="round"/></svg>';
/* ---------- sound ---------- */
let ac,master,mus,vbuf,mbuf,mnode,vnode,loading;
const SP={"1":[0.1,0.58],"2":[0.88,0.599],"3":[1.679,0.567],"4":[2.446,0.517],"5":[3.163,0.512],"6":[3.875,0.736],"red":[4.811,0.385],"orange":[5.396,0.7],"yellow":[6.296,0.602],"green":[7.098,0.574],"blue":[7.872,0.429],"purple":[8.501,0.634],"pink":[9.335,0.512],"brown":[10.047,0.553],"grey":[10.8,0.575],"great":[11.575,0.977],"wow":[12.752,1.761],"did":[14.713,0.738],"pick":[15.651,0.84]};
function audio(){
  if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ac=new A()}catch(e){return}
    master=ac.createGain();master.connect(ac.destination);mus=ac.createGain();mus.gain.value=.16;mus.connect(master)}
  if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{});
  if(!loading){loading=1;const get=(u,f)=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>ac.decodeAudioData(b,y,n))).then(f).catch(()=>{});
    get('voice.mp3',b=>vbuf=b);get('music.mp3',b=>{mbuf=b;music()})}
}
function music(){if(!ac||!mbuf)return;if(st.opt.music&&!mnode){mnode=ac.createBufferSource();mnode.buffer=mbuf;mnode.loop=true;mnode.loopStart=.03;mnode.loopEnd=Math.min(mbuf.duration-.02,20.87+.03);mnode.connect(mus);mnode.start()}else if(!st.opt.music&&mnode){mnode.stop();mnode=null}}
function say(...k){if(!ac||!vbuf||!st.opt.voice)return;if(vnode)vnode.forEach(n=>{try{n.stop()}catch(e){}});vnode=[];let t=ac.currentTime+.02;mus.gain.setTargetAtTime(.06,t,.05);for(const q of k){const s=SP[q];if(!s)continue;const n=ac.createBufferSource();n.buffer=vbuf;n.connect(master);n.start(t,s[0]+.025,s[1]);t+=s[1]*.93;vnode.push(n)}mus.gain.setTargetAtTime(.16,t,.3)}
function tone(f,t=0,d=.3,v=.18,type='sine',to){if(!ac||ac.state!=='running')return;const T=ac.currentTime+t,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,T);if(to)o.frequency.exponentialRampToValueAtTime(to,T+d*.7);g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v,T+.008);g.gain.exponentialRampToValueAtTime(.0008,T+d);o.connect(g);g.connect(master);o.start(T);o.stop(T+d+.02)}
const SC=[261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880,1046.5];
const bell=(f,t=0,v=.16)=>{tone(f,t,.7,v);tone(f*3.01,t,.18,v*.3)};
let lastPop=0;const snd={pop:n=>{const t=performance.now();if(t-lastPop<62)return;lastPop=t;const f=SC[n%SC.length];tone(f,0,.16,.13,'triangle');tone(f*2,0,.09,.04)},no:()=>tone(240,0,.2,.1,'sine',190),pick:()=>tone(520,0,.09,.12,'triangle',700),colour:()=>[0,2,4].forEach((k,i)=>bell(SC[k+3],i*.09)),win:()=>[3,4,5,7,8,10].forEach((k,i)=>bell(SC[k],i*.11,.2)),tap:()=>tone(420,0,.08,.1,'triangle',560)};
for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,audio,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})});

/* ---------- home ---------- */
const wall=$('#wall'),TAPES=['#f7b733','#f58fb0','#8bc34a','#7fa8e8','#f5925a'];
function home(){
  keep();cur=null;hand(false);$('#paint').hidden=true;$('#done').hidden=true;$('#home').hidden=false;document.body.className='';
  $('#score').innerHTML=STAR.replace(' class="star"','')+nDone()+'<span style="opacity:.65">of '+BASE+'</span>';
  $('#worlds').innerHTML='';
  for(const[w,c]of WORLDS){const b=document.createElement('button');b.textContent=w;b.style.setProperty('--w',c);b.setAttribute('aria-pressed',w===st.world);b.onclick=()=>{st.world=w;store();snd.tap();home();$('#home').scrollTop=0};$('#worlds').append(b);if(w===st.world)requestAnimationFrame(()=>{const n=$('#worlds');n.scrollLeft=b.offsetLeft-n.offsetLeft-(n.clientWidth-b.offsetWidth)/2})}
  wall.innerHTML='';
  if(st.world===MINE){const b=document.createElement('button');b.className='pic add';b.style.cssText='--r:-1.2deg;--t:#f7b733;--tr:-4deg';b.innerHTML='<span><svg viewBox="0 0 96 96"><path d="M34 26l6-9h16l6 9h18a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8Z" fill="#fff" stroke="#2b2a33" stroke-width="6" stroke-linejoin="round"/><path d="M48 38v28M34 52h28" stroke="#2f7fd6" stroke-width="8" stroke-linecap="round"/></svg></span><b>Add a photo</b>';b.onclick=()=>{snd.tap();$('#file').click()};wall.append(b)}
  P.filter(p=>p.world===st.world).forEach((p,i)=>{
    const b=document.createElement('button'),f=st.fill[p.id],q=f?f.k/(f.n*f.n):0;b.className='pic';b.dataset.id=p.id;b.style.cssText=`--r:${[-1.6,1.3,-.8,1.8,-1.2,.9][i%6]}deg;--t:${TAPES[(i*2+1)%5]};--tr:${[-5,4,-2,6][i%4]}deg`;
    b.innerHTML='<canvas></canvas>'+(st.done[p.id]&&!q?STAR:q?`<span class="bar"><i style="width:${Math.max(4,q*100)}%"></i></span>`:'')+`<b></b>`;
    b.querySelector('b').textContent=p.name;b.setAttribute('aria-label',p.name+(q?', started':st.done[p.id]?', finished':''));
    b.onclick=()=>open(p);wall.append(b);thumb(b.firstChild,p,300)});
}
/* ---------- painting ---------- */
const cv=$('#c'),ctx=cv.getContext('2d'),layer=document.createElement('canvas'),lg=layer.getContext('2d');
let cur=null,V=null,N=64,on=null,left=[],nleft=0,finished=false,size=600,D=1,z=1,ox=0,oy=0,glide=null,dirty=true,pt=null,spr=[];
let pops=new Map(),flash=null,wave=-1,bounce=0,raf=0,idle=0,lastC=-1,cheer=0,run=0,saveT=0;
const ptr=new Map();let pinch=null;
function keep(){clearTimeout(saveT);saveT=0;if(!cur||finished||!on)return;const k=N*N-nleft;if(k)st.fill[cur.id]={n:N,k,b:pack(on)};else delete st.fill[cur.id];store()}
const later=()=>{if(!saveT)saveT=setTimeout(keep,700)};
function open(p,again){
  cur=p;if(again){delete st.fill[p.id];if(st.done[p.id])st.done[p.id]=1}
  N=again?level():gridOf(p);V=p.v[N];const f=st.fill[p.id];finished=!again&&!f&&!!st.done[p.id];
  on=f?unpack(f.b,N*N):new Uint8Array(N*N).fill(finished?1:0);left=V.pal.map(()=>0);nleft=0;for(let i=0;i<N*N;i++)if(!on[i]){left[V.i[i]]++;nleft++}
  z=1;ox=oy=0;glide=null;pops.clear();flash=null;wave=-1;bounce=0;lastC=-1;run=0;ptr.clear();pinch=null;cheer=Math.floor((1-nleft/(N*N))*4);
  $('#home').hidden=true;$('#paint').hidden=false;$('#done').hidden=!finished;document.body.className=finished?'done':'free';cv.setAttribute('aria-label',p.name+'. Tap or sweep over the squares to colour them.');
  crayons();tools();prog();fit();idle=performance.now();hand(false);
  if(!finished&&nleft===N*N)setTimeout(()=>{if(cur===p&&nleft===N*N)hand(true)},900);
  if(!finished&&!nleft)finish();
}
function crayonSVG(c,txt,k){const d=mix(c,'#000000',.24),l=mix(c,'#ffffff',.35),w=c==='#ffffff'?'#eef2f4':c,dk=c==='#2b2a33';
  return`<svg viewBox="0 0 80 150" preserveAspectRatio="none"><path d="M31 6h18l13 34H18Z" fill="${w}" stroke="#2b2a33" stroke-width="4" stroke-linejoin="round"/><path d="M36 11h5l-7 26h-8Z" fill="${l}"/><rect x="8" y="38" width="64" height="118" rx="7" fill="${w}" stroke="#2b2a33" stroke-width="4"/><rect x="8" y="52" width="64" height="70" fill="${c==='#ffffff'?'#fff':mix(c,'#ffffff',dk?.25:.18)}" stroke="#2b2a33" stroke-width="3"/><path d="M8 59h64M8 115h64" stroke="${d}" stroke-width="4"/>${txt?`<circle cx="40" cy="87" r="23" fill="#fff"/><text x="40" y="${k==='abt'?96:99}" font-family='Baloo,"Geeza Pro",sans-serif' font-weight="800" font-size="${k==='abt'?32:36}" text-anchor="middle" fill="#2b2a33">${txt}</text>`:c==='#ffffff'?'<path d="M28 98 44 76l12 9-14 19H31Z" fill="#f58fb0" stroke="#2b2a33" stroke-width="3" stroke-linejoin="round"/>':''}</svg>`}

const sign=i=>st.opt.mode==='abt'?ABT[i]:i+1;
const TICK='<svg class="tick" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#fff" stroke="#2b2a33" stroke-width="3"/><path d="m14 25 7 7 14-16" fill="none" stroke="#2c8a3e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* the crayons are a key: they pop up as their squares fill. Tap one to see where it still goes */
function crayons(){
  const box=$('#box');box.innerHTML='';box.classList.toggle('many',V.pal.length>9);
  V.pal.forEach((c,i)=>{const b=document.createElement('button'),ok=!left[i];b.className='cr'+(ok?' ok':'');
    b.setAttribute('aria-label',`${i+1}${c.say?', '+c.say:''}${ok?', all done':', show me where'}`);
    b.innerHTML=crayonSVG(c.c==='#ffffff'?'#fefefe':c.c,sign(i),st.opt.mode)+(ok?TICK:'');
    const go=e=>{e.preventDefault();if(finished||!cur)return;idle=performance.now();hand(false);if(!left[i]){b.classList.remove('glad');void b.offsetWidth;b.classList.add('glad');snd.tap();return}flash={c:i,t:performance.now()};snd.pick();if(c.say)say(c.say);kick()};
    b.addEventListener('pointerdown',go);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')go(e)});box.append(b)});
}
function lift(c){if(c===lastC)return;const b=$('#box').children;if(b[lastC])b[lastC].classList.remove('up');if(b[c]&&left[c])b[c].classList.add('up');lastC=c}
function prog(){$('#prog i').style.width=(1-nleft/(N*N))*100+'%'}
function tools(){
  const b=$('#fxbar'),L=FX.filter(f=>nDone()>=f[1]);b.innerHTML='';b.hidden=finished;
  [['One square',7],['Finger brush',17],['Big brush',30]].forEach(([nm,r],i)=>{const q=document.createElement('button');q.setAttribute('aria-label',nm);q.setAttribute('aria-pressed',st.opt.brush===i);q.innerHTML=`<svg viewBox="0 0 80 80">${i?`<circle cx="40" cy="40" r="${r}" fill="#2c4a86"/>`:'<rect x="32" y="32" width="16" height="16" rx="2" fill="#2c4a86"/>'}</svg>`;q.onclick=()=>{st.opt.brush=i;store();snd.pick();tools()};b.append(q)});
  if(L.length){if(!L.some(f=>f[0]===st.opt.trail))st.opt.trail='';const q=document.createElement('button');q.setAttribute('aria-label','Change the finger trail');q.className='wand';q.innerHTML='<canvas width="120" height="120"></canvas>';const g=q.firstChild.getContext('2d'),t=st.opt.trail;
    if(t){const C=['#e8473f','#2f7fd6','#f58a1f'];[[42,46,26],[82,60,20],[52,88,17]].forEach(([x,y,r],i)=>{g.save();g.translate(x,y);g.fillStyle=t==='star'?'#f5b400':t==='heart'?'#e8473f':t==='bubble'?'#2f7fd6':t==='flower'?'#d4608a':C[i];shape(g,t,r);g.restore()})}
    else{g.strokeStyle='#9fb2be';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(34,86);g.lineTo(86,34);g.stroke()}
    q.onclick=()=>{const all=[''].concat(L.map(f=>f[0]));st.opt.trail=all[(all.indexOf(st.opt.trail)+1)%all.length];store();snd.pick();const r=q.getBoundingClientRect();tools();trail(r.left+r.width/2,r.top+r.height/2,'#f58a1f',8)};b.append(q)}
}
function fit(){
  if(!cur)return;const e=$('#paint'),cs=getComputedStyle(e),land=innerWidth>innerHeight,phone=innerWidth<=600;
  const box=$('#box').getBoundingClientRect();let w,h;
  if(land){w=innerWidth-parseFloat(cs.paddingLeft)-92-box.width-24;h=innerHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-24}
  else{w=innerWidth-(phone?20:56);h=innerHeight-parseFloat(cs.paddingTop)-box.height-(phone?66:90)}
  const old=size;D=Math.min(phone||Math.min(innerWidth,innerHeight)<=600?3:2,devicePixelRatio||1);
  size=Math.max(180,Math.min(w,h)-24);size=Math.floor(size*D/N)*N/D;cv.style.width=cv.style.height=size+'px';cv.width=cv.height=layer.width=layer.height=Math.round(size*D);
  ox*=size/old;oy*=size/old;clamp();dirty=true;fly.width=innerWidth*D;fly.height=innerHeight*D;kick();
}
function clamp(){z=Math.min(5,Math.max(1,z));ox=Math.min(0,Math.max(size*(1-z),ox));oy=Math.min(0,Math.max(size*(1-z),oy))}
const X=i=>Math.round((ox+i*size*z/N)*D),Y=i=>Math.round((oy+i*size*z/N)*D);
/* one stamp per number, so thousands of squares stay quick */
function stamps(){
  const w=Math.max(2,Math.round(size*z/N*D)),css=w/D;
  spr=V.pal.map((q,i)=>{const c=document.createElement('canvas');c.width=c.height=w;const g=c.getContext('2d');g.fillStyle=tint(q.c);g.fillRect(0,0,w,w);const b=Math.max(1,Math.round(w/22));g.fillStyle='rgba(70,95,112,.30)';g.fillRect(w-b,0,b,w);g.fillRect(0,w-b,w,b);
    if(css>=5){g.fillStyle='#2f3f4c';g.textAlign='center';g.textBaseline='middle';const a=st.opt.mode==='abt';g.font=(a?'700 ':'800 ')+w*(a?.74:i>8?.57:.72)+'px Baloo,"Geeza Pro","Noto Naskh Arabic",sans-serif';g.fillText(sign(i),(w-b)/2,(w-b)/2+(a?-w*.04:w*.05))}return c});
}
function put(g,i){const x=i%N,y=(i-x)/N,a=X(x),b=Y(y),w=X(x+1)-a,h=Y(y+1)-b;if(a+w<0||b+h<0||a>layer.width||b>layer.height)return;const c=V.i[i];if(on[i]){g.fillStyle=pt[c];g.fillRect(a,b,w,h)}else g.drawImage(spr[c],a,b,w,h)}
function rebuild(){dirty=false;$('#hint').classList.toggle('out',z>1.05);pt=pats(lg,V,size*D*z/1000,ox*D,oy*D);stamps();for(let i=0;i<N*N;i++)put(lg,i)}
/* one loop, asleep when nothing moves */
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
let last=0,nap=0;
function frame(now){
  raf=0;const dt=Math.min(50,now-last||16);last=now;let busy=false;
  if(cur){
    if(glide){glide.t=Math.min(1,glide.t+dt/420);const e=1-Math.pow(1-glide.t,3);z=glide.z0+(glide.z1-glide.z0)*e;ox=glide.x0+(glide.x1-glide.x0)*e;oy=glide.y0+(glide.y1-glide.y0)*e;clamp();if(glide.t>=1)glide=null;dirty=true;busy=true}
    if(dirty)rebuild();
    const W=cv.width,c=size*z/N*D;ctx.setTransform(1,0,0,1,0,0);
    if(bounce>0){bounce=Math.max(0,bounce-dt/1500);const q=1-bounce,k=1+Math.sin(q*Math.PI*5)*.035*bounce+.03*bounce;ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,W,W);ctx.translate(W/2,W/2);ctx.rotate(Math.sin(q*Math.PI*6)*.025*bounce);ctx.scale(k,k);ctx.translate(-W/2,-W/2);busy=true}
    ctx.drawImage(layer,0,0);
    for(const[i,t]of pops){const q=(now-t)/260;if(q>=1){pops.delete(i);continue}const x=i%N,y=(i-x)/N,g=Math.sin(Math.max(0,q)*Math.PI)*.34*c;ctx.fillStyle=mix(V.pal[V.i[i]].c,'#ffffff',.35*(1-Math.max(0,q)));ctx.fillRect(X(x)-g,Y(y)-g,c+2*g,c+2*g);busy=true}
    if(flash){const q=(now-flash.t)/2200;if(q>=1||!left[flash.c])flash=null;else{ctx.globalAlpha=reduce?.8:.5+.45*Math.cos(q*Math.PI*8);ctx.fillStyle=V.pal[flash.c].c==='#ffffff'?'#ffcb2e':V.pal[flash.c].c;for(let i=0;i<N*N;i++)if(!on[i]&&V.i[i]===flash.c){const x=i%N,y=(i-x)/N;ctx.fillRect(X(x),Y(y),X(x+1)-X(x),Y(y+1)-Y(y))}ctx.globalAlpha=1;busy=true}}
    if(!finished&&nleft&&nleft<=30){let k=0;ctx.strokeStyle='#e8473f';ctx.lineWidth=3*D;for(let i=0;i<N*N&&k<12;i++)if(!on[i]){k++;const x=i%N,y=(i-x)/N,r=c*.9+(9+(reduce?0:4*Math.sin(now/170+i)))*D;ctx.beginPath();ctx.arc((X(x)+X(x+1))/2,(Y(y)+Y(y+1))/2,r,0,7);ctx.stroke()}busy=true}
    if(wave>=0){wave+=dt/900;if(wave>1.25)wave=-1;else{for(let i=0;i<N*N;i++){const x=i%N,y=(i-x)/N,q=1-Math.abs((x+y)/(2*N)-wave)/.09;if(q>0){ctx.fillStyle=`rgba(255,255,255,${.75*q})`;ctx.fillRect(X(x),Y(y),X(x+1)-X(x),Y(y+1)-Y(y))}}busy=true}}
    if(!finished&&!document.hidden&&!busy&&!ptr.size){if(now-idle>12000){idle=now;hand(true)}clearTimeout(nap);nap=setTimeout(kick,1500)}
  }
  if(parts.length){sparks(dt);busy=true}
  if(busy)kick();
}
/* a finger shows the sweep when nothing has happened for a while */
function hand(show){const h=$('#hand');if(!show||!cur||finished||!nleft||!$('#parents').hidden||!$('#gift').hidden){h.hidden=true;return}
  let i;const s=spot();i=s?s.i:0;const u=size*z/N,x=ox+(i%N+.5)*u,y=oy+(Math.floor(i/N)+.5)*u;if(x<0||y<0||x>size||y>size){h.hidden=true;return}
  h.style.left=Math.min(size-70,Math.max(50,x))+'px';h.style.top=Math.min(size-60,Math.max(20,y))+'px';h.hidden=false}
/* the middle of the busiest patch that still needs colour */
function spot(){let best=null;const B=8,m=Math.ceil(N/B),t=new Int32Array(m*m),f=new Int32Array(m*m).fill(-1);for(let i=0;i<N*N;i++)if(!on[i]){const x=i%N,y=(i-x)/N,k=Math.floor(y/B)*m+Math.floor(x/B);t[k]++;if(f[k]<0||t[k]%7===0)f[k]=i}t.forEach((v,k)=>{if(v&&(!best||v>best.v))best={v,i:f[k]}});return best}
function zoomTo(k,i){const u=size/N,x=(i%N+.5)*u,y=(Math.floor(i/N)+.5)*u,cl=v=>Math.min(0,Math.max(size*(1-k),v));glide={t:0,z0:z,z1:k,x0:ox,y0:oy,x1:cl(size/2-x*k),y1:cl(size/2-y*k)};kick()}
$('#hint').onclick=()=>{snd.tap();if(!cur||finished)return;hand(false);idle=performance.now();if(z>1.05)zoomTo(1,0);else{const s=spot();if(s)zoomTo(size/N*2.4>26?2.4:Math.min(4,26*N/size),s.i)}};
/* ---------- fingers ---------- */
const loc=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*size/r.width,(e.clientY-r.top)*size/r.height]};
/* colour every square under the finger between two points */
function sweep(x0,y0,x1,y1,cx,cy){
  const u=size*z/N,b=st.opt.brush,R=b?Math.max(BR[b]/u,b*.95):0,ax=(x0-ox)/u,ay=(y0-oy)/u,bx=(x1-ox)/u,by=(y1-oy)/u,L=Math.hypot(bx-ax,by-ay),steps=Math.max(1,Math.ceil(L/Math.max(.45,R*.5))),now=performance.now();let hit=0,hc=-1;
  for(let s=0;s<=steps;s++){const px=ax+(bx-ax)*s/steps,py=ay+(by-ay)*s/steps,fx=Math.floor(px),fy=Math.floor(py),r=Math.ceil(R);
    for(let y=fy-r;y<=fy+r;y++)for(let x=fx-r;x<=fx+r;x++){if(x<0||y<0||x>=N||y>=N)continue;if(R&&(x+.5-px)**2+(y+.5-py)**2>R*R&&!(x===fx&&y===fy))continue;
      const i=y*N+x;if(on[i])continue;on[i]=1;hit++;const c=V.i[i];left[c]--;nleft--;if(x===fx&&y===fy||hc<0)hc=c;if(!dirty)put(lg,i);if(!reduce&&pops.size<500)pops.set(i,now);if(!left[c])colourDone(c)}}
  if(hit){run=Math.min(10,run+.34);snd.pop(Math.floor(run)%11);lift(hc);trail(cx,cy,V.pal[hc].c,hit>2?3:2);prog();later();const q=Math.floor((1-nleft/(N*N))*4);if(q>cheer&&nleft){cheer=q;snd.colour();if(q===2){const p=cur;setTimeout(()=>{if(cur===p)say('great')},250)};burst(cx,cy,22,V.pal.map(p=>p.c))}
    if(!nleft)finish();kick()}
  return hit}
function colourDone(c){if(!nleft)return;const b=$('#box').children[c];if(!b)return;b.className='cr ok glad';b.insertAdjacentHTML('beforeend',TICK);b.setAttribute('aria-label',`${c+1}, all done`);snd.colour();const w=V.pal[c].say,p=cur;if(w)setTimeout(()=>{if(cur===p&&!finished)say(w)},200)}
cv.addEventListener('pointerdown',e=>{if(!cur||(e.button&&e.button>0))return;e.preventDefault();hand(false);idle=performance.now();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const[x,y]=loc(e);ptr.set(e.pointerId,{x,y});
  if(finished){const u=size/N,i=Math.floor(y/u)*N+Math.floor(x/u),c=V.i[i];if(c!=null){bell(SC[c%SC.length],0,.2);trail(e.clientX,e.clientY,V.pal[c].c,9)}return}
  if(ptr.size===2){const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,z,ox,oy,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,go:z>1.02};if(pinch.go)return}
  if(pinch&&pinch.go)return;run=0;if(!sweep(x,y,x,y,e.clientX,e.clientY)){snd.tap();burst(e.clientX,e.clientY,3,['#cfd8de'])}});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p||!cur)return;idle=performance.now();
  if(finished){const[x,y]=loc(e),u=size/N,i=Math.floor(y/u)*N+Math.floor(x/u);p.x=x;p.y=y;if(x>=0&&y>=0&&x<size&&y<size&&V.i[i]!==p.c){p.c=V.i[i];bell(SC[p.c%SC.length],0,.14);trail(e.clientX,e.clientY,V.pal[p.c].c,3)}return}
  if(pinch&&ptr.size===2){const[x,y]=loc(e),was=[p.x,p.y];p.x=x;p.y=y;const[a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,k=d/pinch.d;
    if(!pinch.go&&k>1.28&&d-pinch.d>40){pinch.go=true;pinch.d=d;pinch.mx=(a.x+b.x)/2;pinch.my=(a.y+b.y)/2}
    if(pinch.go){glide=null;const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;z=Math.min(5,Math.max(1,pinch.z*d/pinch.d));const r=z/pinch.z;ox=mx-(pinch.mx-pinch.ox)*r;oy=my-(pinch.my-pinch.oy)*r;clamp();dirty=true;kick();return}
    sweep(was[0],was[1],x,y,e.clientX,e.clientY);return}
  if(pinch&&pinch.go){const[x,y]=loc(e);p.x=x;p.y=y;return}
  const L=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of L.length?L:[e]){if(finished)break;const[x,y]=loc(q);sweep(p.x,p.y,x,y,q.clientX,q.clientY);p.x=x;p.y=y}});
function lost(e){if(!ptr.delete(e.pointerId))return;if(ptr.size<2&&pinch&&!pinch.go)pinch=null;if(!ptr.size){pinch=null;if(cur&&!finished){keep();roam()}}}
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,lost);
/* zoomed in and this part is finished? glide to the next part */
function roam(){if(z<=1.05||!nleft||glide)return;const u=size*z/N;for(let i=0;i<N*N;i++)if(!on[i]){const x=ox+(i%N+.5)*u,y=oy+(Math.floor(i/N)+.5)*u;if(x>0&&y>0&&x<size&&y<size)return}const s=spot();if(s)zoomTo(z,s.i)}
function finish(){
  const p=cur,first=!st.done[p.id];finished=true;clearTimeout(saveT);saveT=0;hand(false);st.done[p.id]=N;delete st.fill[p.id];store();document.body.className='done';$('#fxbar').hidden=true;if(z>1)zoomTo(1,0);
  setTimeout(()=>{if(cur!==p||!finished)return;wave=reduce?-1:0;bounce=reduce?0:1;snd.win();rain();kick();setTimeout(()=>{if(cur===p)say(['great','wow','did'][nDone()%3])},700)},420);
  const g=first&&!p.mine&&FX.find(f=>f[1]===nDone());
  setTimeout(()=>{if(cur!==p||!finished)return;if(g)gift(g);$('#done').hidden=false},g?2700:2100);
}
function gift(f){const el=$('#gift'),c=el.querySelector('canvas'),g=c.getContext('2d');g.fillStyle=g.createPattern(tile('#8c5cc4'),'repeat');g.fillRect(0,0,440,260);const C=['#ffcb2e','#f58fb0','#8fd3f2','#a6cf3f','#f58a1f','#ffffff'];for(let i=0;i<9;i++){g.save();g.translate(50+i*42,190-i*15+Math.sin(i*1.3)*34);g.rotate(i*.5);g.fillStyle=C[i%6];shape(g,f[0],14+i*3.4);g.restore()}
  st.opt.trail=f[0];store();el.querySelector('h2').textContent='You won a '+f[2].toLowerCase()+'!';el.querySelector('p').textContent='It flies off your finger as you colour.';el.hidden=false;snd.win();el.querySelector('button').onclick=()=>{el.hidden=true;snd.tap()}}
$('#back').onclick=()=>{snd.tap();home()};
$('#next').onclick=()=>{snd.tap();const L=P.filter(p=>!st.done[p.id]&&p!==cur);let n=L.find(p=>p.world===cur.world)||L.find(p=>!p.mine)||L[0];if(!n)n=P[(P.indexOf(cur)+1)%P.length];st.world=n.world;store();open(n)};
$('#redo').onclick=()=>{snd.tap();open(cur,true)};
$('#share').onclick=()=>{snd.tap();exportPic(cur)};
/* ---------- things that fly ---------- */
const fly=$('#fly'),fg=fly.getContext('2d');let parts=[];const RB=['#e8473f','#f58a1f','#ffcb2e','#4fae4a','#2f7fd6','#8c5cc4'];let rb=0;
function shape(g,k,r){
  if(k==='star'){starPath(g,0,0,r);g.fill()}
  else if(k==='heart'){g.beginPath();g.moveTo(0,r*.9);g.bezierCurveTo(-r*1.5,-r*.1,-r*.7,-r*1.1,0,-r*.35);g.bezierCurveTo(r*.7,-r*1.1,r*1.5,-r*.1,0,r*.9);g.fill()}
  else if(k==='flower'){for(let i=0;i<5;i++){g.beginPath();g.arc(Math.cos(i*1.257)*r*.58,Math.sin(i*1.257)*r*.58,r*.42,0,7);g.fill()}g.fillStyle='#ffcb2e';g.beginPath();g.arc(0,0,r*.34,0,7);g.fill()}
  else if(k==='bubble'){g.globalAlpha*=.45;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.globalAlpha*=2;g.lineWidth=Math.max(1,r*.14);g.strokeStyle=g.fillStyle;g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(-r*.35,-r*.35,r*.2,0,7);g.fill()}
  else if(k==='rainbow'){g.beginPath();g.arc(0,0,r*.8,0,7);g.fill()}
  else g.fillRect(-r*.5,-r*.27,r,r*.55)}
function trail(x,y,c,n){if(reduce||parts.length>260)return;const k=st.opt.trail;for(let i=0;i<n;i++){const a=Math.random()*7,v=.04+Math.random()*.16;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.1,g:k==='bubble'?-.0002:.0006,l:1,d:k?.0014:.0024,r:(k?6:4)+Math.random()*(k?9:5),c:k==='rainbow'?RB[rb++%6]:k==='star'?['#ffcb2e','#f58a1f'][i%2]:k==='heart'?['#e8473f','#f58fb0'][i%2]:c==='#ffffff'?'#cfe6f2':c,k:k||'dot',a:Math.random()*7,va:.006})}kick()}
function burst(x,y,n,c){if(reduce)return;for(let i=0;i<n;i++){const a=Math.random()*7,v=.08+Math.random()*.22;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.12,g:.0007,l:1,d:.0018,r:4+Math.random()*7,c:c[i%c.length],k:i%3?'dot':'star',a,va:.01})}kick()}
function rain(){if(reduce)return;const C=cur.v[N].pal.map(c=>c.c).concat('#ffcb2e','#e8473f');for(let i=0;i<110;i++)parts.push({x:Math.random()*innerWidth,y:-20-Math.random()*innerHeight*.7,vx:(Math.random()-.5)*.1,vy:.16+Math.random()*.2,g:.00012,l:1,d:.00028,r:8+Math.random()*9,c:C[i%C.length],k:i%2?'dot':'star',a:Math.random()*7,va:(Math.random()-.5)*.012});kick()}
function sparks(dt){const d=fly.width/innerWidth;fg.setTransform(d,0,0,d,0,0);fg.clearRect(0,0,innerWidth,innerHeight);parts=parts.filter(p=>{p.l-=p.d*dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;if(p.l<=0||p.y>innerHeight+30)return false;fg.save();fg.globalAlpha=Math.min(1,p.l*2);fg.fillStyle=p.c;fg.translate(p.x,p.y);fg.rotate(p.a);shape(fg,p.k,p.r);fg.restore();return true});if(!parts.length)fg.clearRect(0,0,innerWidth,innerHeight)}
/* ---------- grown-ups corner ---------- */
const gate=$('#gate');let gt=0;const gs=e=>{if(e.type==='keydown'&&(e.repeat||(e.key!=='Enter'&&e.key!==' ')))return;clearTimeout(gt);gate.classList.add('hold');gt=setTimeout(()=>{gate.classList.remove('hold');parents()},1400)},ge=()=>{clearTimeout(gt);gate.classList.remove('hold')};
gate.addEventListener('pointerdown',gs);gate.addEventListener('keydown',gs);for(const n of['pointerup','pointerleave','pointercancel','keyup','blur'])gate.addEventListener(n,ge);
function seg(id,L,now,set){const m=$(id);m.innerHTML='';for(const[k,b,t]of L){const q=document.createElement('button');q.innerHTML=`<big>${b}</big>${t}`;q.setAttribute('aria-pressed',now()===k);q.onclick=()=>{set(k);store();seg(id,L,now,set);snd.tap()};m.append(q)}}
const small2=(c,p)=>{c.width=c.height=192;small(c.getContext('2d'),192,p.v[64],()=>true)};
let armed=0;
function parents(){
  $('#parents').hidden=false;$('#parents .card').scrollTop=0;seg('#lvl',LEVELS,level,k=>st.opt.level=k);seg('#mode',MODES,()=>st.opt.mode,k=>st.opt.mode=k);
  for(const[id,k]of[['oVoice','voice'],['oMusic','music']]){const c=$('#'+id);c.checked=!!st.opt[k];c.onchange=()=>{st.opt[k]=c.checked?1:0;store();if(k==='music')music()}}
  const g=$('#gal'),L=P.filter(p=>st.done[p.id]&&!st.fill[p.id]);g.innerHTML=L.length?'':'<p class="note" style="grid-column:1/-1">Finished pictures appear here, ready to save or share.</p>';
  for(const p of L){const b=document.createElement('button');b.innerHTML='<canvas></canvas>Save '+p.name.toLowerCase();thumb(b.firstChild,p,130);b.onclick=()=>exportPic(p);g.append(b)}
  const h=$('#mine'),M=P.filter(p=>p.mine);h.innerHTML=M.length?'':'<p class="note" style="grid-column:1/-1">Photos you add appear here, so you can delete them.</p>';
  for(const p of M){const b=document.createElement('button');let sure=0;b.innerHTML='<canvas></canvas><span></span>';b.lastChild.textContent='Delete '+p.name.toLowerCase();small2(b.firstChild,p);b.onclick=async()=>{if(!sure){sure=1;b.lastChild.textContent='Tap again to delete';b.classList.add('sure');return}try{await PIXEL.remove(p.id)}catch(e){}P.splice(P.indexOf(p),1);delete st.fill[p.id];delete st.done[p.id];store();b.remove()};h.append(b)}
  armed=0;$('#reset').textContent='Clear all colouring';$('#pclose').focus({preventScroll:true});
  if(installed())$('#inst').textContent='Already installed. It works without internet.';
}
$('#pclose').onclick=()=>{$('#parents').hidden=true;home()};$('#parents').onclick=e=>{if(e.target.id==='parents')$('#pclose').onclick()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#parents').hidden)$('#pclose').onclick()});
$('#reset').onclick=()=>{if(!armed){armed=1;$('#reset').textContent='Tap again to clear everything';setTimeout(()=>{if(armed){armed=0;$('#reset').textContent='Clear all colouring'}},4000);return}armed=0;st.fill={};st.done={};st.opt.trail='';store();parents();$('#reset').textContent='All cleared'};
function exportPic(p){const c=document.createElement('canvas');c.width=1600;c.height=1760;const g=c.getContext('2d'),w=document.createElement('canvas');w.width=w.height=1480;small(w.getContext('2d'),1480,p.v[gridOf(p)],()=>true);g.fillStyle='#fffdf8';g.fillRect(0,0,1600,1760);g.drawImage(w,60,60);g.strokeStyle=INK;g.lineWidth=9;g.strokeRect(60,60,1480,1480);g.fillStyle=INK;g.font='800 92px Baloo,sans-serif';g.textAlign='center';g.fillText(p.name,800,1665);
  c.toBlob(async b=>{const n='crayon-club-'+p.id+'.png';try{const f=new File([b],n,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)},'image/png')}
/* ---------- install on phones, tablets and computers ---------- */
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),AND=/Android/.test(UA),INAPP=/FBAN|FBAV|Instagram|TikTok|musical_ly|Bytedance|Line\/|Pinterest/i.test(UA);
const installed=()=>matchMedia('(display-mode:standalone)').matches||!!navigator.standalone;let ip=null;
const SHARE='<svg viewBox="0 0 48 48"><path d="M24 30V6m-8 7 8-8 8 8M15 20h-5v22h28V20h-5" fill="none" stroke="#2f7fd6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',PLUS='<svg viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="32" rx="7" fill="none" stroke="#2b2a33" stroke-width="4"/><path d="M24 17v14M17 24h14" stroke="#2b2a33" stroke-width="4" stroke-linecap="round"/></svg>',DOTS='<svg viewBox="0 0 48 48"><g fill="#2b2a33"><circle cx="24" cy="10" r="4.500"/><circle cx="24" cy="24" r="4.500"/><circle cx="24" cy="38" r="4.500"/></g></svg>';
function appBtn(){const on=!installed();$('#getApp').hidden=!on;$('#instBtn').hidden=!on}
function install(){snd.tap();
  if(ip){const q=ip;ip=null;q.prompt();return}
  const L=INAPP?[[DOTS,'Tap the menu and choose <b>Open in '+(IOS?'Safari':'Chrome')+'</b>, or open <b>letscolourme.com/play</b> there'],['','Then tap <b>Install</b> again']]
    :IOS?[[SHARE,'Tap the <b>Share</b> button. If you cannot see it, tap the <b>\u2022\u2022\u2022</b> button first'],[PLUS,'Scroll down and tap <b>Add to Home Screen</b>'],['','Tap <b>Add</b>. Crayon Club is now on your Home Screen']]
    :AND?[[DOTS,'Tap the browser <b>menu</b>'],[PLUS,'Tap <b>Add to Home screen</b> or <b>Install app</b>'],['','Tap <b>Install</b>']]
    :[[PLUS,'In Chrome or Edge, click the <b>install</b> icon at the end of the address bar'],['','On a phone or tablet, open <b>letscolourme.com/play</b> and tap <b>Install</b>']];
  $('#steps').innerHTML=L.map(([s,t],i)=>`<li><i>${i+1}</i><span>${t}</span>${s}</li>`).join('');$('#how').hidden=false;$('#hclose').focus({preventScroll:true})}
$('#getApp').onclick=install;$('#instBtn').onclick=install;$('#hclose').onclick=()=>{$('#how').hidden=true};$('#how').onclick=e=>{if(e.target.id==='how')$('#how').hidden=true};
addEventListener('keydown',e=>{if(e.key==='Escape')$('#how').hidden=true});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;appBtn()});addEventListener('appinstalled',()=>{ip=null;$('#getApp').hidden=$('#instBtn').hidden=true;$('#how').hidden=true});appBtn();
/* ---------- a child's own photo, turned into squares on this device ---------- */
const coming=location.hash==='#photo',ph=$('#photo'),pc=$('#pcv'),pg=pc.getContext('2d');let shot=null,lines=null,view={x:0,y:0,s:1},look=0,drag=new Map(),busyP=false;
const loadImg=b=>new Promise((y,n)=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{const k=Math.min(1,1400/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);y(c)};i.onerror=()=>{URL.revokeObjectURL(u);n(new Error('image'))};i.src=u});
const note=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(note.t);note.t=setTimeout(()=>e.hidden=true,4500)};
function limit(){const m=Math.min(shot.width,shot.height);view.s=Math.max(m/4,Math.min(m,view.s));view.x=Math.max(0,Math.min(shot.width-view.s,view.x));view.y=Math.max(0,Math.min(shot.height-view.s,view.y))}
function peek(){look=0;if(!shot)return;const r=PIXEL.make(shot,view.x,view.y,view.s,64,$('#oLines').checked?lines:null),W=pc.width,e=i=>Math.round(i*W/64);for(let i=0;i<4096;i++){const x=i%64,y=i>>6;pg.fillStyle=r.pal[parseInt(r.g[i],36)-1].c;pg.fillRect(e(x),e(y),e(x+1)-e(x),e(y+1)-e(y))}pg.fillStyle='rgba(43,42,51,.10)';for(let i=1;i<64;i++){pg.fillRect(e(i),0,1,W);pg.fillRect(0,e(i),W,1)}}
/* while moving, show the photo itself; the squares come back when the finger rests */
function move(){limit();pg.imageSmoothingEnabled=true;pg.drawImage(shot,view.x,view.y,view.s,view.s,0,0,pc.width,pc.height);clearTimeout(look);look=setTimeout(peek,130);$('#pz').value=Math.round((Math.min(shot.width,shot.height)/view.s-1)*100)}
async function photo(blob,ln,on){try{shot=await loadImg(blob);lines=ln?await loadImg(ln):null}catch(e){shot=null;note('That picture could not be opened. Please try another one.');return}
  const m=Math.min(shot.width,shot.height);view={s:m,x:(shot.width-m)/2,y:Math.max(0,(shot.height-m)*.3)};$('#linesRow').hidden=!lines;$('#oLines').checked=!!(lines&&on);ph.hidden=false;hand(false);move();$('#puse').focus({preventScroll:true})}
const shut=()=>{ph.hidden=true;shot=lines=null;clearTimeout(look);drag.clear()};
$('#file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(!/^image\//.test(f.type)&&!/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)){note('Please choose a photo or picture.');return}if(f.size>4e7){note('That picture is too big. Please choose one under 40 MB.');return}photo(f)};
$('#pshut').onclick=()=>{snd.tap();shut()};$('#oLines').onchange=peek;
$('#pz').oninput=e=>{const m=Math.min(shot.width,shot.height),cx=view.x+view.s/2,cy=view.y+view.s/2;view.s=m/(1+e.target.value/100);view.x=cx-view.s/2;view.y=cy-view.s/2;move()};
pc.addEventListener('pointerdown',e=>{if(!shot)return;e.preventDefault();try{pc.setPointerCapture(e.pointerId)}catch(_){}drag.set(e.pointerId,[e.clientX,e.clientY])});
pc.addEventListener('pointermove',e=>{const a=drag.get(e.pointerId);if(!a||!shot)return;const w=pc.getBoundingClientRect(),k=view.s/w.width,o=[...drag.entries()].find(q=>q[0]!==e.pointerId);
  if(o){const d0=Math.hypot(a[0]-o[1][0],a[1]-o[1][1])||1,d1=Math.hypot(e.clientX-o[1][0],e.clientY-o[1][1])||1,mx=((e.clientX+o[1][0])/2-w.left)/w.width,my=((e.clientY+o[1][1])/2-w.top)/w.height,px=view.x+mx*view.s,py=view.y+my*view.s,m=Math.min(shot.width,shot.height);view.s=Math.max(m/4,Math.min(m,view.s*d0/d1));view.x=px-mx*view.s;view.y=py-my*view.s}
  else{view.x-=(e.clientX-a[0])*k;view.y-=(e.clientY-a[1])*k}drag.set(e.pointerId,[e.clientX,e.clientY]);move()});
for(const n of['pointerup','pointercancel','lostpointercapture'])pc.addEventListener(n,e=>drag.delete(e.pointerId));
$('#puse').onclick=async()=>{if(!shot||busyP)return;busyP=true;snd.pick();try{const ln=$('#oLines').checked?lines:null,k=1+Math.max(0,...P.filter(p=>p.mine).map(p=>p.no||0)),p={id:'my-'+Date.now(),name:'My photo '+k,no:k,world:MINE,mine:1,v:{}};for(const[n]of LEVELS)p.v[n]=PIXEL.make(shot,view.x,view.y,view.s,n,ln);
  try{await PIXEL.save(p)}catch(e){note('This photo will be lost when you close the game, because this browser is not letting it save.')}
  P.push(prep(p));st.world=MINE;store();shut();open(p)}finally{busyP=false}};
const ready=PIXEL.all().then(L=>{(L||[]).forEach(p=>{if(!P.some(q=>q.id===p.id))P.push(prep(p))});if(!cur&&st.world===MINE)home()}).catch(()=>{}).then(async()=>{if(!coming)return;history.replaceState(null,'','./');const b=await PIXEL.inbox().catch(()=>null);if(b&&b.photo){st.world=MINE;home();photo(b.photo,b.lines,b.drawing)}else note('The photo did not come across. Tap My photos, then Add a photo.')});
/* ---------- keep the page still under small hands ---------- */
for(const n of['gesturestart','gesturechange','contextmenu','dblclick','selectstart','dragstart'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||(cur&&$('#parents').hidden))e.preventDefault()},{passive:false});
let rz=0;const re=()=>{clearTimeout(rz);rz=setTimeout(()=>{ptr.clear();pinch=null;hand(false);fit()},60);setTimeout(fit,420)};addEventListener('resize',re);addEventListener('orientationchange',re);
addEventListener('pagehide',keep);document.addEventListener('visibilitychange',()=>{if(document.hidden)keep();else kick()});
fly.width=innerWidth;fly.height=innerHeight;
home();if(document.fonts&&document.fonts.ready)document.fonts.load('800 20px Baloo').catch(()=>{}).then(()=>{dirty=true;if(cur)kick()});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol!=='file:'){const had=!!navigator.serviceWorker.controller;let once=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!once&&!cur&&!coming&&ph.hidden){once=1;location.reload()}});addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}))}
window.__cc={P,get st(){return st},get cur(){return cur},get N(){return N},get nleft(){return nleft},get left(){return left},get z(){return z},get finished(){return finished},get size(){return size},open,get audio(){return{state:ac&&ac.state,voice:!!vbuf,music:!!mnode}}};
})();
