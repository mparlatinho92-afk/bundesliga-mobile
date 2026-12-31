// Stärken der Amateurpokal-Vereine je Saison, frühere Krisen im Steckbrief, 🔁 Wechsel im Amateurpokal (Nutzer 31.12.2026)
//   node .claude/skills/run/ligalos_staerke_check.mjs [port] [--selbsttest] [--bilder=ordner]   Selbsttest: Stärken werden nicht mitgeschrieben, Krisenmerker fehlt (Stand v0.8.262) – muss durchfallen
import { chromium } from 'playwright';
const A = process.argv.slice(2), SELBST = A.includes('--selbsttest'), PORT = A.find(a => /^\d+$/.test(a)) || 3334, BILD = (A.find(a => a.startsWith('--bilder=')) || '').slice(9);
const TF = (roh, al) => { const st = al.map(m => Object.fromEntries(Object.entries(m).map(([id, x]) => [id, x[0]]))), mit = (j, id) => { const w = Object.values(al[j]).filter(x => x[1] === al[j][id][1] && !x[2]); return w.reduce((a, x) => a + x[0], 0) / w.length; }; return roh.map((r, i) => r.filter(id => { let a = i; while (a > 0 && roh[a - 1].includes(id)) a--; if (!a) return true; let s = 0, n = 0; for (let j = Math.max(0, a - 10); j < a; j++) { s += st[j][id]; n++; } for (let j = a; j <= i; j++) if (s / n - st[j][id] >= 8 && mit(j, id) - st[j][id] >= 5) return true; return false; })); };   // Talfahrt: 8 Punkte unter dem Schnitt der zehn Saisons vor dem Abzug und 5 unter dem der Liga (ohne Reserven)
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
const ctx = await b.newContext({ viewport: { width: 1300, height: 900 } }), p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
const bereit = () => p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
const zeig = async id => { await p.evaluate(id => { App._sbVLData = null; App.showSteckbrief(id); }, id); await p.waitForFunction(id => App._sbVLData && App._sbVLData.team === id && document.getElementById('sb-staerke').innerHTML, id, { timeout: 20000 }); };
await p.goto(`http://localhost:${PORT}/template.html`, { timeout: 60000 }); await bereit();
if (SELBST) await p.evaluate(() => { const o = Engine.processSeasonTransition; Engine.processSeasonTransition = function () { const l = this.ligalosTeams; this.ligalosTeams = () => []; let n = 0; const push = this.history.push;
    this.history.push = function (h) { Engine.ligalosTeams = l; Object.values(h.teams).forEach(t => delete t.krise); delete this.push; return push.call(this, h); }; return o.apply(this, arguments); }; });
// Soll: unabhängig vom Schnappschuss VOR jedem Wechsel; Krisen aus _krisen
const S = await p.evaluate(() => { const st = [], kr = [], al = [], w = () => al.push(Object.fromEntries(Object.values(Engine.teams).map(t => [t.id, [t.strength, t.leagueId, t.isReserve]]))); Engine.fastMode = true; const k = () => { const s = new Set(); Engine._krisen(s); return [...s].filter(id => Engine.teams[id].leagueId); };
    for (let i = 0; i < 9; i++) { kr.push(k()); w(); Engine.simulateFullSeason(); st.push(Object.fromEntries(Object.values(Engine.teams).filter(t => !t.leagueId).map(t => [t.id, t.strength]))); Engine.processSeasonTransition(); }
    kr.push(k()); w(); Engine.fastMode = false; Engine._archiveDirty = true; Engine.saveGame(); return { st, kr, al }; }); S.kr = TF(S.kr, S.al);
