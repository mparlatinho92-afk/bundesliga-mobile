// Sonder-Relegation als Teil der Saison (Nutzer 26.12.2026): Halbfinale und Finale an den letzten beiden Terminen, der Saisonwechsel
// übernimmt sie. Prüft je Saison:
//   (1) kalender.sonder = die letzten zwei Termine, beide Samstag, vor dem 1. Juli
//   (0) einen Termin vor dem Halbfinale stehen die Ansetzungen fest, nichts ist gespielt; gespielt wird genau das Angesetzte
//   (2) nach dem ersten Termin sind Halbfinals gespielt und kein Finale; nach dem zweiten ist alles entschieden (auf = frei oder Kandidaten aus)
//   (3) Saisonwechsel übernimmt genau diese Spiele und Aufsteiger; die Auslöser stimmen (sonst hätte er neu gelost)
//   (4) Rückgängig: vor das Finale (Halbfinale bleibt, Aufsteiger weg), vor das Halbfinale (Ansetzung bleibt, Ergebnisse weg), Nachspielen vollständig
//   (5) jede dritte Saison im Action-Modus: auch dort gespielt, dazu die drei Relegationsduelle
//   (6) letzte Saison Altstand ohne Termine: der Saisonwechsel spielt nach
//   node tools/sonder_saison_check.cjs [saisons=30]
//   node tools/sonder_saison_check.cjs 6 --kaputt-wechsel   Gegenprobe: Saisonwechsel verwirft den Plan → muss durchfallen (3)
//   node tools/sonder_saison_check.cjs 6 --kaputt-action    Gegenprobe: Action-Modus ohne Termine (Stand bis v0.8.245) → muss durchfallen (5)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s };
global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f =>
    eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const N = +process.argv[2] || 30, K_W = process.argv.includes('--kaputt-wechsel'), K_A = process.argv.includes('--kaputt-action');
