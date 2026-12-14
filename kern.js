/* Rechenkern: Jahressimulation in 15-Minuten-Schritten (35.040 Schritte, MEZ).
   Wetter: PVGIS TMY, Mittelthüringen (50,9 N / 11,3 O). Keine Anzeige-Logik hier. */
const QH = 35040, LAT = 50.9, LON = 11.3, OFFS = 0.1824;
const MT = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const monQ = new Uint8Array(QH), monStart = [0];
{ let q = 0; MT.forEach((d, m) => { for (let i = 0; i < d * 96; i++) monQ[q++] = m; monStart.push(q); }); }

const wetter = (() => {
  const inv = {}; [...WX.a].forEach((c, i) => inv[c] = i);
  const dec = (s, f, o) => Float64Array.from(s, c => inv[c] * f + o);
  return { dni: dec(WX.b, 12, 0), dhi: dec(WX.d, 6.5, 0), t: dec(WX.t, 0.75, -20) };
})();

/* ---------- PV ---------- */
const RAD = Math.PI / 180;
const sonne = (() => { // Sonnenstand zu jedem Wetterzeitpunkt
  const cz = new Float64Array(8760), az = new Float64Array(8760), ext = new Float64Array(8760);
  for (let h = 0; h < 8760; h++) {
    const n = Math.floor(h / 24), u = h % 24 + OFFS, g = 2 * Math.PI * (n + (u - 12) / 24) / 365;
    const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const w = (u + LON / 15 + eot / 60 - 12) * 15 * RAD, la = LAT * RAD;
    const c = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(w);
    cz[h] = c;
    az[h] = Math.atan2(Math.cos(dec) * Math.sin(w), Math.sin(la) * Math.cos(dec) * Math.cos(w) - Math.cos(la) * Math.sin(dec)); // Süd 0, West +
    ext[h] = 1367 * (1 + 0.033 * Math.cos(g));
  }
  return { cz, az, ext };
})();
const PV_K = 0.846; // an PVGIS (35° Süd, 14 % Verluste, 1.048 kWh/kWp) angeglichen
const pvCache = {};
function pvStunde(neig, azi) { // kW je kWp zu den Wetterzeitpunkten
  const out = new Float64Array(8760), b = neig * RAD, a = azi * RAD, cb = Math.cos(b), sb = Math.sin(b);
  for (let h = 0; h < 8760; h++) {
    const c = sonne.cz[h], D = wetter.dhi[h]; let B = wetter.dni[h];
    if (D <= 0 && B <= 0) continue;
    if (c < 0.02) B = 0;
    const s = Math.sqrt(Math.max(0, 1 - c * c));
    const ct = Math.max(0, c * cb + s * sb * Math.cos(sonne.az[h] - a));
    const ghi = B * Math.max(0, c) + D, ai = Math.min(1, B / sonne.ext[h]), rb = Math.min(6, ct / Math.max(c, 0.06));
    const iam = ct > 0.05 ? Math.max(0, 1 - 0.05 * (1 / ct - 1)) : 0;
    const g = B * ct * iam + 0.97 * D * (ai * rb + (1 - ai) * (1 + cb) / 2) + 0.95 * ghi * 0.2 * (1 - cb) / 2;
    const tz = wetter.t[h] + g / 38, low = g > 5 ? 1 + 0.035 * Math.log10(g / 1000) : 0.9;
    out[h] = Math.max(0, g / 1000 * (1 - 0.0036 * (tz - 25)) * low * PV_K);
  }
  return out;
}
function pvKurve(flaechen, ertrag) { // flaechen: [{azi, neig, anteil}], Ergebnis kWh je kWp und Viertelstunde
  const key = JSON.stringify(flaechen) + '|' + (ertrag || 0);
  if (pvCache[key]) return pvCache[key];
  const h = new Float64Array(8760);
  flaechen.forEach(f => { const p = pvStunde(f.neig, f.azi); for (let i = 0; i < 8760; i++) h[i] += p[i] * f.anteil; });
  const q = new Float64Array(QH); let sum = 0;
  for (let i = 0; i < QH; i++) {
    const x = (i + 0.5) / 4 - 1 - OFFS, f = Math.floor(x), r = x - f;
    q[i] = (h[(f + 8760) % 8760] * (1 - r) + h[(f + 8761) % 8760] * r) / 4; sum += q[i];
  }
  const k = ertrag > 0 ? ertrag / sum : 1; if (k !== 1) for (let i = 0; i < QH; i++) q[i] *= k;
  q.jahr = sum * k;
  const ks = Object.keys(pvCache); if (ks.length > 12) delete pvCache[ks[0]];
  return pvCache[key] = q;
}

