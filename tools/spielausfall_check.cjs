// Prüfung Spielausfälle und Nachholspiele (docs/SPIELAUSFALL.md, Engine._ausfaellePlanen).
//   node tools/spielausfall_check.cjs [Pläne=40] [ganze Saisons=2]
//   node tools/spielausfall_check.cjs 80 0 --alt      Gegenprobe: Wellen-Verteilung von v0.8.254 → muss durchfallen
//   node tools/spielausfall_check.cjs 5 1 --kaputt   Gegenprobe: Nachholspiele gehen verloren → muss durchfallen
// 1. Häufigkeit je Region/Monat/Ebene und Ballung gegen die Messung; Verzug bis zum Nachholspiel
// 2. Aufbau: jede Paarung bleibt genau so oft im Plan, kein Verein zweimal am selben Termin, Ebene 1–4 nie an Pokalterminen, nie nach dem letzten
//    Spieltag; Neuaufbau aus dem Seed liefert denselben Plan (Laden/Rückgängig)
// 3. Ganze Saisons: jeder Verein hat am Ende alle Spiele, Spieltagsnummern der Ergebnisse passen zum Plan
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s };
global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const zahlen = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number), P = zahlen[0] || 40, SA = zahlen[1] == null ? 2 : zahlen[1];
const fehler = [], f = s => fehler.push(s);
Engine.init();
const NEU = Engine.kalV; if (NEU < 5) f('neues Spiel läuft ohne Spielausfälle (kalV ' + Engine.kalV + ')');
if (process.argv.includes('--kaputt')) {
    const o = Engine._ausfaellePlanen;
    Engine._ausfaellePlanen = function () { o.call(this); Object.values(this.schedule).forEach((ms, i) => { const x = ms.findIndex(m => m.nh); if (x >= 0) ms.splice(x, 1); }); };
}
const ALT = process.argv.includes('--alt');   // Gegenprobe Wellen: Verteilung von v0.8.254 (kalV 3) → muss durchfallen
const winter = [], sollN = {}, sollE = {}, fE = lv => ALT ? [1, 1] : { 5: [0.91, 0.75], 6: [0.92, 0.73], 7: [1.02, 1.05], 8: [1.24, 1.39] }[lv];   // gemessen, bewusst nicht aus der Engine
const MON = [8, 9, 10, 11, 12, 1, 2, 3, 4, 5], reg = {}, eb = {}, woche = [], verz = [], tag = {};
let doppeltVerlegt = 0, alle = 0;
const paare = S => { const o = {}; Object.values(S).forEach(ms => ms.forEach(m => { const k = m.lid + '|' + m.hId + '|' + m.aId + '|' + m.md; o[k] = (o[k] || 0) + 1; })); return o; };
for (let i = 0; i < P; i++) {
    Engine.seasonSeed = (Math.random() * 0xFFFFFFFF) >>> 0;
    Engine.kalV = 2; Engine.generateSchedule(); const altS = Engine.schedule, altK = Engine.kalender, pa = paare(altS);
    Engine.kalV = ALT ? 3 : NEU; Engine.generateSchedule(); const S = Engine.schedule, K = Engine.kalender, pn = paare(S);
    const alt = {}; Object.entries(altS).forEach(([t, ms]) => { alt[K.slots.indexOf(altK.slots[t - 1]) + 1] = ms; });
    const ka = Object.keys(pa), kn = Object.keys(pn);
    if (ka.length !== kn.length || ka.some(k => pa[k] !== pn[k])) f(`Plan ${i}: Paarungen verändert (${ka.length} → ${kn.length})`);
    const text = JSON.stringify([S, K]);
    if (i < 3) { Engine.generateSchedule(); if (JSON.stringify([Engine.schedule, Engine.kalender]) !== text) f(`Plan ${i}: Neuaufbau liefert andere Absagen`); }
    const tabu = new Set([].concat(K.sonder, ...K.rele.map(x => x.t))), dfb = new Set(K.pokal);
    Object.entries(S).forEach(([t, ms]) => { const da = new Set(); ms.forEach(m => {
        if (da.has(m.hId) || da.has(m.aId)) f(`Plan ${i} Termin ${t}: Verein spielt doppelt`); da.add(m.hId); da.add(m.aId);
        const L = K.liga[m.lid];
        if (m.nh && (tabu.has(+t) || (dfb.has(+t) && Engine.leagues[m.lid].level <= 4) || +t >= L[L.length - 1] || +t <= m.nh)) f(`Plan ${i}: Nachholspiel an verbotenem Termin ${t}`);
    }); });
    // Häufigkeit: Nenner = alte Ansetzungen je Termin, Zähler = erste Absage
    const w = {};
    Object.entries(alt).forEach(([t, ms]) => ms.forEach(m => {
        const lv = Engine.leagues[m.lid].level, mo = +K.slots[t - 1].slice(5, 7), rg = Engine._wetterRegion({ id: m.hId });
        const e = eb[lv] = eb[lv] || [0, 0]; e[1]++;
        if (lv >= 5) { const H = !ALT && Engine._AUSFALL_HALB[MON.indexOf(mo)], q = sollN[rg] = sollN[rg] || [0, 0];
            if (MON.includes(mo)) { const pz = Engine._AUSFALL_PROZENT[rg][MON.indexOf(mo)] * (H ? (+K.slots[t - 1].slice(8) <= H[0] ? H[1] : H[2]) : 1), so = Math.min(pz, Engine._AUSFALL_SOCKEL[rg]), x = fE(lv)[0] * (pz - so) + fE(lv)[1] * so; q[1]++; q[0] += x; sollE[lv] = (sollE[lv] || 0) + x / 100; }
            const r = (reg[rg] = reg[rg] || {}); (r[mo] = r[mo] || [0, 0])[1]++; (w[rg + t] = w[rg + t] || [0, 0])[1]++; }
    }));
    Object.entries(K.ausfall).forEach(([t, as]) => as.forEach(a => {
        verz.push((new Date(K.slots[a.n - 1]) - new Date(K.slots[t - 1])) / 864e5); alle++;
        const d = new Date(K.slots[a.n - 1] + 'T12:00:00').getDay(); tag[d] = (tag[d] || 0) + 1;
        if (a.nh) { doppeltVerlegt++; return; }
        const lv = Engine.leagues[a.lid].level, mo = +K.slots[t - 1].slice(5, 7), rg = Engine._wetterRegion({ id: a.hId });
        eb[lv][0]++; if (lv >= 5) { reg[rg][mo][0]++; w[rg + t][0]++; }
    }));
    Object.entries(w).filter(([, x]) => x[1] >= 15).forEach(([k, x]) => { woche.push(x[0] / x[1]); const a = K.slots[k.replace(/\D/g, '') - 1].slice(5); if (a >= '11-14' && a <= '12-14') winter.push(x[0] / x[1]); });
}
const pr = x => x && x[1] > 200 ? (100 * x[0] / x[1]).toFixed(1).padStart(6) : '     -';
_log(`Spielausfälle: ${P} Saisonpläne, je Zelle Spiel / echt in %`);
const REAL_G = { nord: 8.6, ost: 5.6, west: 2.8, hessen: 6.2, rps: 3.0, bawue: 2.2, bayern: 4.2 };
_log('Region    ' + MON.map(m => String(m).padStart(12)).join('') + '   Saison / echt');
Object.keys(REAL_G).forEach(g => {
    const s = MON.reduce((a, m) => { const x = reg[g][m] || [0, 0]; return [a[0] + x[0], a[1] + x[1]]; }, [0, 0]), q = 100 * s[0] / s[1];
    // Soll = gemessene Monatsanteile × Ansetzungen im Spiel (Ebene 7/8 pausieren im Spiel länger als in echt, daher nicht die Saisonzahl)
    const soll = sollN[g][0] / sollN[g][1];
    _log(g.padEnd(10) + MON.map((m, i) => (pr(reg[g][m]) + '/' + String(Engine._AUSFALL_PROZENT[g][i]).padEnd(5))).join('') + '  ' + q.toFixed(1) + ' / ' + REAL_G[g] + ' (Soll im Spielkalender ' + soll.toFixed(1) + ')');
    if (P >= 30 && (q < soll * 0.75 || q > soll * 1.25)) f(`${g}: ${q.toFixed(1)} % statt ${soll.toFixed(1)} %`);
});
const REAL_E = [0, 0.4, 0, 0.7, 6.1, 5.0, 4.7, 4.7, 5.8];
_log('Ebene     ' + Object.entries(eb).map(([l, x]) => `${l}: ${(100 * x[0] / x[1]).toFixed(1)}/${REAL_E[l]}`).join('  '));
_log('Soll im Spielkalender je Ebene: ' + Object.entries(sollE).map(([l, x]) => `${l}: ${(100 * x / eb[l][1]).toFixed(1)}`).join('  '));
if (P >= 30) Object.entries(sollE).forEach(([l, x]) => { if (Math.abs(eb[l][0] / x - 1) > 0.2) f(`Ebene ${l}: ${eb[l][0]} Ausfälle statt ${x.toFixed(0)}`); });
Object.entries(eb).forEach(([l, x]) => { const q = 100 * x[0] / x[1]; if (P >= 30 && (l <= 3 ? q > 1.5 : q < 2 || q > 8)) f(`Ebene ${l}: ${q.toFixed(1)} %`); });
const an = (a, b) => (100 * woche.filter(x => x >= a && x < b).length / woche.length).toFixed(1);
const gr = 100 * woche.filter(x => x >= 0.2).length / woche.length;
_log(`Region-Termine mit <5 / 5–20 / 20–50 / >50 % Ausfall: ${an(0, .05)} / ${an(.05, .2)} / ${an(.2, .5)} / ${an(.5, 2)}   echt 70 / 23 / 6 / 1`);
// Vergleich über gemeinsame Kalenderwochen (KW 3–8 spielt im Spiel niemand): echt 5,2 %, Spiel rund 4 %; Mitte November bis Mitte Dezember
// echt 33 %, Spiel rund 25 %, Verteilung von v0.8.254 rund 13 %
const gw = 100 * winter.filter(x => x >= 0.2).length / winter.length;
_log(`Wellen ab 20 %: Saison ${gr.toFixed(1)} (echt 5,2) · 14.11.–14.12. ${gw.toFixed(1)} (echt 33)`);
if (P >= 30 && (gr < 2.5 || gr > 9)) f(`Wellen ab 20 %: ${gr.toFixed(1)} % der Region-Termine statt rund 5`);
if (P >= 30 && (gw < 18 || gw > 45)) f(`Wellen ab 20 % vor der Winterpause: ${gw.toFixed(1)} % statt rund 25–33`);
verz.sort((a, b) => a - b);
const q = p => Math.round(verz[Math.floor(verz.length * p)]);
_log(`Verzug in Tagen 10/25/50/75/90 %: ${[.1, .25, .5, .75, .9].map(q).join(' / ')}   echt 11 / 25 / 51 / 115 / 150 · Mittwoch ${(100 * (tag[3] || 0) / alle).toFixed(0)} % · zum zweiten Mal verlegt ${doppeltVerlegt} von ${alle}`);
if (P >= 30 && (q(.5) < 30 || q(.5) > 85)) f(`Median bis zum Nachholspiel ${q(.5)} Tage`);
if (alle < 300) f('zu wenige Ausfälle für eine Aussage');

