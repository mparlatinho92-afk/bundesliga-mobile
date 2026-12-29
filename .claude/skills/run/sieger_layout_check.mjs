// Siegerliste und Karte „Direkt in die 3. Liga“ (Nutzer 24.12.2026: Lücke verkleinern): Abstände und Überlauf, Desktop + Handy, hell + dunkel.
//   node .claude/skills/run/sieger_layout_check.mjs [port] [--selbsttest]   Selbsttest: index.html v0.8.240 – muss durchfallen
import { chromium } from 'playwright';
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SELBST = process.argv.includes('--selbsttest');
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1600, height: 1000 } }], ['handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([g, opt]) => {
    const p = await (await b.newContext(opt)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(`http://localhost:${PORT}/${SELBST ? 'index' : 'template'}.html`);
    await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 60000 });
    await p.evaluate(() => { Engine.simulateFullSeason(); App.zonesCache = null; App.showSeasonEnd(); }); await p.waitForTimeout(1500);
    const d = await p.evaluate(() => { const Z = [...document.querySelectorAll('#view-rele .rele-d')].map(z => { const t = z.querySelector('.rele-t').lastElementChild.getBoundingClientRect(), l = z.querySelector('.rele-l').getBoundingClientRect(); return l.left - t.right; });
        const v = document.getElementById('view-rele'); return { n: Z.length, max: Math.round(Math.max(...Z)), quer: v.scrollWidth - v.clientWidth, rumpf: [...v.querySelectorAll('.rele-n')].filter(x => x.scrollWidth > x.clientWidth).length,
            // Umbruch mitten im Wort: ein Wort belegt mehr als eine Zeile. Auch mit den Problemnamen, die Paarungen sind Zufall
            wort: [...v.querySelectorAll('.rele-n')].flatMap(n => [n.textContent, 'Bischofswerdaer FV 08', 'Rot-Weiß Oberhausen', 'SC Großschwarzenlohe', '1. FC Kleinblittersdorf'].map(s => { const o = n.textContent; n.textContent = s; n.classList.toggle('rele-lang', !!App._langWort(s)); const f = n.firstChild, R = document.createRange(); let bad = ''; for (const w of s.matchAll(/[^\s-]+/g)) { R.setStart(f, w.index); R.setEnd(f, w.index + w[0].length); if (new Set([...R.getClientRects()].map(r => Math.round(r.top))).size > 1) bad = w[0]; } n.textContent = o; n.classList.toggle('rele-lang', !!App._langWort(o)); return bad; })).filter(Boolean) }; });
    ok(d.n === 3 && d.max <= 90 && d.max >= 0 && d.quer <= 0 && !d.rumpf && !d.wort.length, `${g}: Direktaufsteiger, Abstand Verein – Liga ${JSON.stringify(d)}`);
    if (!SELBST) await p.screenshot({ path: `docs/relegation/direkt_${g}.png` });
    await p.evaluate(() => [...document.querySelectorAll('.modal-header button, .modal-header .btn')].find(x => /Schlie/.test(x.textContent)).click());
    for (const lid of ['1', '4-2']) {
        await p.evaluate(l => { App.loadLeague(l); [...document.querySelectorAll('button')].find(x => /Sieger/.test(x.textContent)).click(); }, lid);
        await p.waitForFunction(() => document.querySelector('#sieger-chron .sg-saison'), null, { timeout: 15000 });
        const s = await p.evaluate(() => { const v = document.querySelector('.statcols'), si = v.querySelector('.statcols-side').getBoundingClientRect(), c = document.getElementById('content').getBoundingClientRect(), tr = [...document.querySelectorAll('#sieger-chron tr')];
            const R = document.createRange(); return { n: tr.length, rand: Math.round(c.right - si.right), quer: v.scrollWidth - v.clientWidth,
                luecke: Math.round(Math.max(...tr.map(t => { R.selectNodeContents(t.cells[0]); return t.cells[1].firstElementChild.getBoundingClientRect().left - R.getBoundingClientRect().right; }))) }; });
        ok(s.n > 10 && s.quer <= 0 && s.luecke <= 60 && s.rand >= (g === 'desktop' ? 14 : 0), `${g} Sieger ${lid}: ${JSON.stringify(s)}`);
    }
    await p.locator('.statcols').scrollIntoViewIfNeeded(); if (!SELBST) await p.screenshot({ path: `docs/relegation/sieger_${g}.png` });
    if (g === 'desktop') { await p.evaluate(() => document.body.classList.toggle('light')); if (!SELBST) await p.screenshot({ path: 'docs/relegation/sieger_desktop_2.png' }); }
    ok(!fehler.length, `${g}: keine JS-Fehler ${fehler.slice(0, 2)}`);
}));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