Engine.init(); Engine.fastMode = true;
if (K_W) { const o = Engine._applyAmateurPromotions; Engine._applyAmateurPromotions = function (...a) { delete this.amateurpokal.sonderPlan; return o.apply(this, a); }; }
const fehler = [], f = s => { if (fehler.length < 30) fehler.push(s); else fehler.length++; };
const n = { sr: 0, hf: 0, fin: 0, auf: 0, action: 0, leer: 0, alt: 0, plan: 0 };
const kern = SR => JSON.stringify((SR || []).map(s => [s.lid, s.frei, s.kand.map(c => c.id), s.spiele.map(m => [m.r, m.hId, m.aId, m.hGoals, m.aGoals, m.winnerId]), s.auf]));
const termin = action => {
    if (!action) return Engine.playNextMatchday();
    if (!Engine.startActionMatchday({ on: true, depth: 1, pokal: false, leagues: {} })) return false;
    const tag = Engine._sonderTag, rele = Engine._releTag;
    if (K_A) Engine._sonderTag = Engine._releTag = () => {};
    while (Engine.actionState) Engine.playActionStep();
    if (K_A) { Engine._sonderTag = tag; Engine._releTag = rele; }
    return true;
};
for (let s = 0; s < N; s++) {
    const alt = s === N - 1, action = s % 3 === 2 && !alt, y = Engine.getFormattedSeason();
    if (!Engine.schedule || !Engine.schedule[1]) Engine.generateSchedule();
    const T = (Engine.kalender || {}).sonder || [], sl = (Engine.kalender || {}).slots || [], ges = Engine.totalMatchdays;
    if (alt) delete Engine.kalender.sonder;
    else {
        if (T[0] !== ges - 1 || T[1] !== ges) f(`${y}: Termine ${T} statt ${ges - 1},${ges}`);
        T.forEach((t, i) => { const d = new Date(sl[t - 1] + 'T12:00:00'), wo = new Date(d); wo.setDate(d.getDate() + 3); if (!(d.getDay() === 6 || (i && d.getDay() === 3 && wo.getMonth() === 6)) || sl[t - 1].slice(5) >= '07-01') f(`${y}: Termin ${sl[t - 1]} kein Samstag (Finale: Mittwoch, wenn der Samstag im Juli läge) vor dem 1. Juli`); });
    }
    while (Engine.currentMatchday < ges - 2) termin(action);
    const A = Engine.amateurpokal;
    // (0) Ansetzungen stehen einen Termin vor dem Halbfinale fest, gespielt ist nichts
    const feld = () => JSON.stringify((A.sonder || []).map(x => [x.lid, x.frei, x.kand.map(c => c.id), x.spiele.filter(m => m.r === 'Halbfinale' || !x.spiele.some(q => q.r === 'Halbfinale')).map(m => [m.r, m.hId, m.aId])]));
    const offen = wo => { if (!A.sonderPlan) f(`${y}: ${wo} nichts ausgelost`);
        (A.sonder || []).forEach(x => { if (x.spiele.some(m => m.winnerId || m.hGoals != null)) f(`${y} ${x.lid}: ${wo} schon gespielt`);
            if (x.spiele.some(m => m.r === 'Finale') && x.spiele.some(m => m.r === 'Halbfinale')) f(`${y} ${x.lid}: ${wo} Finale schon gepaart`);
            if (x.auf.some(id => x.spiele.some(m => m.hId === id || m.aId === id))) f(`${y} ${x.lid}: ${wo} Aufsteiger vor dem Spiel`); }); };
    let ansetzung = null;
    if (!alt) { offen('vor dem Halbfinale'); ansetzung = feld(); }
    termin(action);
    if (!alt) {
        if (feld() !== ansetzung) f(`${y}: gespielt wurde nicht, was angesetzt war`);
        if (!A.sonderPlan) f(`${y}: nach dem ersten Termin nichts ausgelost`);
        const halb = () => (A.sonder || []).forEach(x => {
            if (x.spiele.some(m => m.r === 'Halbfinale' && !m.winnerId)) f(`${y} ${x.lid}: Halbfinale offen`);
            if (x.spiele.some(m => m.r === 'Finale' && m.winnerId)) f(`${y} ${x.lid}: Finale schon gespielt`);
        });
        halb();
        termin(action);
        const fertig = () => (A.sonder || []).forEach(x => {
            if (x.spiele.some(m => !m.winnerId)) f(`${y} ${x.lid}: Spiel offen`);
            if (x.auf.length !== Math.min(x.frei, x.kand.length) || new Set(x.auf).size !== x.auf.length) f(`${y} ${x.lid}: ${x.auf.length} Aufsteiger, ${x.frei} frei`);
        });
        fertig();
        const alle = (A.sonder || []).flatMap(x => x.kand.map(c => c.id));
        if (new Set(alle).size !== alle.length) f(`${y}: ein Verein steht in zwei Feldern`);
        if (action) { n.action++; const R = Engine.relegation; if (!R || R.y !== y || Object.values(R.d).filter(d => d.winnerId || d.auf).length !== (R.d.no1 ? 24 : 23)) f(`${y}: Action-Modus ohne Relegationsduelle`); }
        // (4)
        Engine.rollbackAmateurToMatchday(T[1] - 1); halb();
        if ((A.sonder || []).some(x => x.frei === 1 && x.spiele.length && x.auf.length)) f(`${y}: Rückgängig lässt Aufsteiger stehen`);
        Engine._sonderTag(T[1]); fertig();
        Engine.rollbackAmateurToMatchday(T[0] - 1); offen('Rückgängig vor das Halbfinale'); if (feld() !== ansetzung) f(`${y}: Rückgängig ändert die Ansetzung`);
        Engine._sonderTag(T[0]); halb(); Engine._sonderTag(T[1]); fertig();
    } else termin(false);
    const vorher = kern(A.sonder);
    Engine.processSeasonTransition();
    const snap = Engine.history[Engine.history.length - 1].amateurpokal, SR = snap.sonder || [];
    if (snap.sonderPlan) f(`${y}: Auslosungsplan im Archiv`);
    if (alt) n.alt = SR.length;
    else { if (kern(SR) !== vorher) f(`${y}: Saisonwechsel weicht ab (${SR.length} Sonder-Relegationen)`); else n.plan++; }
    if (!SR.length) n.leer++;
    SR.forEach(x => { n.sr++; n.auf += x.auf.length; x.spiele.forEach(m => m.r === 'Finale' ? n.fin++ : n.hf++);
        x.auf.forEach(id => { if (!Engine.teams[id].leagueId) return f(`${y} ${x.lid}: Aufsteiger ${Engine.teams[id].name} ohne Liga`);
            const t = Engine.teams[id], p = t.isReserve && Engine.teams[t.parentId]; if (p && p.leagueId && !t.nachbarStaffel && Engine.leagues[t.leagueId].level <= Engine.leagues[p.leagueId].level) f(`${y} ${x.lid}: Reserve ${t.name} neben/über der Ersten`); }); });
}
console.log = _log;
console.log(`${N} Saisons: ${n.sr} Sonder-Relegationen (${n.hf} Halbfinals, ${n.fin} Finals, ${n.auf} Aufsteiger), ${n.plan}× unverändert übernommen, ${n.action}× Action-Modus, ${n.leer}× keine nötig, Altstand ${n.alt}`);
if (n.sr < 3) fehler.push('weniger als 3 Sonder-Relegationen – keine Aussage');
console.log(fehler.length ? `BEFUND (${fehler.length}):\n  ` + fehler.filter(Boolean).join('\n  ') : 'Bestanden');
process.exit(fehler.length ? 1 : 0);
