// Steckbrief: Umschalter Beides/Historisch/Simuliert der Ligazugehörigkeit (Nutzer 26.12.2026), template.html, Desktop + Handy.
//   node .claude/skills/run/ligazugehoerigkeit_schalter_check.mjs [port] [--selbsttest]   Selbsttest: historischer Anteil fehlt – muss durchfallen
import { chromium } from 'playwright';
import fs from 'node:fs';
const SELBST = process.argv.includes('--selbsttest'), PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SIM = 3;
fs.mkdirSync('docs/ligazugehoerigkeit', { recursive: true });
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1300, height: 900 } }], ['handy', { viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([art, o]) => {
    const p = await (await b.newContext(o)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    const bereit = async () => { await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 }); await p.evaluate(() => HistExt.load()); if (SELBST) await p.evaluate(() => { App._sbHistAnteil = () => ({}); }); };
    const klick = m => { const l = p.locator('.sb-lz-b', { hasText: m }); return art === 'handy' ? l.tap() : l.click(); };
    const stand = () => p.evaluate(() => { const e = document.getElementById('sb-lz'), k = e && e.querySelector('.sb-lz-kopf'), B = [...e.querySelectorAll('.sb-lz-b')];
        return { n: k ? parseInt(k.textContent.match(/(\d+) Saison/)[1]) : 0, an: (e.querySelector('.sb-lz-b.an') || {}).textContent || '', knoepfe: B.length, zu: e.scrollWidth > e.clientWidth + 1, hoch: B.length ? Math.round(B[0].getBoundingClientRect().height) : 0, text: e.innerText.replace(/\s+/g, ' ').slice(0, 330) }; });
    const auf = async id => { await p.evaluate(i => App.showSteckbrief(i), id); await p.waitForTimeout(900); return stand(); };
    await p.goto(`http://localhost:${PORT}/template.html`); await bereit();
    // Alle Vereine, vor der ersten gespielten Saison: historischer Anteil je Liga = Ewige Tabelle (Jahre und Titel)
    const alle = await p.evaluate(() => { const ew = Engine.archive.ewige, x = HistExt.loaded(), RM = HistExt.remap(), H = {}, ids = new Set(); for (const l in ew) for (const id in ew[l]) ids.add(id);
        const L = [...ids].filter((_, i) => i % 12 === 0), ab = []; L.forEach(id => { const a = App._ewigeEigen(ew, id), h = App._sbHistAnteil(id) || {};
            new Set([...Object.keys(a), ...Object.keys(h)]).forEach(l => { const s = a[l] || {}, i = h[l] || {}; if ((s.years || 0) !== (i.years || 0) || (s.titles || 0) !== (i.titles || 0)) ab.push(`${id} ${l}: ewig ${s.years}/${s.titles}, hist ${i.years}/${i.titles}`); }); });
        return { n: L.length, ab: ab.length, bsp: ab.slice(0, 6) }; });
    ok(alle.n > 400 && !alle.ab, `${art}: historischer Anteil = Ewige Tabelle bei ${alle.n} Vereinen, ${alle.ab} Abweichungen ${alle.bsp.join(' | ')}`);
    await p.evaluate(n => { Engine.fastMode = true; for (let i = 0; i < n; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); } Engine.fastMode = false; }, SIM);
    const ID = 'scpreussenmuenster_1202', beides = await auf(ID); ok(beides.an === 'Beides' && beides.knoepfe === 3 && !beides.zu && (art !== 'handy' || beides.hoch >= 32), `${art}: Standard Beides ${JSON.stringify(beides)}`);
    // Soll der Vizetitel unabhängig von der Anzeige aus Engine.history
    const soll = await p.evaluate(id => ({ v: Engine.history.filter(h => h.teams[id] && h.teams[id].rank === 2).length, t: Engine.history.filter(h => h.teams[id] && h.teams[id].rank === 1).length }), ID);
    if (befund.length && !beides.knoepfe) return;
    await klick('Historisch'); const h = await stand(); if (!SELBST) await p.locator('.modal-content').screenshot({ path: `docs/ligazugehoerigkeit/schalter-historisch-${art}.png` });
    await klick('Simuliert'); const s = await stand(); if (!SELBST) await p.locator('.modal-content').screenshot({ path: `docs/ligazugehoerigkeit/schalter-simuliert-${art}.png` });
    const zahl = (t, z) => [...t.matchAll(new RegExp(z + ' (\\d+)', 'gu'))].reduce((a, m) => a + +m[1], 0);
    ok(s.n === SIM + 1, `${art}: Simuliert = ${SIM} gespielte + laufende: ${s.n}`); ok(h.n + s.n === beides.n, `${art}: ${h.n} + ${s.n} = ${beides.n}`);
    ok(zahl(s.text, '🥈') === soll.v && zahl(s.text, '🏆') === soll.t && zahl(h.text, '🥈') + zahl(s.text, '🥈') === zahl(beides.text, '🥈'), `${art}: Titel/Vize simuliert ${soll.t}/${soll.v}, Vize gesamt ${zahl(beides.text, '🥈')}`);
    // Vereine mit Titel bzw. Vize AUS DER SIMULATION: Zahl je Modus gegen Engine.history
    const TV = await p.evaluate(() => [1, 2].map(rk => { const n = {}; Engine.history.forEach(h => { for (const id in h.teams) if (h.teams[id].rank === rk && h.teams[id].leagueId) n[id] = (n[id] || 0) + 1; }); const id = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; return { id, n: n[id], rk }; }));
    for (const t of TV) { const z = t.rk === 1 ? '🏆' : '🥈'; await auf(t.id); await klick('Beides'); const x = zahl((await stand()).text, z); await klick('Simuliert'); const y = zahl((await stand()).text, z);
        await klick('Historisch'); const w = zahl((await stand()).text, z); await klick('Simuliert'); ok(t.n > 0 && y === t.n && w + y === x, `${art}: ${t.id} ${z} simuliert ${y} (Soll ${t.n}), historisch ${w}, beides ${x}`); }
    await p.evaluate(() => { Engine._archiveDirty = true; Engine.saveGame(); Engine.saveAbschluss(); }); await p.waitForTimeout(1500); await p.reload(); await bereit();
    const r = await auf(ID); ok(r.an === 'Simuliert' && r.n === SIM + 1, `${art}: nach Neuladen gemerkt (${r.an}, ${r.n})`);
    const a = await auf('hist_fa_altchemnitzerbsc'); ok(a.n === 3 && a.knoepfe === 0, `${art}: Verein nur aus der Historie zeigt alles, ohne Umschalter (${a.n}, ${a.knoepfe})`);
    ok(!fehler.length, `${art}: keine JS-Fehler ${fehler.slice(0, 2)}`);
}));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
