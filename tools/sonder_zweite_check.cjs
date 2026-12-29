// Sonder-Relegation: Fällt die Erste zwangsweise ins Ligalose, darf ihre Zweite nicht antreten – sonst tauschen beide nach dem Finale und der
// Sieger steht ohne Liga da (Eintracht Norderstedt II, Nutzer 29.12.2026). Der Fall ist selten (rund 1 in 170 Saisons), deshalb gestellt:
// für jede ligalose Zweite mit Erster in einer Liga wird der Zwangsabstieg der Ersten angenommen. Zwei Wege: Auslosung am Saisonende
// (_sonderPlanen) und Nachspielen beim Saisonwechsel (_sonderFeld ohne Plan).
//   node tools/sonder_zweite_check.cjs [saisons=3] [--kaputt]   Gegenprobe: Sperre aus → muss durchfallen
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..') + '/';
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }; global.document = { getElementById: () => null };
global.LZString = { compressToUTF16: s => s, decompressFromUTF16: s => s }; global.window = global;
const _log = console.log; console.log = () => {}; console.warn = () => {};
['game_data.js', 'app/history_data.js', 'game_engine.js'].forEach(f => eval.call(global, fs.readFileSync((process.env.STAND || ROOT) + '/' + f, 'utf8').replace(/^const /gm, 'var ')));
const N = +(process.argv[2] || 3) || 3, KAPUTT = process.argv.includes('--kaputt'), T = () => Engine.teams;
Engine.init(); Engine.fastMode = true;
if (KAPUTT) { const o = Engine._sonderFeld; Engine._sonderFeld = function (l, k, A, a) { return o.call(this, l, k, A, a, (t, v) => this._darfAufsteigen(t, v)); }; }
let paare = 0, felder = 0, plan = 0, nach = 0; const bsp = new Set();
for (let s = 0; s < N; s++) {
    Engine.simulateFullSeason();
    const A = Engine.amateurpokal, alt = [A.sonder, A.sonderPlan], zb = Engine._zwangBestimmen, zl = Engine._zwangLigalos;
    for (const z of Object.values(T()).filter(t => t.isReserve && !t.leagueId && t.parentId && (T()[t.parentId] || {}).leagueId)) {
        const p = T()[z.parentId], lid = p.leagueId, fl = Engine.homeFloorLeagueId(p) || lid; paare++;
        Engine._zwangBestimmen = () => new Map([[p.id, { t: p, lid, ziel: null }]]);
        Engine._sonderPlanen(); felder += (A.sonder || []).length;
        if ((A.sonder || []).some(x => x.kand.some(c => c.id === z.id))) { plan++; bsp.add(z.name); }
        Engine._zwangBestimmen = zb; p.leagueId = null; Engine._zwangLigalos = new Set([p.id]);
        if (Engine._sonderFeld(fl, 1, A, []).kand.some(c => c.id === z.id)) { nach++; bsp.add(z.name); }
        p.leagueId = lid; Engine._zwangLigalos = zl;
    }
    [A.sonder, A.sonderPlan] = alt; Engine.processSeasonTransition();
}
_log(`${N} Saisons, ${paare} Paare, ${felder} ausgeloste Felder: Zweite trotz ligaloser Erster im Feld – Auslosung ${plan}, Nachspielen ${nach}${bsp.size ? ' (' + [...bsp].slice(0, 5).join(', ') + ')' : ''}`);
const gut = !plan && !nach && felder >= 20; _log(gut ? 'Bestanden' : felder < 20 ? 'BEFUND: zu wenige Felder' : 'BEFUND'); process.exit(gut ? 0 : 1);
