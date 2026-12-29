// Aufstieg in die Regionalliga (Nutzer 28.12.2026): Aufstiegsrunden Nord und Südwest, Relegation Bayern. Prüft headless über N Saisons:
//   (1) Termine nach dem letzten Spieltag der beteiligten Ligen, Sonder-Relegation und Folgesaison danach
//   (2) Runde vollständig: Feld aus den richtigen Ligen und Plätzen, jeder gegen jeden einmal, Heimrecht verteilt, Tabelle stimmt, richtige Zahl Aufsteiger
//   (3) Bayern: die beiden über den Abstiegsplätzen gegen die Zweiten; wer gewinnt, spielt Regionalliga
//   (4) Saisonwechsel: Aufsteiger der Runde und Direktaufsteiger oben, Gescheiterte nicht; kein Sieger der Relegation steigt doch ab
//   (5) Rückgängig und Nachspielen; Löschen aus dem Archiv dreht die Teilnahmen zurück; Gruppenspiele nie in relStats
//   (6) Altstand (kalV 5): alte Regel – jeder Oberligameister direkt, keine Runde
//   node tools/regionalliga_runden_check.cjs [saisons=12] [--kaputt (Saisonwechsel nimmt die Gescheiterten) | --quote | --plus=8 (Zuschlag Bayern testen)]
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null }; global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const N = +process.argv[2] || 12, KAPUTT = process.argv.includes('--kaputt'), QUOTE = process.argv.includes('--quote');
{ const p = process.argv.find(a => a.startsWith('--plus=')); if (p) ['byn', 'bys'].forEach(k => { Engine.RELE_KLASSE[k] = { seite: 'hoch', plus: +p.slice(7) }; }); }
Engine.init();
const fehler = [], f = s => fehler.push(s), z = { spiele: 0, by: 0, bleibt: 0, wer: {}, doch: 0, meist: '' }, lv = id => (Engine.leagues[(Engine.teams[id] || {}).leagueId] || {}).level;
if (KAPUTT) { const o = Engine._rundeErgebnis; Engine._rundeErgebnis = function (k) { const x = o.call(this, k), g = x.d.feld.map(y => y.id).filter(i => !x.d.auf.includes(i)); x.d.auf = g.slice(0, x.d.auf.length); return x; }; }
for (let s = 0; s < N; s++) {
    Engine.fastMode = s % 2 === 1; Engine.simulateFullSeason(); Engine.fastMode = false;
    const y = Engine.getFormattedSeason(), K = Engine.kalender, R = Engine.relegation, ende = l => (K.liga[l] || []).slice(-1)[0] || 0;
    if (!R || R.y !== y) { f(`${y}: nichts gespielt`); Engine.processSeasonTransition(); continue; }
    // (1)
    const alleT = K.rele.concat(K.runden).flatMap(r => { const l = Math.max(...r.l.map(ende)); if (!(r.t[0] > l) || r.t.some((t, i) => i && t <= r.t[i - 1])) f(`${y} ${r.k}: Termine ${r.t}, letzter Spieltag ${l}`); return r.t; });
    if (Math.max(...alleT) >= K.sonder[0]) f(`${y}: Relegation überlappt die Sonder-Relegation`);
    if (K.slots[K.slots.length - 1].slice(5) > '07-10') f(`${y}: Saison endet erst ${K.slots[K.slots.length - 1]}`);
    if (K.slots[K.slots.length - 1].slice(5) > z.meist) z.meist = K.slots[K.slots.length - 1].slice(5);
    if (K.runden.length !== 4 || K.rele.filter(r => !Engine._grpVon(r.k)).length !== 5) f(`${y}: ${K.runden.length} Runden, ${K.rele.length} Duelle`);
    // (2)
    for (const k in Engine._RUNDEN) {
        const D = Engine._RUNDEN[k], d = R.d[k];
        if (!d || !d.auf) { f(`${y} ${k}: unvollständig`); continue; }
        const n = d.feld.length, soll = Engine._rundeFeld(k);
        if (JSON.stringify(soll.feld) !== JSON.stringify(d.feld) || JSON.stringify(soll.direkt) !== JSON.stringify(d.direkt)) f(`${y} ${k}: Feld passt nicht zur Tabelle`);
        if (n !== D.feld.length) f(`${y} ${k}: nur ${n} Teilnehmer`);
        if (d.auf.length !== D.auf) f(`${y} ${k}: ${d.auf.length} Aufsteiger`);
        if (d.sp.length !== n * (n - 1) / 2 || new Set(d.sp.map(m => [m.h, m.a].sort().join())).size !== d.sp.length) f(`${y} ${k}: ${d.sp.length} Spiele für ${n} Vereine`);
        d.feld.forEach(x => { if (d.sp.filter(m => m.h === x.id && !m.n).length !== 1) f(`${y} ${k}: ${x.id} hat nicht genau ein Heimspiel`); });
        const P = {}; d.sp.forEach(m => { P[m.h] = (P[m.h] || 0) + (m.s1 > m.s2 ? 3 : m.s1 === m.s2 ? 1 : 0); P[m.a] = (P[m.a] || 0) + (m.s2 > m.s1 ? 3 : m.s1 === m.s2 ? 1 : 0); });
        const raus = d.feld.filter(x => !d.auf.includes(x.id)); if (Math.max(...raus.map(x => P[x.id])) > Math.min(...d.auf.map(i => P[i]))) f(`${y} ${k}: Aufsteiger hat weniger Punkte`);
        z.spiele += d.sp.length; d.feld.forEach(x => { const w = z.wer[x.l] = z.wer[x.l] || [0, 0]; w[0]++; if (d.auf.includes(x.id)) w[1]++; });
    }
    // (3)
    const rl = Object.values(Engine.teams).filter(t => t.leagueId === '4-5').sort((a, b) => a.rank - b.rank);
    const hoch = []; ['byn', 'bys'].forEach(k => { const d = R.d[k]; if (!d || !d.winnerId) return f(`${y} ${k}: unvollständig`);
        const T = Engine.teams[d.tief]; if (T.leagueId !== Engine._RELE_BY[k]) f(`${y} ${k}: ${T.name} spielt nicht in der Bayernliga`); hoch.push(d.hoch); z.by++; if (d.winnerId === d.hoch) z.bleibt++; });
    if (hoch.length === 2 && (hoch[0] === hoch[1] || hoch.some(h => rl.findIndex(t => t.id === h) < rl.length - 7))) f(`${y}: falsche Regionalligisten in der Relegation: ${hoch.map(h => rl.findIndex(t => t.id === h) + 1)}`);
    // (5) Rückgängig mitten in der Runde und davor
    const kopie = JSON.stringify(R.d), T = [...new Set(alleT)].sort((a, b) => a - b), nord = K.runden.find(r => r.k === 'nord').t;
    Engine.rollbackReleToMatchday(nord[1] - 1);
    if (R.d.nord.auf || R.d.nord.sp.some(m => m.r > 0) || R.d.nord.sp.length !== 2) f(`${y}: Rückgängig lässt Spiele der Runde stehen`);
    Engine.rollbackReleToMatchday(T[0] - 1);
    if (Object.keys(R.d).length) f(`${y}: Rückgängig lässt ${Object.keys(R.d)} stehen`);
    T.forEach(t => Engine._releTag(t));
    if (!R.d.nord || !R.d.nord.auf || !R.d.sw.auf || !R.d.byn.winnerId) f(`${y}: Nachspielen unvollständig`);
    R.d = JSON.parse(kopie);
    const d0 = JSON.parse(kopie), st0 = JSON.stringify((Engine.archive || {}).aufstieg || {}), rs0 = {}; Object.entries((Engine.archive || {}).relStats || {}).forEach(([i, x]) => rs0[i] = x.played);
    Engine.processSeasonTransition();
    // (4)
    const A = Engine.archive, zw = new Set(((A.strafen || {})[y] || []).filter(x => ['zwang', 'zg', 'platz', 'weicht', 'erste'].includes(x.art)).map(x => x.id)), nm = i => Engine.teams[i].name;
    const res = A.relegation.find(x => x.y === y).results;
    if (!QUOTE) ['nord', 'sw'].forEach(k => { const d = d0[k];
        d.feld.forEach(x => { if (zw.has(x.id)) return; const auf = d.auf.includes(x.id); if (auf !== (lv(x.id) === 4)) f(`${y} ${k}: ${nm(x.id)} ${auf ? 'aufgestiegen' : 'gescheitert'}, spielt Ebene ${lv(x.id)}`); });
        Object.values(d.direkt).forEach(i => { if (i && !zw.has(i) && lv(i) !== 4) f(`${y} ${k}: Direktaufsteiger ${nm(i)} auf Ebene ${lv(i)}`); });
        d.feld.forEach(x => { if (((A.relStats[x.id] || {}).played || 0) !== (rs0[x.id] || 0)) f(`${y} ${k}: ${nm(x.id)} Gruppenspiel als Duell gezählt`); if (!A.aufstieg[x.id]) f(`${y} ${k}: Teilnahme ${nm(x.id)} fehlt`); });
        const e = res.find(r => r.runde && r.runde.k === k); if (!e || e.runde.tab.length !== d.feld.length || e.runde.sp.length !== d.sp.length) f(`${y} ${k}: Archiv unvollständig`); });
    ['byn', 'bys'].forEach(k => { const d = d0[k]; if (!d) return; if (d.direkt && !zw.has(d.direkt) && lv(d.direkt) !== 4) f(`${y} ${k}: Direktaufsteiger ${nm(d.direkt)} auf Ebene ${lv(d.direkt)}`);
        if (!zw.has(d.hoch)) { const bleibt = d.winnerId === d.hoch; if (bleibt && lv(d.hoch) > 4) z.doch++; if (!bleibt && lv(d.hoch) !== 5) f(`${y} ${k}: Verlierer ${nm(d.hoch)} auf Ebene ${lv(d.hoch)}`); }
        if (!zw.has(d.tief) && (d.winnerId === d.tief) !== (lv(d.tief) === 4)) f(`${y} ${k}: ${nm(d.tief)} auf Ebene ${lv(d.tief)}`); });
    if (s === N - 1 && !KAPUTT) { const a = Object.keys(JSON.parse(st0)).length, H = Engine.history[Engine.history.length - 1]; Engine._unarchiveSeason(H);
        const st1 = A.aufstieg; const alt = JSON.parse(st0); if (Object.keys(st1).length !== a || Object.keys(alt).some(i => !st1[i] || st1[i].t !== alt[i].t || st1[i].s !== alt[i].s)) f(`${y}: gelöschte Saison bleibt in der Aufstiegs-Sparte`); }
}
if (z.doch) f(`${z.doch}× stieg ein Sieger der Bayern-Relegation trotzdem ab`);
// (6)
if (!QUOTE) { Engine.kalV = 5; Engine.generateSchedule && Engine.generateSchedule(); Engine.simulateFullSeason(); const y = Engine.getFormattedSeason(), M = {};
    if ((Engine.kalender.runden || []).length || Engine.kalender.rele.length !== 3) f(`${y} Altstand: neue Termine im alten Kalender`);
    if (Object.values(Engine.calcZones()).some(x => x.releDown)) f(`${y} Altstand: neue Zonen`);
    Engine.processSeasonTransition(); if (Engine.archive.relegation.find(x => x.y === y).results.some(r => r.runde)) f(`${y} Altstand: Runde gespielt`); }
console.log = _log;
console.log(`${N} Saisons, ${z.spiele} Gruppenspiele, Bayern: Regionalligist bleibt ${z.bleibt}/${z.by} (${Math.round(100 * z.bleibt / z.by)} %, echt 17/22 = 77 %), spätestes Saisonende ${z.meist}`);
console.log('Aufstiegsquote je Liga: ' + Object.entries(z.wer).map(([l, [a, b]]) => `${Engine.leagues[l].name} ${b}/${a}`).join(', '));
console.log(fehler.length ? `BEFUND (${fehler.length}):\n  ` + fehler.slice(0, 25).join('\n  ') : 'Bestanden');
process.exit(fehler.length ? 1 : 0);
