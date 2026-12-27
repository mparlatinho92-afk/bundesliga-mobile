// Halten Zweite und Dritte ihr übliches Niveau (Engine._reserveRueckhalt)?  Maßstab und Zahlen: docs/STANDORT_STAERKE.md
//   node tools/reserve_rueckhalt_check.cjs [saisons=40] [--selbsttest]   Selbsttest = ohne Rückhalt, muss Exit 1 melden
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..') + '/';
const N = parseInt(process.argv.find(a => /^\d+$/.test(a)) || '40', 10);
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { getElementById: () => null, querySelector: () => null }; global.window = global;
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s };
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => (0, eval)(fs.readFileSync(R + f, 'utf8').replace(/^const /gm, 'var ')));
const E = Engine; E.log = () => {}; E.init(); E.fastMode = true;
if (process.argv.includes('--selbsttest')) { E._ersteVorZweite = () => {}; E.STR_RES = 0; E._kaderHilfe = () => 0; }
const rl = [0, 0]; let paare = 0, unter = 0;
// Saisonschnitt der Stärke unabhängig mitgeschrieben: jeder Aufruf aus einem Ligaspiel
const mit = {}; let abw = 0, verg = 0;
const sm = E.simulateMatch; E.simulateMatch = function (a, b) { [a, b].forEach(t => { if (t.isReserve) (mit[t.id] = mit[t.id] || []).push(this._kaderHilfe(t)); }); return sm.call(this, a, b); };
const lv = t => t.leagueId ? E.leagues[t.leagueId].level : 0, A = {}, fehl = [];
const zaehl = (k, l) => { const a = A[k] = A[k] || { n: 0, s: 0, tief: 0 }; a.n++; a.s += l; if (l >= 6) a.tief++; };
for (let y = 1; y <= N; y++) {
    for (const k in mit) delete mit[k];
    E.simulateFullSeason();
    const ss = E._saisonStaerke();
    for (const id in ss) { const sp = E.seasonResults.filter(r => (r.hId === id || r.aId === id)); if (sp.some(r => r.an || r.w) || E.teams[id].stats.abzug || !mit[id] || mit[id].length < sp.length) continue;
        const m = mit[id].slice(-sp.length); if (mit[id].length !== sp.length) continue; verg++;
        if (Math.abs(ss[id] - Math.max(1, Math.round(E.teams[id].strength + m.reduce((a, x) => a + x, 0) / m.length))) > 0) abw++; }
    const inRL = Object.values(E.teams).filter(t => t.isReserve && lv(t) === 4 && (e => e && lv(e) >= 1 && lv(e) <= 3)(E.teams[t.parentId]));
    E.processSeasonTransition();
    if (y > 4) { rl[0] += inRL.length; rl[1] += inRL.filter(t => lv(t) !== 4 && lv(t) !== 3).length; }
    // Zentriert? Summe je Ebene muss 0 sein, sonst verschiebt sich das Ligniveau und damit die Torkalibrierung.
    const je = {}; Object.values(E.teams).forEach(t => { if (lv(t)) (je[lv(t)] = je[lv(t)] || []).push(t.id); });
    const res = E._reserveRueckhalt(je);
    for (const l in je) { const s = je[l].reduce((a, id) => a + (res[id] || 0), 0); if (Math.abs(s) > 1e-6) fehl.push(`Saison ${y}, Ebene ${l}: Summe ${s.toFixed(3)} statt 0`); }
    // Keine Reserve in einer Liga, während eine höhere Mannschaft des Vereins ligalos ist oder tiefer spielt
    Object.values(E.teams).forEach(t => { if (!t.isReserve || !lv(t)) return; paare++;
        E._hoehereMannschaften(t, true).concat(E._hoehereMannschaften(t)).forEach(h => { if (!lv(h) || lv(h) > lv(t)) { unter++; if (unter < 4) fehl.push(`Saison ${y}: ${h.name} (${lv(h) || 'ligalos'}) unter ${t.name} (${lv(t)})`); } }); });
    if (y <= N / 2) continue;
    Object.values(E.teams).forEach(t => {
        if (!t.isReserve || !lv(t)) return;
        const oben = E._hoehereMannschaften(t).map(lv).filter(Boolean); if (!oben.length) return;
        zaehl((E._reserveStufe(t) === 3 ? 'Dritte' : 'Zweite') + ', nächsthöhere auf Ebene ' + Math.max(...oben), lv(t));
    });
}
Object.keys(A).sort().forEach(k => console.log(`${k}: ${A[k].n} Saisons, Ø Ebene ${(A[k].s / A[k].n).toFixed(2)}, auf Ebene 6+ ${(100 * A[k].tief / A[k].n).toFixed(0)} %`));
const p = [1, 2].map(e => A['Zweite, nächsthöhere auf Ebene ' + e]).filter(Boolean), n = p.reduce((a, x) => a + x.n, 0), q = 100 * p.reduce((a, x) => a + x.tief, 0) / n;
console.log(`Profi-Zweite auf Ebene 6+: ${q.toFixed(1)} % (echt 2012-2024: rund 4 %)`);
const ra = 100 * rl[1] / rl[0];
console.log(`Abstieg der Profi-Zweiten aus der Regionalliga: ${ra.toFixed(1)} % je Saison (echt 4,7 %, n ${rl[0]})`);
if (ra > 9) fehl.push('Profi-Zweite steigen zu oft ab (Grenze 9 %)');
console.log(`Höhere Mannschaft unter der tieferen: ${unter} von ${paare} Reserve-Saisons`);
console.log(`Saisonschnitt der Stärke nachgerechnet: ${verg} Fälle, ${abw} abweichend`);
if (verg < 100 || abw) fehl.push('Saisonschnitt stimmt nicht mit den gespielten Partien überein');
if (n < 100) fehl.push('zu wenige Fälle'); if (q > 12) fehl.push('Profi-Zweite sacken ab (Grenze 12 %)');
console.log(fehl.length ? 'BEFUND:\n  ' + fehl.slice(0, 5).join('\n  ') : 'Bestanden'); process.exit(fehl.length ? 1 : 0);
