// Bilanz der Relegations-Ansicht (Nutzer 24.12.2026: „die Regionalliga Nord hat 6x 1860 München, 3x Schweinfurt“): jeder Verein darf nur für
// Saisons zählen, in denen er in der gezeigten Liga spielte. Soll aus Quellen AUSSERHALB der Relegationsdaten: Liga des Vereins laut
// Abschlusstabelle (IndexedDB + HistExt), Paarungen aus der angezeigten Chronik. Ist = Bilanz im DOM. Mobil: nichts ragt heraus.
//   node .claude/skills/run/relegation_bilanz_check.mjs [port] [--selbsttest]   Selbsttest: index.html v0.8.240 (alte Zählung) – muss durchfallen
import { chromium } from 'playwright';
import * as fs from 'node:fs';
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SELBST = process.argv.includes('--selbsttest');
fs.mkdirSync('docs/relegation', { recursive: true });
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
const p = await (await b.newContext({ viewport: { width: 1300, height: 900 } })).newPage(), fehler = [];
p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
await p.goto(`http://localhost:${PORT}/${SELBST ? 'index' : 'template'}.html`);
await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 60000 });
await p.evaluate(() => { for (let i = 0; i < 6; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); } Engine._idbFlush && Engine._idbFlush(); Engine.saveGame && Engine.saveGame(); });
await p.waitForTimeout(4000);
const wo = await p.evaluate(async () => { const m = {}; await IDBStore.scanSeasonTables(t => { (t.rows || []).forEach(r => { (m[r.id + '|' + t.y] = m[r.id + '|' + t.y] || []).push(t.lid); }); }, true); return m; });
const zeige = async lid => { await p.evaluate(l => { App.loadLeague(l); const t = [...document.querySelectorAll('#content button, #content .btn, #content .tab, button')].find(x => /⚔\s*Relegation/.test(x.textContent)); if (t) t.click(); }, lid);
    await p.waitForFunction(() => document.getElementById('rel-chron') && !/lädt/.test(document.getElementById('rel-chron').textContent), null, { timeout: 15000 });
    return p.evaluate(() => { const id = x => (x.getAttribute('onclick').match(/'([^']+)'/) || [])[1], q = '[onclick*="showSteckbrief"]', paare = [];
        const alt = !document.querySelector('.rel-s');   // alter Aufbau nur für den Selbsttest gegen index.html
        document.querySelectorAll('#rel-chron > div').forEach(s => { const y = s.firstElementChild.textContent.trim(); (alt ? [...s.children].slice(1) : [...s.querySelectorAll('.rel-d')]).forEach(z => { const c = [...z.querySelectorAll(q)];
            if (c.length === 2) paare.push({ y, v: c.map(id), sieg: c.findIndex(k => alt ? /gold/.test(k.parentElement.getAttribute('style') || '') : k.classList.contains('rel-w')) }); }); });
        const bil = [...document.querySelectorAll('.statcols-side ' + q)].map(x => ({ id: id(x), name: x.textContent, z: x.parentElement.lastElementChild.textContent.match(/\d+/g).map(Number) }));
        return { paare, bil, roh: [...new Set(document.querySelector('.statcols').innerText.match(/hist_\w+/g) || [])] }; }); };
for (const lid of ['4-1', '4-2', '4-3', '4-4', '4-5', '3', '2', '1']) {
    const { paare, bil, roh } = await zeige(lid), soll = {}; let unklar = 0;
    paare.forEach(q => q.v.forEach((id, i) => { const l = wo[id + '|' + q.y]; if (!l) unklar++; if (!l || !l.includes(lid)) return; const s = soll[id] || (soll[id] = [0, 0, 0]); s[0]++; s[i === q.sieg ? 1 : 2]++; }));
    const falsch = bil.filter(x => String(soll[x.id]) !== String(x.z)).map(x => `${x.name} ${x.z} statt ${soll[x.id] || 'nie in dieser Liga'}`);
    const max = Math.max(0, ...Object.values(soll).map(s => s[0]));
    ok(bil.length === Math.min(8, Object.keys(soll).length) && bil.length > 0 && bil[0].z[0] === max && !falsch.length, `${lid}: ${paare.length} Duelle, ${bil.length} in der Bilanz, ohne Tabelle ${unklar}${falsch.length ? ' · falsch: ' + falsch.join(' | ') : ' · ' + bil.slice(0, 3).map(x => x.name + ' ' + x.z.join('/')).join(', ')}`);
    if (roh.length) ok(false, `${lid}: rohe Kennung statt Vereinsname: ${roh}`);
    if (lid === '4-2' && !SELBST) { await p.setViewportSize({ width: 1600, height: 1000 }); await zeige(lid);
        const luecke = await p.evaluate(() => Math.max(...[...document.querySelectorAll('.rel-d')].map(d => { const k = [...d.children].map(x => x.getBoundingClientRect()), i = d.querySelector('.rel-h img, .rel-h i').getBoundingClientRect(); return k[1].left - i.right; })));
        ok(luecke <= 24, `Desktop: Abstand Verein – Ergebnis höchstens ${Math.round(luecke)}px`);
        await p.locator('.rel-view').screenshot({ path: 'docs/relegation/bilanz_desktop.png' }); await p.evaluate(() => document.body.classList.add('light')); await p.locator('.rel-view').screenshot({ path: 'docs/relegation/bilanz_desktop_hell.png' }); await p.evaluate(() => document.body.classList.remove('light')); await p.setViewportSize({ width: 390, height: 844 }); await zeige(lid);
        const eng = await p.evaluate(() => { const v = document.querySelector('.rel-view'); return { quer: v.scrollWidth - v.clientWidth, rumpf: [...document.querySelectorAll('.rel-e')].filter(x => x.scrollWidth > x.clientWidth).length }; });
        ok(eng.quer <= 0 && !eng.rumpf, `Handybreite: nichts überläuft ${JSON.stringify(eng)}`); await p.locator('#rel-chron').screenshot({ path: 'docs/relegation/bilanz_handy_liste.png' });
        const u = await p.evaluate(() => { const s = document.querySelector('.statcols-side').getBoundingClientRect(); return Math.round(s.right - innerWidth); });
        ok(u <= 0, `Handybreite: Bilanz ragt ${u}px über den Rand`); await p.locator('.statcols-side').screenshot({ path: 'docs/relegation/bilanz_handy.png' }); await p.setViewportSize({ width: 1300, height: 900 }); }
}
ok(!fehler.length, 'keine JS-Fehler ' + fehler.slice(0, 2)); await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
