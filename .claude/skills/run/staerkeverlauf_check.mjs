// Stärkeverlauf im Steckbrief (Nutzer 27.12.2026): gespeicherte Stärke je Saison, über Speichern + Neuladen hinweg, Zeichnung, Handy.
//   node .claude/skills/run/staerkeverlauf_check.mjs [port] [--selbsttest] [--bilder=ordner]
//   Selbsttest: Archiv ohne Stärke (Stand vor v0.8.251, das Laden schätzt dann aus der Ebene) – muss durchfallen
import { chromium } from 'playwright';
const A = process.argv.slice(2), SELBST = A.includes('--selbsttest'), PORT = A.find(a => /^\d+$/.test(a)) || 3334, BILD = (A.find(a => a.startsWith('--bilder=')) || '').slice(9);
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
const ctx = await b.newContext({ viewport: { width: 1300, height: 900 } }), p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
const URL = `http://localhost:${PORT}/template.html`;
const bereit = () => p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
const zeig = async id => { await p.evaluate(id => { App._sbVLData = null; App.showSteckbrief(id); }, id); await p.waitForFunction(id => App._sbVLData && App._sbVLData.team === id && document.getElementById('sb-staerke').innerHTML, id, { timeout: 20000 }); };
await p.goto(URL); await bereit();
// Neuer Spielstand: nur der laufende Wert, Hinweis statt Linie
const erster = await p.evaluate(() => Object.values(Engine.teams).find(t => t.leagueId === '1').id);
await zeig(erster);
const neu = await p.evaluate(id => ({ t: document.getElementById('sb-staerke').innerText, s: Engine.teams[id].strength, svg: !!document.getElementById('sbst-svg') }), erster);
ok(!neu.svg && neu.t.includes('Jetzt ' + neu.s) && /aufgezeichnet/.test(neu.t), 'neuer Spielstand: Wert und Hinweis, keine Linie');
// 14 Saisons; die Stärke wird unabhängig davon VOR dem Saisonwechsel mitgeschrieben
const soll = await p.evaluate(() => { const o = []; Engine.fastMode = true;
    for (let i = 0; i < 14; i++) { Engine.simulateFullSeason(); const m = {}, l = {}, ss = Engine._saisonStaerke(); Object.values(Engine.teams).forEach(t => { if (t.leagueId) { m[t.id] = [ss[t.id] ?? t.strength, t.leagueId]; (l[t.leagueId] = l[t.leagueId] || []).push(ss[t.id] ?? t.strength); } });
        for (const id in m) { const x = l[m[id][1]]; m[id][1] = x.reduce((a, c) => a + c, 0) / x.length; } o.push(m); Engine.processSeasonTransition(); }
    Engine.fastMode = false; Engine._archiveDirty = true; Engine.saveGame(); return o; });
await p.evaluate(async () => { Engine.saveAbschluss(); await Engine._archivSchreibt; }); await p.waitForTimeout(2500);
const ids = Object.keys(soll[0]).filter((x, i) => i % 25 === 0);
const pruefe = async (name, vorher) => { let n = 0, f = []; for (const id of ids) { await zeig(id); if (vorher) { await p.evaluate(vorher); }
    const ist = await p.evaluate(() => { const D = App._sbVLData; return Object.fromEntries(Object.entries(D.mine).filter(([y]) => +y >= D.simStart).map(([y, m]) => [y - D.simStart, [m.st, m.sl]])); });
    soll.forEach((m, i) => { if (!m[id]) return; n++; const z = ist[i]; if (!z || z[0] !== m[id][0] || Math.abs(z[1] - m[id][1]) > .01) f.push(`${id} ${2025 + i}: ${z} statt ${m[id]}`); }); }
    ok(n > 300 && !f.length, `${name}: ${n} Werte von ${ids.length} Vereinen, falsch ${f.length} ${f.slice(0, 3).join(' | ')}`); };
