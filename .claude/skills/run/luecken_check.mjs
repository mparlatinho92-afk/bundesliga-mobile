// Steckbrief: jede Lücke im Ligaverlauf nennt ihren Grund, nicht-sportliche Abgänge stehen in der Saison-Historie
// (Fix-Liste „1. FC Schweinfurt hat kleine Lücken“, 22.12.2026). Handy-Breite, template.html.
//   node .claude/skills/run/luecken_check.mjs [port] [--selbsttest]   Selbsttest: Gründe abgeschaltet – muss durchfallen
import { chromium } from 'playwright';
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SELBST = process.argv.includes('--selbsttest');
const befund = [], soll = (ok, t) => { console.log((ok ? '✓ ' : '✗ ') + t); if (!ok) befund.push(t); };
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 390, height: 900 } });
const fehler = []; page.on('pageerror', e => fehler.push(e.message)); page.on('dialog', d => d.accept());
await page.goto(`http://localhost:${PORT}/template.html`);
await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 60000 });
await page.evaluate(() => localStorage.setItem('ba_sb_verlauf_hist', '1'));
if (SELBST) await page.evaluate(() => { App._histLuecke = () => null; App._histRaus = () => null; });
const auf = async id => {
  await page.evaluate(id => { const b = document.getElementById('sb-verlauf'); if (b) b.remove(); App.showSteckbrief(id); }, id);
  await page.waitForSelector('#sbvl-svg', { timeout: 10000 }); await page.waitForTimeout(400);
  return page.evaluate(() => { const M = App._sbVLModel, L = document.getElementById('sbvl-luecken'), e = document.querySelector('.modal-content');
    return { liste: L ? L.innerText : '', ohneGrund: M.st.filter(s => s.unknown && s.y < Engine.startYear && !s.grund).map(s => s.y),
      raus: App._sbHist.rows.filter(r => r.strafe).map(r => r.year + ' ' + r.strafe.art), quer: e.scrollWidth - e.clientWidth }; });
};
const s = await auf('1fcschweinfurt05_17');
soll(/^Lücken\n2020\/21 · Doppelsaison 2019–21[^\n]*$/.test(s.liste), 'Schweinfurt 05: einzige Lücke ist die Doppelsaison: ' + JSON.stringify(s.liste));
soll(s.raus.includes('2003/04 raus'), 'Schweinfurt 05: 2003/04 kein sportlicher Abstieg: ' + s.raus);
const p = await auf('fcpipinsried_49');   // Landesliga Süd 2008/09 aus FuPa (tools/fupa_pdf.json)
soll(/Lücken/.test(p.liste) && !/2008\/09/.test(p.liste), 'Pipinsried: 2008/09 ist keine Lücke mehr');
const w = await auf('wuerzburgerfv04_37');
soll(/Verein in keiner Tabelle/.test(w.liste) && /Liga nicht erfasst/.test(w.liste), 'Würzburger FV: beide Gründe (Verein fehlt / Liga fehlt)');
// Stichprobe: 25 Spielvereine quer durch die Pyramide, jede Lücke mit Grund, kein Querscrollen
const ids = await page.evaluate(() => { const k = Object.keys(GAME_DATA.teams).filter(id => Object.values(Engine.archive.ewige).some(e => e[id] && e[id].years > 5)); const n = Math.floor(k.length / 25); return k.filter((_, i) => i % n === 0).slice(0, 25); });
let ohne = [], quer = [];
for (const id of ids) { const r = await auf(id); if (r.ohneGrund.length) ohne.push(id + ' ' + r.ohneGrund.join(',')); if (r.quer > 1) quer.push(id); }
soll(ids.length === 25 && !ohne.length, `Stichprobe ${ids.length} Vereine: jede Lücke mit Grund ${ohne.slice(0, 5).join(' | ')}`);
soll(!quer.length, 'kein Querscrollen im Steckbrief ' + quer.join(', '));
// Bekannte Lizenzentzüge erkannt, sportliche Fälle nicht
const f = await page.evaluate(() => ({ ja: [['herthabsc_695', '1', 1964], ['tsv1860muenchen_6', '2', 1981], ['msvduisburg_1126', '2', 2012]].map(a => (App._histRaus(...a) || {}).art),
  nein: [['ssvulm1846_906', '2', 1980], ['1fcschweinfurt05_17', '2', 2001]].map(a => App._histRaus(...a)) }));
soll(f.ja.every(x => x === 'raus') && f.nein.every(x => x === null), 'Hertha 1965, 1860 1982, MSV 2013 = Lizenz; Ulm 1981 (Umbau), Schweinfurt 2002 = sportlich ' + JSON.stringify(f));
soll(!fehler.length, 'keine JS-Fehler ' + fehler.slice(0, 3).join(' | '));
await browser.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