/* ---------- Verbrauch ---------- */
function zufall(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const sommerzeit = d => d >= 87 && d < 300; // Tag im Jahr, ungefähr Ende März bis Ende Oktober
const TAG = { // Tagesform (Uhrzeit 0..23), angelehnt an das Haushaltsprofil H0
  normal: [.52, .42, .38, .36, .37, .45, .78, 1.05, 1.08, 1.05, 1.06, 1.15, 1.28, 1.18, 1.02, .98, 1.03, 1.27, 1.60, 1.75, 1.66, 1.45, 1.15, .80],
  weg: [.50, .42, .38, .36, .38, .55, 1.10, 1.15, .72, .60, .58, .62, .70, .68, .66, .76, 1.05, 1.55, 1.95, 2.05, 1.90, 1.60, 1.20, .80],
  da: [.50, .42, .38, .36, .37, .42, .68, 1.02, 1.22, 1.28, 1.32, 1.48, 1.55, 1.38, 1.22, 1.18, 1.18, 1.28, 1.45, 1.52, 1.45, 1.28, 1.05, .75]
};
const lastCache = {};
function hausLast(typ) { // normiert auf 1 kWh/Jahr
  if (lastCache[typ]) return lastCache[typ];
  const rnd = zufall(4711), L = new Float64Array(QH), glatt = 0.5; // Werte an den HTW-Unabhängigkeitsrechner angeglichen
  const tagsueber = (a) => a.map((x, h) => h >= 8 && h < 17 ? x * 0.9 : x), t = tagsueber(TAG[typ]), wo = tagsueber(TAG[typ === 'da' ? 'da' : 'normal']);
  for (let d = 0; d < 365; d++) {
    const we = d % 7 > 4, f = (1 + 0.25 * Math.cos(2 * Math.PI * (d - 15) / 365)) * (we ? 1.05 : 0.98) * (0.7 + 0.6 * rnd());
    const form = we ? wo : t, s = sommerzeit(d) ? 1 : 0, w = new Float64Array(96); let sum = 0;
    for (let q = 0; q < 96; q++) { const x = q / 4 + s, h = Math.floor(x) % 24, r = x - Math.floor(x); w[q] = (form[h] * (1 - r) + form[(h + 1) % 24] * r) * (we && h > 8 && h < 17 ? 1.2 : 1); sum += w[q]; }
    for (let q = 0; q < 96; q++) L[d * 96 + q] += glatt * f * (0.45 * 1 / 96 + 0.55 * w[q] / sum) / 365;
    const anz = 5; // größere Geräte: Herd, Spül- und Waschmaschine, Wasserkocher
    for (let e = 0; e < anz; e++) {
      let z = rnd() * sum, q = 0; while (q < 95 && (z -= w[q]) > 0) q++;
      const dauer = 1 + Math.floor(rnd() * 3), en = (1 - glatt) * f / 365 / anz * (0.4 + 1.2 * rnd());
      for (let i = 0; i < dauer; i++) L[(d * 96 + q + i) % QH] += en / dauer;
    }
  }
  return lastCache[typ] = norm(L, 1);
}
function norm(a, ziel) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; const k = s > 0 ? ziel / s : 0; for (let i = 0; i < a.length; i++) a[i] *= k; return a; }
function wpLast(wwAnteil, pvOptimiert) { // Wärmepumpe, normiert auf 1 kWh/Jahr
  const key = 'wp' + wwAnteil + pvOptimiert; if (lastCache[key]) return lastCache[key];
  const H = new Float64Array(QH), W = new Float64Array(QH), t = wetter.t;
  const tm = new Float64Array(365); for (let d = 0; d < 365; d++) { let s = 0; for (let h = 0; h < 24; h++) s += t[d * 24 + h]; tm[d] = s / 24; }
  for (let d = 0; d < 365; d++) {
    const te = 0.6 * tm[d] + 0.4 * tm[(d + 364) % 365], grad = te < 14 ? 18.5 - te : 0; // Heizgrenze 14 °C, Gebäudeträgheit
    const w = new Float64Array(96); let sw = 0;
    for (let q = 0; q < 96; q++) {
      const h = q / 4, T = t[d * 24 + Math.floor(h)], cop = Math.min(5.2, Math.max(2.1, 3.6 + 0.085 * T));
      const z = pvOptimiert ? (h >= 10 && h < 16 ? 1.7 : h >= 6 && h < 22 ? 0.95 : 0.6) : (h >= 5 && h < 22 ? 1.08 : 0.8);
      w[q] = z / cop; sw += z;
    }
    for (let q = 0; q < 96; q++) H[d * 96 + q] = grad * w[q] / sw;
    const cw = 1 + 0.18 * Math.cos(2 * Math.PI * (d - 15) / 365), zt = pvOptimiert ? [[44, 6, 1]] : [[20, 4, .5], [70, 4, .5]];
    zt.forEach(([a, n, e]) => { for (let i = 0; i < n; i++) W[d * 96 + a + i] += cw * e / n; });
  }
  norm(H, 1 - wwAnteil); norm(W, wwAnteil); for (let i = 0; i < QH; i++) H[i] += W[i];
  return lastCache[key] = H;
}
/* E-Auto: feste Ladezeiten (abend, nacht) oder Überschussladen (pv, in der Simulation gesteuert) */
function autoBedarf(kwh) { const b = new Float64Array(365); for (let d = 0; d < 365; d++) b[d] = 1 + 0.15 * Math.cos(2 * Math.PI * (d - 15) / 365); return norm(b, kwh); }
function autoLast(kwh, modus, kw) {
  const L = new Float64Array(QH), bed = autoBedarf(kwh); let off = 0; const start = modus === 'nacht' ? 4 : 70, min = Math.min(15, Math.max(6, kwh / 365 * 2));
  for (let d = 0; d < 365; d++) {
    off += bed[d];
    if (off >= min || d === 364) for (let q = d * 96 + start; off > 1e-9; q++) { const e = Math.min(off, kw / 4); L[q % QH] += e; off -= e; }
  }
  return L;
}
function autoDa(anwesend) { // 1 = Auto steht tagsüber an der Wallbox
  const a = new Uint8Array(QH);
  for (let d = 0; d < 365; d++) {
    const wt = d % 7, we = wt > 4, frei = we || anwesend === 'da' || (anwesend === 'teils' && (wt === 1 || wt === 3));
    for (let q = 0; q < 96; q++) { const h = q / 4; a[d * 96 + q] = frei ? (h >= 10 && h < 12.5 ? 0 : 1) : (h < 7.25 || h >= 17 ? 1 : 0); }
  }
  return a;
}

