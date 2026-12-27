// Saisonhistorie im Steckbrief: Liganamen kürzen sich nach Platz über die gepflegte Namensliste statt mit „…“ (App._sbHistFit).
// Alle Vereine einer breiten Stichprobe, alle Seiten: keine abgeschnittene Zeile, gekürzt nur mit title = voller Name, gleiche Liga auf
// einer Seite gleich geschrieben, voller Name wo er passt. Was selbst als Kürzel nicht passt, wird aufgelistet.
//   node .claude/skills/run/sb_liganame_check.mjs [port] [--selbsttest]
import { chromium } from 'playwright';
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SELBST = process.argv.includes('--selbsttest'), SHOT = process.env.SHOT;
const befund = [], browser = await chromium.launch();
for (const [g, opt] of [['Handy 412', { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.6 }], ['Handy 360', { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }], ['Desktop', { viewport: { width: 1400, height: 900 } }]]) {
    const page = await (await browser.newContext(opt)).newPage(), fehler = []; page.on('pageerror', e => fehler.push(e.message));
    await page.goto(`http://localhost:${PORT}/template.html`);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.teams && Object.keys(Engine.teams).length > 100, null, { timeout: 60000 });
    const r = await page.evaluate(async selbst => {
        if (selbst) App._sbHistFit = () => {};
        const warte = ms => new Promise(r => setTimeout(r, ms)), out = { n: 0, kurz: 0, zu: {}, titel: 0, misch: 0, staffel: 0, unnoetig: 0, bsp: {} };
        const jeLiga = {}; Object.values(Engine.teams).forEach(t => { if (t.leagueId) (jeLiga[t.leagueId] = jeLiga[t.leagueId] || []).push(t.id); });
        App.showSteckbrief(jeLiga['1'][0]); await warte(3000);   // Historie entpacken
        for (const id of Object.values(jeLiga).flatMap(a => [a[0], a[a.length >> 1]]).concat(Object.values(Engine.teams).filter(t => ['TSV Pansdorf', 'FTSV Altenwerder', 'Arminia Ludwigshafen'].includes(t.name)).map(t => t.id))) {
            App.showSteckbrief(id); await warte(60);
            const seiten = Math.max(1, Math.ceil(App._sbHist.rows.length / App._sbHist.per));
            for (let p = 0; p < seiten; p++) { if (p) App._sbHistGoto(p);
                const je = {};
                document.querySelectorAll('#sb-hist-list .sb-liga[data-lid]').forEach(e => { const voll = e.dataset.voll || e.textContent; out.n++;
                    const rg = document.createRange(); rg.selectNodeContents(e);   // genaue Breite, scrollWidth rundet
                    if (rg.getBoundingClientRect().width > e.getBoundingClientRect().width + .05) out.zu[e.textContent] = (out.zu[e.textContent] || 0) + 1;
                    if (e.textContent !== voll) { out.kurz++; out.bsp[voll] = e.textContent; if (e.title !== voll) out.titel++; }
                    const k = e.dataset.lid + '|' + voll; if (je[k] && je[k] !== e.textContent) out.misch++; je[k] = e.textContent;
                    // Staffeln derselben Liga: gemeinsam gekürzt oder gemeinsam ausgeschrieben (Ligatyp als Wort oder Kürzel)
                    const s = 's|' + App._sbLigaStamm(voll), typ = e.textContent.split(' ')[0] === voll.split(' ')[0] && e.textContent === voll ? 'voll' : 'kurz';
                    if (je[s] && je[s] !== typ) out.staffel++; je[s] = typ; }); } }
        out.stamm = ['Landesliga Hamburg Staffel Hansa', 'Bezirksliga Rheinland Mitte', 'Landesliga Bayern Nordost Aufstiegsrunde', 'Regionalliga Nord', 'Landesliga Südwest West', 'Verbandsliga Südwest', '2. Bundesliga Süd', 'Oberliga Rheinland-Pfalz/Saar Süd', 'Verbandsliga Saarland Nord-Ost'].map(n => App._sbLigaStamm(n)).join('|');
        return out;
    }, SELBST);
    const zu = Object.entries(r.zu).sort((a, b) => b[1] - a[1]);
    console.log(`${g}: ${r.n} Zeilen, ${r.kurz} gekürzt, abgeschnitten ${zu.reduce((s, x) => s + x[1], 0)} (${zu.length} Namen)`); console.log('   ', zu.slice(0, 12).map(x => x.join(' ')).join(' | '));
    console.log('   ', Object.entries(r.bsp).slice(0, 25).map(x => x.join(' → ')).join(' | '));
    if (zu.length) befund.push(`${g}: ${zu.length} Namen abgeschnitten`); if (r.titel) befund.push(`${g}: ${r.titel} ohne title`); if (r.misch) befund.push(`${g}: ${r.misch} uneinheitlich`);
    if (r.staffel) befund.push(`${g}: ${r.staffel} Staffeln uneinheitlich`);
    const soll = 'Landesliga Hamburg|Bezirksliga Rheinland|Landesliga Bayern Runde|Regionalliga Nord|Landesliga Südwest|Verbandsliga Südwest|2. Bundesliga|Oberliga Rheinland-Pfalz/Saar|Verbandsliga Saarland';
    if (r.stamm !== soll) befund.push(`${g} Stamm: ${r.stamm}`);
    if (r.n < 500) befund.push(`${g}: nur ${r.n} Zeilen`); if (/Handy/.test(g) && r.kurz < 20 && !SELBST) befund.push(`${g}: kaum Kürzungen – Prüfung ohne Aussage`);
    if (fehler.length) befund.push(`${g} JS: ` + fehler[0]);
    if (SHOT && /Handy/.test(g)) for (const n of ['FTSV Altenwerder', 'Arminia Ludwigshafen', 'TSV Pansdorf']) { await page.evaluate(n => App.showSteckbrief(Object.values(Engine.teams).find(t => t.name === n).id), n); await page.waitForTimeout(600); await page.locator('#sb-hist-list').screenshot({ path: `${SHOT}/liga_${g.slice(-3)}_${n.split(' ')[1]}.png` }); }
}
console.log(befund.length ? 'BEFUND:\n  ' + befund.join('\n  ') : 'Bestanden'); await browser.close(); process.exit(befund.length ? 1 : 0);
