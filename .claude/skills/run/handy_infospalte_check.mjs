// Handy: Das Kürzel der Info-Spalte („▲ 4-3“) bricht nie am Bindestrich um, und keine Ligatabelle ragt über den Rand – dafür
// gibt die Namensspalte nach, App._fitTeamNames (Nutzer 30.12.2026). Alle Ligen, Saisonmitte und Saisonende, je Breite ein Fenster.
//   Server auf 3334; node .claude/skills/run/handy_infospalte_check.mjs   Gegenprobe läuft mit: alter Zustand MUSS umbrechen.   BILDER=<ordner>
import { chromium } from 'playwright';
const b = await chromium.launch(); let schlecht = 0;
await Promise.all([360, 384, 412].map(async w => {
    const p = await (await b.newContext({ viewport: { width: w, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage();
    await p.goto('http://localhost:3334/template.html'); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.archive && Engine.archive.histExtSeeded, null, { timeout: 90000 });
    const mess = () => p.evaluate(() => { const o = { n: 0, neu: 0, alt: 0, hoch: 0, hochAlt: 0, breiter: [], max: 0, maxAlt: 0 };
        for (const l in Engine.leagues) { App.zonesCache = null; App.loadLeague(l);
            const T = document.querySelector('#content table.ltab'), R = [...T.querySelectorAll('tbody tr')].filter(r => /showSteckbrief/.test(r.innerHTML)), N = [...T.querySelectorAll('td.tm')].map(x => x.getBoundingClientRect().width), I = [...T.querySelectorAll('.iarr')].filter(x => /\d-/.test(x.textContent));
            const bricht = x => { const g = document.createRange(), w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const m = /\d-(\d+)/.exec(t.data); if (m) { const y = k => { g.setStart(t, k); g.setEnd(t, k + 1); return g.getBoundingClientRect().top; }; return Math.abs(y(m.index) - y(m.index + 2)) > 4; } } return false; };
            const ueber = () => T.parentElement.scrollWidth - T.parentElement.clientWidth, hoch = () => R.filter(r => r.offsetHeight > 48).length;
            o.n += I.length; o.name = Math.min(o.name || 999, ...N); o.pt = (o.pt || 0) + [...T.querySelectorAll('.tmn')].filter(x => /…/.test(x.textContent)).length; o.neu += I.filter(bricht).length; o.hoch += hoch(); const u = ueber(); o.max = Math.max(o.max, u);
            I.forEach(x => x.querySelectorAll('.nb').forEach(k => k.style.whiteSpace = 'normal')); T.querySelectorAll('.iarr').forEach(x => x.style.fontSize = '12px'); T.querySelectorAll('td.inf, th:nth-child(12)').forEach(x => x.style.padding = '6px 2px'); T.querySelectorAll('td.tm, th:nth-child(3)').forEach(x => x.style.maxWidth = '');
            const fm = window.matchMedia; window.matchMedia = () => ({ matches: false }); App._fitTeamNames(); window.matchMedia = fm; o.ptAlt = (o.ptAlt || 0) + [...T.querySelectorAll('.tmn')].filter(x => /…/.test(x.textContent)).length;
            o.alt += I.filter(bricht).length; o.hochAlt += hoch(); const a = ueber(); o.maxAlt = Math.max(o.maxAlt, a); if (u > 0) o.breiter.push(`${l} ${a}→${u}`); }
        return o; });
    for (const wann of ['Mitte', 'Ende']) {
        await p.evaluate(e => { if (e) Engine.simulateFullSeason(); else while (Engine.currentMatchday < Engine.totalMatchdays * 0.6) Engine.playNextMatchday(); }, wann === 'Ende');
        const o = await mess(), gut = o.n > 50 && !o.neu && (w > 400 || o.alt > 3) && !o.breiter.length; if (!gut) schlecht++;
        console.log(`${gut ? '✓' : '✗'} ${w}px ${wann}: ${o.n} Kürzel, umgebrochen ${o.neu} (alt ${o.alt}), hohe Zeilen ${o.hoch} (alt ${o.hochAlt}), Überstand ${o.max} (alt ${o.maxAlt}), schmalste Namensspalte ${Math.round(o.name)}px, Namen mit „…“ ${o.pt} (alt ${o.ptAlt}), ragt noch über: ${o.breiter.join(', ') || 'keine'}`);
        if (process.env.BILDER && w === 360 && wann === 'Ende') { await p.evaluate(() => { App.loadLeague('5-9'); document.querySelector('#content table.ltab').scrollIntoView(); }); await p.waitForTimeout(400); await p.screenshot({ path: `${process.env.BILDER}/info360.png` }); }
    }
}));
await b.close(); console.log(schlecht ? `BEFUND (${schlecht})` : 'Bestanden'); process.exit(schlecht ? 1 : 0);
