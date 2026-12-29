/* Lector de cartas para la Mesa */
/* ---- Lector conectado con la Mesa (solo en la versión de Vercel) ---- */
(() => {
/* reconocedor */
function engine(){
  const CI=[[0,-3],[1,-3],[2,-2],[3,-1],[3,0],[3,1],[2,2],[1,3],[0,3],[-1,3],[-2,2],[-3,1],[-3,0],[-3,-1],[-2,-2],[-1,-3]],PAT=[];
  let sd=1234567;const rn=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296},ga=()=>{let v;do{v=Math.sqrt(-2*Math.log(rn()+1e-9))*Math.cos(6.2832*rn())*5.6}while(Math.abs(v)>12);return v};
  for(let i=0;i<256;i++)PAT.push([ga(),ga(),ga(),ga()]);
  function resize(g,w,h,W,H){const o=new Uint8Array(W*H),sx=w/W,sy=h/H;for(let y=0;y<H;y++){const fy=Math.min(h-1.001,Math.max(0,(y+.5)*sy-.5)),y0=fy|0,b=fy-y0;for(let x=0;x<W;x++){const fx=Math.min(w-1.001,Math.max(0,(x+.5)*sx-.5)),x0=fx|0,a=fx-x0,i=y0*w+x0;o[y*W+x]=(g[i]*(1-a)+g[i+1]*a)*(1-b)+(g[i+w]*(1-a)+g[i+w+1]*a)*b}}return o}
  function blur(g,w,h){const t=new Uint16Array(w*h),o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=2;x<w-2;x++){const i=y*w+x;t[i]=g[i-2]+g[i-1]+g[i]+g[i+1]+g[i+2]}for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x;o[i]=(t[i-2*w]+t[i-w]+t[i]+t[i+w]+t[i+2*w])/25}return o}
  function level(g,w,h,sc,max,out){
    const B=17,cell=20,cw=Math.ceil(w/cell),best=new Map(),off=CI.map(([x,y])=>y*w+x);if(w<2*B+4||h<2*B+4)return;
    for(let y=B;y<h-B;y++)for(let x=B;x<w-B;x++){const i=y*w+x,p=g[i],T=9;const a=g[i+off[0]]-p,b=g[i+off[8]]-p,c=g[i+off[4]]-p,d=g[i+off[12]]-p;const hi=(a>T)+(b>T)+(c>T)+(d>T),lo=(a<-T)+(b<-T)+(c<-T)+(d<-T);if(hi<2&&lo<2)continue;
      let run=0,mx=0,sg=0,s=0;for(let k=0;k<25;k++){const v=g[i+off[k&15]]-p,q=v>T?1:v<-T?-1:0;if(q&&q===sg)run++;else{sg=q;run=q?1:0}if(run>mx)mx=run}if(mx<9)continue;for(let k=0;k<16;k++)s+=Math.abs(g[i+off[k]]-p);
      const K=((y/cell)|0)*cw+((x/cell)|0),l=best.get(K);if(!l)best.set(K,[[s,x,y]]);else{const n=l.findIndex(q=>Math.abs(q[1]-x)<4&&Math.abs(q[2]-y)<4);if(n>=0){if(l[n][0]<s)l[n]=[s,x,y]}else if(l.length<4)l.push([s,x,y]);else{let m=0;for(let k=1;k<4;k++)if(l[k][0]<l[m][0])m=k;if(l[m][0]<s)l[m]=[s,x,y]}}}
    let ks=[];best.forEach(l=>{l.sort((a,b)=>b[0]-a[0]);l.forEach((q,r)=>ks.push([q[0]/(1+r*.8),q[1],q[2]]))});ks.sort((a,b)=>b[0]-a[0]);ks=ks.slice(0,max);const bl=blur(g,w,h);
    for(const [,x,y] of ks){let mx=0,my=0;for(let dy=-14;dy<=14;dy++){const r=Math.floor(Math.sqrt(210-dy*dy));for(let dx=-r;dx<=r;dx++){const v=bl[(y+dy)*w+x+dx];mx+=dx*v;my+=dy*v}}const an=Math.atan2(my,mx),c=Math.cos(an),s=Math.sin(an),D=new Int32Array(8);
      for(let k=0;k<256;k++){const p=PAT[k],x1=Math.round(p[0]*c-p[1]*s),y1=Math.round(p[0]*s+p[1]*c),x2=Math.round(p[2]*c-p[3]*s),y2=Math.round(p[2]*s+p[3]*c);const cl=v=>v>16?16:v<-16?-16:v;if(bl[(y+cl(y1))*w+x+cl(x1)]<bl[(y+cl(y2))*w+x+cl(x2)])D[k>>5]|=1<<(k&31)}
      out.x.push((x+.5)*sc);out.y.push((y+.5)*sc);out.a.push(an);out.s.push(sc);out.d.push(D)}}
  function feats(g,w,h,max,scales){const o={x:[],y:[],a:[],s:[],d:[]};let tot=scales.reduce((a,s)=>a+1/s,0);for(const s of scales){const W=Math.round(w/s),H=Math.round(h/s);level(s===1?g:resize(g,w,h,W,H),W,H,s,Math.round(max/s/tot),o)}return o}
  const pc=v=>{v-=(v>>>1)&0x55555555;v=(v&0x33333333)+((v>>>2)&0x33333333);return Math.imul((v+(v>>>4))&0x0f0f0f0f,0x01010101)>>>24};
  // R: registro {n,w,h,f}; Q: puntos de la imagen
  // z0: escala esperada de la carta en la imagen (cámara fija)
  function match(R,Q,z0){const m=[],D=Q.d,N=D.length,lo=z0?z0*.72:.15,hi=z0?z0*1.4:4;for(let j=0;j<R.f.d.length;j++){const q=R.f.d[j];let b=257,b2=257,bi=-1;for(let i=0;i<N;i++){const r=D[i];let d=pc(q[0]^r[0])+pc(q[1]^r[1])+pc(q[2]^r[2])+pc(q[3]^r[3]);if(d>=b2)continue;d+=pc(q[4]^r[4])+pc(q[5]^r[5])+pc(q[6]^r[6])+pc(q[7]^r[7]);if(d<b){if(bi<0||Math.hypot(Q.x[i]-Q.x[bi],Q.y[i]-Q.y[bi])>6)b2=b;b=d;bi=i}else if(d<b2&&Math.hypot(Q.x[i]-Q.x[bi],Q.y[i]-Q.y[bi])>6)b2=d}if(b<=76&&b<b2*.92){const s=Q.s[bi]/R.f.s[j];if(s>lo*.6&&s<hi*1.6)m.push([bi,j,b])}}
    return ransac(R,Q,m,lo,hi)}
  function ransac(R,Q,m,lo,hi){if(m.length<6)return{n:0};m.sort((a,b)=>a[2]-b[2]);let best={n:0};const T=m.slice(0,60);
    for(const [i,j] of T){const sc=Q.s[i]/R.f.s[j];const th=Q.a[i]-R.f.a[j];
      // afina escala y giro con un segundo par lejano
      for(const [i2,j2] of T){const rx=R.f.x[j2]-R.f.x[j],ry=R.f.y[j2]-R.f.y[j],qx=Q.x[i2]-Q.x[i],qy=Q.y[i2]-Q.y[i],L=Math.hypot(rx,ry);if(L<40)continue;const s=Math.hypot(qx,qy)/L;if(s<sc*.55||s>sc*1.8||s<lo||s>hi)continue;let t=Math.atan2(qy,qx)-Math.atan2(ry,rx),e=t-th;e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)>.4)continue;
        const c=Math.cos(t)*s,z=Math.sin(t)*s,tx=Q.x[i]-c*R.f.x[j]+z*R.f.y[j],ty=Q.y[i]-z*R.f.x[j]-c*R.f.y[j],lim=9*s+1.5;let n=0;const u=new Set();for(const [a,b] of m){const X=c*R.f.x[b]-z*R.f.y[b]+tx-Q.x[a],Y=z*R.f.x[b]+c*R.f.y[b]+ty-Q.y[a];if(X*X+Y*Y<lim*lim){const k=((R.f.x[b]/8)|0)*999+((R.f.y[b]/8)|0);if(!u.has(k)){u.add(k);n++}}}
        if(n>best.n)best={n,s,t,q:[[0,0],[R.w,0],[R.w,R.h],[0,R.h]].map(([x,y])=>[c*x-z*y+tx,z*x+c*y+ty])}}}
    return best}
  // cartas con varias copias (Forest): desde la imagen hacia la carta, y saca una copia por vuelta
  function multi(R,Q,z0){let m=[];const D=R.f.d,lo=z0*.72,hi=z0*1.4,o=[];for(let i=0;i<Q.d.length;i++){const q=Q.d[i];let b=257,b2=257,bj=-1;for(let j=0;j<D.length;j++){const r=D[j];let d=pc(q[0]^r[0])+pc(q[1]^r[1])+pc(q[2]^r[2])+pc(q[3]^r[3]);if(d>=b2)continue;d+=pc(q[4]^r[4])+pc(q[5]^r[5])+pc(q[6]^r[6])+pc(q[7]^r[7]);const far=bj<0||Math.hypot(R.f.x[j]-R.f.x[bj],R.f.y[j]-R.f.y[bj])>6;if(d<b){if(far)b2=b;b=d;bj=j}else if(d<b2&&far)b2=d}if(b<=76&&b<b2*.92){const s=Q.s[i]/R.f.s[bj];if(s>lo*.6&&s<hi*1.6)m.push([i,bj,b])}}
    for(let k=0;k<8;k++){const r=ransac(R,Q,m,lo,hi);if(r.n<14)break;o.push(r);const c=[(r.q[0][0]+r.q[2][0])/2,(r.q[0][1]+r.q[2][1])/2],u=[Math.cos(r.t),Math.sin(r.t)],w=R.w*r.s/2*1.05,h=R.h*r.s/2*1.05;m=m.filter(([i])=>{const x=Q.x[i]-c[0],y=Q.y[i]-c[1];return Math.abs(x*u[0]+y*u[1])>w||Math.abs(-x*u[1]+y*u[0])>h})}return o}
  const scan=(refs,Q,z0)=>refs.flatMap(R=>{const z=z0&&z0/R.h*R.k;return(R.multi?multi(R,Q,z):[match(R,Q,z)]).map(r=>({name:R.n,...r}))}).filter(r=>r.n>=6);
  // varias cartas a la vez: en cada lugar gana la que más coincide, si le saca ventaja a la segunda
  function pick(rs,ch){const o=[];rs.sort((a,b)=>b.n-a.n).forEach(r=>{r.cx=(r.q[0][0]+r.q[2][0])/2;r.cy=(r.q[0][1]+r.q[2][1])/2;r.second=0;const l=o.find(p=>Math.hypot(p.cx-r.cx,p.cy-r.cy)<ch*.4);if(l){if(!l.second&&l.name!==r.name)l.second=r.n;return}o.push(r)});return o.filter(r=>r.n>=r.second*1.35&&(r.n>=18||r.n>=13&&r.n>=r.second*2))}
  return{feats,scan,pick,resize};
}

