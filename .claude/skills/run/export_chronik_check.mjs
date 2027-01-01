// Export/Import mit ALLEN gespielten Saisons (Nutzer 31.12.2026: „seltsames Limit“ – vorher kamen nur die letzten 50 mit).
// Zwei Browser-Profile: A spielt 7 Saisons, das Fenster wird auf 3 gekürzt (wie nach 50+ Saisons), Export; B hat ein eigenes Spiel
// mit 2 Saisons und importiert. Verglichen wird die Datenbank Zeile für Zeile, dazu Archiv-Ansicht, Historien-Index, Backup von B,
// Spielstand-Trennung, Datei ohne chr (alte Exporte), erneuter Import eines älteren Stands und der localStorage (chr darf nicht hinein).
//   node .claude/skills/run/export_chronik_check.mjs [port] [--voll = 54 echte Saisons ohne Kürzen]
//   … --selbsttest   chr wird aus der Datei entfernt – muss durchfallen
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync, statSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SELBST = process.argv.includes('--selbsttest'), VOLL = process.argv.includes('--voll');
const dir = mkdtempSync(join(tmpdir(), 'ba-')), befund = [], soll = (ok, t) => { console.log((ok ? '✓ ' : '✗ ') + t); if (!ok) befund.push(t); };
const browser = await chromium.launch();
const auf = async (n, fenster) => {
    const p = await (await browser.newContext({ viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true, acceptDownloads: true })).newPage();
    p.on('dialog', d => d.accept()); p.on('pageerror', e => befund.push('JS-Fehler ' + e.message));
    await p.goto(`http://localhost:${PORT}/template.html`);
    await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded && Engine.archive.histTablesSeeded, null, { timeout: 120000 });
    await p.evaluate(([n, f]) => { Engine.fastMode = true; for (let i = 0; i < n; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); } Engine.fastMode = false;
        if (f) Engine.history.splice(0, Engine.history.length - f); Engine._archiveDirty = true; Engine.saveGame(); Engine.saveAbschluss(); }, [n, fenster]);
    await p.waitForTimeout(1500); return p;
};
// alle eigenen gespielten Zeilen der Datenbank, vergleichbar gemacht
const bild = p => p.evaluate(async () => {
    const db = await new Promise(r => { const q = indexedDB.open('ba_archive_v1'); q.onsuccess = () => r(q.result); });
    const alle = s => new Promise(r => { db.transaction(s).objectStore(s).getAll().onsuccess = e => r(e.target.result); });
    const sort = o => Array.isArray(o) ? o.map(sort) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sort(o[k])])) : o;
    const [t, c, r] = [await alle('season_tables'), await alle('champions'), await alle('relegation')]; db.close();
    const m = x => x.sid === Engine.saveId && parseInt(x.y) >= Engine.startYear, ohne = x => { const y = Object.assign({}, x); delete y.sid; if (y.lid === '__amateur__') y.rows = y.rows.slice().sort((a, b) => a.id < b.id ? -1 : 1); return JSON.stringify(sort(y)); };
    return { sid: Engine.saveId, tab: Object.fromEntries(t.filter(m).map(x => [x.key, ohne(x)])), ch: c.filter(m).map(x => [x.lid, x.y, x.id].join('|')).sort(), rel: Object.fromEntries(r.filter(m).map(x => [x.y, ohne(x)])),
        fremd: t.filter(x => x.sid !== Engine.saveId).length, saison: Engine.getFormattedSeason(), fenster: Engine.history.map(h => h.year) };
});
const export_ = async (p, name) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.evaluate(() => App.exportGameState())]); const f = join(dir, name); await d.saveAs(f); return f; };
const import_ = async (p, f) => {
    await p.evaluate(() => { const o = App._chronikEinspielen; window.__fertig = false; App._chronikEinspielen = async function () { const n = await o.apply(App, arguments); App._chronikEinspielen = o; window.__fertig = true; return n; }; });
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.setInputFiles('#importFileInput', f)]), b = join(dir, 'backup' + Math.random() + '.json'); await d.saveAs(b);
    await p.waitForFunction(() => window.__fertig, null, { timeout: 90000 }); await p.waitForTimeout(500);
    const st = await p.evaluate(() => document.getElementById('saveStatus').textContent); soll(/^📂 Importiert: .*json/.test(st), 'Meldung: ' + st); return b;
};
const [A, B] = await Promise.all([auf(VOLL ? 54 : 7, VOLL ? 0 : 3), auf(5, 2)]);
const a = await bild(A), datei = await export_(A, 'a.json'), J = JSON.parse(readFileSync(datei, 'utf8'));
const alt = Object.keys(a.tab).map(k => k.split('|')[0]).filter((y, i, l) => l.indexOf(y) === i && !a.fenster.includes(y));
console.log(`A: ${a.saison}, ${Object.keys(a.tab).length} Tabellen, ${alt.length} Saisons außerhalb des Fensters, Datei ${(statSync(datei).size / 1048576).toFixed(1)} MB, davon Chronik ${(JSON.stringify(J.chr || '').length / 1024).toFixed(0)} KB`);
soll(alt.length === 4 && J.chr && new Set(J.chr.t.map(x => x[0])).size === alt.length, 'Datei enthält alle Saisons außerhalb des Fensters');
const b0 = await bild(B), quelle = join(dir, 'imp.json');
if (SELBST) delete J.chr; writeFileSync(quelle, JSON.stringify(J));
const backup = await import_(B, quelle), b = await bild(B);
soll(b.sid === a.sid && b.saison === a.saison, 'B hat den Stand von A');
const diff = Object.keys(a.tab).filter(k => a.tab[k] !== b.tab[k]);
// Art der Abweichung je Verein und Feld zählen
const art = {}; diff.forEach(k => { if (!b.tab[k]) { art.fehlt = (art.fehlt || 0) + 1; return; } const x = JSON.parse(a.tab[k]).rows, y = JSON.parse(b.tab[k]).rows; if (x.map(r => r.id).join() !== y.map(r => r.id).join()) art.reihenfolge = (art.reihenfolge || 0) + 1;
    x.forEach(r => { const q = y.find(z => z.id === r.id) || {}; new Set([...Object.keys(r), ...Object.keys(q)]).forEach(f => { if (r[f] !== q[f]) { const n = f + ':' + (r[f] === undefined ? 'neu' : q[f] === undefined ? 'weg' : 'anders'); art[n] = (art[n] || 0) + 1; if (art[n] === 1) art[n + ' z. B.'] = k + ' ' + JSON.stringify(r) + ' → ' + JSON.stringify(q); } }); }); });
