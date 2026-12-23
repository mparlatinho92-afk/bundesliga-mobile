// Sind nach einem Import die historischen Saisons (BL, 2. BL, DDR-Oberliga aus HISTORY_SEED) im Steckbrief noch da?
// (Nutzer 22.12.2026: Lücken in Vereins-Historien vor der Simulation, nur im template-Tab, nicht auf GitHub)
// Zwei getrennte Browser-Profile: A exportiert seinen Spielstand, B hat ein eigenes Spiel und importiert ihn.
//   node .claude/skills/run/import_historie_check.mjs [port]
import { chromium } from 'playwright';
import { writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const PORT = process.argv[2] || 3334;
const browser = await chromium.launch();
const auf = async () => {
  const ctx = await browser.newContext(), p = await ctx.newPage();
  p.on('dialog', d => d.accept());
  await p.goto(`http://localhost:${PORT}/template.html`);
  await bereit(p);
  return p;
};
// warten, bis die Seed-Zeilen da sind – höchstens 12 s, danach zählt, was fehlt
const ruhe = async p => { for (let i = 0; i < 24; i++) { const m = await messen(p); if (!m.fehlt && !m.meisterFehlt && !m.relFehlt) return; await p.waitForTimeout(500); } };
const bereit = async p => {
  await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded && Engine.archive.histTablesSeeded, null, { timeout: 120000 });
  await ruhe(p);
};
// Soll = jede Saison aus HISTORY_SEED, Ist = was die echte Lesefunktion des Steckbriefs liefert
const messen = p => p.evaluate(async () => {
  const soll = {};
  HISTORY_SEED.seasons.forEach(s => s.table.forEach(r => (soll[r.id] = soll[r.id] || []).push([s.y, s.lid])));
  const lids = [...new Set(HISTORY_SEED.seasons.map(s => s.lid))];
  const da = {}; for (const l of lids) da[l] = new Set(await IDBStore.listSeasonKeys(l));
  const fehlt = HISTORY_SEED.seasons.filter(s => !da[s.lid].has(s.y)).length;
  const ids = Object.keys(soll).sort((a, b) => soll[b].length - soll[a].length).slice(0, 5), vereine = [];
  for (const id of ids) {
    const ist = new Set((await IDBStore.getTeamSeasons(id, lids)).map(s => s.y + '|' + s.lid));
    vereine.push({ id, soll: soll[id].length, fehlt: soll[id].filter(([y, l]) => !ist.has(y + '|' + l)).length });
  }
  let meisterFehlt = 0, meisterDoppelt = 0;
  for (const l of lids) {
    const n = {}, s = {}; (await IDBStore._getChampionsIdb(l)).forEach(c => n[c.y] = (n[c.y] || 0) + 1);
    HISTORY_SEED.seasons.filter(x => x.lid === l).forEach(x => s[x.y] = x.table.filter(r => r.rank === 1 && r.s + r.u + r.n).length);
    for (const y in s) { if ((n[y] || 0) < s[y]) meisterFehlt++; if ((n[y] || 0) > s[y]) meisterDoppelt++; }
  }
  const rel = new Set((await IDBStore.getRelegation()).map(r => r.y));
  const relFehlt = Object.entries(RELEGATION_SEED.seasons).filter(([y, v]) => v.h && v.a && !rel.has(y)).length;
  // Summen dürfen durch das Nachschreiben nicht wachsen
  const summe = Object.values(Engine.archive.ewige['1']).reduce((a, e) => a + e.years, 0);
  return { meisterFehlt, meisterDoppelt, relFehlt, summe, sid: Engine.saveId, seedSaisons: HISTORY_SEED.seasons.length, fehlt, vereine };
});
let ok = true, soll0 = null;
const zeig = (name, m) => { const gut = !m.fehlt && !m.meisterFehlt && !m.meisterDoppelt && !m.relFehlt && m.summe === (soll0 ??= m.summe) && m.vereine.every(v => !v.fehlt); ok = ok && gut; console.log((gut ? 'OK    ' : 'FEHLER') + ' ' + name, JSON.stringify(m)); };

const [A, B] = await Promise.all([auf(), auf()]);
zeig('A Original', await messen(A));
const [dl] = await Promise.all([A.waitForEvent('download'), A.evaluate(() => App.exportGameState())]);
const datei = join(mkdtempSync(join(tmpdir(), 'ba-')), 'export.json');
await dl.saveAs(datei);
const sidA = await A.evaluate(() => Engine.saveId);

zeig('B eigenes Spiel', await messen(B));
await B.setInputFiles('#importFileInput', datei);
await B.waitForFunction(s => Engine.saveId === s, sidA, { timeout: 120000 });
await ruhe(B);
zeig('B nach Import', await messen(B));
await B.reload(); await bereit(B);
zeig('B nach Neuladen', await messen(B));
await browser.close();
console.log(ok ? 'ALLES OK' : 'BEFUND');
process.exit(ok ? 0 : 1);
