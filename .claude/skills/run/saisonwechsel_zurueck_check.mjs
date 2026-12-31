// ‹ › und Zurück-Geste führen aus Steckbrief/Liga in den Saisonwechsel- bzw. Abschlussbericht zurück: gleiche Saison, gleicher Reiter, gleiche Stelle (Nutzer 31.12.2026)
//   node .claude/skills/run/saisonwechsel_zurueck_check.mjs [port] [--selbsttest]   Selbsttest: beide Berichte aus dem Verlauf genommen (Stand v0.8.262) – muss durchfallen
import { chromium } from 'playwright';
const A = process.argv.slice(2), SELBST = A.includes('--selbsttest'), PORT = A.find(a => /^\d+$/.test(a)) || 3334;
const b = await chromium.launch(), befund = [], ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) befund.push(t); };
await Promise.all([['desktop', { viewport: { width: 1280, height: 900 } }], ['handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([g, opt]) => { try {
    const p = await (await b.newContext(opt)).newPage(), fehler = []; p.setDefaultTimeout(8000); p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(`http://localhost:${PORT}/template.html`, { timeout: 60000 }); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
    await p.evaluate(() => { Engine.fastMode = true; for (let i = 0; i < 3; i++) { Engine.simulateFullSeason(); Engine.processSeasonTransition(); } Engine.simulateFullSeason(); Engine.fastMode = false; App.loadLeague('1'); });
    if (SELBST) await p.evaluate(() => { const o = App._navMerken; App._navMerken = function () { if (this._navModal && /^showSaison/.test(this._navModal.fn)) this._navModal = null; return o.apply(this, arguments); }; });
    await p.keyboard.press('Shift'); await p.waitForTimeout(200);
    const ist = () => p.evaluate(() => { const v = i => getComputedStyle(document.getElementById(i)).display !== 'none', B = document.getElementById('modal-body'), on = v('modal'), x = [...B.querySelectorAll('.sw-titel')].find(e => e.offsetParent);
        return { titel: on ? document.getElementById('modal-title').innerText.replace(/\u00AD/g, '') : null, jahr: x ? x.textContent : '', reiter: ([...B.querySelectorAll('.sw-sort.aktiv')].find(e => e.offsetParent) || {}).textContent || '', tab: v('modal-tabs') ? [...document.querySelectorAll('#modal-tabs .tab.active')].map(e => e.textContent).join() : '',
            y: Math.round(B.scrollTop), offen: B.querySelectorAll('.sw-gr.offen').length, liga: App.activeLeague, saison: Engine.getFormattedSeason(), len: App._navStack.length, text: on ? B.innerText.slice(0, 4000) : '' }; });
    const gleich = (a, c) => ['titel', 'jahr', 'reiter', 'tab', 'offen', 'saison', 'text'].every(k => a[k] === c[k]) && Math.abs(a.y - c.y) <= 2, kurz = o => JSON.stringify({ ...o, text: undefined });
    const klick = async sel => { await p.locator(sel).click(); await p.waitForTimeout(500); };
    const zurueck = async () => { const k = p.locator('#modal .nav-vz-back'); if (await k.isVisible() && await k.isEnabled()) await k.click(); else await p.evaluate(() => App.navBack()); await p.waitForTimeout(700); };
    // Verein tief unten in der Liste antippen, zurück, wieder vor, wieder zurück
    const hinUndZurueck = async (was, sel, viaGeste) => { const z = p.locator(sel).filter({ visible: true }), n = await z.count(), e = z.nth(Math.floor(n * .8)); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); const a = await ist();
        await e.click({ position: { x: 60, y: 8 } }); await p.waitForTimeout(700); const m = await ist(); if (viaGeste) { await p.goBack().catch(() => {}); await p.waitForTimeout(700); } else await zurueck(); const c = await ist();
        ok(m.titel && m.titel !== a.titel && gleich(a, c), `${g} ${was}: ${m.titel} → zurück${viaGeste ? ' (Geste)' : ''} ${kurz(c)}${gleich(a, c) ? '' : ' statt ' + kurz(a)}`); return [a, m]; };
    await p.evaluate(() => App.showSaisonwechsel()); await p.waitForTimeout(300); const l0 = (await ist()).len;
    await klick('#sw-box .sw-sort:text-is("Talfahrt")'); await klick('#sw-box .sw-pfeil:text-is("◀")'); const nach = await ist();
    ok(nach.len === l0 && nach.reiter === 'Talfahrt', `${g}: Reiter und Blättern zählen nicht als Schritt (${l0} → ${nach.len})`);
    const [a, m] = await hinUndZurueck('Talfahrt', '#sw-box .sw-zeile'); ok(a.y > 50, `${g}: Bericht war gescrollt (${a.y})`);
    await p.evaluate(() => App.navForward()); await p.waitForTimeout(600); const v = await ist(); ok(v.titel === m.titel, `${g}: › führt wieder zu ${v.titel}`); await zurueck(); ok(gleich(a, await ist()), `${g}: zweites Zurück trifft dieselbe Stelle`);
    await klick('#sw-box .sw-sort:text-is("Nach Liga")'); await hinUndZurueck('Nach Liga', '#sw-box .sw-zeile', true);
    await klick('#sw-box .sw-sort:text-is("Ligagrößen")'); await p.locator('#sw-box .sw-gr').nth(12).click({ position: { x: 40, y: 8 } }); await hinUndZurueck('Ligagrößen, Liga aufgeklappt', '#sw-box .sw-gr.offen .sw-gr-v');
    // Ziellink in eine Liga und zurück
    await klick('#sw-box .sw-sort:text-is("Nach Art")'); const vor = await ist(); await p.locator('#sw-box .sw-ziel a').first().click(); await p.waitForTimeout(900); const li = await ist(); await zurueck(); const wieder = await ist();
    ok(!li.titel && gleich(vor, wieder) && wieder.liga === vor.liga, `${g}: Ziellink (${li.liga}) und zurück ${kurz(wieder)}`);
    await klick('#modal .modal-header button.btn');
    // Abschlussbericht am Saisonende: Inhalt = Ergebnis des Saisonwechsels, Zurück schließt keine zweite Saison ab
    const s0 = (await ist()).saison, rel = await p.evaluate(() => { const o = Engine.processSeasonTransition; let r; Engine.processSeasonTransition = function () { r = o.apply(this, arguments); return r; }; App.showSeasonEnd(); Engine.processSeasonTransition = o;
        const d = document.createElement('div'); d.innerHTML = App._releBericht(r.relegation) + App._sonderBericht((Engine.history[Engine.history.length - 1] || {}).amateurpokal); return d.innerHTML === document.getElementById('view-rele').innerHTML && r.relegation.length; });
    await p.waitForTimeout(500); const e0 = await ist(); ok(rel && e0.tab === 'Relegation' && e0.saison !== s0, `${g}: Abschlussbericht wie bisher, ${rel} Einträge, ${s0} → ${e0.saison}`);
    await hinUndZurueck('Abschluss, Relegation', '#view-rele .rele-t');
    await klick('#modal-tabs .tab:text-is("Ligabewegungen")'); await klick('#view-log .sw-sort:text-is("Talfahrt")'); await hinUndZurueck('Abschluss, Talfahrt', '#view-log .sw-zeile');
    await klick('#modal-tabs .tab:text-is("Ligagrößen")'); await p.locator('#view-stats .sw-gr').nth(9).click({ position: { x: 40, y: 8 } }); await hinUndZurueck('Abschluss, Ligagrößen', '#view-stats .sw-gr.offen .sw-gr-v');
    ok(!fehler.length, `${g}: keine JS-Fehler ${fehler.slice(0, 2)}`);
} catch (e) { ok(false, `${g}: Ablauf abgebrochen – ${String(e).split('\n')[0]}`); } }));
await b.close(); console.log(befund.length ? befund.length + ' Befund(e)' : 'Alles grün.'); process.exit(befund.length ? 1 : 0);
