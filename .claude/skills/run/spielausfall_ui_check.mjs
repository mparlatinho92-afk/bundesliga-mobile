// Browser-Prüfung Spielausfälle (docs/SPIELAUSFALL.md): Vorschau verrät nichts, Absage als graue Zeile an ihrer Uhrzeit, Nachholspiele benannt,
// Platzveränderung stimmt trotz schiefer Tabelle, Neuladen und „rückgängig“ ändern keine Absage. Desktop + Handy, Bilder nach docs/spielausfall/.
//   HIST_URL=http://localhost:3334/template.html node .claude/skills/run/spielausfall_ui_check.mjs
//   --selbsttest: Hinweiszeilen und Nachholspiel-Kennung aus → MUSS durchfallen
import { chromium } from 'playwright';
import * as fs from 'node:fs';
const URL = process.env.HIST_URL || 'http://localhost:3334/template.html', SELBST = process.argv.includes('--selbsttest');
fs.mkdirSync('docs/spielausfall', { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), befunde = [], zahl = {};
async function lauf(name, opt) {
    const page = await (await browser.newContext(opt)).newPage(), pruef = (was, ok, info) => { zahl[was] = (zahl[was] || 0) + 1; if (!ok) befunde.push(`${name}: ${was} ${info ? JSON.stringify(info).slice(0, 300) : ''}`); };
    page.on('pageerror', e => befunde.push(name + ': JS ' + e)); page.on('dialog', d => d.accept());
    const bereit = () => page.waitForFunction(() => typeof App !== 'undefined' && App.activeLeague && document.querySelectorAll('#league-list .league-item').length > 3, null, { timeout: 60000 });
    await page.goto(URL, { waitUntil: 'load', timeout: 60000 }); await bereit(); await page.waitForTimeout(600);
    const selbst = () => page.evaluate(() => { App._ausfallZeilen = () => []; const o = App.loadLeague; App.loadLeague = function (l) { o.call(this, l); document.querySelectorAll('.res-nh').forEach(e => e.remove()); }; });
    const bild = o => SELBST ? null : page.screenshot(o);   // Selbsttest überschreibt keine echten Bilder
    if (SELBST) await selbst();
    // fester Seed: Liga der Ebene 5 mit den meisten Ausfällen
    const plan = await page.evaluate(() => {
        Engine.resetSeason(); Engine.seasonSeed = 20261227; Engine.generateSchedule(); Engine.saveGame();
        const n = {}; Object.entries(Engine.kalender.ausfall).forEach(([t, a]) => a.forEach(x => { if (x.lid.startsWith('5-')) n[x.lid] = (n[x.lid] || 0) + 1; }));
        const lid = Object.keys(n).sort((a, b) => n[b] - n[a])[0], K = Engine.kalender;
        App.loadLeague(lid); App.updateStatus();
        return { lid, aus: Object.entries(K.ausfall).map(([t, a]) => ({ t: +t, x: a.filter(y => y.lid === lid) })).filter(e => e.x.length), alle: JSON.stringify(K.ausfall), ende: Engine.totalMatchdays };
    });
    const tMax = plan.aus.slice().sort((a, b) => b.x.length - a.x.length)[0].t, tNach = Math.min(...plan.aus.flatMap(e => e.x.map(x => x.n)));
    let bild1 = false, bild2 = false;
    for (let t = 1; t <= plan.ende; t++) {
        const e = plan.aus.find(x => x.t === t);
        const vor = await page.evaluate(([lid, t]) => {
            const s = {}; Object.values(Engine.teams).forEach(x => { if (x.leagueId === lid) s[x.id] = [x.stats.pts, x.stats.gf - x.stats.ga, x.stats.gf, x.stats.p]; });
            return { s, feed: Engine.ligaNaechsterTermin(lid) === t ? (document.getElementById('md-feed') || {}).innerText || '' : null };
        }, [plan.lid, t]);
        if (e && vor.feed !== null) {
            const v = vor.feed.slice(vor.feed.lastIndexOf('Vorschau'));
            const fehlt = await page.evaluate(([x]) => x.map(m => Engine.teams[m.hId].name), [e.x]);
            pruef('Vorschau nennt spätere Absage normal', fehlt.every(n => v.includes(n)) && /\d\d:\d\d Uhr/.test(v) && !/abges\.|verl\./.test(v), { t, fehlt });
        }
        await page.evaluate(() => { Engine.playNextMatchday(); App.loadLeague(App.activeLeague); App.updateStatus(); });
        const nach = await page.evaluate(([lid, t]) => {
            const ts = Object.values(Engine.teams).filter(x => x.leagueId === lid), g = Engine.schedule[t].filter(m => m.lid === lid);
            const zg = ts.some(x => x.zg);
            return { feed: (document.getElementById('md-feed') || {}).innerText || '', kopf: document.getElementById('season-info').innerText, chip: document.getElementById('kal-chip').innerText, zg, spiele: g.length,
                nh: g.filter(m => m.nh).map(m => ({ h: Engine.teams[m.hId].name, md: m.md })), nur: g.length > 0 && g.every(m => m.nh), platz: g.length ? App._platzVorher(lid, ts) : null,
                breit: document.documentElement.scrollWidth - window.innerWidth };
        }, [plan.lid, t]);
        const oben = nach.feed.split('Vorschau')[0];
        if (e && !nach.zg) {
            const z = await page.evaluate(([x]) => x.map(m => ({ h: Engine.teams[m.hId].name, a: Engine.teams[m.aId].name, neu: App._terminText(Engine.terminDatum(m.n)), soll: (z => z ? z.t + ' Uhr' : '')((Engine.ligaAnstoss(m.t0, m.lid) || {})[m.hId]),
                ist: (() => { const el = [...document.querySelectorAll('#md-feed .res-ausfall')].filter(q => q.querySelector('.res-h').innerText.trim() === Engine.teams[m.hId].name)[0]; if (!el) return null;
                    let k = el.previousElementSibling; while (k && !k.classList.contains('pm-zeit')) k = k.previousElementSibling;
                    return { a: el.querySelector('.res-a').innerText.trim(), sc: el.querySelector('.res-sc').innerText, nh: (el.querySelector('.res-nh') || {}).innerText || '', zeit: k ? k.innerText : '' }; })(), g: m.g })), [e.x.map(m => ({ ...m, t0: t }))]);
            pruef('Hinweis nach der Absage', z.every(x => x.ist && x.ist.a === x.a && x.ist.sc === (x.g === 'wetter' ? 'abges.' : 'verl.') && x.ist.nh.includes('neu: ' + x.neu) && x.soll && x.ist.zeit === x.soll), { t, z, oben: oben.slice(-200) });
        }
        if (nach.nh.length && !nach.zg) {
            pruef('Nachholspiel benannt', nach.nh.every(x => oben.includes(`Nachholspiel vom ${x.md}. Spieltag`)), { t, nh: nach.nh });
            if (nach.nur) pruef('reiner Nachholtermin im Kopf', /Nachholspiele/.test(nach.feed.split('\n')[0]) && /Nachholspiele/.test(nach.kopf) && !/spielfrei/.test(nach.chip), { t, kopf: nach.kopf, chip: nach.chip });
            else pruef('gemischter Spieltag behält seine Nummer', /^Spieltag \d+/.test(nach.feed), { t, z: nach.feed.slice(0, 40) });
        }
        if (nach.platz && !nach.zg && Object.values(vor.s).some(x => x[3] > 0)) {
            const s = vor.s, ids = Object.keys(s), soll = Object.fromEntries(ids.map(i => [i, 1 + ids.filter(j => s[j][0] > s[i][0] || (s[j][0] === s[i][0] && (s[j][1] > s[i][1] || (s[j][1] === s[i][1] && s[j][2] > s[i][2])))).length]));
            const falsch = ids.filter(i => soll[i] !== nach.platz[i]);
            // Punktabzug rutscht mit dem Spieltag in die Tabelle: dann ist der Vergleich nicht möglich
            const abzug = await page.evaluate(lid => Object.values(Engine.teams).some(x => x.leagueId === lid && x.stats.abzug), plan.lid);
            if (!abzug) pruef('Platz vor dem letzten Termin', !falsch.length, { t, falsch: falsch.slice(0, 3).map(i => [i, soll[i], nach.platz[i]]) });
        }
        pruef('keine Seitenverschiebung', nach.breit <= 0, { t, breit: nach.breit });
        if (t === tMax && !bild1) {
            bild1 = true; await bild({ path: `docs/spielausfall/absage_${name}.png` });
            await page.evaluate(() => { const f = document.querySelector('.res-ausfall'); if (f) f.scrollIntoView({ block: 'center' }); }); await bild({ path: `docs/spielausfall/hinweis_${name}.png` });
            // Neuladen: gleiche Absagen; rückgängig + neu spielen: gleicher Hinweis
            await page.evaluate(() => Engine.saveGame()); await page.reload({ waitUntil: 'load' }); await bereit(); await page.waitForTimeout(600); if (SELBST) await selbst();
            const r = await page.evaluate(lid => { App.loadLeague(lid); App.updateStatus(); return { alle: JSON.stringify(Engine.kalender.ausfall), md: Engine.currentMatchday, feed: (document.getElementById('md-feed') || {}).innerText || '' }; }, plan.lid);
            pruef('Neuladen behält die Absagen', r.alle === plan.alle && r.md === t && /abges\.|verl\./.test(r.feed), { md: r.md, t });
            const u = await page.evaluate(() => { const p = Engine.seasonResults.length; App.undoLastMatchday(); const q = Engine.seasonResults.length; Engine.playNextMatchday(); App.loadLeague(App.activeLeague); App.updateStatus(); return { p, q, soll: Engine.schedule[Engine.currentMatchday].length, r: Engine.seasonResults.length, feed: (document.getElementById('md-feed') || {}).innerText || '' }; });
            pruef('rückgängig und neu spielen', u.p - u.q > 100 && u.r === u.p && /abges\.|verl\./.test(u.feed), { p: u.p, q: u.q, r: u.r });
        }
        if (t >= tNach && nach.nh.length && !bild2 && bild1) {
            bild2 = true; await bild({ path: `docs/spielausfall/nachholspiel_${name}.png` });
            await page.evaluate(() => { if (!App._kalOffen) App.kalToggle(); }); await page.waitForTimeout(150);
            const k = await page.evaluate(lid => document.querySelectorAll(`#kal-panel tr[data-l="${lid}"] .kal-nh`).length, plan.lid);
            pruef('Kalender zeigt Nachholtermine', k > 0 || !nach.nur, { k }); await bild({ path: `docs/spielausfall/kalender_${name}.png` });
            await page.evaluate(() => { if (App._kalOffen) App.kalToggle(); });
        }
    }
    const ende = await page.evaluate(lid => { const ts = Object.values(Engine.teams).filter(x => x.leagueId === lid); return { p: [...new Set(ts.map(x => x.stats.p))], zg: ts.some(x => x.zg) }; }, plan.lid);
    if (!ende.zg) pruef('am Ende gleich viele Spiele', ende.p.length === 1, ende);
    // Auswahl alter Termine: Nachholtermine stehen in der Liste
    const wahl = await page.evaluate(() => { App._openMatchdayPicker({ stopPropagation() {}, target: document.getElementById('season-info') }); const x = document.getElementById('spicker').innerText; document.getElementById('spicker').style.display = 'none'; return x; });
    pruef('Terminauswahl nennt Nachholspiele', /Nachholspiele · /.test(wahl), wahl.slice(0, 200));
}
await Promise.all([lauf('desktop', { viewport: { width: 1280, height: 860 } }), lauf('handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })]);
await browser.close();
console.log(Object.entries(zahl).map(([k, v]) => `${k}: ${v}`).join('\n'));
if (!SELBST) ['Hinweis nach der Absage', 'Nachholspiel benannt', 'Platz vor dem letzten Termin'].forEach(k => { if ((zahl[k] || 0) < 3) befunde.push('zu wenige Fälle: ' + k); });
console.log(befunde.length ? `✗ ${befunde.length} Befunde\n` + befunde.slice(0, 15).join('\n') : '✓ keine Befunde');
process.exit(befunde.length ? 1 : 0);
