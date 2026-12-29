// Relegation am Saisonende sichtbar (Nutzer 28.12.2026): Wappen im Spielfeed, Auswahl „Spieltag“, Datumsfeld, Ausgang in der Tabelle; Nordost-Meister
// im Direktaufstiegsjahr ohne „(Relegation)“. Alle drei Jahre der Rotation, Desktop hell + Handy. BILDER=Ordner speichert Bilder.
//   node .claude/skills/run/relegation_ansicht_check.mjs [--selbsttest = index.html, muss durchfallen]
import { chromium } from 'playwright';
const SELBST = process.argv.includes('--selbsttest'), b = await chromium.launch(), bef = [];
const ok = (n, x, t) => { console.log(`${x ? '✓' : '✗'} ${n}: ${String(t).replace(/\s+/g, ' ').slice(0, 260)}`); if (!x) bef.push(n); };
await Promise.all([['Desktop', { viewport: { width: 1430, height: 800 }, colorScheme: 'light' }], ['Handy', { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([name, opt]) => {
    const p = await (await b.newContext(opt)).newPage(), err = []; p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(`http://localhost:3334/${SELBST ? 'index.html' : 'template.html'}`, { waitUntil: 'load', timeout: 90000 });
    await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.teams && Object.keys(Engine.teams).length > 1000, null, { timeout: 90000 });
    for (let j = 0; j < 3; j++) {
        const r = await p.evaluate(async () => {
            const K = Engine.kalender, rl = K.rele.find(x => x.k === 'rl'), zeig = l => { App.matchdayViewIdx = null; App.viewHistoryOffset = null; App.zonesCache = null; App.loadLeague(l); App.updateStatus(); }, chip = () => document.getElementById('kal-chip').innerText + ' ' + document.getElementById('kal-chip').title;
            while (Engine.currentMatchday < rl.t[0] - 1) Engine.playNextMatchday();
            Engine.playNextMatchday(); zeig(rl.l[0]); const hin = chip();
            while (Engine.currentMatchday < rl.t[1] - 1) Engine.playNextMatchday(); zeig(rl.l[0]); const vor = chip();   // zwischen Hin- und Rückspiel
            while (Engine.currentMatchday < Engine.totalMatchdays) Engine.playNextMatchday();
            const po = Engine.getPromotionInfo(), out = { y: Engine.getFormattedSeason(), vor, hin, po: po.playoff.join('/'), je: [] };
            const alle = ['1', '2', '3', '4-1', '4-2', '4-3', '4-4', '4-5', '5-5', '5-13'];
            for (const l of alle) {
                zeig(l); await new Promise(r => setTimeout(r, 350));
                const im = [...document.querySelectorAll('#md-feed .res-row[data-ko]')], text = document.getElementById('content').innerText;
                App._openMatchdayPicker({ stopPropagation() {}, target: document.getElementById('kal-chip') });
                const pick = [...document.querySelectorAll('#spicker .dots-item')].map(x => x.innerText).filter(x => /⚔/.test(x)); document.getElementById('spicker').style.display = 'none';
                const D = K.rele.filter(x => x.l.includes(l) && (Engine.relegation.d[x.k] || {}).winnerId);
                out.je.push({ l, soll: Object.keys(App._kalKo(l)).filter(t => !App._kalKo(l)[t].sonder).length, pick, duelle: im.length, ohne: im.filter(e => e.querySelectorAll('img.res-wp').length !== 2).length, D: D.length,
                    offen: (text.match(/⇄[^\n]*\((Relegation|Rel\.|Aufstiegsrunde|Rd\.)\)/g) || []), direkt: po.direct.includes(Engine.leagues[l].name) }); }
            return out; });
        const n = `${name} ${r.y}`;
        ok(`${n} Feed mit Wappen`, r.je.every(x => x.duelle === x.D * 2 && !x.ohne) && r.je.some(x => x.D), r.je.map(x => `${x.l}: ${x.duelle}/${x.ohne}`).join(', '));
        ok(`${n} Auswahl`, r.je.every(x => x.pick.length === x.soll) && r.je[0].pick.length === 2 && r.je.every(x => { const s = x.pick.join(); return (!x.D || /(Relegation|Aufstiegsspiele), Hinspiel/.test(s) && /(Relegation|Aufstiegsspiele), Rückspiel/.test(s) || /, ein Spiel/.test(s)) && (!['4-1', '4-2', '5-5'].includes(x.l) || [1, 2, 3].every(n => s.includes(`Aufstiegsrunde, ${n}. Spieltag`))); }), r.je.filter(x => x.pick.length).map(x => `${x.l}: ${x.pick.join(' | ')}`).join(' ; '));
        ok(`${n} Tabelle entschieden`, r.je.every(x => !x.offen.length), r.je.filter(x => x.offen.length).map(x => x.l + ' ' + x.offen.join()).join(' ; ') || 'kein offenes ⇄ mehr, ' + r.po);
        ok(`${n} Datumsfeld`, /(Rückspiel|Spieltag)/.test(r.vor) && !/beendet/.test(r.vor + r.hin) && /(Hinspiel|1\. Spieltag)/.test(r.hin), r.hin + ' → ' + r.vor);
        if (process.env.BILDER && !SELBST) { const l = await p.evaluate(() => { const l = Engine.kalender.rele.find(x => x.k === 'rl').l[0]; App.loadLeague(l); App.updateStatus(); return l; }); await p.waitForTimeout(500); await p.screenshot({ path: `${process.env.BILDER}/ansicht_${name}_${j}.png` });
            if (!j) { await p.evaluate(() => App._openMatchdayPicker({ stopPropagation() {}, target: document.getElementById('season-info') || document.getElementById('kal-chip') })); await p.screenshot({ path: `${process.env.BILDER}/auswahl_${name}.png` }); } }
        await p.evaluate(() => { document.getElementById('spicker').style.display = 'none'; Engine.processSeasonTransition(); });
    }
    if (err.length) ok(`${name} JS-Fehler`, false, [...new Set(err)].join(' / '));
}).map(x => x.catch(e => ok('Abbruch', false, e.message))));
console.log(bef.length ? `BEFUND (${bef.length})` : 'Bestanden'); await b.close(); process.exit(bef.length ? 1 : 0);
