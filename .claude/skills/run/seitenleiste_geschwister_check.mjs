// Seitenleiste: Geschwisterligen (dieselbe Liga darüber) je in einem Rahmen, Einzelne ohne; zugeklappte Ebene ohne Rahmen; kein Name abgeschnitten.
// Aufruf: Server auf 3334, node .claude/skills/run/seitenleiste_geschwister_check.mjs [--kaputt]   BILDER=<ordner> legt Bilder ab
import { chromium } from 'playwright';
const kaputt = process.argv.includes('--kaputt'), b = await chromium.launch(); let schlecht = 0;
const ok = (n, x, d) => { console.log(`${x ? '✓' : '✗'} ${n}: ${d}`); if (!x) schlecht++; };
for (const [name, w, h, mobil] of [['Desktop', 1300, 1500, false], ['Handy', 360, 780, true]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: mobil, hasTouch: mobil, deviceScaleFactor: 2 })).newPage(), fehler = [];
    p.on('dialog', d => d.accept()); p.on('pageerror', e => fehler.push(e.message));
    await p.goto('http://localhost:3334/template.html'); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.leagues && document.querySelector('#league-list [data-lid]'), null, { timeout: 60000 });
    const auf = async () => { if (mobil && await p.evaluate(() => document.getElementById('sidebar').getBoundingClientRect().left < 0)) { await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.innerText.trim() === '☰').click()); await p.waitForTimeout(500); } };
    await auf();
    if (kaputt) await p.evaluate(() => { const r = document.querySelectorAll('.sb-gesch')[1]; r.after(r.lastElementChild); });
    await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const soll = {}; Object.values(Engine.leagues).forEach(l => { const e = Engine.UP_MAP[l.id]; if (e) (soll[l.level + '>' + e] = soll[l.level + '>' + e] || []).push(l.id); });
        const k = a => a.map(g => g.slice().sort().join('/')).sort().join(' ');
        const ist = [...document.querySelectorAll('.sb-gesch')].map(g => [...g.children].map(x => x.dataset.lid));
        return { soll: k(Object.values(soll).filter(g => g.length > 1)), ist: k(ist), n: ist.length, alle: document.querySelectorAll('#league-list [data-lid]').length, ligen: Object.keys(Engine.leagues).length,
            ab: [...document.querySelectorAll('#league-list [data-lid]')].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.dataset.lid), breit: document.getElementById('sidebar').offsetWidth, links: Math.round(document.getElementById('sidebar').getBoundingClientRect().left) }; });
    ok(`${name} Rahmen`, r.n > 3 && r.soll === r.ist && r.alle === r.ligen, `${r.n} Rahmen, ${r.alle}/${r.ligen} Ligen${r.soll === r.ist ? '' : '\n  soll ' + r.soll + '\n  ist  ' + r.ist}`);
    ok(`${name} Namen`, !r.ab.length && r.breit > 100 && r.links >= 0, `abgeschnitten: ${r.ab.join() || 'keine'}, Leiste ${r.breit}px ab ${r.links}`);
    if (process.env.BILDER) for (const hell of [false, true]) { await p.evaluate(x => { document.body.classList.toggle('light', x); document.getElementById('league-list').scrollTop = document.querySelector('.sb-gesch').offsetTop - 160; }, hell); await p.waitForTimeout(500);
        await p.locator('#sidebar').screenshot({ path: `${process.env.BILDER}/sb_${name}_${hell ? 'hell' : 'dunkel'}.png` }); }
    const z = await p.evaluate(() => { App._ebenenSetzen([4, 5, 6, 7, 8]); const n = document.querySelectorAll('.sb-gesch').length; App.loadLeague('6-2'); App.renderSidebar(); const m = document.querySelectorAll('.sb-gesch').length, a = !!document.querySelector('#league-list [data-lid="6-2"]'); App._ebenenSetzen([]); return [n, m, a].join(); });
    ok(`${name} zugeklappt`, z === '0,0,true', z + ' (Rahmen, Rahmen mit gewählter Liga, gewählte Liga sichtbar)');
    ok(`${name} Skriptfehler`, !fehler.length, fehler.join(' | ') || 'keine');
}
await b.close(); console.log(schlecht ? `BEFUND (${schlecht})` : 'Bestanden'); process.exit(schlecht ? 1 : 0);
