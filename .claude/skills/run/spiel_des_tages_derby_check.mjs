// Spiel des Tages (Fix-Liste, 31.12.2026): „Wiedersehen“ und „erstes Ligaduell“ nur bei Derbys; Derby = höchstens ein Viertel
// des mittleren Vereinsabstands der Liga (mind. 3 km); „seit … Jahren“ nur, wenn die Jahre dazwischen belegt sind.
// Alle Paarungen aller Ligen durch die echte Auswahl (_matchInterest / _sdtPick), dazu eine Liga in der echten Anzeige.
//   node .claude/skills/run/spiel_des_tages_derby_check.mjs [port] [spielstand.json]
//   … --selbsttest   app/reports.js von vor der Änderung (9c91e3a) – muss durchfallen
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
const arg = process.argv.slice(2), SELBST = arg.includes('--selbsttest'), PORT = arg.find(a => /^\d+$/.test(a)) || 3334, STAND = arg.find(a => /\.json$/.test(a));
const befund = [], fehler = [], b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true })).newPage();
p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
if (SELBST) await p.route('**/app/reports.js*', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: execSync('git show 9c91e3a:app/reports.js', { encoding: 'utf8' }) }));
await p.goto(`http://localhost:${PORT}/template.html`, { timeout: 60000 });
await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
if (STAND) {
    const vor = await p.evaluate(() => { const i = document.createElement('input'); i.type = 'file'; i.id = 'xx'; i.style.display = 'none'; i.onchange = e => App.importGameState(e); document.body.appendChild(i); return Engine.saveId + Engine.getFormattedSeason(); });
    await p.setInputFiles('#xx', STAND);
    await p.waitForFunction(v => Engine.saveId + Engine.getFormattedSeason() !== v, vor, { timeout: 60000 }); await p.waitForTimeout(3000);
}
await p.waitForFunction(() => { const x = App._histIndex(); return x && x.stamp.includes('|' + (Engine.currentSeasonOffset || 0) + '|'); }, null, { timeout: 60000, polling: 300 });
const r = await p.evaluate(() => {
    const o = { paare: 0, derby: 0, wieder: 0, gewaehlt: 0, falsch: [], unbelegt: [], bsp: [], lid: null };
    const X = App._histIdx, cur = (Engine.startYear || 2025) + (Engine.currentSeasonOffset || 0), jahre = new Set(X.ty), start = Engine.startYear || 2025;
    for (const lid in Engine.leagues) {
        const T = Object.values(Engine.teams).filter(t => t.leagueId === lid); if (T.length < 6) continue;
        const ctx = App._sdtCtx(T, lid, false), max = Math.max(ctx.geoMed / 4, 3);
        for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
            const m = App._matchInterest(T[i], T[j], ctx), d = Engine._distKm(T[i], T[j]), w = m.reasonKey === 'wiedersehen' || m.reasonKey === 'erstduell';
            o.paare++; if (m.reasonKey === 'derby') o.derby++; if (w) o.wieder++;
            const txt = `${m.reason}: ${T[i].name} – ${T[j].name}, ${Math.round(d)} km (Grenze ${Math.round(max)})`;
            if ((w || m.reasonKey === 'derby') && !(d <= max + 0.001)) o.falsch.push(txt);
            if (m.reasonKey === 'wiedersehen') {
                const von = cur - m.slots.jahre; let luecke = false; for (let y = von; y < cur; y++) if (!jahre.has(y)) luecke = true;
                const deckt = t => { const s = new Set((X.team[t.id] || []).map(k => X.ty[k >> 4])); let n = 0, g = 0; for (let y = von + 1; y < start; y++) { n++; if (s.has(y)) g++; } return !n || g / n >= 0.8; };
                if (luecke || !deckt(T[i]) || !deckt(T[j])) o.unbelegt.push(txt); else if (o.bsp.length < 6) o.bsp.push(txt);
            }
        }
        const up = App._upcomingFixtures(lid), byId = {}; T.forEach(t => byId[t.id] = t);
        if (up) { const f = App._spielDesTagesPrev(up.groups.reduce((a, g) => a.concat(g.matches), []), byId, lid); if (f.reasonKey === 'derby') { o.gewaehlt++; o.lid = o.lid || lid; } }
    }
    return o;
});
if (r.falsch.length) befund.push(`${r.falsch.length} Paarungen ohne Derby-Nähe, z. B. ${r.falsch.slice(0, 4).join(' | ')}`);
if (r.unbelegt.length) befund.push(`${r.unbelegt.length} unbelegte Wiedersehen, z. B. ${r.unbelegt.slice(0, 4).join(' | ')}`);
if (r.derby < 100) befund.push(`nur ${r.derby} Derbys – Aussage zu dünn`);
if (!r.lid) befund.push('keine Liga mit Derby als Spiel des Tages');
else {
    await p.evaluate(l => App.loadLeague(l), r.lid); await p.waitForTimeout(600);
    const a = await p.evaluate(() => ({ t: (document.querySelector('.res-item-feat .res-line-feat') || {}).textContent || '', b: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    if (!a.t || /\{/.test(a.t)) befund.push('Anzeige: kein Anriss oder offener Slot „' + a.t + '“'); if (a.b > 1) befund.push('Anzeige breiter als der Bildschirm');
    r.anzeige = a.t.trim();
}
// Über 100 Jahre: möglich, wenn alle Saisons dazwischen vorliegen – mit Lücke nicht (künstlicher Index, echte Funktion)
const alt = await p.evaluate(() => {
    if (!App._histGemeinsam) return null;
    const bau = luecke => { const X = { ty: [], tl: [], team: { a: [], b: [] }, luecke }; for (let y = 2000; y < 2134; y++) [0, 1].forEach(l => { X.ty.push(y); X.tl.push(String(l)); const k = (X.ty.length - 1) * 16; if (l === 0) X.team.a.push(k); if (l === (y <= 2020 ? 0 : 1)) X.team.b.push(k); }); return X; };
    const g = l => App._histGemeinsam('a', 'b', 2134, bau(l)); return { voll: g(0), loch: g(2083) };
});
if (!alt || alt.voll.last !== 2020 || !alt.voll.belegt || alt.loch.belegt) befund.push('Wiedersehen nach 114 Jahren: ' + JSON.stringify(alt));
fehler.forEach(e => befund.push('JS-Fehler ' + e));
await b.close();
const { falsch, unbelegt, ...kurz } = r; console.log(JSON.stringify(kurz));
if (befund.length) { console.log('BEFUND\n  ' + befund.join('\n  ')); process.exit(1); }
console.log('Alles gruen');
