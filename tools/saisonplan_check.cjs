// Engine.saisonPlan: die Anzeige nach dem letzten Termin zeigt genau, was der Saisonwechsel danach ausführt (Nutzer 29.12.2026). Prüft je Saison:
//   (1) es gibt einen Plan, (2) jeder Verein steht nach dem Wechsel in der angekündigten Liga, (3) der Probelauf verändert nichts am Stand,
//   (4) die Strafen/Platztausche stimmen mit dem Archiv überein, (5) vor dem letzten Termin kein Plan. Gibt die Dauer aus.
//   node tools/saisonplan_check.cjs [sekunden=50] [--kaputt]   Gegenprobe: Plan aus calcZones-Vorausschau statt Probelauf → muss durchfallen
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..') + '/', T0 = Date.now();
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }; global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const MS = (+(process.argv[2] || 50) || 50) * 1000, KAPUTT = process.argv.includes('--kaputt'), falsch = [], f = x => falsch.push(x);
const lv = l => l ? Engine.leagues[l].level : 99; Engine.init(); Engine.fastMode = true;
if (KAPUTT) Engine.saisonPlan = function () { if (this.currentMatchday < this.totalMatchdays) return null; const z = this.calcZones(), ziel = {};
    for (const id in this.teams) { const t = this.teams[id], e = t.leagueId ? this._ebeneNaechsteSaison(t, z) : 99; ziel[id] = !t.leagueId ? null : e === lv(t.leagueId) ? t.leagueId : (this.findTarget(t, e, t.leagueId) || {}).id || null; } return { ziel, strafen: [] }; };
// Stand als Text, ohne reine Zwischenspeicher und Funktionen
const stand = () => JSON.stringify(Engine, (k, v) => typeof v === 'function' || /Cache$|^_vereinIdx$/.test(k) ? undefined : v);
let n = 0, vereine = 0, ms = [], ohne = 0;
while (Date.now() - T0 < MS) {
    while (Engine.currentMatchday < Engine.totalMatchdays - 1) Engine.playNextMatchday();
    if (Engine.saisonPlan()) f(`${Engine.getFormattedSeason()}: Plan vor dem letzten Termin`);
    Engine.simulateFullSeason(); n++;
    const y = Engine.getFormattedSeason(), vor = n <= 3 ? stand() : null, t = Date.now(), P = Engine.saisonPlan(); ms.push(Date.now() - t);
    if (vor && stand() !== vor) f(`${y}: Probelauf hat den Stand verändert`);
    if (!P) { ohne++; f(`${y}: kein Plan`); }
    const alt = {}; Object.values(Engine.teams).forEach(x => { if (x.leagueId) alt[x.id] = x.leagueId; });
    Engine.processSeasonTransition();
    if (!P) continue;
    Object.values(Engine.teams).forEach(x => { if (!alt[x.id] && !x.leagueId) return; vereine++; if ((x.leagueId || null) !== P.ziel[x.id]) f(`${y} ${x.name} (${alt[x.id]}): angekündigt ${P.ziel[x.id]}, tatsächlich ${x.leagueId}`); });
    const s = L => JSON.stringify((L || []).map(x => [x.id, x.art, x.nach || null]).sort());
    if (!KAPUTT && s(P.strafen) !== s((Engine.archive.strafen || {})[y])) f(`${y}: Strafen weichen ab`);
}
_log(`${n} Saisons, ${vereine} Vereine verglichen, ohne Plan ${ohne}, Dauer Ø ${Math.round(ms.reduce((a, b) => a + b, 0) / n)} ms (max ${Math.max(...ms)}), Befunde ${falsch.length}`); falsch.slice(0, 10).forEach(x => _log('  ' + x));
_log(!falsch.length && n >= 5 ? 'Bestanden' : 'BEFUND'); process.exit(!falsch.length && n >= 5 ? 0 : 1);
