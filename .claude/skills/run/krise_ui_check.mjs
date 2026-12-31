// Krise im Steckbrief (Nutzer 31.12.2026): Merker je Saison über Speichern + Neuladen, nur Spielstand, nur Datenbank; Zeile bei der Liga, NICHTS im Stärkeverlauf (Nutzer), Handy.
//   node .claude/skills/run/krise_ui_check.mjs [port] [--selbsttest] [--bilder=ordner]     Selbsttest: Merker wird nie gesetzt – muss durchfallen
import { chromium } from 'playwright';
const A = process.argv.slice(2), SELBST = A.includes('--selbsttest'), PORT = A.find(a => /^\d+$/.test(a)) || 3334, BILD = (A.find(a => a.startsWith('--bilder=')) || '').slice(9);
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
const ctx = await b.newContext({ viewport: { width: 1300, height: 900 } }), p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
const bereit = () => p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
const zeig = async id => { await p.evaluate(id => { App._sbVLData = null; App.showSteckbrief(id); }, id); await p.waitForFunction(id => App._sbVLData && App._sbVLData.team === id && document.getElementById('sb-staerke').innerHTML, id, { timeout: 20000 }); };
await p.goto(`http://localhost:${PORT}/template.html`); await bereit();
if (SELBST) await p.evaluate(() => { const o = Engine.calculateStrengths; Engine.calculateStrengths = function () { o.call(this); Object.values(this.teams).forEach(t => delete t.krise); }; });
// Soll: unabhängig vom gespeicherten Merker direkt nach jedem Saisonwechsel aus _krisen
const soll = await p.evaluate(() => { const o = [], m = () => { const s = new Set(); Engine._krisen(s); return [...s]; }; o.push(m()); Engine.fastMode = true;
    for (let i = 0; i < 9; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); o.push(m()); }
    Engine.fastMode = false; Engine._archiveDirty = true; Engine.saveGame(); return o; });
await p.evaluate(async () => { Engine.saveAbschluss(); await Engine._archivSchreibt; }); await p.waitForTimeout(2500);
const alle = [...new Set(soll.flat())], ids = alle.filter((x, i) => i % Math.ceil(alle.length / 30) === 0);
const ohne = await p.evaluate(a => Object.values(Engine.teams).filter(t => t.leagueId && !a.includes(t.id)).slice(0, 5).map(t => t.id), alle);
const pruefe = async name => { let n = 0; const f = []; for (const id of [...ids, ...ohne]) { await zeig(id);
    const ist = await p.evaluate(() => { const D = App._sbVLData; return Object.fromEntries(Object.entries(D.mine).filter(([y]) => +y >= D.simStart).map(([y, m]) => [y - D.simStart, m.kr ? 1 : 0])); });
    soll.forEach((s, i) => { const w = s.includes(id) ? 1 : 0; if (w) n++; if (w !== (ist[i] || 0)) f.push(`${id} Saison ${i}: ${ist[i]} statt ${w}`); }); }
    ok(n >= 30 && !f.length, `${name}: ${n} Krisensaisons von ${ids.length} Vereinen, falsch ${f.length} ${f.slice(0, 3).join(' | ')}`); };
await pruefe('nach dem Simulieren');
await p.reload(); await bereit(); await p.waitForTimeout(1500);
await pruefe('nach dem Neuladen');
await p.evaluate(() => { IDBStore.__v = IDBStore.getTeamVerlauf; IDBStore.getTeamVerlauf = () => Promise.resolve({ mine: {}, sizes: {} }); }); await pruefe('nur aus dem Spielstand');
await p.evaluate(() => { IDBStore.getTeamVerlauf = IDBStore.__v; Engine.__h = Engine.history; Engine.history = []; }); await pruefe('nur aus der Datenbank');
await p.evaluate(() => { Engine.history = Engine.__h; });
// Zeile: Verein, der jetzt mindestens in der 2. Krisensaison steckt
const N = soll.length, kand = soll[N - 1].filter(id => soll[N - 2].includes(id)), wer = kand[0] || soll[N - 1][0]; let lang = 1; while (soll[N - 1 - lang] && soll[N - 1 - lang].includes(wer)) lang++;
for (const [art, w, hell] of [['desktop', 1300, 0], ['handy', 412, 0], ['handy-hell', 412, 1]]) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(800);   // Seitenmenü faehrt beim Breitenwechsel ein
    await p.evaluate(h => { if (document.body.classList.contains('light') !== !!h && App.toggleTheme) App.toggleTheme(); }, hell); await zeig(wer);
    const r = await p.evaluate(() => { const M = App._sbSTModel, z = document.getElementById('sb-krise'), x = document.getElementById('sb-staerke'), q = document.getElementById('sbst-svg').getBoundingClientRect();
        App._sbStaerkePick({ clientX: q.left + (M.st.length - .5) * M.colW });
        return { z: z && z.textContent, zb: z && z.scrollWidth > z.clientWidth + 1, pick: document.getElementById('sbst-info').textContent, breit: x.scrollWidth > x.clientWidth + 1, dia: /Krise/.test(x.innerText) || !!x.querySelector('rect') }; });
    ok(kand.length && r.z && r.z.includes(`(${lang}. Saison)`) && !r.dia && !r.breit && !r.zb, `${art}: „${r.z}“, Diagramm ohne Krise: ${!r.dia}, Zeiger „${r.pick}“`);
    if (BILD) { await p.locator('#sb-staerke').screenshot({ path: `${BILD}/krise-${art}.png` }); await p.evaluate(() => { const z = document.getElementById('sb-krise'); if (z) z.scrollIntoView({ block: 'center' }); }); await p.screenshot({ path: `${BILD}/krise-oben-${art}.png` }); } }
await zeig(ohne[0]); ok(await p.evaluate(() => !document.getElementById('sb-krise')), 'Verein ohne Krise: keine Zeile');
ok(!fehler.length, 'keine JS-Fehler ' + fehler.slice(0, 2)); await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
