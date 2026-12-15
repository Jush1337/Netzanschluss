/* Übersichtsschaltplan zu jedem der 15 Zählerkonzepte. Eine Zahl verweist auf einen fertigen Beispielplan (PLAN),
   sonst eine Funktion, die den Plan aus Schaltzeichen baut. n(Zeichen, Beschriftung, Abgänge, Erklärung) */
window.KPLAN=n=>{
const kopf=(c,hak='HAK, 3 × 50 A')=>n('ns','Netz 400/230 V',[n('hak',hak,[n('eg','Eigentumsgrenze',c,'Bis hier gehört die Anlage dem Netzbetreiber, ab hier dem Kunden.')],'Die Sicherungen im Kasten schützen die Hauptleitung. Ihre Größe legt der Netzbetreiber fest.')],'Spannung und Netzform stehen im Plan ganz oben. In Jena steht hier TT.');
const sls=(a,c,e)=>n('mcb','SLS-Schalter '+a,c,e||'Selektiver Hauptleitungsschutzschalter im unteren Anschlussraum. Er schützt den Zählerplatz und trennt ihn vom Netz.');
const haus=(t='Haushalt',z='2 × RCD 40 A, 30 mA',l='LS B16, 11 Stück')=>n('rcd',z,[n('mcb',l,[n('la',t,[],'Licht, Steckdosen und Geräte. Gleiche Abgänge darf man im Übersichtsschaltplan zusammenfassen.')],'Je Stromkreis ein eigener LS-Schalter.')],'Schutz für Menschen. Zwei RCD, damit bei einem Fehler nicht alles dunkel ist.');
const pv=(ls,wr,kwp,e)=>n('mcb',ls,[n('wr',wr,[n('pv',kwp,[],'Für die Vergütung zählt die Modulleistung, für den NA-Schutz die Leistung des Wechselrichters.')],e||'Bis 30 kVA reicht der NA-Schutz im Gerät.')],'Eigener Abgang nur für den Wechselrichter.');
const wp=(e='Steuerbare Verbrauchseinrichtung nach § 14a, weil sie mehr als 4,2 kW beziehen kann.')=>n('mcb','LS B16, 3-polig',[n('fs','Dimmsignal § 14a',[n('wp','Wärmepumpe 6 kVA',[],e)],'Bei Netzengpass meldet die Steuerbox: auf 4,2 kW begrenzen.')],'6 kVA geteilt durch √3 × 400 V sind 8,7 A.');
const tr=(c,e)=>n('tr','Trennstelle',c,e||'Vor jedem Zähler, der hinter einem anderen liegt, muss man freischalten können.');
const wohn=(z,t,e)=>sls('35 A',[n('z1',z,[n('la',t,[],e||'')],'')],'Jeder Zählerplatz ist einzeln abschaltbar.');
return[
/* 0 Nur Bezug */()=>kopf([sls('35 A',[n('z1','Z1 Einrichtungszähler',[n('sp','SPD Typ 1+2',[n('bus','Stromkreisverteiler',[haus()],'Hier teilt sich die Anlage in die Stromkreise auf.')],'Überspannungsschutz, so nah wie möglich am Eintritt.')],'Zählt nur Bezug (1.8.0). Es gibt keine Erzeugung.')])]),
/* 1 Volleinspeisung */()=>kopf([n('bus','Sammelschiene im NAR',[
  sls('35 A',[n('z1','Z1 Bezug Haushalt',[n('bus','Stromkreisverteiler',[haus()],'Nur der Haushalt hängt hier.')],'Zählt den ganzen Verbrauch der Wohnung.')]),
  sls('35 A',[n('z2','Z2 Einspeisung',[pv('LS B20, 3-polig','WR 10 kVA','24 × 450 Wp = 10,8 kWp')],'Zwei Richtungen, weil der Wechselrichter nachts etwas Strom zieht. Gezählt wird die ganze Erzeugung.')])],'Ungemessen. Beide Zähler hängen nebeneinander, PV und Haushalt berühren sich nie.')]),
/* 2 Überschuss */0,
/* 3 Erzeugungszähler */()=>kopf([sls('50 A',[n('z2','Z1 Zweirichtungszähler',[n('bus','Anschlussraum hinter Z1',[haus(),
  tr([n('z1','Z2 Erzeugungszähler',[pv('LS B20, 3-polig','WR 10 kVA','10 kWp')],'Zählt die ganze Erzeugung. Eigenverbrauch = Z2 minus Z1 Lieferung.')])],'Plombierbar. Hier zweigen Haushalt und Erzeugungszähler ab.')],'Bezug und Einspeisung am Netzanschluss.')])]),
/* 4 DC-Speicher */()=>kopf([sls('50 A',[n('z2','Z1 mit Gateway (iMSys)',[n('sp','SPD Typ 1+2',[n('en','EnFluRi-Sensor',[n('bus','Stromkreisverteiler',[haus(),
  n('mcb','LS B20, 3-polig',[n('wr','Hybrid-WR 10 kVA, NA-Schutz im Gerät',[n('pv','10 kWp',[],'Liefert Gleichstrom an den Hybrid-Wechselrichter.'),n('ba','Batterie 10 kWh',[],'Hängt auf der Gleichstromseite. Für den NA-Schutz zählt nur der eine Wechselrichter.')],'Ein Gerät für PV und Batterie. Nachts holt es den Strom aus der Batterie und versorgt den Haushalt.')],'Ein einziger Abgang für PV und Speicher.')],'')],'Sitzt direkt hinter Z1, vor allen Abgängen. Danach regelt der Speicher.')],'')],'Der Speicher braucht keinen eigenen Zähler.')])]),
/* 5 AC-Speicher */()=>kopf([sls('50 A',[n('z2','Z1 mit Gateway (iMSys)',[n('sp','SPD Typ 1+2',[n('en','EnFluRi-Sensor',[n('bus','Stromkreisverteiler',[haus(),
  pv('LS B20, 3-polig','PV-WR 10 kVA','10 kWp','Der vorhandene Wechselrichter bleibt.'),
  n('mcb','LS B16, 3-polig',[n('wr','Speicher-WR 5 kVA',[n('ba','Batterie 10 kWh',[],'Lädt mit PV-Überschuss, gibt abends und nachts ab.')],'Eigener Wechselrichter. PV-WR und Speicher-WR zählen zusammen: über 30 kVA braucht es zentralen NA-Schutz.')],'Zweiter Abgang, typisch für einen nachgerüsteten Speicher.')],'')],'Misst vor beiden Wechselrichtern.')],'')],'Ein Zähler für alles.')])]),
/* 6 Zwei Anlagen */()=>kopf([sls('50 A',[n('z2','Z1 Zweirichtungszähler',[n('bus','Anschlussraum hinter Z1',[haus(),
  tr([n('z1','Z2a Erzeugung PV 1',[pv('LS B16, 3-polig','WR 1, 8 kVA','PV 1, ältere Anlage')],'Liefert den Schlüssel für die Aufteilung der Einspeisung.')]),
  tr([n('z1','Z2b Erzeugung PV 2',[pv('LS B16, 3-polig','WR 2, 6 kVA','PV 2, neue Anlage')],'Zweite Anlage mit anderem Vergütungssatz.')])],'Plombierbar.')],'Weiß nur, wie viel insgesamt eingespeist wird.')])]),
/* 7 Erzeugungskaskade */()=>kopf([sls('63 A',[n('z2','Z1 Netzanschluss (iMSys)',[n('bus','Schiene zwischen Z1 und Z3',[
  tr([n('z1','Z2a Erzeugung PV',[pv('LS B32, 3-polig','WR 20 kVA','22 kWp','Äußere Anlage. Einzelne Netzbetreiber begrenzen sie, zum Beispiel auf 30 kW.')],'Zählt die äußere Anlage.')]),
  tr([n('z2','Z3 Abgrenzungszähler (iMSys)',[n('bus','Verteilung Betrieb',[haus('Betrieb','2 × RCD 40 A, 30 mA','LS B16, 11 Stück'),n('mcb','LS C32, 3-polig',[n('la','Maschinen',[],'')],''),
   tr([n('z1','Z2b Erzeugung BHKW',[n('mcb','LS B16, 3-polig',[n('ge','BHKW 5 kW',[],'Innere Anlage. Läuft, wenn Wärme gebraucht wird.')],'')],'Grundlage für den KWK-Zuschlag.')])],'Hinter Z3 liegt der Betrieb mit der inneren Anlage.')],'Seine Lieferung stammt nur vom BHKW. Z1 Lieferung minus Z3 Lieferung ist die PV.')])],'Hier sind keine Verbraucher erlaubt, auch keine Steckdose.')],'Viertelstundenwerte, wie Z3.')])],'HAK, 3 × 80 A'),
/* 8 WP gemeinsam */()=>kopf([sls('50 A',[n('z2','Z1 mit Gateway (iMSys)',[n('sp','SPD Typ 1+2',[n('bus','Stromkreisverteiler',[haus(),pv('LS B20, 3-polig','WR 10 kVA','10 kWp'),wp('Hängt mit am selben Zähler. Der Rabatt nach § 14a kommt pauschal (Modul 1).')],'Haushalt, PV und Wärmepumpe teilen sich einen Verteiler.')],'')],'Ein Zähler, ein Vertrag. Gateway und Steuerbox sitzen über dem Zähler.')])],'HAK, 3 × 63 A'),
/* 9 WP eigener Zähler */()=>kopf([n('bus','Sammelschiene im NAR',[
  sls('50 A',[n('z2','Z1 Haushalt und PV',[n('bus','Stromkreisverteiler',[haus(),pv('LS B20, 3-polig','WR 10 kVA','10 kWp')],'')],'Haushaltsstrom und Einspeisung.')]),
  sls('35 A',[n('z1','Zsv Wärmepumpe (iMSys)',[wp('Eigener Vertrag. Reduziertes Netzentgelt nach Modul 2 möglich.')],'Zählt nur die Wärmepumpe. PV-Strom erreicht sie rechnerisch nicht.')])],'Ungemessen. Beide Zähler hängen nebeneinander.')],'HAK, 3 × 63 A'),
/* 10 Kaskade */2,
/* 11 kaufmännisch-bilanziell */()=>kopf([sls('63 A',[n('z2','Z1 Zweirichtungszähler (iMSys)',[n('bus','Anschlussraum hinter Z1',[haus('Verbraucher'),
  tr([n('z2','Z2 Erzeugung (iMSys)',[pv('LS B32, 3-polig','WR 20 kVA, NA-Schutz im Gerät','22 kWp','20 kVA sind 29 A je Außenleiter.')],'Die ganze Erzeugung gilt bilanziell als eingespeist.')])],'')],'Bezug und Einspeisung, viertelstündlich.')])],'HAK, 3 × 63 A'),
/* 12 Summenzähler */3,
/* 13 virtuell */4,
/* 14 GGV */()=>kopf([n('bus','Sammelschiene im NAR',[
  wohn('ZA Wohnung A (iMSys)','Wohnung A','Bekommt Solarstrom nach Schlüssel, den Rest vom eigenen Lieferanten.'),
  wohn('ZB Wohnung B (iMSys)','Wohnung B','Ebenso.'),
  wohn('ZC Wohnung C','Wohnung C, macht nicht mit','Braucht kein intelligentes Messsystem und ändert nichts.'),
  sls('50 A',[n('z2','Z2 Erzeugung (iMSys)',[pv('LS B25, 3-polig','WR 15 kVA','15 kWp')],'Aus diesem Wert wird der Solarstrom verteilt.')])],'Kein Summenzähler. Alle Zähler bleiben an der normalen Sammelschiene.')],'HAK, NH 3 × 100 A')]};
