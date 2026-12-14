/* Leistungsbedarf nach DIN 18015-1, Jahresverbrauch nach Personen, Umrechnung kW und kVA. Vor lesen.js laden. */
(()=>{
const{$,ein}=window.NA,de=(n,d=0)=>n.toLocaleString('de-DE',{maximumFractionDigits:d}),R3=Math.sqrt(3)*.4;
/* [Wohnungen, ohne, mit elektrischem Warmwasser] in kVA: Stromnetz Berlin, Erläuterungen zu den TAB, 12/2023, Tabelle 2 */
const W=[[1,14.5,34],[2,24,52],[3,32,64],[4,37,73],[5,41,81],[6,44,87],[7,47,93],[8,50,98],[9,53,103],[10,55,107],[11,57,110],[12,59,113],[13,61,116],[14,63,119],[15,65,122],[16,67,125],[17,69,128],[18,70,130],[19,71,132],[20,72,134],[22,74,138],[24,76,142],[26,78,146],[28,80,150],[30,82,153],[32,84,156],[34,86,159],[36,87,161],[38,88,163],[40,89,165],[45,92,170],[50,95,175],[55,97,179],[60,99,183],[65,101,186],[70,102,189],[80,104,195],[90,106,200],[100,108,205]];
/* kWh je Jahr [Haus ohne, Haus mit, Wohnung ohne, Wohnung mit]: Stromspiegel */
const P=[[1800,2100,1200,1600],[2700,3200,1900,2500],[3500,4100,2400,3500],[3800,4700,2600,4000],[4500,6000,3100,5000]];
const NH=[35,50,63,80,100,125,160,200,250,315,400];
const wert=(n,s)=>{if(n>100)return W.at(-1)[s]+(n-100)*(s===1?.2:.4);const i=W.findIndex(w=>w[0]>=n),b=W[i];if(b[0]===n)return b[s];const a=W[i-1];return a[s]+(b[s]-a[s])*(n-a[0])/(b[0]-a[0])};

/* ---------- Tabellen ---------- */
$('btb').tBodies[0].innerHTML=W.map(w=>`<tr><td>${w[0]}</td>${[1,2].map(s=>`<td><b>${de(w[s],1)} kVA</b><br><span class="note">${de(w[s]/R3)} A</span></td>`).join('')}</tr>`).join('');
$('bts').tBodies[0].innerHTML=P.map((p,i)=>`<tr><td>${i===4?'5 und mehr':i+1}</td><td>${de(p[0])} / ${de(p[1])}</td><td>${de(p[2])} / ${de(p[3])}</td></tr>`).join('');

/* ---------- Kurven ---------- */
const kurve=(n,s,v)=>{const weit=n>30,mx=weit?100:30,my=weit?220:160,X=x=>40+x/mx*300,Y=y=>250-y/my*225,li=k=>{let d='';for(let i=1;i<=mx;i++)d+=(i===1?'M':'L')+X(i).toFixed(1)+' '+Y(wert(i,k)).toFixed(1);return d};
 let g='';for(let y=0;y<=my;y+=my>200?50:40)g+=`<path d="M40 ${Y(y)}H340" class="gi"/><text x="34" y="${Y(y)+4}" text-anchor="end">${y}</text>`;
 for(let x=weit?20:5;x<=mx;x+=weit?20:5)g+=`<text x="${X(x)}" y="268" text-anchor="middle">${x}</text>`;
 const xt=Math.min(n,mx),px=X(xt),py=Y(wert(xt,s)),re=px<200,ty=s===2?py-12:py+22;
 return`<svg viewBox="0 0 352 296" role="img" aria-label="Leistungsbedarf in kVA über der Zahl der Wohnungen. Bei ${n} Wohnungen ${de(v,1)} kVA.">${g}<path d="M40 250H340" class="ax"/><path d="${li(2)}" class="k1"/><path d="${li(1)}" class="k2"/>
 <text x="${X(mx*.97)}" y="${Y(wert(Math.round(mx*.8),2))-18}" text-anchor="end" class="b rt2">1: mit elektr. Warmwasser</text><text x="${X(mx*.97)}" y="${Y(wert(Math.round(mx*.5),1))+30}" text-anchor="end" class="b">2: ohne elektr. Warmwasser</text>
 ${n<=mx?`<path d="M${px} 250V${py}H40" class="hl"/><circle cx="${px}" cy="${py}" r="6" class="${s===2?'p1':'p2'}"/>`:''}
 <text x="40" y="14">kVA</text><text x="340" y="288" text-anchor="end">Wohnungen</text></svg>`};

/* ---------- Haushaltsrechner ---------- */
const haus=()=>{let n=Math.round(+$('dhw').value)||0;const ok=n>=1&&n<=300;if(!ok){$('bq1').innerHTML='<div><b>Wohnungen eingeben</b><p>Möglich sind 1 bis 300.</p></div>';$('bq2').innerHTML='';return}
 if(n>1)$('dhg').value='w';$('dhg').disabled=n>1;
 const el=$('dhe').checked,s=el?2:1,h=$('dhg').value==='h',p=+$('dhn').value,v=wert(n,s),a=v/R3,nh=NH.find(x=>x>=a),k1=P[p-1][(h?0:2)+(el?1:0)],k=k1*n,mi=k/8760,einz=wert(1,s)*n,zw=n<=100&&!W.some(w=>w[0]===n);
 $('bq1').innerHTML=`<div><span>Leistung, gleichzeitig (DIN 18015-1)</span><b>${de(v,1)} kVA</b><p>Das sind ${de(a,1)} A je Außenleiter. Nächste Sicherung im Hausanschluss: ${nh?nh+' A':'über 400 A, Sache des Netzbetreibers'}.${n>1?` Je Wohnung bleiben ${de(v/n,1)} kVA.`:''}${zw?' Zwischenwert, aus den Nachbarwerten berechnet.':''}</p></div>
 <div><span>Energie im Jahr (Stromspiegel)</span><b>${de(k)} kWh</b><p>${n>1?`${n} Wohnungen mit je ${de(k1)} kWh, `:''}${p===5?'5 und mehr Personen':p===1?'1 Person':p+' Personen'}${n>1?' je Wohnung':h?' im Haus':' in der Wohnung'}. Über das Jahr verteilt sind das im Schnitt nur ${de(mi,mi<10?2:1)} kW.</p></div>`;
 $('bq2').innerHTML=`<p class="wi">${n>1?`Ohne Gleichzeitigkeit wären es ${n} × ${de(wert(1,s),1)} = ${de(einz,1)} kVA. Die Norm rechnet mit ${de(v/einz*100)} % davon.`:`Ändere die Personenzahl: Der Jahresverbrauch ändert sich, die ${de(v,1)} kVA bleiben gleich.`} Wallbox, Wärmepumpe und andere große Geräte kommen oben drauf.</p>`;
 $('bkv').innerHTML=kurve(n,s,v)};
['dhw','dhn','dhg','dhe'].forEach(i=>$(i).addEventListener('input',haus));haus();

/* ---------- Umrechner ---------- */
const um=()=>{const w=parseFloat($('kvw').value),e=$('kve').value,c=parseFloat($('kvc').value),d=$('kvp').value==='3',f=d?R3:.23,ft=d?'(√3 × 400 V)':'230 V';
 if(!(w>0)||!(c>=.1&&c<=1)){$('kvo').innerHTML='<div><b>Werte prüfen</b><p>Der Wert muss größer als 0 sein, der cos φ zwischen 0,1 und 1.</p></div>';$('kvr').innerHTML='';$('kvd').innerHTML='';return}
 const S=e==='kW'?w/c:e==='kVA'?w:w*f,Pw=S*c,I=S/f,Q=Math.sqrt(Math.max(0,S*S-Pw*Pw)),z=x=>de(x,x<100?2:1),cc=de(c,2);
 $('kvo').innerHTML=`<div><span>Wirkleistung</span><b>${z(Pw)} kW</b></div><div><span>Scheinleistung</span><b>${z(S)} kVA</b><p>${c<1?`Darin stecken ${z(Q)} kvar Blindleistung.`:'Bei cos φ 1 sind kW und kVA gleich.'}</p></div><div><span>Strom${d?' je Außenleiter':''}</span><b>${de(I,1)} A</b>${c<1?`<p>Ohne Blindleistung wären es nur ${de(Pw/f,1)} A.</p>`:''}</div>`;
 const a=`<li><b>Strom:</b> ${z(S)} kVA × 1000 ÷ ${ft} = <b>${de(I,1)} A</b></li>`,k=`<li><b>Wirkleistung:</b> ${z(S)} kVA × ${cc} = <b>${z(Pw)} kW</b></li>`;
 $('kvr').innerHTML=(e==='kW'?`<li><b>Scheinleistung:</b> ${z(w)} kW ÷ ${cc} = <b>${z(S)} kVA</b></li>`+a:e==='kVA'?k+a:`<li><b>Scheinleistung:</b> ${z(w)} A × ${ft} ÷ 1000 = <b>${z(S)} kVA</b></li>`+k)+(Q>.005?`<li><b>Blindleistung:</b> √(${z(S)}² − ${z(Pw)}²) = <b>${z(Q)} kvar</b></li>`:'');
 const L=230,x=30+L*c,h=L*Math.sqrt(1-c*c),u=Math.max(h,0)+44,g=h>14;
 $('kvd').innerHTML=`<svg class="kvs" viewBox="0 0 340 ${(u+34).toFixed(0)}" role="img" aria-label="Leistungsdreieck: ${z(Pw)} kW, ${z(Q)} kvar, ${z(S)} kVA"><path d="M30 ${u}H${x}" class="wp"/>${g?`<path d="M${x} ${u}V${u-h}" class="bp"/><path d="M30 ${u}L${x} ${u-h}" class="sp"/><text x="${x+8}" y="${u-h/2+4}">${z(Q)} kvar</text><text x="${Math.max(30,30+(x-30)/2-60)}" y="${Math.max(16,u-h/2-16)}" class="b" text-anchor="middle" dx="20">${z(S)} kVA</text><text x="62" y="${u-6}">φ</text>`:`<text x="30" y="${u-14}" class="b">${z(S)} kVA${c===1?', kein Blindanteil':''}</text>`}<text x="${30+(x-30)/2}" y="${u+22}" text-anchor="middle" class="b">${z(Pw)} kW</text></svg><p class="note" style="margin:4px 0 0">Waagerecht kW, senkrecht kvar, schräg kVA.</p>`};
$('kvg').addEventListener('input',()=>{const v=$('kvg').value;if(v)$('kvc').value=v;else $('kvc').focus();um()});
$('kvc').addEventListener('input',()=>{$('kvg').selectedIndex=6;um()});
['kvw','kve','kvp'].forEach(i=>$(i).addEventListener('input',um));um();

/* ---------- Suche ---------- */
ein('Rechner','','Strombedarf eines Haushalts nach DIN 18015-1','<p>Leistung in kVA nach Zahl der Wohnungen und Jahresverbrauch in kWh nach Zahl der Personen.</p>',['sicherung'],['klein'],'din 18015 leistungsbedarf wohnung haushalt personen 1 person 2 personen 3 personen 4 personen verbrauch kva kwh gleichzeitigkeit hauptleitung','din18');
ein('Rechner','','kW, kVA und Ampere umrechnen','<p>Rechnet Wirkleistung, Scheinleistung und Strom ineinander um, mit Rechenweg.</p>',['blind'],['klein','gross'],'umrechnung umrechnen kilowatt kilovoltampere kva in kw kw in kva ampere cos phi scheinleistung wirkleistung','kwkva');
})();
