// Layout-Entwürfe Fieberkurve mobil (nur Ansicht, ändert keinen Projektcode): überschreibt App._renderFieberkurve im
// Browser je Entwurf und macht Screenshots der Bezirksliga Nahe (lange Vereinsnamen) auf Handybreite.
// Kein Server nötig: Playwright liefert die Projektdateien unter http://bl.local/ direkt von der Platte.
// node .claude/skills/run/fieber_mobil_entwuerfe.mjs  -> docs/fieberkurve/mobil_*.png
import { chromium } from 'playwright';
import * as fs from 'node:fs';
import * as path from 'node:path';

const ROOT = path.resolve('.');
const SHOT = path.resolve('docs/fieberkurve');
fs.mkdirSync(SHOT, { recursive: true });
const LID = process.argv[2] || '8-3';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.gif': 'image/gif' };
const warte = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 393, height: 851 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const fehler = [];
page.on('pageerror', e => fehler.push(String(e)));
page.on('dialog', d => d.accept());
await page.route('http://bl.local/**', route => {
    const p = path.join(ROOT, decodeURIComponent(new URL(route.request().url()).pathname));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: MIME[path.extname(p).toLowerCase()] || 'application/octet-stream', body: fs.readFileSync(p) });
});
await page.goto('http://bl.local/template.html', { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => typeof App !== 'undefined' && App.activeLeague && document.querySelectorAll('#league-list .league-item').length > 3, null, { timeout: 90000 });
await warte(800);
for (let i = 0; i < 150 && await page.evaluate(l => Engine.ligaMd(l) < 9, LID); i++) { await page.click('#btn-play'); await warte(250); }
console.log('Spieltag', await page.evaluate(l => Engine.ligaMd(l), LID));

// Vorauswahl: Erster + zwei lange Namen (zeigt die Ellipsis)
await page.evaluate(l => {
    const ts = Object.values(Engine.teams).filter(t => t.leagueId === l).sort((a, b) => a.rank - b.rank);
    const lang = ts.slice(1).sort((a, b) => b.name.length - a.name.length).slice(0, 2);
    App._fieberSel = { [l]: [ts[0].id, ...lang.map(t => t.id)] };
    App._fieberOrig = App._renderFieberkurve;
    App.tableView = 'fieber';
}, LID);

// Gemeinsame Bausteine + vier Entwürfe, als Text in die Seite
await page.evaluate(() => {
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const wpImg = (A, t, px) => { const th = A._fieberWp(t); return th ? `<img src="${th}" width="${px}" height="${px}" style="object-fit:contain;flex-shrink:0">` : `<span style="width:${px}px;height:${px}px;border-radius:50%;background:var(--panel-3);display:inline-flex;align-items:center;justify-content:center;font-size:${Math.round(px / 2.4)}px;color:var(--muted);flex-shrink:0">${esc(t.name.replace(/^(SG|SV|FC|TuS|TSV|VfL|FSV|SC|TSG)\s+/, '').slice(0, 2))}</span>`; };
    const basis = (A, lid, teams, formSp) => {
        const R = A._fieberRaenge(lid, teams, formSp, true);
        const sel = (A._fieberSel[lid] || []).filter(id => R.rang[id]);
        return { ...R, sel, F: A._FIEBER_FARBEN, n: teams.length };
    };
    const svgKompakt = (A, lid, teams, b, sel, farben) => {
        const alt = A._FIEBER_FARBEN; if (farben) A._FIEBER_FARBEN = farben;
        try { return A._fieberSvg({ lid, n: b.n, rang: b.rang, maxMd: b.maxMd, total: b.total, sel, teams, kompakt: true }); }
        finally { A._FIEBER_FARBEN = alt; }
    };
    const kopf = txt => `<div style="padding:8px 12px 4px;font-size:12px;color:var(--muted)">${txt}</div>`;
    window._ENTWURF = {
        // A: nur Gewählte als Chips + „+ Verein“, volle Liste aufklappbar wie eine Tabelle
        A: function(lid, teams, formSp) {
            const b = basis(this, lid, teams, formSp);
            const chips = b.sel.map((id, k) => { const t = teams.find(x => x.id === id), c = b.F[k];
                return `<span style="display:inline-flex;align-items:center;gap:4px;max-width:calc(50% - 6px);box-sizing:border-box;padding:3px 7px;margin:0 4px 5px 0;border-radius:13px;border:1px solid ${c};font-size:12px;font-weight:bold;color:${c}"><span style="width:8px;height:8px;border-radius:50%;background:${c};flex-shrink:0"></span>${wpImg(this, t, 14)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(this._teamShort(id, t.name))}</span><span style="color:var(--muted);padding-left:3px;font-weight:normal">✕</span></span>`; }).join('');
            const liste = teams.map(t => { const k = b.sel.indexOf(t.id), c = k >= 0 ? b.F[k] : null;
                return `<div style="display:flex;align-items:center;gap:8px;padding:6px 12px;border-bottom:1px solid var(--border);font-size:13px"><span style="width:20px;text-align:right;color:var(--muted)">${b.rang[t.id][b.maxMd - 1]}.</span>${wpImg(this, t, 18)}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${c ? `color:${c};font-weight:bold` : ''}">${esc(t.name)}</span><span style="width:18px;height:18px;border-radius:4px;border:2px solid ${c || 'var(--border)'};background:${c || 'transparent'};color:#fff;font-size:12px;display:inline-flex;align-items:center;justify-content:center">${c ? '✓' : ''}</span></div>`; }).join('');
            return `<div id="mock">${kopf('Saisonverlauf · Platz je Spieltag')}<div style="padding:0 12px 2px">${chips}<span style="display:inline-flex;padding:3px 10px;border-radius:13px;border:1px dashed var(--border);font-size:12px;color:var(--text)">＋ Verein</span></div>
                <div style="padding:0 6px">${svgKompakt(this, lid, teams, b, b.sel)}</div>
                <details id="mock-liste"${window._A_OFFEN ? ' open' : ''}><summary style="padding:6px 12px;font-size:12px;color:var(--c-link);cursor:pointer">Vereine wählen (${b.sel.length}/8)</summary>${liste}</details></div>`;
        },
        // B: Wappenleiste (wischbar) ohne Namen, Legende mit vollen Namen unter der Kurve
        B: function(lid, teams, formSp) {
            const b = basis(this, lid, teams, formSp);
            const leiste = teams.map(t => { const k = b.sel.indexOf(t.id), c = k >= 0 ? b.F[k] : null;
                return `<span style="display:inline-flex;flex-direction:column;align-items:center;gap:2px;margin-right:6px;padding:4px;border-radius:8px;border:2px solid ${c || 'transparent'};${c ? '' : 'opacity:0.55'}">${wpImg(this, t, 30)}<span style="font-size:10px;color:${c || 'var(--muted)'};font-weight:bold">${b.rang[t.id][b.maxMd - 1]}</span></span>`; }).join('');
            const leg = b.sel.map((id, k) => { const t = teams.find(x => x.id === id);
                return `<div style="display:flex;align-items:center;gap:6px;font-size:12px;padding:2px 0"><span style="width:14px;height:3px;background:${b.F[k]};flex-shrink:0"></span>${wpImg(this, t, 14)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text)">${b.rang[id][b.maxMd - 1]}. ${esc(t.name)}</span></div>`; }).join('');
            return `<div id="mock">${kopf('Wappen antippen = Kurve an/aus')}<div style="overflow-x:auto;white-space:nowrap;padding:0 12px 6px;scrollbar-width:none">${leiste}</div>
                <div style="padding:0 6px">${svgKompakt(this, lid, teams, b, b.sel)}</div><div style="padding:2px 14px 10px">${leg}</div></div>`;
        },
        // C: alle Vereine grau im Hintergrund, rechts die aktuelle Tabelle als Wappenspalte zum Antippen
        C: function(lid, teams, formSp) {
            const b = basis(this, lid, teams, formSp);
            const rest = teams.map(t => t.id).filter(id => !b.sel.includes(id));
            const farben = [...rest.map(() => 'rgba(150,150,150,0.35)'), ...b.F];
            let svg = svgKompakt(this, lid, teams, b, [...rest, ...b.sel], farben);
            const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg), W = +vb[1], H = +vb[2];
            const zeile = Math.max(6, Math.min(12, 230 / Math.max(1, b.n - 1))), T = 26, extra = 24;
            let sp = '';
            teams.forEach(t => { const p = b.rang[t.id][b.maxMd - 1], k = b.sel.indexOf(t.id), th = this._fieberWp(t), yy = T + zeile * (p - 1);
                if (k >= 0) sp += `<rect x="${W + 2}" y="${yy - zeile / 2}" width="${extra - 3}" height="${zeile}" rx="3" fill="${b.F[k]}" opacity="0.35"/>`;
                sp += th ? `<image href="${th}" x="${W + 5}" y="${yy - zeile / 2 + 1}" width="${zeile - 2}" height="${zeile - 2}" opacity="${k >= 0 ? 1 : 0.6}"/>` : `<circle cx="${W + 5 + zeile / 2}" cy="${yy}" r="${zeile / 2 - 1}" fill="var(--panel-3)"/>`; });
            svg = svg.replace(vb[0], `viewBox="0 0 ${W + extra} ${H}"`).replace('</svg>', sp + '</svg>');
            return `<div id="mock">${kopf('Wappen rechts antippen = Kurve an/aus · graue Linien = übrige Vereine')}<div style="padding:0 6px 10px">${svg}</div></div>`;
        },
        // D: Kurve oben, Auswahl darunter zweispaltig mit fester Breite und Ellipsis
        D: function(lid, teams, formSp) {
            const b = basis(this, lid, teams, formSp);
            const knoepfe = teams.map(t => { const k = b.sel.indexOf(t.id), c = k >= 0 ? b.F[k] : null;
                return `<span style="display:flex;align-items:center;gap:4px;min-width:0;padding:4px 6px;border-radius:4px;border:1px solid ${c || 'var(--border)'};background:${c ? 'var(--panel-3)' : 'var(--panel-2)'};font-size:12px;color:${c || 'var(--muted)'};${c ? 'font-weight:bold' : ''}"><span style="flex-shrink:0">${b.rang[t.id][b.maxMd - 1]}.</span>${wpImg(this, t, 14)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(this._teamShort(t.id, t.name))}</span></span>`; }).join('');
            return `<div id="mock">${kopf('Saisonverlauf · Platz je Spieltag')}<div style="padding:0 6px">${svgKompakt(this, lid, teams, b, b.sel)}</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:6px 12px 12px">${knoepfe}</div></div>`;
        }
    };
});

