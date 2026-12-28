// Aufstieg in die Regionalliga (Nutzer 28.12.2026) in der Oberfläche: Aufstiegsrunden Nord/Südwest und Relegation Bayern in Spielfeed, Tabelle,
// Kalender, Relegations-Ansicht der Liga, Saisonbericht und Steckbrief. Desktop + Handy, nichts darf seitlich überlaufen.
//   node .claude/skills/run/regionalliga_runden_ui_check.mjs [--selbsttest = index.html des letzten Stands, muss durchfallen]
import { chromium } from 'playwright';
import * as fs from 'node:fs';
const SELBST = process.argv.includes('--selbsttest'), ORD = process.env.BILDER || 'docs/relegation';
if (!SELBST) fs.mkdirSync(ORD, { recursive: true });
const b = await chromium.launch(), befund = [];
const ok = (n, bed, txt) => { console.log(`${bed ? '✓' : '✗'} ${n}: ${String(txt).replace(/\s+/g, ' ').slice(0, 230)}`); if (!bed) befund.push(n); };
const lauf = async ([name, opt]) => {
    const page = await (await b.newContext(opt)).newPage(), fehler = [];
    page.on('pageerror', e => fehler.push(e.message)); page.on('dialog', d => d.accept());
    await page.goto(`http://localhost:3334/${SELBST ? 'index.html' : 'template.html'}`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.teams && Object.keys(Engine.teams).length > 1000, null, { timeout: 90000 });
    const bild = async n => { if (!SELBST) await page.screenshot({ path: `${ORD}/${n}_${name}.png` }); };
    const zeig = lid => page.evaluate(l => { App.matchdayViewIdx = null; App.viewHistoryOffset = null; App.resultsCollapsed = false; App.loadLeague(l); return document.getElementById('content').innerText; }, lid);
    const breit = () => page.evaluate(() => [...document.querySelectorAll('.rd')].filter(e => e.offsetWidth && (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 1)).length);
    if (!await page.evaluate(() => !!(Engine.kalender && Engine.kalender.runden && Engine.kalender.runden.length))) { ok(name, false, 'keine Aufstiegsrunden im Kalender'); return; }
    // vor dem ersten Spiel der Runde: Vorschau
    await page.evaluate(() => { const t = Engine.kalender.runden.find(r => r.k === 'nord').t[0]; while (Engine.currentMatchday < t - 1) Engine.playNextMatchday(); });
    const vor = await zeig('5-5'); ok(`${name} Vorschau`, vor.includes('Aufstiegsrunde Regionalliga Nord') && vor.includes('Stand jetzt') && vor.includes('–:–'), (vor.match(/⚔[^\n]*/) || ['kein Block'])[0]);
    ok(`${name} Tabelle Hamburg`, /⇄[^\n]*(Aufstiegsrunde|Rd\.)/.test(vor), (vor.match(/⇄[^\n]*/) || ['kein Hinweis'])[0]);
    const by = await zeig('4-5'); ok(`${name} Tabelle Bayern`, (by.match(/⇄[^\n]*(Bayernliga|5-1[34])[^\n]*Rel/g) || []).length === 2, (by.match(/⇄[^\n]*/g) || []).join(' | '));
    // gespielt
    const D = await page.evaluate(() => { const m = Math.max(...Engine.kalender.runden.concat(Engine.kalender.rele).flatMap(r => r.t)); while (Engine.currentMatchday < m) Engine.playNextMatchday(); return JSON.parse(JSON.stringify(Engine.relegation.d)); });
    const nm = id => page.evaluate(i => Engine.teams[i].name, id);
    for (const [k, lids] of [['nord', ['4-2', '5-5', '5-6']], ['sw', ['4-1', '5-2']]]) for (const l of lids) {
        const t = await zeig(l), auf = await nm(D[k].auf[0]);
        ok(`${name} Feed ${l}`, t.includes('Aufstiegsrunde Regionalliga') && t.includes('▲ ' + auf) && t.includes('3. Spieltag') && !(await breit()), (t.match(/▲ [^\n]*/) || ['?'])[0]);
        if (l === '5-5' || l === '4-1') { await page.evaluate(() => { const e = document.querySelector('.rd-feed'); if (e) e.scrollIntoView(); }); await bild('runde_' + k); }
    }
    const byT = await zeig('5-13'); ok(`${name} Feed Bayern`, byT.includes('Relegation Regionalliga Bayern') && byT.includes(await nm(D.byn.tief)), (byT.match(/⚔[^\n]*/) || ['kein Block'])[0]);
    const we = await zeig('5-10'); ok(`${name} unbeteiligt`, !we.includes('Aufstiegsrunde Regionalliga') && !we.includes('Relegation Regionalliga'), 'Oberliga Westfalen ohne Block');
    const kal = await page.evaluate(() => { const T = Engine.kalender.runden.find(r => r.k === 'nord').t[0];
        const klick = lid => { App.activeLeague = lid; App._kalOffen = false; App.kalToggle({ stopPropagation() {} }); const s = document.querySelector(`#kal-panel tr[data-c="rele"] td[data-t="${T}"] span`); if (s) s.click(); const x = document.getElementById('kal-info').innerText; App.kalToggle({ stopPropagation() {} }); return x; };
        return [klick('5-5'), klick('5-10')]; });
    ok(`${name} Kalender`, kal[0].includes('Aufstiegsrunde Regionalliga Nord') && kal[0].includes(await nm(D.nord.feld[0].id)) && !kal[1].includes(await nm(D.nord.feld[0].id)), kal[0]);
    // Saisonwechsel: Bericht, Relegations-Ansicht, Steckbrief, Archivtabelle
    await page.evaluate(() => { while (Engine.currentMatchday < Engine.kalender.slots.length) Engine.playNextMatchday(); Engine.processSeasonTransition(); });
    const ber = await page.evaluate(() => { const l = Engine.archive.relegation.slice(-1)[0].results, d = document.createElement('div'); d.id = 'pruef'; d.style.cssText = 'position:fixed;inset:0;overflow:auto;z-index:99999;background:var(--bg);padding:12px'; d.innerHTML = App._releBericht(l); document.body.appendChild(d); return d.innerText; });
    ok(`${name} Bericht`, ber.includes('Aufstiegsrunde Regionalliga Südwest') && ber.includes('Bayernliga Süd') && !/Direkt[^\n]*\n[^\n]*Aufstiegsrunde/.test(ber) && !(await breit()), 'Runden und Bayern-Duelle, kein Überlauf');
    await page.evaluate(() => { const e = document.querySelector('#pruef .rd'); if (e) e.scrollIntoView(); }); await page.waitForTimeout(1500); await bild('runde_bericht');
    const leer = await page.evaluate(() => { const r = [...document.querySelectorAll('#pruef .rd img')]; return [r.length, r.filter(i => i.complete && !i.naturalWidth).map(i => i.src.slice(-60))]; }); ok(`${name} Wappen`, leer[0] > 5 && !leer[1].length, JSON.stringify(leer));
    await page.evaluate(() => document.getElementById('pruef').remove());
    const hatR = await page.evaluate(() => ['5-5', '4-2', '5-10'].map(l => App._leagueHasRelegation(l))); ok(`${name} Relegations-Ansicht`, hatR.join() === 'true,true,false', hatR.join());
    const verl = D.nord.feld.find(x => !D.nord.auf.includes(x.id)), y = await page.evaluate(() => Engine.archive.relegation.slice(-1)[0].y);
    const aus = await page.evaluate(([v, a, y]) => [v, a].map(i => { const d = App._releDuell(i, y); return d ? `${d.sieg}|${d.tip}` : 'null'; }), [verl.id, D.nord.auf[0], y]);
    ok(`${name} Ausgang`, aus[0].startsWith('false|Aufstiegsrunde') && aus[1].startsWith('true|Aufstiegsrunde'), aus.join(' / '));
    // Badge in der Zeile der gespielten Saison (nicht die Legende „R✓ R✗“ darüber)
    for (const [id, soll] of [[verl.id, 'R✗'], [D.nord.auf[0], 'R✓'], [D.sw.auf[0], 'R✓']]) {
        const z = await page.evaluate(async ([i, y]) => { App.showSteckbrief(i); await new Promise(r => setTimeout(r, 1200));
            const r = App._sbHist.rows.find(x => parseInt(x.year) === parseInt(y) && !x.isCurrent), h = document.createElement('div'); h.innerHTML = App._sbHistPageHtml(0); return { b: r ? r.badges.join() : 'keine Zeile', t: r && r.rele, seite: h.innerText || h.textContent }; }, [id, y]);
        ok(`${name} Steckbrief ${soll}`, z.b.includes(soll === 'R✗' ? 'R-' : 'R+') && /Aufstiegsrunde/.test(z.t || '') && z.seite.includes(soll), `${z.b} · ${z.t}`); }
    await bild('runde_steckbrief');
    if (fehler.length) ok(`${name} JS-Fehler`, false, [...new Set(fehler)].join(' / '));
};
await Promise.all([['Desktop', { viewport: { width: 1300, height: 900 } }], ['Handy', { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(x => lauf(x).catch(e => ok(x[0] + ' Abbruch', false, e.message))));
console.log((SELBST ? '[SELBSTTEST] ' : '') + (befund.length ? `BEFUND (${befund.length})` : 'Bestanden'));
await b.close(); process.exit(befund.length ? 1 : 0);
