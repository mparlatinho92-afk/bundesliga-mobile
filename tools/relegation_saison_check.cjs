// Relegation als Teil der Saison (Nutzer 15.11.2026): Termine im Kalender, Hin- und Rückspiel, Verlängerung/Elfmeterschießen,
// Übernahme im Saisonwechsel. Prüft headless über N Saisons:
//   (1) Kalender hat fünf Duelle (bl, zl, rl, seit 28.12.2026 byn/bys = Relegation Bayern) mit zwei Terminen NACH dem letzten Spieltag aller beteiligten Ligen
//   (2) am Saisonende ist jedes Duell gespielt: Paarung = _relePaarung (gleiche Auswahl wie früher), Hin + Rück, Sieger schlüssig
//       (mehr Tore gesamt; bei Gleichstand n.V. bzw. i.E.), Heimrecht: bl Hinspiel beim Erstligisten, zl beim Drittligisten
//   (3) Saisonwechsel übernimmt genau dieses Ergebnis (archive.relegation, Format „Gesamt (Hin, Rück)“) und der Sieger spielt oben
//   (4) Rückgängig: rollbackReleToMatchday nimmt Rückspiel bzw. Duell zurück, Nachspielen ergibt wieder ein vollständiges Duell
//   (5) Altstand ohne Relegationstermine (Kalender v1): der Saisonwechsel spielt Hin und Rück nach
//   node tools/relegation_saison_check.cjs [saisons=12]
//   node tools/relegation_saison_check.cjs 4 --kaputt    Gegenprobe: Saisonwechsel würfelt neu statt zu übernehmen → muss durchfallen
//   node tools/relegation_saison_check.cjs 12 --lizenz   viele Lizenzentzüge in Liga 1–3 erzwungen: jeder gerettete Verlierer wird nachgerechnet
//   … --lizenz --rettkaputt   Gegenprobe: gerettet, obwohl die Liga keinen Lizenzentzug hatte → muss durchfallen
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s };
global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f =>
    eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const N = +process.argv[2] || 12, KAPUTT = process.argv.includes('--kaputt'), LIZENZ = process.argv.includes('--lizenz'), RETTKAPUTT = process.argv.includes('--rettkaputt');
