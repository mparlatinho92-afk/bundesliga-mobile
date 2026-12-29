// Action-Modus am Saisonende in der Oberfläche (Nutzer 26.12.2026): Relegation im Spiel-Feed mit Halbzeitstand und Anstoß, Live-Konferenz
// mit eigener Überschrift, Sonder-Relegation im Reiter des Amateurpokals, Termine in der Kalenderzeile der beteiligten Ligen,
// Neuladen mitten im Spiel. Bilder docs/relegation/action_*.png.
//   node .claude/skills/run/action_ko_ui_check.mjs [Desktop|Handy] [--selbsttest]   (index.html v0.8.247.1 – muss durchfallen)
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
    const bild = n => page.screenshot({ path: `docs/relegation/action_${n}_${name}.png` });
    await page.goto(URL, { waitUntil: 'load', timeout: 90000 }); await bereit();
    // Einstellungen
    await page.evaluate(() => App.openActionSettings()); const modal = await page.evaluate(() => document.body.innerText);
    ok(`${name} Einstellung`, modal.includes('Amateurpokal und Sonder-Relegation'), 'Kästchen Sonder-Relegation'); await bild('einstellung');
    await page.reload({ waitUntil: 'load' }); await bereit();
    const r = await page.evaluate(() => { const T = Engine.kalender.rele.find(x => x.k === 'bl').t;
        Engine.fastMode = true; while (Engine.currentMatchday < T[0] - 1) Engine.playNextMatchday(); Engine.fastMode = false; Engine.sortTables(); Engine.saveGame();
        const c = App.actionCfg || App._loadActionCfg(); c.on = true; c.depth = 3; c.ama = true; c.leagues = { 1: true, 2: true, 3: true }; App._saveActionCfg(); App.loadLeague('1'); return T; });
    // Hinspiel mit Halbzeit
    await klick(); let t = await text('#content');
    ok(`${name} Halbzeit`, /⏱ 1\. Halbzeit · Hinspiel · Do [^\n]*20:30 Uhr/.test(t), (t.match(/[^\n]*Hinspiel[^\n]*/) || ['–'])[0]); await bild('halbzeit');
    ok(`${name} Kopfzeile`, (await text('#season-info')).includes('Donnerstag') || (await text('#season-info')).includes('Do 20:30'), await text('#season-info'));
    const vor = await page.evaluate(() => JSON.stringify(Engine.actionLive && Engine.actionLive.live && Engine.actionLive.live[0] && Engine.actionLive.live[0].s1 + ':' + Engine.actionLive.live[0].s2));
    await page.waitForTimeout(800); await page.reload({ waitUntil: 'load' }); await bereit(); t = await text('#content');
    ok(`${name} Neuladen in der Halbzeit`, /⏱ 1\. Halbzeit · Hinspiel/.test(t), 'Zwischenstand noch da');
    await klick(); const nach = await page.evaluate(() => { const d = (Engine.relegation || { d: {} }).d.bl; return d && d.hin ? JSON.stringify(d.hin.s1 + ':' + d.hin.s2) : null; });
    ok(`${name} Endstand`, vor && vor === nach && !(await text('#content')).includes('⏱'), `${vor} → ${nach}`);
    // bis zum Rückspiel, dort Live-Konferenz
    await page.evaluate(T => { while (Engine.currentMatchday < T[1] - 1 || Engine.actionState) { if (!Engine.actionState) Engine.startActionMatchday(App.actionCfg); else Engine.playActionStep(); } App.actionCfg.depth = 4; App._saveActionCfg(); App.loadLeague('1'); }, r);
    await klick(); await page.waitForTimeout(1500);
    const konf = await text('#conf-overlay');
    ok(`${name} Konferenz`, /Relegation Bundesliga · Rückspiel \(Hinspiel \d+:\d+\)/.test(konf) && /Montag \(Relegation\)/.test(konf), konf.split('\n').slice(0, 14).join(' | ').slice(0, 200)); await bild('konferenz');
    await page.evaluate(() => { if (App._conf) { App.confSkip(); App.closeConference(); } }); t = await text('#content');
    ok(`${name} Gesamt`, /Gesamt .* → /.test(t), (t.match(/Gesamt [^\n]*→[^\n]*/) || ['–'])[0]);
    // Sonder-Relegation: Feld vorgeben, falls die Saison keine hat
    const so = await page.evaluate(() => { const T = Engine.kalender.sonder; App.actionCfg.depth = 3;
        while (Engine.currentMatchday < T[0] - 1 || Engine.actionState) { if (!Engine.actionState) Engine.startActionMatchday(App.actionCfg); else if (Engine.actionState.days[Engine.actionState.cursor]?.conf) { Engine.confPrepareDay(Engine.actionState.days[Engine.actionState.cursor]); Engine.confCommitDay(); } else Engine.playActionStep(); }
        const A = Engine.amateurpokal; if (!A.sonder.length) { const weg = A.promoted.map(id => Engine.teams[id]); A.sonder.push(Object.assign(Engine._sonderFeld('6-1', 1, A, weg), { ausl: [], ap: 0 })); }
        const lid = A.sonder.find(x => x.spiele.some(m => m.r === 'Halbfinale'))?.lid; App.amateurTab = -8; App.showAmateurpokal(); return lid; });
    await klick(); t = await text('#content');
    ok(`${name} Sonder-Relegation Halbzeit`, /1\. Halbzeit/.test(t) && /HALBFINALE · Sa [^\n]*15:00 Uhr/i.test(t), (t.match(/HALBFINALE ·[^\n]*/i) || ['–'])[0]); await bild('sonder');
    // Kalender: H und R in der Zeile der Bundesliga, HF in der Bodenliga, nichts in einer unbeteiligten Liga
    const kal = await page.evaluate(lid => { const z = l => { App.activeLeague = l; App._kalOffen = false; App.kalToggle({ stopPropagation() {} });
            const x = [...document.querySelectorAll(`#kal-panel tr[data-l="${l}"] td.kal-cup span`)].map(e => e.innerText).join(','); return x; };
        const o = { bl: z('1'), zl: z('2'), boden: lid && z(lid), ol: z('5-10') }; App._kalOffen = false; App.activeLeague = '1'; App.kalToggle({ stopPropagation() {} });
        const box = document.getElementById('kal-box'); box.scrollLeft = box.scrollWidth; return o; }, so);
    ok(`${name} Kalender`, kal.bl === 'H,R' && kal.zl === 'H,H,R,R' && /(^|,)HF/.test(kal.boden || '') && kal.ol === '', JSON.stringify(kal)); await bild('kalender');
    const breit = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const titel = await page.evaluate(() => { App._kalOffen && App.kalToggle({ stopPropagation() {} }); App.showAmateurpokal(); const e = document.querySelector('#league-title .lt-name'); return e.clientWidth; });
    ok(`${name} Titel in der Kopfzeile`, titel >= 80, `${titel} px`);
    ok(`${name} Breite`, breit <= 0, `Überstand ${breit} px`);
    ok(`${name} Seitenfehler`, !fehler.length, fehler.join(' | ') || 'keine');
}
await b.close();
console.log(befund.length ? `✗ ${befund.length} Befunde` : '✓ bestanden'); process.exit(befund.length ? 1 : 0);