const q=s=>document.querySelector(s),E=engine(),W=1280,RW=215,RH=300;
const css=document.createElement("style");css.textContent=`#p-cam .cv{position:relative;background:#000;border-radius:8px;overflow:hidden;aspect-ratio:16/9;margin:10px 0;touch-action:none}#p-cam .cv.mk{cursor:crosshair}#p-cam video,#p-cam canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#p-cam .cq{background:var(--gold-soft);border-radius:8px;padding:10px 12px;margin:8px 0}#p-cam .cq p{margin:0 0 8px}#p-cam ul{list-style:none;margin:8px 0 0;padding:0}#p-cam li{padding:5px 0;border-top:1px solid var(--line);font-size:14.5px}#p-cam .row{gap:6px}#p-cam select{width:100%}`;document.head.append(css);
const P=document.createElement("div");P.className="panel";P.id="p-cam";P.innerHTML=`<h3>Cámara</h3><p class="small" id="cam-msg" role="status">Lee tu playmat y anota lo que juegas.</p><div class="row"><button type="button" class="btn sm primary" id="cam-on">Encender</button><button type="button" class="btn sm" id="cam-off" hidden>Apagar</button><a class="btn sm" href="/lector" target="_blank" rel="noopener">Registrar cartas</a></div>
<div id="cam-body" hidden><div id="cam-ask" aria-live="polite"></div><div class="cv"><video muted playsinline></video><canvas></canvas></div><details class="why" id="cam-z"><summary>Zonas y cámara</summary><p class="small">Elige una zona y arrastra sobre la imagen para marcar dónde la tienes. Lo demás cuenta como campo.</p><div class="row"><button type="button" class="btn sm" data-zn="grave">Cementerio</button><button type="button" class="btn sm" data-zn="cmd">Zona de mando</button><button type="button" class="btn sm" data-zn="exile">Exilio</button></div><label class="small" style="display:block;margin-top:10px">Cámara<select id="cam-dev"></select></label></details><ul id="cam-log"></ul></div>`;
q("#p-hate").before(P);
const V=P.querySelector("video"),O=P.querySelector("canvas"),cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});
let stream=null,refs=[],all=[],busy=false,job=null,jid=0,wks=[],obs=new Map(),asks=new Map(),lg=[],ZN={},mark=null,drag=null,last=[],deck="",sig="",ms=0;
try{ZN=JSON.parse(localStorage.getItem("lector-zonas")||"{}")}catch(e){}
const msg=(t,bad)=>{const m=q("#cam-msg");m.textContent=t;m.style.color=bad?"var(--bad)":""};
const nice=c=>c.split(",")[0];
/* nombres registrados -> cartas del mazo */
const baseN=n=>n.replace(/ \(\d+\)$/,"");
const nameOf=m=>{const n=baseN(m),l=deckCards(S.deck).concat(D().commander).filter(Boolean),k=norm(n);return l.find(c=>norm(c)===k)||l.find(c=>norm(c).split(",")[0]===k)||l.find(c=>k.length>4&&norm(c).startsWith(k))||(D().aliases||{})[k]||null};
async function load(){try{const d=await new Promise((ok,no)=>{const r=indexedDB.open("lector",2);r.onupgradeneeded=()=>{if([...r.result.objectStoreNames].includes("c"))r.result.deleteObjectStore("c");r.result.createObjectStore("c",{keyPath:"n"})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});all=await new Promise(ok=>{const r=d.transaction("c").objectStore("c").getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>ok([])});d.close()}catch(e){all=[]}use()}
function use(){deck=S.deck;const out=[],seen=new Set();refs=[];all.forEach(r=>{const c=nameOf(r.n);if(!c||seen.has(c)&&!(maxCopies(c)>1)){if(!c)out.push(r.n);return}seen.add(c);refs.push({n:c,w:r.w,h:r.h,k:r.k,multi:maxCopies(c)>1,f:{x:r.f.x,y:r.f.y,a:r.f.a,s:r.f.s,d:r.f.d.map(d=>Int32Array.from(d))}})});wks.forEach((w,i)=>w.postMessage({refs:refs.filter((_,k)=>k%wks.length===i)}));obs.clear();asks.clear();ask();if(stream)stat()}
const stat=()=>{const tot=new Set(deckCards(S.deck).concat(D().commander)).size;refs.length?msg(`Leyendo: ${new Set(refs.map(r=>r.n)).size} de ${tot} cartas del mazo registradas.`):msg("No hay cartas de este mazo registradas. Ábrelo en “Registrar cartas”.",1)};
function workers(){if(wks.length)return;try{const n=Math.max(1,Math.min(6,(navigator.hardwareConcurrency||4)-2)),u=URL.createObjectURL(new Blob([engine.toString()+`;const E=engine();let R=[];onmessage=e=>{const m=e.data;if(m.refs){R=m.refs;return}if(m.g){postMessage({id:m.id,Q:E.feats(m.g,m.w,m.h,4500,[1,1.35])});return}postMessage({id:m.id,r:E.scan(R,m.Q,1)})}`],{type:"text/javascript"}));for(let i=0;i<n;i++){const w=new Worker(u);w.onmessage=e=>back(e.data);w.onerror=()=>{wks=[];busy=false;job=null};wks.push(w)}}catch(e){wks=[]}}
function back(d){if(!job||d.id!==job.id)return;if(d.Q){job.left=wks.length;job.rs=[];wks.forEach(w=>w.postMessage({id:job.id,Q:d.Q}));return}job.rs.push(...d.r);if(--job.left===0)fin()}
function fin(){const j=job;job=null;busy=false;ms=Math.round(performance.now()-j.t);if(!stream)return;last=E.pick(j.rs,Math.min(...refs.map(r=>r.k)));see(last,j.H);draw()}
function tick(){if(stream&&!busy&&refs.length&&V.readyState>1&&!q("#view-mesa").hidden){if(S.deck!==deck)use();else{busy=true;const H=Math.round(W*V.videoHeight/V.videoWidth);cv.width=W;cv.height=H;cx.drawImage(V,0,0,W,H);const d=cx.getImageData(0,0,W,H).data,g=new Uint8Array(W*H);for(let i=0;i<g.length;i++)g[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;job={id:++jid,t:performance.now(),H};if(wks.length)wks[0].postMessage({id:job.id,g,w:W,h:H},[g.buffer]);else{job.rs=E.scan(refs,E.feats(g,W,H,4500,[1,1.35]),1);fin()}}}setTimeout(tick,150)}
/* ---- de lo que se ve a la Mesa ---- */
const inZ=(x,y)=>Object.keys(ZN).find(k=>{const z=ZN[k];return z&&x>=z[0]&&x<=z[2]&&y>=z[1]&&y<=z[3]})||"field";
const tap=p=>{const a=Math.abs(Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0])*57.3);return a>55&&a<125};
const note=t=>{lg.unshift(t);lg=lg.slice(0,4);q("#cam-log").innerHTML=lg.map(x=>`<li>${esc(x)}</li>`).join("")+(lg.length?`<li class="small">Si algo quedó mal, presiona Z para deshacer.</li>`:"")};
const real=c=>Z().field.includes(c)?c:(S.deck==="shangchi"&&SHC_BACK[c]&&Z().field.includes(SHC_BACK[c])?SHC_BACK[c]:c);
const LB={field:"campo",grave:"cementerio",exile:"exilio",hand:"mano"};
function put(c,to,land){const from=zoneOf(c);if(!to&&from==="field"){S.tax=S.tax||{};S.tax[S.deck]=(S.tax[S.deck]||0)+1;renderSteps()}moveCard(c,to,from,land);note(`${nice(c)}: ${from?LB[from]||from:c===D().commander?"zona de mando":"biblioteca"} → ${to?LB[to]:"zona de mando"}`)}
function arrive(c,o){const cur=zoneOf(c),z=o.z,cmd=c===D().commander,ty=typeOf(c);asks.delete(c);
  if(z==="cmd"){if(cmd&&cur==="field")put(c,null);return}
  if(z==="grave"||z==="exile"){if(cur!==z&&!cmd)put(c,z);return}
  if(cur==="field")return;
  if(ty==="i"||ty==="s"){if(cur!=="grave"&&cur!=="exile"&&!(S.deck==="shangchi"&&SHC_BACK[c]))put(c,"grave");else if(cur!=="grave"&&cur!=="exile")asks.set(c,{t:`Vi ${nice(c)}. ¿Cómo la jugaste?`,b:[["Como tierra",()=>put(c,"field",true)],["Como hechizo",()=>put(c,"grave")]]});return}
  if(cmd&&!ZN.cmd){asks.set(c,{t:`Veo a ${nice(c)}. ¿Ya está en el campo?`,b:[["Sí, lo lancé",()=>put(c,"field")],["No, está en la zona de mando",()=>{}]]});return}
  if((cur==="grave"||cur==="exile")&&!ZN[cur])return;
  if(S.deck==="shangchi"&&SHC_BACK[c]&&cur==="hand"){asks.set(c,{t:`Vi ${nice(c)}. ¿Cómo la jugaste?`,b:[["Como criatura",()=>put(c,"field")],["Como tierra",()=>put(c,"field",true)]]});return}
  put(c,"field")}
