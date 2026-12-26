// Sonder-Relegation am Saisonende, bedient wie vom Nutzer (26.12.2026): Reiter nennt vorher die Termine, nach dem ersten Termin
// Halbfinals ohne Finalergebnis, nach dem zweiten Endstand; Kalenderzeile „Relegation“ mit HF und F; Abschlussbericht und
// Saisonwechsel → Relegation zeigen je Sonder-Relegation eine Karte mit genau den Aufsteigern. Handy + Desktop parallel, keine Überbreite.
//   node .claude/skills/run/sonder_saisonende_check.mjs [port] [--selbsttest]   Selbsttest: ohne Termine im Kalender → muss durchfallen
import { chromium } from 'playwright';
const a = process.argv.slice(2), PORT = a.find(x => /^\d+$/.test(x)) || 3334, SELBST = a.includes('--selbsttest');
const b = await chromium.launch(), befund = [];
const geraete = { handy: { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.6 }, desktop: { viewport: { width: 1400, height: 900 } } };
await Promise.all(Object.entries(geraete).map(async ([g, opt]) => {
    const page = await (await b.newContext(opt)).newPage(), js = [], f = t => befund.push(`${g}: ${t}`);
    page.on('pageerror', e => js.push(e.message)); page.on('dialog', d => d.accept());
    await page.goto(`http://localhost:${PORT}/template.html`);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.teams && Object.keys(Engine.teams).length > 100, null, { timeout: 60000 });
    const text = () => page.evaluate(() => document.getElementById('content').innerText);
    const reiter = () => page.evaluate(() => { App.viewHistoryOffset = null; App.amateurTab = -8; App.showAmateurpokal(); });
    const breit = async wo => { const x = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (x > 1) f(`${wo} ${x}px zu breit`); };
    // Saison mit mindestens einer Sonder-Relegation suchen; vor den ersten Termin stellen
    const da = await page.evaluate(selbst => { Engine.fastMode = true;
        for (let i = 0; i < 6; i++) {
            const ges = Engine.totalMatchdays; while (Engine.currentMatchday < ges - 2) Engine.playNextMatchday();
            Engine.playNextMatchday(); const ok = (Engine.amateurpokal.sonder || []).some(s => s.spiele.length);
            if (ok) { Engine.currentMatchday--; Engine.rollbackAmateurToMatchday(Engine.currentMatchday); Engine.sortTables(); Engine.fastMode = false; if (selbst) delete Engine.kalender.sonder; return true; }
            Engine.playNextMatchday(); Engine.processSeasonTransition();
        } return false; }, SELBST);
    if (!da) return f('keine Sonder-Relegation in 6 Saisons – keine Aussage');
    await reiter(); let t = await text();
    if (!/Halbfinale Sa .*Finale Sa /.test(t)) f('Termine fehlen vor dem Halbfinale');
    const paar = () => page.evaluate(() => (Engine.amateurpokal.sonder || []).flatMap(s => s.spiele.map(m => [Engine.teams[m.hId].name, Engine.teams[m.aId].name])));
    const angesetzt = await paar();
    if (!angesetzt.length || !/(HALBFINALE|FINALE) · Sa /.test(t)) f('keine Ansetzungen vor dem Halbfinale');
    angesetzt.flat().forEach(x => { if (!t.includes(x)) f(`Ansetzung ohne ${x}`); });
    await page.evaluate(() => { App._amaStandAn = true; App._amaSonderSet('end'); });
    if (!/Halbfinale ist noch nicht gespielt/.test(await text())) f('Endstand vor dem Halbfinale falsch');
    await page.evaluate(() => { App._amaSonderSet('f'); }); if (/Aufstieg ohne Spiel/.test(await text()) && angesetzt.length) f('Finale vor dem Halbfinale als unnötig bezeichnet');
    await page.evaluate(() => { App._amaStandAn = false; }); await reiter();
    await breit('Vorschau'); await page.screenshot({ path: `docs/ewige-mobil/sonder-saisonende-${g}-1vorher.png` });
    await page.evaluate(() => { App._nextStepKern(); });
    t = await text();
    if (/Bisher steht fest/.test(t) || !/TEILNEHMER/.test(t)) f('nach dem ersten Termin kein Feld');
    await page.evaluate(() => { App._amaStandAn = true; App._amaSonderSet('end'); }); t = await text();
    if (!/noch nicht gespielt/.test(t)) f('Endstand nennt das offene Finale nicht');
    // Kalender
    const kal = await page.evaluate(() => { App._kalOffen = true; App._kalRender(); const r = document.querySelector('tr[data-c="rele"]'); const z = r ? [...r.querySelectorAll('td span')].map(x => x.textContent).filter(Boolean).join(' ') : ''; App._kalZu(); return z; });
    if (!/HF F$/.test(kal)) f(`Kalenderzeile „${kal}“ ohne HF F`);
    // Neuladen zwischen Halbfinale und Finale: Feld und Plan bleiben
    const stand = () => page.evaluate(() => JSON.stringify([Engine.currentMatchday, Engine.amateurpokal.sonder, Engine.amateurpokal.sonderPlan]));
    const vor = await stand();
    await page.evaluate(() => Engine.saveGame()); await page.waitForTimeout(1500); await page.reload();
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.teams && Object.keys(Engine.teams).length > 100 && Engine.currentMatchday > 0, null, { timeout: 60000 });
    if (await stand() !== vor) f('Neuladen verändert die Sonder-Relegation');
    await page.evaluate(() => { App.viewHistoryOffset = null; App._nextStepKern(); });
    // Rückgängig nimmt nur das Finale zurück, danach weiter
    await page.evaluate(() => App.undoLastMatchday()); await page.waitForTimeout(300);
    if (await stand() !== vor) f('Rückgängig stellt den Stand vor dem Finale nicht her');
    await page.evaluate(() => { App._nextStepKern(); App._amaStandAn = true; });
    await reiter(); await page.evaluate(() => App._amaSonderSet('end')); await breit('Endstand');
    const soll = await page.evaluate(() => (Engine.amateurpokal.sonder || []).map(s => s.auf.map(id => Engine.teams[id].name)));
    t = await text(); soll.flat().forEach(x => { if (!t.includes(x)) f(`Reiter ohne Aufsteiger ${x}`); });
    await page.screenshot({ path: `docs/ewige-mobil/sonder-saisonende-${g}-2endstand.png` });
    if (!soll.length) f('nichts gespielt');
    // Weg je Finalist: Runde und Gegner im Amateurpokal, dazu der Halbfinalgegner – aus den Daten, nicht aus der Anzeige
    const wege = await page.evaluate(() => (Engine.amateurpokal.sonder || []).map(s => { const nm = id => (Engine.teams[id] || {}).name, E = s.spiele.filter(m => s.frei > 1 || m.r === 'Finale');
        return E.flatMap(m => [m.hId, m.aId]).flatMap(id => { const c = s.kand.find(x => x.id === id), h = s.spiele.find(m => !E.includes(m) && (m.hId === id || m.aId === id));
            return [c.r ? `Amateurpokal bis ${c.r}: ${c.e}` : 'Ohne Spiel im Amateurpokal', c.g && `gegen ${nm(c.g)}`, h && `Halbfinale: ${h.hId === id ? h.hGoals + ':' + h.aGoals : h.aGoals + ':' + h.hGoals}`, h && `gegen ${nm(h.hId === id ? h.aId : h.hId)}`].filter(Boolean); }); }));
    if (!wege.flat().some(x => /^Halbfinale/.test(x))) f('kein Halbfinale zum Prüfen – keine Aussage');
    const bericht = sel => page.evaluate(s => { const w = document.querySelector(s), k = w ? [...w.querySelectorAll('.rele-sonder ~ .rele-k')] : [];
        return { k: k.map(x => x.innerText), ue: k.filter(x => x.scrollWidth > x.clientWidth + 1).length }; }, sel);
    const pruef = (wo, r) => { if (r.k.length !== soll.length) f(`${wo}: ${r.k.length} Karten statt ${soll.length}`); if (r.ue) f(`${wo}: ${r.ue} Karten zu breit`);
        wege.forEach((w, i) => w.forEach(x => { if (!(r.k[i] || '').includes(x)) f(`${wo} Karte ${i + 1} ohne „${x}“`); }));
        soll.forEach((n, i) => n.forEach(x => { if (!r.k.some(y => new RegExp('steig(t|en) auf').test(y) && y.includes(x))) f(`${wo} ohne Aufsteiger ${x}`); })); };
    await page.evaluate(() => App.showSeasonEnd()); await page.waitForTimeout(300);
    pruef('Abschlussbericht', await bericht('#view-rele')); await breit('Bericht');
    await page.evaluate(() => document.querySelector('.rele-sonder')?.scrollIntoView()); await page.screenshot({ path: `docs/ewige-mobil/sonder-saisonende-${g}-3bericht.png` });
    await page.evaluate(() => { document.getElementById('modal-body').innerHTML = '<div id="probe">' + App._swHtml(null, 'rel') + '</div>'; }); pruef('Saisonwechsel', await bericht('#probe'));
    if (js.length) f('JS ' + [...new Set(js)].join(' / '));
    console.log(`${g}: ${soll.length} Sonder-Relegationen, Kalender „${kal}“`);
}));
console.log(befund.length ? 'BEFUND:\n  ' + befund.join('\n  ') : 'Bestanden');
await b.close(); process.exit(befund.length ? 1 : 0);
