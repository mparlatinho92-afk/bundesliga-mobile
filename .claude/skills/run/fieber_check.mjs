// Browser-Pruefung Saison-Fieberkurve (app/league.js _renderFieberkurve, Reiter "📉 Verlauf") gegen template.html.
// - Linie je gewaehltem Verein, ein Punkt je gespieltem Liga-Spieltag
// - letzter Punkt = Platz in der amtlichen Tabelle (Engine team.rank), Saisonanfang ohne Punktabzug
// - Chip antippen fuegt Linie hinzu, nochmal antippen entfernt sie
// - Handy: Seite scrollt nicht waagerecht (nur der Kasten der Kurve)
// node .claude/skills/run/fieber_check.mjs -> Screenshots nach docs/fieberkurve/ ; Exit 1 = Befund
// --selbsttest: die amtlichen Raenge werden vor der Pruefung vertauscht -> MUSS durchfallen.
import { chromium } from 'playwright';
import * as fs from 'node:fs';
import * as path from 'node:path';

const SHOT = path.resolve('docs/fieberkurve');
fs.mkdirSync(SHOT, { recursive: true });
// Ohne HIST_URL liefert Playwright die Projektdateien unter http://bl.local/ direkt von der Platte (kein Server nötig)
const URL = process.env.HIST_URL || 'http://bl.local/template.html';
const ROOT = path.resolve('.');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.gif': 'image/gif' };
const vonPlatte = route => {
    const p = path.join(ROOT, decodeURIComponent(new globalThis.URL(route.request().url()).pathname));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: MIME[path.extname(p).toLowerCase()] || 'application/octet-stream', body: fs.readFileSync(p) });
};
const SELBST = process.argv.includes('--selbsttest');
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const befunde = [];
const warte = ms => new Promise(r => setTimeout(r, ms));

