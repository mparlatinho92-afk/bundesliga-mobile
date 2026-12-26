// „NEU“ am DFB-Pokal verschwindet beim Öffnen – auch beim Blättern in einer früheren Saison (Nutzer 26.12.2026) – und bleibt nach dem
// Neuladen weg. Dazu 3. Liga: am Saisonende genau vier Absteiger markiert, der 16. ohne Zone. Desktop + Handy.
//   node .claude/skills/run/neu_badge_check.mjs [Desktop|Handy] [--selbsttest]   (Selbsttest: index.html v0.8.247 – muss durchfallen)
import { chromium } from 'playwright';
const SELBST = process.argv.includes('--selbsttest'), NUR = process.argv.find(a => a === 'Desktop' || a === 'Handy');
const URL = `http://localhost:3334/${SELBST ? 'index.html' : 'template.html'}`;
const b = await chromium.launch(), befund = [];
const ok = (n, bed, txt) => { console.log(`${bed ? '✓' : '✗'} ${n}: ${txt}`); if (!bed) befund.push(n); };
for (const [name, opt] of [['Desktop', { viewport: { width: 1300, height: 900 } }], ['Handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
    if (NUR && NUR !== name) continue;
    const page = await (await b.newContext(opt)).newPage(), fehler = [];
    page.on('pageerror', e => fehler.push(e.message)); page.on('dialog', d => d.accept());
    const bereit = () => page.waitForFunction(() => typeof Engine !== 'undefined' && Object.keys(Engine.teams || {}).length > 1000, null, { timeout: 90000 });
    const badge = () => page.evaluate(() => document.querySelectorAll('.pokal-badge').length);
    const oeffnen = () => page.evaluate(() => document.querySelector('.pokal-item').click());
    const runde = () => page.evaluate(() => { for (let k = 0; k < 40 && !Engine.pokal?.hasNewResults; k++) Engine.playNextMatchday(); App.loadLeague('1'); });
    await page.goto(URL, { waitUntil: 'load', timeout: 90000 }); await bereit();
    await runde(); const v1 = await badge(); await oeffnen();
    ok(`${name} laufende Saison`, v1 === 1 && await badge() === 0, 'NEU da, nach dem Öffnen weg');
    const dritte = await page.evaluate(() => { Engine.simulateFullSeason(); App.zonesCache = null; App.tableView = 'gesamt'; App.loadLeague('3');
        const z = [...document.querySelectorAll('#content tr')].filter(r => /row-(fix|var)-down/.test(r.className)); return z.map(r => r.className.match(/row-\w+-down/)[0]); });
    ok(`${name} 3. Liga`, dritte.length === 4 && dritte.every(c => c === 'row-fix-down'), `Absteiger markiert: ${dritte.join(', ')}`);
    await page.evaluate(() => Engine.processSeasonTransition());
    await runde(); await page.evaluate(() => App._gotoSeason(Engine.history[0].year, 'hist', 0));
    const v2 = await badge(); await oeffnen();
    ok(`${name} frühere Saison`, v2 === 1 && await badge() === 0, 'NEU da, nach dem Öffnen weg');
    await page.waitForTimeout(2500); await page.reload({ waitUntil: 'load' }); await bereit();
    ok(`${name} nach Neuladen`, await badge() === 0, 'bleibt weg');
    ok(`${name} Seitenfehler`, !fehler.length, fehler.join(' | ') || 'keine');
}
await b.close();
console.log(befund.length ? `✗ ${befund.length} Befunde` : '✓ bestanden'); process.exit(befund.length ? 1 : 0);
