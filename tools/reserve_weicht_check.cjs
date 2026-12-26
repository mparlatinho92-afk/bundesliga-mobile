// Steigt eine Erste in eine Liga fester Größe ab, in der ihre Zweite spielt, weicht die Zweite und zählt als Absteiger: die Liga behält
// ihre Größe, der bestplatzierte sportliche Absteiger bleibt drin (Nutzer 26.12.2026, vorher 3. Liga mit 19 Vereinen). Gestellte Lagen:
//   d3   = Letzter der 2. BL ist die Erste eines Mittelfeldvereins der 3. Liga;  nofv = ebenso Regionalliga Nordost → NOFV-Oberliga
//   d3b  = die Zweite steht selbst auf einem Abstiegsplatz: kein zusätzlicher Platz, niemand wird verschont
//   node tools/reserve_weicht_check.cjs [saisons=24] [Projektordner]   gegen den Stand v0.8.246 muss sie durchfallen
const fs = require('fs'), path = require('path');
const N = +process.argv[2] || 24, ROOT = (process.argv[3] || path.join(__dirname, '..')) + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s };
global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
Engine.init(); Engine.fastMode = true;
const fehler = [], n = { d3: 0, d3b: 0, nofv: 0 }, gr = {};
const in_ = l => Object.values(Engine.teams).filter(t => t.leagueId === l), lvl = t => (Engine.leagues[t.leagueId] || {}).level;
for (let s = 0; s < N; s++) {
    const art = ['d3', 'nofv', 'd3b'][s % 3], y = Engine.getFormattedSeason();
    Engine.simulateFullSeason();
    const zwang = Engine._zwangBestimmen(), oben = art === 'nofv' ? '4-3' : '2', T = in_(oben).sort((a, b) => a.rank - b.rank), P = T[T.length - 1];
    const lid = art === 'nofv' ? (Engine.findTarget(P, 5, oben) || {}).id : '3', L = in_(lid).sort((a, b) => a.rank - b.rank);
    const R = L[art === 'd3b' ? L.length - 1 : 8], alt = { r: R && R.isReserve, p: R && R.parentId };
    const gestoert = [...zwang.values()].some(z => ['2', '3', '4-3', '5-8', '5-9'].includes(z.lid) || (z.ziel && ['3', '5-8', '5-9'].includes(z.ziel.id)));
    if (lid && R && !alt.r && !P.isReserve && !gestoert) {
        R.isReserve = true; R.parentId = P.id; Engine._vereinIdx = null;
        const vor = L.length;
        Engine.processSeasonTransition(); n[art]++;
        const nach = in_(lid).length, soll = Engine.leagues[lid].max; gr[lid + ':' + nach] = (gr[lid + ':' + nach] || 0) + 1;
        // NOFV-Oberligen: 15 oder 17 kommen auch ohne diesen Fall vor (7 % der Saisons, gemessen 26.12.2026) → ±1
        if (Math.abs(nach - soll) > (lid === '3' ? 0 : 1)) fehler.push(`${y} ${art}: ${Engine.leagues[lid].name} ${vor} → ${nach} Vereine`);
        if (P.leagueId !== lid) fehler.push(`${y} ${art}: Erste ${P.name} nicht in ${lid}`);
        if (lvl(R) !== Engine.leagues[lid].level + 1) fehler.push(`${y} ${art}: Zweite auf Ebene ${lvl(R)}`);
        const st = ((Engine.archive.strafen || {})[y] || []).filter(x => x.id === R.id && x.art !== 'abzug');
        if (art !== 'd3b' && !(st.length === 1 && st[0].art === 'weicht' && st[0].fuer === P.id)) fehler.push(`${y} ${art}: Hinweis fehlt ${JSON.stringify(st)}`);
        if (lid === '3') {   // sportliche Absteiger: die Letzten, einer weniger als sonst, wenn die Zweite aus dem Mittelfeld geht
            const runter = L.filter(t => t !== R && lvl(t) === 4).map(t => t.name), erw = (art === 'd3' ? L.slice(-3) : L.slice(-4, -1)).map(t => t.name);
            if (runter.join() !== erw.join()) fehler.push(`${y} ${art}: abgestiegen ${runter} statt ${erw}`);
        }
    } else Engine.processSeasonTransition();
    if (R) { if (alt.r) R.isReserve = alt.r; else delete R.isReserve; if (alt.p) R.parentId = alt.p; else delete R.parentId; Engine._vereinIdx = null; }
}
console.log = _log;
console.log(`${Object.entries(n).map(([k, v]) => `${k} ${v} Fälle`).join(', ')}; Größen ${JSON.stringify(gr)}`);
if (Object.values(n).some(x => x < 3)) fehler.push('weniger als 3 Fälle je Lage – keine Aussage');
console.log(fehler.length ? `BEFUND (${fehler.length}):\n  ` + fehler.slice(0, 15).join('\n  ') : 'Bestanden');
process.exit(fehler.length ? 1 : 0);
