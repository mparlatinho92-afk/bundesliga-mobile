// Browser-Prüfung Nachrücker (docs/STRAFEN_RUECKZUG.md): Lizenzentzüge in Liga 1–3 erzwungen, dann Vermerk in Archivtabelle, Saisonhistorie und
// Saisonwechsel-Bericht. Desktop + Handy, Bilder nach docs/nachruecker/.   HIST_URL=… node .claude/skills/run/nachruecker_ui_check.mjs [--selbsttest]
import { chromium } from 'playwright';
import * as fs from 'node:fs';
const URL = process.env.HIST_URL || 'http://localhost:3334/template.html', SELBST = process.argv.includes('--selbsttest');
fs.mkdirSync('docs/nachruecker', { recursive: true });
const b = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), bef = []; let n = 0;
await Promise.all([['desktop', { viewport: { width: 1280, height: 860 } }], ['handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([name, o]) => {
    const p = await (await b.newContext(o)).newPage(); p.on('pageerror', e => bef.push(name + ' JS ' + e.message)); p.on('dialog', d => d.accept());
    await p.goto(URL); await p.waitForFunction(() => typeof App !== 'undefined' && App.activeLeague && document.querySelectorAll('#league-list .league-item').length > 3, null, { timeout: 60000 }); await p.waitForTimeout(600);
    const f = await p.evaluate(selbst => {
        const o = Engine._strafeP; Engine._strafeP = function (t, l) { return t === this.STRAFE_ZWANG && ['1', '2', '3'].includes(l) ? 0.12 : o.call(this, t, l); };
        for (let i = 0; i < 6; i++) { Engine.fastMode = true; while (Engine.currentMatchday < Engine.totalMatchdays) Engine.playNextMatchday(); Engine.sortTables(); const y = Engine.getFormattedSeason(); Engine.processSeasonTransition(); Engine.fastMode = false;
            const s = Engine.archive.strafen[y] || [], x = s.find(q => q.art === 'nachrueck' && q.nach === '2'); if (x) { if (selbst) Engine.archive.strafen[y] = s.filter(q => q.art !== 'nachrueck'); return { y, id: x.id, lid: x.lid, name: Engine.teams[x.id].name }; } }
        return null; }, SELBST);
    if (!f) { bef.push(name + ': kein Nachrücker'); return; }
    const pr = (was, ok, info) => { n++; if (!ok) bef.push(`${name}: ${was} ${String(info || '').slice(0, 200)}`); };
    const sw = await p.evaluate(f => App._swBewegungen(f.y).moves.find(m => m.id === f.id), f); pr('Bericht: Aufsteiger', sw && sw.art === 'up' && sw.nach === '2', JSON.stringify({ ...sw, thumb: 0 }));
    await p.evaluate(f => App.showSteckbrief(f.id), f); await p.waitForTimeout(500);
    const h = await p.evaluate(() => document.getElementById('modal').innerText); pr('Saisonhistorie: Nachrücker', /⤴ Nachrücker/.test(h), h);
    await p.evaluate(() => { const e = [...document.querySelectorAll('#modal .sb-strf')].find(x => /Nachrücker/.test(x.innerText)); if (e) e.scrollIntoView({ block: 'center' }); }); if (!SELBST) await p.screenshot({ path: `docs/nachruecker/historie_${name}.png` });
    await p.evaluate(() => document.getElementById('modal').style.display = 'none');
    await p.evaluate(f => App._pyrOeffne(f.lid, f.y), f); await p.waitForTimeout(700);
    const t = await p.evaluate(f => { const e = [...document.querySelectorAll('tr')].find(r => r.outerHTML.includes(f.id) && r.querySelectorAll('td').length > 5); if (e) e.scrollIntoView({ block: 'center' }); return { z: e ? e.innerText : '', breit: document.documentElement.scrollWidth - innerWidth }; }, f);
    if (!SELBST) await p.screenshot({ path: `docs/nachruecker/tabelle_${name}.png` });
    pr('Archivtabelle: Aufstieg sichtbar', /⤴|nachgerückt/.test(t.z) && !/⇄|Relegation/.test(t.z), t.z); pr('keine Seitenverschiebung', t.breit <= 0, t.breit);
    const auf = await p.evaluate(f => (App._aufstiegAusgang(f.id, f.y, f.lid) || {}).txt, f); pr('Ausgang: nachgerückt', auf === '▲ nachgerückt', auf);
}));
await b.close(); console.log(`${n} Prüfungen`); console.log(bef.length ? '✗ ' + bef.join('\n') : '✓ keine Befunde'); process.exit(bef.length ? 1 : 0);
