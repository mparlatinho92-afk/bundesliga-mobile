// Zwangsabsteiger auf einem Aufstiegsplatz: ▼ mit Ziel statt ▲, der Nächste bekommt das ▲ – und eine Zweite, deren Erste zwangsabsteigt,
// ist gesperrt, wenn sie sonst neben ihr stünde (Nutzer 27.12.2026). Vor der Meldung bleibt das ▲ (nichts vorab verraten).
//   node .claude/skills/run/zwang_pfeil_check.mjs [--selbsttest]   Server auf 3334; Selbsttest = ohne _zwangBekannt, muss durchfallen
import { chromium } from 'playwright';
const SELBST = process.argv.includes('--selbsttest');
const b = await chromium.launch(), befund = [];
const ok = (n, bed, txt) => { console.log(`${bed ? '✓' : '✗'} ${n}: ${txt}`); if (!bed) befund.push(n); };
await Promise.all([['Desktop', { viewport: { width: 1300, height: 900 } }], ['Handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([name, opt]) => {
    const page = await (await b.newContext(opt)).newPage(), fehler = [];
    page.on('pageerror', e => fehler.push(e.message)); page.on('dialog', d => d.accept());
    await page.goto('http://localhost:3334/template.html', { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.teams && Object.keys(Engine.teams).length > 1000, null, { timeout: 90000 });
    const r = await page.evaluate(selbst => {
        window.__Z = new Set(); const p = Engine._strafeP, n = Engine._strafeZahl;
        // Nur die Testvereine sind Zwangsabsteiger (Insolvenz nach dem 1. Spiel), sonst niemand; kein Rückzug, kein Verzicht
        Engine._strafeZahl = function (id, art) { return art === 'zwang' ? (__Z.has(id) ? 0 : 1) : ['verzicht', 'rueckzug'].includes(art) ? 1 : n.call(this, id, art); };
        Engine._zwangPlan = (x, k) => __Z.has(x.id) ? { art: 'insolvenz', k: 1 } : null;
        if (selbst) Engine._zwangBekannt = () => new Map();
        for (let i = 0; i < 12; i++) Engine.playNextMatchday();
        const leer = () => { Engine._smCache = {}; Engine._zbCache = null; App.zonesCache = null; App.viewHistoryOffset = null; };
        const tab = l => Object.values(Engine.teams).filter(t => t.leagueId === l).sort((a, b) => a.rank - b.rank);
        const text = (l, id) => { App.loadLeague(l); const e = [...document.querySelectorAll('#content .tmn')].find(e => e.dataset.full === Engine.teams[id].name); return e.closest('tr').innerText.replace(/\s+/g, ' '); };
        // 1. Tabellenführer einer Oberliga, 2. Zweite auf Ebene 6, deren Erste (Ebene 3) auf Ebene 5 fällt
        const L = Object.keys(Engine.leagues).find(l => Engine.leagues[l].level === 5 && tab(l).slice(0, 2).every(t => !t.isReserve)), [a, c] = tab(L);
        leer(); const vor = text(L, a.id); __Z.add(a.id); leer();
        const nach = text(L, a.id), zweiter = text(L, c.id), ziel = (Engine._zwangZiel(a).ziel || { name: 'Amateurpokal', id: 'AP' });
        __Z.clear();
        const ii = Object.values(Engine.teams).find(t => t.isReserve && t.leagueId && Engine.leagues[t.leagueId].level === 6 && (e => e && e.leagueId === '3' && (Engine._zwangZiel(e).ziel || {}).level === 5)(Engine.teams[t.parentId]));
        let res = null;
        if (ii) { const T = tab(ii.leagueId), z = Engine.calcZones(), ord = [ii, ...T.filter(t => t !== ii)]; leer();
            const v = Engine.aufstiegsZonen(ii.leagueId, ord, z)[ii.id]; __Z.add(ii.parentId); leer(); const o = Engine.aufstiegsZonen(ii.leagueId, ord, z); res = { n: ii.name, v, z: o[ii.id], naechst: o[ord[1].id] }; }
        __Z.clear(); __Z.add(a.id); leer(); App.loadLeague(L);
        // Stärkeanzeige: Tabelle zeigt die aktuelle Stärke der Zweiten (Grundstärke + Kader-Schwankung)
        const zw = Object.values(Engine.teams).find(t => t.isReserve && t.leagueId && Engine.staerkeJetzt && Engine.staerkeJetzt(t) !== t.strength);
        const st = zw ? { n: zw.name, grund: zw.strength, jetzt: Engine.staerkeJetzt(zw), zeile: text(zw.leagueId, zw.id) } : null; App.loadLeague(L);
        // Internationale 1980: die Erste kehrt über den Amateurpokal in die Landesliga zurück – die Zweite darf dorthin (Nachbarstaffel), nicht darüber
        const i2 = Object.values(Engine.teams).find(t => t.nachbarStaffel), i1 = Engine.teams[i2.parentId], alt = [i1.leagueId, i2.leagueId, Engine.amateurpokal];
        i1.leagueId = null; i2.leagueId = '7-9'; Engine._vereinIdx = null; Engine.amateurpokal = Object.assign({}, alt[2], { promoted: selbst ? [] : [i1.id] });
        const eb = h => Engine._ebeneNaechsteSaison(h, Engine.calcZones()), pl = Engine._pokalLiga(i1.id);
        const inter = { n: i2.name, liga: pl, ebene: pl && Engine.leagues[pl].level, gleich: Engine._darfAufsteigen(i2, 7, eb), drueber: Engine._darfAufsteigen(i2, 6, eb) };
        [i1.leagueId, i2.leagueId, Engine.amateurpokal] = alt;
        return { st, inter, vor, nach, zweiter, ziel: [ziel.name, ziel.id], res };
    }, SELBST);
    ok(`${name} vorher`, r.vor.includes('▲ '), r.vor.slice(0, 110));
    ok(`${name} Zwangsabsteiger`, r.nach.includes('▼ ') && !r.nach.includes('▲ ') && r.ziel.some(z => r.nach.includes(z)), r.nach.slice(0, 130));
    ok(`${name} Nachrücker`, r.zweiter.includes('▲ '), r.zweiter.slice(0, 110));
    ok(`${name} Zweite unter der Ersten`, !!r.res && r.res.v === 'fix' && r.res.z === 'gesperrt', JSON.stringify(r.res));
    ok(`${name} Stärke jetzt`, !!r.st && r.st.zeile.includes(`(${r.st.jetzt})`), JSON.stringify(r.st));
    ok(`${name} Internationale`, r.inter.ebene === 7 && r.inter.gleich && !r.inter.drueber, JSON.stringify(r.inter));
    ok(`${name} JS`, !fehler.length, fehler.join(' / ') || 'keine Fehler');
    await page.evaluate(() => document.querySelector('#content .ltab').scrollIntoView({ block: 'start' }));
    if (!SELBST) await page.screenshot({ path: (process.env.BILD || '.') + `/zwang_pfeil_${name}.png` });
}));
console.log(befund.length ? `BEFUND (${befund.length})` : 'Bestanden'); await b.close(); process.exit(befund.length ? 1 : 0);
