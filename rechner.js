/* Rechner: welche Sicherung, welcher RCD, welches Kabel. Steht im Kapitel Schaltplan unter den Beispielanlagen.
   Wird von lesen.js aufgerufen, sobald der Abschnitt #beispiele steht. */
window.RECHNER=({S,N,esc,q,$,el,de,zeigPlan,nach})=>{
const W3=Math.sqrt(3),qm=x=>String(x).replace('.',',')+' mm²',
/* Belastbarkeit in A nach DIN VDE 0298-4, Kupfer, PVC, 30 °C: je Verlegeart [zwei, drei belastete Adern] */
IZ=[[1.5,{A2:[15.5,13],B2:[16.5,15],C:[19.5,17.5],E:[22,18.5]}],[2.5,{A2:[18.5,17.5],B2:[23,20],C:[27,24],E:[30,25]}],[4,{A2:[25,23],B2:[30,27],C:[36,32],E:[40,34]}],[6,{A2:[32,29],B2:[38,34],C:[46,41],E:[51,43]}],[10,{A2:[43,39],B2:[52,46],C:[63,57],E:[70,60]}],[16,{A2:[57,52],B2:[69,62],C:[85,76],E:[94,80]}],[25,{A2:[75,68],B2:[90,80],C:[112,96],E:[119,101]}],[35,{A2:[92,83],B2:[111,99],C:[138,119],E:[148,126]}]],
VA={A2:'in gedämmter Wand',B2:'im Rohr oder Kanal',C:'direkt auf oder in der Wand',E:'frei in Luft, auf Kabelrinne'},
FH=[1,.8,.7,.65,.6,.57],FT={20:1.12,25:1.06,30:1,35:.94,40:.87,45:.79,50:.71},LS=[10,16,20,25,32,40,50,63],FI=[25,40,63],
/* d Dauerlast, r Reserve 10 %, im kleinster LS, qm kleinster Querschnitt nach Hersteller, g Grenze Spannungsfall */
G={wb37:{n:'Wallbox 3,7 kW',p:3.68,ph:1,fix:1,z:'ev',c:'C',d:1,qm:2.5,a:'wb'},wb11:{n:'Wallbox 11 kW',p:11,ph:3,fix:1,z:'ev',c:'C',d:1,qm:2.5,a:'wb'},wb22:{n:'Wallbox 22 kW',p:22,ph:3,fix:1,z:'ev',c:'C',d:1,qm:6,a:'wb'},
wr:{n:'PV-Wechselrichter',p:10,ph:3,z:'wr',c:'B',d:1,r:1,im:16,g:1,a:'wr'},ba:{n:'Speicher-Wechselrichter',p:5,ph:3,z:'wr',c:'B',d:1,r:1,im:16,g:1,a:'wr'},wp:{n:'Wärmepumpe',p:6,ph:3,z:'wp',c:'B',d:1,r:1,im:16,a:'wp'},
he:{n:'Elektroherd',p:11,ph:3,z:'la',c:'B',im:16,a:'fe',qm:2.5},dl:{n:'Durchlauferhitzer',p:21,ph:3,z:'la',c:'B',a:'fe'},st:{n:'Steckdosen',p:3.68,ph:1,fix:1,z:'la',c:'B',a:'st'},li:{n:'Licht',p:.5,ph:1,z:'la',c:'B',a:'li'},ei:{n:'Eigenes Gerät',p:5,ph:3,z:'la',c:'B',a:'ei'}};

/* ---------- Rechnen ---------- */
const rechne=o=>{const g=G[o.g],p=g.fix?g.p:o.p,ph=o.ph,ib=ph===3?p*1000/(W3*400):p*1000/230,res=o.res?.9:1,need=Math.max(ib/res,g.im||0),In=LS.find(x=>x>=need-.02),f=FH[o.h-1]*FT[o.t],iu=g.a==='wr'?ib:In,
 du=(a,l=o.l)=>(ph===3?W3*iu*l/(56*a*400):2*iu*l/(56*a*230))*100,
 z=In?IZ.map(([a,t])=>{const i0=t[o.v][ph===3?1:0],iz=i0*f;return{a,i0,iz,du:du(a),s:iz>=In-.005,u:du(a)<=o.gr+.0005,m:a>=(g.qm||1.5)}}):[],i=z.findIndex(x=>x.s&&x.u&&x.m);
 let e=i;if(i>=0&&g.d&&z[i].a<=10&&ib/z[i].iz>(g.a==='wb'?.55:.7))e=i+1;
 return{g,p,ph,ib,res,need,In,f,iu,z,i,e,Q:z[i],E:z[e],lm:e>=0?o.gr/du(z[e].a,1):0,fi:fi(g,o,In),ia:In*(o.c==='C'?10:5)}};
/* RCD: t Haupttext, u Untertext, w Begründung, j nötig */
const fi=(g,o,In)=>{const tt=o.n==='TT',A=In<=40?40:63,kl=In<=25?' 25 A würden zum LS-Schalter auch passen, 40 A ist die übliche Größe und lässt Luft.':'';
 if(g.a==='wb')return{j:1,m:30,A,t:`${A} A, 30 mA`,u:o.dc?'Typ A':'Typ B, oder Typ A EV',w:`Jede Wallbox braucht einen eigenen RCD mit 30 mA. ${o.dc?'Deine Wallbox erkennt Gleichfehlerströme ab 6 mA selbst, deshalb reicht vorne Typ A.':'Deine Wallbox erkennt Gleichfehlerströme nicht selbst. Ein normaler Typ A könnte davon blind werden, deshalb Typ B oder Typ A EV.'} Steckt der RCD schon in der Wallbox, braucht es im TT-System trotzdem einen Fehlerschutz für die Zuleitung.${kl}`,y:o.dc?'Typ A':'Typ B'};
 if(g.a==='st'||g.a==='li')return{j:1,m:30,A:40,t:'40 A, 30 mA',u:'Typ A',w:`${g.a==='st'?'Steckdosen bis 32 A, die jeder benutzen kann, brauchen immer 30 mA.':'Lichtstromkreise in Wohnungen brauchen seit 2018 ebenfalls 30 mA.'} Hinter einem RCD dürfen mehrere Stromkreise sitzen. Wie viele, zeigt der Rechner weiter unten.`,y:'Typ A'};
 const ty=g.a==='wr'?'Typ B, oder Typ A mit Freigabe des Herstellers':g.a==='wp'?'Typ B, wenn der Hersteller nichts anderes freigibt':'Typ A',mA=g.a==='wr'?100:30;
 if(tt)return{j:1,m:mA,A,t:`${A} A, ${mA} mA`,u:ty,w:`Im TT-System schaltet der LS-Schalter bei einem Fehler zum Gehäuse meist nicht schnell genug ab. Deshalb braucht hier jeder Abgang einen RCD. ${g.a==='wr'?'30 mA sind für einen fest angeschlossenen Wechselrichter nicht verlangt. Er hat im Betrieb kleine Ableitströme und würde einen 30-mA-RCD oft grundlos auslösen, deshalb nennen viele Hersteller 100 bis 300 mA. Nimm den Wert aus der Montageanleitung. In Scheunen und Holzhäusern höchstens 300 mA wegen Brandschutz.':g.a==='wp'?'Wärmepumpen mit Drehzahlregelung können Gleichfehlerströme erzeugen, darum der Blick in die Anleitung.':''}${kl}`,y:g.a==='wr'||g.a==='wp'?'Typ nach Hersteller':'Typ A'};
 return{j:0,m:0,A,t:'nicht vorgeschrieben',u:'im TN-System bei festem Anschluss',w:`Im TN-System schaltet der LS-Schalter bei einem Fehler zum Gehäuse selbst schnell genug ab, wenn die Schleifenimpedanz passt (siehe Rechenweg). Einen RCD brauchst du nur, wenn Hersteller, Netzbetreiber oder der Ort ihn verlangen, zum Beispiel Bad, Scheune oder Holzhaus. Dann: ${A} A, ${ty}.`}};

/* ---------- Seite ---------- */
const sel=(id,t,l,w,x='')=>`<label for="skr-${id}"${x}>${t}<select id="skr-${id}">${l.map(([v,n])=>`<option value="${v}"${String(v)===String(w)?' selected':''}>${n}</option>`).join('')}</select></label>`;
const sec=el(`<section class="white" id="skr"><h2>Welche Sicherung, welcher RCD, welches Kabel?</h2>
<p>Wähl das Gerät. Der Rechner zeigt die drei Größen, die im Schaltplan stehen, und darunter, wie sie zustande kommen.</p>
<div class="two skr2"><div class="calc"><div class="f">
${sel('g','Gerät',Object.entries(G).map(([k,g])=>[k,g.n]),'wb11')}
<label for="skr-p" id="skr-pl"><span id="skr-pt">Leistung (kW)</span><input id="skr-p" type="number" min="0.1" max="60" step="0.1" inputmode="decimal"></label>
${sel('ph','Anschluss',[[3,'Dreiphasig, 400 V'],[1,'Einphasig, 230 V']],3)}
<label for="skr-l">Länge der Leitung (m)<input id="skr-l" type="number" min="1" max="200" step="1" inputmode="decimal" value="15"></label>
${sel('v','Verlegung',Object.entries(VA).map(([k,t])=>[k,t[0].toUpperCase()+t.slice(1)+' ('+k+')']),'B2')}
${sel('n','Netzform',[['TT','TT, eigener Erder (Jena)'],['TN','TN, Schutzleiter vom Netz']],'TT')}
<label class="cb" for="skr-dc" id="skr-dcl"><input type="checkbox" id="skr-dc" checked>Wallbox erkennt 6 mA Gleichstrom selbst</label></div>
<details class="zr"><summary>Genauer einstellen</summary><div class="f">
${sel('h','Belastete Leitungen nebeneinander',[[1,'nur diese'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']],1)}
${sel('t','Wärmster Ort der Leitung',Object.keys(FT).map(t=>[t,t+' °C']),30)}
${sel('c','Auslöseverhalten',[['B','B'],['C','C']],'C')}
${sel('o','Ort',[['i','Im Haus'],['a','Im Freien oder in der Erde']],'i')}
${sel('gr','Größter Spannungsfall',[[1,'1 %'],[1.5,'1,5 %'],[3,'3 %']],3)}
<label class="cb" for="skr-res"><input type="checkbox" id="skr-res">10 % Reserve für Dauerlast</label></div></details></div>
<div data-neben aria-live="polite"><div class="erg" id="skr-e"></div></div></div>
<div id="skr-w"></div>
<div data-neben><h3>So steht es im Schaltplan</h3><p class="note">Tipp auf ein Zeichen, dann steht daneben, warum es so groß ist.</p><div class="pg"><div class="bild"><div class="scroll ph" id="skr-s"></div></div><div id="skr-i" aria-live="polite"></div></div></div>
<h3>Rechenweg</h3><ol id="skr-r" class="rw"></ol>
<h3>Warum dieser Querschnitt und kein anderer?</h3><table class="zw" id="skr-q"><thead><tr><th>Kupfer</th><th>verträgt</th><th>Spannungs­fall</th><th style="text-align:end">Ergebnis</th></tr></thead><tbody></tbody></table>
<h3>Alle üblichen Größen auf einen Blick</h3><p>Gerechnet mit deinen Angaben zu Länge, Verlegung und Temperatur. Tipp auf eine Zeile, um sie oben zu öffnen.</p><table class="zw gg" id="skr-a"><thead><tr><th>Gerät</th><th>Strom</th><th>LS</th><th style="text-align:end">Kabel</th></tr></thead><tbody></tbody></table>
<p class="note">Grundlagen: Belastbarkeit und Faktoren nach DIN VDE 0298-4 für Kupfer mit PVC ${q(55)}, Leitungslänge und Spannungsfall ${q(23)}${q(29)}, Wallbox ${q(58)}${q(59)}, Wechselrichter ${q(57)}. Die Empfehlung für eine Stufe mehr Querschnitt und die Grenze von 1 % bei der PV sind übliche Praxis, keine Pflicht. Der Rechner ist zum Lernen gedacht. Die Auslegung einer echten Anlage macht eine Elektrofachkraft, und die Montageanleitung des Geräts geht vor.</p></section>`);
nach.after(sec);
const wie=el(`<section id="skw"><h2>Wonach sich die Größen richten</h2>
<h3>LS-Schalter: erst der Strom, dann die nächste Größe</h3>
<p>Der LS-Schalter schützt die <b>Leitung</b>, nicht das Gerät. Er muss größer sein als der Strom, den das Gerät zieht, und kleiner als der Strom, den die Leitung verträgt. Als Merksatz: <b>I<sub>b</sub> ≤ I<sub>n</sub> ≤ I<sub>z</sub></b>, also Betriebsstrom, Nennstrom der Sicherung, Belastbarkeit der Leitung. ${q(55)}</p>
<table class="zw2"><tbody><tr><th>Dreiphasig</th><td>Strom = Leistung ÷ (√3 × 400 V). Faustregel: kW mal 1,44. Aus 11 kW werden 16 A.</td></tr><tr><th>Einphasig</th><td>Strom = Leistung ÷ 230 V. Faustregel: kW mal 4,35. Aus 3,7 kW werden 16 A.</td></tr><tr><th>Größen</th><td>10, 16, 20, 25, 32, 40, 50 und 63 A. Dazwischen gibt es fast nichts, also wird aufgerundet.</td></tr></tbody></table>
<h3>Warum beim Wechselrichter 20 A und nicht 16 A?</h3>
<p>10 kVA sind 14,4 A. Ein LS-Schalter mit 16 A würde rechnerisch passen. Die Sonne scheint aber stundenlang, und viele LS-Schalter sitzen dicht nebeneinander und wärmen sich gegenseitig. Dann lösen sie früher aus. SMA rechnet bei mehr als einer Stunde Dauerlast mit dem Faktor 0,9. ${q(57)} 14,4 A ÷ 0,9 sind 16,04 A, knapp zu viel für 16 A. Also 20 A.</p>
<h3>Und bei der Wallbox?</h3>
<p>11 kW sind genau 16 A, 22 kW genau 32 A. Üblich sind LS-Schalter mit 16 A und 32 A. ${q(59)} Sie laufen dann an ihrer Grenze. Löst so ein Schalter im warmen Schrank aus, hilft Abstand zum Nachbarn oder die nächste Größe. Das geht nur, wenn die Leitung und die Anleitung der Wallbox es erlauben.</p>
<h3>B oder C?</h3>
<p>Beide halten denselben Dauerstrom aus. Der Unterschied ist der kurze Stromstoß beim Einschalten. <b>B</b> schaltet sofort ab, wenn das 3- bis 5-Fache fließt, <b>C</b> erst beim 5- bis 10-Fachen. B ist Standard für Steckdosen, Licht, Herd und meist für Wechselrichter. C nimmt man, wenn das Gerät beim Einschalten viel Strom zieht, und oft für Wallboxen. ${q(58)} Der Haken an C: Im TN-System muss im Fehlerfall doppelt so viel Strom fließen, damit er schnell genug abschaltet. Bei langen Leitungen klappt das nicht immer.</p>
<h3>1-polig oder 3-polig?</h3>
<p>Das richtet sich nach dem Gerät. Hat es 230 V und einen Außenleiter, reicht ein 1-poliger Schalter und eine Leitung mit drei Adern. Läuft es mit 400 V, muss der Schalter alle drei Außenleiter gemeinsam trennen, und die Leitung hat fünf Adern. Einphasig einspeisen oder laden geht in der Regel nur bis 4,6 kVA, sonst wird das Netz schief belastet.</p>
<h3>RCD: 40 A und 30 mA sind zwei verschiedene Dinge</h3>
<p>Die <b>40 A</b> sagen, wie viel normaler Strom dauernd durch den RCD fließen darf. Damit löst er nicht aus. Die <b>30 mA</b> sagen, bei welchem Fehlerstrom er abschaltet. Der RCD vergleicht, was hineinfließt und was zurückkommt. Fehlt etwas, fließt es irgendwo zur Erde, vielleicht durch einen Menschen.</p>
<p>Ein RCD schützt <b>nicht vor Überlast</b>. Fließen 60 A durch einen 40-A-RCD, wird er heiß und geht kaputt. Deshalb muss vor oder hinter ihm etwas sitzen, das den Strom auf 40 A begrenzt. ${q(56)}</p>
<h3>Wann 30 mA, wann mehr?</h3>
<table class="zw2"><tbody><tr><th>30 mA</th><td>Schutz für Menschen. Pflicht bei Steckdosen bis 32 A, bei Licht in Wohnungen, im Bad und bei jeder Wallbox. ${q(44)}${q(56)}</td></tr><tr><th>100 mA</th><td>Für fest angeschlossene Wechselrichter, die mit 30 mA grundlos auslösen würden. ${q(60)}</td></tr><tr><th>300 mA</th><td>Schutz vor Brand, zum Beispiel in Scheunen und Holzhäusern. ${q(57)}</td></tr></tbody></table>
<h3>RCD Typ A, F oder B?</h3>
<table class="zw2"><tbody><tr><th>Typ A</th><td>Der normale Haushaltstyp. Reicht auch für eine Wallbox, die Gleichstrom ab 6 mA selbst erkennt. ${q(58)}</td></tr><tr><th>Typ F</th><td>Für einphasige Geräte mit Drehzahlregelung wie manche Waschmaschinen. ${q(56)}</td></tr><tr><th>Typ B</th><td>Erkennt auch glatten Gleichstrom. Nötig bei Wallboxen ohne eigene Erkennung. Bei PV nur dann nicht, wenn der Hersteller Typ A freigibt. ${q(57)} Bei dreiphasigen Umrichtern wie in vielen Wärmepumpen nach Anleitung. ${q(59)}</td></tr></tbody></table>
<h3>Wann 40 A, wann 63 A?</h3>
<p>Es reicht, wenn eine von zwei Bedingungen stimmt: Die Sicherung <b>davor</b> ist nicht größer als der RCD. Oder die LS-Schalter <b>dahinter</b> sind je Außenleiter zusammen nicht größer als der RCD. ${q(56)} Probier es aus:</p>
<div class="calc"><div class="f"><label for="sgr-e">LS B16, 1-polig, dahinter (Stück)<input id="sgr-e" type="number" min="0" max="24" step="1" value="5" inputmode="numeric"></label>
<label for="sgr-d">LS B16, 3-polig, dahinter (Stück)<input id="sgr-d" type="number" min="0" max="6" step="1" value="0" inputmode="numeric"></label>
${sel('gv','Sicherung davor (SLS)',[[35,'35 A'],[40,'40 A'],[50,'50 A'],[63,'63 A']],50).replaceAll('skr-gv','sgr-v')}</div><output class="vd" id="sgr-o" style="margin-top:16px" aria-live="polite"></output><p id="sgr-t" style="margin-top:8px"></p></div>
<h3>Was heißt NYM-J 5×4 mm²?</h3>
<table class="zw2"><tbody><tr><th>NYM</th><td>Mantelleitung für feste Verlegung im Haus, auf, in oder unter Putz. Nicht in die Erde und nicht ungeschützt in die Sonne.</td></tr><tr><th>NYY</th><td>Dickeres schwarzes Kabel für draußen und für die Erde. Zum Carport oder zur Garage über den Hof.</td></tr><tr><th>J</th><td>Mit grün-gelbem Schutzleiter. O wäre ohne.</td></tr><tr><th>5</th><td>Fünf Adern: L1, L2, L3, N, Schutzleiter. Für alles mit 400 V. Drei Adern reichen bei 230 V.</td></tr><tr><th>4 mm²</th><td>Querschnitt jeder Ader. Mehr Kupfer heißt: verträgt mehr Strom, wird weniger warm, verliert weniger Spannung.</td></tr></tbody></table>
<h3>Wann 2,5, wann 4, wann mehr?</h3>
<p>Der Querschnitt muss drei Hürden nehmen. Die strengste entscheidet.</p>
<ol><li><b>Wärme:</b> Die Leitung muss mindestens so viel vertragen wie der LS-Schalter durchlässt. In einer gedämmten Wand wird sie die Wärme schlecht los und verträgt weniger als frei auf der Wand. Auch warme Räume und viele Leitungen im Bündel drücken den Wert. ${q(55)}</li>
<li><b>Spannungsfall:</b> Auf einer langen Leitung geht Spannung verloren. Vom Zähler bis zum Gerät sollen es höchstens 3 % sein. ${q(29)} Bei der PV steigt die Spannung am Wechselrichter stattdessen an. Dort plant man meist mit höchstens 1 %, damit er sich nicht wegen zu hoher Spannung abschaltet.</li>
<li><b>Abschalten im Fehlerfall:</b> Im TN-System muss bei einem Fehler genug Strom fließen, damit der LS-Schalter sofort auslöst. Eine lange, dünne Leitung bremst ihn. Im TT-System übernimmt das der RCD.</li></ol>
<p><b>Praxis:</b> Für 11 kW nennt go-e 2,5 bis 6 mm², für 22 kW 6 bis 10 mm². ${q(58)} Wer gleich 4 oder 6 mm² legt, hat kühlere Leitungen, weniger Verluste und Reserve für später. Das Kabel kostet wenig, die Wand wieder aufzumachen viel.</p>
<h3>Reihenfolge zum Merken</h3>
<ol><li>Leistung in Strom umrechnen</li><li>LS-Schalter: nächste Größe nach oben, bei Dauerlast mit Reserve</li><li>RCD: nötig? Wie viel mA? Welcher Typ? Nennstrom mindestens wie der LS-Schalter</li><li>Kabel: verträgt mindestens den LS-Schalter, dann Länge prüfen</li><li>Anleitung des Geräts und Vorgaben des Netzbetreibers gegenlesen</li></ol></section>`);
sec.after(wie);

/* ---------- Anzeige ---------- */
const V=i=>$('skr-'+i),za=(i,a,b,c)=>{const x=parseFloat(V(i).value);return isNaN(x)?a:Math.min(c,Math.max(b,x))};
const lage=()=>({g:V('g').value,p:za('p',1,.1,60),ph:+V('ph').value,l:za('l',1,1,200),v:V('v').value,n:V('n').value,dc:V('dc').checked,h:+V('h').value,t:+V('t').value,c:V('c').value,o:V('o').value,gr:+V('gr').value,res:V('res').checked});
const kabel=(r,o,x)=>`${o.o==='a'?'NYY-J':'NYM-J'} ${r.ph===3?5:3}×${qm(x.a)}`,lsT=(r,o)=>`${o.c}${r.In}, ${r.ph===3?3:1}-polig`;
let ak=null;
function zeig(){const o=lage(),g=G[o.g],r=rechne(o);V('pl').hidden=!!g.fix;V('ph').closest('label').hidden=!!g.fix;V('dcl').hidden=g.a!=='wb';V('pt').textContent=g.a==='wr'?'Leistung (kVA)':g.a==='wp'?'Elektrische Leistung (kVA)':'Leistung (kW)';
 const w=[];if(g.a==='wr'&&o.ph===1&&r.p>4.6)w.push('Einphasig sind in der Regel höchstens 4,6 kVA erlaubt. Nimm einen dreiphasigen Wechselrichter.');if(g.a!=='wr'&&!g.fix&&o.ph===1&&r.p>4.6)w.push('Über 4,6 kVA gehört ein Gerät in der Regel dreiphasig angeschlossen, sonst wird ein Außenleiter zu stark belastet.');
 if(r.p>12&&g.a!=='wr')w.push('Über 12 kVA brauchst du vorher die Zustimmung des Netzbetreibers.');if((g.a==='wb'&&r.p>4.2)||(g.a==='wp'&&r.p>4.2)||(o.g==='ba'&&r.p>4.2))w.push('Über 4,2 kW gilt § 14a: Das Gerät muss sich dimmen lassen. Plane die Steuerleitung gleich mit.');if(g.a==='wr'&&r.p>30)w.push('Über 30 kVA braucht es einen zentralen NA-Schutz.');if(o.g==='dl')w.push('Im Bad gelten zusätzliche Regeln (DIN VDE 0100-701).');
 if(!r.In||r.i<0){V('e').innerHTML=`<p class="vd">Hier endet der Rechner</p><p>${r.In?'Kein Querschnitt bis 35 mm² reicht. Kürzerer Weg, andere Verlegung oder eigene Berechnung nötig.':`${de(r.ib,1)} A sind mehr, als ein LS-Schalter bis 63 A mit Reserve schafft. Hier kommen NH-Sicherungen oder Leistungsschalter zum Einsatz, ausgelegt von einem Planungsbüro.`}</p>`;sec.classList.add('leer');V('w').innerHTML=w.map(x=>`<p class="wi">${x}</p>`).join('');tab(o);return}sec.classList.remove('leer');
 const K=kabel(r,o,r.E),mehr=r.e>r.i;
 V('e').innerHTML=`<div><span>LS-Schalter</span><b>${lsT(r,o)}</b><p>${de(r.ib,1)} A Betriebsstrom${r.res<1?`, mit Reserve ${de(r.ib/r.res,2)} A`:''}. ${r.In===g.im&&r.ib/r.res<g.im-4?'Kleiner ist hier nicht üblich.':'Nächste Größe nach oben.'}</p></div>
<div><span>RCD</span><b>${r.fi.t}</b><p>${r.fi.u}</p></div>
<div><span>Kabel</span><b>${K}</b><p>${mehr?`Rechnerisch reichen ${qm(r.Q.a)}. Eine Stufe mehr ist bei Dauerlast zu empfehlen.`:`Verträgt ${de(r.E.iz,1)} A, abgesichert mit ${r.In} A.`} Vom Spannungsfall her darf es bis zu ${de(Math.floor(r.lm))} m lang sein.</p></div>`;
 V('w').innerHTML=w.map(x=>`<p class="wi">${x}</p>`).join('');
 /* Plan */
 const ei=g.a==='wr'||g.a==='wp'?'kVA':'kW',lst=g.fix?g.n:`${g.n} ${de(r.p,1)} ${ei}`,
 eL=`${r.g.n} zieht ${de(r.ib,1)} A je Außenleiter. ${r.res<1?`Bei Dauerlast wird der LS-Schalter nur zu 90 % belastet, er muss also mindestens ${de(r.ib/r.res,2)} A haben. `:''}Die passende Größe ist ${r.In} A. ${o.c==='C'?'C, weil das Gerät beim Einschalten kurz mehr Strom ziehen kann.':'B ist der Standard, wenn der Hersteller nichts anderes verlangt.'}`,
 eK=`Der LS-Schalter lässt ${r.In} A durch, also muss die Leitung mindestens ${r.In} A vertragen. ${qm(r.E.a)} vertragen bei dir ${de(r.E.iz,1)} A (Verlegung ${VA[o.v]}, ${o.t} °C). Der Spannungsfall liegt bei ${de(r.E.du,2)} %.${mehr?` ${qm(r.Q.a)} würden gerade reichen, aber die Leitung läuft stundenlang fast voll. Mit ${qm(r.E.a)} bleibt sie kühler.`:''}`;
 const bau=()=>{const e=N(g.z,lst,[],{e:`${r.ph===3?`${de(r.p,2)} ${ei} ÷ (√3 × 400 V)`:`${de(r.p,2)} ${ei} ÷ 230 V`} = ${de(r.ib,1)} A. Mit diesem Strom beginnt die ganze Auslegung.`,nw:1}),k=N('ka',`${K}, ${de(o.l)} m`,[e],{e:eK,nw:1}),f=r.fi.j?N('rcd',`RCD ${r.fi.A} A, ${r.fi.m} mA, ${r.fi.y}`,[k],{e:r.fi.w,nw:1}):k;
  return N('bus','Stromkreisverteiler',[N('mcb',`LS ${lsT(r,o)}`,[f],{e:eL,nw:1})],{e:'Im Stromkreisverteiler bekommt das Gerät einen eigenen Abgang.'})};
 zeigPlan(V('s'),V('i'),{t:lst,b:bau,ohne:1},null,ak===null?1:Math.min(ak,r.fi.j?4:3),{num:1,merke:j=>ak=j});
 /* Rechenweg */
 V('r').innerHTML=[`<b>Betriebsstrom.</b> I<sub>b</sub> = ${r.ph===3?`${de(r.p,2)} ${ei} ÷ (√3 × 400 V)`:`${de(r.p,2)} ${ei} ÷ 230 V`} = <b>${de(r.ib,1)} A</b>`,
 `<b>LS-Schalter.</b> ${r.res<1?`Mit Reserve für Dauerlast: ${de(r.ib,1)} A ÷ 0,9 = ${de(r.ib/r.res,2)} A. `:''}Nächste Größe: <b>${r.In} A</b>${g.im===r.In&&r.ib/r.res<10?' (kleiner ist bei diesem Gerät nicht üblich)':''}`,
 `<b>Leitung, Wärme.</b> ${qm(r.Q.a)} vertragen laut Tabelle ${de(r.Q.i0,1)} A${r.f!==1?`. Mal ${de(FH[o.h-1],2)} (Häufung) mal ${de(FT[o.t],2)} (Temperatur) = ${de(r.Q.iz,1)} A`:''}. Das ist mindestens so viel wie ${r.In} A: passt`,
 `<b>Leitung, Spannungsfall.</b> Mit ${qm(r.E.a)}: ${r.ph===3?'√3':'2'} × ${de(r.iu,1)} A × ${de(o.l)} m ÷ (56 × ${de(r.E.a,1)} mm² × ${r.ph===3?400:230} V) = <b>${de(r.E.du,2)} %</b>, erlaubt sind hier ${de(o.gr,1)} %. ${g.a==='wr'?'Gerechnet mit dem Strom des Wechselrichters':'Gerechnet mit dem Nennstrom des LS-Schalters'}`,
 mehr?`<b>Empfehlung.</b> ${g.n} läuft stundenlang, und ${qm(r.Q.a)} wären zu ${de(r.ib/r.Q.iz*100)} % ausgelastet. Darum eine Stufe mehr: <b>${qm(r.E.a)}</b>, ausgelastet zu ${de(r.ib/r.E.iz*100)} %`:`<b>Auslastung.</b> Die Leitung ist im Betrieb zu ${de(r.ib/r.E.iz*100)} % ausgelastet`,
 o.n==='TT'?`<b>Abschalten im Fehlerfall (TT).</b> Der RCD übernimmt. Der Erder darf höchstens 50 V ÷ ${r.fi.m} mA = <b>${de(50/r.fi.m*1000)} Ω</b> haben, in der Praxis soll er viel besser sein`:`<b>Abschalten im Fehlerfall (TN).</b> Der LS-Schalter ${o.c}${r.In} löst sofort aus ab ${o.c==='C'?10:5} × ${r.In} A = ${r.ia} A. Dafür darf die Schleifenimpedanz höchstens 230 V ÷ ${r.ia} A = <b>${de(230/r.ia,2)} Ω</b> sein. Die Leitung selbst bringt davon schon ${de(2*o.l/(56*r.E.a),2)} Ω mit, den Rest misst man vor Ort ${q(57)}`].map(x=>`<li>${x}.</li>`).join('');
 V('q').tBodies[0].innerHTML=r.z.slice(0,Math.min(r.z.length,Math.max(5,r.e+2))).map((x,i)=>`<tr class="${i===r.e?'ok':x.s&&x.u&&x.m?'':'no'}"><td>${qm(x.a)}</td><td>${de(x.iz,1)} A</td><td>${de(x.du,2)} %</td><td style="text-align:end">${!x.s?`zu wenig für ${r.In} A`:!x.u?'zu lang dafür':!x.m?'unter dem üblichen Mindestmaß':i===r.e?(mehr?'empfohlen':'passt'):i===r.i?'reicht gerade':'mehr als nötig'}</td></tr>`).join('');
 tab(o)}
const AL=[['wb37'],['wb11'],['wb22'],['wr',5],['wr',8],['wr',10],['wr',15],['wr',20],['wr',25],['wr',30],['wp',6],['wp',10],['he',11],['dl',21],['dl',24],['st'],['li',.5]];
const voll=(k,p,o)=>{const g=G[k];return{...o,g:k,p:p??g.p,ph:g.ph,c:g.c,res:!!g.r,gr:g.g||3}};
function tab(o){V('a').tBodies[0].innerHTML=AL.map(([k,p],i)=>{const u=voll(k,p,o),r=rechne(u),g=G[k];return`<tr data-al="${i}" tabindex="0" role="button"><td>${g.n.replace('PV-','')}${p&&k!=='he'&&k!=='li'?` ${de(p,1)} ${g.a==='wr'||g.a==='wp'?'kVA':'kW'}`:''}</td><td>${de(r.ib,1)} A</td><td>${r.In?u.c+r.In:'–'}</td><td style="text-align:end">${r.i<0?'–':`${r.ph===3?5:3}×${qm(r.E.a)}`}</td></tr>`}).join('')}
const setz=(k,p,x={})=>{const g=G[k];V('g').value=k;V('p').value=p??g.p;V('ph').value=x.ph||g.ph;V('c').value=x.c||g.c;V('res').checked=!!g.r;V('gr').value=g.g||3;if(x.l)V('l').value=x.l;if(x.dc!==undefined)V('dc').checked=x.dc;ak=null;zeig()};
V('g').onchange=()=>setz(V('g').value);sec.querySelectorAll('.calc input,.calc select').forEach(e=>{if(e.id!=='skr-g')e.addEventListener('input',zeig)});
const zur=()=>{const b=sec.querySelector('.skr2');b.scrollIntoView()};const al=e=>{const t=e.target.closest('[data-al]');if(t){const[k,p]=AL[t.dataset.al];setz(k,p);zur()}};V('a').onclick=al;V('a').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();al(e)}};
/* RCD für eine Gruppe */
const gr=()=>{const z=(i,m)=>Math.min(m,Math.max(0,Math.round(+$(i).value||0))),e=z('sgr-e',24),d=z('sgr-d',6),v=+$('sgr-v').value,je=Math.ceil(e/3)+d,s=je*16,hin=FI.slice(1).find(x=>x>=s),vor=FI.slice(1).find(x=>x>=v),a=Math.min(hin||99,vor||99);
 $('sgr-o').textContent=je?`RCD ${a} A`:'Noch nichts angeschlossen';$('sgr-t').innerHTML=!je?'Trag ein, was hinter dem RCD sitzt.':`Dahinter: ${je} LS-Schalter auf dem vollsten Außenleiter, ${je} × 16 A = <b>${s} A</b>${s<=40?', das passt zu 40 A':s<=63?', zu viel für 40 A':', zu viel für 40 und für 63 A'}. Davor: <b>${v} A</b>${v<=40?', das passt zu 40 A':', zu viel für 40 A, passt zu 63 A'}. ${a===40?'Eine Bedingung reicht, also genügen 40 A.':'Beide Bedingungen sind für 40 A verfehlt, also 63 A. Oder du verteilst die Stromkreise auf mehrere RCD mit 40 A.'} Gerechnet mit gleichmäßig verteilten Außenleitern.`};
