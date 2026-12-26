// 3. Liga: Zonen der Tabelle gegen den echten Saisonwechsel (Nutzer 26.12.2026: „fünftletzter Absteiger in Relegation“).
// Aufstiegsspiele = zwei Regionalligen, EIN Aufsteiger; bis v0.8.247 zählte calcZones beide und zeigte jede Saison einen fünften Absteiger.
//   (1) calcZones zeigt am Saisonende genau vier Absteiger, 0 variable; (2) die Liga hat danach 20 Vereine; (3) Mittel der echten Absteiger 4 ± 0,25
//   node tools/dritte_liga_zonen_check.cjs [saisons=20] [ordner mit anderem Stand – v0.8.247 muss durchfallen]
const fs = require('fs'), path = require('path');
const N = +process.argv[2] || 20, ROOT = (process.argv[3] || path.join(__dirname, '..')) + '/';
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const L = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
Engine.init(); Engine.fastMode = true;
const fehler = []; let summe = 0;
const lv = t => t && t.leagueId ? Engine.leagues[t.leagueId].level : 99;
for (let s = 0; s < N; s++) {
    Engine.simulateFullSeason(); Engine.sortTables();
    const y = Engine.getFormattedSeason(), z = Engine.calcZones()['3'];
    const vor = Object.values(Engine.teams).filter(t => t.leagueId === '3').map(t => [t.id, t.rank]);
    const oben = new Set(Object.values(Engine.teams).filter(t => lv(t) < 3).map(t => t.id)), alle = new Set(vor.map(v => v[0]));
    Engine.processSeasonTransition();
    const ab = vor.filter(v => lv(Engine.teams[v[0]]) > 3), nach = Object.values(Engine.teams).filter(t => t.leagueId === '3');
    const vonOben = nach.filter(t => oben.has(t.id)).length, vonUnten = nach.filter(t => !oben.has(t.id) && !alle.has(t.id)).length;
    const auf = vor.filter(v => lv(Engine.teams[v[0]]) < 3).length;
    summe += ab.length;
    if (z.fixDown !== 4 || z.varDown !== 0) fehler.push(`${y}: Tabelle zeigt ${z.fixDown} + ${z.varDown} Absteiger`);
    if (nach.length !== 20) fehler.push(`${y}: danach ${nach.length} Vereine`);
    if (ab.length !== 4) L(`  ${y}: ${ab.length} Absteiger (${ab.map(v => v[1] + '. ' + Engine.teams[v[0]].name).join(', ')}), auf ${auf}, von oben ${vonOben}, von unten ${vonUnten}, danach ${nach.length}`);
}
if (Math.abs(summe / N - 4) > 0.25) fehler.push(`im Mittel ${(summe / N).toFixed(2)} Absteiger`);
L(fehler.length ? `✗ ${fehler.length} Befunde\n  ` + fehler.slice(0, 8).join('\n  ') : `✓ ${N} Saisons: Tabelle vier Absteiger, Liga immer 20 Vereine, im Mittel ${(summe / N).toFixed(2)} Absteiger`);
process.exit(fehler.length ? 1 : 0);
