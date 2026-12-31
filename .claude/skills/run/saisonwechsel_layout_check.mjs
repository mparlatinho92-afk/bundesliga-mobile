// Saisonwechsel, alle Reiter (Nutzer 24.12.2026: Lücke zwischen Verein und Ziel): Abstand Namensspalte – Ziel, Namen/Ziele nicht abgeschnitten, kein Überlauf
//   node .claude/skills/run/saisonwechsel_layout_check.mjs [port] [--selbsttest]   Selbsttest: index.html v0.8.240 – muss durchfallen; Bilder docs/saisonwechsel/reiter_*.png
import { chromium } from 'playwright';
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SELBST = process.argv.includes('--selbsttest');
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1600, height: 1000 } }], ['handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([g, opt]) => {
    const p = await (await b.newContext(opt)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(`http://localhost:${PORT}/${SELBST ? 'index' : 'template'}.html`);
    await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 60000 });
    await p.evaluate(() => { Engine.simulateFullSeason(); Engine.processSeasonTransition(); App.showSaisonwechsel(Engine.history[Engine.history.length - 1].year); });
    for (const r of ['Nach Liga', 'Nach Art', 'Ligagrößen', 'Meister', 'Verbandspokal', 'Krisen']) {
        const m = await p.evaluate(r => { [...document.querySelectorAll('#sw-box .sw-sort')].find(x => x.textContent === r).click();
            const box = document.getElementById('sw-box'), R = document.createRange(), Z = [...box.querySelectorAll('.sw-zeile, .sw-gr-kopf')], kurz = x => x.scrollWidth > x.clientWidth + 1;
            const re = x => { R.selectNodeContents(x); return R.getBoundingClientRect(); };
            const L = Z.map(z => { const n = re(z.querySelector('.sw-name')), q = re(z.querySelector('.sw-ziel, .sw-gr-zahl')); return q.top > n.bottom - 4 ? 0 : q.left - Math.min(n.right, z.querySelector('.sw-name').getBoundingClientRect().right); }).sort((a, b) => a - b);
            return { n: Z.length, mitte: Math.round(L[L.length >> 1]), max: Math.round(L[L.length - 1]), name: [...box.querySelectorAll('.sw-zeile .sw-name')].filter(kurz).map(x => x.textContent), ziel: [...box.querySelectorAll('.sw-ziel')].filter(kurz).length, quer: box.scrollWidth - box.clientWidth }; }, r);
        const eng = g === 'handy' || (m.mitte <= 160 && m.max <= 215);
        ok(m.n > 5 && eng && m.quer <= 0 && (g === 'handy' || (!m.ziel && m.name.length <= m.n * 0.02)), `${g} ${r}: ${JSON.stringify({ ...m, name: m.name.slice(0, 4), gekuerzt: m.name.length })}`);
        if (!SELBST) await p.screenshot({ path: `docs/saisonwechsel/reiter_${g}_${r.replace(/\W/g, '')}.png` });
    }
    ok(!fehler.length, `${g}: keine JS-Fehler ${fehler.slice(0, 2)}`);
}));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
