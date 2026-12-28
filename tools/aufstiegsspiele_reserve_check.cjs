// Aufstiegsspiele zur 3. Liga: der Sieger muss aufsteigen, auch wenn eine Zweite vorn steht und ihre Erste gerade die Ebene wechselt
// (Befund 26.12.2026: 1860 München II bzw. Blau-Weiß Lohne siegten und blieben unten). Stellt die seltenen Lagen gezielt her: der Meister
// einer Playoff-Regionalliga wird für eine Saison zur Reserve eines Vereins, der
//   ab  = 2. BL Letzter (steigt in die 3. Liga ab)  → die Zweite darf nicht spielen
//   auf = 3. Liga Erster (steigt auf)               → die Zweite darf spielen und aufsteigen
//   rel = 2. BL 16. (Relegation, Ausgang offen)     → die Zweite spielt nicht mit
//   node tools/aufstiegsspiele_reserve_check.cjs [saisons=15] [Projektordner]   gegen den Stand v0.8.246 muss sie durchfallen
const fs = require('fs'), path = require('path');
const N = +process.argv[2] || 15, ROOT = (process.argv[3] || path.join(__dirname, '..')) + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s };
global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
Engine.init();
const fehler = [], n = { ab: 0, auf: 0, rel: 0 }, sieg = { ab: 0, auf: 0, rel: 0 };
const lvl = id => (Engine.leagues[(Engine.teams[id] || {}).leagueId] || {}).level;
for (let s = 0; s < N; s++) {
    const art = ['ab', 'auf', 'rel'][s % 3], y = Engine.getFormattedSeason();
    Engine.simulateFullSeason();
    const po = Engine.getPromotionInfo().playoff, l = Object.values(Engine.leagues).find(x => x.name === po[s % 2]);
    const lig = e => Object.values(Engine.leagues).find(x => x.level === e).id;
    const P = art === 'auf' ? Engine.getTeamByRank(lig(3), 1) : Engine.getTeamByRank(lig(2), art === 'ab' ? 18 : 16), R = Engine.getTeamByRank(l.id, 1);
    const weg = Engine._zwangBestimmen ? [...Engine._zwangBestimmen().keys()] : [];
    const alt = { r: R.isReserve, p: R.parentId };
    if (!P.isReserve && !alt.r && !weg.includes(P.id) && !weg.includes(R.id) && !Engine._verzichtet(R) && !Engine._verzichtet(P)) {
        R.isReserve = true; R.parentId = P.id; Engine._vereinIdx = null;
        Engine.relegation = { y, d: {} }; [...new Set(Engine.kalender.rele.flatMap(r => r.t))].sort((a, b) => a - b).forEach(t => Engine._releTag(t));
        const d = JSON.parse(JSON.stringify(Engine.relegation.d.rl));
        const dabei = d.hoch === R.id || d.tief === R.id;
        if (dabei !== (art === 'auf')) fehler.push(`${y} ${art}: Zweite ${dabei ? 'spielt mit' : 'fehlt'}`);
        Engine.processSeasonTransition(); n[art]++;
        const arch = ((Engine.archive.relegation || []).find(x => x.y === y) || {}).results || [], a = arch.find(x => /^Aufstieg/.test(x.match));
        if (!a || a.winnerId !== d.winnerId) fehler.push(`${y} ${art}: Archiv nennt ${a && a.winnerId} statt ${d.winnerId}`);
        if (lvl(d.winnerId) !== 3) fehler.push(`${y} ${art}: Sieger ${Engine.teams[d.winnerId].name} auf Ebene ${lvl(d.winnerId)}`); else sieg[art]++;
        arch.filter(x => !x.aId && !x.runde).forEach(x => { if (lvl(x.winnerId) !== 3) fehler.push(`${y}: Direktaufsteiger ${x.winner} auf Ebene ${lvl(x.winnerId)}`); });
        const drei = Object.values(Engine.teams).filter(t => t.leagueId === lig(3)).length;  if (drei !== 20) fehler.push(`${y} ${art}: 3. Liga mit ${drei} Vereinen`);
    } else Engine.processSeasonTransition();
    if (alt.r) R.isReserve = alt.r; else delete R.isReserve; if (alt.p) R.parentId = alt.p; else delete R.parentId; Engine._vereinIdx = null;
}
console.log = _log;
console.log(Object.keys(n).map(k => `${k}: ${n[k]} Fälle, ${sieg[k]}× Sieger in der 3. Liga`).join(' · '));
if (Object.values(n).some(x => x < 3)) fehler.push('weniger als 3 Fälle je Lage – keine Aussage');
console.log(fehler.length ? `BEFUND (${fehler.length}):\n  ` + fehler.slice(0, 20).join('\n  ') : 'Bestanden');
process.exit(fehler.length ? 1 : 0);
