// Browser-Prüfung Ausfälle und Ausweichstadien in den Pokalen (docs/SPIELAUSFALL.md): graue Absage am alten Termin, Nachholspiel am neuen, Runde
// bleibt so lange offen, Neuladen und Rückgängig ändern nichts, Kalender zeigt N. Desktop + Handy, Bilder nach docs/spielausfall/.
//   HIST_URL=… node .claude/skills/run/pokal_ausfall_ui_check.mjs [--selbsttest]   Selbsttest: Zusatzzeilen aus → MUSS durchfallen
import { chromium } from 'playwright';
import * as fs from 'node:fs';
const URL = process.env.HIST_URL || 'http://localhost:3334/template.html', SELBST = process.argv.includes('--selbsttest');
fs.mkdirSync('docs/spielausfall', { recursive: true });
const b = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), bef = []; let n = 0;
await Promise.all([['desktop', { viewport: { width: 1280, height: 860 } }], ['handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([name, o]) => {
    const p = await (await b.newContext(o)).newPage(); p.on('pageerror', e => bef.push(name + ' JS ' + e.message)); p.on('dialog', d => d.accept());
    const bereit = async () => { await p.waitForFunction(() => typeof App !== 'undefined' && App.activeLeague && document.querySelectorAll('#league-list .league-item').length > 3, null, { timeout: 60000 }); await p.waitForTimeout(500);
        if (SELBST) await p.evaluate(() => { App._cupAbsageZeile = () => ''; App._cupZusatz = () => ''; App._cupNachTermine = () => ({}); }); };
    const pr = (was, ok, info) => { n++; if (!ok) bef.push(`${name}: ${was} ${JSON.stringify(info === undefined ? '' : info).slice(0, 260)}`); };
    const bild = f => SELBST ? null : p.screenshot({ path: `docs/spielausfall/${f}_${name}.png` });
    await p.goto(URL); await bereit();
    await p.evaluate(() => { Engine.resetSeason(); Engine.seasonSeed = 20261228; Engine.generateSchedule(); Engine.pokal = null; Engine.amateurpokal = null; Engine.saveGame(); });
    // Ausweichstadion 1. Runde, vor dem Anpfiff sichtbar
    await p.evaluate(() => { Engine.playNextMatchday(); App.showPokal(); App.switchPokalTab(0); }); await p.waitForTimeout(300);
    const ort = await p.evaluate(() => ({ soll: Engine.pokal.rounds[0].matches.filter(m => Engine.pokalOrt(0, m)).length, ist: [...document.querySelectorAll('.pokal-matches .res-nh')].filter(e => /🏟/.test(e.innerText)).length }));
    pr('Ausweichstadien 1. Runde', ort.soll > 0 && ort.soll === ort.ist, ort);
    await p.evaluate(() => { const e = [...document.querySelectorAll('.res-nh')].find(x => /🏟/.test(x.innerText)); if (e) e.scrollIntoView({ block: 'center' }); }); await bild('pokal_ausweich');
    // ein Achtelfinale und zwei Partien der 3. Runde (Amateurpokal) sicher absagen, alles Übrige würfelt die Engine
    await p.evaluate(() => { const o = Engine._cupFaelltAus; Engine._cupFaelltAus = function (art, ri, m, t) { const P = art === 'dfb' ? this.pokal : this.amateurpokal, i = P.rounds[ri].matches.indexOf(m);
        return !m.vl && (art === 'dfb' ? ri === 2 && i === 1 : ri === 3 && i < 2) ? 'wetter' : ri >= 4 || art === 'dfb' ? null : o.call(this, art, ri, m, t); }; });
    for (const [art, ri, zeig] of [['ama', 3, 'showAmateurpokal'], ['dfb', 2, 'showPokal']]) {
        const x = await p.evaluate(([art, ri, zeig]) => { const P = () => art === 'dfb' ? Engine.pokal : Engine.amateurpokal; Engine.fastMode = true;
            while (Engine.currentMatchday < P().rounds[ri].matchday) Engine.playNextMatchday(); Engine.fastMode = false; Engine.sortTables(); Engine.saveGame();
            App[zeig](); art === 'dfb' ? App.switchPokalTab(ri) : App.switchAmateurTab(ri);
            const r = P().rounds[ri], a = r.matches.filter(m => m.vl); return { n: a.length, offen: a.filter(m => !m.winnerId).length, played: r.played, nach: a.length ? Math.max(...a.map(m => m.vl[0].n)) : 0, vl: JSON.stringify(r.matches.map(m => m.vl || 0)) }; }, [art, ri, zeig]);
        await p.waitForTimeout(300);
        const s = await p.evaluate(() => ({ abs: document.querySelectorAll('.pm-abs').length, txt: [...document.querySelectorAll('.pm-abs')].map(e => e.innerText.replace(/\s+/g, ' ')).join(' | '), nach: [...document.querySelectorAll('.pm-mit:not(.pm-abs) .res-nh, .pm-wrap .res-nh')].filter(e => /Nachholspiel/.test(e.innerText)).length, breit: document.documentElement.scrollWidth - innerWidth, status: (document.querySelector('.pm-status') || {}).innerText }));
        pr(art + ': Absage an ihrem Termin', x.n > 0 && x.offen === x.n && s.abs === x.n && /unbespielbar|verlegt/.test(s.txt) && /neu: /.test(s.txt), { x, s });
        pr(art + ': Runde bleibt offen', !x.played && /Ausstehend/.test(s.status), s.status); pr(art + ': Nachholspiel angesetzt', s.nach === x.n, s); pr(art + ': keine Seitenverschiebung', s.breit <= 0, s.breit);
        await p.evaluate(() => { const e = document.querySelector('.pm-abs'); if (e) e.scrollIntoView({ block: 'center' }); }); await bild('pokal_absage_' + art);
        const undo = await p.evaluate(([art, ri]) => { const P = () => art === 'dfb' ? Engine.pokal : Engine.amateurpokal, vor = JSON.stringify(P().rounds[ri].matches.map(m => m.vl || 0)); const md = Engine.currentMatchday; App.undoLastMatchday ? App.undoLastMatchday() : null;
            const weg = !P().rounds[ri].matches.some(m => m.vl) && Engine.currentMatchday === md - 1; if (Engine.currentMatchday < md) Engine.playNextMatchday(); return { weg, gleich: JSON.stringify(P().rounds[ri].matches.map(m => m.vl || 0)) === vor }; }, [art, ri]);
        pr(art + ': Rückgängig', undo.weg && undo.gleich, undo);
        const y = await p.evaluate(([art, ri, zeig, nach]) => { const P = () => art === 'dfb' ? Engine.pokal : Engine.amateurpokal; while (Engine.currentMatchday < nach) Engine.playNextMatchday(); App[zeig](); art === 'dfb' ? App.switchPokalTab(ri) : App.switchAmateurTab(ri);
            return { played: P().rounds[ri].played, naechste: P().rounds[ri + 1].matches.length }; }, [art, ri, zeig, x.nach]);
        pr(art + ': nach dem Nachholspiel nächste Runde ausgelost', y.played && y.naechste > 0, y);
        await p.evaluate(() => { const e = [...document.querySelectorAll('.res-nh')].filter(x => /Nachholspiel/.test(x.innerText)).pop(); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(200); await bild('pokal_nachgeholt_' + art);
        if (art === 'ama') { await p.reload(); await bereit(); const l = await p.evaluate(ri => JSON.stringify(Engine.amateurpokal.rounds[ri].matches.map(m => m.vl || 0)), ri); pr('Neuladen behält Absagen', l === x.vl, l.slice(0, 100)); 
            await p.evaluate(() => { const o = Engine._cupFaelltAus; Engine._cupFaelltAus = function (art, ri, m, t) { const i = (art === 'dfb' ? this.pokal : this.amateurpokal).rounds[ri].matches.indexOf(m); return !m.vl && art === 'dfb' && ri === 2 && i === 1 ? 'wetter' : ri >= 4 || art === 'dfb' ? null : o.call(this, art, ri, m, t); }; }); }
        const k = await p.evaluate(dfb => Object.keys(App._cupNachTermine(dfb)).length, art === 'dfb'); pr(art + ': Kalender kennt Nachholtermin', k > 0, k);
    }
    const rest = await p.evaluate(() => { Engine.fastMode = true; while (Engine.currentMatchday < Engine.totalMatchdays) Engine.playNextMatchday(); Engine.fastMode = false; return [Engine.pokal, Engine.amateurpokal].every(P => P.winner && P.rounds.every(r => r.played)); }); pr('Saison läuft zu Ende', rest);
}));
await b.close(); console.log(`${n} Prüfungen`); console.log(bef.length ? '✗ ' + bef.join('\n') : '✓ keine Befunde'); process.exit(bef.length ? 1 : 0);
