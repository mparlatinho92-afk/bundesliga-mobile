/* Geteilte Stadien: die Vereinsgroesse (Engine._vereinsGroesse) zaehlt nur fuer den hoechsten Nutzer EINES Stadions.
 * Ein Namensvetter anderswo ("Waldstadion") darf niemandem die Groesse nehmen, ein echtes gemeinsames Stadion schon.
 *   node tools/stadion_geteilt_check.cjs            Exit 1 = Befund
 *   node tools/stadion_geteilt_check.cjs --kaputt   alter Schluessel ohne Koordinate -> muss durchfallen */
const fs = require('fs'), ROOT = require('path').join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s };
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => {
    let q = fs.readFileSync(ROOT + f, 'utf8');
    if (f === 'game_engine.js' && process.argv.includes('--kaputt')) {
        const a = "v.kapazitaet, v.lat, v.lon].join('|')"; if (!q.includes(a)) throw new Error('Anker fuer --kaputt fehlt');
        q = q.replace(a, "v.kapazitaet].join('|')");
    }
    (0, eval)(q.replace(/^const /gm, 'var '));
});
const G = Engine._vereinsGroesse(), fehler = [], V = [];
Object.values(GAME_DATA.teams).forEach(t => {
    const v = (t.venues || []).filter(x => x && x.kapazitaet > 0).sort((a, b) => b.kapazitaet - a.kapazitaet)[0];
    if (v && !t.isReserve && t.leagueId) V.push({ t, v, lv: GAME_DATA.leagues[t.leagueId].level });
});
let geteilt = 0, namen = 0;
V.forEach(a => {
    const gleich = V.filter(b => b !== a && b.v.stadName === a.v.stadName && b.v.kapazitaet === a.v.kapazitaet);
    const hier = gleich.filter(b => Math.hypot((a.v.lat - b.v.lat) * 111, (a.v.lon - b.v.lon) * 70) < 1);
    if (gleich.length > hier.length) namen++;
    if (hier.length) geteilt++;
    if (!hier.length && G[a.t.id] == null) fehler.push(`${a.t.name}: eigenes Stadion ${a.v.stadName} (${a.v.kapazitaet}), aber keine Groesse`);
    if (hier.some(b => b.lv < a.lv) && G[a.t.id] != null) fehler.push(`${a.t.name}: teilt ${a.v.stadName} mit hoeherem Verein, hat trotzdem eine Groesse`);
});
if (geteilt < 3 || namen < 3) fehler.push(`zu wenige Faelle (${geteilt} geteilt, ${namen} Namensvetter) - keine Aussage`);
console.log(`${V.length} Vereine, ${geteilt} mit geteiltem Stadion, ${namen} mit Namensvetter anderswo`);
fehler.forEach(f => console.log('✗ ' + f));
console.log(fehler.length ? `BEFUND: ${fehler.length}` : 'Bestanden');
process.exit(fehler.length ? 1 : 0);
