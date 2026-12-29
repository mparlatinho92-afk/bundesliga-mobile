// Aufstieg in Oberliga und Ebene 6 (Nutzer 29.12.2026): Duelle aus Engine._GRP und die Dreierrunden rps/rhl. Prüft headless über N Saisons:
//   (1) Termine nach dem letzten Spieltag der beteiligten Ligen und nach den Runden, von denen die Zahl der Absteiger abhängt
//   (2) jede Gruppe vollständig: Teilnehmer aus den richtigen Ligen, Verteidiger direkt über den Abstiegsplätzen, Sieger schlüssig
//   (3) Saisonwechsel: Aufsteiger oben, Gescheiterte unten; Verteidiger bleibt nach Sieg und steigt nach Niederlage ab; Nachrücker nur bei freiem Platz
//   (4) NOFV-Abstiegsduell nur bei ungerader Zahl von Regionalliga-Absteigern; beide Staffeln danach zusammen 32
//   (7) keine Liga unter 7 Vereinen
//   (5) Rückgängig und Nachspielen; Zwischensiege zählen nicht als Aufstiegserfolg; (6) Altstand (kalV 6) ohne neue Duelle
//   node tools/oberliga_runden_check.cjs [saisons=12] [--kaputt (Saisonwechsel vertauscht Sieger und Verlierer)]
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
global.document = { getElementById: () => null }; global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync(ROOT + f, 'utf8').replace(/^const /gm, 'var ')));
const E = Engine, N = +process.argv[2] || 12, KAPUTT = process.argv.includes('--kaputt');
E.init();
const fehler = [], f = s => fehler.push(s), q = {}, z = { duell: 0, frei: {}, meist: '', doch: 0, byte: 0, sieben: 0, nofv: {} }, lv = id => (E.leagues[(E.teams[id] || {}).leagueId] || {}).level;
if (KAPUTT) { const o = E._grpAuf; let an = false; const p = E.processSeasonTransition; E.processSeasonTransition = function () { an = true; try { return p.call(this); } finally { an = false; } };
    E._grpAuf = function (g) { const x = o.call(this, g); if (!an || !x || !x.length) return x; return this.relegation.f[g].feld.filter(y => y && !x.some(v => v.id === y.id)).slice(0, x.length); }; }
