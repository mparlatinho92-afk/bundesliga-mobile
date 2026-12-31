// Krise (Engine._krisen): zustandslos (zweimal rechnen = gleich), je Ebene Summe 0, keine Reserve, Dauer im Rahmen, trifft Absteiger häufiger als Spitzenvereine.
//   node tools/krise_check.cjs [Saisons=14]     Gegenproben (müssen durchfallen): --aus (abgeschaltet), --kaputt (Zufall statt Hash, nicht zentriert)
const fs = require('fs'), R = require('path').join(__dirname, '..') + '/', arg = process.argv.slice(2);
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }; global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const log = console.log; console.log = console.warn = () => {};
['game_data.js', 'app/history_data.js', 'app/history_ext.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(R + f, 'utf8').replace(/^const /gm, 'var ')));
const N = +(arg.find(a => /^\d+$/.test(a)) || 14), bad = [];
Engine.init();
if (arg.includes('--aus')) Engine.KRISE_TIEFE = 0;
if (arg.includes('--kaputt')) { const o = Engine._krisen; Engine._krisen = function () { const k = o.call(this); for (const id in k) k[id] += Math.random(); return k; }; }
const lage = { ab: [0, 0], oben: [0, 0] }, lauf = {}; let n = 0, max = 0;
for (let s = 0; s < N; s++) {
    const vor = {}, gr = {}; Engine.simulateFullSeason(); Engine.sortTables();
    Object.values(Engine.teams).forEach(t => { const L = Engine.leagues[t.leagueId]; if (L) { vor[t.id] = [L.level, t.rank, t.leagueId]; gr[t.leagueId] = (gr[t.leagueId] || 0) + 1; } });
    Engine.processSeasonTransition();
    const k = Engine._krisen(), k2 = Engine._krisen(), sum = {};
    if (JSON.stringify(k) !== JSON.stringify(k2)) bad.push(`Saison ${s}: zweimal gerechnet, verschiedene Ergebnisse`);
    for (const id in k) { const t = Engine.teams[id], L = Engine.leagues[t.leagueId].level; sum[L] = (sum[L] || 0) + k[id];
        const an = k[id] > 1; if (an && t.isReserve) bad.push(`Reserve in der Krise: ${t.name}`);
        lauf[id] = an ? (lauf[id] || 0) + 1 : 0; if (an) { n++; max = Math.max(max, lauf[id]); }
        const v = vor[id]; if (v && !t.isReserve && [6, 7].includes(L)) { const w = L > v[0] ? 'ab' : v[1] / gr[v[2]] <= 1 / 3 ? 'oben' : null; if (w) { lage[w][1]++; if (an) lage[w][0]++; } } }
    for (const L in sum) if (Math.abs(sum[L]) > 0.01) bad.push(`Saison ${s}, Ebene ${L}: Summe ${sum[L].toFixed(2)} statt 0`);
    Object.values(Engine.teams).forEach(t => { if (!(t.strength >= 1 && t.strength <= Engine.STR_CAP)) bad.push(`Stärke ${t.name}: ${t.strength}`); });
}
const q = w => lage[w][0] / Math.max(1, lage[w][1]);
if (n < 20) bad.push(`nur ${n} Krisenjahre in ${N} Saisons – läuft die Krise überhaupt?`);
if (!(q('ab') > 2 * q('oben'))) bad.push(`Absteiger ${(100 * q('ab')).toFixed(1)} % nicht deutlich öfter als oberes Drittel ${(100 * q('oben')).toFixed(1)} %`);
log(`${N} Saisons: ${(n / N).toFixed(1)} Vereine je Saison in der Krise, längste ${max} Jahre · Ebene 6/7: Absteiger ${(100 * q('ab')).toFixed(0)} %, oberes Drittel ${(100 * q('oben')).toFixed(1)} %`);
log(bad.length ? `✗ ${bad.length} Befunde\n  ` + [...new Set(bad)].slice(0, 6).join('\n  ') : '✓ keine Befunde'); process.exit(bad.length ? 1 : 0);
