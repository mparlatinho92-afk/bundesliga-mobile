// Chronik je Saison GENAU EINMAL (Nutzer 24.12.2026: „2025/26 fehlt, 2026/27 zählt doppelt“ in Relegation und Siegerliste) – über alle Wege,
// die die Datenbank ändern: Saison für Saison, Multi-Sim, rückgängig, Saison löschen, Neuladen.
//   node .claude/skills/run/chronik_wege_check.mjs [port]
import { chromium } from 'playwright';
import { readFileSync } from 'fs';
const SELBST = process.argv.includes('--selbsttest');   // ohne Heilung und ohne Auto-Save-Abgleich: heil* und autoSaveAlt MÜSSEN durchfallen
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334;
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
const wege = {
    einzeln: async (p, h) => { for (let i = 0; i < 3; i++) await h.saison(); },
    einzelnMitNeuladen: async (p, h) => { for (let i = 0; i < 3; i++) { await h.saison(); await h.neu(); } },
    multi: async (p, h) => { await h.multi(3); },
    multiNeuladenMulti: async (p, h) => { await h.multi(1); await h.neu(); await h.multi(2); },
    multiZurueckMulti: async (p, h) => { await h.saison(); await h.multi(2); await p.evaluate(() => App.megaSimRueckgaengig()); await p.waitForTimeout(3000); await h.bereit(); await h.multi(2); },
    loeschenNeu: async (p, h) => { await h.saison(); await h.saison(); await p.evaluate(() => App.deleteCurrentSeason()); await p.waitForTimeout(500); await h.ende(); await h.saison(); },
    loeschenErste: async (p, h) => { await h.saison(); await p.evaluate(() => App.deleteCurrentSeason()); await h.ende(); await h.saison(); await h.saison(); },
    autoSaveAlt: async (p, h) => { await h.saison(); await p.evaluate(() => { for (let i = 0; i < 3; i++) Engine.playNextMatchday(); Engine.saveGame(); }); await p.waitForTimeout(2500);
        const alt = await p.evaluate(() => { const a = { raw: localStorage.getItem('ba_save_v66'), res: localStorage.getItem('ba_res_v66'), sid: Engine.saveId, savedAt: Date.now(), matchday: 3, y: Engine.currentSeasonOffset }; return JSON.stringify(a); });
        await h.saison(); await p.waitForTimeout(2500); await p.evaluate(a => { sessionStorage.setItem(App._AUTOSAVE_KEY, a); App.restoreAutoSave(); }, alt); await p.waitForTimeout(2500); await h.saison(); },
    // beschädigte Altstände (Heilung beim Laden): Archiv ohne erste Saison · Datenbank lückenhaft/doppelt · Saison doppelt gezählt
    heilArchiv: async (p, h) => { for (let i = 0; i < 3; i++) await h.saison(); await h.merk(); await h.kaputt(() => { const s = Engine.history[0]; Engine.history.splice(0, 1); const t = Engine.teams; const d = IDBStore.deleteSeason; IDBStore.deleteSeason = () => {}; Engine.teams = {}; Engine._unarchiveSeason(s); Engine.teams = t; IDBStore.deleteSeason = d; Engine.archive.delSeasons = []; }); await h.neu(); },
    heilDatenbank: async (p, h) => { for (let i = 0; i < 3; i++) await h.saison(); await h.merk(); await p.waitForTimeout(2500); await p.evaluate(() => { window.__fertig = false; const q = window.__q = indexedDB.open('ba_archive_v1'); q.onsuccess = () => {
        const t = window.__t = q.result.transaction(['champions', 'relegation', 'season_tables'], 'readwrite'), c = t.objectStore('champions'); t.oncomplete = () => { window.__fertig = true; };
        t.objectStore('relegation').delete('2025/26'); t.objectStore('season_tables').delete('2025/26|1'); const g = c.getAll(), k = c.getAllKeys();
        k.onsuccess = () => g.result.forEach((z, i) => { if (z.y === '2025/26') c.delete(k.result[i]); if (z.y === '2026/27') { const n = { ...z }; delete n[c.keyPath]; c.add(n); } }); }; }); await p.waitForFunction(() => window.__fertig, null, { timeout: 20000 }); await h.neu(); },
    heilDoppelt: async (p, h) => { for (let i = 0; i < 3; i++) await h.saison(); await h.merk(); await h.kaputt(() => { const s = Engine.history[1], r = Engine.archive.relegation.find(x => x.y === s.year); Engine._archiveSeason(s, r.results); Engine._idbPending = null; Engine.history.splice(1, 0, s); }); await h.neu(); },
    sofortNeuladen: async (p, h) => { for (let i = 0; i < 3; i++) { await p.evaluate(() => { Engine.simulateFullSeason(); App.showSeasonEnd(); location.reload(); }); await p.waitForTimeout(1500); await h.bereit(); } },
    multiSofortNeuladen: async (p, h) => { for (let i = 0; i < 2; i++) { await p.evaluate(() => { for (let k = 0; k < 2; k++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); } Engine.saveNachBild(); location.reload(); }); await p.waitForTimeout(1500); await h.bereit(); } },
    kurzWarten: async (p, h) => { for (const ms of [5, 40, 150]) { await p.evaluate(ms => { Engine.simulateFullSeason(); App.showSeasonEnd(); setTimeout(() => location.reload(), ms); }, ms); await p.waitForTimeout(1800); await h.bereit(); } },
};
const lauf = async (name) => {
    const p = await (await b.newContext({ viewport: { width: 1300, height: 900 } })).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); if (process.env.NAV) p.on('framenavigated', f => console.log('  nav', name, Date.now() % 1e6, f.url())); p.on('dialog', d => d.accept());
    if (SELBST) await p.route(/(game_engine|save_manager)\.js/, async r => { const n = /game_engine/.test(r.request().url()) ? 'game_engine.js' : 'app/save_manager.js'; await r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: readFileSync(n, 'utf8').replace('_chronikHeilen: function() {', '_chronikHeilen: function() { return Promise.resolve(null);').replace('if (zielOff < Engine.currentSeasonOffset)', 'if (false)') }); });
    let vorher = null; const summe = () => p.evaluate(() => JSON.stringify(Object.entries(Engine.archive.ewige['4-2']).map(([id, e]) => [id, e.years, e.w, e.d, e.l, e.gf, e.ga, e.titles]).filter(e => e[1]).sort()));
    const h = { merk: async () => { vorher = await summe(); }, kaputt: async f => { await p.waitForTimeout(2500); await p.evaluate(`(${f})(); Engine._archiveDirty = true; Engine.saveGame(); Engine.saveAbschluss();`); },
        bereit: () => p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 }),
        saison: async () => { await p.evaluate(() => { Engine.simulateFullSeason(); App.showSeasonEnd(); }); await p.waitForTimeout(700); }, ende: async () => { await p.evaluate(() => App.showSeasonEnd()); await p.waitForTimeout(700); },
        neu: async () => { await p.waitForTimeout(1500); await p.reload(); await h.bereit(); },
        multi: async n => { await p.evaluate(async n => { const s0 = Engine.currentSeasonOffset; await App._megaSicherung(Engine.getFormattedSeason()).then(ok => { if (!ok) throw new Error('keine Sicherung'); }); const label = Engine.getFormattedSeason();
            for (let i = 0; i < n; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); } App._megaSichSetzen({ sid: Engine.saveId, y0: s0, y1: Engine.currentSeasonOffset, label, n }); Engine.saveNachBild(); }, n); await p.waitForTimeout(2500); } };
    await p.goto(`http://localhost:${PORT}/template.html`); await h.bereit(); await wege[name](p, h); await p.waitForTimeout(1500);
    const r = await p.evaluate(async () => { const soll = []; for (let i = 0; i < Engine.currentSeasonOffset; i++) soll.push(Engine.getFormattedSeason(i)); const n = l => { const o = {}; l.forEach(y => { if (parseInt(y) >= 2025) o[y] = (o[y] || 0) + 1; }); return o; };
        const ch = n((await IDBStore.getChampions('4-2')).map(c => c.y)), rel = n((await IDBStore.getRelegation()).map(c => c.y)), A = Engine.archive;
        return { soll, ch, rel, ach: n((A.champions['4-2'] || []).map(c => c.y)), arel: n(A.relegation.map(c => c.y)), hist: Engine.history.map(x => x.year) }; });
    const gleich = !vorher || vorher === await summe();
    const gut = o => Object.keys(o).length === r.soll.length && r.soll.every(y => o[y] === 1);
    ok(gut(r.ch) && gut(r.rel) && gut(r.ach) && gut(r.arel) && String(r.hist) === String(r.soll) && !fehler.length && gleich, `${name}: ${gut(r.ch) && gut(r.rel) && gut(r.ach) && gut(r.arel) ? r.soll.join(' ') : JSON.stringify(r)} ${gleich ? '' : 'Ewige Tabelle weicht ab '}${fehler.slice(0, 2)}`);
    await p.context().close();
};
const NUR = process.argv.slice(2).filter(a => wege[a]), Q = NUR.length ? NUR : Object.keys(wege); await Promise.all([0, 1, 2].map(async () => { while (Q.length) { const n = Q.shift(); try { await lauf(n); } catch (e) { ok(false, n + ' Abbruch: ' + e.stack.slice(0, 600)); } } }));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
