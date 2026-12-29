// Aufstieg in Oberliga und Ebene 6 (Nutzer 29.12.2026) in der Oberfläche: Tabelle, Spielfeed, Datumsfeld, Kalender, Action-Modus, Saisonbericht,
// Archivtabelle, Steckbrief, Regelwerk. Desktop + Handy, nichts darf seitlich überlaufen.
//   node .claude/skills/run/oberliga_runden_ui_check.mjs [--selbsttest = index.html des letzten Stands, muss durchfallen]
import { chromium } from 'playwright';
const SELBST = process.argv.includes('--selbsttest'), ORD = process.env.BILDER;
const b = await chromium.launch(), befund = [];
const ok = (n, bed, txt) => { console.log(`${bed ? '✓' : '✗'} ${n}: ${String(txt).replace(/\s+/g, ' ').slice(0, 260)}`); if (!bed) befund.push(n); };
const lauf = async ([name, opt]) => {
    const page = await (await b.newContext(opt)).newPage(), fehler = [];
    page.on('pageerror', e => fehler.push(e.message)); page.on('dialog', d => d.accept());
    await page.goto(`http://localhost:3334/${SELBST ? 'index.html' : 'template.html'}`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.teams && Object.keys(Engine.teams).length > 1000, null, { timeout: 90000 });
    if (!await page.evaluate(() => !!(Engine._GRP && Engine.kalender.rele.find(r => r.k === 'he3')))) return ok(name, false, 'keine neuen Duelle im Kalender');
    const bild = async n => { if (ORD && !SELBST) { await page.waitForTimeout(700); await page.screenshot({ path: `${ORD}/ol_${n}_${name}.png` }); } };
    const zeig = lid => page.evaluate(l => { App.matchdayViewIdx = null; App.viewHistoryOffset = null; App.resultsCollapsed = false; App.zonesCache = null; App.loadLeague(l); return document.getElementById('content').innerText; }, lid);
    const quer = () => page.evaluate(() => [...document.querySelectorAll('.rd, .res-row, .rele-p')].filter(e => e.offsetWidth && e.getBoundingClientRect().right > innerWidth + 1).length);
    // Vorschau vor dem ersten Duell
    await page.evaluate(() => { const t = Math.min(...Engine.kalender.rele.filter(r => Engine._grpVon(r.k)).map(r => r.t[0])); while (Engine.currentMatchday < t - 1) Engine.playNextMatchday(); });
    for (const [l, titel, zone, n] of [['5-3', 'Relegation Hessenliga', /⇄[^\n]*Rel/g, 1], ['5-13', 'Relegation Bayernliga Nord', /⇄[^\n]*Rel/g, 2], ['5-14', 'Relegation Bayernliga Süd', /⇄[^\n]*Rel/g, 3], ['6-6', 'Aufstiegsspiele Oberliga Baden', /⇄[^\n]*(Aufstiegsspiele|Rel)/g, 1], ['6-2', 'Aufstiegsrunde Oberliga Rheinland-Pfalz', /⇄[^\n]*(Aufstiegsrunde|Rd)/g, 1]]) {
        const t = await zeig(l), z = await page.evaluate(() => [...document.querySelectorAll('#content tr')].map(r => r.innerText).filter(x => x.includes('⇄')).length);
        // Bayern Nord/Süd: Duelle zur Regionalliga können schon entschieden sein, deshalb nur die Verteidiger zählen
        const soll = await page.evaluate(l => Engine.calcZones()[l].releDown, l);
        ok(`${name} Vorschau ${l}`, t.includes(titel) && z >= n && (!l.startsWith('5') || soll === n), `${(t.match(/⚔ (?!.*Regionalliga)[^\n]*/) || ['kein Block'])[0]} · ${z} Zeilen mit ⇄`);
        if (l === '5-3') { await page.evaluate(() => { const e = [...document.querySelectorAll('#content div')].filter(x => /^⚔ Relegation Hessen/.test(x.textContent.trim())).pop(); if (e) e.scrollIntoView(); }); await bild('vorschau'); }
    }
    const datum = await page.evaluate(() => { App.loadLeague('6-7'); return App._kalGrund('6-7', Engine.kalender.liga['6-7'].slice(-1)[0] + 1); }); ok(`${name} Datumsfeld`, /Relegation, Hinspiel/.test(datum), datum);
    const kal = await page.evaluate(() => { const T = Engine.kalender.rele.find(r => r.k === 'bs1').t[0]; App.activeLeague = '5-14'; App._kalOffen = false; App.kalToggle({ stopPropagation() {} }); const s = document.querySelector(`#kal-panel tr[data-c="rele"] td[data-t="${T}"] span`); if (s) s.click(); const x = document.getElementById('kal-info').innerText; App.kalToggle({ stopPropagation() {} }); return x; });
    ok(`${name} Kalender`, (kal.match(/Bayernliga Süd, \d\. Duell · Hinspiel: .+ – /g) || []).length === 3, kal);
    // Action-Modus: Hessenliga-Halbfinale mit Halbzeit
    const act = await page.evaluate(() => { const T = Engine.kalender.rele.find(r => r.k === 'he1').t; while (Engine.currentMatchday < T[0] - 1) Engine.playNextMatchday(); const leagues = { '5-3': true };
        Engine.startActionMatchday({ leagues, depth: { '5-3': 3 }, tiefe: 3 }); const n = Engine.actionState ? Engine.actionState.days.filter(d => d.ko).flatMap(d => d.ko).filter(e => /^he/.test(e.k)).length : -1; let g = 0; while (Engine.actionState && Engine.actionState.cursor < Engine.actionState.days.length && g++ < 60) Engine.playActionStep(); const R = Engine.relegation.d; return { n, hin: !!(R.he1 && R.he1.hin && R.he2 && R.he2.hin), md: Engine.currentMatchday - T[0] }; });
    ok(`${name} Action-Modus`, act.n === 2 && act.hin && act.md === 0, JSON.stringify(act));
    // alles gespielt
    const D = await page.evaluate(() => { const m = Math.max(...Engine.kalender.runden.concat(Engine.kalender.rele).flatMap(r => r.t)); while (Engine.currentMatchday < m) Engine.playNextMatchday(); return JSON.parse(JSON.stringify(Engine.relegation)); });
    const nm = id => page.evaluate(i => Engine.teams[i].name, id);
    // Aufstiegsplätze in den Rundentabellen: nach jedem Spieltag so viele Ränge markiert wie Plätze, ▲ erst nach dem letzten
    const pl = await page.evaluate(async () => { const out = []; const mess = (l, n, w) => { App.zonesCache = null; App.loadLeague(l); const F = [...document.querySelectorAll('#content .rd-feed')].filter(f => f.textContent.includes(n)), z = [...F[0].querySelectorAll('.rd-z')];
            const i = c => z.map((e, k) => e.classList.contains(c) ? k + 1 : 0).filter(Boolean).join(''); return `${w}: Platz ${i('rd-platz') || '–'} ▲ ${z.map((e, k) => e.querySelector('.rd-pf') ? k + 1 : 0).filter(Boolean).join('') || '–'}`; };
        for (const [k, l] of [['nord', '4-2'], ['rps', '5-1']]) { const R = Engine._RUNDEN[k], d = Engine.relegation.d[k], sp = d.sp, auf = d.auf, r = [];
            for (let i = -1; i < 3; i++) { d.sp = sp.filter(m => m.r <= i); if (i < 2) delete d.auf; else d.auf = auf; r.push(mess(l, R.name, i + 1)); } d.sp = sp; d.auf = auf; out.push([k, R.auf, r]); } return out; });
    ok(`${name} Aufstiegsplätze je Spieltag`, pl.every(([, n, r]) => { const s = n === 2 ? '12' : '1'; return [0, 1, 2].every(i => r[i] === `${i}: Platz ${s} ▲ –`) && r[3] === `3: Platz – ▲ ${s}`; }), JSON.stringify(pl));
    if (ORD) for (const w of ['mitte', 'ende']) { await page.evaluate(w => { const d = Engine.relegation.d.nord; if (w === 'mitte') { window._x = [d.sp, d.auf]; d.sp = d.sp.filter(m => m.r < 2); delete d.auf; } else [d.sp, d.auf] = window._x; App.loadLeague('4-2'); const e = [...document.querySelectorAll('#content .rd-titel')].filter(x => x.textContent.includes('Nord'))[0]; e.scrollIntoView(); }, w); await bild('plaetze_' + w); }
    for (const [k, l, wort] of [['he3', '5-3', /bleibt drin|steigt auf/], ['bw2', '5-2', /steigt auf/], ['bs2', '5-14', /bleibt drin|steigt auf/], ['hh1', '6-12', /rückt nach/], ['vs1', '7-1', /steigt auf/], ['sl1', '6-3', /steigt auf/]]) {
        const t = await zeig(l), w = await nm(D.d[k].winnerId), zeile = t.split('\n').find(z => z.includes(w) && wort.test(z) && !z.startsWith('⚔')) || '';
        ok(`${name} Feed ${k}`, !!zeile && !(await quer()), zeile || 'Folge fehlt');
        if (k === 'he3' || k === 'bs2') { await page.evaluate(() => { const e = [...document.querySelectorAll('#content div')].filter(x => /^⚔ Relegation (Hessen|Bayernliga)/.test(x.textContent.trim())).pop(); if (e) e.scrollIntoView(); }); await bild('feed_' + k); }
    }
    const no = await zeig('5-8'); ok(`${name} NOFV`, no.includes('Abstiegsduell der NOFV-Oberligen') && (D.d.no1 ? /bleibt drin/.test(no) : no.includes('Nicht nötig')), D.d.no1 ? 'Duell gespielt' : 'gerade Zahl, kein Duell');
    const we = await zeig('5-10'); ok(`${name} unbeteiligt`, !/⚔/.test(we), 'Oberliga Westfalen ohne Block');
    const live = await page.evaluate(() => { App.loadLeague('5-1'); const h = () => document.querySelector('#content .rele-inhalt').offsetHeight > 0, o = [h()]; document.querySelector('#content .rele-schalter').click(); o.push(h()); App.loadLeague('5-1'); o.push(h()); App._selectKo(Engine.kalender.runden.find(r => r.k === 'rps').t[0]); o.push(h()); return o.join(); });
    ok(`${name} Einklappen laufende Saison`, live === 'true,false,false,true', live + ' (offen, zu, bleibt zu, Auswahl öffnet)');
    // Tabelle zeigt den Ausgang: Verlierer der Bayern-Relegation unten, Sieger oben
    const aus = await page.evaluate(() => { const F = Engine.relegation.f, out = []; App.zonesCache = null;
        for (const g of ['he', 'bs', 'bw', 'hh', 'sh']) F[g].feld.filter(Boolean).forEach(x => { const t = Engine.teams[x.id], s = App._releStand(t, t, x.l), w = Engine._grpAuf(g).some(y => y.id === x.id); if (Engine._zwangBekannt().has(x.id)) return; const f = s ? s.full : 'nichts';
            const soll = x.h ? (w ? /gewonnen/ : /^▼/) : w ? (g === 'hh' ? /rückt nach/ : /^▲/) : /verloren/; if (!soll.test(f)) out.push(`${g} ${t.name}: ${f}`); }); return out; });
    ok(`${name} Ausgang in der Tabelle`, !aus.length, aus.join(' | ') || 'alle Teilnehmer richtig');
    // Saisonwechsel
    const w = await page.evaluate(() => { while (Engine.currentMatchday < Engine.kalender.slots.length) Engine.playNextMatchday(); const R = JSON.parse(JSON.stringify(Engine.relegation)); Engine.processSeasonTransition(); const A = Engine.archive.relegation.slice(-1)[0], d = document.createElement('div'); d.id = 'pruef'; d.style.cssText = 'position:fixed;inset:0;overflow:auto;z-index:99999;background:var(--bg);padding:12px'; d.innerHTML = App._releBericht(A.results); document.body.appendChild(d);
        const zu = !d.querySelector('.rele-unten').open, oben = d.querySelectorAll('.rele-k').length - d.querySelectorAll('.rele-unten .rele-k').length; d.querySelector('.rele-unten').open = true; return { y: A.y, zu, oben, n: d.querySelectorAll('.rele-unten .rele-k').length, soll: A.results.filter(r => r.k || (r.runde && ['rps', 'rhl'].includes(r.runde.k))).length, t: d.innerText }; });
    ok(`${name} Bericht`, w.zu && w.n === w.soll && w.n >= 16 && w.t.includes('Relegation Hessenliga, Endspiel') && /undefined|null/.test(w.t) === false && !(await quer()), `${w.n} Einträge, ${w.oben} darüber`);
    await page.evaluate(() => document.querySelector('.rele-unten').scrollIntoView()); await bild('bericht'); await page.evaluate(() => document.getElementById('pruef').remove());
    const arch = await page.evaluate(() => { App.viewHistoryOffset = Engine.history.length - 1; App.loadLeague('5-14'); const t = document.getElementById('content').innerText; App.viewHistoryOffset = null; return (t.match(/(▼|⇄)[^\n]*/g) || []).filter(x => /⇄|Relegation/.test(x)); });
    ok(`${name} Archivtabelle`, arch.length >= 2, arch.join(' | '));
    // Zurückblättern (Nutzer 29.12.2026): Runden und Duelle über der Tabelle, im 50er-Fenster und im Archiv; an einem Spieltag und in unbeteiligten Ligen nicht
    const zur = await page.evaluate(async () => { const o = {}, y = Engine.history[Engine.history.length - 1].year, blk = () => { const b = document.querySelectorAll('#content .rele-arch'); return b.length === 1 ? `${b[0].querySelectorAll('.rd').length}R${b[0].querySelectorAll('.rele-p').length}D${b[0].querySelectorAll('.rd-pf').length}▲` : b.length + ' Blöcke'; };
        App.tableView = 'gesamt'; App.matchdayViewIdx = null;
        for (const l of ['4-2', '5-1', '5-14', '6-7', '5-10']) { App.viewArchivedSeason = null; App.viewHistoryOffset = Engine.history.length - 1; App.loadLeague(l); o[l] = [blk()];
            App.viewHistoryOffset = null; App.viewArchivedSeason = { y, lid: l }; for (let i = 0; i < 15; i++) { App.loadLeague(l); await new Promise(r => setTimeout(r, 1000)); if (/Archiv · Abschlusstabelle/.test(document.getElementById('content').innerText)) break; }   // Tabelle liegt erst kurz nach dem Saisonwechsel in der Datenbank
            o[l].push(blk()); }
        App.viewArchivedSeason = null; App.viewHistoryOffset = Engine.history.length - 1; App.loadLeague('4-2'); return o; });
    ok(`${name} Zurückblättern`, zur['4-2'][0] === '1R0D2▲' && zur['5-1'][0] === '2R0D2▲' && zur['5-14'][0] === '0R4D0▲' && zur['6-7'][0] !== '0 Blöcke' && zur['5-10'][0] === '0 Blöcke' && Object.values(zur).every(x => x[0] === x[1]) && !(await quer()), JSON.stringify(zur));
    await bild('zurueck_zu');
    const kl = await page.evaluate(() => { const o = [], K = () => document.querySelector('#content .rele-schalter'), st = w => o.push(`${w}:${K().nextElementSibling.offsetHeight > 0 ? 'auf' : 'zu'}`); st('alt'); K().click(); st('Klick'); App.loadLeague('5-1'); st('weiter'); K().click(); st('Klick');
        App._releAuf.alt = true; App.loadLeague('4-2'); return o.join(' '); });
    ok(`${name} Einklappen`, kl === 'alt:zu Klick:auf weiter:auf Klick:zu', kl);
    await bild('zurueck'); await page.evaluate(() => { App.viewHistoryOffset = null; });
    for (const [id, soll] of [[D.d.he3.winnerId, 'R+'], [D.d.vs1.winnerId === D.d.vs1.hoch ? D.d.vs1.tief : D.d.vs1.hoch, 'R-']]) {
        const z = await page.evaluate(async ([i, y]) => { App.showSteckbrief(i); await new Promise(r => setTimeout(r, 1200)); const r = App._sbHist.rows.find(x => parseInt(x.year) === parseInt(y) && !x.isCurrent); return r ? r.badges.join() + ' · ' + r.rele : 'keine Zeile'; }, [id, w.y]); ok(`${name} Steckbrief ${soll}`, z.includes(soll), z); }
    const reg = await page.evaluate(() => { App.showRules(); return document.body.innerText.includes('Aufstieg in Oberliga und Ebene 6'); }); ok(`${name} Regelwerk`, reg, 'neue Regeln genannt');
    if (fehler.length) ok(`${name} JS-Fehler`, false, [...new Set(fehler)].join(' / '));
};
await Promise.all([['Desktop', { viewport: { width: 1300, height: 900 } }], ['Handy', { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(x => lauf(x).catch(e => ok(x[0] + ' Abbruch', false, e.message))));
console.log((SELBST ? '[SELBSTTEST] ' : '') + (befund.length ? `BEFUND (${befund.length})` : 'Bestanden'));
await b.close(); process.exit(befund.length ? 1 : 0);