Engine.init();
const LOG = []; { const ol = Engine.log; Engine.log = function (lv, m) { LOG.push(String(m)); return ol.apply(this, arguments); }; }
if (LIZENZ) { const o = Engine._strafeP; Engine._strafeP = function (t, l) { return t === this.STRAFE_ZWANG && ['1', '2', '3'].includes(l) ? 0.15 : o.call(this, t, l); }; }
if (KAPUTT) { const o = Engine._releErgebnis; Engine._releErgebnis = function (k, h, t) { if (this.relegation) this.relegation.d = {}; return o.call(this, k, h, t); }; }
const fehler = [], f = s => { if (fehler.length < 30) fehler.push(s); else fehler.length++; };
const n = { duelle: 0, nv: 0, pen: 0, tiefSiegt: 0, alt: 0 }, jeK = {}; let gerettet = 0; const faelle = {};
for (let s = 0; s < N; s++) {
    const alt = s === N - 1;   // letzte Saison: Altstand-Weg (Kalender v1)
    if (alt) { Engine.kalV = 1; Engine.resetSeason && 0; }
    if (alt && Engine.kalender) Engine.kalender.rele = [];
    Engine.fastMode = s % 2 === 1;   // Knopf „Saison“/Multi-Saison: Tabelle wird nicht je Termin sortiert (bis 26.12.2026 18 von 60 Paarungen falsch)
    Engine.simulateFullSeason();
    Engine.fastMode = false;
    const y = Engine.getFormattedSeason(), K = Engine.kalender;
    const lv = id => (Engine.leagues[(Engine.teams[id] || {}).leagueId] || {}).level;
    if (!alt) {
        // (1)
        K.rele = (K.rele || []).filter(r => !Engine._grpVon(r.k));   // Oberliga und Ebene 6 prüft tools/oberliga_runden_check.cjs
        const ks = K.rele.map(r => r.k).sort().join(',');
        if (ks !== 'bl,byn,bys,rl,zl') f(`${y}: Relegationstermine ${ks || 'fehlen'}`);
        (K.rele || []).forEach(r => { const letzter = Math.max(...r.l.map(l => (K.liga[l] || []).slice(-1)[0] || 0));
            if (!(r.t[0] > letzter && r.t[1] > r.t[0])) f(`${y} ${r.k}: Termine ${r.t} nicht nach dem letzten Spieltag ${letzter}`); });
        // (2)
        const R = Engine.relegation;
        if (!R || R.y !== y) { f(`${y}: keine Relegation gespielt`); }
        else (K.rele || []).forEach(r => {
            const d = R.d[r.k], p = Engine._relePaarung(r.k);
            if (!d || !d.hin || !d.rueck || !d.winnerId) return f(`${y} ${r.k}: unvollständig ${JSON.stringify(d)}`);
            if (!p || p.hoch !== d.hoch || p.tief !== d.tief) f(`${y} ${r.k}: Paarung ${d.hoch}-${d.tief} ≠ ${p && p.hoch}-${p && p.tief}`);
            const aH = d.hin.s1 + d.rueck.s1, aT = d.hin.s2 + d.rueck.s2;
            const soll = aH > aT ? d.hoch : aT > aH ? d.tief : d.rueck.pen ? (d.rueck.pen[0] > d.rueck.pen[1] ? d.hoch : d.tief) : null;
            if (soll !== d.winnerId) f(`${y} ${r.k}: Sieger ${d.winnerId} passt nicht zu ${aH}:${aT} ${JSON.stringify(d.rueck)}`);
            if (aH === aT && !d.rueck.nv) f(`${y} ${r.k}: Gleichstand ohne Verlängerung`);
            if (r.k === 'bl' && !Engine._releHinHoch('bl', d)) f(`${y} bl: Hinspiel nicht beim Erstligisten`);
            if (r.k === 'zl' && Engine._releHinHoch('zl', d)) f(`${y} zl: Hinspiel nicht beim Drittligisten`);
            n.duelle++; const jk = jeK[r.k] = jeK[r.k] || [0, 0]; jk[0]++; if (d.winnerId === d.tief) jk[1]++; if (d.rueck.nv) n.nv++; if (d.rueck.pen) n.pen++; if (d.winnerId === d.tief) n.tiefSiegt++;
        });
        // (4) Rückgängig + Nachspielen: erst vor die Rückspiele, dann vor alle Hinspiele, danach jeden Relegationstermin nachspielen
        if (R && R.y === y && (K.rele || []).length) {
            Object.keys(R.d).forEach(k => { if (Engine._grpVon(k)) delete R.d[k]; });   // nur die alten Duelle prüfen, die neuen hat tools/oberliga_runden_check.cjs
            const kopie = JSON.parse(JSON.stringify(R.d)), T = [...new Set(K.rele.flatMap(r => r.t))].sort((a, b) => a - b);
            const vorRueck = Math.min(...K.rele.map(r => r.t[1])) - 1, vorHin = Math.min(...K.rele.map(r => r.t[0])) - 1;
            Engine.rollbackReleToMatchday(vorRueck);
            K.rele.forEach(r => { const d = R.d[r.k]; if (r.t[0] <= vorRueck && (!d || !d.hin)) f(`${y} ${r.k}: Rückgängig vor den Rückspielen löscht das Hinspiel`); if (d && d.rueck && r.t[1] > vorRueck) f(`${y} ${r.k}: Rückspiel bleibt stehen`); });
            Engine.rollbackReleToMatchday(vorHin);
            if (Object.keys(R.d).length) f(`${y}: Rückgängig vor den Hinspielen lässt ${Object.keys(R.d).join(',')} stehen`);
            T.forEach(t => Engine._releTag(t));
            // Bayern: geht das Aufstiegsspiel (rl) beim Nachspielen anders aus, steigt der Meister auf oder nicht – dann muss zu Recht ein anderer in
            // die Relegation (31.12.2026: 12 von 5040 Nachspielungen, alle mit anderem rl-Sieger). Immer gilt: Paarung passt zum jetzigen Stand.
            const rlAnders = (R.d.rl || {}).winnerId !== (kopie.rl || {}).winnerId;
            K.rele.forEach(r => { const d = R.d[r.k], p = Engine._relePaarung(r.k), k = kopie[r.k];
                if (!d || !d.winnerId) return f(`${y} ${r.k}: Nachspielen unvollständig`);
                if (!p || p.hoch !== d.hoch || p.tief !== d.tief) f(`${y} ${r.k}: nachgespielte Paarung passt nicht zum Stand`);
                if ((d.hoch !== k.hoch || d.tief !== k.tief) && !(rlAnders && Engine._RELE_BY[r.k])) f(`${y} ${r.k}: Nachspielen ergibt andere Paarung`); });
        }
    }
    const vorher = alt ? null : JSON.parse(JSON.stringify(Engine.relegation));
    LOG.length = 0;
    Engine.processSeasonTransition();
    // (3)/(5)
    const arch = ((Engine.archive.relegation || []).find(x => x.y === y) || {}).results || [];
    const echte = arch.filter(x => x.hId && x.aId && !x.k), sollD = alt ? 3 : 5;   // Altstand (kalV 1) kennt die Relegation Bayern nicht
    if (echte.length !== sollD) f(`${y}: ${echte.length} Duelle im Archiv statt ${sollD}`);
    echte.forEach(e => {
        if (!/^\d+:\d+ \(\d+:\d+, \d+:\d+\)/.test(e.result)) f(`${y} ${e.match}: Ergebnis „${e.result}“ ohne Hin/Rück`);
        if (vorher) { const k = /^1\.BL/.test(e.match) ? 'bl' : /^2\.BL/.test(e.match) ? 'zl' : /BYL Nord/.test(e.match) ? 'byn' : /BYL Süd/.test(e.match) ? 'bys' : 'rl', d = vorher.d[k];
            if (d && d.winnerId !== e.winnerId) f(`${y} ${k}: Saisonwechsel nimmt ${e.winnerId} statt des gespielten Siegers ${d.winnerId}`); }
        const zw = new Set(((Engine.archive.strafen || {})[y] || []).filter(x => x.art === 'zwang' || x.art === 'zg').map(x => x.id));
        if (zw.has(e.winnerId) || zw.has(e.winnerId === e.hId ? e.aId : e.hId)) return;   // Zwangsabsteiger: Lizenz verweigert – Ausgang nicht sportlich
        const wl = lv(e.winnerId), ll = lv(e.winnerId === e.hId ? e.aId : e.hId);
        if (/^Aufstieg/.test(e.match)) { if (wl !== 3) { const nm = (Engine.teams[e.winnerId] || {}).name; f(`${y} rl: Sieger ${nm} spielt auf Ebene ${wl} statt 3 – ${LOG.filter(m => m.includes(nm)).slice(0, 3).join(' / ') || 'kein Log'}`); } }
        else if (!(wl < ll || (wl === ll && false))) {
            // Nach mehreren Lizenzentzügen bleibt der Verlierer drin oder rückt nach (_nachruecker, Nutzer 28.12.2026) – gilt nur, wenn die Engine genau das meldet
            const vl = (Engine.teams[e.winnerId === e.hId ? e.aId : e.hId] || {}).name;
            if (wl === ll && LOG.some(m => m.includes(`${vl} bleibt trotz verlorener Relegation`) || m.startsWith(`Nachrücker: ${vl} rückt in `))) {
                // Unabhängig nachgerechnet: Eintrag in archive.strafen, Liga danach nicht über Soll, ohne den Geretteten hätte ein Verein gefehlt, und
                // der Grund ist ein Lizenzentzug: in derselben Liga oder eine Liga höher (dann rückt von hier einer nach oben oder ein Absteiger von dort fällt tiefer)
                const id = e.winnerId === e.hId ? e.aId : e.hId, lid = Engine.teams[id].leagueId, l = Engine.leagues[lid], S = (Engine.archive.strafen || {})[y] || [];
                const nz = RETTKAPUTT ? 0 : S.filter(x => (x.art === 'zwang' || x.art === 'zg') && x.lid === lid).length, nh = RETTKAPUTT ? 0 : S.filter(x => (x.art === 'zwang' || x.art === 'zg') && (Engine.leagues[x.lid] || {}).level === l.level - 1).length, gr = Object.values(Engine.teams).filter(t => t.leagueId === lid).length;
                const ein = S.find(x => x.art === 'nachrueck' && x.id === id), was = ein && ein.bleibt ? 'bleibt drin' : 'rückt nach';
                const mn = l.min || 18, hoch = S.filter(x => x.art === 'nachrueck' && x.lid === lid && x.nach).length;
                if (!ein || nz + nh < 1 || gr > (l.max || l.target) || gr - 1 >= mn) f(`${y} ${e.match}: ${vl} ${was} ohne Grund – Eintrag ${!!ein}, Lizenzentzüge in ${l.name} ${nz}, darüber ${nh}, danach ${gr} Vereine`);
                gerettet++; const fk = `${l.name}: Verlierer ${was}, ${nz ? 'Lizenzentzug in der eigenen Liga' : `kein eigener Lizenzentzug, aber ${nh} darüber, ${hoch} von hier nach oben nachgerückt`}, danach ${gr} Vereine`; faelle[fk] = (faelle[fk] || 0) + 1; return; }
            f(`${y} ${e.match}: Sieger Ebene ${wl}, Verlierer ${ll}`); }
    });
    if (alt) n.alt = echte.length;
}
console.log = _log;
console.log('je Duell (gespielt / Unterklassiger bzw. zweiter RL-Meister setzt sich durch): ' + Object.entries(jeK).map(([k, [a, b]]) => `${k} ${a}/${b}`).join(', '));
console.log(`${N} Saisons: ${n.duelle} Duelle in der Saison (davon ${n.nv} n.V., ${n.pen} i.E., ${n.tiefSiegt}× setzt sich der Unterklassige durch), Verlierer gerettet ${gerettet}×, Altstand-Weg ${n.alt} Duelle`);
Object.entries(faelle).sort().forEach(([k, v]) => console.log(`   ${v}× ${k}`));
if (LIZENZ && gerettet < 3) fehler.push('zu wenige gerettete Verlierer – keine Aussage');
if (n.duelle < 6) fehler.push('zu wenige Duelle – keine Aussage');
console.log(fehler.length ? `BEFUND (${fehler.length}):\n  ` + fehler.filter(Boolean).join('\n  ') + (fehler.length > 30 ? `\n  … ${fehler.length - 30} weitere` : '') : 'Bestanden');
process.exit(fehler.length ? 1 : 0);