await p.evaluate(async () => { Engine.saveAbschluss(); await Engine._archivSchreibt; }); await p.waitForTimeout(2500);
const N = S.st.length, nLig = id => S.st.filter(m => m[id]).length, alle = [...new Set(S.st.flatMap(m => Object.keys(m)))];
const wechsler = alle.filter(id => nLig(id) > 0 && nLig(id) < N), ids = [...wechsler.filter((x, i) => i % Math.ceil(wechsler.length / 12) === 0), ...alle.filter(id => nLig(id) === N).slice(0, 3)];
const pruefe = async name => { let n = 0; const f = []; for (const id of ids) { await zeig(id);
    const r = await p.evaluate(() => { const D = App._sbVLData, M = App._sbSTModel; return { a: Object.fromEntries(Object.entries(D.ama).map(([y, m]) => [y - D.simStart, [m.st, m.sl]])), v: M && M.st.map(s => [s.y - D.simStart, s.v, s.lid]), mine: Object.values(D.mine).some(m => m.lid === '__amateur__') }; });
    if (r.mine) f.push(id + ': Amateurpokal im Ligaverlauf');
    S.st.forEach((m, i) => { const w = Object.values(m), sl = w.reduce((a, c) => a + c, 0) / w.length, z = r.a[i]; if (!m[id]) { if (z) f.push(`${id} ${i}: ${z} statt nichts`); return; } n++;
        const v = r.v && r.v.find(x => x[0] === i); if (!z || z[0] !== m[id] || Math.abs(z[1] - sl) > .01 || !v || v[1] !== m[id] || v[2] !== '__amateur__') f.push(`${id} ${i}: ${z} / ${v} statt ${m[id]}`); });
    if (!r.v || r.v.some(x => !x[1])) f.push(id + ': Lücke in der Linie'); }
    ok(n >= 30 && !f.length, `${name}: ${n} Amateurpokal-Saisons von ${ids.length} Vereinen, falsch ${f.length} ${f.slice(0, 3).join(' | ')}`); };
await pruefe('nach dem Simulieren'); await p.reload({ timeout: 60000 }); await bereit(); await p.waitForTimeout(1500); await pruefe('nach dem Neuladen');
await p.evaluate(() => { IDBStore.__v = IDBStore.getTeamVerlauf; IDBStore.getTeamVerlauf = () => Promise.resolve({ mine: {}, sizes: {} }); }); await pruefe('nur aus dem Spielstand');
await p.evaluate(() => { IDBStore.getTeamVerlauf = IDBStore.__v; Engine.__h = Engine.history; Engine.history = []; }); await pruefe('nur aus der Datenbank'); await p.evaluate(() => { Engine.history = Engine.__h; });
// unvollständig ausgespielter Pokal: Freilose stehen in keiner Runde, ihre Stärken dürfen nicht verloren gehen
ok(await p.evaluate(() => { const h = Engine.history[8].amateurpokal, k = JSON.parse(JSON.stringify(h)); k.rounds.slice(1).forEach(r => r.matches = []); const g = x => JSON.stringify(Object.entries(Engine._fatAmateur(JSON.parse(JSON.stringify(Engine._leanAmateur(x)))).st || {}).sort()); return h.st && g(k) === JSON.stringify(Object.entries(k.st).sort()) && g(h) === g(k); }), 'Kurzformat verlustfrei, auch bei unvollständigem Pokal');
// keine Ligatabelle daraus: Saison-Archiv und Rekord-Durchlauf sehen sie nicht
ok(await p.evaluate(async () => { const y = Engine.history[8].year, a = await IDBStore.getSeasonAll(y), n = []; await IDBStore.scanSeasonTables(t => { if (t.lid === '__amateur__') n.push(t); }, true); const v = await IDBStore.getTeamVerlauf(Object.keys(a['1'].rows)[0] && a['1'].rows[0].id, ['1']); return a['1'] && !a.__amateur__ && !n.length && !!v; }), 'taucht in keiner Ligaauswertung auf');
// frühere Krisen im Steckbrief
const laeufe = id => { const R = []; S.kr.forEach((s, i) => { if (!s.includes(id)) return; const l = R[R.length - 1]; if (l && l[1] === i - 1) l[1] = i; else R.push([i, i]); }); return R; };
const sai = i => `${2025 + i}/${String(2026 + i).slice(2)}`, kr = [...new Set(S.kr.flat())], fr = kr.filter(id => laeufe(id).some(l => l[1] < N)), raus = fr.filter(id => S.st.some((m, i) => m[id] && laeufe(id).some(l => l[1] === i - 1))), kf = [];
const krIds = [...new Set([...fr.filter((x, i) => i % Math.ceil(fr.length / 15) === 0), ...fr.filter(id => laeufe(id).length > 1).slice(0, 5), ...raus.slice(0, 3), ...kr.filter(id => laeufe(id).every(l => l[1] === N)).slice(0, 3)])];
const start = await p.evaluate(() => Engine.startYear);
for (const id of krIds) { await zeig(id); const t = await p.evaluate(() => document.getElementById('sb-krisen-alt').textContent), w = laeufe(id).filter(l => l[1] < N).slice(-3).map(([a, e]) => a === e ? sai(a + start - 2025) : `${sai(a + start - 2025)}–${sai(e + start - 2025)} (${e - a + 1} Saisons)`).join(' · ');
    if (w ? !t.includes(w) : t) kf.push(`${id}: „${t}“ statt „${w}“`); }