Engine.fastMode = false; Engine.saveGame = () => {};
for (let s = 0; s < SA; s++) {
    Engine.seasonSeed = (Math.random() * 0xFFFFFFFF) >>> 0; Engine.generateSchedule();
    const soll = {}, mds = {};
    Object.entries(Engine.schedule).forEach(([t, ms]) => ms.forEach(m => { soll[m.hId] = (soll[m.hId] || 0) + 1; soll[m.aId] = (soll[m.aId] || 0) + 1; mds[t + '|' + Engine.teams[m.hId].name + '|' + Engine.teams[m.aId].name] = m; }));
    const n0 = Object.values(paare(Engine.schedule)).reduce((a, b) => a + b, 0), plan = Object.values(alteAnzahl()).reduce((a, b) => a + b, 0);
    if (n0 !== plan) f(`Saison ${s}: ${n0} statt ${plan} Spiele im Plan`);
    Engine.simulateFullSeason();
    let nh = 0, vergl = 0;
    Engine.matchdayHistory.forEach(e => e.results.forEach(x => { const m = mds[e.md + '|' + x.home + '|' + x.away]; vergl++;
        if (!m) f(`Saison ${s}: ${x.home}–${x.away} an Termin ${e.md} nicht im Plan`); else if (m.md !== x.md || !!m.nh !== !!x.nh) f(`Saison ${s}: ${x.home}–${x.away} Spieltag ${x.md} statt ${m.md}`); if (x.nh) nh++; }));
    const ohneRueckzug = Object.values(Engine.teams).filter(t => t.leagueId && !Object.values(Engine.teams).some(o => o.leagueId === t.leagueId && o.zg));
    ohneRueckzug.forEach(t => { if (t.stats.p !== soll[t.id]) f(`Saison ${s}: ${t.name} ${t.stats.p} statt ${soll[t.id]} Spiele`); });
    _log(`ganze Saison ${s + 1}: ${vergl} Ergebnisse, davon ${nh} Nachholspiele, ${ohneRueckzug.length} Vereine mit voller Spielzahl geprüft`);
    if (nh < 100) f('zu wenige Nachholspiele in einer ganzen Saison');
    if (s < SA - 1) Engine.processSeasonTransition();
}
function alteAnzahl() { const S = Engine.schedule, K = Engine.kalender, v = Engine.kalV, T = Engine.totalMatchdays; Engine.kalV = 2; Engine.generateSchedule(); const o = paare(Engine.schedule); Engine.kalV = v; Engine.schedule = S; Engine.kalender = K; Engine.totalMatchdays = T; return o; }
_log(fehler.length ? `✗ ${fehler.length} Befunde\n  ` + fehler.slice(0, 15).join('\n  ') : '✓ keine Befunde');
process.exit(fehler.length ? 1 : 0);
