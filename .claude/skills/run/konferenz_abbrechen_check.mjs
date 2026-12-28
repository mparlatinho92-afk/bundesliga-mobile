// „Abbrechen“ in der Live-Konferenz verwirft alles, erst „Fertig“ bucht und speichert (Nutzer 26.12.2026). Je Wettbewerb (Liga, DFB-Pokal,
// Amateurpokal, Relegation, Sonder-Relegation): Stand und Speicher vor dem Öffnen = nach Abbrechen, keine Rückfrage; Abbruch am zweiten Tag
// lässt den ersten stehen; Neuladen in der Konferenz zählt nicht; danach „Fertig“ bucht.
//   node .claude/skills/run/konferenz_abbrechen_check.mjs [--selbsttest]   (index.html v0.8.248 – muss durchfallen)
import { chromium } from 'playwright';
const URL = `http://localhost:3334/${process.argv.includes('--selbsttest') ? 'index.html' : 'template.html'}`;
const b = await chromium.launch(), befund = [];
const ok = (n, bed, txt) => { console.log(`${bed ? '✓' : '✗'} ${n}: ${txt}`); if (!bed) befund.push(n); };
const page = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage(), fehler = []; let fragen = 0;
page.on('pageerror', e => fehler.push(e.message)); page.on('dialog', d => { fragen++; d.accept(); });
const bereit = () => page.waitForFunction(() => typeof Engine !== 'undefined' && Object.keys(Engine.teams || {}).length > 1000 && document.querySelector('.pokal-item'), null, { timeout: 90000 });
// Fingerabdruck: Tabellen, Ergebnisse, Pokale, Relegation, Termin, offener Spieltag, sichtbare Ergebnisliste
const stand = () => page.evaluate(() => { const sp = m => [m.hId, m.aId, m.hGoals, m.aGoals, m.winnerId];
    return JSON.stringify({ md: Engine.currentMatchday, offen: !!Engine.actionState, tag: Engine.actionState ? Engine.actionState.cursor : -1, erg: Engine.seasonResults.length, mr: Engine.matchdayResults.length,
        tab: Object.values(Engine.teams).filter(t => t.leagueId).map(t => t.stats && t.stats.pts + '/' + t.stats.p + '/' + t.stats.gf).join(), p: Engine.pokal.rounds.map(r => [r.played, r.matches.map(sp)]),
        a: Engine.amateurpokal.rounds.map(r => [r.played, r.matches.map(sp)]), s: (Engine.amateurpokal.sonder || []).map(x => x.spiele.map(sp)),
        r: Engine.relegation && Object.values(Engine.relegation.d).map(d => [d.hin || null, d.rueck || null, d.winnerId || null]) }); });
const speicher = () => page.evaluate(() => localStorage.getItem('ba_save_v66'));
const step = () => page.evaluate(() => App.nextStep()), offen = () => page.evaluate(() => !!App._conf && getComputedStyle(document.getElementById('conf-overlay')).display !== 'none');
const knopf = () => page.evaluate(() => document.getElementById('conf-close').click());
await page.goto(URL, { waitUntil: 'load', timeout: 90000 }); await bereit();
const T = await page.evaluate(() => { Engine.fastMode = true; Engine.playNextMatchday(); const K = Engine.kalender, c = App.actionCfg || App._loadActionCfg(); Object.assign(c, { on: true, depth: 4, leagues: {}, pokal: false, ama: false }); App._saveActionCfg();
    return { liga: K.liga['1'].find(t => t > 2), pokal: Engine.pokal.rounds[1].matchday, ama: Engine.amateurpokal.rounds[5].matchday, rele: K.rele.find(r => r.k === 'bl').t[0], sonder: K.sonder[0] }; });
const FALL = [['Liga', T.liga, { leagues: { 1: true } }], ['DFB-Pokal', T.pokal, { pokal: true }], ['Amateurpokal', T.ama, { ama: true }], ['Relegation', T.rele, { leagues: { 1: true } }], ['Sonder-Relegation', T.sonder, { ama: true }]].sort((x, y) => x[1] - y[1]);
for (const [name, termin, cfg] of FALL) {
    const bereitGestellt = await page.evaluate(([termin, cfg]) => { Engine.fastMode = true; while (Engine.actionState) { const d = Engine.actionState.days[Engine.actionState.cursor]; if (d && d.conf) { Engine.confPrepareDay(d); Engine.confCommitDay(); } else Engine.playActionStep(); }
        if (Engine.currentMatchday > termin - 1) return false; while (Engine.currentMatchday < termin - 1) Engine.playNextMatchday(); Engine.fastMode = false; Engine.sortTables(); Engine.saveGame();
        Object.assign(App.actionCfg, { leagues: {}, pokal: false, ama: false }, cfg); App.loadLeague('1'); App.updateStatus(); return true; }, [termin, cfg]);
    if (!bereitGestellt) { ok(name, false, 'Termin schon vorbei'); continue; }
    await page.waitForTimeout(3500);   // Archiv wird bis ~2,5 s im Hintergrund komprimiert, danach erst der Spielstand
    const s0 = await stand(), g0 = await speicher(); await step(); const auf = await offen(); await page.waitForTimeout(700); const g1 = await speicher();
    if (!auf && name === 'Sonder-Relegation') { console.log('– Sonder-Relegation: in dieser Saison keine nötig'); continue; }
    fragen = 0; await knopf(); await page.waitForTimeout(500); const s1 = await stand();
    ok(`${name} abgebrochen`, auf && s1 === s0 && g1 === g0 && await speicher() === g0 && !fragen && !await offen(), `Konferenz offen ${auf}, Stand gleich ${s1 === s0}, Speicher unberührt ${g1 === g0}, Rückfragen ${fragen}`);
    // erster Tag fertig, zweiter abgebrochen
    await step(); await page.evaluate(() => App.confSkip()); await knopf(); await page.waitForTimeout(700);
    for (let i = 0; i < 120 && await speicher() === g0; i++) await page.waitForTimeout(100);   // unter Last speichert das Spiel erst nach einigen Sekunden
    const s2 = await stand();
    ok(`${name} fertig`, s2 !== s0 && await speicher() !== g0, 'gebucht und gespeichert');
    if (JSON.parse(s2).offen) { await step(); if (await offen()) { await knopf(); ok(`${name} zweiter Tag abgebrochen`, await stand() === s2, 'erster Tag bleibt, zweiter offen'); } }
    if (name === 'Liga') { await step(); await page.waitForTimeout(700); await page.reload({ waitUntil: 'load' }); await bereit();
        const s3 = JSON.parse(await stand()), v = JSON.parse(s2); ok('Neuladen in der Konferenz', s3.erg === v.erg && s3.tab === v.tab && s3.tag === v.tag && !await page.evaluate(() => Engine.actionState && Engine.actionState.days.some(d => d.live && !d.played)), `${s3.erg} Ergebnisse wie davor`); }
}
ok('Seitenfehler', !fehler.length, fehler.join(' | ') || 'keine');
await b.close(); console.log(befund.length ? `✗ ${befund.length} Befunde` : '✓ bestanden'); process.exit(befund.length ? 1 : 0);
