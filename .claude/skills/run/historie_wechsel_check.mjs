// N↑/A↓ in der Saison-Historie vor dem Sim-Start (Nutzer 25.12.2026: auch frühere Ligen): je Zeile gleich der Archiv-Tabelle (▲/▼), Reformen kein Abstieg.
//   node .claude/skills/run/historie_wechsel_check.mjs [port] [--selbsttest]   Selbsttest: Ligareform ignoriert (lvlF = alte Ebene) – muss durchfallen
import { chromium } from 'playwright';
const SELBST = process.argv.includes('--selbsttest'), PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334;
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
const p = await (await b.newContext({ viewport: { width: 1500, height: 900 } })).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
await p.goto(`http://localhost:${PORT}/template.html`); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded && HistExt.loaded(), null, { timeout: 90000 });
// alle Saisons: Anteil der Wechsel je Jahr; Liste der Tabellen
const A = await p.evaluate(S => { if (S) { const o = App._archAusscheiden; App._wechselTest = App._histWechsel; App._histWechsel = function (...a) { App._archAusscheiden = function (l, ...r) { return { ...o.call(this, l, ...r), lvlF: this._archLevelOf(l) }; }; try { return App._wechselTest(...a); } finally { App._archAusscheiden = o; } }; }
    const J = {}, tab = []; for (let y = 1963; y < 2024; y++) { const T = App._histTabellen(y); const c = J[y] = { n: 0, N: 0, A: 0 }; for (const l in T.t) { if (App._archLevelOf(l) <= 4) tab.push([y, l]); T.t[l].forEach(r => { const w = App._histWechsel(r.id, l, y); if (w == null) return; c.n++; if (w) c[w]++; }); } }
    return { J, tab }; }, SELBST);
const q = (y, k) => A.J[y].n ? Math.round(100 * A.J[y][k] / A.J[y].n) : 0;
console.log('   Anteil N/A je Jahr: ' + Object.keys(A.J).map(y => `${y} ${q(y, 'N')}/${q(y, 'A')}`).join(' · '));
// Archiv-Tabellen: Reformjahre ganz, sonst Stichprobe
const reform = A.tab.filter(([y]) => [1973, 1980, 1993, 1999, 2007, 2011].includes(y)), rest = A.tab.filter(x => !reform.includes(x)), wahl = reform.concat(rest.filter((_, i) => i % 17 === 0));
let n = 0, tn = 0; const ab = [];
for (const [y, l] of wahl) { const r = await p.evaluate(async ([y, l]) => { const s = App._seasonStrOf(y); App.tableView = 'gesamt'; App._navSaisonSetzen(s, l); App.loadLeague(l);
        for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 25)); if (App.viewArchivedSeason && App.viewArchivedSeason.y === s && document.querySelector('#content .ltab tbody tr, #content table tr[class*=row], #content table tr td')) break; }
        await new Promise(r => setTimeout(r, 40)); const o = []; document.querySelectorAll('table tr').forEach(tr => { const m = /showSteckbrief\('([^']+)'\)/.exec(tr.innerHTML); if (!m) return; const z = /[▲▼↘➔]/.exec(tr.textContent); o.push([m[1], z && z[0], App._histWechsel(m[1], l, y), tr.textContent.replace(/\s+/g, ' ').slice(0, 110)]); }); return o; }, [y, l]);
    if (r.length) tn++;
    r.forEach(([id, z, w, t]) => { if (w == null) return; n++; if ((z === '▲') !== (w === 'N') || ((z === '▼' || z === '↘') !== (w === 'A'))) ab.push(`${y} ${l} ${z || '–'} statt ${w || '–'}: ${t}`); }); }
ok(tn > wahl.length * .8 && n > 2000 && ab.length <= n * .002, `${tn} von ${wahl.length} Archiv-Tabellen, ${n} Vereine, abweichend ${ab.length}`); ab.slice(0, 14).forEach(t => console.log('     ' + t));
const z = await p.evaluate(async () => { App.showSteckbrief('1fcsaarbruecken_238'); await new Promise(r => setTimeout(r, 2500)); return Object.fromEntries(App._sbHist.rows.map(r => [parseInt(r.year) || 0, r.badges.join(' ')])); });
ok(z[1982] === 'M R+ N' && /A/.test(z[1980]) && !/A/.test(z[2007] || ''), `Saarbrücken: 1980/81 „${z[1980]}“, 1982/83 „${z[1982]}“, 2007/08 „${z[2007]}“`);
ok(!fehler.length, 'keine JS-Fehler ' + fehler.slice(0, 2)); await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
