// Seitenleiste: Ebene 4 bis Bodenligen zuklappen (Nutzer 25.12.2026), template.html, Desktop + Handy.
//   node .claude/skills/run/seitenleiste_klappen_check.mjs [port] [--selbsttest]   Selbsttest: Zustand wird nicht gelesen – muss durchfallen
import { chromium } from 'playwright';
const SELBST = process.argv.includes('--selbsttest'), PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334;
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1300, height: 900 } }], ['handy', { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([art, o]) => {
    const p = await (await b.newContext(o)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); const handy = art === 'handy';
    const bereit = async () => { await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 }); if (SELBST) await p.evaluate(() => { App._ebenenZu = () => new Set(); App.renderSidebar(); }); };
    const auf = async () => { if (handy && !await p.evaluate(() => document.getElementById('sidebar').classList.contains('open'))) { await p.click('#btn-menu'); await p.waitForTimeout(400); } };
    const klick = s => handy ? p.locator(s).first().tap() : p.locator(s).first().click();
    const zahl = () => p.evaluate(() => { const L = document.getElementById('league-list'), I = [...L.querySelectorAll('.league-item[data-lid]:not(.hist-sb-liga)')], n = {}; I.forEach(x => { n[x.dataset.level] = (n[x.dataset.level] || 0) + 1; });
        return { n, h: L.scrollHeight, oben: L.firstElementChild.textContent.trim(), offen: document.getElementById('sidebar').classList.contains('open'), breit: [...L.querySelectorAll('.hist-sb')].filter(x => x.scrollWidth > x.clientWidth + 1).length }; });
    await p.goto(`http://localhost:${PORT}/template.html`); await bereit(); await auf();
    const a = await zahl(); ok(a.n[4] === 5 && a.n[6] === 35 && /Ebene 4–8 zuklappen/.test(a.oben) && !a.breit, `${art}: Standard alle offen ${JSON.stringify(a)}`);
    await klick('.sb-ebenen-alle'); const z = await zahl();
    ok(!z.n[4] && !z.n[6] && !z.n[8] && z.n[3] === 1 && /aufklappen/.test(z.oben) && z.h < a.h / 2 && (!handy || z.offen), `${art}: alle zu, Leiste bleibt offen, Höhe ${a.h} → ${z.h}`);
    if (!SELBST) await p.locator('#sidebar').screenshot({ path: `docs/pokal-ansicht/seitenleiste-zu-${art}.png` });
    await klick('.sb-ebene >> nth=1'); const e5 = await zahl(); ok(e5.n[5] === 14 && !e5.n[4] && !e5.n[6], `${art}: nur Ebene 5 auf ${JSON.stringify(e5.n)}`);
    if (!SELBST) await p.locator('#sidebar').screenshot({ path: `docs/pokal-ansicht/seitenleiste-e5-${art}.png` });
    await p.reload(); await bereit(); await auf(); const r = await zahl(); ok(r.n[5] === 14 && !r.n[4] && !r.n[6], `${art}: nach Neuladen gemerkt`);
    await p.evaluate(() => App.loadLeague('6-1')); await p.waitForTimeout(200); const g = await zahl(); ok(g.n[6] === 1, `${art}: gewählte Liga einer zugeklappten Ebene bleibt sichtbar (${g.n[6]})`);
    await auf(); await klick('.sb-ebenen-alle'); await klick('.sb-ebenen-alle'); const w = await zahl(); ok(w.n[4] === 5 && w.n[6] === 35, `${art}: wieder alle offen`);
    if (handy) { await klick('.league-item[data-lid="2"]'); await p.waitForTimeout(400); ok(!(await zahl()).offen, 'handy: Ligawahl schließt die Leiste weiterhin'); }
    ok(!fehler.length, `${art}: keine JS-Fehler ${fehler.slice(0, 2)}`);
}));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
