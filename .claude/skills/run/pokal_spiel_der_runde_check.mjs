// Spiel der Runde in DFB-Pokal und Amateurpokal (Fix-Liste, 31.12.2026: dieselbe Mechanik wie das Spiel des Tages der Liga).
// Eine Saison wird durchgespielt; jede Runde VOR und NACH dem Spiel in der echten Anzeige, danach dieselbe Saison im Archiv:
// genau eine Zeile je Zustand, keine offenen Slots, kein Liga-Vokabular, Derby nur bei Derby-Nähe, „zuletzt {seit}“ nachweisbar,
// dieselbe Partie vor und nach dem Spiel, sofern keine Überraschung dazwischenkam (nur gezählt).
//   node .claude/skills/run/pokal_spiel_der_runde_check.mjs [port] [spielstand.json]
//   … --selbsttest   Derby-Grenze ×6 und Belegprüfung aus – muss durchfallen
import { chromium } from 'playwright';
const arg = process.argv.slice(2), SELBST = arg.includes('--selbsttest'), PORT = arg.find(a => /^\d+$/.test(a)) || 3334, STAND = arg.find(a => /\.json$/.test(a));
const befund = [], b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage();
p.on('pageerror', e => befund.push('JS-Fehler ' + e.message)); p.on('dialog', d => d.accept());
await p.goto(`http://localhost:${PORT}/template.html`, { timeout: 60000 });
await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
if (STAND) {
    const vor = await p.evaluate(() => { const i = document.createElement('input'); i.type = 'file'; i.id = 'xx'; i.style.display = 'none'; i.onchange = e => App.importGameState(e); document.body.appendChild(i); return Engine.saveId + Engine.getFormattedSeason(); });
    await p.setInputFiles('#xx', STAND);
    await p.waitForFunction(v => Engine.saveId + Engine.getFormattedSeason() !== v, vor, { timeout: 60000 }); await p.waitForTimeout(3000);
}
await p.waitForFunction(() => { const x = App._histIndex(); return x && x.stamp.includes('|' + (Engine.currentSeasonOffset || 0) + '|'); }, null, { timeout: 60000, polling: 300 });
const r = await p.evaluate(SELBST => {
    const o = { zeilen: 0, vor: {}, erg: {}, gleich: 0, anders: 0, bsp: [], befund: [], archiv: 0 }, gewaehlt = {}, D = App._derbyNaehe, G = App._histGemeinsam;
    if (SELBST) { App._derbyNaehe = (h, a, m) => D.call(App, h, a, m * 6); App._histGemeinsam = function () { const x = G.apply(App, arguments); x.belegt = x.n > 0; return x; }; }
    const X = App._histIdx, start = Engine.startYear || 2025, jahre = new Set(X.ty);
    const pruefe = (art, ri, was) => {
        const C = App.viewHistoryOffset === null ? (art === 'p' ? Engine.pokal : Engine.amateurpokal) : Engine.history[App.viewHistoryOffset][art === 'p' ? 'pokal' : 'amateurpokal'];
        const rd = C.rounds[ri], tag = `${was} ${art} ${rd.name}`;
        if (art === 'p') { App.pokalTab = ri; App.pokalMatchesOpen = true; App.showPokal(); } else App.switchAmateurTab(ri);
        const z = [...document.querySelectorAll('.pm-line')].map(e => e.textContent.trim());
        const F = App._cupFeat(rd, new Set(), art), f = was === 'vor' ? F.vor : F.erg, soll = (F.vor ? 1 : 0) + (F.erg ? 1 : 0);
        if (z.length !== soll || !f) { o.befund.push(`${tag}: ${z.length} Zeilen statt ${soll}`); return; }
        o.zeilen += z.length; const m = rd.matches[f.i], k = f.anl.key || '-', id = m.hId + '|' + m.aId;
        const zeigt = was === 'vor' || f.k.sprung || f.k.key === 'ueberraschung' || f.anl.pts < 12 ? (was === 'vor' ? k : f.k.key) : k;
        const T = was === 'vor' ? o.vor : o.erg; T[zeigt] = (T[zeigt] || 0) + 1;
        z.forEach(t => { if (/\{|undefined|null|Spieltag|Tabelle|Punkte/.test(t)) o.befund.push(`${tag}: „${t}“`); });
        if (o.bsp.length < 26) o.bsp.push(`${tag}: ${z[0]}`);
        if (was === 'vor') gewaehlt[art + ri] = id; else if (was === 'erg') gewaehlt[art + ri] === id ? o.gleich++ : o.anders++;
        // Derby und Wiedersehen über ALLE Partien der Runde nachrechnen
        const ctx = App._cupCtx(art);
        rd.matches.forEach(q => {
            const h = App._cupVerein(q.hId, art), a = App._cupVerein(q.aId, art), i = App._cupInterest(h, a, ctx);
            const lv = t => (Engine.leagues[t.leagueId] || {}).level || 99, med = l => ctx.geo.med[Math.min(l, ctx.geo.tief)], max = Math.max(3, (med(lv(h)) + med(lv(a))) / 8), d = Engine._distKm(h, a);
            if (['derby', 'wiedersehen'].includes(i.key) && d > max + 0.001) o.befund.push(`${tag}: ${i.key} ${h.name} – ${a.name} ${Math.round(d)} km, Grenze ${Math.round(max)}`);
            if (i.key === 'wiedersehen') {
                const von = ctx.curY - i.slots.jahre; let ok = true; for (let y = von; y < ctx.curY; y++) if (!jahre.has(y)) ok = false;
                [h, a].forEach(t => { const s = new Set((X.team[t.id] || []).map(k => X.ty[k >> 4])); let n = 0, g = 0; for (let y = von + 1; y < Math.min(start, ctx.curY); y++) { n++; if (s.has(y)) g++; } if (n && g / n < 0.8) ok = false; });
                if (!ok) o.befund.push(`${tag}: unbelegt ${h.name} – ${a.name} ${i.slots.seit}`);
            }
        });
    };
    const offen = {};
    App.viewHistoryOffset = null; Engine.fastMode = true;
    for (let g = 0; g < 80 && Engine.currentMatchday < Engine.totalMatchdays; g++) {
        [['p', Engine.pokal], ['a', Engine.amateurpokal]].filter(x => x[1]).forEach(([art, C]) => C.rounds.forEach((rd, ri) => {
            const key = art + ri;
            if (!rd.played && rd.matches.length && !rd.matches.some(m => m.hGoals != null)) { if (!offen[key]) { offen[key] = 1; pruefe(art, ri, 'vor'); } }
            else if (rd.played && offen[key] === 1) { offen[key] = 2; pruefe(art, ri, 'erg'); }
        }));
        Engine.playNextMatchday();
    }
    [['p', Engine.pokal], ['a', Engine.amateurpokal]].filter(x => x[1]).forEach(([art, C]) => C.rounds.forEach((rd, ri) => { if (rd.played && offen[art + ri] === 1) { offen[art + ri] = 2; pruefe(art, ri, 'erg'); } }));
    return Object.assign(o, { runden: Object.values(offen).filter(x => x === 2).length, ama: !!Engine.amateurpokal });
}, SELBST);
// dieselbe Saison im Archiv
const arch = await p.evaluate(() => {
    const f = [], z = [], vor = Engine.history.length; Engine.processSeasonTransition(); Engine.fastMode = false;
    App.viewHistoryOffset = Engine.history.length - 1; const H = Engine.history[App.viewHistoryOffset];
    if (Engine.history.length < Math.min(vor + 1, 50)) f.push('Archiv: Saison fehlt');
    [['p', H.pokal], ['a', H.amateurpokal]].filter(x => x[1] && x[1].rounds).forEach(([art, C]) => C.rounds.forEach((rd, ri) => {
        if (!rd.matches || !rd.matches.length) return;
        if (art === 'p') { App.activeLeague = '__pokal__'; App.pokalTab = ri; App.showPokal(); } else App.switchAmateurTab(ri);
        const t = [...document.querySelectorAll('.pm-line')].map(e => e.textContent.trim());
        if (t.length !== 1 || /\{|undefined|null/.test(t[0])) f.push(`Archiv ${art} ${rd.name}: ${t.length} Zeilen ${t[0] || ''}`); else z.push(t[0]);
    }));
    return { f, n: z.length, b: document.documentElement.scrollWidth - document.documentElement.clientWidth };
}).catch(e => ({ f: ['Archiv: ' + e.message.slice(0, 200)], n: 0, b: 0 }));
befund.push(...r.befund, ...arch.f); if (arch.b > 1) befund.push('Seite breiter als der Bildschirm');
if (r.runden < (r.ama ? 13 : 6)) befund.push(`nur ${r.runden} Runden vor und nach dem Spiel gesehen`);
await b.close();
console.log(r.bsp.join('\n')); console.log(JSON.stringify({ ama: r.ama, runden: r.runden, zeilen: r.zeilen, vor: r.vor, erg: r.erg, gleich: r.gleich, anders: r.anders, archiv: arch.n }));
if (befund.length) { console.log(`BEFUND (${befund.length})\n  ` + befund.slice(0, 12).join('\n  ')); process.exit(1); }
console.log('Alles gruen');
