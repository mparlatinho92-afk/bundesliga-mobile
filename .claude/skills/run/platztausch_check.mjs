// Platztausch im Verein („die Erste nie tiefer als die Zweite“): sichtbar in der Ligatabelle der Saison (Rückblick UND Archivansicht, beide
// Ligen), in der Saisonhistorie beider Mannschaften und im Saisonwechsel-Bericht. Drei erzwungene Fälle: sportlich in die Nachbarstaffel
// (Internationale), nach Zwangsabstieg, II/III. Echte Funktion Engine._ersteVorZweite im echten Saisonwechsel.
//   node .claude/skills/run/platztausch_check.mjs [port] [--selbsttest]
import { chromium } from 'playwright';
const PORT = process.argv.slice(2).find(a => /^\d+$/.test(a)) || 3334, SELBST = process.argv.includes('--selbsttest'), SHOT = process.env.SHOT;
const befund = [], ok = (b, t) => { console.log((b ? '✓ ' : '✗ ') + t); if (!b) befund.push(t); }, browser = await chromium.launch();
for (const [g, opt] of [['Desktop', { viewport: { width: 1400, height: 900 } }], ['Handy', { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
    const page = await (await browser.newContext(opt)).newPage(), fehler = [];
    page.on('pageerror', e => fehler.push(e.message)); page.on('dialog', d => d.accept());
    await page.goto(`http://localhost:${PORT}/template.html`);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.teams && Object.keys(Engine.teams).length > 100, null, { timeout: 60000 });
    const F = await page.evaluate(selbst => {
        const T = Object.values(Engine.teams), lv = t => (Engine.leagues[t.leagueId] || {}).level;
        const u1 = T.find(t => t.nachbarStaffel), o1 = Engine.teams[u1.parentId];
        const paare = T.filter(t => t.isReserve && t.leagueId && t !== u1 && Engine._reserveStufe(t) === 2 && Engine.teams[t.parentId]?.leagueId && lv(t) >= 5 && lv(Engine.teams[t.parentId]) >= 3);
        const u2 = paare[0], o2 = Engine.teams[u2.parentId];
        const u3 = T.find(t => t.isReserve && t.leagueId && Engine._reserveStufe(t) === 3 && T.some(x => x.parentId === t.parentId && x !== t && x.leagueId && Engine._reserveStufe(x) === 2));
        const o3 = T.find(x => x.parentId === u3.parentId && x !== u3 && x.leagueId && Engine._reserveStufe(x) === 2);
        const y = Engine.getFormattedSeason(), f = [[o1, u1, 'sport'], [o2, u2, 'zwang'], [o3, u3, 'sport']].map(([o, u, art]) => ({ o: o.id, u: u.id, on: o.name, un: u.name, von: o.leagueId, art, y }));
        Engine.fastMode = true; Engine.simulateFullSeason();
        const alt = Engine._ersteVorZweite;
        // Ausgangslage kurz vor dem Schritt herstellen: höhere Mannschaft ligalos, tiefere in ihrer Liga
        Engine._ersteVorZweite = function () {
            const st = this.archive.strafen[y] = (this.archive.strafen[y] || []).filter(s => !f.some(p => p.o === s.id || p.u === s.id));
            f.forEach(p => { const o = this.teams[p.o], u = this.teams[p.u]; o.leagueId = null; if (!u.leagueId) u.leagueId = this.history.at(-1).teams[p.u].leagueId; p.lid = u.leagueId;
                if (p.art === 'zwang') st.push({ id: p.o, lid: p.von, art: 'zwang', nach: null }); });
            alt.call(this);
            if (selbst) this.archive.strafen[y] = this.archive.strafen[y].filter(s => s.art !== 'platz' && s.art !== 'erste');
        };
        Engine.processSeasonTransition(); Engine._ersteVorZweite = alt; Engine.fastMode = false;
        return f;
    }, SELBST);
    for (const p of F) {
        const n = `${g} ${p.on}/${p.un}`;
        for (const lid of new Set([p.lid, p.von])) for (const art of ['Rückblick', 'Archiv']) {
            await page.evaluate(async ([art, y, lid]) => { document.getElementById('modal').style.display = 'none'; App.tableView = 'gesamt';
                App.viewHistoryOffset = art === 'Archiv' ? null : Engine.history.findIndex(h => h.year === y); App.viewArchivedSeason = art === 'Archiv' ? { y, lid } : null; document.getElementById('content').innerHTML = ''; App.loadLeague(lid); }, [art, p.y, lid]);
            await page.waitForFunction(() => !/lädt…/.test(document.getElementById('content').textContent), null, { timeout: 30000 }).catch(() => {});
            // die Abschlusstabelle landet nach dem Saisonwechsel verzögert in der IndexedDB: neu laden, bis sie da ist
            for (let k = 0; k < 20 && !await page.evaluate(() => !!document.querySelector('#content .ltab tbody tr')); k++) { await page.waitForTimeout(500); await page.evaluate(lid => App.loadLeague(lid), lid); }
            await page.waitForTimeout(500);
            const r = await page.evaluate(() => ({ z: [...document.querySelectorAll('#content .tausch-z')].map(d => ({ t: d.textContent, w: d.scrollWidth - d.clientWidth })), txt: document.getElementById('content').innerText, breit: document.documentElement.scrollWidth - innerWidth }));
            const z = r.z.find(x => x.t.includes(p.on) && x.t.includes(p.un));
            ok(z && z.w <= 1 && r.breit <= 1 && (p.art !== 'zwang' || /Zwangsabstieg/.test(z.t)), `${n} ${art} ${lid}: ${z ? z.t : 'keine Zeile'}`);
            if (SHOT && p === F[0] && lid === p.lid) await page.screenshot({ path: `${SHOT}/tausch_${g}_${art}.png` });
        }
        for (const [id, soll] of [[p.u, /Platz an (Erste|Zweite)/], [p.o, /Platz der (Zweiten|Dritten)/]]) {
            await page.evaluate(id => { App.viewArchivedSeason = null; App.viewHistoryOffset = null; App.showSteckbrief(id); }, id); await page.waitForTimeout(300);
            const s = await page.evaluate(y => { const L = document.getElementById('sb-hist-list'), d = [...L.children].find(d => d.firstElementChild && d.firstElementChild.textContent.trim() === y), e = d && d.querySelector('.sb-tausch'), n = d && d.children[1].children[1];
                return { t: e ? e.textContent : '', tip: e ? e.title : '', ue: d ? d.scrollWidth - L.clientWidth : 999, name: n ? n.textContent : '', zu: n ? n.scrollWidth - n.clientWidth : 999, letzte: d ? /Pl\./.test(d.lastElementChild.textContent) : false }; }, p.y);
            ok(soll.test(s.t) && s.ue <= 1 && s.zu <= 1 && s.letzte, `${n} Saisonhistorie ${s.name}${s.zu > 1 ? ' (Liganame abgeschnitten)' : ''}: „${s.t}“ (${s.tip})`);
            if (SHOT && p === F[1]) { await page.evaluate(() => document.getElementById('sb-hist-list').scrollIntoView()); await page.screenshot({ path: `${SHOT}/tausch_${g}_hist_${id === p.o ? 'o' : 'u'}.png` }); }
        }
    }
    const m = await page.evaluate(([y, F]) => { const d = App._swBewegungen(y); return F.map(p => [p.o, p.u].map(id => (d.moves.find(x => x.id === id) || {}).art)); }, [F[0].y, F]);
    ok(['platz_erste', undefined].includes(m[0][0]) && m[0][1] === 'platz' && m[1][0] === 'zwang_tausch' && m[1][1] === 'platz' && m[2][1] === 'platz', `${g} Saisonwechsel-Bericht: ${JSON.stringify(m)}`);
    ok(!fehler.length, `${g} JS: ${fehler.join(' / ') || 'keine Fehler'}`);
}
console.log(befund.length ? `BEFUND (${befund.length})` : 'Bestanden');
await browser.close(); process.exit(befund.length ? 1 : 0);