['sgr-e','sgr-d','sgr-v'].forEach(i=>$(i).addEventListener('input',gr));gr();setz('wb11');
/* Aus einem Plan heraus öffnen: Gerät unter dem Zeichen suchen */
const such=n=>{const l=(n.l||'').replace(/­/g,'').replace(/ /g,' ');if(n.s==='ev')return/22 kW/.test(l)?['wb22']:/3,7 kW/.test(l)?['wb37']:['wb11'];const m=l.match(/([\d.]+(?:,\d+)?) kVA/),p=m&&parseFloat(m[1].replace('.','').replace(',','.'));if(n.s==='wp')return['wp',p||6];if(n.s==='wr'&&p&&p<=33)return['wr',p];if(n.s==='la'&&/herd/i.test(l))return['he',11];if(n.s==='la'&&/Steckdosen|Haushalt/.test(l))return['st'];for(const c of n.c){const r=such(c);if(r)return r}return null};
document.addEventListener('click',e=>{const b=e.target.closest('[data-skr]');if(b){const[k,p,l]=b.dataset.skr.split('|');window.NA.go('skr');setz(k,p?+p:undefined,l?{l:+l}:{})}});
return{fuer(n){if(!['mcb','rcd','ka'].includes(n.s)||/Hauptleitung|SLS/.test(n.l||''))return'';const r=such(n);if(!r)return'';let l='';(function w(k){const m=(k.l||'').match(/mm², (\d+) m/);if(m)l=m[1];k.c.forEach(w)})(n);return`<button type="button" class="info" data-skr="${r[0]}|${r[1]??''}|${l}">Größe nachrechnen</button>`}}};
