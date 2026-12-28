// Amateurpokal im Action-Modus in der Oberfläche (Nutzer 26.12.2026): Klick für Klick je Anstoßzeit, Halbzeitstand und Live-Konferenz ab
// dem Achtelfinale, Reiter springt auf die gespielte Runde, Neuladen in der Halbzeit. Bilder docs/relegation/ama_*.png.
//   node .claude/skills/run/action_amateur_ui_check.mjs [Desktop|Handy] [--selbsttest]   (index.html v0.8.248 – muss durchfallen)
import { chromium } from 'playwright';
const SELBST = process.argv.includes('--selbsttest'), NUR = process.argv.find(a => a === 'Desktop' || a === 'Handy');
const URL = `http://localhost:3334/${SELBST ? 'index.html' : 'template.html'}`;
const b = await chromium.launch(), befund = [];
const ok = (n, bed, txt) => { console.log(`${bed ? '✓' : '✗'} ${n}: ${txt}`); if (!bed) befund.push(n); };
for (const [name, opt] of [['Desktop', { viewport: { width: 1300, height: 900 } }], ['Handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
    if (NUR && NUR !== name) continue;
    const page = await (await b.newContext(opt)).newPage(), fehler = [];
    page.on('pageerror', e => fehler.push(e.message)); page.on('dialog', d => d.accept());
    const bereit = () => page.waitForFunction(() => typeof Engine !== 'undefined' && Object.keys(Engine.teams || {}).length > 1000 && document.querySelector('.pokal-item'), null, { timeout: 90000 });
    const text = sel => page.evaluate(s => (document.querySelector(s) || {}).innerText || '', sel);
    const klick = () => page.evaluate(() => { App.nextStep(); });
    const bild = n => page.screenshot({ path: `docs/relegation/ama_${n}_${name}.png` });
    const vor = (ri, depth) => page.evaluate(([ri, depth]) => { Engine._cupFaelltAus = () => null; /* Absagen: pokal_ausfall_ui_check */ Engine.fastMode = true; if (!Engine.amateurpokal) Engine.playNextMatchday(); const T = Engine.amateurpokal.rounds[ri].matchday;
        while (Engine.currentMatchday < T - 1) Engine.playNextMatchday(); Engine.fastMode = false; Engine.sortTables(); Engine.saveGame();
        const c = App.actionCfg || App._loadActionCfg(); c.on = true; c.depth = depth; c.ama = true; c.leagues = {}; c.pokal = false; App._saveActionCfg(); App.amateurTab = -1; App.showAmateurpokal(); App.updateStatus(); }, [ri, depth]);
    const zeilen = () => page.evaluate(() => { const z = [...document.querySelectorAll('#content .pokal-matches .pm-score')].map(e => e.innerText).filter(Boolean); return { alle: z.length, da: z.filter(x => /\d/.test(x)).length }; });
    await page.goto(URL, { waitUntil: 'load', timeout: 90000 }); await bereit();
    await page.evaluate(() => { (App.actionCfg || App._loadActionCfg()).depth = 4; App.openActionSettings(); });
    ok(`${name} Einstellung`, (await page.evaluate(() => document.body.innerText)).includes('ab dem Achtelfinale'), 'Kästchen mit Hinweis'); await bild('einstellung');
    await page.evaluate(() => { document.getElementById('modal').style.display = 'none'; });
    await vor(1, 2); await klick(); const z1 = await zeilen(), tab = await page.evaluate(() => App.amateurTab); await klick(); const z2 = await zeilen();
    ok(`${name} 1. Runde nach Uhrzeit`, tab === 1 && z1.alle === 128 && z1.da > 0 && z2.da > z1.da && z2.da < 128, `Reiter ${tab}, ${z1.da} → ${z2.da} von ${z1.alle} Ergebnissen`); await bild('runde1');
    ok(`${name} Kopfzeile`, /\d\d:\d\d \(Amateurpokal\)/.test(await text('#season-info')), await text('#season-info'));
    await page.evaluate(() => { while (Engine.actionState) Engine.playActionStep(); });
    await vor(5, 3); await klick(); const t = await text('#content'), hz = () => page.evaluate(() => [...document.querySelectorAll('#content .pokal-match')].map(e => e.innerText.replace(/\s+/g, ' ')).filter(x => /1\. Halbzeit/.test(x)).join(' | ')), vorher = await hz();
    ok(`${name} Achtelfinale Halbzeit`, /1\. Halbzeit/.test(t) && await page.evaluate(() => App.amateurTab) === 5, (t.match(/\d+ : \d+\s*\n?1\. Halbzeit/) || ['–'])[0].replace(/\n/g, ' ')); await bild('halbzeit');
    await page.waitForTimeout(800); await page.reload({ waitUntil: 'load' }); await bereit(); await page.evaluate(() => { App.amateurTab = 5; App.showAmateurpokal(); });
    ok(`${name} Neuladen in der Halbzeit`, vorher && await hz() === vorher, `vorher „${vorher.slice(0, 90)}“, nachher „${(await hz()).slice(0, 90)}“`);
    await page.evaluate(() => { while (Engine.actionState) Engine.playActionStep(); });
    await vor(6, 4); await klick(); await page.waitForTimeout(1200); const k = await text('#conf-overlay');
    ok(`${name} Konferenz`, /Amateurpokal · Viertelfinale/.test(k), k.split('\n').slice(0, 12).join(' | ').slice(0, 160)); await bild('konferenz');
    await page.evaluate(() => { while (App._conf) { App.confSkip(); App.closeConference(); if (Engine.actionState) App.nextStep(); } });
    const z6 = await zeilen(); ok(`${name} nach der Konferenz`, z6.alle === 4 && z6.da === 4 && await page.evaluate(() => App.amateurTab) === 6, `${z6.da} von ${z6.alle} Ergebnissen`);
    ok(`${name} Breite`, await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'kein Überstand');
    ok(`${name} Seitenfehler`, !fehler.length, fehler.join(' | ') || 'keine');
}
await b.close();
console.log(befund.length ? `✗ ${befund.length} Befunde` : '✓ bestanden'); process.exit(befund.length ? 1 : 0);
