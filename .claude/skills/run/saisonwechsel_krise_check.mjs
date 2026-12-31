// Reiter „Krisen“ im Saisonwechsel-Bericht (Nutzer 31.12.2026): Liste gegen Engine._krisen direkt nach jedem Wechsel, Dauer, Überstanden, Blättern, Klick, Handy
//   node .claude/skills/run/saisonwechsel_krise_check.mjs [port] [--selbsttest] [--bilder=ordner]   Selbsttest: eine laufende Krise fehlt im Merker – muss durchfallen
import { chromium } from 'playwright';
const A = process.argv.slice(2), SELBST = A.includes('--selbsttest'), PORT = A.find(a => /^\d+$/.test(a)) || 3334, BILD = (A.find(a => a.startsWith('--bilder=')) || '').slice(9);
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1280, height: 900 } }], ['handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([g, opt]) => {
    const p = await (await b.newContext(opt)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(`http://localhost:${PORT}/template.html`); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
    // soll[i] = wer nach Wechsel i drinsteckt, unabhängig vom Merker
    const soll = await p.evaluate(() => { const o = [], m = () => { const s = new Set(); Engine._krisen(s); return [...s].filter(id => Engine.teams[id].leagueId); }; Engine.fastMode = true;
        for (let i = 0; i < 5; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); o.push(m()); } Engine.fastMode = false; return o; });
    if (SELBST) await p.evaluate(id => { delete Engine.teams[id].krise; }, soll[4][0]);
    await p.evaluate(() => App.showSaisonwechsel()); await p.locator('#sw-box .sw-sort', { hasText: 'Krisen' }).click();
    const lies = () => p.evaluate(() => ({ titel: document.querySelector('.sw-titel').textContent, text: document.getElementById('sw-box').innerText, quer: document.getElementById('sw-box').scrollWidth - document.getElementById('sw-box').clientWidth,
        z: [...document.querySelectorAll('#sw-box .sw-gruppe')].flatMap(q => [...q.querySelectorAll('.sw-zeile')].map(x => ({ v: q.dataset.k === 'kv', id: x.getAttribute('onclick').match(/'(.+?)'/)[1], t: x.querySelector('.sw-ziel').textContent }))) }));
    for (let i = 4; i >= 0; i--) {
        const r = await lies(), da = r.z.filter(x => !x.v), weg = r.z.filter(x => x.v), vor = soll[i - 1] || [];
        const n = id => { let k = 0, j = i; while (j >= 0 && soll[j].includes(id)) { k++; j--; } return k; };
        const falsch = [...soll[i].filter(id => !da.some(x => x.id === id)), ...da.filter(x => !soll[i].includes(x.id)).map(x => x.id)];
        const dauer = da.filter(x => { const k = n(x.id); return !x.t.startsWith(k > 1 ? `${k}. Saison` : 'neu'); }), wSoll = vor.filter(id => !soll[i].includes(id));
        // wer ligalos wurde, ist in soll nicht mehr dabei und steht deshalb zu Recht unter „Überstanden“
        ok(soll[i].length > 5 && !falsch.length && !dauer.length && weg.length === wSoll.length && weg.every(x => wSoll.includes(x.id)) && r.quer <= 0, `${g} ${r.titel}: ${da.length} in der Krise (Soll ${soll[i].length}), falsch ${falsch.length}, Dauer falsch ${dauer.length}, überstanden ${weg.length}/${wSoll.length}`);
        if (i === 4 && BILD) await p.screenshot({ path: `${BILD}/krisen-reiter-${g}.png` });
        if (i) await p.locator('.sw-pfeil', { hasText: '◀' }).click();
    }
    const leer = await p.evaluate(() => { const o = Engine.teams, h = Engine.history; Object.values(o).forEach(t => delete t.krise); Engine.history = h.slice(0, 1).map(e => ({ ...e })); const s = App._swHtml(null, null); Engine.history = h; return /Keine Krise bekannt/.test(s); });
    ok(leer, `${g}: ohne Krisen erklärt der Reiter, warum er leer ist`);
    await p.locator('#sw-box .sw-zeile').first().click(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !document.getElementById('sw-box')), `${g}: Zeile öffnet den Steckbrief`);
    ok(!fehler.length, `${g}: keine JS-Fehler ${fehler.slice(0, 2)}`);
}));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
