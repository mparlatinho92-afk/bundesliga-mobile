// Zweite weicht der Ersten (Nutzer 26.12.2026): Hinweis in der Tabelle der abgeschlossenen Saison und im Steckbrief, Handy + Desktop.
// Die Lage wird gestellt: der Letzte der 2. BL ist die Erste eines Mittelfeldvereins der 3. Liga.
//   node .claude/skills/run/reserve_weicht_ui_check.mjs [port] [--selbsttest]   Selbsttest: ohne Eintrag in archive.strafen → muss durchfallen
import { chromium } from 'playwright';
const a = process.argv.slice(2), PORT = a.find(x => /^\d+$/.test(x)) || 3334, SELBST = a.includes('--selbsttest');
const b = await chromium.launch(), befund = [];
await Promise.all([['handy', { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['desktop', { viewport: { width: 1400, height: 1000 } }]].map(async ([g, o]) => {
    const p = await (await b.newContext(o)).newPage(), f = t => befund.push(`${g}: ${t}`); p.on('pageerror', e => f('JS ' + e.message)); p.on('dialog', d => d.accept());
    await p.goto(`http://localhost:${PORT}/template.html`); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.teams && Object.keys(Engine.teams).length > 100);
    const id = await p.evaluate(selbst => { Engine.fastMode = true; Engine.simulateFullSeason(); const s = (l, i) => Object.values(Engine.teams).filter(t => t.leagueId === l).sort((x, y) => x.rank - y.rank)[i];
        const P = s('2', 17), R = s('3', 8); R.isReserve = true; R.parentId = P.id; Engine._vereinIdx = null; Engine.processSeasonTransition(); Engine.fastMode = false;
        if (selbst) Engine.archive.strafen = {};
        App.viewHistoryOffset = 0; App.activeLeague = '3'; App.loadLeague('3'); return R.id; }, SELBST);
    await p.waitForTimeout(300);
    const zeile = await p.evaluate(id => { const r = [...document.querySelectorAll('.ltab tbody tr')].find(x => x.innerHTML.includes(`'${id}'`)); if (!r) return null; r.scrollIntoView({ block: 'center' }); return { k: r.className, t: r.textContent, h: r.innerHTML }; }, id);
    if (!zeile || !/row-fix-down/.test(zeile.k) || !/↘ (weicht der Ersten: )?/.test(zeile.t) || !zeile.h.includes('weicht der Ersten')) f('Tabelle ohne Hinweis');
    const rot = await p.evaluate(() => document.querySelectorAll('.ltab tbody tr.row-fix-down').length); if (rot !== 4) f(`${rot} Absteiger markiert statt 4`);
    const quer = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (quer > 1) f(`${quer}px zu breit`);
    await p.screenshot({ path: `docs/ewige-mobil/reserve-weicht-${g}.png` });
    await p.evaluate(id => App.showSteckbrief(id), id); await p.waitForTimeout(500);
    if (!await p.evaluate(() => [...document.querySelectorAll('.sb-strf')].some(x => /weicht der Ersten/.test(x.textContent)))) f('Steckbrief ohne Hinweis');
}));
console.log(befund.length ? 'BEFUND:\n  ' + befund.join('\n  ') : 'Bestanden'); await b.close(); process.exit(befund.length ? 1 : 0);
