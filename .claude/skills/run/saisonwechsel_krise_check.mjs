// Reiter „Krisen“ im Saisonwechsel-Bericht (Nutzer 31.12.2026): Liste gegen Engine._krisen direkt nach jedem Wechsel, Dauer, Überstanden, Blättern, Klick, Handy
//   node .claude/skills/run/saisonwechsel_krise_check.mjs [port] [--selbsttest] [--bilder=ordner]   Selbsttest: eine laufende Krise fehlt im Merker – muss durchfallen
import { chromium } from 'playwright';
const A = process.argv.slice(2), SELBST = A.includes('--selbsttest'), PORT = A.find(a => /^\d+$/.test(a)) || 3334, BILD = (A.find(a => a.startsWith('--bilder=')) || '').slice(9);
const TF = (roh, al) => { const st = al.map(m => Object.fromEntries(Object.entries(m).map(([id, x]) => [id, x[0]]))), mit = (j, id) => { const w = Object.values(al[j]).filter(x => x[1] === al[j][id][1] && !x[2]); return w.reduce((a, x) => a + x[0], 0) / w.length; }; return roh.map((r, i) => r.filter(id => { let a = i; while (a > 0 && roh[a - 1].includes(id)) a--; if (!a) return true; let s = 0, n = 0; for (let j = Math.max(0, a - 10); j < a; j++) { s += st[j][id]; n++; } for (let j = a; j <= i; j++) if (s / n - st[j][id] >= 8 && mit(j, id) - st[j][id] >= 5) return true; return false; })); };   // Talfahrt: 8 Punkte unter dem Schnitt der zehn Saisons vor dem Abzug und 5 unter dem der Liga (ohne Reserven)
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1280, height: 900 } }], ['handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([g, opt]) => {
    const p = await (await b.newContext(opt)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(`http://localhost:${PORT}/template.html`); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
    // soll[i] = wer nach Wechsel i drinsteckt, unabhängig vom Merker
    const X = await p.evaluate(() => { const o = [], st = [], w = () => st.push(Object.fromEntries(Object.values(Engine.teams).map(t => [t.id, [t.strength, t.leagueId, t.isReserve]]))); w(); const m = () => { const s = new Set(); Engine._krisen(s); return [...s].filter(id => Engine.teams[id].leagueId); }; Engine.fastMode = true;
        for (let i = 0; i < 5; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); o.push(m()); w(); } Engine.fastMode = false; return { o, st }; });
    const soll = TF([[], ...X.o], X.st).slice(1), roh = X.o.flat().length; ok(soll.flat().length < roh, `${g}: Abzug allein genügt nicht (${soll.flat().length} von ${roh} Saisons sind Talfahrt)`);
    if (SELBST) await p.evaluate(id => { delete Engine.teams[id].krise; }, soll[4][0]);
    await p.evaluate(() => App.showSaisonwechsel()); await p.locator('#sw-box .sw-sort', { hasText: 'Talfahrt' }).click();
    const lies = () => p.evaluate(() => ({ titel: document.querySelector('.sw-titel').textContent, text: document.getElementById('sw-box').innerText, quer: document.getElementById('sw-box').scrollWidth - document.getElementById('sw-box').clientWidth,
        z: [...document.querySelectorAll('#sw-box .sw-gruppe')].flatMap(q => [...q.querySelectorAll('.sw-zeile')].map(x => ({ v: q.dataset.k === 'kv', id: x.getAttribute('onclick').match(/'(.+?)'/)[1], t: x.querySelector('.sw-ziel').textContent }))) }));
    // „↓ Beendet“: ein Tipp führt zur Gruppe, auch wenn sie eingeklappt ist
    for (const zu of [0, 1]) { await p.evaluate(z => { document.getElementById('modal-body').scrollTop = 0; const k = document.querySelector('#sw-box .sw-gruppe[data-k="kv"]'); if (z && !k.classList.contains('zu')) App._swKlapp(k.firstElementChild); }, zu);
        const lage = () => p.evaluate(() => { const B = document.getElementById('modal-body').getBoundingClientRect(), k = document.querySelector('#sw-box .sw-gruppe[data-k="kv"]'), r = k.getBoundingClientRect(), z = k.querySelector('.sw-zeile').getBoundingClientRect(), q = document.querySelector('.sw-sprung').getBoundingClientRect(); return { oben: Math.round(r.top - B.top), zu: k.classList.contains('zu'), im: r.top >= B.top - 2 && z.height > 0 && z.bottom <= Math.min(B.bottom, innerHeight) + 2, rechts: q.right <= innerWidth && q.left > innerWidth / 2 }; });
        const v = await lage(); if (BILD && !zu) await p.screenshot({ path: `${BILD}/talfahrt-${g}.png` }); await p.locator('.sw-sprung').click(); let y0 = -1, dt = 0; const y = () => p.evaluate(() => document.getElementById('modal-body').scrollTop); await p.waitForTimeout(300); for (let y1 = await y(); y1 !== y0 && dt < 5000; y1 = await y()) { y0 = y1; await p.waitForTimeout(250); dt += 250; } const n = await lage(); n.ms = 300 + dt; n.y = y0;   /* sanftes Scrollen dauert unter Last länger */ ok(!v.im && v.rechts && n.im, `${g}: „↓ Beendet“ ${zu ? '(eingeklappt) ' : ''}springt zur Gruppe ${JSON.stringify([v, n])}`); }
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
    const leer = await p.evaluate(() => { const o = Engine.teams, h = Engine.history; Object.values(o).forEach(t => delete t.krise); Engine.history = h.slice(0, 1).map(e => ({ ...e })); const s = App._swHtml(null, null); Engine.history = h; return /Keine Talfahrt bekannt/.test(s); });
    ok(leer, `${g}: ohne Krisen erklärt der Reiter, warum er leer ist`);
    await p.locator('#sw-box .sw-zeile').first().click(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !document.getElementById('sw-box')), `${g}: Zeile öffnet den Steckbrief`);
    ok(!fehler.length, `${g}: keine JS-Fehler ${fehler.slice(0, 2)}`);
}));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