await pruefe('nach dem Simulieren');
if (SELBST) await p.evaluate(() => { const d = JSON.parse(Engine._decodeSave(localStorage.getItem('ba_arch_v66'))); d.h.forEach(h => Object.values(h.teams).forEach(t => t.splice(7))); localStorage.setItem('ba_arch_v66', Engine._encodeSave(JSON.stringify(d))); Engine.writeBlocked = true; });
await p.reload(); await bereit(); await p.waitForTimeout(1500);
await pruefe('nach dem Neuladen');
// nur aus dem Archiv im Spielstand (Import auf einem anderen Gerät hat keine Datenbank), dann nur aus der Datenbank (älter als 50 Saisons)
await p.evaluate(() => { IDBStore.__v = IDBStore.getTeamVerlauf; IDBStore.getTeamVerlauf = () => Promise.resolve({ mine: {}, sizes: {} }); }); await pruefe('nur aus dem Spielstand');
await p.evaluate(() => { IDBStore.getTeamVerlauf = IDBStore.__v; Engine.__h = Engine.history; Engine.history = []; }); await pruefe('nur aus der Datenbank');
await p.evaluate(() => { Engine.history = Engine.__h; });
// Alter Spielstand: beim Laden geschätzte Werte dürfen nicht erscheinen und nicht gespeichert werden
const alt = await p.evaluate(() => { const d = JSON.parse(Engine._archivJson()); d.h.forEach(h => Object.values(h.teams).forEach(t => t.splice(7))); localStorage.setItem('ba_arch_v66', Engine._encodeSave(JSON.stringify(d))); Engine.loadGame();
    return { gesch: Engine.history.every(h => Object.values(h.teams).every(t => t.strSch || !t.strength)), sp: JSON.parse(Engine._archivJson()).h.every(h => Object.values(h.teams).every(t => t.length === 7)), n: Engine.history.length }; });
ok(alt.n === 14 && alt.gesch && alt.sp, 'alter Spielstand: Schätzwerte markiert und nicht gespeichert ' + JSON.stringify(alt));
await p.evaluate(() => { IDBStore.getTeamVerlauf = () => Promise.resolve({ mine: {}, sizes: {} }); }); await zeig(ids[0]);
ok(await p.evaluate(() => !document.getElementById('sbst-svg')), 'alter Spielstand: keine erfundene Linie');
await p.evaluate(() => { IDBStore.getTeamVerlauf = IDBStore.__v; });
// Zeichnung: Verein mit Auf-/Abstieg, Zeiger nennt den richtigen Wert, nichts breiter als der Steckbrief
const wechsler = await p.evaluate(() => Object.keys(Engine.archive.ewige['2']).filter(id => { const h = Engine.history.map(x => (x.teams[id] || {}).leagueId); return h.every(Boolean) && new Set(h).size === 3; })[0]) || ids[0];
for (const [art, w, hell] of [['desktop', 1300, 0], ['handy', 412, 0], ['handy-hell', 412, 1]]) { await p.setViewportSize({ width: w, height: 900 });
    await p.evaluate(h => { if (document.body.classList.contains('light') !== !!h && App.toggleTheme) App.toggleTheme(); }, hell); await zeig(wechsler);
    const r = await p.evaluate(() => { const M = App._sbSTModel, s = document.getElementById('sbst-svg'), x = document.getElementById('sb-staerke'); if (!M || !s) return null; const q = s.getBoundingClientRect(), f = [];
        M.st.forEach((z, i) => { App._sbStaerkePick({ clientX: q.left + (i + .5) * M.colW }); const t = document.getElementById('sbst-info').textContent; if (z.v && !t.includes('Stärke ' + z.v + ' ') || !t.startsWith(String(z.y))) f.push(t); });
        return { f, n: M.st.length, pkt: (document.getElementById('sbst-linie').getAttribute('d').match(/[ML]/g) || []).length, breit: x.scrollWidth > x.clientWidth + 1 }; });
    ok(r && r.n === 15 && r.pkt === 15 && !r.f.length && !r.breit, `${art}: Linie über ${r && r.pkt} Saisons, Zeiger richtig, nicht zu breit ${r ? r.f.slice(0, 2) : 'fehlt'}`);
    if (BILD) await p.locator('#sb-staerke').screenshot({ path: `${BILD}/staerke-${art}.png` }); }
ok(!fehler.length, 'keine JS-Fehler ' + fehler.slice(0, 2)); await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