for (let s = 0; s < N; s++) {
    E.fastMode = s % 2 === 1; E.simulateFullSeason(); E.fastMode = false;
    const y = E.getFormattedSeason(), K = E.kalender, R = E.relegation, ende = l => (K.liga[l] || []).slice(-1)[0] || 0, termin = k => K.rele.concat(K.runden).find(r => r.k === k);
    if (!R || R.y !== y || !R.f) { f(`${y}: nichts gespielt`); E.processSeasonTransition(); continue; }
    const last = K.slots[K.slots.length - 1].slice(5); if (last > z.meist) z.meist = last; if (last > '07-10') f(`${y}: Saison endet erst ${last}`);
    const zonen = E.calcZones(), ab43 = Object.values(E.teams).filter(t => t.leagueId === '4-3').length;
    for (const g in E._GRP) {
        const G = E._GRP[g], S = R.f[g]; if (!S) { f(`${y} ${g}: kein Feld`); continue; }
        // (1)
        for (const k in G.baum) { const r = termin(k); if (!r) { f(`${y} ${k}: kein Termin`); continue; }
            if (r.t[0] <= Math.max(...r.l.map(ende)) || r.t.some((t, i) => i && t <= r.t[i - 1]) || r.t.some(t => !(t < K.sonder[0]))) f(`${y} ${k}: Termine ${r.t}`);
            (G.nach || []).forEach(n => { const v = termin(n); if (v && v.t[v.t.length - 1] >= r.t[0]) f(`${y} ${k}: beginnt vor dem Ende von ${n}`); });
            G.baum[k].forEach(x => { if (typeof x === 'string' && termin(x).t.slice(-1)[0] >= r.t[0]) f(`${y} ${k}: beginnt vor ${x}`); }); }
        // (2)
        if (JSON.stringify(E._grpFeld(g)) !== JSON.stringify(S)) f(`${y} ${g}: Feld passt nicht (mehr) zur Tabelle ${JSON.stringify(S.feld)} / ${JSON.stringify(E._grpFeld(g).feld)}`);
        const da = S.feld.filter(Boolean); if (new Set(da.map(x => x.id)).size !== da.length) f(`${y} ${g}: Verein doppelt`);
        da.forEach(x => { if (E.teams[x.id].leagueId !== x.l) f(`${y} ${g}: ${x.id} nicht in ${x.l}`); });
        if (g !== 'no' && da.length < G.feld.length) f(`${y} ${g}: nur ${da.length} Teilnehmer`);
        if (g === 'no') { z.nofv[da.length] = (z.nofv[da.length] || 0) + 1; if (da.length) z.duell++; }
        for (const k in G.baum) { const d = R.d[k], p = E._grpPaarung(k); if (!p) { if (d) f(`${y} ${k}: Duell ohne Paarung`); continue; }
            if (!d || !d.rueck || !d.winnerId || (!d.e && !d.hin)) { f(`${y} ${k}: unvollständig`); continue; }
            const a = (d.hin ? d.hin.s1 : 0) + d.rueck.s1, b = (d.hin ? d.hin.s2 : 0) + d.rueck.s2, soll = a > b ? d.hoch : b > a ? d.tief : d.rueck.pen ? (d.rueck.pen[0] > d.rueck.pen[1] ? d.hoch : d.tief) : null;
            if (soll !== d.winnerId || p.hoch !== d.hoch || p.tief !== d.tief) f(`${y} ${k}: Sieger oder Paarung falsch`); }
        if (!E._grpAuf(g)) f(`${y} ${g}: kein Endsieger`);
        (E._grpAuf(g) || []).forEach(x => { const Q = q[g] = q[g] || {}; Q[x.h ? 'Verteidiger' : E.leagues[x.l].name] = (Q[x.h ? 'Verteidiger' : E.leagues[x.l].name] || 0) + 1; });
    }
    ['rps', 'rhl'].forEach(k => { const d = R.d[k]; if (!d || !d.auf || d.auf.length !== 1 || d.sp.length !== 3) f(`${y} ${k}: Runde unvollständig`); });
    // (5)
    const kopie = JSON.stringify({ d: R.d, f: R.f }), alle = [...new Set(K.rele.concat(K.runden).flatMap(r => r.t))].sort((a, b) => a - b), bw2 = termin('bw2').t;
    E.rollbackReleToMatchday(bw2[0] - 1); if (R.d.bw2 || !R.d.bw1 || !R.d.bw1.winnerId || !R.f.bw) f(`${y}: Rückgängig vor der 2. Runde falsch`);
    E.rollbackReleToMatchday(alle[0] - 1); if (Object.keys(R.d).length || Object.keys(R.f).length) f(`${y}: Rückgängig lässt ${Object.keys(R.d)} ${Object.keys(R.f)} stehen`);
    alle.forEach(t => E._releTag(t)); for (const g in E._GRP) if (!E._grpAuf(g)) f(`${y} ${g}: Nachspielen unvollständig`);
    Object.assign(R, JSON.parse(kopie));
    const D = JSON.parse(kopie), auf0 = JSON.parse(JSON.stringify((E.archive || {}).aufstieg || {})), sieger = {}; for (const g in E._GRP) sieger[g] = D.f[g].feld.filter(Boolean).filter(x => { const w = Object.keys(E._GRP[g].baum).filter(k => E._grpFinal(k)).map(k => E._grpSieger(g, k, D.f[g])); return w.some(v => v && v.id === x.id); }).map(x => x.id);
    const dieRunden = {}; ['rps', 'rhl'].forEach(k => { dieRunden[k] = D.d[k]; });
    E.processSeasonTransition();
    // (3)
    const A = E.archive, zw = new Set(((A.strafen || {})[y] || []).filter(x => ['zwang', 'zg', 'platz', 'weicht', 'erste'].includes(x.art)).map(x => x.id)), nm = i => E.teams[i].name, res = A.relegation.find(x => x.y === y).results;
    z.byte = Math.max(z.byte, JSON.stringify(res).length);
    for (const g in E._GRP) { const G = E._GRP[g], S = D.f[g];
        S.feld.filter(Boolean).forEach(x => { if (zw.has(x.id)) return; const w = sieger[g].includes(x.id), L = E.leagues[x.l].level, n = lv(x.id);
            if (x.h) { if (w && n > L) { z.doch++; f(`${y} ${g}: ${nm(x.id)} gewann und steigt doch ab`); } if (!w && n <= L) f(`${y} ${g}: Verlierer ${nm(x.id)} bleibt oben`); return; }
            if (G.frei) { const e = res.find(r => r.k === Object.keys(G.baum)[0]), hoch = n < L; z.frei[g] = z.frei[g] || [0, 0]; if (w) z.frei[g][0]++; if (hoch && !(w && G.auf)) z.frei[g][1]++;
                if (w && G.auf && !hoch) f(`${y} ${g}: Sieger ${nm(x.id)} nicht aufgestiegen`);
                if (e && hoch !== ((w && !e.zw) || e.auch === x.id)) f(`${y} ${g}: ${nm(x.id)} ${hoch ? 'stieg auf' : 'blieb unten'}, Archiv sagt anderes`); return; }
            if (w !== (n < L)) f(`${y} ${g}: ${nm(x.id)} ${w ? 'Sieger' : 'Verlierer'}, spielt Ebene ${n}`); });
        Object.entries(S.direkt).forEach(([l, i]) => { if (i && !zw.has(i) && lv(i) >= E.leagues[l].level) f(`${y} ${g}: Direktaufsteiger ${nm(i)} auf Ebene ${lv(i)}`); }); }
    ['rps', 'rhl'].forEach(k => dieRunden[k].feld.forEach(x => { if (!zw.has(x.id) && dieRunden[k].auf.includes(x.id) !== (lv(x.id) < E.leagues[x.l].level)) f(`${y} ${k}: ${nm(x.id)} auf Ebene ${lv(x.id)}`); }));
    // (4)
    const n = l => Object.values(E.teams).filter(t => t.leagueId === l).length;
    if (D.f.no.feld.some(Boolean) && Math.abs(n('5-8') + n('5-9') - 32) > 1) f(`${y}: NOFV-Oberligen nach dem Duell ${n('5-8')} + ${n('5-9')}`);
    // (7) Ligagröße: der Liga-Schutz lässt für einen Aufsteiger höchstens eine Siebenerliga zu
    Object.values(E.leagues).forEach(l => { const g = n(l.id); if (g < 7) f(`${y}: ${l.name} hat nur ${g} Vereine`); if (g === 7) z.sieben++; });
    // (5) Halbfinalsieger ohne Aufstieg: Teilnahme ja, Erfolg nein
    const he = D.d.he3 && [D.d.he3.hoch, D.d.he3.tief].find(i => i !== D.d.he3.winnerId); if (he && !KAPUTT) { const a = auf0[he] || { t: 0, s: 0 }, b = A.aufstieg[he]; if (!b || b.t !== a.t + 1 || b.s !== a.s) f(`${y}: ${nm(he)} verlor das Endspiel, zählt aber ${JSON.stringify(b)} nach ${JSON.stringify(a)}`); }
}
if (!KAPUTT) { E.kalV = 6; E.generateSchedule(); E.simulateFullSeason(); const y = E.getFormattedSeason();
    if (E.kalender.rele.length !== 5 || E.kalender.runden.length !== 2 || (E.relegation || {}).f) f(`${y} Altstand: neue Duelle im alten Kalender`);
    E.processSeasonTransition(); if (E.archive.relegation.find(x => x.y === y).results.some(r => r.k)) f(`${y} Altstand: neue Duelle im Archiv`); }
console.log = _log;
console.log(`${N} Saisons, spätestes Saisonende ${z.meist}, NOFV-Abstiegsduell in ${z.duell} Saisons, Archiv höchstens ${z.byte} Zeichen je Saison, Ligen mit 7 Vereinen ${z.sieben}`);
console.log('Sieger: ' + Object.entries(q).map(([g, x]) => `${g} ${Object.entries(x).map(([a, b]) => `${a} ${b}`).join(', ')}`).join(' | '));
console.log('Freie Plätze: ' + Object.entries(z.frei).map(([g, [a, b]]) => `${g} ${b} in ${a} Saisons`).join(', '));
console.log(fehler.length ? `BEFUND (${fehler.length}):\n  ` + fehler.slice(0, 25).join('\n  ') : 'Bestanden');
process.exit(fehler.length ? 1 : 0);