function setTap(c,on){const f=real(c),t=tappedL(),n=Z().field.filter(x=>x===f).length,k=t.filter(x=>x===f).length,w=typeof on==="number"?Math.min(on,n):on?n:0;if(!n||k===w)return false;for(let i=k;i<w;i++)t.push(f);for(let i=k;i>w;i--)t.splice(t.indexOf(f),1);return true}
function see(rs,H){if(phase()!=="game"||S.prac){obs.clear();asks.clear();ask();return}const t=performance.now(),by=new Map();rs.forEach(r=>{if(!by.has(r.name))by.set(r.name,[]);by.get(r.name).push({z:inZ(r.cx/W,r.cy/H),tap:tap(r.q),x:r.cx,y:r.cy})});let ch=false;
  for(const [c,l] of by){let o=obs.get(c);if(!o)obs.set(c,o={k:0,z:null,az:null,at:null,tk:0});if(maxCopies(c)>1){const f=l.filter(x=>x.z==="field"),key=f.length+"/"+f.filter(x=>x.tap).length;if(o.key===key)o.k++;else{o.key=key;o.k=1}o.t=t;if(o.k!==3)continue;for(let have=Z().field.filter(x=>x===c).length;have<f.length&&(Z().hand.includes(c)||copiesIn(c)<maxCopies(c));have++){if(Z().hand.includes(c))moveCard(c,"field","hand");else{if(S.active===S.seat)S.landed=true;Z().field.push(c)}note(`${nice(c)} → campo`);ch=true}{const n=Z().field.filter(x=>x===c).length,vt=f.filter(x=>x.tap).length,ct=tappedL().filter(x=>x===c).length;if(setTap(c,Math.max(vt,Math.min(ct,n-(f.length-vt)))))ch=true}continue}
    const v=l[0],mv=o.x===undefined?0:Math.hypot(v.x-o.x,v.y-o.y);if(t-(o.t||0)>5000&&o.t)o.k=0;o.x=v.x;o.y=v.y;o.t=t;if(asks.get(c)&&asks.get(c).gone)asks.delete(c);
    if(mv>25||o.z!==v.z){o.z=v.z;o.k=1;continue}o.k++;if(o.k<2)continue;
    if(o.az!==v.z){o.az=v.z;arrive(c,o);o.at=null}
    if(v.z==="field"&&typeOf(c)!=="b"){if(o.tp===v.tap)o.tk++;else{o.tp=v.tap;o.tk=1}if(o.tk>=2&&o.at!==v.tap&&zoneOf(c)==="field"){if(o.at!==null||v.tap){if(setTap(c,v.tap))ch=true}o.at=v.tap}}}
  for(const [c,o] of obs){if(maxCopies(c)>1||o.az!=="field"||zoneOf(c)!=="field"||o.ok||t-o.t<Math.max(10000,ms*8)||asks.has(c))continue;const cmd=c===D().commander,out=to=>()=>{o.az=null;put(c,to)};asks.set(c,{gone:1,t:`Hace rato no veo ${nice(c)}. ¿Dónde está?`,b:[["Sigue en el campo",()=>{o.ok=1}],...(cmd?[["Zona de mando",out(null)]]:[["Cementerio",out("grave")],["Exilio",out("exile")]]),["Mano",out("hand")]]})}
  for(const c of by.keys()){const o=obs.get(c);if(o)o.ok=0}
  for(const [c,a] of asks)if(a.gone&&zoneOf(c)!=="field")asks.delete(c);
  if(ch){renderCards();update()}ask()}
