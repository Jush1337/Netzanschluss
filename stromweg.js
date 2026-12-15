/* Weg des Stroms im Zählerschrank: Buchstaben A, B, C an den Leitungen und Erklärung dazu.
   bilder.js liefert je Pfad {t, v, L, …}, lesen.js ruft NA.stromweg auf. Lädt vor lesen.js. */
(()=>{
const NA=window.NA;if(!NA)return;
const kw=v=>Math.abs(v).toLocaleString('de-DE',{maximumFractionDigits:2})+' kW',k1=v=>Math.abs(v).toLocaleString('de-DE',{maximumFractionDigits:1})+' kW';
const WARUM_AUS='Hinter diesem Punkt wird gerade mehr erzeugt als verbraucht. Der Wechselrichter hält die Spannung an seinem Anschluss ganz leicht höher als das Netz. Strom fließt immer zur niedrigeren Spannung, also nach außen.';
/* Was in einer Reihe des Verteilerfelds steckt */
const teile=(f,x)=>{const l=[];if(f.hh)l.push([f.hh,`Die Stromkreise hinter RCD und LS-Schaltern brauchen ${kw(f.hh)}.`]);
 f.ty.forEach(q=>{const v={PV:-(x.pv||0),'Hybrid-WR':(x.bat||0)-(x.pv||0),Speicher:x.bat||0,'Wärmepumpe':x.w||0}[q];if(v===undefined||Math.abs(v)<.005)return;
  l.push([v,q==='PV'?`Der PV-Wechselrichter speist ${kw(v)} ein.`:q==='Hybrid-WR'?(v<0?`Der Hybrid-Wechselrichter speist ${kw(v)} ein.`:`Der Hybrid-Wechselrichter nimmt ${kw(v)} auf.`):q==='Speicher'?(v>0?`Der Speicher-Wechselrichter lädt die Batterie mit ${kw(v)}.`:`Der Speicher-Wechselrichter gibt ${kw(v)} aus der Batterie ab.`):q==='Wärmepumpe'?`Die Wärmepumpe braucht ${kw(v)}.`:`${q}: ${kw(v)}.`])});return l};
const q=o=>o&&!/^nur /.test(o)?`„${o}“`:'';
function text(f,c){const{x}=c,v=f.v,an=v>0,o=q(f.o)?'dem Abgang '+q(f.o):'der Anlage';
 switch(f.t){
 case 'z':{const pv=/PV|Erzeug|BHKW/i.test(f.o||'');
  return[`${f.m} zählt ${an?'Bezug':'Lieferung'}: ${kw(v)}`,
   (an?(f.von?`Der Strom kommt aus ${f.von}. Er ist dort schon einmal gezählt worden. Über die blaue Leitung läuft er von unten in ${f.m} und oben wieder hinaus.`:f.s?`Der Strom kommt von der blauen Sammelschiene hinter dem Summenzähler. Er läuft durch den SLS-Schalter von unten in ${f.m}.`:`Der Strom kommt vom Hausanschluss über die kupferfarbene Sammelschiene im netzseitigen Anschlussraum (NAR). Er läuft durch den SLS-Schalter und von unten in ${f.m}.`)
      :`Hier fließt der Strom umgekehrt. Er kommt ${q(f.o)?'oben aus dem Abgang '+q(f.o):'von oben'}, läuft von oben durch ${f.m} und unten wieder hinaus${f.von?`, zurück zu ${f.von}`:f.s?' auf die blaue Schiene hinter dem Summenzähler':', über den SLS-Schalter auf die Sammelschiene und weiter zum Hausanschluss ins Netz'}.`)
   +` ${f.m} zählt das ${an?'im Zählwerk 1.8.0 als Bezug':'im Zählwerk 2.8.0 als Lieferung. Dafür braucht es einen Zweirichtungszähler'}.`,
   an?(pv&&v<.5?'Warum: Nachts oder bei Dunkelheit zieht der Wechselrichter ein wenig Strom für sich selbst. Deshalb braucht auch ein reiner Erzeugungszähler zwei Richtungen.':`Warum: Hinter ${f.m} wird gerade mehr Strom gebraucht, als dort erzeugt wird. Den Rest liefert ${f.von||'das Netz'}.`):'Warum: '+WARUM_AUS]}
 case 'ka':return[`Leitung von ${f.von} zu ${f.m}: ${kw(v)}`,
   an?`${f.m} hängt in Reihe hinter ${f.von}. Das nennt man Kaskade. Die blaue Leitung führt den schon gezählten Strom oben aus ${f.von} hinunter und von unten in ${f.m}.`
     :`Der Strom aus ${o} läuft erst durch ${f.m} und dann über diese Leitung zur Anlage hinter ${f.von}. Was dort gerade gebraucht wird, bleibt im Haus. Nur der Rest fließt weiter durch ${f.von} ins Netz.`,
   `Warum: So misst ${f.m} nur seinen Teil, und ${f.von} misst die Summe am Hausanschluss. Aus beiden Werten lässt sich ausrechnen, wie viel im Haus selbst verbraucht wurde.`];
 case 'ob':return[an?`Oben aus ${f.m} ${q(f.o)?'zum Abgang '+q(f.o):'zur Anlage'}: ${kw(v)}`:`${q(f.o)?'Vom Abgang '+q(f.o):'Von der Anlage'} zurück zu ${f.m}: ${kw(v)}`,
   an?`Oben aus dem Zähler läuft der gezählte Strom durch die Trennstelle im anlagenseitigen Anschlussraum (AAR) und verlässt den Schrank nach oben${q(f.o)?' zum Abgang '+q(f.o):''}. Blau heißt: Dieser Strom ist gemessen.`
     :`Hinter ${o} wird gerade mehr erzeugt als verbraucht. Der Strom kommt von oben in den Schrank, läuft durch die Trennstelle und oben in den Zähler ${f.m}.`,
   an?`Warum: Hinter diesem Abgang werden gerade ${k1(v)} gebraucht.`:'Warum: '+WARUM_AUS];
 case 'vf':return[an?`Ins Verteilerfeld: ${kw(v)}`:`Aus dem Verteilerfeld zurück: ${kw(v)}`,
   an?`Hinter ${f.m} zweigt oben eine Leitung ins Verteilerfeld ab. Dort verteilt sie sich auf die Reihen mit RCD und LS-Schaltern.`
     :`Im Verteilerfeld wird gerade mehr eingespeist, als die Stromkreise dort brauchen. Der Überschuss läuft über diese Leitung zurück zum Zähler ${f.m}.`,
   'Der Wert ist die Summe aller Reihen: was dort verbraucht wird, minus das, was Wechselrichter oder Speicher dort einspeisen.'];
 case 're':{const l=teile(f,x),pv=l.some(z=>z[0]<0)&&l.some(z=>z[0]>0);
  return[`Reihe ${f.n}: ${an?'nimmt':'liefert'} ${kw(v)}`,
   l.map(z=>z[1]).join(' '),
   pv?'Warum: Der Strom aus dem Wechselrichter geht zuerst an die Geräte, die gerade laufen. Er hat es am nächsten, und die Spannung ist an seinem Anschluss am höchsten. Aus dem Netz kommt nur, was dann noch fehlt.'
     :an?'Warum: Jeder Stromkreis nimmt sich so viel, wie die eingeschalteten Geräte gerade brauchen. Die LS-Schalter lassen den Strom durch, solange es nicht zu viel wird.':'Warum: '+WARUM_AUS]}
 case 'ge':{const b=x.bat||0;
  if(f.g==='Hybrid-WR')return[`Hybrid-Wechselrichter ${an?'liefert':'nimmt'} ${kw(v)}`,
   `Er macht aus dem Gleichstrom der Module Wechselstrom. ${b>.005?`Einen Teil, ${k1(b)}, schickt er vorher als Gleichstrom in die Batterie. `:b<-.005?`Dazu holt er ${k1(b)} aus der Batterie. `:''}Was übrig bleibt, geht über seinen LS-Schalter ins Verteilerfeld.`,
   'Warum: Der Sensor hinter dem Zähler misst, ob gerade Strom ins Netz oder aus dem Netz fließt. Danach regelt der Wechselrichter die Batterie so, dass möglichst wenig über den Zähler geht.'];
  if(/Speicher/.test(f.g))return[`Speicher ${an?'gibt ab':'lädt'}: ${kw(v)}`,
   an?'Der Speicher-Wechselrichter holt Strom aus der Batterie und schiebt ihn als Wechselstrom ins Verteilerfeld.':'Der Speicher-Wechselrichter nimmt Wechselstrom aus dem Verteilerfeld und lädt damit die Batterie.',
   an?'Warum: Der Sensor hinter dem Zähler meldet Bezug aus dem Netz. Der Speicher deckt diesen Bedarf, solange die Batterie reicht.':'Warum: Der Sensor hinter dem Zähler meldet, dass gerade Strom ins Netz fließen würde. Genau diesen Überschuss nimmt der Speicher auf.'];
  return[`${f.g} ${an?'liefert':'nimmt'} ${kw(v)}`,
   an?'Der Wechselrichter wandelt den Gleichstrom der Module in Wechselstrom und schiebt ihn über seinen dreipoligen LS-Schalter ins Verteilerfeld.':'Der Wechselrichter braucht gerade etwas Strom für sich selbst.',
   an?'Warum: Die Sonne liefert Leistung, und der Wechselrichter speist alles ein, was die Module hergeben. Wohin es danach fließt, entscheiden die Verbraucher im Haus.':'Warum: Ohne Sonne erzeugt er nichts, seine Elektronik braucht aber trotzdem etwas Strom.']}
 case 'dc':return[`Gleichstrom ${an?'aus der':'zur'} Batterie: ${kw(v)}`,
   an?'Die Batterie gibt Gleichstrom an den Hybrid-Wechselrichter ab.':'Der Hybrid-Wechselrichter lädt die Batterie mit Gleichstrom.',
   'Grau heißt Gleichstrom. Diese Leitung geht nicht durch den Zählerschrank. Darum sieht der Zähler nichts davon.'];
 case 'wa':return[`Durch die Stromwandler: ${kw(v)}`,
   `Bei großen Strömen läuft die Hauptleitung nicht durch den Zähler selbst. Sie geht durch drei Stromwandler. Der Zähler ${f.m} bekommt nur ein verkleinertes Abbild, zum Beispiel ein Dreißigstel, und rechnet hoch. Hier fließen ${kw(v)} ${an?'vom Netz ins Haus':'aus dem Haus ins Netz'}.`,
   `${f.m} zählt das ${an?'als Bezug':'als Lieferung'}. Er ist der Summenzähler des ganzen Hauses.`];
 case 'ws':return[`Hinter den Wandlern zur blauen Schiene: ${kw(v)}`,
   'Hinter den Stromwandlern geht der Strom auf die blaue Sammelschiene. Von dort holen sich die Zähler der Wohnungen ihren Strom.',
   'Alles auf dieser Schiene hat der Summenzähler schon erfasst. Darum ist sie blau und nicht kupferfarben.']}
 return[`Leitung: ${kw(v)}`,'','']}
NA.stromweg=(fw,c)=>{if(!fw||!fw.length)return'';const{x,netz,zeit,bat}=c,er=(x.pv||0)+(x.p2||0),ve=['h','h2','h3','w','a'].reduce((s,q)=>s+(x[q]||0),0),sp=bat?(x.bat||0):0;
 const bil=netz>.004?`Die Anlage erzeugt ${k1(er)}, im Haus werden ${k1(ve)} gebraucht. ${sp>.005?`Der Speicher lädt mit ${k1(sp)}. `:''}Der Rest, ${k1(netz)}, fließt ins Netz.`
  :netz<-.004?`Im Haus werden ${k1(ve)} gebraucht. ${er>.005?`Die Anlage deckt ${k1(er)} davon direkt. `:''}${sp<-.005?`Der Speicher gibt ${k1(sp)} dazu. `:''}Die fehlenden ${k1(netz)} kommen aus dem Netz.`
  :'Erzeugung und Verbrauch gleichen sich gerade aus. Über den Hausanschluss fließt fast nichts.';
 return`<div class="swg"><p class="swh">Der Weg des Stroms${zeit?' am '+zeit:''}</p><p>${bil} Die Buchstaben im Bild folgen dem Strom${netz>.004?' von der Erzeugung bis zum Netz':netz<-.004?' vom Netz bis zum Verbraucher':' von der Erzeugung bis zum Verbraucher'}. Tipp auf einen Buchstaben im Bild oder hier in der Liste.</p>
<ol class="sw">${fw.map(f=>{const[t,a,b]=text(f,c);return`<li data-fl="${f.L}"><button type="button" class="swn" data-swb="${f.L}" aria-label="${f.L} im Bild zeigen">${f.L}</button><span><b>${t}</b> ${a}${b?`<span class="sww">${b}</span>`:''}</span></li>`}).join('')}</ol>
<details class="ak swr"><summary>Warum fließt der Strom so? Vier Grundregeln</summary><div class="akb"><ol>
<li><b>Was hineinfließt, fließt auch hinaus.</b> An jedem Punkt, an dem sich Leitungen treffen, ist die Summe gleich. Darum lässt sich jeder Wert aus den anderen ausrechnen. Das ist die Knotenregel.</li>
<li><b>Strom fließt zur niedrigeren Spannung.</b> Ein Wechselrichter, der einspeist, hält die Spannung an seinem Anschluss ganz leicht höher als das Netz. Deshalb geht sein Strom erst zu den Geräten in der Nähe und nur der Rest nach außen.</li>
<li><b>Der Zähler sieht nur, was durch ihn hindurchgeht.</b> Strom, der hinter dem Zähler erzeugt und gleich verbraucht wird, taucht dort nie auf. Das ist der Eigenverbrauch. Die Richtung erkennt der Zähler und zählt sie getrennt: 1.8.0 für Bezug, 2.8.0 für Lieferung.</li>
<li><b>Die drei Außenleiter werden zusammengerechnet.</b> Moderne Zähler saldieren über L1, L2 und L3. Speist die PV auf L1 ein, während der Herd auf L2 Strom zieht, zählt der Zähler nur die Differenz.</li></ol>
<p class="note">Kupferfarben heißt ungemessen, blau gemessen, grau Gleichstrom. Die wandernden Striche laufen in Flussrichtung. Die Werte sind Beispiele für die gewählte Tageszeit.</p></div></details></div>`};
/* Buchstabe im Bild und Zeile in der Liste gehören zusammen */
const zeig=(box,L,ziel)=>{box.querySelectorAll('.swan').forEach(e=>e.classList.remove('swan'));box.querySelectorAll(`[data-fn="${L}"],[data-fp="${L}"],[data-fl="${L}"]`).forEach(e=>e.classList.add('swan'));
 const z=box.querySelector(ziel==='bild'?`[data-fn="${L}"]`:`[data-fl="${L}"]`);if(z){const ru=matchMedia('(prefers-reduced-motion:reduce)').matches;z.scrollIntoView({block:'center',inline:'center',behavior:ru?'auto':'smooth'})}};
const tipp=e=>{const a=e.target.closest?.('.sbx [data-fn]'),b=e.target.closest?.('.sbx [data-swb]');if(a)zeig(a.closest('.sbx'),a.dataset.fn,'liste');else if(b)zeig(b.closest('.sbx'),b.dataset.swb,'bild');return a||b};
document.addEventListener('click',tipp);document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('.sbx g[data-fn]')){e.preventDefault();tipp(e)}});
})();
