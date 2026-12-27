// Regionen-Tags (Steckbrief, Karte, Vereinsliste je Region): jeder Regional- und Landesverband mit geladenem, sichtbarem Wappen, Staffeln ohne;
// Tags laufen nicht aus dem Fenster.  node .claude/skills/run/verbandslogo_check.mjs [--selbsttest] (index.html = Stand davor bis v0.8.250.1)
import { chromium } from 'playwright';
const datei = process.argv.includes('--selbsttest') ? 'index.html' : 'template.html', befund = [], b = await chromium.launch();
await Promise.all([['Desktop', { viewport: { width: 1300, height: 900 } }], ['Handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([g, opt]) => {
    const p = await (await b.newContext(opt)).newPage(), f = []; p.on('pageerror', e => f.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto('http://localhost:3334/' + datei, { timeout: 90000 }); await p.waitForFunction(() => typeof Engine !== 'undefined' && Object.keys(Engine.teams || {}).length > 1000, null, { timeout: 90000 }); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
        const aus = [], bilder = new Set(), lv = {};
        for (const t of Object.values(Engine.teams)) { const v = Engine._verbandOf(t); if (v && !lv[v]) lv[v] = t.id; }
        for (const [v, id] of Object.entries(lv)) {
            App.showSteckbrief(id); await new Promise(z => setTimeout(z, 60));
            const chips = [...document.querySelectorAll('#modal span[onclick*="showRegionClubs"]')];
            for (const c of chips) { const i = c.querySelector('img'), n = c.textContent.trim(), q = c.getBoundingClientRect(); if (i) { await i.decode().catch(() => {}); bilder.add(n); }
                if (i && !(i.naturalWidth && i.getBoundingClientRect().width >= 12)) aus.push(`${v}: ${n} Bild lädt nicht`); if (q.right > innerWidth + 1) aus.push(`${v}: ${n} ragt heraus`); }
            const mit = chips.filter(c => c.querySelector('img')).length; if (mit !== 2) aus.push(`${v}: ${mit} statt 2 Wappen (${chips.map(c => c.textContent.trim()).join(', ')})`);
        }
        App.showRegionClubs('Hessen'); if (!document.querySelector('#modal img[width="32"]')) aus.push('Vereinsliste Hessen ohne Wappen');
        App.showRegionClubs('Bayern Süd'); if (document.querySelector('#modal img[width="32"]')) aus.push('Bayern Süd mit Wappen');
        return { aus, n: Object.keys(lv).length, bilder: bilder.size, id: lv['Südbaden'], id2: lv['Thüringen'] };
    });
    if (r.n !== 21 || r.bilder !== 26) r.aus.push(`${r.n} Verbände, ${r.bilder} Tags mit Wappen statt 21/26`);
    r.aus.concat(f).forEach(t => befund.push(g + ' ' + t));
    if (datei === 'template.html') { await p.evaluate(id => App.showSteckbrief(id), r.id2); await p.waitForTimeout(500); await p.screenshot({ path: `docs/nav-verlauf/lv_${g}.png` }); }
    console.log(g, r.n, 'Verbände,', r.bilder, 'Tags mit Wappen');
}));
await b.close(); befund.slice(0, 12).forEach(x => console.log('✗', x)); console.log(befund.length ? `✗ ${befund.length} Befunde` : '✓ bestanden'); process.exit(befund.length ? 1 : 0);