/* ---------- Simulation ----------
   o: {pv (Kurve je kWp), kwp, last (kWh je 1/4 h ohne WP), wp (kWh je 1/4 h), auto {bedarf, da, kw} | null,
       kwh (nutzbar), kw (Speicherleistung), eta (Umlauf), grenze (Anteil der kWp, 0 = keine)} */
function sim(o, monate, verlauf) {
  const { pv, kwp, last, wp, auto } = o, C = o.kwh || 0, pm = Math.min(o.kw || 99, C * (o.crate || 0.5)) / 4, e1 = Math.sqrt(o.eta || 0.86);
  const cap = o.grenze ? o.grenze * kwp / 4 : 1e9;
  let soc = 0, netz = 0, netzWp = 0, ein = 0, weg = 0, erz = 0, aus = 0, lade = 0, v = 0, off = 0, direkt = 0, autoPv = 0, voll = false;
  const M = monate ? Array.from({ length: 12 }, () => ({ erz: 0, last: 0, netz: 0, ein: 0, aus: 0, direkt: 0, weg: 0 })) : null;
  for (let i = 0; i < QH; i++) {
    const p = pv[i] * kwp, a = last[i], w = wp ? wp[i] : 0; let l = a + w, r = p - l, n = 0, ea = 0, la = 0, au = 0;
    if (auto) {
      const tq = i % 96; if (tq === 0) off += auto.bedarf[i / 96 | 0];
      if (auto.da[i] && off > 0) {
        if (r > 0.34) ea = Math.min(r, off, auto.kw / 4); // ab etwa 1,4 kW Überschuss
        if (off > 24) voll = true; else if (off < 8) voll = false; // Reserve knapp: nachts aus dem Netz nachladen
        if (voll && ea === 0 && (tq >= 88 || tq < 20)) { const g = Math.min(off, auto.kw / 4); n += g; off -= g; l += g; }
      }
      if (ea > 0) { off -= ea; l += ea; r -= ea; autoPv += ea; }
    }
    if (r > 0) {
      la = Math.min(r, pm, (C - soc) / e1); if (la < 0) la = 0; soc += la * e1; lade += la;
      let f = r - la; if (f > cap) { weg += f - cap; if (M) M[monQ[i]].weg += f - cap; f = cap; } ein += f; if (M) M[monQ[i]].ein += f;
    } else {
      au = Math.min(-r, pm, soc * e1); soc -= au / e1; aus += au;
      const g = -r - au; n += g; netzWp += Math.min(g, w);
    }
    erz += p; v += l; netz += n; const di = l - n - au; direkt += di;
    if (M) { const m = M[monQ[i]]; m.erz += p; m.last += l; m.netz += n; m.aus += au; m.direkt += di; }
    if (verlauf) { verlauf.p[i] = p; verlauf.l[i] = l; verlauf.n[i] = n; verlauf.a[i] = au; verlauf.c[i] = la; verlauf.s[i] = soc; }
  }
  const r = { erz, last: v, netz, netzWp, ein, weg, aus, lade, direkt, autoPv, autarkie: v ? 1 - netz / v : 0, eigen: erz ? 1 - (ein + weg) / erz : 0, zyklen: C ? aus / C : 0 };
  if (M) r.monate = M; return r;
}

