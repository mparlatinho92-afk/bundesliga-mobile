// Eichlauf Krise + Relegation: alle Kennzahlen aus denselben Saisons, viele Varianten parallel (Nutzer 31.12.2026, docs/LIGABETRIEB.md)
//   node tools/krise_eichung.cjs <Saisons> <Laeufe je Variante> <parallel> '{"name":{"KRISE_AB":{"2":1}}}'
// Objekte werden mit dem Engine-Wert gemischt. Ausgabe je Variante: Anteil der Absteiger, die gleich weiter fallen (Ziel-Ebene),
// Relegationsquote, Aufsteiger in die Bundesliga sofort ab, Vereine von Ebene 4-6, die je Lauf Bundesliga/2. Liga erreichen.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..') + '/';
if (process.argv[2] === '--kind') {
    global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }; global.document = { getElementById: () => null };
    global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global; console.log = console.warn = () => {};
    ['game_data.js', 'app/history_data.js', 'app/history_ext.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync((f === 'game_engine.js' && process.env.ENGINE) || R + f, 'utf8').replace(/^const /gm, 'var ')));
    const N = +process.argv[3], V = JSON.parse(process.argv[4]);
    Engine.init();
    for (const k in V) { if (!(k in Engine)) throw new Error('unbekannt: ' + k);
        Engine[k] = V[k] && typeof V[k] === 'object' && !Array.isArray(V[k]) ? Object.assign({}, Engine[k], V[k]) : V[k]; }
    // Meister je 62 Saisons (echt: Rekordmeister 33 Titel, 13 verschiedene)
    const meister = M => { const o = []; for (let i = 0; i + 62 <= M.length; i += 62) { const c = {}; M.slice(i, i + 62).forEach(x => { c[x] = (c[x] || 0) + 1; }); o.push([Math.max(...Object.values(c)), Object.keys(c).length]); } return o; };
    const S = [], rel = {}, M = [];
    // Duell am Tag des Rueckspiels je Zuschlag 20-mal nachspielen: gleiche Form, gleiche Paarung, viel kleinere Streuung (Saisonende waere falsch)
    const alt = Engine._releSpiel;
    Engine._releSpiel = function (d, leg) {
        if (leg === 'rueck' && d.k === 'zl') { const K = this.RELE_KLASSE.zl, p0 = K.plus;
            for (const p of [0, 6, 7, 8, 9, 10, 12]) { K.plus = p; const a = rel['zl+' + p] = rel['zl+' + p] || [0, 0];
                for (let i = 0; i < 20; i++) { const e = Object.assign({}, d, { hin: null, rueck: null, winnerId: null }); e.hin = this._releRechnen(e, 'hin').s; a[1]++; if (this._releRechnen(e, 'rueck').winnerId === d.hoch) a[0]++; } }
            K.plus = p0; }
        return alt.apply(this, arguments); };
    for (let s = 0; s < N; s++) {
        Engine.simulateFullSeason(); Engine.sortTables();
        const m = {}; Object.values(Engine.teams).forEach(t => { const L = Engine.leagues[t.leagueId]; m[t.id] = [L ? L.level : 9, L ? t.leagueId : null, t.isReserve ? 1 : 0]; });
        Object.entries((Engine.relegation || {}).d || {}).forEach(([k, d]) => { if (d.winnerId) { const a = rel[k] = rel[k] || [0, 0]; a[1]++; if (d.winnerId === d.hoch) a[0]++; } });
        M.push((Object.values(Engine.teams).find(t => t.leagueId === '1' && t.rank === 1) || {}).id);
        S.push(m); Engine.processSeasonTransition();
    }
    // Ligen mit eigener Liga darunter (sonst fehlen dort die Abstiegsplaetze, docs/LIGABETRIEB.md)
    const c = {}; S.forEach((m, i) => { if (i) for (const id in m) { const p = S[i - 1][id]; if (p && p[1] && m[id][1] && m[id][0] === p[0] + 1) c[p[1]] = (c[p[1]] || 0) + 1; } });
    const ab = {}, neu = [0, 0], AB = Math.min(8, N >> 2);
    for (let i = AB; i + 1 < N; i++) for (const id in S[i]) { const p = S[i - 1][id], x = S[i][id], q = S[i + 1][id];
        if (!p || !q || x[2] || !x[1]) continue;
        if (x[0] === p[0] + 1 && (x[0] < 6 || (c[x[1]] || 0) > N / 8)) { const a = ab[x[0]] = ab[x[0]] || [0, 0]; a[1]++; if (q[0] > x[0]) a[0]++; }
        if (x[0] === 1 && p[0] === 2) { neu[1]++; if (q[0] > 1) neu[0]++; } }
    const auf = [0, 0]; for (const id in S[0]) if (S[0][id][0] >= 4 && S[0][id][0] <= 6) { const b = Math.min(...S.map(m => m[id] ? m[id][0] : 9)); if (b === 1) auf[0]++; if (b <= 2) auf[1]++; }
    process.stdout.write(JSON.stringify({ ab, rel, neu, auf, m: meister(M) })); process.exit(0);
}
const [, , N, L, P, J] = process.argv, V = JSON.parse(J), { execFile } = require('child_process'), T0 = Date.now(), O = {};
const jobs = []; for (let l = 0; l < +L; l++) for (const n in V) jobs.push(n);
let i = 0, offen = 0;
const add = (a, b) => { for (const k in b) { a[k] = a[k] || [0, 0]; a[k][0] += b[k][0]; a[k][1] += b[k][1]; } };
const pz = a => a && a[1] ? (100 * a[0] / a[1]).toFixed(1) + '±' + (100 * Math.sqrt(a[0] / a[1] * (1 - a[0] / a[1]) / a[1])).toFixed(1) : '–';
const los = () => { while (offen < +P && i < jobs.length) { const n = jobs[i++]; offen++;
    execFile(process.execPath, [__filename, '--kind', N, JSON.stringify(V[n])], { maxBuffer: 1e7 }, (e, out) => { offen--;
        if (e) { console.log(n, 'FEHLER', String(e).slice(0, 400)); process.exitCode = 1; }
        else { const r = JSON.parse(out), o = O[n] = O[n] || { ab: {}, rel: {}, neu: [0, 0], bl: [], zl: [], m: [] }; add(o.ab, r.ab); add(o.rel, r.rel); add(o, { neu: r.neu }); o.bl.push(r.auf[0]); o.zl.push(r.auf[1]); o.m.push(...r.m); }
        if (i < jobs.length) los(); else if (!offen) ende(); }); } };
const ende = () => { for (const n in V) { const o = O[n]; if (!o) continue;
    console.log(`${n}\n  gleich weiter ab: ` + Object.keys(o.ab).map(l => `E${l} ${pz(o.ab[l])}`).join(' · ')
        + `\n  Relegation Hoeherer bleibt: ` + Object.keys(o.rel).filter(k => /^(bl|zl.*)$/.test(k)).map(k => `${k} ${pz(o.rel[k])} (${o.rel[k][1]})`).join(' · ')
        + ` · BL-Aufsteiger sofort ab ${pz(o.neu)}\n  Ebene 4-6 je Lauf in Bundesliga ${o.bl.join(',')} · in 2. Liga ${o.zl.join(',')}` + (o.m.length ? `\n  Meister je 62 Saisons, Titel/verschiedene: ${o.m.map(x => x.join('/')).join(' ')} · Schnitt ${[0, 1].map(j => (o.m.reduce((a, x) => a + x[j], 0) / o.m.length).toFixed(1)).join('/')}` : '')); }
    console.log(`${((Date.now() - T0) / 1000).toFixed(0)} s`); };
los();
