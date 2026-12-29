// Relegation im Steckbrief: Ligaverlauf und Saison-Historie (Nutzer 25.12.2026), template.html: jedes Duell der Chronik als Punkt, Ausgang passt zur Folgesaison.
//   node .claude/skills/run/verlauf_relegation_check.mjs [port] [--selbsttest]   Selbsttest: Sieger vertauscht – muss durchfallen
import { chromium } from 'playwright';
const SELBST = process.argv.includes('--selbsttest'), PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, BILD = 'docs/pokal-ansicht/';
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
const ctx = await b.newContext({ viewport: { width: 1300, height: 900 } }), p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
const bereit = () => p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
await p.goto(`http://localhost:${PORT}/template.html`); await bereit();
await p.evaluate(() => { localStorage.setItem('ba_sb_verlauf_hist', '1'); Engine.fastMode = true; for (let i = 0; i < 8; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); } Engine.fastMode = false; Engine.saveGame(); Engine.saveAbschluss(); });
await p.waitForTimeout(2500);
if (SELBST) await p.evaluate(() => { const o = App._sbReleAus; App._sbReleAus = function (i, z) { const R = o.call(this, i, z); Object.values(R).forEach(m => Object.values(m).forEach(e => { e.sieg = !e.sieg; })); return R; }; });
const zeig = async id => { await p.evaluate(id => { App._sbVLModel = null; App.showSteckbrief(id); }, id); await p.waitForFunction(id => App._sbVLModel && App._sbVLModel.team === id, id, { timeout: 20000 }); };
// gespielte Saisons: alle Teilnehmer der letzten 8 Jahre, Ausgang gegen die echten Ligen des Folgejahrs
const soll = await p.evaluate(() => { const o = {}, H = Engine.history; H.forEach((h, i) => { const n = (H[i + 1] || { teams: Engine.teams }).teams, R = Engine.archive.relegation.find(r => r.y === h.year); const lv = t => t && t.leagueId ? Engine.leagues[t.leagueId].level : 99;
    ((R && R.results) || []).forEach(e => { if (e.hId && e.aId) [e.hId, e.aId].forEach(id => { (o[id] = o[id] || {})[parseInt(h.year)] = [lv(h.teams[id]), lv(n[id]), ((Engine.archive.strafen || {})[h.year] || []).some(s => s.id === id && s.art !== 'abzug')]; }); }); }); return o; });
const ids = Object.keys(soll); let n = 0, fehlt = 0; const falsch = [];
for (const id of ids) { await zeig(id); const r = await p.evaluate(() => App._sbVLModel.st.map(s => [s.y, s.rele, !!(s.L || s.los)]));
    for (const y in soll[id]) { n++; const z = r.find(x => x[0] === +y), [a, d, str] = soll[id][y]; if (!z || !z[1]) { fehlt++; falsch.push(id + ' ' + y + ' ohne Punkt'); continue; }
        const t = z[1].split(': ').pop(), gut = /^gewonnen, trotzdem/.test(t) ? str : /aufgestiegen/.test(t) ? d < a : /abgestiegen/.test(t) ? d > a : /verpasst/.test(t) ? d >= a : d <= a; if (!gut) falsch.push(`${id} ${y} ${a}→${d} ${z[1]}`); } }
ok(n > 40 && falsch.length <= n * .02, `gespielt: ${n} Teilnahmen von ${ids.length} Vereinen, ohne Punkt ${fehlt}, unpassend ${falsch.length} ${falsch.slice(0, 6).join(' | ')}`);
// Saison-Historie: dieselben Duelle als R✓/R✗ mit passendem N↑/A↓, sonst keine; Zeile läuft nicht über
let hz = 0; const hf = [], breit = [];
for (const w of [1300, 412]) { await p.setViewportSize({ width: w, height: 900 }); for (const id of ids) { await zeig(id); await p.waitForTimeout(60);
    const r = await p.evaluate(() => { const S = App._sbHist, o = S.rows.map(x => [parseInt(x.year) || 0, x.badges.join(' '), x.rele]); document.getElementById('sb-hist-list').innerHTML = S.rows.map(x => App._sbHistRowHtml(x)).join(''); App._sbHistFit();
        return { o, br: [...document.querySelectorAll('#sb-hist-list>div')].filter(z => { const s = z.lastElementChild, k = s.getBoundingClientRect(); return s.scrollWidth > s.clientWidth + 1 || s.getBoundingClientRect().height > 20 || k.right > z.getBoundingClientRect().right + 1; }).map(z => z.textContent) }; });
    breit.push(...r.br.map(t => w + ' ' + t));
    r.o.filter(x => x[0] >= 2025).forEach(([y, t, e]) => { const s = soll[id][y], hat = /R[+-]/.exec(t); if (!s && hat && /Aufstiegsrunde/.test(e)) return; /* Gruppenrunde statt Duell */ if (!!s !== !!hat) { hf.push(`${id} ${y} ${t} erwartet ${!!s}`); return; } if (!s) return; hz++;
        const [a, d, str] = s, au = e.split(': ').pop(), win = hat[0] === 'R+'; if (win && d > a && !str || !win && d < a || (d < a) !== /N/.test(t) || (d > a) !== /A/.test(t)) hf.push(`${id} ${y} ${a}→${d} ${t} ${au}`); }); } }
