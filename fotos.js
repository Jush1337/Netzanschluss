/* Fotos: Zahlen stehen am Bildrand mit Linie zum Bauteil. Antippen öffnet die Nahaufnahme.
   Läuft auf der Leseseite und auf der Übungsseite. GR wird von bau.py gefüllt. */
(()=>{
const GR=["ddr", "digital", "hak70", "holz60", "imsys", "labor", "lauterach", "rundsteuer", "smgw"],R=28,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
LU='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4M11 8.5v5M8.5 11h5"/></svg>',
kenn=i=>(i.getAttribute('src').match(/img\/([\w-]+)\.jpg/)||[])[1],
satz=k=>{const N=window.NA;return N?(N.FT.find(f=>f.i===k)||(N.KF?.i===k?N.KF:null)):null},
marken=fb=>[...fb.querySelectorAll('button,span')].filter(b=>b.style.top&&!b.closest('.lup'));

/* ---------- Zahlen an den Rand ---------- */
const leg=fb=>{const im=fb.querySelector('img');if(!im)return;const M=marken(fb),num=M.filter(b=>b.textContent.trim());
 M.forEach(b=>{if(!b.dataset.px){b.dataset.px=parseFloat(b.style.left);b.dataset.py=parseFloat(b.style.top)}if(!b.textContent.trim())b.classList.add('rg')});
 fb.classList.toggle('rand',num.length>0);
 let s=fb.querySelector('svg.li');if(!num.length){s?.remove();return}
 if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','li');s.setAttribute('aria-hidden','true');fb.append(s)}
 const W=fb.clientWidth,H=im.clientHeight,B=im.clientWidth;if(!W||!H||!B)return;s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.style.height=H+'px';
 const P=num.map(b=>({b,x:R+b.dataset.px/100*B,y:b.dataset.py/100*H})),pl=Math.max(1,Math.floor(H/25));
 let L=P.filter(p=>p.x<W/2),C=P.filter(p=>p.x>=W/2);const um=(a,c,v)=>{a.sort((p,q)=>v*(p.x-q.x));while(a.length>pl&&c.length<pl)c.push(a.pop())};um(L,C,1);um(C,L,-1);
 [[L,0],[C,1]].forEach(([a,re])=>{a.sort((p,q)=>p.y-q.y);const g=Math.min(34,(H-24)/Math.max(1,a.length-1));a.forEach((p,i)=>p.z=Math.max(12,p.y,i?a[i-1].z+g:0));for(let i=a.length-1;i>=0;i--)a[i].z=Math.min(a[i].z,i===a.length-1?H-12:a[i+1].z-g);
  a.forEach(p=>{p.k=re?W-12:12;p.b.style.left=p.k+'px';p.b.style.top=p.z+'px'})});
 s.innerHTML=[...P].sort((p,q)=>an(p.b)-an(q.b)).map(p=>{const x=p.k<W/2?p.k+11:p.k-11,d=Math.hypot(p.x-x,p.y-p.z)||1,r=an(p.b)?9:5.5,ex=p.x-(p.x-x)/d*r,ey=p.y-(p.y-p.z)/d*r,w=`M${x} ${p.z.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`,c=`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}"`;
  return`<g class="${an(p.b)?'an':''}${p.b.classList.contains('gut')?' gut':''}"><path class="h" d="${w}"/>${c} class="h"/><path d="${w}"/>${c}/></g>`}).join('')};
const an=b=>b.getAttribute('aria-pressed')==='true'?1:0;
const ro=new ResizeObserver(l=>l.forEach(e=>{const f=e.target.closest('.fb');if(f)leg(f)}));
const seh=new WeakSet(),such=()=>{document.querySelectorAll('.fb img,.fo2 figure>img').forEach(im=>{const fb=im.closest('.fb');
 if(!seh.has(im)){seh.add(im);if(fb)ro.observe(im);else{const w=document.createElement('div');w.className='fbz';im.replaceWith(w);w.append(im)}
  const b=document.createElement('button');b.type='button';b.className='lup';b.setAttribute('aria-label','Foto groß ansehen');b.innerHTML=LU;im.after(b)}
 if(fb)leg(fb)})};
let t=0;new MutationObserver(l=>{if(l.every(m=>m.target.closest?.('svg.li,#fzd')))return;if(!t)t=requestAnimationFrame(()=>{t=0;such()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});such();

/* ---------- Nahaufnahme ---------- */
const d=document.createElement('dialog');d.id='fzd';d.setAttribute('aria-label','Foto groß');
d.innerHTML=`<div class="fzk"><b></b><button type="button" data-zu aria-label="Schließen">✕</button></div><div class="fzb"><img alt=""><div class="fzm"></div></div><div class="fzs"><button type="button" data-z="-1" aria-label="Kleiner">−</button><button type="button" data-z="0">Ganzes Foto</button><button type="button" data-z="1" aria-label="Größer">+</button></div><div class="fzt"></div>`;document.body.append(d);
const $=s=>d.querySelector(s),im=$('img'),st=$('.fzb'),fen=window.NADLG(d);
let iw=1,ih=1,z=1,cx=.5,cy=.5,F=null,A=-1,P=[],weg=false;
const mal=()=>{const W=st.clientWidth,H=st.clientHeight,s0=Math.min(W/iw,H/ih);z=Math.max(1,Math.min(14,z));const w=iw*s0*z,h=ih*s0*z,kl=(c,v,V)=>v<=V?.5:Math.max(V/2/v,Math.min(1-V/2/v,c));cx=kl(cx,w,W);cy=kl(cy,h,H);
 const x=W/2-cx*w,y=H/2-cy*h;im.style.width=w+'px';im.style.height=h+'px';im.style.transform=`translate(${x}px,${y}px)`;
 $('.fzm').innerHTML=P.map((p,i)=>`<button type="button" data-i="${i}" class="${i===A?'an':''}${p.n?'':' ln'}" style="transform:translate(${x+p.x*w}px,${y+p.y*h}px)" aria-label="${esc(p.t||'Stelle '+(p.n||''))}"><i></i>${p.n?`<b>${p.n}</b>`:''}</button>`).join('');
 $('[data-z="0"]').disabled=z<=1.001};
/* so groß, dass ein knappes Drittel der Bildbreite zu sehen ist */
const nah=()=>{const W=st.clientWidth,H=st.clientHeight;return Math.max(2.2,3.1*W/(iw*Math.min(W/iw,H/ih)))};
const text=()=>{const p=P[A],n=P.length;$('.fzk b').textContent=p&&F?`${A+1} von ${n}`:F?F.t:'Foto';
 $('.fzt').innerHTML=F&&n?`<div class="fzn"><button type="button" data-w="-1" aria-label="Voriges Bauteil">‹</button><div>${p?(weg&&!p.auf?`<button type="button" class="fzw">Was ist das? Auflösen</button>`:`<b>${p.t}</b><p>${p.x_}</p>`):`<p>${esc(F.t)}. Tipp auf eine Zahl oder blättere durch die Bauteile.</p>`}</div><button type="button" data-w="1" aria-label="Nächstes Bauteil">›</button></div>`:'<p class="fzh">Mit zwei Fingern vergrößern, mit einem verschieben.</p>'};
const geh=i=>{A=i;const p=P[A];if(p){cx=p.x;cy=p.y;z=nah()}text();mal()};
const auf=(bild,i=-1,ort=null)=>{const k=kenn(bild),fb=bild.closest('.fb');F=satz(k);weg=document.getElementById('fv')?.getAttribute('aria-pressed')==='true'&&!!bild.closest('#fb');
 P=fb?marken(fb).map((b,j)=>({x:b.dataset.px/100,y:b.dataset.py/100,n:b.textContent.trim(),t:F?.m[j]?.[2],x_:F?.m[j]?.[3]})):[];
 iw=+bild.getAttribute('width')||bild.naturalWidth;ih=+bild.getAttribute('height')||bild.naturalHeight;im.src=bild.currentSrc||bild.src;im.alt=bild.alt;
 if(GR.includes(k)){const g=new Image();g.onload=()=>{if(d.open&&im.src.endsWith(k+'.jpg'))im.src=g.src};g.src=`img/g-${k}.jpg`}
 z=1;cx=cy=.5;A=-1;fen.auf();if(ort){cx=ort[0];cy=ort[1];z=nah()}if(i>=0)geh(i);else{text();mal()}};
window.NAFOTO={auf};
addEventListener('resize',()=>{if(d.open)mal()});
d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.z!==undefined){const v=+b.dataset.z;if(v)z*=v>0?1.5:1/1.5;else{z=1;A=-1;text()}mal()}
 if(b.dataset.w){const n=P.length;geh(A<0?(b.dataset.w>0?0:n-1):(A+ +b.dataset.w+n)%n)}
 if(b.dataset.i!==undefined&&!zog)geh(+b.dataset.i);
 if(b.classList.contains('fzw')){P[A].auf=1;text();mal()}});
d.addEventListener('keydown',e=>{const s={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(s){cx+=s[0]/z;cy+=s[1]/z;mal();e.preventDefault()}if(e.key==='+'||e.key==='-'){z*=e.key==='+'?1.5:1/1.5;mal()}});
/* Finger und Maus */
const Z=new Map();let zog=false;const um=(x,y,f)=>{const r=st.getBoundingClientRect(),W=r.width,H=r.height,s0=Math.min(W/iw,H/ih),dx=x-r.left-W/2,dy=y-r.top-H/2,a=s0*z;z=Math.max(1,Math.min(14,z*f));const b=s0*z;cx+=dx/iw*(1/a-1/b);cy+=dy/ih*(1/a-1/b)};
st.addEventListener('pointerdown',e=>{Z.set(e.pointerId,[e.clientX,e.clientY]);if(Z.size===1)zog=false;e.target.closest('button')||st.setPointerCapture(e.pointerId)});
st.addEventListener('pointermove',e=>{const v=Z.get(e.pointerId);if(!v)return;const n=[e.clientX,e.clientY];if(Z.size===1){if(!zog&&Math.hypot(n[0]-v[0],n[1]-v[1])<5)return;const a=Math.min(st.clientWidth/iw,st.clientHeight/ih)*z;cx-=(n[0]-v[0])/(iw*a);cy-=(n[1]-v[1])/(ih*a)}else{const o=[...Z].find(([i])=>i!==e.pointerId)[1],a=Math.hypot(v[0]-o[0],v[1]-o[1]),b=Math.hypot(n[0]-o[0],n[1]-o[1]);if(a>0)um((n[0]+o[0])/2,(n[1]+o[1])/2,b/a)}zog=true;Z.set(e.pointerId,n);mal()});
['pointerup','pointercancel'].forEach(n=>st.addEventListener(n,e=>{Z.delete(e.pointerId)}));
st.addEventListener('wheel',e=>{e.preventDefault();um(e.clientX,e.clientY,e.deltaY<0?1.2:1/1.2);mal()},{passive:false});
st.addEventListener('dblclick',e=>{if(e.target.closest('button'))return;z>1.5?z=1:um(e.clientX,e.clientY,nah());mal()});

/* ---------- Auslöser ---------- */
document.addEventListener('click',e=>{if(d.contains(e.target))return;const f=e.target.closest('.fb,.fbz');if(!f&&!e.target.closest('#fz,[data-gr],[data-nah]'))return;
 const halt=()=>{e.preventDefault();e.stopPropagation()};
 const gr=e.target.closest('[data-gr]');if(gr){const b=gr.closest('figure').querySelector('.fb img');if(b){halt();auf(b)}return}
 if(e.target.closest('#fz')){halt();return auf(document.querySelector('#fb img'))}
 const n=e.target.closest('[data-nah]');if(n){halt();return auf(document.querySelector('#fb img'),+n.dataset.nah)}
 const b=f.querySelector('img'),m=e.target.closest('button,span');
 if(m?.classList.contains('lup')){halt();return auf(b)}
 if(m&&m.style.top){if(m.dataset.a!==undefined)return;if(satz(kenn(b)))halt();return auf(b,satz(kenn(b))?marken(f).indexOf(m):-1,satz(kenn(b))?null:[m.dataset.px/100,m.dataset.py/100])}
 if(e.target===b){const r=b.getBoundingClientRect();halt();auf(b,-1,[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height])}},true);
})();
