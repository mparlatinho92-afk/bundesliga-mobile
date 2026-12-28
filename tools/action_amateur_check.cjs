// Amateurpokal im Action-Modus (Nutzer 26.12.2026): jede Runde nach Tag bzw. Anstoßzeit, Halbzeit und Live-Konferenz ab dem Achtelfinale.
// Je Saison eine Tiefe, nach jedem Schritt Speichern/Laden nachgestellt (JSON). Prüft:
//   (1) alle neun Runden kommen vollständig als Tage, jede Partie genau einmal, Tag und Anstoß = Vorschau (amateurAnstoss vor dem Spieltag)
//   (2) Tage in zeitlicher Reihenfolge; Halbzeit/Konferenz genau ab Achtelfinale; Tiefe 1 ein Klick je Tag
//   (3) nächste Runde erst nach der letzten Partie ausgelost; ihre Teilnehmer = Sieger (+ Freilose nach der Qualifikation)
//   (4) 16 Aufsteiger, ein Sieger; Ergebnis passt zum Weiterkommen; Rückgängig nimmt die Runde zurück und spielt sie neu
//   (5) Saisonwechsel danach: alle Aufsteiger in einer Liga
//   (6) mittendrin „Saison“: Gespieltes bleibt, der Rest wird gespielt
//   node tools/action_amateur_check.cjs [saisons=16] [--kaputt]   (--kaputt: ohne Amateurpokal-Tage, Stand v0.8.248 → muss durchfallen)
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const L = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const N = +process.argv[2] || 16, fehler = [], f = s => { if (fehler.length < 25) fehler.push(s); else fehler.length++; };
Engine.init(); Engine._cupFaelltAus = () => null;   // Absagen prüft pokal_ausfall_check.cjs, hier muss jede Runde an einem Termin fertig werden
 Engine.fastMode = true;