ok(hz === 2 * n && !hf.length, `Saison-Historie: ${hz} von ${2 * n} Duellen (Desktop + Handy), falsch ${hf.length} ${hf.slice(0, 5).join(' | ')}`);
ok(!breit.length, `Saison-Historie: ${breit.length} Zeilen zu breit ${breit.slice(0, 5).join(' | ')}`);
await p.setViewportSize({ width: 1300, height: 900 });
// historisch: belegte Fälle
for (const [id, y, re] of [['fcbayernmuenchen_0', 1963, /Aufstiegsrunde.*verpasst/], ['borussianeunkirchen_249', 1963, /Aufstiegsrunde.*aufgestiegen/]]) { await zeig(id); const t = await p.evaluate(y => (App._sbVLModel.st.find(s => s.y === y) || {}).rele, y); ok(re.test(t || ''), `${id} ${y}: ${t}`); }
// alle historischen Teilnehmer: geschafft heißt höher (oder gehalten), gescheitert heißt nicht höher – Ausnahmen werden genannt
const hid = await p.evaluate(() => [...new Set(AUFSTIEG_SEED.runden.flatMap(r => (r.gr || []).flat().map(z => z.i).concat((r.du || []).flatMap(d => [d.h, d.a]))).concat(Object.values(RELEGATION_SEED.seasons).flatMap(v => [v.h, v.a])))].filter(id => id && GAME_DATA.teams[id]));
let hn = 0; const wid = [], html = [];
for (const id of hid) { await zeig(id); for (const [y, t, a, d] of await p.evaluate(() => App._sbVLModel.st.map((s, i, A) => [s.y, s.rele, s.L, (A[i + 1] || {}).L]).filter(x => x[1] && x[0] < 2025))) { hn++; if (/</.test(t)) html.push(t); if (!a || !d) continue;
    const e = t.split(': ').pop(); if (/^aufgestiegen/.test(e) ? d >= a : /^abgestiegen/.test(e) ? d <= a : /trotzdem/.test(e) ? true : /verpasst/.test(e) ? d < a : d > a) wid.push(`${id} ${y} ${a}→${d} ${t}`); } }
console.log('   ' + wid.join('\n   ')); ok(hn > 300 && !html.length && wid.length <= hn * .05, `historisch: ${hn} Teilnahmen, ${wid.length} auffällig, ${html.length} mit HTML-Rest`);
const nb = await p.evaluate(() => Object.values(GAME_DATA.teams).filter(t => /^(1\. FC Nürnberg|1\. FC Heidenheim|Hamburger SV|1\. FC Saarbrücken)/.test(t.name) && t.leagueId && parseInt(t.leagueId) <= 3).map(t => t.id));
for (const id of nb) { await zeig(id); console.log(id, (await p.evaluate(() => App._sbVLModel.st.filter(s => s.rele && s.y < 2025).map(s => s.y + ' ' + s.rele))).join('\n   ')); }
if (!SELBST) for (const [art, id, w] of [['desktop', nb[0], 1300], ['handy', nb[nb.length - 1], 412]]) { await p.setViewportSize({ width: w, height: 900 }); await zeig(id);
    await p.evaluate(() => { document.body.classList.contains('light') || (App.toggleTheme && App.toggleTheme()); const S = App._sbHist; document.getElementById('sb-hist-list').innerHTML = S.rows.filter(x => x.rele || x.badges.length).slice(0, 16).map(x => App._sbHistRowHtml(x)).join(''); App._sbHistFit(); });
    const br = await p.evaluate(() => { const e = document.getElementById('sbvl-rele-leg'), x = document.getElementById('sb-verlauf'); return !!e && e.scrollWidth <= x.clientWidth + 1; }); ok(br, art + ': Legende da und nicht zu breit');
    await p.evaluate(() => { const M = App._sbVLModel, i = M.st.findIndex(s => s.rele), r = document.getElementById('sbvl-svg').getBoundingClientRect(); App._sbVerlaufPick({ clientX: r.left + (i + .5) * M.colW }); });
    await p.locator('#sb-hist-list').screenshot({ path: `${BILD}historie-relegation-${art}.png` }); await p.locator('#sb-verlauf').screenshot({ path: `${BILD}verlauf-relegation-${art}.png` }); }
ok(!fehler.length, 'keine JS-Fehler ' + fehler.slice(0, 2)); await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
