// Saison gespielt, Wechsel steht noch aus: Die Ligatabelle zeigt genau die Vereine als Auf-/Absteiger, die danach wirklich wechseln, und später im
// Rückblick dasselbe (Nutzer 29.12.2026). Alle Ligen, zwei Saisons; dazu Pyramide, Verlauf, Quer-Scrollen am Handy.
//   Server auf 3334; node .claude/skills/run/saisonplan_ui_check.mjs [--kaputt]   Gegenprobe: ohne Engine.saisonPlan → muss durchfallen   BILDER=<ordner>
import { chromium } from 'playwright';
const kaputt = process.argv.includes('--kaputt'), b = await chromium.launch(); let schlecht = 0;
const ok = (n, x, d) => { console.log(`${x ? '✓' : '✗'} ${n}: ${d}`); if (!x) schlecht++; };
await Promise.all([['Desktop', { viewport: { width: 1300, height: 900 } }], ['Handy', { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([name, opt]) => {
    const p = await (await b.newContext(opt)).newPage(), fehler = []; p.on('dialog', d => d.accept()); p.on('pageerror', e => fehler.push(e.message));
    await p.goto('http://localhost:3334/template.html'); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
    if (kaputt) await p.evaluate(() => { Engine.saisonPlan = () => null; });
    for (let s = 1; s <= 2; s++) {
        const vor = await p.evaluate(() => { Engine.simulateFullSeason(); App.viewHistoryOffset = null; App.viewArchivedSeason = null; App.matchdayViewIdx = null; App.tsView = null; App.zonesCache = null; App.tableView = 'gesamt';
            window.__lies = () => [...document.querySelectorAll('#content table.ltab tbody tr')].map(r => { const x = /showSteckbrief\('([^']+)'\)/.exec(r.innerHTML), a = r.querySelector('.itxt'); return x && [x[1], r.classList.contains('row-fix-up') ? 'auf' : r.classList.contains('row-fix-down') ? 'ab' : r.classList.contains('row-var-down') && !r.dataset.rele ? '▽' : '', a ? a.textContent.trim() : '']; }).filter(Boolean);
            const o = {}; for (const l in Engine.leagues) { App.loadLeague(l); o[l] = __lies(); } return o; });
        if (process.env.BILDER && s === 1) { await p.evaluate(() => App.loadLeague('5-9')); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('#content table.ltab').scrollIntoView()); await p.screenshot({ path: `${process.env.BILDER}/plan_${name}.png` }); }
        const pyr = s > 1 ? null : await p.evaluate(async () => { App.showPyramide(Engine.getFormattedSeason()); const J = Engine.getFormattedSeason(), da = () => { const k = ((App._pyrDaten || {}).knoten || []).filter(x => !x.ghost && x.teams && Engine.leagues[x.lid]); return k; };
            for (let i = 0; i < 100 && !(App.pyrJahr === J && da().length >= 70); i++) await new Promise(r => setTimeout(r, 100));
            return Object.fromEntries(da().flatMap(k => k.teams.map(t => [t.id, t.z]))); });
        const fie = await p.evaluate(() => { const l = '5-9', T = Object.values(Engine.teams).filter(t => t.leagueId === l).sort((a, b) => a.rank - b.rank), n = T.length, x = App._fieberSvg({ lid: l, n, rang: {}, maxMd: 0, total: 30, sel: [], teams: T, kompakt: true });
            const P = Engine.saisonPlan(); return [(x.match(/opacity="0.13"/g) || []).length, P ? T.filter(t => (P.ziel[t.id] ? Engine.leagues[P.ziel[t.id]].level : 99) !== 5).length : -1]; }).catch(e => ['Fehler ' + e.message.slice(0, 80), 0]);
        const breit = await p.evaluate(() => { App.loadLeague('4-5'); return document.documentElement.scrollWidth - innerWidth; });
        const nach = await p.evaluate(() => { const alt = {}, y = {}; Object.values(Engine.teams).forEach(t => { if (t.leagueId) alt[t.id] = t.leagueId; }); Engine.processSeasonTransition();
            const lv = l => l ? Engine.leagues[l].level : 99; for (const id in alt) { const n = Engine.teams[id].leagueId || null; y[id] = lv(n) < lv(alt[id]) ? 'auf' : lv(n) > lv(alt[id]) ? 'ab' : ''; }
            App.zonesCache = null; App.viewHistoryOffset = Engine.history.length - 1; const o = {}; for (const l in Engine.leagues) { App.loadLeague(l); o[l] = __lies(); } App.viewHistoryOffset = null; App.loadLeague('4-2'); return { y, o }; });
        const f = [], u = []; let n = 0, bew = 0;
        for (const l in vor) { vor[l].forEach(([id, z]) => { n++; if (nach.y[id]) bew++; const quer = z && !nach.y[id]; if (z !== nach.y[id] && !quer || z === '▽') f.push(`${l} ${id}: zeigt „${z}“, wird „${nach.y[id]}“`); });
            const r = new Map(nach.o[l].map(x => [x[0], x])); vor[l].forEach(([id, z, t]) => { const q = r.get(id); if (q && z !== q[1] || q && z && t !== q[2]) u.push(`${l} ${id}: „${t}“ ≠ „${q[2]}“`); }); }
        ok(`${name} Saison ${s} Tabelle`, n > 900 && bew > 60 && !f.length, `${n} Vereine, ${bew} wechseln die Ebene, falsch ${f.length}${f.length ? ' – ' + f.slice(0, 4).join(' | ') : ''}`);
        if (pyr) { const x = Object.keys(pyr).filter(id => nach.y[id] !== undefined && pyr[id] !== ({ auf: 'up', ab: 'down', '': '' })[nach.y[id]]); ok(`${name} Pyramide`, Object.keys(pyr).length > 900 && !x.length, `${Object.keys(pyr).length} Vereine, falsch ${x.length} ${x.slice(0, 4).join()}`); }
        ok(`${name} Saison ${s} Verlauf`, fie[0] === fie[1], `${fie[0]} Bänder, ${fie[1]} Wechsel`);
        ok(`${name} Saison ${s} Rückblick gleich`, !u.length, `${u.length} Unterschiede${u.length ? ' – ' + u.slice(0, 4).join(' | ') : ''}`);
        ok(`${name} Saison ${s} Breite`, breit <= 0, `${breit}px Überstand`);
    }
    ok(`${name} Skriptfehler`, !fehler.length, fehler.slice(0, 3).join(' | ') || 'keine');
}));
await b.close(); console.log(schlecht ? `BEFUND (${schlecht})` : 'Bestanden'); process.exit(schlecht ? 1 : 0);