async function lauf(name, ctxOpt) {
    const ctx = await browser.newContext(ctxOpt);
    const page = await ctx.newPage();
    const fehler = [];
    page.on('pageerror', e => fehler.push(String(e)));
    page.on('dialog', d => d.accept());
    await page.route('http://bl.local/**', vonPlatte);
    // Handy wie beim Nutzer: Wochenspielplan klein gezogen, sonst ist #content ohnehin höher als der Bildschirm
    if (name === 'handy') await page.addInitScript(() => { try { localStorage.setItem('ba_mdfeed_h', '60'); } catch (e) {} });
    await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => typeof App !== 'undefined' && App.activeLeague && document.querySelectorAll('#league-list .league-item').length > 3, null, { timeout: 60000 });
    await warte(800);
    const pruef = (was, ok, info) => { if (!ok) befunde.push(`${name}: ${was} ${info ? JSON.stringify(info).slice(0, 400) : ''}`); };
    const vorher = await page.evaluate(() => !!document.querySelector('button[onclick="App.setTableView(\'fieber\')"]'));
    pruef('vor dem 1. Spieltag kein Verlauf-Reiter', !vorher);
    for (let i = 0; i < 60 && await page.evaluate(() => Engine.ligaMd('1') < 6); i++) { await page.click('#btn-play'); await warte(600); }
    await page.evaluate(() => { App.tableView = 'gesamt'; App.loadLeague('1'); });
    await warte(400);
    await page.locator('button[onclick="App.setTableView(\'fieber\')"]').click();
    await warte(500);
    if (SELBST) await page.evaluate(() => { const ts = Object.values(Engine.teams).filter(t => t.leagueId === '1'); const r0 = ts.find(t => t.rank === 1), r9 = ts.find(t => t.rank === 10); r0.rank = 10; r9.rank = 1; });
    const r = await page.evaluate(() => {
        const md = Engine.ligaMd('1');
        const lines = [...document.querySelectorAll('#content svg polyline')];
        const runden = [...document.querySelectorAll('#content svg text')].map(t => t.textContent).filter(t => /runde/i.test(t));
        const H = +document.querySelector('#content svg').getAttribute('viewBox').split(' ')[3];
        const n = Object.values(Engine.teams).filter(t => t.leagueId === '1').length;
        // Zeilenhöhe schreibt _fieberSvg ins SVG (Desktop wächst sie mit der Breite)
        const T = 26, zeile = +document.querySelector('#content svg').dataset.zeile;
        const platz = yy => Math.round((yy - T) / zeile) + 1;
        const sel = App._fieberSel['1'];
        const letzte = lines.map(l => platz(+l.getAttribute('points').trim().split(' ').pop().split(',')[1]));
        return { md, n, H, anz: lines.length, pts: lines.map(l => l.getAttribute('points').trim().split(' ').length),
            runden, letzte, amtlich: sel.map(id => Engine.teams[id].rank), titel: (document.querySelector('#content svg circle title') || {}).textContent };
    });
    pruef('drei Linien als Vorgabe', r.anz === 3, r);
    pruef('ein Punkt je Spieltag', r.pts.every(p => p === r.md), r);
    pruef('letzter Punkt = amtlicher Platz', r.letzte.join() === r.amtlich.join(), r);
    // Selbsttest: Tausch zurück, sonst hängen die folgenden Klicks am verdorbenen Stand statt sauber zu melden
    if (SELBST) await page.evaluate(() => { const ts = Object.values(Engine.teams).filter(t => t.leagueId === '1'); const a = ts.find(t => t.rank === 1), b = ts.find(t => t.rank === 10); a.rank = 10; b.rank = 1; App.loadLeague('1'); });
    pruef('Hin- und Rueckrunde beschriftet', r.runden.join() === 'Hinrunde,Rückrunde', r.runden);
    pruef('Hover-Titel', /· 1\. Spieltag: Platz \d+$/.test(r.titel || ''), r.titel);
    await page.screenshot({ path: path.join(SHOT, `${name}-vorgabe.png`), fullPage: false });
    // Chip an / aus
    const id = await page.evaluate(() => Object.values(Engine.teams).filter(t => t.leagueId === '1').sort((a, b) => b.rank - a.rank)[0].id);
    await page.locator(`button[onclick="App._fieberToggle('1','${id}')"]`).click();
    await warte(400);
    const an = await page.evaluate(() => document.querySelectorAll('#content svg polyline').length);
    pruef('Chip fuegt Linie hinzu', an === 4, an);
    await page.screenshot({ path: path.join(SHOT, `${name}-vier.png`), fullPage: false });
    await page.locator(`button[onclick="App._fieberToggle('1','${id}')"]`).click();
    await warte(400);
    const aus = await page.evaluate(() => document.querySelectorAll('#content svg polyline').length);
    pruef('zweiter Tipp entfernt Linie', aus === 3, aus);
    // Steckbrief: Platz in der LIGA-Zeile + eigene Kurve mit genau einer Linie
    await page.evaluate(id => App.showSteckbrief(id), id);
    await warte(500);
    const sb = await page.evaluate(id => { const m = document.querySelector('.modal-content'); return { platz: /Platz (\d+)/.exec(m.innerText)?.[1], amtlich: String(Engine.teams[id].rank), linien: m.querySelectorAll('svg polyline').length, pts: (m.querySelector('svg polyline')?.getAttribute('points') || '').trim().split(' ').length, md: Engine.ligaMd('1') }; }, id);
    pruef('Steckbrief: Platz + eine Kurve', sb.platz === sb.amtlich && sb.linien === 1 && sb.pts === sb.md, sb);
    await page.screenshot({ path: path.join(SHOT, `${name}-steckbrief.png`), fullPage: false });
    // Desktop: Kurve füllt die Breite (Vollbild) und zeichnet sich nach klein → groß neu, statt die Handy-Kurve aufzublasen
    if (name === 'desktop') {
        await page.locator('button', { hasText: 'Schließen' }).first().click();   // Steckbrief schließen
        await warte(300);
        const masse = () => page.evaluate(() => { const svg = document.querySelector('#fieber-kurve svg') || [...document.querySelectorAll('#content svg')].filter(s => s.querySelector('polyline')).pop(), c = document.getElementById('content'), box = svg.parentElement;
            const t = [...svg.querySelectorAll('text')].find(e => e.textContent === 'Hinrunde');
            return { svgB: Math.round(svg.getBoundingClientRect().width), contB: c.clientWidth, schrift: Math.round(t.getBoundingClientRect().height), kompakt: !svg.getAttribute('width'), quer: box.scrollWidth - box.clientWidth }; });
        for (const w of [1400, 1920]) {
            await page.setViewportSize({ width: w, height: 900 }); await warte(700);
            const m = await masse();
            pruef('Breite ' + w + ': Kurve füllt den Inhalt', m.svgB >= 0.9 * m.contB && m.quer <= 1 && !m.kompakt, m);
        }
        // wie beim Nutzer: im kleinen Fenster wird gezeichnet (Spieltag weiter, Reiter neu), dann wieder groß
        await page.setViewportSize({ width: 600, height: 900 }); await warte(700);
        await page.evaluate(() => App.loadLeague('1')); await warte(300);
        await page.setViewportSize({ width: 1920, height: 900 }); await warte(700);
        const m = await masse();
        pruef('klein → groß: Desktop-Kurve neu gezeichnet, Schrift normal', !m.kompakt && m.schrift <= 20 && m.svgB >= 0.9 * m.contB, m);
        await page.screenshot({ path: path.join(SHOT, 'desktop-1920-nach-resize.png'), fullPage: false });
    }
    // Handy: Aktionen zuklappen -> Vereinsliste füllt den frei gewordenen Platz (kein grauer Leerraum bis zur Aktionsleiste)
    if (name === 'handy') {
        if (await page.evaluate(() => !!document.querySelector('.modal-content'))) await page.locator('button', { hasText: 'Schließen' }).first().click();
        await page.evaluate(() => { const b = document.getElementById('save-bar'); if (b.classList.contains('collapsed')) App._saveBarToggle(); document.getElementById('content').scrollTop = 0; });
        await warte(300);
        const hoeheAuf = await page.evaluate(() => document.getElementById('fieber-liste').getBoundingClientRect().height);
        await page.evaluate(() => { App._saveBarToggle(); document.getElementById('content').scrollTop = 0; });
        await warte(300);
        const z = await page.evaluate(h0 => { const li = document.getElementById('fieber-liste'), c = document.getElementById('content');
            // frei = Abstand Listenunterkante (+ 12 Rand + 16 Innenabstand) bis zum unteren Rand von #content (scrollHeight taugt nicht, nie < clientHeight)
            const frei = Math.round(c.getBoundingClientRect().bottom - li.getBoundingClientRect().bottom - 12 - 16);
            return { vorher: Math.round(h0), nachher: Math.round(li.getBoundingClientRect().height), frei, voll: li.scrollHeight <= li.clientHeight + 1 }; }, hoeheAuf);
        // kein Leerraum unter der Liste, solange sie noch scrollen müsste
        if (process.env.FIEBER_DEBUG) console.log('Aktionen zu:', JSON.stringify(z));
        pruef('Aktionen zu: Vereinsliste füllt den Platz', z.frei <= 2 || z.voll, z);
        await page.screenshot({ path: path.join(SHOT, 'handy-aktionen-zu.png'), fullPage: false });
        await page.evaluate(() => App._saveBarToggle());
    }
    const breit = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    pruef('Seite scrollt nicht waagerecht', breit <= 1, breit);
    pruef('keine JS-Fehler', !fehler.length, fehler);
    await ctx.close();
}

await lauf('desktop', { viewport: { width: 1400, height: 900 } });
await lauf('handy', { viewport: { width: 393, height: 851 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
await browser.close();
if (befunde.length) { console.log('BEFUND\n' + befunde.join('\n')); process.exit(1); }
console.log('OK  Fieberkurve: Vorgabe, Punkte je Spieltag, amtlicher Platz, Chips, Handy');
