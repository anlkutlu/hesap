window.AK=(()=>{
const $=id=>document.getElementById(id);
const f1=x=>x.toLocaleString('tr-TR',{maximumFractionDigits:1,minimumFractionDigits:1});
const f2=x=>x.toLocaleString('tr-TR',{maximumFractionDigits:2,minimumFractionDigits:2});
const fr=r=>isFinite(r)?f2(r):'∞';
const color=r=>r<=1?'var(--ok)':'var(--bad)';
const v=id=>parseFloat($(id).value)||0;
const radio=n=>(document.querySelector(`[name=${n}]:checked`)||{}).value;
const TOOLS=[
 ['/civata/','Cıvata kesme, çekme, ezilme','EN 1993-1-8 ve AISC 360-16 / ÇYY 2016 (GKT-YDKT). Merkezi yüklü cıvata grubu.'],
 ['/kayma-kritik/','Sürtünme etkili bulon','Yüksek dayanımlı öngermeli bulonlarda kayma dayanımı. AISC 360-16 J3.8 (GKT-YDKT).'],
 ['/taban-plakasi/','Taban plakası ve ankraj','I, kutu, boru kolonlar; iki eksenli P, Mx, My, Vx, Vy altında taban plakası, berkitme, kaynaklar, ankrajlar, kayma kaması, beton kontrolleri ve donatı katkısı. AISC DG1, ACI 318-19 (YDKT).'],
 ['/mil-birlesimi/','Mil birleşimi','Çekme elemanında mil (pim) birleşimi. AISC 360-16 D5, J7 (YDKT-GKT).'],
 ['/kiris/','Betonarme kiriş çizimi','Çok açıklıklı kirişin boy kesiti, donatı açılımı, enkesitleri ve metrajı; kolon, perde, kiriş mesnetleri ve aks kaçıklığıyla DXF çıktı.']];
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document.documentElement,{childList:true,subtree:true});
function nav(){
 const n=$('toolnav');if(!n)return;
 const here=location.pathname.replace(/index\.html$/,'');
 n.innerHTML=TOOLS.map(([u,t])=>`<a href="${u}"${here===u?' aria-current="page"':''}>${t}</a>`).join('');
 const a=n.querySelector('[aria-current]');if(a)n.scrollLeft=Math.max(0,a.offsetLeft-n.offsetLeft-16);
}
const geoOk=g=>g[4]==='≤'?g[1]<=g[2]+1e-9:g[1]>=g[2]-1e-9;
function defs(){return `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--mut)"/></marker><marker id="la" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--acc)"/></marker><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--plate)"/><stop offset="1" stop-color="var(--plate)" stop-opacity=".75"/></linearGradient></defs>`}
function dim(x1,y1,x2,y2,t,lx,ly,anchor){return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--mut)" marker-start="url(#ar)" marker-end="url(#ar)"/>`+(t?`<text x="${lx}" y="${ly}" font-size="13" fill="var(--mut)" text-anchor="${anchor||'middle'}" font-family="Inter,system-ui,sans-serif">${t}</text>`:'')}
function txt(x,y,t,o={}){return `<text x="${x}" y="${y}" font-size="${o.s||13}" fill="${o.c||'var(--mut)'}" text-anchor="${o.a||'start'}" font-family="${o.f||'Inter'},Inter,system-ui,sans-serif"${o.w?` font-weight="${o.w}"`:''}>${t}</text>`}
function init(o){
 nav();
 const form=$('f'),els=()=>[...form.querySelectorAll('input,select')],key=e=>e.id||e.name+':'+e.value;
 const DEF={};els().forEach(e=>DEF[key(e)]=e.type==='radio'?e.checked:e.value);
 const apply=s=>els().forEach(e=>{const k=key(e);if(k in s){if(e.type==='radio')e.checked=s[k];else e.value=s[k]}});
 const KEY='ak-'+o.key;
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)apply(s)}catch(e){}
 if(o.hash&&location.hash)o.hash(location.hash.slice(1));
 let last=null;
 function run(){
  o.prep&&o.prep();
  const I=o.read(),C=o.calc(I);last={I,C};
  C.R.forEach(r=>r[5]=r[3]>0?r[2]/r[3]:(r[2]>0?Infinity:0));
  const G=C.G||[],gOk=G.every(geoOk),top=C.R.reduce((a,b)=>b[5]>a[5]?b:a),ok=top[5]<=1&&gOk;
  $('big').textContent=fr(top[5]);$('big').style.color=color(top[5]);
  $('pill').textContent=ok?'YETERLİ':'YETERSİZ';$('pill').style.background=ok?'var(--ok)':'var(--bad)';
  $('gov').textContent=`Belirleyici: ${top[0].toLocaleLowerCase('tr-TR')}${C.gov?' · '+C.gov:''}`;
  $('checks').innerHTML=C.R.map(r=>{const p=isFinite(r[5])?Math.min(100,r[5]*100):100;
   return `<li><span class="nm">${r[0]}</span><span class="vv" style="color:${color(r[5])}">${fr(r[5])}</span><span class="meter"><i style="width:${p}%;background:${color(r[5])}"></i></span><span class="sub">${r[4]?`${f1(r[2])} / ${f1(r[3])} ${r[4]}`:'etkileşim'}</span></li>`}).join('')
   +(G.length?`<li><span class="nm">Boyut ve mesafe kuralları</span><span class="vv" style="color:${gOk?'var(--ok)':'var(--bad)'}">${gOk?'Uygun':'Uygun değil'}</span></li>`:'');
  $('warns').innerHTML=(C.W||[]).map(w=>`<p class="warn">${w}</p>`).join('');
  $('basis').innerHTML=C.basis||'';
  $('tbl').tBodies[0].innerHTML=C.R.map(r=>`<tr><td>${r[0]}</td><td><code>${r[1]}</code></td><td class="n">${r[4]?f1(r[2])+' '+r[4].split('/')[0]:f2(r[2])}</td><td class="n">${r[4]?f1(r[3])+' '+r[4].split('/')[0]:'1,00'}</td><td class="n" style="color:${color(r[5])};font-weight:600">${fr(r[5])}</td></tr>`).join('');
  const gt=$('geo');if(gt){$('geowrap').hidden=!G.length;gt.tBodies[0].innerHTML=G.map(g=>{const k=geoOk(g);return `<tr><td>${g[0]}</td><td class="n">${f1(g[1])} mm</td><td class="n">${g[4]==='≤'?'≤ ':'≥ '}${f1(g[2])} mm (${g[3]})</td><td style="color:${k?'var(--ok)':'var(--bad)'};font-weight:600">${k?'Uygun':'Uygun değil'}</td></tr>`}).join('')}
  o.draw&&o.draw(I,C);
  try{const s={};els().forEach(e=>s[key(e)]=e.type==='radio'?e.checked:e.value);localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}
 }
 form.addEventListener('input',run);form.addEventListener('change',run);form.addEventListener('submit',e=>e.preventDefault());
 $('reset').addEventListener('click',()=>{apply(DEF);run()});
 $('copy').addEventListener('click',async()=>{
  if(!last)return;const b=$('copy'),{I,C}=last;
  const tx=[document.querySelector('h1').textContent,...(o.summary?o.summary(I):[]),...C.R.map(r=>`${r[0]}: ${r[4]?f1(r[2])+' / '+f1(r[3])+' '+r[4]+', ':''}oran ${fr(r[5])}`),'hesap.anlkutlu.com'].join('\n');
  try{await navigator.clipboard.writeText(tx);b.textContent='Kopyalandı'}catch(e){b.textContent='Kopyalanamadı'}
  setTimeout(()=>b.textContent='Hesap özetini kopyala',1600);
 });
 const sv=$('sv');if(sv&&o.draw){const ro=new ResizeObserver(()=>last&&o.draw(last.I,last.C));ro.observe(sv)}
 run();
}
return {$,f1,f2,fr,v,radio,init,nav,defs,dim,txt,TOOLS};
})();
