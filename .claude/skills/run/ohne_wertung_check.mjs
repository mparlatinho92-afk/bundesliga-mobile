// Saisons ohne Wertung (Nutzer 26.12.2026, Rot-Weiss Essen 1993/94): Hinweis in Abschlusstabelle, Steckbrief und Fußnoten der Ewigen Tabelle, Desktop + Handy.
//   node .claude/skills/run/ohne_wertung_check.mjs [port] [--selbsttest]   Selbsttest: Gründe geleert – muss durchfallen
import { chromium } from 'playwright';
import fs from 'node:fs';
const SELBST = process.argv.includes('--selbsttest'), PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334;
fs.mkdirSync('docs/ligazugehoerigkeit', { recursive: true });
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1300, height: 900 } }], ['handy', { viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([art, o]) => {
    const p = await (await b.newContext(o)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(`http://localhost:${PORT}/template.html`); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 }); await p.evaluate(() => HistExt.load());
    if (SELBST) await p.evaluate(() => { App._OW_GRUND = {}; });
    // Daten: jeder Grund trifft genau eine Zeile ohne Spiele; Südwest 1966/67 (ganze Staffel ohne Zahlen) nicht dabei
    const d = await p.evaluate(() => { const C = App._owIdx(), alle = Object.values(C.byId).flat(), k = Object.keys(App._OW_GRUND), da = new Set(alle.map(o => o.id + '|' + o.jahr));
        return { n: alle.length, g: k.length, tot: k.filter(x => !da.has(x)), s66: alle.filter(o => o.jahr === 1966).length, ohne: alle.filter(o => !App._OW_GRUND[o.id + '|' + o.jahr]).length }; });
    ok(d.n >= 75 && d.g >= 59 && !d.tot.length && !d.s66, `${art}: ${d.n} Saisons ohne Wertung, ${d.g} mit Grund, ${d.ohne} neutral, Gründe ohne Zeile ${d.tot}`);
    // Alle Abschlusstabellen mit solchen Zeilen: Hinweis steht genau an diesen Vereinen
    const tab = async (lid, y) => { await p.evaluate(([l, y]) => { App.tableView = 'gesamt'; App.viewHistoryOffset = null; App.viewArchivedSeason = { y, lid: l }; App.loadLeague(l); }, [lid, y]); await p.waitForSelector('#content table.ltab', { timeout: 15000 }); await p.waitForTimeout(250);
        return p.evaluate(() => [...document.querySelectorAll('#content table.ltab tbody tr')].filter(t => t.querySelector('.strf-txt.ow')).map(t => { const s = t.querySelector('.strf-txt'), r = s.getBoundingClientRect(); const N = t.querySelector('.tmn'), ziel = t.querySelector('.inf').getBoundingClientRect(); return { v: N.dataset.full, name: N.textContent, t: s.textContent, sicht: r.width > 0 && r.right <= innerWidth + 1 && ziel.right <= innerWidth + 1 && N.scrollWidth <= N.clientWidth + 1 }; })); };
    const e = await tab('2', '1993/94'); ok(e.length === 1 && /^(Rot-Weiss|RW) E/.test(e[0].name) && /ohne Wertung – Lizenz während/.test(e[0].t) && e[0].sicht, `${art}: Tabelle 2. Liga 1993/94 ${JSON.stringify(e)}`);
    if (!SELBST) { await p.locator('#content table.ltab tbody tr', { hasText: 'ohne Wertung' }).first().scrollIntoViewIfNeeded(); await p.screenshot({ path: `docs/ligazugehoerigkeit/ohne-wertung-tabelle-${art}.png` }); }
    const n = await p.evaluate(() => Object.values(App._owIdx().byId).flat().filter(o => o.jahr === 2001 && App._archLevelOf(o.lid) === 4).map(o => o.lid)[0]);
    const f = await tab(n, '2001/02'); ok(f.length === 3, `${art}: Oberliga Nordost 2001/02 ${f.map(x => x.v + ': ' + x.t).join(' | ')}`);
    const s = await tab('2', '1992/93'); ok(!s.length, `${art}: 1992/93 ohne Hinweis`);
    // Steckbrief
    const sb = async id => { await p.evaluate(i => App.showSteckbrief(i), id); await p.waitForTimeout(500); return p.evaluate(() => { const e = document.getElementById('sb-ow'); return { t: e.innerText.replace(/\s+/g, ' ').trim(), zu: e.scrollWidth > e.clientWidth + 1 }; }); };
    const r = await sb('rotweissessen_1127'); ok(/1993\/94 · 2\. Bundesliga Lizenz während der Saison entzogen – ohne Wertung \(sportlich 9-11-18/.test(r.t) && !r.zu, `${art}: Steckbrief Essen: ${r.t}`);
    if (!SELBST) await p.locator('#sb-ow').screenshot({ path: `docs/ligazugehoerigkeit/ohne-wertung-steckbrief-${art}.png` });
    // Eintrag in der Zeile der Saison-Historie: genau 1993/94, sichtbar, Zeile nicht breiter als die Liste
    const zeile = async () => p.evaluate(async () => { const B = [...document.querySelectorAll('#sb-hist-nav button')].length || 1, L = []; for (let i = 0; i < B; i++) { App._sbHistGoto(i);
        for (const r of document.querySelectorAll('#sb-hist-list > div')) { const s = r.querySelector('.sb-strf'); if (s && /o\. W\./.test(s.textContent)) { const a = s.getBoundingClientRect(), z = r.getBoundingClientRect(); L.push({ t: r.innerText.replace(/\s+/g, ' '), tip: s.title, ok: a.width > 0 && a.right <= z.right + 1 && s.parentElement.scrollWidth <= s.parentElement.clientWidth + 1, i }); } } } if (L[0]) App._sbHistGoto(L[0].i); return L; });
    await p.waitForFunction(() => /\(\d{2,}\)/.test((document.getElementById('sb-hist-count') || {}).textContent || ''), null, { timeout: 15000 }); await p.waitForTimeout(600);
    const h = await zeile(); ok(h.length === 1 && /^1993\/94/.test(h[0].t) && h[0].ok && /Lizenz/.test(h[0].tip), `${art}: Saison-Historie ${JSON.stringify(h)}`);
    if (!SELBST) await p.locator('#sb-hist-list').screenshot({ path: `docs/ligazugehoerigkeit/ohne-wertung-historie-${art}.png` });
    const eu = await sb('hist_fa_tsceuskirchen'); ok((eu.t.match(/ohne Wertung/g) || []).length === 2, `${art}: TSC Euskirchen zwei Saisons: ${eu.t}`);
    const bay = await sb('fcbayernmuenchen_0'); ok(bay.t === '', `${art}: FC Bayern ohne Abschnitt`);
    // Ewige Tabelle: Fußnote je Filter, Archivstand vor und ab 1993/94
    const fn = await p.evaluate(async () => { App.viewArchivedSeason = null; const F = (q, st) => { localStorage.setItem('ba_ew_quelle', q); const h = App._renderEwigeTabelle('2', null, st || null); localStorage.removeItem('ba_ew_quelle'); return /1993\/94 [^<]*Essen: Lizenz/.test(h); };
        App._ewigeStand(['2'], 1993); await App._ewSt.prom; const J = y => (App._ewigeStand(['2'], y)['rotweissessen_1127'] || {}).years;
        return { b: F('b'), h: F('h'), s: F('s'), vor: F('b', '1992/93'), ab: F('b', '1993/94'), j92: J(1992), j93: J(1993), j24: J(2024), p24: App._ewigeStand(['2'], 2024)['rotweissessen_1127'].p }; });
    ok(fn.b && fn.h && !fn.s && !fn.vor && fn.ab && fn.j93 === fn.j92 + 1 && fn.j24 === 16 && fn.p24 === 562, `${art}: Ewige Tabelle ${JSON.stringify(fn)}`);
    // Simulierter Rückzug mit Annullierung erscheint ebenso
    const z = await p.evaluate(() => { const S = Engine.archive.strafen = Engine.archive.strafen || {}, alt = S['2030/31']; S['2030/31'] = [{ id: 'fcbayernmuenchen_0', lid: '1', art: 'zg', v: 'A', k: 12 }]; const h = App._sbOwHtml('fcbayernmuenchen_0'); if (alt) S['2030/31'] = alt; else delete S['2030/31']; return h.replace(/<[^>]*>/g, ' '); });
    ok(/2030\/31.*Rückzug nach dem 12\. Spiel – ohne Wertung/.test(z), `${art}: simulierter Rückzug: ${z.replace(/\s+/g, ' ')}`);
    ok(!fehler.length, `${art}: keine JS-Fehler ${fehler.slice(0, 2)}`);
}));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
