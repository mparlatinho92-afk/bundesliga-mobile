// Geteilte Saisons (Meister-/Abstiegsrunde 2021/22 u. a.: Tabelle enthält nur die halbe Runde) stellen keinen Zählrekord, auch in ALTEN
// Spielständen, die den falschen Wert schon tragen (Regelstand R.bfR). Nutzer 24.12.2026: „wenigste Punkte“ Oldenburg 39 aus 18 Spielen.
//   node .claude/skills/run/rekorde_geteilt_check.mjs [port] [--selbsttest]     Selbsttest: alter Regelstand wird nicht neu gewertet – muss durchfallen
import { chromium } from 'playwright';
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SELBST = process.argv.includes('--selbsttest');
const b = await chromium.launch(), p = await b.newPage(), befund = [], fehler = []; p.on('pageerror', e => fehler.push(e.message));
const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await p.goto(`http://localhost:${PORT}/template.html`);
await p.waitForFunction(() => { const R = typeof Engine !== 'undefined' && Engine.archive && Engine.archive.records; return R && R.bfH && R.bfH === HIST_EXT.version; }, null, { timeout: 60000 });
const lies = () => p.evaluate(() => { const H = HistExt.loaded().byKey, R = Engine.archive.records, geteilt = {}; let n = 0;
    Object.values(H).forEach(t => { if (GAME_DATA.leagues[t.lid] && t.vr && Math.max(...t.rows.map(r => r.s + r.u + r.n)) < 26) { geteilt[t.y + '|' + t.lid] = 1; n++; } });
    const schlecht = []; for (const l in R.l) ['cPts', 'cPtsL', 'lead', 'gfS'].forEach(k => { const c = R.l[l][k]; if (c && geteilt[c[1] + '|' + l]) schlecht.push(l + ' ' + k + ' ' + c); });
    for (const id in R.t) { const o = R.t[id]; ['pts', 'ptsL', 'w', 'gf', 'ga'].forEach(k => { const c = o[k]; if (c && geteilt[c[1] + '|' + c[2]]) schlecht.push(id + ' ' + k); }); }
    App.loadLeague('4-2'); const d = document.createElement('div'); d.innerHTML = App._renderLeagueRecords('4-2'); return { n, schlecht: schlecht.length, bsp: schlecht.slice(0, 4), nord: R.l['4-2'].cPtsL, txt: d.textContent.replace(/\s+/g, ' ').slice(0, 420) }; });
const pruef = (d, w) => ok(d.n >= 20 && !d.schlecht && d.nord[3] >= 30, `${w}: ${d.n} geteilte Saisons, ${d.schlecht} Rekorde daraus ${d.bsp} · Nord wenigste ${d.nord}`);
const neu = await lies(); pruef(neu, 'neuer Stand'); ok(/geteilte Saison/.test(neu.txt), 'Hinweis je Spiel: ' + neu.txt.slice(60, 330));
// alter Stand: Oldenburg steht drin, Regelstand fehlt
await p.evaluate(s => { const R = Engine.archive.records; R.l['4-2'].cPtsL = [39, '2021/22', 'vfboldenburg_480', 18]; if (!s) delete R.bfR; Engine._recordHistExtNachlauf(); }, SELBST);
await p.waitForTimeout(3000); pruef(await lies(), 'alter Stand');
ok(!fehler.length, 'keine JS-Fehler ' + fehler.slice(0, 2)); await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