if (process.argv.includes('--kaputt')) { const o = Engine._koTage; Engine._koTage = function (...a) { return o.apply(this, a).filter(d => d.ko[0].art !== 'ama'); }; }
const n = { partien: 0, klicks: {}, conf: 0, halb: 0, undo: 0, mitten: 0 }, A = () => Engine.amateurpokal;
const neuLaden = () => { for (const k of ['actionState', 'amateurpokal']) Engine[k] = JSON.parse(JSON.stringify(Engine[k])); };
const schritt = () => { const d = Engine.actionState.days[Engine.actionState.cursor]; if (d && d.conf) { Engine.confPrepareDay(d); neuLaden(); Engine.confCommitDay(); } else Engine.playActionStep(); };
for (let s = 0; s < N; s++) {
    const y = Engine.getFormattedSeason(), depth = s % 4 + 1, cfg = { on: true, depth, leagues: {}, ama: true }, mitten = s % 8 === 5 ? 3 : -1;
    if (!A()) Engine.playNextMatchday();   // allererste Saison: Auslosung am 1. Termin
    for (let ri = 0; ri < A().rounds.length; ri++) {
        const T = A().rounds[ri].matchday, wo = `${y} T${depth} ${A().rounds[ri].name}`;
        while (Engine.currentMatchday < T - 1) Engine.playNextMatchday();
        const plan = A().rounds[ri].matches.map((m, i) => { const z = Engine.amateurAnstoss(ri, i); return z.d + ' ' + z.t; }), paare = A().rounds[ri].matches.map(m => m.hId + m.aId).join();
        const lauf = () => {
            const seen = []; let sort = 0, klicks = 0;
            Engine.startActionMatchday(cfg);
            while (Engine.actionState) {
                neuLaden();
                const d = Engine.actionState.days[Engine.actionState.cursor];
                if (d && d.ko && d.ko[0].art === 'ama') {
                    if (d.phase !== 'HZ') { if (d.sort < sort) f(`${wo}: ${d.label} nicht in Reihenfolge`); sort = d.sort;
                        d.ko.forEach(e => { seen.push(e.i); if (e.ri !== ri || d.key + ' ' + e.t !== plan[e.i]) f(`${wo}: Partie ${e.i} ${d.key} ${e.t} statt ${plan[e.i]}`); });
                        if (!!d.halves !== (ri >= 5 && depth === 3) || !!d.conf !== (ri >= 5 && depth === 4)) f(`${wo}: Halbzeit ${d.halves} / Konferenz ${d.conf}`);
                        if (d.conf) n.conf++; if (d.halves) n.halb++; }
                    const nx = A().rounds[ri + 1]; if (nx && nx.matches.length) f(`${wo}: nächste Runde schon ausgelost`);
                    klicks++;
                    if (ri === mitten && klicks === 1) { schritt(); const da = A().rounds[ri].matches.map(m => m.winnerId && m.hGoals + ':' + m.aGoals);
                        Engine.simulateFullSeason(); n.mitten++;
                        da.forEach((x, i) => { const m = A().rounds[ri].matches[i]; if (x && x !== m.hGoals + ':' + m.aGoals) f(`${wo} (6): Partie ${i} neu gespielt`); }); return null; }
                }
                schritt();
            }
            n.klicks[depth + '|' + ri] = klicks; return seen;
        };
        let seen = lauf(); if (!seen) break;
        if (seen.length !== plan.length || new Set(seen).size !== plan.length) f(`${wo}: ${new Set(seen).size}/${seen.length} von ${plan.length} Partien als Tag`);
        n.partien += seen.length;
        if (s % 4 === 1 && ri === 5) { Engine.currentMatchday--; Engine.rollbackAmateurToMatchday(Engine.currentMatchday); n.undo++;
            if (A().rounds[ri].played || A().rounds[ri].matches.some(m => m.winnerId) || A().rounds[ri].matches.map(m => m.hId + m.aId).join() !== paare) f(`${wo} (4): Rückgängig unvollständig`); lauf(); }
        const r = A().rounds[ri], nx = A().rounds[ri + 1];
        if (!r.played || r.matches.some(m => !m.winnerId)) f(`${wo}: nicht abgeschlossen`);
        r.matches.forEach(m => { if (m.penalties ? m.hGoals !== m.aGoals || !m.pso : (m.hGoals > m.aGoals ? m.hId : m.aId) !== m.winnerId || m.hGoals === m.aGoals) f(`${wo}: ${m.hGoals}:${m.aGoals} passt nicht zum Sieger`); });
        if (nx) { const ist = nx.matches.flatMap(m => [m.hId, m.aId]).sort().join(), soll = r.matches.map(m => m.winnerId).concat(ri ? [] : A().byes || []).sort().join(); if (ist !== soll) f(`${wo}: Feld der nächsten Runde ≠ Sieger`); }
    }
    Engine.simulateFullSeason();
    if (A().promoted.length !== 16 || !A().winner || A().rounds.some(r => !r.played)) f(`${y}: ${A().promoted.length} Aufsteiger, Sieger ${A().winner}`);
    const auf = A().promoted.slice(), jahr = Engine.getFormattedSeason(); Engine.processSeasonTransition();
    const platz = new Set(((Engine.archive.strafen || {})[jahr] || []).filter(x => x.art === 'platz').map(x => x.id));   // Zweite gibt ihren Platz an die Erste ab (v0.8.253)
    const ohne = auf.filter(id => !Engine.teams[id].leagueId && !platz.has(id)).length; if (ohne) f(`${y} (5): ${ohne} Aufsteiger ohne Liga`);
}
const k = d => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(r => n.klicks[d + '|' + r]).join(' ');
L(`${N} Saisons, ${n.partien} Partien als Action-Tage; Klicks je Runde (Quali … Finale): Tag ${k(1)} | Uhrzeit ${k(2)} | Halbzeit ${k(3)} | Live ${k(4)}; ${n.halb} Halbzeit-Tage, ${n.conf} Konferenzen, ${n.undo}× rückgängig, ${n.mitten}× „Saison“ mittendrin`);
L(fehler.length ? `✗ ${fehler.length} Befunde\n  ` + fehler.filter(Boolean).slice(0, 10).join('\n  ') : 'Bestanden'); process.exit(fehler.length ? 1 : 0);