/* ---------- Vergütung ---------- */
const EEG = [ // [Schlüssel, Text, bis 10 kWp, 10 bis 40 kWp]
  ['2026-08', '01.08.2026 – 31.12.2026', 7.70, 6.66], ['2026-02', '01.02.2026 – 31.07.2026', 7.78, 6.73], ['2025-08', '01.08.2025 – 31.01.2026', 7.86, 6.80],
  ['2025-02', '01.02.2025 – 31.07.2025', 7.94, 6.88], ['2024-08', '01.08.2024 – 31.01.2025', 8.03, 6.95], ['2024-02', '01.02.2024 – 31.07.2024', 8.11, 7.03], ['2022-07', '30.07.2022 – 31.01.2024', 8.20, 7.10]];
function verguetung(regel, kwp, eigen, markt) { // ct/kWh
  if (regel === 'eigen') return eigen || 0;
  if (regel === '2027') return kwp < 20 ? 7.0 : markt;
  const e = EEG.find(x => x[0] === regel) || EEG[0]; return kwp <= 10 ? e[2] : (10 * e[2] + (kwp - 10) * e[3]) / kwp;
}

/* ---------- Wirtschaftlichkeit ---------- */
const mix = (a, b, f) => a + (b - a) * f;
function kennzahlen(cf, zins) { // cf[0] = Investition (negativ)
  const kum = []; let s = 0; cf.forEach(c => kum.push(s += c));
  let amort = null; for (let i = 1; i < cf.length; i++) if (kum[i] >= 0 && kum[i - 1] < 0) { amort = i - 1 + -kum[i - 1] / cf[i]; } else if (kum[i] < 0) amort = null;
  const npv = z => cf.reduce((a, c, i) => a + c / Math.pow(1 + z, i), 0);
  let irr = null; if (cf[0] < 0 && npv(-0.5) > 0 && npv(1) < 0) { let lo = -0.5, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; npv(m) > 0 ? lo = m : hi = m; } irr = (lo + hi) / 2; }
  return { kum, amort, kapitalwert: npv(zins), irr, gewinn: s };
}
/* Jahresnutzen gegenüber "ohne PV" für Jahr 1..N. s: {neu, alt, ohneNeu, ohneAlt} aus sim(), a: Annahmen */
function nutzenReihe(s, a, tarif, regelJahre) {
  const out = [];
  for (let y = 1; y <= a.jahre; y++) {
    const pf = Math.pow(1 + a.steigerung, y - 1), L = a.speicherJahre; let g, gw, ein;
    let yy = y; if (y > L && a.ersatz > 0) yy = (y - 1) % L + 1;
    if (yy <= L) { const f = (yy - 1) / Math.max(1, L - 1); g = mix(s.neu.netz, s.alt.netz, f); gw = mix(s.neu.netzWp, s.alt.netzWp, f); ein = mix(s.neu.ein, s.alt.ein, f); }
    else { const f = (y - 1) / Math.max(1, a.jahre - 1); g = mix(s.ohneNeu.netz, s.ohneAlt.netz, f); gw = mix(s.ohneNeu.netzWp, s.ohneAlt.netzWp, f); ein = mix(s.ohneNeu.ein, s.ohneAlt.ein, f); }
    const ph = a.preis / 100 * pf, pw = (a.preisWp || a.preis) / 100 * pf, t = (y <= regelJahre ? tarif : a.markt) / 100;
    const rest = s.neu.last - s.wpKwh;
    out.push({ ohne: rest * ph + s.wpKwh * pw, netz: (g - gw) * ph + gw * pw, ein: ein * t, g, einKwh: ein });
  }
  return out;
}