function ask(){const s=[...asks].map(([c,a])=>c+a.t).join("|");if(s===sig)return;sig=s;q("#cam-ask").innerHTML=[...asks].slice(0,3).map(([c,a])=>`<div class="cq"><p>${esc(a.t)}</p><div class="row">${a.b.map(([t],i)=>`<button type="button" class="btn sm" data-c="${esc(c)}" data-i="${i}">${esc(t)}</button>`).join("")}</div></div>`).join("")}
q("#cam-ask").onclick=e=>{const b=e.target.closest("button");if(!b)return;const a=asks.get(b.dataset.c);asks.delete(b.dataset.c);if(a)a.b[+b.dataset.i][1]();ask()};
/* ---- dibujo y zonas ---- */
const ZC={grave:["#ff9d7a","Cementerio"],cmd:["#ffd35c","Mando"],exile:["#c9a6ff","Exilio"]};
function draw(){const vw=V.videoWidth||16,vh=V.videoHeight||9;if(O.width!==vw)O.width=vw;O.height=vh;const c=O.getContext("2d"),k=vw/W;c.lineWidth=Math.max(3,vw/300);c.font=`600 ${Math.round(vw/40)}px system-ui,sans-serif`;c.textBaseline="top";const zs={...ZN};if(drag&&mark)zs[mark]=box();for(const n in zs)if(zs[n]){const z=zs[n];c.strokeStyle=c.fillStyle=ZC[n][0];c.setLineDash([12,8]);c.strokeRect(z[0]*vw,z[1]*vh,(z[2]-z[0])*vw,(z[3]-z[1])*vh);c.fillText(ZC[n][1],z[0]*vw+8,z[1]*vh+6)}c.setLineDash([]);c.strokeStyle="#4be08f";last.forEach(r=>{c.beginPath();r.q.forEach(([x,y],i)=>i?c.lineTo(x*k,y*k):c.moveTo(x*k,y*k));c.closePath();c.stroke()})}
const box=()=>[Math.min(drag[0],drag[2]),Math.min(drag[1],drag[3]),Math.max(drag[0],drag[2]),Math.max(drag[1],drag[3])],pos=e=>{const b=O.getBoundingClientRect(),f=v=>Math.max(0,Math.min(1,v));return[f((e.clientX-b.left)/b.width),f((e.clientY-b.top)/b.height)]},setM=m=>{mark=m;P.querySelectorAll("[data-zn]").forEach(b=>{b.setAttribute("aria-pressed",b.dataset.zn===m);b.textContent=ZC[b.dataset.zn][1]+(ZN[b.dataset.zn]?" ✓":"")});P.querySelector(".cv").classList.toggle("mk",!!m)};
P.querySelectorAll("[data-zn]").forEach(b=>b.onclick=()=>setM(mark===b.dataset.zn?null:b.dataset.zn));
O.onpointerdown=e=>{if(!mark)return;O.setPointerCapture(e.pointerId);const p=pos(e);drag=[...p,...p];draw()};O.onpointermove=e=>{if(!drag)return;const p=pos(e);drag[2]=p[0];drag[3]=p[1];draw()};O.onpointerup=()=>{if(!drag)return;const b=box();if(b[2]-b[0]>.03&&b[3]-b[1]>.03)ZN[mark]=b;else delete ZN[mark];drag=null;try{localStorage.setItem("lector-zonas",JSON.stringify(ZN))}catch(e){}setM(null);draw()};
async function on(id){try{if(!id)try{id=localStorage.getItem("lector-camara")}catch(e){}const get=x=>navigator.mediaDevices.getUserMedia({video:{...(x?{deviceId:{exact:x}}:{}),width:{ideal:1920},height:{ideal:1080}}});if(stream)stream.getTracks().forEach(t=>t.stop());try{stream=await get(id)}catch(e){if(!id||e.name==="NotAllowedError")throw e;stream=await get()}V.srcObject=stream;await V.play();const cur=stream.getVideoTracks()[0].getSettings().deviceId;try{localStorage.setItem("lector-camara",cur||"")}catch(e){}q("#cam-dev").innerHTML=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="videoinput").map((d,i)=>`<option value="${esc(d.deviceId)}"${d.deviceId===cur?" selected":""}>${esc(d.label||"Cámara "+(i+1))}</option>`).join("");P.querySelector(".cv").style.aspectRatio=V.videoWidth+"/"+V.videoHeight;q("#cam-body").hidden=false;q("#cam-on").hidden=true;q("#cam-off").hidden=false;workers();setM(null);await load()}
  catch(e){stream=null;msg(e.name==="NotAllowedError"?"El navegador no tiene permiso para usar la cámara.":e.name==="NotReadableError"?"Otro programa está usando la cámara.":"No pude encender la cámara.",1)}}
q("#cam-on").onclick=()=>on();q("#cam-dev").onchange=e=>on(e.target.value);q("#cam-off").onclick=()=>{stream.getTracks().forEach(t=>t.stop());stream=null;busy=false;job=null;obs.clear();asks.clear();ask();q("#cam-body").hidden=true;q("#cam-on").hidden=false;q("#cam-off").hidden=true;msg("Cámara apagada.")};
addEventListener("focus",()=>{if(stream)load0()});let n0=0;async function load0(){const a=all.length;const o=new Map(obs);await load();if(all.length===a)o.forEach((v,k)=>obs.set(k,v))}
tick();window.LECTOR={obs,asks,see};
})();
