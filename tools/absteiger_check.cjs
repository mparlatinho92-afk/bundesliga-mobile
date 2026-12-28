// Prüfung Absteiger am Saisonwechsel (Nutzer 28.12.2026: Viktoria Berlin blieb trotz „steht fest: Absteiger“ in der Liga).
//   1. Wer am letzten Spieltag als fester Absteiger gilt (Engine.stehtFest 'ab'), steigt auch ab (Ausnahme: Zwangsabsteiger/Rückzug derselben Liga)
//   2. Der Überschuss-Stopp hält nur, wenn die Zielliga nach ALLEN Wechseln wirklich voll ist
//   3. Hält der Schrumpf-Schutz einen Verein, steigt kein besser Platzierter derselben Liga ab (Ausnahme: Relegation, Reserve, Zwang)
//   4. Liga 1–3 haben in jeder Saison genau ihre Sollgröße; Nachrücker kommen aus der Ebene direkt darunter und nur bei freiem Platz
//   node tools/absteiger_check.cjs 60 --lizenz     8 % Lizenzentzüge je Verein in Liga 1–3 (sonst fehlt der Fall: 1 × in ~2.000 Saisons)
//   node tools/absteiger_check.cjs [Saisons=60] [Engine-Datei]     z. B. mit der Engine von v0.8.254 → muss durchfallen
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + '/', N = +process.argv[2] || 60, LIZ = process.argv.includes('--lizenz'), ENGINE = process.argv.slice(3).find(a => !a.startsWith('--')) || ROOT + 'game_engine.js';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s };
global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
[ROOT + 'game_data.js', ROOT + 'app/history_data.js', ENGINE].forEach(f => eval.call(global, fs.readFileSync(f, 'utf8').replace(/^const /gm, 'var ')));
if (LIZ) { const o = Engine._strafeP; Engine._strafeP = function (t, l) { return t === this.STRAFE_ZWANG && ['1', '2', '3'].includes(l) ? 0.08 : o.call(this, t, l); }; }
Engine.init(); Engine.fastMode = true; Engine.saveGame = () => {};
const LOG = [], fehler = [], z = { fest: 0, stopp: 0, schutz: 0, nach: 0 };
{ const o = Engine.log; Engine.log = function (a, m) { LOG.push(String(m)); return o.apply(this, arguments); }; }
const lv = id => (Engine.leagues[id] || { level: 99 }).level;
for (let s = 0; s < N; s++) {
    while (Engine.currentMatchday < Engine.totalMatchdays) Engine.playNextMatchday();
    Engine.sortTables();
    const zonen = Engine.calcZones(), y = Engine.getFormattedSeason(), fest = {}, vor = {}, rang = {};
    Object.keys(Engine.leagues).forEach(l => Object.entries(Engine.stehtFest(l, null, zonen)).forEach(([id, a]) => { if (a === 'ab') fest[id] = l; }));
    Object.values(Engine.teams).forEach(t => { vor[t.id] = t.leagueId; rang[t.id] = t.rank; });
    LOG.length = 0; Engine.processSeasonTransition();
    const sonder = ((Engine.archive.strafen || {})[y] || []).filter(x => ['zwang', 'zg', 'platz'].includes(x.art));
    // Ausnahme auch für Ligen, die einen Nachrücker abgeben: dafür darf dort ein Absteiger bleiben
    const frei = new Set(sonder.concat(((Engine.archive.strafen || {})[y] || []).filter(x => x.art === 'nachrueck')).map(x => x.lid));
    const gr = {}, alle = Object.values(Engine.teams); alle.forEach(t => gr[t.leagueId] = (gr[t.leagueId] || 0) + 1);
    ['1', '2', '3'].forEach(l => { if (gr[l] !== Engine.leagues[l].max) fehler.push(`${y} ${Engine.leagues[l].name}: ${gr[l]} statt ${Engine.leagues[l].max} Vereine`); });
    ((Engine.archive.strafen || {})[y] || []).filter(x => x.art === 'nachrueck').forEach(x => { z.nach++; const t = Engine.teams[x.id];
        if (x.bleibt ? t.leagueId !== x.lid : lv(t.leagueId) !== lv(x.lid) - 1) fehler.push(`${y} Nachrücker ${t.name}: ${x.lid} → ${t.leagueId}`);
        if (sonder.some(q => q.id === x.id)) fehler.push(`${y} Nachrücker ${t.name} ist selbst Zwangsabsteiger`); });
    const nachName = (m, art) => m.startsWith(art + ': ') && alle.filter(t => m.startsWith(`${art}: ${t.name} bleibt in `));
    Object.entries(fest).forEach(([id, l]) => { z.fest++; const t = Engine.teams[id];
        if (t && lv(t.leagueId) <= lv(l) && !frei.has(l)) fehler.push(`${y} ${t.name} (${l}): fester Absteiger, blieb – ${LOG.find(m => m.includes(t.name)) || 'kein Log'}`); });
    LOG.forEach(m => {
        const a = nachName(m, 'Überschuss-Stopp'), b = nachName(m, 'Schrumpf-Schutz');
        if (a && a.length === 1 && a[0].leagueId === vor[a[0].id]) { z.stopp++; const t = a[0], ziel = Engine.findTarget(t, lv(vor[t.id]) + 1, vor[t.id]);
            if (ziel && (gr[ziel.id] || 0) < Math.min((ziel.max || 18) + 3, 20)) fehler.push(`${y} ${t.name} (${vor[t.id]}): gehalten, aber Zielliga ${ziel.id} hat nur ${gr[ziel.id]} Vereine`); }
        if (b && b.length === 1) { z.schutz++; const t = b[0], l = vor[t.id], rele = new Set(Engine.migrations.filter(x => /rele/.test(x.type || '')).map(x => x.id || x.teamId));
            const besser = lv(l) > 2 && !frei.has(l) && alle.find(x => vor[x.id] === l && !x.isReserve && !rele.has(x.id) && lv(x.leagueId) === lv(l) + 1 && rang[x.id] < rang[t.id]);
            if (besser) fehler.push(`${y} ${t.name} (${l}, Platz ${rang[t.id]}) bleibt, ${besser.name} (Platz ${rang[besser.id]}) steigt ab – ${LOG.filter(q => q.includes(besser.name)).slice(0, 2).join(' / ')}`); }
    });
}
console.log = _log;
console.log(`${N} Saisons: ${z.fest} feste Absteiger, ${z.stopp} × Überschuss-Stopp, ${z.schutz} × Schrumpf-Schutz, ${z.nach} Nachrücker geprüft`);
if (LIZ && z.nach < 20) fehler.push('zu wenige Nachrücker für eine Aussage');
if (z.fest < 100 || z.schutz < 10) fehler.push('zu wenige Fälle für eine Aussage');
console.log(fehler.length ? `✗ ${fehler.length} Befunde\n  ` + fehler.slice(0, 12).join('\n  ') : '✓ keine Befunde');
process.exit(fehler.length ? 1 : 0);
