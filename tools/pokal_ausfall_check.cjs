// Prüfung Ausfälle in DFB-Pokal und Amateurpokal (docs/SPIELAUSFALL.md, Engine._cupAbsagen, pokalOrt).
//   node tools/pokal_ausfall_check.cjs [Saisons=8] [Pläne=60]        --kaputt: Nachholspiele werden nie gespielt → muss durchfallen
//   --liga <alte game_engine.js>: Liga-Spielpläne aus demselben Seed müssen gleich bleiben
// 1. Häufigkeit gegen die Messung (Amateurpokal je Ebene/Region/Monat, DFB-Pokal je Spielort), 2. Umzüge je Ebene gegen 16 echte Saisons,
// 3. ganze Saisons (normal und Action-Modus): jede Runde zu Ende, Nachholspiel vor der nächsten Runde, kein Verein doppelt, 4. Rückgängig
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null }; global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
const arg = process.argv.slice(2), z = arg.filter(a => /^\d+$/.test(a)).map(Number), N = z[0] == null ? 8 : z[0], P = z[1] == null ? 60 : z[1], KAPUTT = arg.includes('--kaputt'), li = arg.indexOf('--liga');
const lade = f => (0, eval)(fs.readFileSync(f, 'utf8').replace(/^const /gm, 'var '));
lade(ROOT + 'game_data.js'); lade(ROOT + 'app/history_data.js');
const fehler = [], f = s => fehler.push(s), pl = []; let altPlan = null;
const seeds = [11, 222, 3333, 44444];
if (li >= 0) { lade(arg[li + 1]); Engine.init(); altPlan = seeds.map(s => { Engine.seasonSeed = s; Engine.generateSchedule(); return JSON.stringify([Engine.schedule, Engine.kalender.ausfall]); }); }
lade(ROOT + 'game_engine.js'); Engine.init(); Engine.fastMode = true;
const neuV = Engine.kalV;
if (altPlan) seeds.forEach((s, i) => { Engine.seasonSeed = s; Engine.kalV = 4; Engine.generateSchedule(); if (JSON.stringify([Engine.schedule, Engine.kalender.ausfall]) !== altPlan[i]) f(`Liga-Spielplan Seed ${s} verändert`); });
Engine.kalV = neuV; Engine.generateSchedule();
const lvT = id => (Engine.leagues[(Engine.teams[id] || {}).leagueId] || {}).level || 9, out = [];
// 1 + 2: viele Winter, ohne Spiele
const ama = {}, dfb = { profi: [0, 0], klein: [0, 0], herbst: [0, 0] }, um = {}, km = [], ohne = [0, 0];
const lig = Engine.ligalosTeams(), alle = Object.values(Engine.teams).filter(t => t.leagueId && !t.isReserve);
const boden = {}; lig.forEach(t => boden[t.id] = Math.min(8, ((Engine.leagues[Engine.homeFloorLeagueId(t)] || {}).level || 7) + 1));
for (let i = 0; i < P; i++) {
    Engine.seasonSeed = (Math.random() * 0xFFFFFFFF) >>> 0; Engine.saveId = 'p' + i; Engine.generateSchedule(); const K = Engine.kalender;
    K.ama.forEach((t, ri) => { const mon = (+K.slots[t - 1].slice(5, 7) + 4) % 12; if (mon > 9) return;
        const H = Engine._AUSFALL_HALB[mon], h = H ? (+K.slots[t - 1].slice(8) <= H[0] ? H[1] : H[2]) : 1;
        lig.forEach((x, k) => { const a = ama[boden[x.id]] = ama[boden[x.id]] || [0, 0, 0]; a[2]++;
            const g = Engine._wetterRegion(x), pz = Engine._AUSFALL_PROZENT[g][mon] * h, so = Math.min(pz, Engine._AUSFALL_SOCKEL[g]), e = { 7: [1.02, 1.05], 8: [1.24, 1.39] }[boden[x.id]] || [1, 1]; a[1] += ((pz - so) * e[0] + so * e[1]) / 100;
            if (Engine._cupFaelltAus('ama', ri, { hId: x.id, aId: lig[(k + 1) % lig.length].id }, t)) a[0]++; }); });
    alle.forEach((x, k) => { const lv = lvT(x.id), m = { hId: x.id, aId: alle[(k + 7) % alle.length].id }, o = lv >= 3 && lv <= 6 ? Engine.pokalOrt(0, m) : null;
        if (lv >= 3 && lv <= 6) { const u = um[lv] = um[lv] || [0, 0]; u[1]++; if (o) { u[0]++; const g = GAME_DATA.teams[x.id], v = GAME_DATA.teams[o.id].venues.find(w => w.stadName === o.stad);
            km.push(Math.hypot((v.lat - g.lat) * 111.2, (v.lon - g.lon) * 111.2 * Math.cos(g.lat * Math.PI / 180))); } }
        if (lv > 5) return;
        K.pokal.slice(0, 5).forEach((t, ri) => { if (ri > 1 && lv > 4) return; const p = o ? lvT(o.id) : lv, q = ri < 2 || ri === 4 ? dfb.herbst : p <= 2 ? dfb.profi : dfb.klein; q[1]++; if (Engine._cupFaelltAus('dfb', ri, m, t)) { q[0]++; ohne[1]++; if (!Engine._cupNachTermin('dfb', ri, m, t)) ohne[0]++; } }); });
}
if (P) {
    Object.entries(ama).forEach(([lv, a]) => { out.push(`Amateurpokal Ebene ${lv}: ${(100 * a[0] / a[2]).toFixed(1)} % (soll ${(100 * a[1] / a[2]).toFixed(1)})`); if (Math.abs(a[0] / a[1] - 1) > 0.25) f(`Amateurpokal Ebene ${lv}: ${a[0]} statt ${a[1].toFixed(0)}`); });
    const p = q => 100 * q[0] / q[1]; out.push(`DFB-Pokal Absagen: Winter Bundesliga-Stadion ${p(dfb.profi).toFixed(1)} % (echt 0 von 157), kleiner Platz ${p(dfb.klein).toFixed(1)} % (echt 4 von 31 = 13), August/Oktober/April ${p(dfb.herbst).toFixed(1)} % (echt 0)`);
    if (p(dfb.profi) > 1.5 || p(dfb.klein) < 4 || p(dfb.klein) > 20 || p(dfb.herbst) > 2) f('DFB-Pokal: Häufigkeit außerhalb der Messung');
    out.push(`DFB-Pokal ohne freien Nachholtermin: ${ohne[0]} von ${ohne[1]}`); if (ohne[0] / ohne[1] > 0.1) f('DFB-Pokal: Absagen ohne Nachholtermin');
    const U = { 3: [3, 1, 6], 4: [13, 7, 25], 5: [45, 33, 65], 6: [83, 65, 97] };
    out.push('Umzüge: ' + Object.entries(um).map(([l, u]) => `Ebene ${l} ${p(u).toFixed(0)} % (echt ${U[l][0]})`).join(', ') + `; Entfernung Median ${km.sort((a, b) => a - b)[km.length >> 1].toFixed(0)} km (echt 16)`);
    Object.entries(um).forEach(([l, u]) => { if (p(u) < U[l][1] || p(u) > U[l][2]) f(`Umzüge Ebene ${l}: ${p(u).toFixed(0)} %`); });
}
// 3 + 4: ganze Saisons
if (KAPUTT) Engine._cupTermin = function (r, m) { return m.vl ? 9999 : r.matchday; };
const umS = {}, zahl = { ama: 0, dfb: 0, zwei: 0, partien: 0, undo: 0 }, tage = [];
const stand = () => JSON.stringify([Engine.pokal, Engine.amateurpokal].map(P => P.rounds.map(r => [r.played, r.matches.map(m => [m.hId, m.aId, m.vl || 0, !!m.winnerId])])));
for (let s = 0; s < N; s++) {
    const y = Engine.getFormattedSeason(), action = s % 2 === 1; let merk = null;
    while (Engine.currentMatchday < Engine.totalMatchdays) {
        if (action && !(s === 1 && Engine.currentMatchday > 40 && false)) {
            const alleL = { '1': 1 }; Engine.startActionMatchday({ leagues: alleL, pokal: true, ama: true, depth: 1 + (s >> 1) % 3 });
            for (let g = 0; Engine.actionState && g < 200; g++) Engine.playActionStep();
        } else Engine.playNextMatchday();
        const md = Engine.currentMatchday;
        [Engine.pokal, Engine.amateurpokal].forEach(P => P.rounds.forEach(r => r.matches.forEach(m => { if (!m.winnerId && Engine._cupTermin(r, m) <= md) f(`${y} Termin ${md}: ${r.name} überfällige Partie`); })));
        // Rückgängig über eine Absage hinweg: Zustand vor dem Termin, danach dieselbe Absage
        const neu = [].concat(...[Engine.pokal, Engine.amateurpokal].map(P => [].concat(...P.rounds.map(r => r.matches)))).filter(m => m.vl && m.vl.some(v => v.t === md));
        if (neu.length && zahl.undo < 12 && !action) {
            zahl.undo++; const vor = neu.map(m => JSON.stringify(m.vl)), a = stand();
            Engine.currentMatchday--; Engine.rollbackPokalToMatchday(md - 1); Engine.rollbackAmateurToMatchday(md - 1);
            if (neu.some(m => (m.vl || []).some(v => v.t >= md))) f(`${y} Termin ${md}: Absage nach Rückgängig noch da`);
            Engine.currentMatchday++; Engine._cupAbsagen(md);
            if (neu.some((m, i) => JSON.stringify(m.vl) !== vor[i])) f(`${y} Termin ${md}: andere Absage nach Rückgängig`);
            const ri = Engine._cupRunde(Engine.pokal, md); if (ri >= 0) Engine.simulatePokalRound(ri); Engine.playDueAmateurRound(md);
            if (JSON.parse(a).flat().length !== JSON.parse(stand()).flat().length) f(`${y} Termin ${md}: anderer Stand nach Rückgängig`);
        }
    }
    const belegt = {}; const add = (t, id, was) => { const k = t + '|' + id; if (belegt[k] && (was !== 'liga')) f(`${y} Termin ${t}: ${Engine.teams[id].name} spielt doppelt (${belegt[k]}, ${was})`); belegt[k] = was; };
    Object.entries(Engine.schedule).forEach(([t, ms]) => ms.forEach(m => { belegt[t + '|' + m.hId] = belegt[t + '|' + m.aId] = 'liga'; }));
    [['dfb', Engine.pokal], ['ama', Engine.amateurpokal]].forEach(([art, P]) => P.rounds.forEach((r, i) => {
        if (!r.played) f(`${y} ${art} ${r.name} nicht zu Ende gespielt`);
        r.matches.forEach(m => { zahl.partien++; if (!m.vl) return; zahl[art]++; if (m.vl.length > 1) zahl.zwei++;
            const n = m.vl[m.vl.length - 1].n, next = P.rounds[i + 1]; tage.push((new Date(m.vl[m.vl.length - 1].b) - new Date(m.vl[0].a)) / 864e5);
            if (next && n >= next.matchday) f(`${y} ${art} ${r.name}: Nachholspiel erst nach der nächsten Runde`);
            if (n <= m.vl[0].t) f(`${y} ${art}: Nachholtermin nicht später`); add(n, m.hId, art); add(n, m.aId, art); }); }));
    // Umzüge der wirklichen Gastgeber (1./2. Runde); die Quoten oben gelten für alle Vereine der Ebene
    [0, 1].forEach(i => Engine.pokal.rounds[i].matches.forEach(m => { const l = lvT(m.hId), u = umS[l] = umS[l] || [0, 0]; u[1]++; if (m.ort) u[0]++; }));
    if (!Engine.pokal.winner || !Engine.amateurpokal.winner || Engine.amateurpokal.promoted.length !== 16) f(`${y}: Sieger oder Aufsteiger fehlen`);
    Engine.processSeasonTransition();
}
console.log = _log; out.forEach(x => console.log(x));
if (N) console.log(`${N} Saisons: ${zahl.partien} Pokalspiele, Amateurpokal ${(zahl.ama / N).toFixed(1)} und DFB-Pokal ${(zahl.dfb / N).toFixed(2)} Absagen je Saison, ${zahl.zwei} doppelt, nachgeholt nach ${tage.sort((a, b) => a - b)[tage.length >> 1]} Tagen (Median), ${zahl.undo} × Rückgängig`);
const UE = { 4: 13, 5: 45, 6: 83 }; if (N) console.log('Umzüge der Gastgeber: ' + Object.keys(UE).filter(l => umS[l]).map(l => `Ebene ${l} ${umS[l][0]} von ${umS[l][1]} = ${(100 * umS[l][0] / umS[l][1]).toFixed(0)} % (echt ${UE[l]})`).join(', '));
Object.keys(UE).forEach(l => { const u = umS[l]; if (u && u[1] >= 40 && Math.abs(100 * u[0] / u[1] - UE[l]) > 18) f(`Umzüge der Gastgeber Ebene ${l}: ${(100 * u[0] / u[1]).toFixed(0)} statt ${UE[l]} %`); });
if (N && zahl.ama < 3) f('zu wenige Absagen für eine Aussage'); if (N >= 4 && zahl.undo < 3) f('Rückgängig zu selten geprüft');
console.log(fehler.length ? `✗ ${fehler.length} Befunde\n  ` + [...new Set(fehler)].slice(0, 12).join('\n  ') : '✓ keine Befunde'); process.exit(fehler.length ? 1 : 0);
