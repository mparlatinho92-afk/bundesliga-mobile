// Fix-Liste 12/2026: Relegation in vergangenen Saisons (50er-Fenster UND Archiv), Abschlussbericht, Gold im hellen Design, letzte Ansicht
// nach Neuladen. Soll = archive.relegation + Liga der Folgesaison, Ist = DOM. Desktop + Handy, Bilder docs/relegation/bericht_*.png
//   node .claude/skills/run/saison_relegation_check.mjs [port] [--selbsttest]   Selbsttest: Duelle/Merker abgeschaltet – muss durchfallen
import { chromium } from 'playwright';
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SELBST = process.argv.includes('--selbsttest');
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1300, height: 900 } }], ['handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([g, opt]) => {
    const p = await (await b.newContext(opt)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    const bereit = () => p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 60000 });
    const aus = () => SELBST && p.evaluate(() => { App._releDuell = () => null; App._ansichtHolen = () => {}; });
    await p.goto(`http://localhost:${PORT}/template.html`); await bereit(); await aus();
    await p.evaluate(() => { document.body.classList.add('light'); for (let i = 0; i < 2; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); } Engine.simulateFullSeason(); App.zonesCache = null; App.showSeasonEnd(); });
    await p.waitForTimeout(2500);
    // Abschlussbericht: drei Duelle, Ergebnis-Spalten untereinander, nichts ragt heraus
    const br = await p.evaluate(() => { const E = [...document.querySelectorAll('#view-rele .rele-e')].map(e => { const r = e.getBoundingClientRect(); return (r.left + r.right) / 2; });
        const v = document.getElementById('view-rele'); return { n: E.length - document.querySelectorAll('#view-rele .rele-sonder ~ .rele-k .rele-e').length - document.querySelectorAll('#view-rele .rele-unten .rele-e').length, diff: Math.max(...E) - Math.min(...E), quer: v.scrollWidth - v.clientWidth, direkt: v.querySelectorAll('.rele-d').length, gekuerzt: [...v.querySelectorAll('.rele-n')].filter(x => x.scrollWidth > x.clientWidth + 1).length, txt: v.innerText.slice(0, 200) }; });
    ok(br.n === 5 && br.diff < 12 && br.quer <= 0 && !br.gekuerzt && br.direkt === 3, `${g}: Bericht 5 Duelle + 3 Direktaufsteiger, Ergebnisse untereinander ${JSON.stringify(br)}`);
    await p.screenshot({ path: `docs/relegation/bericht_${g}.png` });
    // Kopf: Titel nicht unter dem Schließen-Knopf, Reiter im Fenster
    const kopf = await p.evaluate(() => { const t = document.getElementById('modal-title'), r = document.createRange(); r.selectNodeContents(t); const c = document.querySelector('.modal-content').getBoundingClientRect();
        const kn = [...document.querySelectorAll('.modal-header .btn, .modal-header button')].filter(x => /Schlie/.test(x.innerText))[0].getBoundingClientRect(), tabs = [...document.querySelectorAll('#modal-tabs .tab')].map(x => x.getBoundingClientRect().right);
        return { titel: Math.round(r.getBoundingClientRect().right), knopf: Math.round(kn.left), tab: Math.round(Math.max(...tabs)), rand: Math.round(c.right) }; });
    ok(kopf.titel <= kopf.knopf && kopf.tab <= kopf.rand, `${g}: Überschrift und Reiter passen ${JSON.stringify(kopf)}`);
    // Im Nachhinein: „Wechsel“ → Relegation zeigt dieselben Duelle wie der Abschlussbericht, für jede Saison die richtigen
    const nachher = await p.evaluate(() => { const roh = h => h.replace(/\s+/g, ' '), bericht = roh(document.getElementById('view-rele').innerHTML), H = Engine.history, aus = [];
        H.forEach((h, i) => { App.showSaisonwechsel(h.year); const k = [...document.querySelectorAll('#sw-box .sw-sort')].find(x => x.textContent === 'Relegation'); if (!k) return aus.push(h.year + ' kein Reiter'); k.click();
            const box = document.getElementById('sw-box'), R = Engine.archive.relegation.find(r => r.y === h.year).results.filter(e => e.hId && e.aId && !e.k), P = [...box.querySelectorAll('.rele-p')].filter(x => !x.closest('.rele-sonder ~ .rele-k') && !x.closest('.rele-unten'));
            if (P.length !== 5 || box.querySelectorAll('.rd').length !== 4 || !R.every((e, j) => P[j].innerHTML.includes(`'${e.hId}'`) && P[j].innerHTML.includes(`'${e.aId}'`)) || box.querySelectorAll('.rele-d').length !== 3 || box.scrollWidth > box.clientWidth) aus.push(h.year + ' ' + P.length);
            if (i === H.length - 1 && !roh(box.innerHTML).includes(bericht)) aus.push(h.year + ' anders als Abschlussbericht'); });
        return { n: H.length, aus }; });
    ok(nachher.n === 3 && !nachher.aus.length, `${g}: Wechsel → Relegation für ${nachher.n} Saisons ${nachher.aus.join(' | ')}`);
    await p.screenshot({ path: `docs/relegation/wechsel_${g}.png` });
    // JSON-Export: je Saison Name + Inhalt der abgeschlossenen Saison; Abschlussbericht und Wechsel-Bericht mit denselben Vereinen am selben Ziel
    const ex = await p.evaluate(async () => { const aus = [], H = Engine.history, uo = URL.createObjectURL, ck = HTMLAnchorElement.prototype.click; let blob, name;
        URL.createObjectURL = b => { blob = b; return 'blob:x'; }; HTMLAnchorElement.prototype.click = function() { name = this.download; };
        const hole = async f => { blob = name = null; f(); return { name, d: blob && JSON.parse(await blob.text()) }; };
        for (let i = 0; i < H.length; i++) { const y = H[i].year, ft = H[i + 1] ? H[i + 1].teams : Engine.teams; App.showSaisonwechsel(y);
            const { name: n, d } = await hole(() => document.querySelector('#sw-box .sw-json').click());
            const soll = Object.keys({ ...H[i].teams, ...ft }).filter(id => ((H[i].teams[id] || {}).leagueId || null) !== ((ft[id] || {}).leagueId || null)).length;
            if (n !== `saison-${y.replace('/', '-')}-bericht.json` || d.season !== y || d.migrations.length !== soll || d.relegation.length !== Engine.archive.relegation.find(r => r.y === y).results.length || d.relegation.length < 26 || d.stats['1'].old !== 18) aus.push(y + ' ' + n + ' ' + (d && d.migrations.length) + '/' + soll);
            if (d.migrations.some(m => ((ft[m.id] || {}).leagueId || null) !== (m.toId || null) || ((H[i].teams[m.id] || {}).leagueId || null) !== (m.sortId || null))) aus.push(y + ' falsche Liga');
            if (i === H.length - 1) { const l = await hole(() => App.exportSeasonReport()); if (l.name !== n || JSON.stringify(l.d) !== JSON.stringify(d)) aus.push('Abschluss ' + l.name + ' anders als Wechsel'); } }
        URL.createObjectURL = uo; HTMLAnchorElement.prototype.click = ck; return aus; });
    ok(!ex.length, `${g}: JSON-Export je Saison richtig benannt und gefüllt ${ex.join(' | ')}`);
    await p.evaluate(() => { App._swOpt.sort = 'liga'; App.closeModal && App.closeModal(); });
    const soll = await p.evaluate(() => { const o = []; Engine.history.forEach((h, i) => { const R = Engine.archive.relegation.find(r => r.y === h.year); if (!R) return;
        const ft = Engine.history[i + 1] ? Engine.history[i + 1].teams : Engine.teams;
        R.results.filter(e => e.hId && e.aId).forEach(e => [e.hId, e.aId].forEach(id => { if (e.zw === 2 && e.winnerId === id) return; /* eine Runde weiter: das nächste Duell zählt */ const l = h.teams[id].leagueId, n = ft[id].leagueId, lv = x => (Engine.leagues[x] || { level: 99 }).level;
            o.push({ i, y: h.year, id, name: h.teams[id].name, l, art: lv(n) < lv(l) ? 'auf' : lv(n) > lv(l) ? 'ab' : e.winnerId === id ? (e.zw ? 'platzlos' : 'gewonnen') : 'verloren' }); })); }); return o; });
    let falsch = [];
    for (const f of soll) for (const weg of ['fenster', 'archiv']) {
        if (weg === 'archiv' && f.i === 2) continue;   // letzte Saison: Folgetabelle läuft noch, das Spiel öffnet sie nur übers Fenster (core.js, kind 'arch')
        await p.evaluate(([f, weg]) => { App.tableView = 'gesamt'; App.matchdayViewIdx = null; App.viewHistoryOffset = weg === 'fenster' ? f.i : null; App.viewArchivedSeason = weg === 'archiv' ? { y: f.y, lid: f.l } : null; App.loadLeague(f.l); }, [f, weg]);
        await p.waitForTimeout(250);
        const z = await p.evaluate(id => { const tr = [...document.querySelectorAll('#content tr')].find(r => r.innerHTML.includes(`showSteckbrief('${id}')`)); const t = tr && tr.querySelector('.itxt'); return tr ? { cls: tr.className, t: t ? t.textContent : '' } : null; }, f.id);
        const gut = z && (f.art === 'auf' ? /fix-up/.test(z.cls) && /▲.*\(Relegation\)/.test(z.t) : f.art === 'ab' ? /fix-down/.test(z.cls) && /\(Relegation\)|Rückzug|Zwangs/.test(z.t) : /row-var/.test(z.cls) && z.t.includes(f.art === 'platzlos' ? 'gewonnen, kein Platz frei' : 'Relegation ' + f.art));
        if (!gut) falsch.push(`${weg} ${f.y} ${f.name} ${f.art}: ${JSON.stringify(z)}`);
    }
    ok(soll.length >= 12 && !falsch.length, `${g}: ${soll.length} Teilnehmer in beiden Ansichten richtig ${falsch.slice(0, 4).join(' | ')}`);
    // Zahlen der Rangliste im hellen Design lesbar
    const farbe = await p.evaluate(async () => { App.viewArchivedSeason = null; App.viewHistoryOffset = null; App.tableView = 'sieger'; App.loadLeague('1'); const s = [...document.querySelectorAll('.statcols-side span')].find(x => /×$/.test(x.textContent)); return getComputedStyle(s).color; });
    ok(farbe !== 'rgb(255, 215, 0)', `${g}: Rangliste nicht gelb auf weiß (${farbe})`);
    // Neuladen: Saison + Reiter bleiben, in beiden Wegen; laufende Saison bleibt laufend
    await p.evaluate(() => { Engine.saveGame(); });
    for (const [n, setz] of [['Archiv 1998/99', { a: '1998/99', tv: 'gesamt' }], ['Fenster', { o: 1, tv: 'ewige' }], ['laufend', { tv: 'sieger' }]]) {
        await p.evaluate(s => { App.tableView = s.tv; App.viewHistoryOffset = s.o != null ? s.o : null; App.viewArchivedSeason = s.a ? { y: s.a, lid: '2' } : null; App.loadLeague('2'); }, setz);
        const st = () => p.evaluate(() => JSON.stringify([App.activeLeague, App.tableView, App.viewArchivedSeason && App.viewArchivedSeason.y, App.viewHistoryOffset]));
        const vor = await st(); await p.reload(); await bereit(); await p.waitForTimeout(1200);
        if (SELBST) await p.evaluate(() => { App.viewArchivedSeason = null; App.viewHistoryOffset = null; App.tableView = 'gesamt'; });
        const nach = await st(), zeilen = await p.evaluate(() => document.querySelectorAll('#content tr').length);
        ok(vor === nach && zeilen > 10, `${g}: Neuladen ${n} ${vor} → ${nach}, ${zeilen} Zeilen`);
    }
    ok(!fehler.length, `${g}: keine JS-Fehler ${fehler.slice(0, 3).join(' | ')}`);
}));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
