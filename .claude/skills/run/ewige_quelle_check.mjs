// Ewige Tabelle einer Liga: Filter Beides/Historisch/Simuliert (Nutzer 26.12.2026), template.html, Desktop + Handy.
//   node .claude/skills/run/ewige_quelle_check.mjs [port] [--selbsttest]   Selbsttest: Vorgänger-Ligen fehlen im historischen Teil – muss durchfallen
import { chromium } from 'playwright';
import fs from 'node:fs';
const SELBST = process.argv.includes('--selbsttest'), PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SIM = 3;
fs.mkdirSync('docs/ewige-mobil', { recursive: true });
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1300, height: 900 } }], ['handy', { viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([art, o]) => {
    const p = await (await b.newContext(o)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    const bereit = async () => { await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 }); await p.evaluate(() => HistExt.load());
        if (SELBST) await p.evaluate(() => { HistExt.ligaVorgaenger = () => []; }); };
    await p.goto(`http://localhost:${PORT}/template.html`); await bereit();
    // 1) vor der ersten gespielten Saison: historische Summen = archive.ewige, alle Ligen, alle Felder, Schalter „frühere Ebenen“ an und aus
    const v = await p.evaluate(() => { const F = ['years', 'p', 'w', 'd', 'l', 'gf', 'ga', 'pts', 'titles', 'promotions'], A = Engine.archive, ab = []; let n = 0;
        for (const an of [true, false]) { localStorage.setItem('ba_fe_zaehlen', an ? '1' : '0');
            for (const l in GAME_DATA.leagues) { const h = App._ewHistSummen([l]), e = A.ewige[l] || {}, f = (!an && A.histExtFe[l]) || {};
                new Set([...Object.keys(e), ...Object.keys(h)]).forEach(id => { n++; F.forEach(k => { const s = ((e[id] || {})[k] || 0) - ((f[id] || {})[k] || 0), i = (h[id] || {})[k] || 0; if (s !== i) ab.push(`${l} ${id} ${k} ${s}/${i} fe=${an}`); }); }); } }
        localStorage.removeItem('ba_fe_zaehlen'); return { n, ab: ab.length, bsp: ab.slice(0, 5) }; });
    ok(v.n > 5000 && !v.ab, `${art}: historische Summen = Ewige Tabelle, ${v.n} Zeilen × 10 Felder, ${v.ab} Abweichungen ${v.bsp.join(' | ')}`);
    await p.evaluate(n => { Engine.fastMode = true; for (let i = 0; i < n; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); } Engine.fastMode = false; Engine._archiveDirty = true; Engine.saveGame(); Engine.saveAbschluss(); }, SIM);
    await p.waitForTimeout(1500);
    // 2) je Ansicht: historisch + simuliert = beides (Jahre, Spiele, Punkte, Titel, Aufstiege); simuliert gegen Engine.history
    const lese = (lid, combi, stand, idx) => p.evaluate(async ([lid, combi, stand, idx]) => {
        App.activeLeague = lid; App.viewHistoryOffset = null; App.ewigeSeasonIdx = idx;
        const c = combi ? App._ewigeCombiFor(lid) : null; if (combi && !c) return null; const lids = c ? c.ids : [lid], out = {};
        if (stand) { App._ewigeStand(lids, 2026); await App._ewSt.prom; }
        for (const q of ['b', 'h', 's']) { localStorage.setItem('ba_ew_quelle', q); const d = document.createElement('div'); d.innerHTML = App._renderEwigeTabelle(lid, c, stand); const T = out[q] = {};
            d.querySelectorAll('#ew-tab tbody tr').forEach(tr => { const z = i => parseInt(tr.children[i].textContent) || 0; T[tr.querySelector('.tmn').getAttribute('onclick').match(/'(.+)'/)[1]] = [z(4), z(5), z(6), z(7), z(13)]; });
            out[q + 'K'] = d.querySelectorAll('#ew-quelle button').length; }
        localStorage.removeItem('ba_ew_quelle');
        const bis = idx != null ? idx + 1 : stand ? Engine.history.filter(h => parseInt(h.year) <= parseInt(stand)).length : Engine.history.length, soll = {};
        Engine.history.slice(0, bis).forEach(h => Object.entries(h.teams).forEach(([id, t]) => { if (lids.includes(t.leagueId)) { const e = soll[id] = soll[id] || [0, 0, 0]; e[0]++; e[1] += t.stats.p; e[2] += t.rank === 1 ? 1 : 0; } }));
        if (idx == null && !stand) Object.entries(Engine.teams).forEach(([id, t]) => { if (lids.includes(t.leagueId)) { const e = soll[id] = soll[id] || [0, 0, 0]; e[0]++; } });
        const ab = []; new Set([...Object.keys(out.b), ...Object.keys(out.h), ...Object.keys(out.s)]).forEach(id => { const N = [0, 0, 0, 0, 0], B = out.b[id] || N, H = out.h[id] || N, S = out.s[id] || N; if (B.some((w, i) => w !== H[i] + S[i])) ab.push(`${id} ${B} ≠ ${H} + ${S}`); });
        const as = []; new Set([...Object.keys(soll), ...Object.keys(out.s)]).forEach(id => { const S = out.s[id] || [], w = soll[id] || []; if (S[0] !== w[0] || S[3] !== w[1] || S[1] !== w[2]) as.push(`${id} ${S} soll ${w}`); });
        App.ewigeSeasonIdx = null; return { nb: Object.keys(out.b).length, nh: Object.keys(out.h).length, ns: Object.keys(out.s).length, k: out.bK, ab, as }; }, [lid, combi, stand, idx]);
    const berlin = await p.evaluate(() => Object.keys(GAME_DATA.leagues).find(l => App._ewigeCombiFor(l)));
    for (const [n, ...a] of [['1', '1'], ['2', '2'], ['5-10 (Vorgänger)', '5-10'], ['Berlin gemeinsam ' + berlin, berlin, true], ['1 Stepper nach 2. Saison', '1', false, null, 1], ['5-10 Archivstand 2026/27', '5-10', false, '2026/27']]) {
        const r = await lese(a[0], !!a[1], a[2] || null, a[3] == null ? null : a[3]);
        ok(r && r.k === 3 && r.nh > 0 && r.ns > 10 && !r.ab.length && !r.as.length, `${art}: ${n}: ${r && `${r.nb} Vereine, historisch ${r.nh}, simuliert ${r.ns}, Summe falsch ${r.ab.length} ${r.ab.slice(0, 2)}, gegen Spielstand falsch ${r.as.length} ${r.as.slice(0, 2)}`}`); }
    const alt = await p.evaluate(() => [App._renderEwigeTabelle('1', null, '1999/2000'), App._renderEwigeTabelle('ddr1', null, null)].map(h => /ew-quelle/.test(h)));
    ok(!alt[0] && !alt[1], `${art}: kein Filter bei Stand 1999/2000 und DDR-Oberliga`);
    // 3) echte Bedienung, gemerkt nach Neuladen
    await p.evaluate(() => { App.tableView = 'ewige'; App.loadLeague('5-10'); });
    const klick = m => { const l = p.locator('#ew-quelle button', { hasText: m }); return art === 'handy' ? l.tap() : l.click(); };
    const st = () => p.evaluate(() => ({ an: document.querySelector('#ew-quelle .an').textContent, n: document.querySelectorAll('#ew-tab tbody tr').length, vorg: !!document.querySelector('.vorg-hinweis'), breit: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }));
    const s0 = await st(); await klick('Historisch'); const s1 = await st(); await p.waitForTimeout(300); if (!SELBST) await p.screenshot({ path: `docs/ewige-mobil/quelle-historisch-${art}.png` });
    await klick('Simuliert'); const s2 = await st(); await p.waitForTimeout(300); if (!SELBST) await p.screenshot({ path: `docs/ewige-mobil/quelle-simuliert-${art}.png` });
    ok(s0.an === 'Beides' && s1.an === 'Historisch' && s2.an === 'Simuliert' && s2.n < s1.n && s1.vorg && !s2.vorg && !s2.breit, `${art}: Bedienung ${JSON.stringify([s0, s1, s2])}`);
    await p.reload(); await bereit(); await p.evaluate(() => { App.tableView = 'ewige'; App.loadLeague('1'); }); const s3 = await st(); ok(s3.an === 'Simuliert' && s3.n < 30, `${art}: nach Neuladen gemerkt ${JSON.stringify(s3)}`);
    ok(!fehler.length, `${art}: keine JS-Fehler ${fehler.slice(0, 2)}`);
}));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
