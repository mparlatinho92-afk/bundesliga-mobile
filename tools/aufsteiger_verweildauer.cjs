// Verweildauer von Aufsteigern (Nutzer 01.12.2026: „wie lange Aufsteiger überleben, bevor sie wieder absteigen“).
// Je Aufstieg in Ebene L: wie viele Saisons in Folge spielt der Verein auf Ebene L oder höher, bevor er unter L fällt?
// S(k) = Anteil der Aufsteiger, die mindestens k Saisons bleiben (nur Aufstiege, die k Saisons beobachtbar sind).
// Echt: Ebene 1 ab 1965/66, Ebene 2 ab 1981/82 (HISTORY_SEED), Ebene 3 ab 2009/10, Ebene 4–8 ab 2013/14 (HIST_EXT, Ligen wie im
// Spiel), bis 2024/25. Fehlt ein Verein in einer Saison ganz, zählt das als Abgang (wie „ligalos“ im Spiel); eine einzelne
// Lückensaison mit Rückkehr auf Ebene ≤ L wird überbrückt (2020/21 annulliert/fehlend).
// Größe der Neulinge: Einwohner je Verein (Engine._standort), Median Neulinge / Median aller auf der Ebene.
//   node tools/aufsteiger_verweildauer.cjs [saisons=100] [--ab=20] [KEY=WERT …]   JSON_OUT=datei schreibt die Rohwerte
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s };
global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'app/history_ext.js', 'game_engine.js'].forEach(f =>
    eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 100);
const AB = +((args.find(a => a.startsWith('--ab=')) || '--ab=20').slice(5));
const setz = args.filter(a => a.includes('=') && !a.startsWith('--')).map(a => a.split('='));
const K = [1, 2, 3, 4, 5, 6, 8, 10];
const EBENEN = [1, 2, 3, 4, 5, 6, 7, 8];

// verlauf: Array von Maps id -> Ebene; startIdx[L]: erste Saison, ab der ein Aufstieg in L zählt
function stints(verlauf, L, abIdx, bisIdx) {
    const out = [];
    for (let i = Math.max(1, abIdx); i < bisIdx; i++) {
        const cur = verlauf[i], prev = verlauf[i - 1];
        Object.keys(cur).forEach(id => {
            if (cur[id] !== L || (prev[id] || 99) <= L) return;
            let n = 0, j = i;
            for (;;) {
                if (j >= bisIdx) { out.push([n, true]); break; }
                const l = verlauf[j][id] || 99;
                if (l <= L) { n++; j++; continue; }
                if (l === 99 && j + 1 < bisIdx && (verlauf[j + 1][id] || 99) <= L) { n++; j++; continue; }   // Lückensaison
                out.push([n, false]); break;
            }
        });
    }
    return out;
}
const kurve = st => K.map(k => { const obs = st.filter(([n, z]) => n >= k || !z); return obs.length >= 8 ? obs.filter(([n]) => n >= k).length / obs.length : NaN; });

// ── echt ──
const T = JSON.parse(zlib.gunzipSync(Buffer.from(HIST_EXT.gz, 'base64')).toString());
const byY = {};
const lvlOf = lid => { const L = GAME_DATA.leagues[lid] || HIST_EXT.ligen[lid]; return L ? L.level : null; };
HISTORY_SEED.seasons.forEach(s => { if (s.lid !== '1' && s.lid !== '2') return; const m = byY[s.y] = byY[s.y] || {}; s.table.forEach(r => { m[r.id] = +s.lid; }); });
T.forEach(t => { if (t.fe || parseInt(t.y) < 2007) return; const l = lvlOf(t.lid); if (!l || !GAME_DATA.leagues[t.lid] && l > 2) return;
    const m = byY[t.y] = byY[t.y] || {}; t.rows.forEach(r => { if (!m[r.id] || m[r.id] > l) m[r.id] = l; }); });
const ysAll = Object.keys(byY).sort(), vEcht = ysAll.map(y => byY[y]);
const idx = y0 => ysAll.findIndex(y => parseInt(y) >= y0);
const startEcht = { 1: 1965, 2: 1982, 3: 2009, 4: 2013, 5: 2013, 6: 2013, 7: 2013, 8: 2013 };   // Vorjahr muss dieselbe Struktur haben
const echt = {};
EBENEN.forEach(L => { echt[L] = stints(vEcht, L, idx(startEcht[L]), vEcht.length); });

// ── Spiel ──
Engine.init();
setz.forEach(([k, v]) => { Engine[k] = +v; });
const vSim = [];
for (let s = 0; s < N; s++) {
    Engine.simulateFullSeason(); Engine.sortTables();
    const m = {};
    Object.values(Engine.teams).forEach(t => { const L = t.leagueId && Engine.leagues[t.leagueId]; if (L) m[t.id] = L.level; });
    vSim.push(m);
    Engine.processSeasonTransition();
}
const sim = {}; EBENEN.forEach(L => { sim[L] = stints(vSim, L, AB, vSim.length); });

// ── Größe ──
const ORT = Engine._standort();
const ew = id => ORT[id] == null ? NaN : Math.pow(10, ORT[id]);
const med = a => { const b = a.filter(x => !isNaN(x)).sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };
function groesse(verlauf, L, ab) { const alle = [], neu = [];
    for (let i = Math.max(1, ab); i < verlauf.length; i++) Object.keys(verlauf[i]).forEach(id => { if (verlauf[i][id] !== L) return;
        alle.push(ew(id)); if ((verlauf[i - 1][id] || 99) > L) neu.push(ew(id)); });
    return { alle: med(alle), neu: med(neu) }; }

// Durchmarsch: Aufsteiger in L, der in der Saison darauf schon eine Ebene höher spielt
function durchmarsch(verlauf, L, ab) { let n = 0, d = 0;
    for (let i = Math.max(1, ab); i + 1 < verlauf.length; i++) Object.keys(verlauf[i]).forEach(id => { if (verlauf[i][id] !== L || (verlauf[i - 1][id] || 99) <= L) return;
        n++; if ((verlauf[i + 1][id] || 99) < L) d++; });
    return n ? d / n : NaN; }
console.log = _log;
const f = v => isNaN(v) ? '   –' : ((100 * v).toFixed(0) + '%').padStart(4);
console.log(`Einstellung: ${setz.map(x => x.join('=')).join(' ') || 'wie im Spiel'} · ${N} Saisons, gezählt ab Saison ${AB}`);
console.log(`Anteil Aufsteiger, die mind. k Saisons auf der Ebene (oder höher) bleiben · Größe = Median Einwohner/Verein Neulinge ÷ alle · Durchm. = Aufsteiger, der direkt weiter aufsteigt`);
console.log(`              k: ` + K.map(k => String(k).padStart(4)).join(' ') + '   Größe  Durchm.');
EBENEN.forEach(L => {
    const ge = groesse(vEcht, L, idx(startEcht[L])), gs = groesse(vSim, L, AB);
    console.log(`E${L} echt  (${String(echt[L].length).padStart(4)}) ` + kurve(echt[L]).map(f).join(' ') + `   ${(ge.neu / ge.alle).toFixed(2)}   ${f(durchmarsch(vEcht, L, idx(startEcht[L])))}`);
    console.log(`E${L} Spiel (${String(sim[L].length).padStart(4)}) ` + kurve(sim[L]).map(f).join(' ') + `   ${(gs.neu / gs.alle).toFixed(2)}   ${f(durchmarsch(vSim, L, AB))}`);
});
if (process.env.JSON_OUT) fs.writeFileSync(process.env.JSON_OUT, JSON.stringify({ echt, sim }));
