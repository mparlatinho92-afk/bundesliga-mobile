// Verlorene Relegation in der Vorausschau (_ebeneNaechsteSaison): Wer seinen Platz schon verspielt hat, zählt eine Ebene tiefer – sonst trägt seine
// Zweite ein falsches ▲ (TSV 1860 München II, Nutzer 29.12.2026). Vergleich mit der Ebene nach dem Saisonwechsel, ohne Zwangsabsteiger.
//   node tools/rele_verlierer_ebene_check.cjs [sekunden=50] [--kaputt]   Gegenprobe: Ergebnis der Relegation ignoriert → muss durchfallen
const fs = require('fs'), path = require('path'), ROOT = (process.env.STAND || path.join(__dirname, '..')) + '/', T0 = Date.now();
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }; global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const MS = (+(process.argv[2] || 50) || 50) * 1000; Engine.init(); Engine.fastMode = true;
if (process.argv.includes('--kaputt')) Engine._releVerloren = () => false;
const lv = t => t.leagueId ? Engine.leagues[t.leagueId].level : 99, falsch = []; let n = 0, v = 0, halten = 0, bleibt = 0;
while (Date.now() - T0 < MS) {
    Engine.simulateFullSeason(); n++;
    const z = Engine.calcZones(), zb = Engine._zwangBekannt(), y = Engine.getFormattedSeason(), R = Engine.relegation, faelle = [];
    const verteidiger = d => { const g = Engine._grpVon(d.k); return d.k === 'bl' || d.k === 'zl' || !!Engine._RELE_BY[d.k] || (g && R.f[g].feld.some(x => x && x.h && x.id === d.hoch)); };
    Object.values(R && R.y === y ? R.d : {}).filter(d => d.winnerId && verteidiger(d) && !zb.has(d.hoch)).forEach(d => {
        const t = Engine.teams[d.hoch]; faelle.push({ t, d, alt: lv(t), vor: Engine._ebeneNaechsteSaison(t, z), verl: d.winnerId !== d.hoch }); });
    Engine.processSeasonTransition();
    const nach = ((Engine.archive.strafen || {})[y] || []).filter(x => x.art === 'nachrueck' && x.bleibt).map(x => x.id);   // bleibt trotz Niederlage, weil oben ein Platz frei wurde
    faelle.forEach(f => { if (!f.verl) { halten++; return; } v++; if (nach.includes(f.t.id)) { bleibt++; return; }
        if (f.vor !== lv(f.t)) falsch.push(`${y} ${f.d.k} ${f.t.name}: Vorausschau Ebene ${f.vor}, tatsächlich ${lv(f.t)}`); });
}
_log(`${n} Saisons: ${v} verlorene Relegationen (${halten} gehalten, ${bleibt} Nachrücker), Vorausschau falsch ${falsch.length}`); falsch.slice(0, 8).forEach(x => _log('  ' + x));
const gut = v >= 5 && !falsch.length; _log(gut ? 'Bestanden' : 'BEFUND'); process.exit(gut ? 0 : 1);
