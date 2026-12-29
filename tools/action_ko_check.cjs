// Action-Modus: Relegation, Aufstiegsspiele und Sonder-Relegation als eigene Tage (Nutzer 26.12.2026). Je Saison eine Tiefe (1 Tag, 2 Uhrzeit,
// 3 Halbzeit, 4 Live), nach JEDEM Schritt Speichern/Laden nachgestellt (JSON). Prüft:
//   (1) gewählte Ligen: alle Relegationsspiele und die 15 Spiele der vier Aufstiegsrunden (Ebene 1–7) kommen als Tag mit richtigem Wochentag und Anstoß, keins läuft nebenbei (_releSpiel)
//   (2) Tiefe 3: mind. 2 Stufen, vor der letzten Stufe ist nichts eingetragen; letzte Stufe = eingetragenes Ergebnis
//   (3) Tiefe 4: Tor-Ereignisse der Konferenz = Endstand
//   (4) Duell schlüssig (Sieger aus Gesamtstand/n.V./i.E.), Saisonwechsel übernimmt es; Sonder-Relegation vollständig und übernommen
//   (5) jede fünfte Saison nichts davon gewählt: keine K.-o.-Tage, trotzdem alles gespielt
//   (6) nur EINE beteiligte Liga gewählt (2. BL): genau bl und zl als Tage
//   (7) Knopf „Saison“ mitten im Action-Spieltag: der Spieltag wird zu Ende gespielt
//   node tools/action_ko_check.cjs [saisons=30] [--kaputt]   (--kaputt: Stand bis v0.8.247.1 ohne K.-o.-Tage → muss durchfallen); --kaputt-saison: ohne (7) → muss durchfallen
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const L = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const N = +process.argv[2] || 30, fehler = [], f = s => { if (fehler.length < 25) fehler.push(s); else fehler.length++; };
Engine.init(); Engine.fastMode = true;
if (process.argv.includes('--kaputt')) Engine._koTage = () => [];
if (process.argv.includes('--kaputt-saison')) { Engine.simulateFullSeason = function () { while (this.currentMatchday < this.totalMatchdays) this.playNextMatchday(); this.sortTables(); }; }
let neben = 0; { const o = Engine._releSpiel; Engine._releSpiel = function () { neben++; return o.apply(this, arguments); }; }
{ const o = Engine._rundeTag; Engine._rundeTag = function (d, r) { const v = d.sp.length; o.call(this, d, r); neben += d.sp.length - v; }; }
const n = { rele: 0, nv: 0, ie: 0, sonder: 0, stufen: {}, ohne: 0, nur2: 0 }, WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const neuLaden = () => { for (const k of ['actionState', 'relegation', 'amateurpokal']) Engine[k] = JSON.parse(JSON.stringify(Engine[k])); };
const eintrag = e => e.art === 'runde' ? Engine.relegation.d[e.k].sp.find(x => x.r === e.r && x.h === e.p.h) : e.art === 'ama' ? (m => m.winnerId && m)(Engine.amateurpokal.rounds[e.ri].matches[e.i]) : e.art === 'rele' ? Engine.relegation.d[e.k][e.leg] : (m => m.winnerId && m)(Engine.amateurpokal.sonder.find(s => s.lid === e.lid).spiele[e.i]);
for (let s = 0; s < N; s++) {
    const y = Engine.getFormattedSeason(), art = s % 5 === 4 ? 'ohne' : s % 5 === 3 ? 'nur2' : 'alle', depth = art === 'alle' ? [1, 2, 3, 4][n.lauf = ((n.lauf || 0) + 1) % 4] : 3;
    const K = Engine.kalender, ab = Math.min(...K.rele.map(r => r.t[0]));
    while (Engine.currentMatchday < ab - 1) Engine.playNextMatchday();
    const cfg = { on: true, depth, pokal: false, ama: art === 'alle', leagues: {} };
    if (art === 'alle') Object.values(Engine.leagues).forEach(l => { if (l.level <= 7) cfg.leagues[l.id] = true; });
    if (art === 'nur2') cfg.leagues['2'] = true;
    const gesehen = []; neben = 0;
    while (Engine.startActionMatchday(cfg)) {
        const md = Engine.currentMatchday, wt = WT[Engine.terminDatum(md).getDay()];
        while (Engine.actionState) {
            neuLaden();
            const st = Engine.actionState, day = st.days[st.cursor];
            if (!day || !day.ko) { Engine.playActionStep(); continue; }
            if (day.key !== wt && day.ko[0].art !== 'ama') f(`${y}: ${day.label} an einem ${wt}`);
            if (day.conf) {
                const live = Engine.confPrepareDay(day);
                live.forEach(x => { const h = x.events.filter(e => e.side === 'h').length; if (h !== x.s1 || x.events.length - h !== x.s2) f(`${y} ${x.gruppe}: Tore der Konferenz ${h}:${x.events.length - h} ≠ ${x.s1}:${x.s2}`); if (!x.gruppe) f(`${y}: ohne Überschrift`); });
                if (day.ko.some(eintrag)) f(`${y}: vor dem Abpfiff eingetragen`);
                neuLaden(); Engine.confCommitDay();
            } else {
                let k = 0, r, live;
                do { r = Engine.playActionStep(); k++; live = r.day.live;
                    if (r.phase === 'HZ') { if (r.day.ko.some(eintrag)) f(`${y} ${r.day.label}: Stufe ${k} schon eingetragen`); neuLaden(); } } while (r.phase === 'HZ' && k < 9);
                n.stufen[k] = (n.stufen[k] || 0) + (depth === 3 ? 1 : 0);
                if (day.halves ? k < 2 : k !== 1) f(`${y} Tiefe ${depth}: ${k} Klicks`);
                live.forEach(x => { const l = x.parts[x.parts.length - 1]; if (l.h !== x.s1 || l.a !== x.s2) f(`${y} ${x.gruppe}: letzte Stufe ${l.h}:${l.a} ≠ ${x.s1}:${x.s2}`); });
            }
            day.ko.forEach(e => { gesehen.push(e); if (!eintrag(e)) f(`${y} ${e.gruppe}: nicht eingetragen`); if (!/^\d\d:\d\d$/.test(e.t)) f(`${y}: Anstoß ${e.t}`); });
        }
    }
    const rel = gesehen.filter(e => e.art === 'rele').map(e => e.k + e.leg).sort().join(','), son = gesehen.filter(e => e.art === 'sonder').length;
    // Oberliga und Ebene 6 (29.12.2026): 14 Duelle, Hessen-Endspiel und Saarlandliga ein Spiel, NOFV-Duell nur bei ungerader Absteigerzahl
    const no = !!Engine.relegation.d.no1, tage = k => k === 'he3' || k === 'sl1' ? [k + 'rueck'] : [k + 'hin', k + 'rueck'];
    const ALLE = ['bl', 'zl', 'rl', 'byn', 'bys', 'bw1', 'bw2', 'he1', 'he2', 'he3', 'bn1', 'bn2', 'bs1', 'bs2', 'bs3', 'sh1', 'hh1', 'vs1', 'sl1'].concat(no ? ['no1'] : []).flatMap(tage).sort(), anz = ALLE.length + 15;
    const soll = art === 'alle' ? ALLE.join(',') : art === 'nur2' ? 'blhin,blrueck,zlhin,zlrueck' : '';
    if (rel !== soll) f(`${y} (${art}): Relegationstage ${rel || 'keine'}, erwartet ${soll || 'keine'}`);
    if (neben !== (art === 'alle' ? 0 : art === 'nur2' ? anz - 4 : anz)) f(`${y} (${art}): ${neben} Spiele nebenbei`);
    const rd = gesehen.filter(e => e.art === 'runde').length; if (rd !== (art === 'alle' ? 15 : 0)) f(`${y} (${art}): ${rd} Spiele der Aufstiegsrunden als Tag`);
    const sr = Engine.amateurpokal.sonder || [], spiele = sr.reduce((a, x) => a + x.spiele.length, 0);
    if (son !== (art === 'alle' ? spiele : 0)) f(`${y} (${art}): ${son} von ${spiele} Sonder-Spielen als Tag`);
    sr.forEach(x => { if (x.spiele.some(m => !m.winnerId) || x.auf.length !== Math.min(x.frei, x.kand.length) || new Set(x.auf).size !== x.auf.length) f(`${y}: Sonder-Relegation ${x.lid} unvollständig`); });
    const alleD = Object.values((Engine.relegation || { d: {} }).d), D = alleD.filter(d => !d.feld), G = alleD.filter(d => d.feld);
    if (D.length !== (no ? 20 : 19)) f(`${y}: ${D.length} Duelle`);
    if (G.length !== 4 || G.some(d => !d.auf)) f(`${y}: Aufstiegsrunden unvollständig`);
    const rAuf = JSON.stringify(G.map(d => [d.k, d.auf]).sort());
    D.forEach(d => { if ((!d.hin && tage(d.k).length === 2) || !d.rueck) return f(`${y} ${d.k}: unvollständig`); const v = d.hin || { s1: 0, s2: 0 }, a = v.s1 + d.rueck.s1, b = v.s2 + d.rueck.s2, p = d.rueck.pen;
        if (d.winnerId !== (a > b ? d.hoch : b > a ? d.tief : p && (p[0] > p[1] ? d.hoch : d.tief))) f(`${y} ${d.k}: Sieger passt nicht zu ${a}:${b}`);
        if (d.rueck.nv) n.nv++; if (p) n.ie++; });
    n.rele += rel ? rel.split(',').length : 0; n.sonder += son; if (art !== 'alle') n[art]++;
    const kern = JSON.stringify(D.map(d => d.winnerId).sort()), auf = sr.flatMap(x => x.auf).sort().join();
    Engine.processSeasonTransition();
    if (JSON.stringify(((Engine.archive.relegation.find(x => x.y === y) || {}).results || []).filter(r => r.hId && r.aId).map(r => r.winnerId).sort()) !== kern) f(`${y}: Saisonwechsel übernimmt die Sieger nicht`);
    if (JSON.stringify(Engine.archive.relegation.find(x => x.y === y).results.filter(r => r.runde).map(r => [r.runde.k, r.runde.auf]).sort()) !== rAuf) f(`${y}: Saisonwechsel übernimmt die Aufstiegsrunden nicht`);
    const snap = Engine.history[Engine.history.length - 1].amateurpokal; if ((snap.sonder || []).flatMap(x => x.auf).sort().join() !== auf) f(`${y}: Sonder-Aufsteiger nicht übernommen`);
}
// (7) „Saison“ mitten im Action-Spieltag (je Tiefe, Ligaspieltag und Relegations-Hinspiel): nichts geht verloren
for (const depth of [1, 2, 3, 4]) for (const wo of ['liga', 'rele']) {
    const K = Engine.kalender, y = Engine.getFormattedSeason(), T = wo === 'liga' ? K.liga['1'][3] : K.rele.find(r => r.k === 'bl').t[0];
    while (Engine.currentMatchday < T - 1) Engine.playNextMatchday();
    Engine.startActionMatchday({ on: true, depth, leagues: { 1: true, 2: true, 3: true }, ama: true });
    if (!Engine.actionState) { f(`${y} (7) Tiefe ${depth} ${wo}: kein Action-Spieltag`); Engine.simulateFullSeason(); Engine.processSeasonTransition(); continue; }
    if (depth === 4 && (Engine.actionState.days[0] || {}).conf) Engine.confPrepareDay(Engine.actionState.days[0]); else if (wo === 'liga' || depth === 3) Engine.playActionStep();
    if (!Engine.actionState) f(`${y} (7) Tiefe ${depth} ${wo}: kein offener Spieltag, Prüfung ohne Aussage`);
    neuLaden(); Engine.simulateFullSeason();
    if (Engine.actionState) f(`${y} (7) Tiefe ${depth} ${wo}: Spieltag noch offen`);
    for (const [l, soll] of [['1', 34], ['2', 34], ['3', 38]]) { const zg = Object.values(Engine.teams).filter(t => t.leagueId === l && t.zg); if (zg.length) { n.zg = (n.zg || 0) + 1; continue; }   /* Rückzug: Partien gestrichen, Zahl nicht aussagekräftig */ const falsch = Object.values(Engine.teams).filter(t => t.leagueId === l && t.stats.p !== soll).length; if (falsch) f(`${y} (7) Tiefe ${depth} ${wo}: ${falsch} Vereine der Liga ${l} ohne ${soll} Spiele`); }
    if (Object.values((Engine.relegation || { d: {} }).d).filter(d => d.winnerId || d.auf).length !== (Engine.relegation.d.no1 ? 24 : 23)) f(`${y} (7) Tiefe ${depth} ${wo}: Relegation unvollständig`);
    Engine.processSeasonTransition();
}
L(`${N} Saisons: ${n.rele} Relegationsspiele und ${n.sonder} Sonder-Spiele im Action-Modus, ${n.nv}× n.V., ${n.ie}× i.E., Klicks je Halbzeit-Tag ${JSON.stringify(n.stufen)}, ${n.nur2}× nur 2. BL, ${n.ohne}× nichts gewählt`);
L(fehler.length ? `✗ ${fehler.length} Befunde\n  ` + fehler.filter(Boolean).slice(0, 10).join('\n  ') : 'Bestanden'); process.exit(fehler.length ? 1 : 0);