async function bild(name, vorher) {
    await page.evaluate(vorher);
    await page.evaluate(l => { App.loadLeague(l); }, LID);
    await warte(700);
    const ziel = await page.$('#mock') || await page.$('#content');
    // Reiter-Leiste mit ins Bild: vom Reiter bis Ende des Entwurfs
    await page.evaluate(() => { const b = document.querySelector('button[onclick="App.setTableView(\'fieber\')"]'); if (b) b.scrollIntoView({ block: 'start' }); });
    await warte(300);
    const box = await page.evaluate(() => {
        const r = document.querySelector('button[onclick="App.setTableView(\'fieber\')"]').parentElement.getBoundingClientRect();
        const m = (document.getElementById('mock') || document.querySelector('#content svg').parentElement).getBoundingClientRect();
        return { y: r.top + scrollY, h: m.bottom - r.top };
    });
    await page.screenshot({ path: path.join(SHOT, `mobil_${name}.png`), fullPage: true, clip: { x: 0, y: box.y, width: 393, height: Math.min(box.h, 2400) } });
    console.log('Bild', `docs/fieberkurve/mobil_${name}.png`, Math.round(box.h) + 'px hoch');
}

await bild('0_heute', () => { App._renderFieberkurve = App._fieberOrig; });
await bild('A', () => { App._renderFieberkurve = window._ENTWURF.A; window._A_OFFEN = false; });
await bild('A_offen', () => { App._renderFieberkurve = window._ENTWURF.A; window._A_OFFEN = true; });
await bild('B', () => { App._renderFieberkurve = window._ENTWURF.B; });
await bild('C', () => { App._renderFieberkurve = window._ENTWURF.C; });
await bild('D', () => { App._renderFieberkurve = window._ENTWURF.D; });
if (fehler.length) console.log('JS-Fehler:', fehler.slice(0, 3));
await browser.close();