if (diff.length) console.log(JSON.stringify(art, null, 1));
soll(!diff.length && Object.keys(b.tab).length === Object.keys(a.tab).length, `Tabellen gleich (${diff.length} Abweichungen von ${Object.keys(a.tab).length})${diff[0] ? ' ' + diff[0] + '\n   A ' + a.tab[diff[0]].slice(0, 200) + '\n   B ' + String(b.tab[diff[0]]).slice(0, 200) : ''}`);
soll(JSON.stringify(a.ch) === JSON.stringify(b.ch), `Meister gleich (${a.ch.length}/${b.ch.length})`);
soll(JSON.stringify(Object.keys(a.rel).sort()) === JSON.stringify(Object.keys(b.rel).sort()) && alt.every(y => a.rel[y] === b.rel[y]), `Relegation gleich (${Object.keys(a.rel).length}/${Object.keys(b.rel).length})`);
soll(await B.evaluate(() => { const s = Engine._decodeSave(localStorage.getItem('ba_save_v66')); return !/"chr":/.test(s); }), 'chr liegt nicht im localStorage');
const idx = await B.evaluate(async () => { for (let i = 0; i < 60; i++) { const x = App._histIndex(); if (x && x.stamp.endsWith('|' + App._histV)) return { l: x.luecke, j: new Set(x.ty.filter(y => y >= Engine.startYear)).size }; await new Promise(r => setTimeout(r, 300)); } return null; });
soll(idx && idx.l === 0 && idx.j === (VOLL ? 54 : 7), 'Historien-Index ohne Lücke ' + JSON.stringify(idx));
const arch = await B.evaluate(async y => { const t = await IDBStore.getSeasonTable(y, '1'); return t ? t.rows.length : 0; }, alt[0] || '2025/26');
soll(arch === 18, `Archiv ${alt[0]}: Bundesliga mit ${arch} Vereinen`);
// Backup von B: eigener Stand samt älterer Saisons
const bk = JSON.parse(readFileSync(backup, 'utf8')), bAlt = Object.keys(b0.tab).map(k => k.split('|')[0]).filter((y, i, l) => l.indexOf(y) === i && !b0.fenster.includes(y));
soll(bk.sid === b0.sid && bk.chr && bAlt.length === 3 && new Set(bk.chr.t.map(x => x[0])).size === 3, 'Backup von B enthält dessen ältere Saisons');
// Punktabzüge vergangener Saisons überstehen Laden und Import (gingen bis v0.8.262.2 verloren)
const abz = await B.evaluate(() => { let soll = 0, ist = 0; Engine.history.forEach(h => ((Engine.archive.strafen || {})[h.year] || []).filter(x => x.art === 'abzug').forEach(x => { soll++; const s = (h.teams[x.id] || {}).stats; if (s && s.abzug === x.n && s.pts === 3 * s.w + s.d - x.n) ist++; })); return { soll, ist }; });
soll(abz.soll > 5 && abz.soll === abz.ist, 'Punktabzüge im Fenster ' + JSON.stringify(abz));
// Neuladen, dann B zurück auf sein Backup: alles wieder da, nichts von A
await B.reload(); await B.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histTablesSeeded, null, { timeout: 120000 }); await B.waitForTimeout(2500);
soll(Object.keys((await bild(B)).tab).length === Object.keys(a.tab).length, 'nach dem Neuladen unverändert');
const back2 = await import_(B, backup), b2 = await bild(B);
const d2 = Object.keys(b0.tab).filter(k => b0.tab[k] !== b2.tab[k]);
soll(b2.sid === b0.sid && !d2.length && Object.keys(b2.tab).length === Object.keys(b0.tab).length && JSON.stringify(b2.ch) === JSON.stringify(b0.ch), `Backup zurückgespielt: Stand B vollständig (${d2.length} Abweichungen)`);
soll(new Set(((JSON.parse(readFileSync(back2, 'utf8')).chr) || { t: [] }).t.map(x => x[0])).size === alt.length, 'Backup beim Zurückwechseln enthält die Saisons von A');
// Alte Datei ohne chr: lädt weiter, der nächste Export sagt, dass Saisons fehlen
delete J.chr; const ohne = join(dir, 'ohne.json'); J.sid = 'alt' + J.sid; writeFileSync(ohne, JSON.stringify(J)); await import_(B, ohne);
const o = await bild(B); soll(o.saison === a.saison && Object.keys(o.tab).length > 0, `Datei ohne Chronik lädt (${new Set(Object.keys(o.tab).map(k => k.split('|')[0])).size} Saisons aus dem Fenster)`);
await export_(B, 'x.json'); const st = await B.evaluate(() => document.getElementById('saveStatus').textContent);
soll(new RegExp(`${alt.length} ältere Saisons ohne Tabellen`).test(st), 'Export meldet fehlende Saisons: ' + st);
await browser.close();
console.log(befund.length ? `BEFUND (${befund.length})\n  ` + befund.map(x => x.slice(0, 200)).join('\n  ') : 'Alles gruen'); process.exit(befund.length ? 1 : 0);