ok(fr.length > 10 && !kf.length, `frühere Krisen: ${krIds.length} Vereine geprüft (${raus.length} danach im Amateurpokal), falsch ${kf.length} ${kf.slice(0, 3).join(' | ')}`);
// Amateurpokal: Wechsel-Knopf, Stärken von damals in Feld, Runde und Baum
await p.evaluate(() => { const m = document.getElementById('modal'); if (m) m.style.display = 'none'; });
for (const [art, w] of [['desktop', 1300], ['handy', 390]]) { await p.setViewportSize({ width: w, height: 850 }); await p.waitForTimeout(700);
    for (const off of [null, 4]) { await p.evaluate(o => { App.viewHistoryOffset = o; App.amateurTab = -1; App.showAmateurpokal(); App.updateStatus(); }, off);
        const r = await p.evaluate(() => { const g = {}; document.querySelectorAll('#content [onclick^="App.showSteckbrief"]').forEach(e => { const z = e.parentElement.innerText.match(/\((\d+)\)/); g[e.getAttribute('onclick').match(/'(.+?)'/)[1]] = z && +z[1]; }); const k = [...document.querySelectorAll('.pk-oben button')].filter(x => /Wechsel/.test(x.textContent)), q = k[0] && k[0].getBoundingClientRect();
            return { g, k: k.length, drin: q && q.right <= innerWidth && q.left >= 0, quer: document.querySelector('.pk-oben').scrollWidth - document.querySelector('.pk-oben').clientWidth }; });
        const soll = off === null ? await p.evaluate(() => Object.fromEntries(Engine.ligalosTeams().map(t => [t.id, t.strength]))) : S.st[off], f = Object.keys(soll).filter(id => r.g[id] !== soll[id]);
        ok(Object.keys(soll).length > 100 && !f.length, `${art} ${off === null ? 'laufend' : sai(off)}: Teilnehmerfeld mit ${Object.keys(soll).length} Stärken der Saison, falsch ${f.length}`);
        ok(r.k === 1 && r.drin && r.quer <= 0, `${art}: 🔁 Wechsel in der Reiterzeile, passt in die Breite`); if (BILD) await p.screenshot({ path: `${BILD}/ama-${art}-${off}.png` });
        await p.locator('.pk-oben button', { hasText: 'Wechsel' }).click(); await p.waitForTimeout(300); const t = await p.evaluate(() => document.querySelector('.sw-titel').textContent), y = await p.evaluate(o => Engine.history[o === null ? Engine.history.length - 1 : o].year, off);
        ok(t.startsWith(y), `${art}: Knopf öffnet ${t}`); await p.evaluate(() => document.getElementById('modal').style.display = 'none'); }
    const rr = await p.evaluate(() => { App.viewHistoryOffset = 4; App.amateurTab = Engine.AMATEUR_BRACKET_ROUND; App.showAmateurpokal(); const f = [], st = Engine.history[4].amateurpokal.st || {}; let n = 0; document.querySelectorAll('#content [onclick^="App.showSteckbrief"]').forEach(e => { const x = e.nextElementSibling; if (!x) return; const z = x.textContent.match(/\((\d+)\)/), id = e.getAttribute('onclick').match(/'(.+?)'/)[1]; if (!z) return; n++; if (+z[1] !== st[id]) f.push(id); }); return { n, f }; });
    ok(rr.n > 100 && !rr.f.length, `${art}: Runde und Turnierbaum mit ${rr.n} Stärken von damals, falsch ${rr.f.length}`); }
ok(!fehler.length, 'keine JS-Fehler ' + fehler.slice(0, 2)); await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