/* ---------- Auslegung Neuanlage ---------- */
function lastPaket(e) {
  const haus = hausLast(e.typ), last = new Float64Array(QH), wp = e.wp > 0 ? new Float64Array(QH) : null; let auto = null;
  for (let i = 0; i < QH; i++) last[i] = haus[i] * e.haus;
  if (wp) { const w = wpLast(0.18, e.wpOpt); for (let i = 0; i < QH; i++) wp[i] = w[i] * e.wp; }
  if (e.auto > 0) {
    if (e.laden === 'pv') auto = { bedarf: autoBedarf(e.auto), da: autoDa(e.anwesend), kw: 11 };
    else { const x = autoLast(e.auto, e.laden, 11); for (let i = 0; i < QH; i++) last[i] += x[i]; }
  }
  return { last, wp, auto };
}
function satz(basis, kwp, kwh, a) { // vier Simulationen: neu und gealtert, mit und ohne Speicher
  const o = { ...basis, kwp, kwh }, L = a.speicherJahre, d = a.degrad;
  const neu = sim(o), alt = kwh ? sim({ ...o, kwp: kwp * (1 - d * (L - 1)), kwh: kwh * 0.8, grenze: basis.grenze / (1 - d * (L - 1)) }) : sim({ ...o, kwp: kwp * (1 - d * (L - 1)) });
  return { neu, alt };
}
