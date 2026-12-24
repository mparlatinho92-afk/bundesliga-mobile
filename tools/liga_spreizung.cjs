/* Wie weit liegen die Vereine einer Liga auseinander? Punkte je Spiel: Meister, Letzter, Streuung – je Ebene gegen echte Saisons.
 *   node tools/liga_spreizung.cjs [saisons] [KEY=VALUE …]      (Vorgabe 20)
 * ECHT: HISTORY_SEED + HistExt ab 2008/09, nur volle eingleisige Saisons (>= 26 Spiele), gemessen 24.12.2026. Exit 1 = ausserhalb der Toleranz.
 */
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..') + path.sep, _ls = {};
global.localStorage = { getItem: k => (k in _ls ? _ls[k] : null), setItem: (k, v) => { _ls[k] = String(v); }, removeItem: k => { delete _ls[k]; } };
global.document = { getElementById: () => null, querySelector: () => null }; global.window = global;
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.indexedDB = undefined;
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const ECHT = { 1: [2.38, 0.71, 0.432], 2: [2.00, 0.79, 0.327], 3: [2.00, 0.82, 0.310], 4: [2.21, 0.65, 0.408], 5: [2.30, 0.56, 0.455], 6: [2.26, 0.53, 0.462], 7: [2.31, 0.50, 0.487], 8: [2.38, 0.43, 0.503] };
const N = +(process.argv.slice(2).find(a => /^\d+$/.test(a)) || 20);
process.argv.slice(2).filter(a => a.includes('=')).forEach(a => { const [k, v] = a.split('='); if (!(k in Engine)) { console.error('Unbrauchbar: ' + a); process.exit(2); } Engine[k] = +v; });
Engine._groesse = null; Engine.init(); Engine.fastMode = true;
const X = {}, med = a => a.sort((x, y) => x - y)[a.length >> 1]; let auf = 0, doppelt = 0, ab = 0, vor = null;
for (let i = 0; i < N; i++) {
    Engine.simulateFullSeason(); Engine.processSeasonTransition();
    const T = Object.values(Engine.history[Engine.history.length - 1].teams), g = {}, lv = {};
    T.forEach(t => { if (!t.leagueId) return; lv[t.id] = Engine.leagues[t.leagueId].level; const s = t.stats, sp = s.w + s.d + s.l; if (sp > 20) (g[t.leagueId] = g[t.leagueId] || []).push((3 * s.w + s.d) / sp); });
    for (const l in g) { const P = g[l]; if (P.length < 8) continue; const m = P.reduce((a, b) => a + b, 0) / P.length, x = X[Engine.leagues[l].level] = X[Engine.leagues[l].level] || { m: [], l: [], s: [] };
        x.m.push(Math.max(...P)); x.l.push(Math.min(...P)); x.s.push(Math.sqrt(P.reduce((a, b) => a + (b - m) ** 2, 0) / P.length)); }
    if (vor) for (const id in vor) { const n = Engine.teams[id] && Engine.leagues[Engine.teams[id].leagueId]; if (lv[id] < vor[id]) { auf++; if (n && n.level < lv[id]) doppelt++; if (!n || n.level > lv[id]) ab++; } }
    vor = lv;
}
let rot = 0;
for (const e in X) { const x = X[e], s = x.s.reduce((a, b) => a + b, 0) / x.s.length, r = [med(x.m), med(x.l), s], z = ECHT[e], ok = Math.abs(r[0] - z[0]) <= 0.12 && Math.abs(s - z[2]) <= 0.06; if (!ok) rot++;
    console.log(`Ebene ${e}: Meister ${r[0].toFixed(2)} (${z[0].toFixed(2)}) | Letzter ${r[1].toFixed(2)} (${z[1].toFixed(2)}) | Streuung ${s.toFixed(3)} (${z[2].toFixed(3)}) ${ok ? '' : '✗'}`); }
console.log(`Aufsteiger: ${(doppelt / auf * 100).toFixed(1)} % steigen gleich wieder auf, ${(ab / auf * 100).toFixed(1)} % gleich wieder ab (n ${auf})`);
process.exit(rot ? 1 : 0);
