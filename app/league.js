// Virtuelle Archiv-only-Ligen: kein Live-Betrieb, nur historische Abschlusstabellen (IDB season_tables).
// Eigener paralleler Track (z.B. DDR-Oberliga), NICHT in die Bundesliga-Pyramide gefaltet.
const HIST_ARCHIVE_LEAGUES = {
    ddr1: { id: 'ddr1', name: 'DDR-Oberliga', level: 1, downName: 'DDR-Liga', firstYear: 1949, lastYear: 1990, gebiet: 'DDR', epoche: 'ddr', region: 'DDR', ord: -1, kurz: 'DDR1' }
};
// Ebene 2–3 vor dem Sim-Start (app/history_ext.js): Regional-/Amateur-/Oberligen der BRD, DDR-Liga und Bezirksligen.
if (typeof HIST_EXT !== 'undefined') Object.assign(HIST_ARCHIVE_LEAGUES, HIST_EXT.ligen);
// Epochen der Seitenleisten-Gruppe (Reihenfolge = Anzeige)
const HIST_EPOCHEN = [
    { id: 'brd1', name: 'BRD 1963–1978', sub: 'Regionalligen · Amateurligen' },
    { id: 'brd2', name: 'BRD 1974–1994', sub: 'Oberligen' },
    { id: 'brd3', name: 'BRD 1994–2008', sub: 'Regionalligen · Oberligen' },
    { id: 'brd4', name: 'BRD 2008–2012', sub: 'Regionalliga Süd · Bayernliga · NRW-Liga' },
    { id: 'ddr',  name: 'DDR 1949–1991', sub: 'Oberliga · Liga · Bezirksligen' }
];

Object.assign(App, {
// Deskriptor einer virtuellen Archiv-only-Liga (sonst null) – Guard für alle DDR-Sonderpfade.
_histLeague: function(lid) { return HIST_ARCHIVE_LEAGUES[lid] || null; },
// Anzeigename einer Liga aus beliebiger Quelle (laufend / statisch / virtuell-historisch wie DDR); Fallback = id.
_leagueName: function(lid) {
    return (typeof Engine !== 'undefined' && Engine.leagues[lid] && Engine.leagues[lid].name)
        || (typeof GAME_DATA !== 'undefined' && GAME_DATA.leagues[lid] && GAME_DATA.leagues[lid].name)
        || (this._histLeague(lid) && this._histLeague(lid).name)
        || lid;
},
// Staffel (Nord/Süd) einer historischen Saison. Die 2. Bundesliga 1974–81 und 1991/92 steht unter EINER
// Liga-ID, die Staffel nur in der Seed-Tabellenzeile (r.g). Meister-Store, Saison-Historie und Rekorde
// tragen sie nicht – deshalb bei der ANZEIGE nachschlagen, das heilt auch bestehende Spielstände.
// Schlüssel: Startjahr als Zahl, damit "1999/2000" vs. "1999/00" keine Rolle spielt.
_staffelOf: function(lid, y, teamId) {
    if (!this._staffelIdx) {
        const idx = this._staffelIdx = {};
        ((typeof HISTORY_SEED !== 'undefined' && HISTORY_SEED.seasons) || []).forEach(s =>
            (s.table || []).forEach(r => { if (r.g) idx[parseInt(s.y) + '|' + s.lid + '|' + r.id] = r.g; }));
        // Erweiterung erst, wenn entpackt (hist_ext.js setzt _staffelIdx danach zurück → nächster Aufruf liest sie mit)
        const x = typeof HistExt !== 'undefined' && HistExt.loaded();
        if (x) Object.values(x.byKey).forEach(rec => rec.rows.forEach(r => { if (r.g) idx[parseInt(rec.y) + '|' + rec.lid + '|' + r.id] = r.g; }));
    }
    return this._staffelIdx[parseInt(String(y)) + '|' + lid + '|' + teamId] || '';
},
// BRD oder DDR: Archivansichten lesen nur Tabellen desselben Gebiets (Auf-/Abstieg, Badges, Navigation).
_histGebiet: function(lid) { const h = this._histLeague(lid); return h ? (h.gebiet || 'DDR') : 'BRD'; },
_staffelName: function(lid, y, teamId) {
    const g = this._staffelOf(lid, y, teamId), hl = this._histLeague(lid);
    return (hl ? this._histNameIn(hl, parseInt(String(y))) : this._leagueName(lid)) + (g ? ' ' + g : '');
},
// Saison-String aus Startjahr ("1990" → "1990/91"; Jahrtausendwende-Sonderfall).
_seasonStrOf: function(yStart) { return yStart === 1999 ? '1999/2000' : `${yStart}/${String(yStart + 1).slice(-2)}`; },

loadLeague: function(lid) {
    if (lid === '__amateur__' || lid === '__ligalos__') return this.showAmateurpokal();
    if (lid === '__aufstieg__') return this.showAufstieg();
    if (lid === '__amdm__') return this.showAmateurDM();
    if (lid === '__pyramide__') return this.showPyramide();   // nach jedem Sim-Schritt ruft die App loadLeague(activeLeague)
    // Heutige Liga mit historischen Vorgängern: eine alte Saison liegt bei der Vorgänger-ID (damals andere Ebene) und umgekehrt
    if (this.viewArchivedSeason && this._ligaFuerJahr) lid = this._ligaFuerJahr(lid, this.viewArchivedSeason.y);
    if (this.activeLeague !== lid) { this.ewigeSeasonIdx = null; if (this.viewArchivedSeason) this.viewArchivedSeason = { y: this.viewArchivedSeason.y, lid }; }
    this.activeLeague = lid;
    const zur = this._ewStandZurueck; if (zur && lid !== zur.ziel && lid !== zur.von) this._ewStandZurueck = null;   // andere Liga: Rückweg vergessen
    localStorage.setItem('ba_lastLeague', lid);
    this._ansichtMerken(lid);
    this.renderSidebar();
    const histL = this._histLeague(lid);
    const l = Engine.leagues[lid] || histL;
    const vaT = this.viewArchivedSeason, hEl = this.viewHistoryOffset !== null && Engine.history[this.viewHistoryOffset];
    const logo = lid === 'ddr1' && this.tableView === 'fdgbpokal' ? logoUrl('fdgb.png') : leagueLogo(lid, vaT ? vaT.y : histL ? histL.lastYear : hEl ? hEl.year : null);   // Wappen der gezeigten Saison
    const tName = histL && vaT && vaT.lid === lid ? this._histNameIn(histL, parseInt(vaT.y)) : l.name;
    document.getElementById('league-title').innerHTML = (logo ? `<img src="${logo}" onload="App._kopfFit && App._kopfFit()">` : '') + `<span class="lt-name">${tName}</span>`;
    if (this._kopfFit) this._kopfFit();   // Handy: Datum bleibt ganz, Liganame kürzt (app/kalender.js)

    // Virtuelle Archiv-only-Liga (z.B. DDR-Oberliga): kein Live-Betrieb → immer Archiv-Ansicht.
    if (histL) { this._renderHistLeague(lid); return; }

    // Archivierte Saison (außerhalb 50er-Fenster, aus IndexedDB): read-only Abschlusstabelle
    // Reiter wie bei den rein historischen Ligen: Abschlusstabelle | Ewige Tabelle als Stand nach dieser Saison (Nutzer 25.10.2026)
    if (this.viewArchivedSeason) {
        const yA = this.viewArchivedSeason.y, tvA = ['ewige', 'sieger'].includes(this.tableView) ? this.tableView : 'gesamt';
        const btnA = (v, label) => `<button onclick="App.setTableView('${v}')" class="btn" style="padding:4px 12px;font-size:12px;background:${tvA === v ? 'var(--border)' : 'var(--panel-3)'};color:var(--text);margin-right:4px;">${label}</button>`;
        const barA = `<div style="padding:6px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);">${btnA('gesamt', 'Abschlusstabelle')}${btnA('ewige', 'Ewige Tabelle')}${btnA('sieger', '🏆 Meister')}</div>`;
        if (tvA === 'ewige') {
            document.getElementById('content').innerHTML = this._renderArchivedPyramidNav(lid, yA) + barA + this._renderEwigeTabelle(lid, null, yA);
            this._fitLeagueButtons(); this.updateStatus(); return;
        }
        if (tvA === 'sieger') {   // Meisterliste wie in der laufenden Saison; hervorgehoben = Teilnehmer der Archiv-Saison (_navSaison)
            document.getElementById('content').innerHTML = this._renderArchivedPyramidNav(lid, yA) + barA + this._renderSiegerliste(lid);
            this._fillSiegerChronik(lid); this._fitLeagueButtons(); this.updateStatus(); return;
        }
        this._renderArchivedSeason(lid, yA, barA); return;
    }

    // Testspiel-Pseudo-Spieltag: zeigt Paarungen statt Tabelle
    if (this.tsView) { document.getElementById('content').innerHTML = this._renderLeagueFriendlies(lid, this.tsView); return; }

    let teamData = Engine.teams;
    let histBadgeMap = null;
    // Badges in einer Historien-Saison = Status der VORSAISON (amtierender Meister/Vize, Auf-/Absteiger,
    // Pokalsieger) – wie in der laufenden Tabelle. Daher Vergleich mit der VORIGEN Snapshot-Saison.
    if (this.viewHistoryOffset !== null && Engine.history[this.viewHistoryOffset]) {
        teamData = Engine.history[this.viewHistoryOffset].teams;
        const hIdx  = this.viewHistoryOffset;
        const hSnap = Engine.history[hIdx];
        const prevSnap = Engine.history[hIdx - 1];                 // Vorsaison
        const prevT = prevSnap ? prevSnap.teams : null;
        const prevPokalW = (prevSnap && prevSnap.pokal && prevSnap.pokal.winner) || null;
        const lvlOf = lg => (Engine.leagues[lg] || {}).level;
        histBadgeMap = {};
        Object.entries(hSnap.teams).forEach(([id, ht]) => {
            const curLvl = lvlOf(ht.leagueId);
            const pt = prevT ? prevT[id] : null;
            const b = [];
            if (pt) {
                const prevLvl = lvlOf(pt.leagueId);
                if (prevLvl != null && curLvl != null && prevLvl !== curLvl) {
                    b.push(prevLvl > curLvl ? 'N' : 'A');         // war tiefer→aufgestiegen, war höher→abgestiegen
                } else {
                    if      (pt.rank === 1) b.push('M');           // amtierender Meister
                    else if (pt.rank === 2) b.push('V');
                    else if (curLvl <= 2 && pt.rank === 16) b.push('R');
                }
            }
            if (prevPokalW && prevPokalW === id) b.push('P');      // amtierender Pokalsieger
            histBadgeMap[id] = b.length ? b : null;
        });
    }

    // id aus dem Key rekonstruieren: alte History-Snapshots (vor v0.4.4) speicherten kein t.id
    // → ohne das wären Steckbrief-Link, Wappen-Fallback und Badges in Archiv-Saisons kaputt
    const teams = Object.entries(teamData)
        .map(([id, t]) => (t.id ? t : { ...t, id }))
        .filter(t => t.leagueId === lid);

    const mdHist = this.viewHistoryOffset !== null
        ? (Engine.history[this.viewHistoryOffset]?.matchdayHistory || [])
        : Engine.matchdayHistory;

    // Reconstruct standings by cumulating results from mdHist[0..matchdayViewIdx]
    let reconstructed = null;
    if (this.matchdayViewIdx !== null) {
        const applyR = (s, gf, ga) => { s.p++; s.gf+=gf; s.ga+=ga; if(gf>ga){s.w++;s.pts+=3;}else if(gf<ga)s.l++;else{s.d++;s.pts++;} };
        const map = {};
        for (let i = 0; i <= this.matchdayViewIdx && i < mdHist.length; i++) {
            (mdHist[i]?.results||[]).filter(r => r.leagueId === lid).forEach(r => {
                const mk = n => { if(!map[n]) map[n] = { stats:{p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}, homeStats:{p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}, awayStats:{p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0} }; };
                mk(r.home); mk(r.away);
                applyR(map[r.home].stats, r.score1, r.score2);
                applyR(map[r.home].homeStats, r.score1, r.score2);
                applyR(map[r.away].stats, r.score2, r.score1);
                applyR(map[r.away].awayStats, r.score2, r.score1);
            });
        }
        if (teams.some(t => map[t.name])) {
            reconstructed = map;
            teams.sort((a,b) => {
                const sa = reconstructed[a.name]?.stats||{pts:0,gf:0,ga:0};
                const sb = reconstructed[b.name]?.stats||{pts:0,gf:0,ga:0};
                return sb.pts-sa.pts || (sb.gf-sb.ga)-(sa.gf-sa.ga) || sb.gf-sa.gf;
            });
        } else {
            teams.sort((a,b) => (a.rank||99) - (b.rank||99) || (b.strength||0) - (a.strength||0));
        }
    } else {
        teams.sort((a,b) => (a.rank||99) - (b.rank||99) || (b.strength||0) - (a.strength||0));
    }

    // Live-Tabelle (Action-Tiefe 3): laufende Halbzeit-Stände provisorisch einrechnen.
    // Nur in der Live-Ansicht (kein Archiv/Blättern/Testspiel) und nur in der Gesamt-Tabelle –
    // Heim/Auswärts bleiben amtlich, ein Zwischenstand gehört in keine der beiden Bilanzen.
    const liveTab = (this.viewHistoryOffset === null && this.matchdayViewIdx === null && !this.tsView)
        ? (() => { const sc = this._liveScoresHz(lid); return sc.length ? this._liveTable(teams, sc) : null; })()
        : null;
    if (liveTab && this.tableView === 'gesamt') teams.sort((a, b) => liveTab.rank[a.id] - liveTab.rank[b.id]);

    // Helper: get the right stats object for a team
    let formStats = null;   // Formtabelle: Bilanz der letzten 5 Spiele (unten aus _formSpiele)
    const getS = (t, view) => {
        if (view === 'form') return (formStats && formStats[t.id]) || { p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0 };
        if (liveTab && view === 'gesamt') return liveTab.stats[t.id] || t.stats;
        const r = reconstructed?.[t.name];
        if (r) return view==='heim' ? r.homeStats : view==='auswaerts' ? r.awayStats : r.stats;
        return (view==='heim' ? t.homeStats : view==='auswaerts' ? t.awayStats : t.stats) || t.stats;
    };

    const dayResults = this.matchdayViewIdx !== null
        ? (mdHist[this.matchdayViewIdx]?.results || []).filter(r => r.leagueId === lid)
        : this.viewHistoryOffset === null
            ? (Engine.matchdayResults || []).filter(r => r.leagueId === lid)
            : [];
    const displayMd = this.matchdayViewIdx !== null
        ? (mdHist[this.matchdayViewIdx]?.md ?? '?')
        : Engine.currentMatchday;
    // Spielausfälle (Nutzer 27.12.2026: „dezent mit Hinweis“): Spieltagsnummer ohne die Nachholspiele, Absagen als graue Zeilen an ihrer Uhrzeit
    const regErg = dayResults.find(r => !r.nh), nurNach = dayResults.length > 0 && !regErg;
    const mdErg = ((regErg || dayResults[0]) || {}).md;
    const ausfall = (this.viewHistoryOffset === null && !this.tsView && typeof displayMd === 'number') ? this._ausfallZeilen(lid, displayMd) : [];
    let html = this._renderLeaguePyramidNav(lid);
    // Action-Modus (laufende Live-Ansicht): aktueller Tag + "spielfrei"-Hinweis für nicht gewählte Ligen
    const actDay = (Engine.actionState && this.viewHistoryOffset === null && this.matchdayViewIdx === null && this.actionActive()) ? this._actionDayLabel() : null;
    if (actDay && !(this.actionCfg && this.actionCfg.leagues[lid])) {
        html += `<div class="act-banner">⚽ Heute spielfrei – diese Liga läuft im Action-Modus nicht mit · ${(k => k ? `${k.md}. ST` : `Spieltag ${Engine.currentMatchday}`)(this._kalInfo(lid, null))} · ${actDay}</div>`;
    }
    // Spiel-Feed (Ergebnisse + Vorschau) sammeln → höhenverstellbarer Container (#md-feed), Reihenfolge nach Priorität
    let feed = '';
    // Klickbarer Teamname im Ergebnis-Feed → Steckbrief
    const nameSpan = (id, label, extra) => id
        ? `<span onclick="event.stopPropagation();App.showSteckbrief('${id}')" style="cursor:pointer;${extra||''}" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${label}</span>`
        : `<span style="${extra||''}">${label}</span>`;
    // Live: laufende Halbzeit (depth 3) – Zwischenstand dieser Liga, oben & hervorgehoben (zählt noch nicht zur Tabelle)
    const live = (Array.isArray(Engine.actionLive) && this.viewHistoryOffset === null && this.matchdayViewIdx === null)
        ? Engine.actionLive.filter(r => r.lid === lid) : [];
    if (live.length) {
        const byName = {}; teams.forEach(t => byName[t.name] = t);
        const wp = nm => { const t = byName[nm], th = t && (t.thumb || GAME_DATA.teams[t.id]?.thumb); return th ? `<img src="${th}" class="res-wp" loading="lazy">` : '<span class="res-wp"></span>'; };
        const liveSlot = Engine.actionState && Engine.actionState.days[Engine.actionState.cursor];
        feed += `<div style="background:var(--row-cur-bg);border-bottom:1px solid var(--border);font-size:13px;">
            <div style="padding:6px 15px 2px;color:var(--c-var-up);font-weight:bold;">⏱ Halbzeit · ${liveSlot ? liveSlot.label : ''}</div>
            <div class="reslist" style="padding:2px 12px 8px;">
                ${live.map(r => `<div class="res-row${this._flashResults && this._flashResults.has(r.home + '|' + r.away) ? ' res-new' : ''}">
                    <span class="res-h">${nameSpan(byName[r.home]?.id, r.home)}${wp(r.home)}</span>
                    <b class="res-sc">${r.hz1}:${r.hz2}</b>
                    <span class="res-a">${wp(r.away)}${nameSpan(byName[r.away]?.id, r.away)}</span>
                </div>`).join('')}
            </div>
        </div>`;
    }
    if (dayResults.length > 0) {
        const rc = this.resultsCollapsed;
        feed += `<div style="background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;">
            <div onclick="App._toggleResults()" style="padding:6px 15px 6px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;user-select:none;">
                <span style="opacity:0.5;">${nurNach ? 'Nachholspiele' : `Spieltag ${mdErg || displayMd}`}${actDay ? ` · ${actDay}` : ''}</span>
                <span style="font-size:10px;color:var(--muted);">${rc ? '▾ einblenden' : '▴'}</span>
            </div>
            ${!rc ? `<div class="reslist" style="padding:4px 12px 8px;">
                ${(() => {
                    const byName = {}; teams.forEach(t => byName[t.name] = t);
                    const wp = nm => { const t = byName[nm], th = t && (t.thumb || GAME_DATA.teams[t.id]?.thumb); return th ? `<img src="${th}" class="res-wp" loading="lazy">` : '<span class="res-wp"></span>'; };
                    // Spiel des Tages: nur EINE Schlagzeile – außer am Ende des Live-Action-Modus (_reportShowAll) alle
                    // Spieltagsnummer der Liga (md nur mit Saisonkalender im Ergebnis): Spieltag 1 = Tabelle vor dem Spiel leer
                    const mdNr = mdErg || displayMd;
                    const feat = this._spielDesTages(dayResults, byName, lid, mdNr);
                    const showAll = this._reportShowAll && this.matchdayViewIdx === null && this.viewHistoryOffset === null;
                    // Blöcke je Tag/Uhrzeit nur, wenn JEDE Partie zur Paarung im Spielplan dieses Termins passt (laufende Saison,
                    // nicht mitten im Action-Spieltag) – ein nach dem Laden neu gebauter Spielplan zeigt sonst falsche Zeiten
                    const zt = (this.viewHistoryOffset === null && !actDay && typeof displayMd === 'number') ? Engine.ligaAnstoss(displayMd, lid) : null;
                    const ztOf = r => { const h = byName[r.home], a = byName[r.away], e = zt && h && zt[h.id]; return e && a && e.aId === a.id ? e : null; };
                    const mitZeit = zt && dayResults.every(ztOf);
                    const zeilen = dayResults.map(r => {
                        const hw = r.score1 > r.score2, aw = r.score2 > r.score1;
                        const nw = this._flashResults && this._flashResults.has(r.home + '|' + r.away) ? ' res-new' : '';
                        const isFeat = (r.home + '|' + r.away) === feat.key;
                        // Featured: anlassbezogene Kontext-Schlagzeile (Paket 2) via reasonKey; sonst score-basiert
                        const hl = (showAll || isFeat) ? this._matchHeadline(r.md ? r : Object.assign({}, r, { md: mdNr }), byName, isFeat ? feat.reasonKey : null, isFeat ? feat.slots : null) : '';
                        return `<div class="res-item${nw}${isFeat ? ' res-item-feat' : ''}">
                            <div class="res-row">
                                <span class="res-h">${nameSpan(byName[r.home]?.id, r.home, `color:${hw?'var(--c-win)':aw?'var(--c-fix-down)':'var(--text)'}`)}${wp(r.home)}</span>
                                <b class="res-sc">${r.score1}:${r.score2}</b>
                                <span class="res-a">${wp(r.away)}${nameSpan(byName[r.away]?.id, r.away, `color:${aw?'var(--c-win)':hw?'var(--c-fix-down)':'var(--text)'}`)}</span>
                            </div>
                            ${r.nh && r.md ? `<div class="res-nh">Nachholspiel vom ${r.md}. Spieltag</div>` : ''}
                            ${hl ? `<div class="res-line${isFeat ? ' res-line-feat' : ''}">${hl}</div>` : ''}
                            ${isFeat ? this._pressVoices(r, byName).map(q => `<div class="res-press">💬 <b>Trainer von ${q.speaker}</b>: „${q.text}“</div>`).join('') : ''}
                        </div>`;
                    });
                    return mitZeit && ausfall.every(e => e.zt) ? this._ligaZeitBloecke(dayResults.map((r, i) => ({ zt: ztOf(r), html: zeilen[i] })).concat(ausfall)) : zeilen.concat(ausfall.map(e => e.html)).join('');
                })()}
            </div>` : ''}
            ${!rc ? this._sonderMeldZeilen(lid, mdErg || displayMd, displayMd) : ''}
            ${!rc && mdErg ? this._festZeilen(lid, this.viewHistoryOffset === null && Engine._kalAktiv() ? Engine._standMd(lid, displayMd) : mdErg) : ''}
            ${!rc && this.matchdayViewIdx === null && this.viewHistoryOffset === null ? (() => {
                // Paket 6: Serien-Zeilen (Lauf/Krise) unter den Ergebnissen – nur Live-Ansicht
                const sl = this._streakLines(lid, teams);
                return sl.length ? `<div class="res-streaks">${sl.map(x => `<div>${x.up ? '📈' : '📉'} ${x.text}</div>`).join('')}</div>` : '';
            })() : ''}
        </div>`;
    }
    else if (ausfall.length) feed += `<div style="background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;">
            <div style="padding:6px 15px;"><span style="opacity:0.5;">Spieltag ${ausfall[0].md}</span></div>
            <div class="reslist" style="padding:4px 12px 8px;">${ausfall.every(e => e.zt) ? this._ligaZeitBloecke(ausfall) : ausfall.map(e => e.html).join('')}</div>
        </div>`;   // ganzer Spieltag abgesagt
    // Vorschau: noch nicht gespielte Spiele (max. ein Spieltag) – Action-Rest oder kompletter kommender Spieltag
    feed += this._releFeed(lid);   // Relegation (Hin-/Rückspiel) – nur in den beteiligten Ligen, mit genauer Paarung
    const up = this._upcomingFixtures(lid);
    if (up) {
        const byId = {}; teams.forEach(t => byId[t.id] = t);
        const pnm = id => (byId[id] || GAME_DATA.teams[id] || {}).name || id;
        const pwp = id => { const t = byId[id], th = (t && t.thumb) || GAME_DATA.teams[id]?.thumb; return th ? `<img src="${th}" class="res-wp" loading="lazy">` : '<span class="res-wp"></span>'; };
        // Spiel des Tages der Vorschau (über alle kommenden Partien der Liga) + Begründung
        const fp = this._spielDesTagesPrev(up.groups.reduce((a, g) => a.concat(g.matches), []), byId, lid);
        const rowsFor = ms => ms.map(m => {
            const isFeat = (m.hId + '|' + m.aId) === fp.key;
            // Paket 3: Fable-Anriss zum Anlass; leere Bank → Fallback aufs Begründungs-Label
            const note = isFeat
                ? (this._previewTeaser(fp.reasonKey, pnm(m.hId), pnm(m.aId), m.hId + '|' + m.aId, fp.slots) || `Spiel des Tages · ${fp.reason}`)
                : '';
            return `<div class="res-item${isFeat ? ' res-item-feat' : ''}">
                <div class="res-row prev-row">
                    <span class="res-h">${nameSpan(m.hId, pnm(m.hId))}${pwp(m.hId)}</span>
                    <b class="res-sc">–:–</b>
                    <span class="res-a">${pwp(m.aId)}${nameSpan(m.aId, pnm(m.aId))}</span>
                </div>
                ${m.nh ? `<div class="res-nh">Nachholspiel vom ${m.md}. Spieltag</div>` : ''}
                ${note ? `<div class="res-line res-line-feat">${note}</div>` : ''}
            </div>`;
        }).join('');
        const z = up.zeiten;
        const body = up.groups.map(g => {
            // mit festen Anstoßzeiten (Engine.ligaAnstoss): nach Tag/Uhrzeit sortiert, Blöcke davor (Nutzer 29.10.2026)
            const inhalt = z && g.matches.every(m => z[m.hId])
                ? this._ligaZeitBloecke(g.matches.map(m => ({ zt: z[m.hId], html: rowsFor([m]) })))
                : rowsFor(g.matches);
            return (g.day ? `<div style="padding:4px 15px 0;font-size:11px;opacity:0.45;">${g.day}</div>` : '') +
                `<div class="reslist" style="padding:2px 12px 6px;">${inhalt}</div>`;
        }).join('');
        feed += `<div style="background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;">
            <div style="padding:6px 15px 2px;opacity:0.5;">Vorschau · ${up.nurNach ? 'Nachholspiele' : `Spieltag ${up.md}`}${up.datum ? ` · ${this._terminText(up.datum)}` : ''}</div>${body}</div>`;
    }
    if (feed) {
        const fh = parseInt(localStorage.getItem('ba_mdfeed_h') || '', 10) || 0; // 0 = unbegrenzt (kein Scroll)
        html += `<div class="md-feed" id="md-feed"${fh ? ` style="max-height:${fh}px"` : ''}>${feed}</div><div class="md-feed-resizer" id="md-feed-resizer" title="Höhe ziehen"></div>`;
    }
    const ewigeCombi = this._ewigeCombiFor(lid);
    let tv = this.tableView;
    // Combi-Tab überlebt den Liga-Wechsel nicht: in einer Liga ohne Combi-Gruppe auf die normale
    // ewige Tabelle zurückfallen, sonst zeigt der Tab ins Leere.
    if (tv === 'ewige-combi' && !ewigeCombi) tv = 'ewige';
    // Form (Punkte + Formtabelle): letzte 5 Spiele BIS EINSCHLIESSLICH des angezeigten Spieltags.
    // Nur Sim-Saisons – historische Abschlusstabellen haben keine Einzelergebnisse.
    const formSp = this._formSpiele(lid, teams, mdHist, displayMd);
    const formDa = !!formSp && teams.some(t => formSp[t.id].length);
    if ((tv === 'form' || tv === 'fieber') && !formDa) tv = 'gesamt';
    if (formDa) {
        formStats = {};
        teams.forEach(t => {
            const s = { p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0 };
            formSp[t.id].slice(-5).forEach(g => { s.p++; s.gf += g.gf; s.ga += g.ga; if (g.gf > g.ga) { s.w++; s.pts += 3; } else if (g.gf < g.ga) s.l++; else { s.d++; s.pts++; } });
            formStats[t.id] = s;
        });
    }
    // Live-Werte gelten NUR in der Gesamt-Tabelle: Heim/Auswärts zeigen amtliche Bilanzen,
    // dort dürfen auch Zonen/Ränge nicht dem Zwischenstand folgen.
    const liveOn = !!liveTab && tv === 'gesamt';
    const btn = (v, label) => `<button onclick="App.setTableView('${v}')" class="btn" style="padding:4px 12px;font-size:12px;background:${tv===v?'var(--border)':'var(--panel-3)'};color:var(--text);margin-right:4px;">${label}</button>`;
    // Mobil kann die Reihe (bis zu 8 Buttons) breiter als der Viewport werden → horizontal scrollbar,
    // Scrollbar ausgeblendet. nowrap verhindert, dass einzelne Buttons umbrechen.
    html += `<div style="padding:6px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);overflow-x:auto;white-space:nowrap;scrollbar-width:none;">
        ${btn('gesamt','Gesamt')}${btn('heim','Heim')}${btn('auswaerts','Auswärts')}${formDa ? btn('form','📈 Form') + btn('fieber','📉 Verlauf') : ''}${btn('ewige','Ewige Tabelle')}${ewigeCombi ? btn('ewige-combi','🏆 ' + ewigeCombi.label) : ''}${btn('sieger','🏆 Sieger')}${btn('rekorde','📏 Rekorde')}${this._leagueHasRelegation(lid) ? btn('relegation','⚔ Relegation') : ''}
    </div>`;
    // Realitätshinweis (Niederrhein/Südwest ab 26/27) – gilt für jede Ansicht dieser Liga
    html += this._staffelHinweis(lid);
    // Paket 5: Saison-Rückblick über der Abschlusstabelle einer vergangenen Saison (nur Gesamt, kein Spieltags-Blättern)
    if (this.viewHistoryOffset !== null && this.matchdayViewIdx === null && tv === 'gesamt') {
        const rvCtx = this._seasonReviewCtxHist(lid, this.viewHistoryOffset);
        if (rvCtx) html += this._seasonReviewBox(rvCtx);
    }
    if (tv === 'ewige' || tv === 'ewige-combi') {
        html += this._renderEwigeTabelle(lid, tv === 'ewige-combi' ? ewigeCombi : null);
        document.getElementById('content').innerHTML = html;
        this._fitLeagueButtons();
        this._ewRegler();   // Handy: waagerechter Schieberegler für die Spalten
        return;
    }
    if (tv === 'sieger') {
        html += this._renderSiegerliste(lid);
        document.getElementById('content').innerHTML = html;
        this._fillSiegerChronik(lid); // volle Chronik async aus IndexedDB
        this._fitLeagueButtons();
        return;
    }
    if (tv === 'rekorde') {
        html += this._renderLeagueRecords(lid);
        document.getElementById('content').innerHTML = html;
        this._fitLeagueButtons();
        return;
    }
    if (tv === 'fieber') {
        html += this._renderFieberkurve(lid, teams, formSp);
        document.getElementById('content').innerHTML = html;
        this._fitLeagueButtons();
        this._fieberListeHoehe();
        return;
    }
    if (tv === 'relegation') {
        html += this._renderRelegation(lid);
        document.getElementById('content').innerHTML = html;
        this._fillRelegationChronik(lid); // volle Chronik async aus IndexedDB
        this._fitLeagueButtons();
        return;
    }
    // Spalten mit data-col + (global gemerkter) ziehbarer Breite; jeder Kopf hat einen Resize-Griff (.colrz)
    const cw = this._colWidths();
    const COLS = [
        { id:'pl', label:'Pl.' }, { id:'wp', label:'' }, { id:'team', label:'Mannschaft' },
        { id:'sp', label:'Sp', c:1 }, { id:'g', label:'G', c:1 }, { id:'u', label:'U', c:1 }, { id:'v', label:'V', c:1 },
        { id:'tore', label:'Tore', c:1 }, { id:'diff', label:'Diff', c:1 }, { id:'pkt', label:'Pkt', c:1 }, { id:'form', label:'Form', c:1 }, { id:'info', label:'' }
    ];
    const thHtml = COLS.map(col => {
        const w = cw[col.id];
        const st = w ? `width:${w}px;min-width:${w}px;max-width:${w}px;` : '';
        return `<th class="${col.c?'c ':''}colh" data-col="${col.id}" style="${st}">${col.label}<span class="colrz" title="Breite ziehen · Doppelklick = Standard"></span></th>`;
    }).join('');
    const teamMax = cw.team ? ` style="max-width:${cw.team}px"` : '';
    // Live-Tabelle: Hinweiszeile, damit der provisorische Stand nie mit der amtlichen Tabelle
    // verwechselt wird (Heim/Auswärts zeigen weiter amtliche Werte → dort kein Hinweis)
    // Abgeschlossene Sim-Saison: wer geht, wer kommt (Folgesaison). Wächst/schrumpft die Liga, sagt es ein Hinweis
    // („3 Absteiger, aber 4 kommen hoch“, Nutzer 12.11.2026). Ligalose fehlen im Snapshot → fehlend = ligalos.
    // Laufende Saison nach dem letzten Termin: dieselbe Darstellung aus dem Probelauf des Saisonwechsels (Engine.saisonPlan, Nutzer 29.12.2026)
    const plan = this.viewHistoryOffset === null && this.matchdayViewIdx === null && !this.tsView && !liveOn && !reconstructed && Engine.saisonPlan ? Engine.saisonPlan() : null;
    const fJahr = plan ? Engine.getFormattedSeason() : this.viewHistoryOffset !== null ? Engine.history[this.viewHistoryOffset].year : null;
    const fStrafen = plan ? plan.strafen : ((Engine.archive && Engine.archive.strafen) || {})[fJahr] || [];
    const folgeInfo = plan || this.viewHistoryOffset !== null ? (() => {
        const h = this.viewHistoryOffset, nx = plan ? null : Engine.history[h + 1], ft = plan ? Object.fromEntries(Object.entries(plan.ziel).map(([id, x]) => [id, { leagueId: x }])) : nx ? nx.teams : Engine.teams,
            jetzt = plan ? Engine.teams : Engine.history[h].teams;
        const lv = id => id != null && Engine.leagues[id] ? Engine.leagues[id].level : null, ll = l.level;
        // Rückzug (zg, während der Saison), Zwangsabstieg (zwang) und „Zweite wird zur Ersten“ (platz) sind technisch Abstiege
        // (docs/STRAFEN_RUECKZUG.md) – zählen bei den Absteigern, im Hinweis eigens genannt (Nutzer 12.11.2026)
        const strafe = {}; fStrafen
            .forEach(s => { if (s.lid === lid && (s.art === 'zg' || s.art === 'zwang' || s.art === 'platz' || s.art === 'weicht' || s.art === 'erste')) strafe[s.id] = s.art; });
        const r = { ft, strafe, boden: ll >= 5 && !(Engine.DOWN_MAP[lid] || []).length, auf: 0, ab: 0, zg: 0, zwang: 0, platz: 0, weicht: 0, erste: 0, weg: 0, vonOben: 0, vonUnten: 0, quer: 0, n2: 0 };
        teams.forEach(t => { const f = ft[t.id], nid = f ? f.leagueId : null, nl = lv(nid);
            if (nid === lid) return;
            if (nl != null && nl < ll) r.auf++;
            else if (nl == null || nl > ll) { r.ab++; if (strafe[t.id]) r[strafe[t.id]]++; }
            else r.weg++; });
        Object.entries(ft).forEach(([id, x]) => { if (!x || x.leagueId !== lid) return; r.n2++;
            const v = jetzt[id], vl = v ? lv(v.leagueId) : null;
            if (v && v.leagueId === lid) return; if (vl != null && vl < ll) r.vonOben++; else if (vl == null || vl > ll) r.vonUnten++; else r.quer++; });
        return r;
    })() : null;
    // Hinweis bei Größenänderung UND bei ungleichem Tausch je Richtung (z. B. 2 Absteiger, 3 kommen hoch, oben gleicht es aus)
    const fI = plan ? null : folgeInfo, ungleich = fI && fI.n2 && (fI.n2 !== teams.length || fI.auf !== fI.vonOben || fI.ab !== fI.vonUnten || fI.weg !== fI.quer);
    if (ungleich) {
        const f = fI, k = n => n === 1 ? 'kommt' : 'kommen';
        const davon = [f.zg && `${f.zg} Rückzug`, f.zwang && `${f.zwang} Zwangsabstieg`, f.platz && `${f.platz} Platz an die ${this._mWort((((Engine.archive.strafen || {})[Engine.history[this.viewHistoryOffset].year] || []).find(s => s.art === 'platz' && s.lid === lid) || {}).fuer)}`, f.erste && `${f.erste} Platztausch im Verein`, f.weicht && `${f.weicht} weicht der Ersten`].filter(Boolean).join(', ');
        const seiten = [
            (f.auf || f.vonOben) && `oben: ${f.auf} Aufsteiger ↔ ${f.vonOben} ${k(f.vonOben)} von oben`,
            (f.ab || f.vonUnten) && `unten: ${f.ab} Absteiger${davon ? ` (davon ${davon})` : ''} ↔ ${f.vonUnten} ${k(f.vonUnten)} hoch`,
            (f.weg || f.quer) && `Staffel: ${f.weg} ${f.weg === 1 ? "geht" : "gehen"} ↔ ${f.quer} ${k(f.quer)}`
        ].filter(Boolean).join(' · ');
        const kopf = f.n2 > teams.length ? `Liga wächst auf ${f.n2} (statt ${teams.length})` : f.n2 < teams.length ? `Liga schrumpft auf ${f.n2} (statt ${teams.length})` : `Liga bleibt bei ${f.n2}, ungleicher Tausch`;
        html += `<div class="hist-tausch" style="padding:6px 15px;font-size:12px;color:var(--muted);border-bottom:1px solid var(--border);">ℹ️ ${kopf}: ${seiten}</div>`;
    }
    if (folgeInfo && !plan) html += this._tauschZeilen(lid, Engine.history[this.viewHistoryOffset].year);
    if (liveOn) {
        html += `<div class="lvt-note">⚡ <b>Live-Tabelle</b> – Halbzeit-Stände sind eingerechnet, noch nicht verbucht</div>`;
    }
    html += `<table class="ltab"><thead><tr>${thHtml}</tr></thead><tbody>`;

    const count = teams.length;
    if (!this.zonesCache) this.zonesCache = Engine.calcZones();
    const _z = (this.zonesCache[lid]) || { fixUp:0, varUp:0, fixDown:0, varDown:0 };
    const fixUp = _z.fixUp, varUp = _z.varUp, fixDown = _z.fixDown, varDown = _z.varDown;
    // Aufstiegszone je Verein statt je Platz: gesperrte Reserven überspringen wie die Simulation
    const _rangVon = t => liveOn ? liveTab.rank[t.id] : (reconstructed ? (teams.indexOf(t) + 1) : t.rank);
    const aufZ = Engine.aufstiegsZonen(lid, [...teams].sort((a, b) => (_rangVon(a) || 99) - (_rangVon(b) || 99)), this.zonesCache);
    // „steht fest“ (Engine.stehtFest): laufende Saison, Gesamttabelle, am angezeigten Spieltag – Kennzeichen an der Platzzahl
    const festMap = (this.viewHistoryOffset === null && tv === 'gesamt' && typeof Engine.stehtFest === 'function') ? Engine.stehtFest(lid, this._festBisMd(lid), this.zonesCache) : null;

    // Für Heim/Auswärts: neu sortieren (nur Display, Gesamtrang bleibt für Zonen)
    let displayTeams = [...teams];
    if (tv !== 'gesamt') {
        displayTeams.sort((a, b) => {
            const sa = getS(a, tv), sb = getS(b, tv);
            if (sb.pts !== sa.pts) return sb.pts - sa.pts;
            const da = sa.gf-sa.ga, db = sb.gf-sb.ga;
            if (db !== da) return db - da;
            return sb.gf - sa.gf;
        });
    }

    const badgeHtml = badges => {
        if (!badges || !badges.length) return '';
        const C = { M:'var(--c-gold)', V:'#b0b0b0', N:'#4caf50', A:'#f44336', P:'#9c6af7', R:'#ff9800', AP:'#00bcd4' };
        const A = { N:' ↑', A:' ↓' };   // AP = Amateurpokalsieger (steigt dadurch immer auch auf)
        return ` <span style="font-size:12px;font-weight:bold;opacity:0.9">(${badges.map(b=>`<span style="color:${C[b]||'var(--text)'}">${b}${A[b]||''}</span>`).join(', ')})</span>`;
    };

    // Form-Punkte: die letzten 5 Spiele inkl. des angezeigten Spieltags (Nutzerwunsch 28.09.2026 – vorher
    // fehlte das jüngste Spiel). Neuestes links, umrandet. Hover je Punkt = Spieltag + Ergebnis; am Handy
    // zeigt ein Tipp auf die Punkte alle fünf auf einmal (_toggleInfo, derselbe Ersatz wie beim Zielkürzel).
    const formMap = formDa ? {} : null;
    if (formDa) teams.forEach(t => formMap[t.id] = formSp[t.id].slice(-5).reverse());
    const FCOL = { W:'var(--c-win)', D:'var(--c-gold)', L:'var(--c-fix-down)' };
    const fZeile = g => `${g.md ? g.md + '. Spieltag: ' : ''}${g.h} ${g.s1}:${g.s2} ${g.a}`;
    const formHtml = f => f && f.length
        ? `<span class="frm" data-f="${this._attr(f.map(fZeile).join('\n'))}" onclick="App._toggleInfo(this,event)">${f.map((g,i) => {
            const x = g.gf > g.ga ? 'W' : g.gf < g.ga ? 'L' : 'D';
            return `<i class="fdot${i?'':' fdot-cur'}" style="background:${FCOL[x]}" title="${this._attr(fZeile(g))}"></i>`;
          }).join('')}</span>` : '';

    // Platz vor dem letzten Spieltag (Nutzer 29.10.2026): nur laufende Saison, Gesamttabelle, ohne Live-Halbzeit
    const vorher = (tv === 'gesamt' && !liveOn && !reconstructed && this.viewHistoryOffset === null) ? this._platzVorher(lid, teams) : null;
    // Abgeschlossene Sim-Saison: Auf-/Abstieg aus dem tatsächlichen Ergebnis (Liga in der Folgesaison) statt aus calcZones –
    // das sind die Zonen der LAUFENDEN Saison, Bodenligen haben dort vor dem Sechzehntelfinale 0 Abstiegsplätze (Fix-Liste 12.11.2026).
    // Ligalose fehlen im Snapshot (processSeasonTransition) → fehlend = ligalos.
    // Einzelner Spieltag (reconstructed): keine spieltagsgenauen Zonen gespeichert (Nutzer 12.11.2026) → Anzahl vom Saisonende je Platz.
    const ausgang = folgeInfo ? (() => {
        const folge = folgeInfo.ft, boden = folgeInfo.boden;
        if (reconstructed) return (t, rank, revRank) => {
            if (rank <= folgeInfo.auf) return { cls: 'row-fix-up', full: '▲ Aufstieg', compact: '▲', col: 'var(--c-fix-up)', ziel: '' };
            if (revRank <= folgeInfo.ab) return boden
                ? { cls: 'row-fix-down', full: '▼ Amateurpokal', compact: '▼ AP', col: 'var(--c-fix-down)', ziel: '__amateur__' }
                : { cls: 'row-fix-down', full: '▼ Abstieg', compact: '▼', col: 'var(--c-fix-down)', ziel: '' };
            return null;
        };
        return t => {
            const f = folge[t.id], nid = f ? f.leagueId : null, nl = nid != null && Engine.leagues[nid] ? Engine.leagues[nid].level : null;
            if (nid != null && nl == null) return null;
            const nn = nid != null ? Engine.leagues[nid].name : '';
            const rd = this._releDuell(t.id, fJahr);
            // Nachrücker (freier Platz nach Lizenzentzügen): nicht als Aufstieg über die – verlorene – Relegation zeigen
            if (nl != null && nl < l.level && fStrafen.some(s => s.id === t.id && s.art === 'nachrueck'))
                return { cls: 'row-fix-up', full: `▲ ${nn} (nachgerückt)`, compact: `▲ ${nid} ⤴`, col: 'var(--c-fix-up)', ziel: nid, tip: 'nachgerückt: nach Lizenzentzügen war ein Platz frei' };
            if (nl != null && nl < l.level) return { cls: 'row-fix-up', full: `▲ ${nn}${rd ? rd.runde ? ' (Aufstiegsrunde)' : ' (Relegation)' : ''}`, compact: `▲ ${nid}${rd ? ' ⇄' : ''}`, col: 'var(--c-fix-up)', ziel: nid, tip: rd && rd.tip };
            // Rückzug/Zwangsabstieg/Platz an die Erste: rot wie ein Abstieg, aber so benannt (Ziel = tiefere Liga oder Amateurpokal)
            const sa = folgeInfo.strafe[t.id];
            if (sa && nid !== lid) {   // auch gleiche Ebene: Platz der Zweiten in der Nachbarstaffel
                const wort = sa === 'zg' ? 'Rückzug' : sa === 'zwang' ? 'Zwangsabstieg' : sa === 'weicht' ? 'weicht der Ersten' : sa === 'erste' ? `Platz der ${this._mWort((fStrafen.find(s => s.id === t.id && s.art === 'erste') || {}).tausch)}n`
                    : `Platz an die ${this._mWort((fStrafen.find(s => s.id === t.id && s.art === 'platz') || {}).fuer)}`;
                return { cls: 'row-fix-down', full: `↘ ${wort}: ${nid != null ? nn : 'Amateurpokal'}`, compact: `↘ ${nid != null ? nid : 'AP'}`,
                         col: 'var(--c-fix-down)', ziel: nid != null ? nid : '__amateur__' };
            }
            if (nl != null && nl > l.level) return { cls: 'row-fix-down', full: `▼ ${nn}${rd ? ' (Relegation)' : ''}`, compact: `▼ ${nid}${rd ? ' ⇄' : ''}`, col: 'var(--c-fix-down)', ziel: nid, tip: rd && rd.tip };
            if (nid == null) return boden
                ? { cls: 'row-fix-down', full: '▼ Amateurpokal', compact: '▼ AP', col: 'var(--c-fix-down)', ziel: '__amateur__' }
                : { cls: 'row-fix-down', full: '↘ ligalos', compact: '↘', col: 'var(--c-fix-down)', ziel: '' };
            return rd ? this._releGeblieben(rd) : null;   // gleiche Ebene: geblieben
        };
    })() : null;
    let displayRank = 1;
    displayTeams.forEach((t, i) => {
        // Zonen/Auf-Abstieg folgen im Live-Modus dem provisorischen Rang – genau das ist die Frage,
        // die eine Live-Tabelle beantwortet ("wer stünde jetzt auf einem Abstiegsplatz?")
        const rank = liveOn ? liveTab.rank[t.id] : (reconstructed ? (teams.indexOf(t) + 1) : t.rank);
        if (i > 0) {
            const p = displayTeams[i-1];
            const ps = getS(p, tv), ts = getS(t, tv);
            const tied = ts.pts === ps.pts && (ts.gf-ts.ga) === (ps.gf-ps.ga) && ts.gf === ps.gf;
            if (!tied) displayRank = i + 1;
        }
        const s = getS(t, tv);
        const revRank = count - teams.indexOf(t); // revRank nach Gesamtrang
        let rowClass = "", infoText = "", infoCompact = "", infoCol = "", infoZiel = "", infoTip = "", rele = false;
        // Archiv-Teams sind lean (ohne regions) → für findTarget aus GAME_DATA anreichern, sonst falsches Auf-/Abstiegs-Routing
        const ft = (t.regions && t.regions.length) ? t : { ...t, regions: (GAME_DATA.teams[t.id] || Engine.teams[t.id] || {}).regions || [] };

        if (l.level === 1) {
            if(rank <= 4) { rowClass = "row-cl"; infoText = "Champions League"; infoCompact = "CL"; infoCol = "var(--c-cl)"; }
            else if(rank === 5) { rowClass = "row-el"; infoText = "Europa League"; infoCompact = "EL"; infoCol = "var(--c-el)"; }
            else if(rank === 6) { rowClass = "row-ecl"; infoText = "Conference League"; infoCompact = "ECL"; infoCol = "var(--c-ecl)"; }
        }

        if (l.level > 1 && (!ausgang || (plan && ['verzicht', 'gesperrt'].includes(aufZ[t.id])))) {   // Plan: nur die Begründung, warum der Vordere nicht aufsteigt
            if (aufZ[t.id] === 'fix') {
                rowClass = "row-fix-up";
                const tgt = Engine.findTarget(ft, l.level - 1, lid);
                infoText = tgt ? `▲ ${tgt.name}` : "▲ Aufstieg"; infoCompact = tgt ? `▲ ${tgt.id}` : "▲"; infoCol = "var(--c-fix-up)"; infoZiel = tgt ? tgt.id : "";
            } else if (aufZ[t.id] === 'var') {
                rowClass = "row-var-up";
                const tgt = Engine.findTarget(ft, l.level - 1, lid);
                // ⇄ allein sagt nicht, dass erst die Relegation entscheidet (Nutzer 30.10.2026)
                const am = Engine._aufModus && Engine._aufModus(lid), rw = am && Engine._RUNDEN[am.k] ? 'Aufstiegsrunde' : am && am.grp && !Engine._grpHalt(am.k) ? 'Aufstiegsspiele' : 'Relegation', rwK = rw === 'Aufstiegsrunde' ? 'Rd.' : 'Rel.';
                infoText = tgt ? `⇄ ${tgt.name} (${rw})` : `⇄ ${rw}`; infoCompact = tgt ? `⇄ ${tgt.id} (${rwK})` : `⇄ ${rwK}`; infoCol = "var(--c-var-up)"; infoZiel = tgt ? tgt.id : "";
            } else if (aufZ[t.id] === 'verzicht') {
                // Aufstiegsverzicht (Geld, Stadion, Lizenz) – wird im letzten Saisonviertel bekannt, der Nächste rückt nach
                infoText = "✋ Aufstiegsverzicht"; infoCompact = "✋ Verz."; infoCol = "var(--muted)";
            } else if (aufZ[t.id] === 'zwang') {
                // Zwangsabstieg/Rückzug steht fest: Abstiegspfeil mit seinem Ziel, der Nächste rückt nach
                const zz = (Engine._zwangBekannt().get(t.id) || {}).ziel;
                rowClass = "row-fix-down"; infoText = `▼ ${zz ? zz.name : 'Amateurpokal'}`; infoCompact = `▼ ${zz ? zz.id : 'AP'}`; infoCol = "var(--c-fix-down)"; infoZiel = zz ? zz.id : "__amateur__";
            } else if (aufZ[t.id] === 'gesperrt') {
                // Platz in der Aufstiegszone, aber nicht berechtigt – der Nächste rückt nach (s. oben)
                infoText = "– kein Aufstiegsrecht"; infoCompact = "–"; infoCol = "var(--muted)";
            }
        }

        // Bodenliga: darunter liegt keine Liga mehr, sondern der Amateurpokal. findTarget würde
        // hier eine Ebene tiefer suchen, die es in dieser Pyramide nicht gibt, und über den
        // Fallback in einer fremden Region landen.
        // Die Levelgrenze ist nötig: 1. und 2. Bundesliga stehen gar nicht in DOWN_MAP (ihre
        // Auf-/Abstiege laufen über die Levelrechnung), wären ohne sie also "Bodenligen" und
        // bekämen ein "▼ Amateurpokal" an die Abstiegsplätze.
        const istBoden = l.level >= 5 && !(Engine.DOWN_MAP[lid] || []).length;
        const abstiegsZiel = () => istBoden ? null : Engine.findTarget(ft, l.level + 1, lid);
        const aus = ausgang ? ausgang(t, rank, revRank) : this.viewHistoryOffset === null && this.matchdayViewIdx === null && !this.tsView ? this._releStand(t, ft, lid) : null;
        if (aus) { rowClass = aus.cls; infoText = aus.full; infoCompact = aus.compact; infoCol = aus.col; infoZiel = aus.ziel; infoTip = aus.tip || ''; rele = !!aus.rele; }
        else if (ausgang) { /* geblieben: keine Zone */ }
        else if (revRank <= fixDown) {
            rowClass = "row-fix-down";
            const tgt = abstiegsZiel();
            infoText = tgt ? `▼ ${tgt.name}` : (istBoden ? "▼ Amateurpokal" : "▼ Abstieg");
            infoCompact = tgt ? `▼ ${tgt.id}` : (istBoden ? "▼ AP" : "▼"); infoCol = "var(--c-fix-down)"; infoZiel = tgt ? tgt.id : (istBoden ? "__amateur__" : "");
        } else if (revRank <= fixDown + varDown && !(_z.releDown && revRank > fixDown + varDown - _z.releDown && this._releByFest(t.id, lid))) {
            rowClass = "row-var-down";
            const tgt = abstiegsZiel();
            const inRele = tgt && revRank > fixDown + varDown - (_z.releDown || 0);   // Bayern: die beiden über den Abstiegsplätzen spielen Relegation
            infoText = tgt ? (inRele ? `⇄ ${tgt.name} (Relegation)` : `▽ ${tgt.name}`) : (istBoden ? "▽ Amateurpokal?" : "▽ Abstieg?");
            infoCompact = tgt ? (inRele ? `⇄ ${tgt.id} (Rel.)` : `▽ ${tgt.id}`) : (istBoden ? "▽ AP" : "▽"); infoCol = "var(--c-var-down)"; infoZiel = tgt ? tgt.id : (istBoden ? "__amateur__" : "");
        }

        let rankCls = '';
        if (this._rankBefore && tv === 'gesamt') {
            const old = this._rankBefore[t.id];
            if (old != null && t.rank != null && old !== t.rank) rankCls = t.rank < old ? ' rank-up' : ' rank-down';
        }
        // Sp/Diff/Pkt rot, solange die Partie dieses Teams läuft – Signal "Zahlen noch in Bewegung"
        const nc = (liveOn && liveTab.playing.has(t.id)) ? 'c lvt-num' : 'c';
        html += `<tr class="${tv==='gesamt' ? rowClass : ''}${rankCls}"${rele ? ' data-rele="1"' : ''}>
            <td style="text-align:center;font-weight:bold;">${displayRank}.${liveOn ? this._liveDelta(liveTab.delta[t.id]) : vorher ? this._platzDelta(vorher[t.id], displayRank) : ''}${festMap && festMap[t.id] ? this._festHtml(festMap[t.id]) : ''}${!festMap && this.viewHistoryOffset !== null && tv === 'gesamt' && rank === 1 ? this._festHtml(l.level === 1 ? 'meister' : aus && aus.cls === 'row-fix-up' ? 'meister_auf' : ausgang ? 'meister_nein' : 'meister', '') : ''}</td>
            <td class="wpc">${(t.thumb || GAME_DATA.teams[t.id]?.thumb) ? `<img src="${t.thumb || GAME_DATA.teams[t.id].thumb}" class="wp" loading="lazy">` : ''}</td>
            <td class="tm"${teamMax}>
                ${liveOn ? this._liveChip(liveTab.live[t.id]) : ''}<span class="tmn" data-full="${this._attr(t.name)}" data-short="${this._attr(this._teamShort(t.id, t.name))}" onclick="App.showSteckbrief('${t.id}')" style="cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${t.name}</span>${badgeHtml(histBadgeMap ? histBadgeMap[t.id] : t.prevSeasonBadge)}${t.zg && !histBadgeMap ? this._zgHtml(t.zg) : ''}${!t.zg && !histBadgeMap ? this._zaHtml(t.id, lid) : ''} <span style="font-size:11px;opacity:0.45;">${t.strength != null ? `(${this.viewHistoryOffset === null && Engine.teams[t.id] ? Engine.staerkeJetzt(Engine.teams[t.id]) : t.strength})` : ''}</span>
            </td>
            <td class="${nc}">${s.p}</td>
            <td class="c">${s.w}</td>
            <td class="c">${s.d}</td>
            <td class="c">${s.l}</td>
            <td class="c">${s.gf}:${s.ga}</td>
            <td class="${nc}">${s.gf - s.ga}</td>
            <td class="${nc}"><b>${s.pts}</b>${s.abzug ? `<sup class="abz" title="Punktabzug: ${s.abzug} Punkte">−${s.abzug}</sup>` : ''}</td>
            <td class="c frm-td">${formHtml(formMap ? formMap[t.id] : null)}</td>
            <td class="inf" style="font-size:12px;opacity:0.8;">${tv==='gesamt' && infoText ? (() => {
                // Ziel-Liga anklickbar (Nutzerwunsch 20.09.2026: "alle anklickbaren saisons egal welcher liga").
                // infoZiel setzen die Auf-/Abstiegszweige oben; Platzhalter und Europaplätze haben keins.
                const spr = infoZiel ? `App.viewArchivedSeason=null;App.loadLeague('${infoZiel}')` : '';
                const stil = 'color:' + infoCol + (infoZiel ? ';cursor:pointer' : '');
                return (infoZiel
                    ? `<span class="itxt" onclick="${spr}" style="cursor:pointer;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:2px" title="${this._attr(infoTip || infoText)}">${infoText}</span>`
                    : `<span class="itxt"${infoTip ? ` title="${this._attr(infoTip)}"` : ''}>${infoText}</span>`)
                  + `<span class="iarr" style="${stil}" onclick="${infoZiel ? spr : 'App._toggleInfo(this,event)'}" title="${this._attr(infoTip || infoText)}" data-c="${infoCompact}" data-f="${infoText}">${infoCompact.replace(/\S+-\S+/, k => `<span class="nb">${k}</span>`)}</span>`;   // .nb: „4-3“ bricht am Handy nicht am Bindestrich um (Nutzer 30.12.2026)
              })() : ''}</td>
        </tr>`;
    });
    html += "</tbody></table>";
    document.getElementById('content').innerHTML = html;
    this._fitLeagueButtons();
},

// Mobil: Auf-/Abstiegs-Kürzel (Pfeil + Ziel-Liga-ID) antippen/halten → voller Zielliganame, erneut → zurück
// Mobil ersetzte der Tipp früher das Kürzel durch den vollen Namen – das verbreiterte die Spalte
// und schob die ganze Tabelle. Jetzt schwebt der Name als kleines Fenster darüber (position:fixed,
// pointer-events:none): die Tabelle bleibt, wo sie ist. Das ist der Hover-Ersatz fürs Handy.
_toggleInfo: function(el, ev) {
    if (ev) ev.stopPropagation();
    const txt = el.getAttribute('data-f'); if (!txt) return;
    let tip = document.getElementById('inf-tip');
    if (tip && tip._for === el && tip.style.display === 'block') { this._hideInfoTip(); return; }
    if (!tip) { tip = document.createElement('div'); tip.id = 'inf-tip'; document.body.appendChild(tip); }
    tip._for = el;
    tip.textContent = txt;
    // erst unsichtbar messen, dann setzen – sonst kennt man die Breite für die Zentrierung nicht
    tip.style.visibility = 'hidden'; tip.style.display = 'block'; tip.style.left = tip.style.top = '0px';
    const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(), pad = 6;
    tip.style.left = Math.round(Math.min(Math.max(pad, r.left + r.width / 2 - t.width / 2),
                                         window.innerWidth - t.width - pad)) + 'px';
    const oben = r.top - t.height - pad;
    tip.style.top = Math.round(oben < pad ? r.bottom + pad : oben) + 'px';   // oben kein Platz → darunter
    tip.style.visibility = '';
    if (!this._infTipBound) {
        this._infTipBound = true;
        // Capture-Phase: schließt vor dem nächsten Klick. Tippt man auf ein Kürzel, übernimmt
        // _toggleInfo selbst (auf-/zuklappen bzw. umsetzen) – deshalb hier ausgenommen.
        const zu = e => { if (e && e.target && e.target.closest && e.target.closest('.iarr, .imk, .frm')) return; this._hideInfoTip(); };
        document.addEventListener('pointerdown', zu, true);
        window.addEventListener('scroll', zu, true);
        window.addEventListener('resize', zu);
    }
},
_hideInfoTip: function() {
    const tip = document.getElementById('inf-tip');
    if (tip) { tip.style.display = 'none'; tip._for = null; }
},

// Gespielte Ligapartien je Verein bis EINSCHLIESSLICH des angezeigten Spieltags, alt → neu:
// {id: [{md, gf, ga, s1, s2, h, a}]} oder null (keine Sim-Saison / Testspiele).
// Laufende Saison: seasonResults (alle Ebenen, auch im fastMode vollständig). Der Spieltag steht dort nicht
// drin – er kommt aus dem Spielplan: das k-te Ergebnis eines Vereins ist sein k-tes Spiel laut Engine.schedule
// (Freilose fehlen dort wie hier). st = Liga-Spieltag am Tag des Spiels (Nachholspiel: später als sein eigener Spieltag md) – Verlauf. Vergangene Sim-Saison: matchdayHistory des Snapshots (im fastMode nur Ebene 1–4).
_formSpiele: function(lid, teams, mdHist, displayMd, laufend) {   // laufend: immer laufende Saison, ganz (Steckbrief)
    if (!laufend && (this.tsView || this.viewArchivedSeason)) return null;
    const out = {}, kurz = {}, byName = {};
    teams.forEach(t => { out[t.id] = []; kurz[t.id] = this._teamShort(t.id, t.name); byName[t.name] = t.id; });
    let st = 0;
    const add = (hId, aId, s1, s2, md) => {
        if (md > st) st = md;
        const g = { md, st: md == null ? null : st, s1, s2, h: kurz[hId] || '?', a: kurz[aId] || '?' };
        if (out[hId]) out[hId].push({ ...g, gf: s1, ga: s2 });
        if (out[aId]) out[aId].push({ ...g, gf: s2, ga: s1 });
    };
    if (laufend || this.viewHistoryOffset === null) {
        const mds = {};
        Object.keys(Engine.schedule || {}).map(Number).sort((a, b) => a - b).forEach(md =>
            (Engine.schedule[md] || []).forEach(m => { if (m.lid !== lid) return; const s = { t: md, l: m.md || md }; (mds[m.hId] = mds[m.hId] || []).push(s); (mds[m.aId] = mds[m.aId] || []).push(s); }));
        const k = {};
        const bis = !laufend && this.matchdayViewIdx !== null ? displayMd : Infinity;   // Termin (Kalender) – angezeigt wird der Liga-Spieltag l
        (Engine.seasonResults || []).forEach(r => {
            if (r.lid !== lid) return;
            const s = (mds[r.hId] || [])[k[r.hId] = (k[r.hId] || 0)];
            k[r.hId]++; k[r.aId] = (k[r.aId] || 0) + 1;
            if (!(s && s.t > bis) && !r.an) add(r.hId, r.aId, r.s1, r.s2, s && s.l);   // annullierte Spiele (Rückzug) nicht in der Form
        });
        return out;
    }
    const bis = this.matchdayViewIdx !== null ? displayMd : Infinity;
    (mdHist || []).forEach(d => {
        if (!d || (d.md ?? 0) > bis) return;
        (d.results || []).forEach(r => { if (r.leagueId === lid) add(byName[r.home], byName[r.away], r.score1, r.score2, r.md || d.md); });
    });
    return out;
},

// Saison-Fieberkurve (Reiter „📉 Verlauf“, Steckbrief): Tabellenplatz je Liga-Spieltag.
// Quelle = _formSpiele (dieselben Partien wie die Formtabelle, bis zum angezeigten Spieltag). Rang je Spieltag aus
// den Spielen bis dahin: Punkte, Tordifferenz, Tore – ohne Punktabzug/Direktvergleich (plausibel vor perfekt).
// Auswahl je Liga in App._fieberSel[lid] (nur Sitzung); Vorgabe = die ersten drei der aktuellen Tabelle.
_FIEBER_FARBEN: ['#448aff', '#f44336', '#ffb300', '#43a047', '#ab47bc', '#00acc1', '#ff7043', '#ec407a'],
_fieberToggle: function(lid, id) {
    const sel = (this._fieberSel = this._fieberSel || {})[lid] || [];
    const i = sel.indexOf(id);
    if (i >= 0) sel.splice(i, 1); else if (sel.length < this._FIEBER_FARBEN.length) sel.push(id);
    this._fieberSel[lid] = sel;
    this._captureScroll();
    this.loadLeague(lid);
    const li = document.getElementById('fieber-liste');
    if (li && this._fieberListeTop) li.scrollTop = this._fieberListeTop;
},
// Rang je Spieltag {rang: {id: [platz je md]}, maxMd, total} – total = Liga-Spieltage der ganzen Saison laut Spielplan
// (laufende Saison), sonst die gespielten. Eine Runde = n−1 Spieltage (ungerade Liga: n, ein Freilos je Spieltag).
_fieberRaenge: function(lid, teams, formSp, laufend) {
    const mdOf = (g, i) => (g.st != null ? g.st : g.md != null ? g.md : i + 1);
    let maxMd = 0;
    teams.forEach(t => (formSp[t.id] || []).forEach((g, i) => { if (mdOf(g, i) > maxMd) maxMd = mdOf(g, i); }));
    const rang = {};
    teams.forEach(t => { rang[t.id] = []; });
    for (let md = 1; md <= maxMd; md++) {
        const st = teams.map(t => {
            const s = { id: t.id, pts: 0, gf: 0, ga: 0 };
            (formSp[t.id] || []).forEach((g, i) => { if (mdOf(g, i) <= md) { s.gf += g.gf; s.ga += g.ga; s.pts += g.gf > g.ga ? 3 : g.gf === g.ga ? 1 : 0; } });
            return s;
        });
        st.sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf);
        st.forEach((s, i) => { rang[s.id][md - 1] = i + 1; });
    }
    let total = maxMd;
    if (laufend) Object.keys(Engine.schedule || {}).forEach(k => (Engine.schedule[k] || []).forEach(m => { if (m.lid === lid) total = Math.max(total, m.md || +k); }));
    return { rang, maxMd, total };
},
// SVG der Kurve. o = {lid, n, rang, maxMd, total, sel:[id], teams, kompakt}. kompakt (Steckbrief): passt in die
// Modalbreite, keine Namensschilder am Linienende. Rundengrenzen (Hin-/Rückrunde, in kleinen Ligen 3./4. Runde) als
// farbige senkrechte Linie mit Beschriftung oben; Zonenbänder in den Tabellenfarben.
_fieberSvg: function(o) {
    const { lid, n, rang, maxMd, total, sel, teams, kompakt } = o;
    // Desktop: o.breite = gemessene Breite des Inhalts – die Kurve füllt sie (Nutzer 02.12.2026: „bei Vollbild zuviel Platz
    // ungenutzt“); Spalte ab 16 px abwärts scrollt der Kasten, Zeilenhöhe wächst mäßig mit (15–22 px).
    const L = 26, R = kompakt ? 10 : 90, T = 26, B = 22;
    const spalte = kompakt ? Math.max(4, (400 - L - R) / Math.max(1, total - 1))
        : o.breite ? Math.max(16, Math.min(60, (o.breite - L - R) / Math.max(1, total - 1))) : Math.max(16, Math.min(34, 620 / total));
    const zeile = kompakt ? Math.max(6, Math.min(12, 230 / Math.max(1, n - 1))) : o.breite ? Math.max(15, Math.min(22, Math.round(spalte * 0.5))) : 15;
    const W = L + R + spalte * Math.max(1, total - 1), H = T + B + zeile * Math.max(1, n - 1);
    const x = md => L + spalte * (md - 1), y = p => T + zeile * (p - 1);
    const fs = kompakt ? 10 : 11;
    if (!this.zonesCache) this.zonesCache = Engine.calcZones();
    const z = this.zonesCache[lid] || {};
    let svg = '';
    const band = (von, bis, col) => { if (bis >= von) svg += `<rect x="${L - 6}" y="${y(von) - zeile / 2}" width="${W - L - R + 12}" height="${zeile * (bis - von + 1)}" fill="${col}" opacity="0.13"/>`; };
    const plan = this.viewHistoryOffset === null && Engine.saisonPlan ? Engine.saisonPlan() : null, lvl = (Engine.leagues[lid] || {}).level;
    if (plan) teams.forEach(t => { const nl = plan.ziel[t.id] ? Engine.leagues[plan.ziel[t.id]].level : 99;   // Saison gespielt: wer wirklich geht
        if (nl !== lvl) band(t.rank, t.rank, nl < lvl ? 'var(--c-fix-up)' : 'var(--c-fix-down)'); });
    else {
    band(1, z.fixUp || 0, 'var(--c-fix-up)');
    band((z.fixUp || 0) + 1, (z.fixUp || 0) + (z.varUp || 0), 'var(--c-var-up)');
    band(n - (z.fixDown || 0) - (z.varDown || 0) + 1, n - (z.fixDown || 0), 'var(--c-var-down)');
    band(n - (z.fixDown || 0) + 1, n, 'var(--c-fix-down)');
    }
    // Runden: n−1 Spieltage je Runde (ungerade n: n). Grenze zwischen dem letzten Spieltag der einen und dem ersten der nächsten.
    const jeRunde = n % 2 ? n : n - 1, runden = jeRunde > 0 ? Math.round(total / jeRunde) : 1;
    if (runden >= 2) {
        const NAME = ['Hinrunde', 'Rückrunde'], RCOL = ['var(--c-cl)', 'var(--c-el)', 'var(--c-ecl)', 'var(--c-var-down)'];
        for (let k = 0; k < runden; k++) {
            const von = k * jeRunde + 1, bis = Math.min(total, (k + 1) * jeRunde), col = RCOL[k % RCOL.length];
            const name = runden === 2 ? NAME[k] : `${k + 1}. Runde`;
            svg += `<rect x="${x(von) - spalte / 2}" y="${T - 20}" width="${spalte * (bis - von + 1)}" height="4" fill="${col}" opacity="0.8"/>`;
            svg += `<text x="${(x(von) + x(bis)) / 2}" y="${T - 9}" text-anchor="middle" font-size="${fs}" fill="${col}">${name}</text>`;
            if (k > 0) svg += `<line x1="${x(von) - spalte / 2}" x2="${x(von) - spalte / 2}" y1="${T - 20}" y2="${H - B + 6}" stroke="${col}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.8"/>`;
        }
    }
    const pStep = n > 30 ? 10 : 5;
    for (let p = 1; p <= n; p++) {
        svg += `<line x1="${L - 6}" x2="${W - R + 6}" y1="${y(p)}" y2="${y(p)}" stroke="var(--border)" stroke-width="${p === 1 || p % 5 === 0 ? 1 : 0.4}"/>`;
        if (p === 1 || p === n || p % pStep === 0) svg += `<text x="${L - 10}" y="${y(p) + 4}" text-anchor="end" font-size="${fs}" fill="var(--muted)">${p}</text>`;
    }
    const schritt = total * (kompakt ? 2 : 1) > 30 ? 5 : total * (kompakt ? 2 : 1) > 15 ? 2 : 1;
    for (let md = 1; md <= total; md++) if (md === 1 || md % schritt === 0 || md === total)
        svg += `<text x="${x(md)}" y="${H - 6}" text-anchor="middle" font-size="${fs}" fill="var(--muted)">${md}</text>`;
    const F = this._FIEBER_FARBEN;
    sel.forEach((id, k) => {
        const col = F[k % F.length], r = rang[id], t = teams.find(tt => tt.id === id);
        if (!r || !r.length) return;
        const kurz = String(this._teamShort(id, t.name)).replace(/&/g, '&amp;').replace(/</g, '&lt;');
        svg += `<polyline points="${r.map((p, i) => `${x(i + 1)},${y(p)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="${kompakt ? 2 : 2.5}" stroke-linejoin="round"/>`;
        r.forEach((p, i) => { svg += `<circle cx="${x(i + 1)}" cy="${y(p)}" r="${kompakt ? 2.2 : 3}" fill="${col}"><title>${kurz} · ${i + 1}. Spieltag: Platz ${p}</title></circle>`; });
        if (kompakt) return;
        const th = this._fieberWp(t), yy = y(r[maxMd - 1]);
        svg += `<g onclick="App.showSteckbrief('${id}')" style="cursor:pointer"><title>Steckbrief ${kurz}</title>`
            + (th ? `<image href="${th}" x="${x(maxMd) + 7}" y="${yy - 7}" width="14" height="14" preserveAspectRatio="xMidYMid meet"/>` : '')
            + `<text x="${x(maxMd) + (th ? 24 : 8)}" y="${yy + 4}" font-size="11" font-weight="bold" fill="${col}" text-decoration="underline">${kurz}</text></g>`;
    });
    return kompakt
        ? `<svg viewBox="0 0 ${W} ${H}" data-zeile="${zeile}" style="display:block;width:100%;height:auto;font-family:inherit">${svg}</svg>`
        : `<svg viewBox="0 0 ${W} ${H}" data-zeile="${zeile}" width="${W}" height="${H}" style="display:block;max-width:none;font-family:inherit">${svg}</svg>`;
},
// Handy: Vereinsliste füllt den Rest von #content (mindestens 146 px), damit bei eingeklappten Aktionen kein grauer
// Leerraum bleibt (Nutzer 02.12.2026). Gerufen nach dem Zeichnen, aus _saveBarToggle und beim Resize.
_fieberListeHoehe: function() {
    const li = document.getElementById('fieber-liste'), c = document.getElementById('content');
    if (!li || !c) return;
    // Liste ist das letzte Kind von #content: sie darf bis zum unteren Rand reichen (Innenabstand + eigener Rand abgezogen).
    // Liegt sie ohnehin unter dem sichtbaren Bereich (Wochenspielplan offen), bleibt es bei 146. Nicht über scrollHeight –
    // das ist nie kleiner als clientHeight und meldet deshalb nie Leerraum.
    const oben = li.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop;
    const unten = parseFloat(getComputedStyle(c).paddingBottom) || 0, rand = parseFloat(getComputedStyle(li).marginBottom) || 0;
    li.style.maxHeight = Math.max(146, Math.floor(c.clientHeight - oben - unten - rand - 2)) + 'px';
},
_fieberWp: function(t) { return t.thumb || (GAME_DATA.teams[t.id] || {}).thumb || ''; },
_renderFieberkurve: function(lid, teams, formSp) {
    const { rang, maxMd, total } = this._fieberRaenge(lid, teams, formSp, this.viewHistoryOffset === null);
    if (!maxMd) return `<div style="padding:20px;color:var(--muted)">Noch kein Spieltag gespielt.</div>`;
    const alle = (this._fieberSel = this._fieberSel || {});
    if (!alle[lid]) alle[lid] = teams.slice(0, 3).map(t => t.id);
    const sel = alle[lid].filter(id => rang[id]);
    const F = this._FIEBER_FARBEN;
    // Chip: Wappen = Steckbrief, Rest des Knopfs = Verein an/aus
    const chips = teams.map(t => {
        const k = sel.indexOf(t.id), col = k >= 0 ? F[k % F.length] : null, th = this._fieberWp(t);
        const kurz = this._teamShort(t.id, t.name);
        return `<button class="btn" onclick="App._fieberToggle('${lid}','${t.id}')" title="Kurve an/aus" style="padding:3px 9px;font-size:12px;margin:0 4px 4px 0;background:${col ? 'var(--panel-3)' : 'var(--panel-2)'};color:${col || 'var(--muted)'};border:1px solid ${col || 'var(--border)'};display:inline-flex;align-items:center;gap:4px;${col ? 'font-weight:bold;' : 'opacity:0.85;'}">${rang[t.id][maxMd - 1]}. ${th ? `<img src="${th}" width="16" height="16" title="Steckbrief" onclick="event.stopPropagation();App.showSteckbrief('${t.id}')" style="object-fit:contain;flex-shrink:0;cursor:pointer" loading="lazy">` : ''}${kurz}</button>`;
    }).join('');
    // Fassung (Handy/Desktop) und Breite entscheiden sich beim Zeichnen – bei Größenänderung neu zeichnen, sonst blies sich die
    // im kleinen Fenster gezeichnete Handy-Kurve (width:100 %) beim Zurückvergrößern samt Schrift auf (Nutzer 02.12.2026).
    const mobil = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(max-width:768px), (pointer:coarse)').matches;
    const cont = typeof document !== 'undefined' && document.getElementById('content');
    const breite = Math.max(300, ((cont && cont.clientWidth) || 900) - 16);   // 16 = Innenabstand des Kurvenkastens
    this._fieberLage = { lid, mobil, breite };
    if (!this._fieberResizeBound && typeof window !== 'undefined') {
        this._fieberResizeBound = true;
        window.addEventListener('resize', () => {
            clearTimeout(this._fieberResizeT);
            this._fieberResizeT = setTimeout(() => {
                const l = this._fieberLage, c = document.getElementById('content');
                if (!l || !document.getElementById('fieber-kurve') || this.activeLeague !== l.lid || !c) return;
                const m = window.matchMedia('(max-width:768px), (pointer:coarse)').matches;
                if (m !== l.mobil || (!m && Math.abs(Math.max(300, c.clientWidth - 16) - l.breite) > 30)) { this._captureScroll(); this.loadLeague(l.lid); }
                else if (m) this._fieberListeHoehe();
            }, 150);
        });
    }
    // Handy: Kurve zuerst und in Bildschirmbreite (kompakt), darunter die Vereine zweispaltig mit Ellipsis in einem
    // eigenen Scrollkasten (etwa vier Zeilen sichtbar). Scrollstand des Kastens überlebt das Neuzeichnen (_fieberToggle).
    if (mobil) {
        const knoepfe = teams.map(t => {
            const k = sel.indexOf(t.id), col = k >= 0 ? F[k % F.length] : null, th = this._fieberWp(t);
            return `<button class="btn" onclick="App._fieberToggle('${lid}','${t.id}')" style="display:flex;align-items:center;gap:4px;min-width:0;margin:0;padding:5px 6px;font-size:12px;text-align:left;background:${col ? 'var(--panel-3)' : 'var(--panel-2)'};color:${col || 'var(--muted)'};border:1px solid ${col || 'var(--border)'};${col ? 'font-weight:bold;' : ''}"><span style="flex-shrink:0">${rang[t.id][maxMd - 1]}.</span>${th ? `<img src="${th}" width="16" height="16" onclick="event.stopPropagation();App.showSteckbrief('${t.id}')" style="object-fit:contain;flex-shrink:0" loading="lazy">` : ''}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${this._teamShort(t.id, t.name)}</span></button>`;
        }).join('');
        return `<div style="padding:8px 12px 2px;font-size:12px;color:var(--muted)">Platz je Spieltag</div>
            <div id="fieber-kurve" style="padding:0 6px">${this._fieberSvg({ lid, n: teams.length, rang, maxMd, total, sel, teams, kompakt: true })}</div>
            <div style="padding:6px 12px 2px;font-size:11px;color:var(--muted)">Verein antippen = Kurve an/aus (bis ${F.length}) · Wappen = Steckbrief</div>
            <div id="fieber-liste" onscroll="App._fieberListeTop=this.scrollTop" style="display:grid;grid-template-columns:1fr 1fr;gap:4px;max-height:146px;overflow-y:auto;margin:0 12px 12px;padding:2px 0;border-top:1px solid var(--border);border-bottom:1px solid var(--border)">${knoepfe}</div>`;
    }
    return `<div style="padding:10px 15px 4px;font-size:12px;color:var(--muted)">Tabellenplatz je Spieltag · Verein antippen = Kurve an/aus (bis ${F.length}) · Wappen = Steckbrief</div>
        <div style="padding:0 15px 6px;">${chips}</div>
        <div id="fieber-kurve" style="overflow-x:auto;padding:0 8px 12px;">${this._fieberSvg({ lid, n: teams.length, rang, maxMd, total, sel, teams, kompakt: false, breite })}</div>`;
},
// Steckbrief: Fieberkurve NUR dieses Vereins, hinter dem Knopf „📉 Saisonverlauf“ (<details>, zu), in der laufenden Saison (unabhängig von der Ligaansicht: Archiv/Blättern
// dort ändern sie nicht). Leer, wenn er noch kein Ligaspiel hat oder ligalos ist.
_sbFieberHtml: function(teamId, lid) {
    if (!lid || typeof Engine === 'undefined' || !Engine.leagues || !Engine.leagues[lid]) return '';
    const teams = Object.values(Engine.teams).filter(t => t.leagueId === lid).sort((a, b) => (a.rank || 99) - (b.rank || 99));
    const formSp = this._formSpiele(lid, teams, null, Infinity, true);
    if (!formSp || !(formSp[teamId] || []).length) return '';
    const { rang, maxMd, total } = this._fieberRaenge(lid, teams, formSp, true);
    // eingeklappt (Nutzer 29.11.2026: offen zu omnipräsent) – Knopf im Stil der Steckbrief-Chips
    return `<details class="sb-fieber" style="margin-top:6px"><summary style="display:inline-block;cursor:pointer;font-size:11px;padding:3px 10px;border-radius:11px;border:1px solid var(--border);background:var(--chip-bg);color:var(--text);list-style:none">📉 Saisonverlauf ${Engine.currentSeason || ''}</summary>`
        + `<div style="margin-top:4px">${this._fieberSvg({ lid, n: teams.length, rang, maxMd, total, sel: [teamId], teams, kompakt: true })}</div></details>`;
},

// Ein Klick weiter. Gespeichert wird erst NACH dem Neuzeichnen (Tempo Stufe 1, Nutzer 28.10.2026): die Engine-Saves
// während des Klicks sammelt Engine._saveAufschub, danach EIN Save über Engine.saveNachBild – und erst dann die
// Auto-Save-Kopie, die den frischen Stand braucht.
nextStep: function() {
    Engine._saveAufschub = true; Engine._saveOffen = false;
    try { this._nextStepKern(); }
    finally {
        Engine._saveAufschub = false;
        if (Engine._saveOffen) Engine.saveNachBild(() => this.triggerAutoSave());
    }
},
_nextStepKern: function() {
    this.matchdayViewIdx = null;
    this.zonesCache = null;
    this.tsView = null;
    this._captureScroll(); // Scroll-Position erhalten → Änderung erscheint an Ort und Stelle, kein Sprung
    // Live-Konferenz: Ränge VOR dem Klick merken → bewegte Teams danach kurz hervorheben (einmalig konsumiert)
    this._rankBefore = {}; Object.values(Engine.teams).forEach(t => { this._rankBefore[t.id] = t.rank; });
    // Pokal-Ansicht muss via showPokal aktualisiert werden (loadLeague rendert '__pokal__' nicht)
    const refresh = () => { this.activeLeague === '__pokal__' ? this.showPokal() : this.loadLeague(this.activeLeague); };
    // Welche Ergebnisse sind durch DIESEN Klick neu? → sie blitzen kurz auf
    const flashStep = res => {
        this._flashResults = new Set();
        if (res && res.day && res.day.ko && this._koGespielt) this._koGespielt(res.day);
        if (res && res.phase === 'HZ') (Array.isArray(Engine.actionLive) ? Engine.actionLive : []).forEach(r => this._flashResults.add(r.home + '|' + r.away));
        else if (res && res.day && res.day.results) res.day.results.forEach(r => this._flashResults.add(r.home + '|' + r.away));
    };
    // Laufenden Action-Spieltag IMMER in Action-Schritten zu Ende spielen → Scope-Änderungen greifen erst
    // am nächsten Spieltag (sauber, kein Doppel-Spieltag wenn man mittendrin den Modus umstellt).
    // depth 4: Konferenz-Tag → Echtzeit-Konferenz öffnen statt Sofort-Reveal (commit am Ende der Konferenz)
    const confDay = () => { const d = Engine.actionState && Engine.actionState.days[Engine.actionState.cursor]; return (d && d.conf && !d.played) ? d : null; };
    if (Engine.actionState) {
        const d = confDay(); if (d) { this.startConference(d); return; }
        flashStep(Engine.playActionStep());
        this._reportShowAll = !Engine.actionState; // Spieltag fertig → alle Schlagzeilen
        refresh(); this.updateStatus();
        return;
    }
    // Neuer Spieltag: Action-Modus (ein Klick = ein Tag) oder normal (ganzer Spieltag)
    if (this.actionActive()) {
        if (!Engine.startActionMatchday(this.actionCfg)) { alert("Saisonende erreicht."); return; }
        const d = confDay(); if (d) { this.startConference(d); return; }
        flashStep(Engine.playActionStep());
        this._reportShowAll = !Engine.actionState; // Spieltag fertig → alle Schlagzeilen
        refresh(); this.updateStatus();
        return;
    }
    if(Engine.playNextMatchday()) {
        this._flashResults = new Set((Engine.matchdayResults || []).map(r => r.home + '|' + r.away));
        this._reportShowAll = false; // Sofort-Sim (kein Live-Action) → nur Spiel des Tages
        refresh(); this.updateStatus();
    }
    else { alert("Saisonende erreicht."); }
},

// Noch nicht gespielte Spiele einer Liga (max. ein Spieltag): im Action-Spieltag die offenen Partien
// (cursor.. + rest), sonst der komplette kommende Spieltag. Nur laufende Live-Ansicht.
// Platz jedes Vereins VOR dem letzten Spieltag der Liga → {teamId: Platz} oder null (noch kein Spieltag gespielt).
// Letzter Spieltag = die jüngsten Ergebnisse der Liga in Engine.seasonResults (vollständig auch im Schnellmodus, anders als
// matchdayHistory), rückwärts gesammelt, bis ein Verein doppelt käme – jeder spielt höchstens einmal je Spieltag. Diese
// Ergebnisse werden aus der Tabelle herausgerechnet; Gleichstand (Pkt, Diff, Tore) = gleicher Platz wie in der Tabelle.
_platzVorher: function(lid, teams) {
    const R = Engine.seasonResults || [], letzte = [], gesehen = new Set();
    // Mit Spielausfällen zählt der letzte Termin der Liga (Spieltag oder Nachholspiele): nur seine Paarungen herausrechnen
    let nur = null;
    if (Engine._kalAktiv() && Engine.kalender.ausfall) {
        const letztes = R.slice().reverse().find(r => r.lid === lid);
        for (let t = Engine.currentMatchday; letztes && t > 0 && !nur; t--) {
            const p = new Set((Engine.schedule[t] || []).filter(m => m.lid === lid).map(m => m.hId + '|' + m.aId));
            if (p.has(letztes.hId + '|' + letztes.aId)) nur = p;
        }
    }
    for (let i = R.length - 1; i >= 0; i--) {
        const r = R[i];
        if (r.lid !== lid) continue;
        if (gesehen.has(r.hId) || gesehen.has(r.aId) || (nur && !nur.has(r.hId + '|' + r.aId))) break;
        gesehen.add(r.hId); gesehen.add(r.aId); letzte.push(r);
    }
    if (!letzte.length) return null;
    const vor = {};
    teams.forEach(t => { const s = t.stats || {}; vor[t.id] = { p: s.p || 0, pts: s.pts || 0, gf: s.gf || 0, ga: s.ga || 0 }; });
    letzte.forEach(r => {
        const h = vor[r.hId], a = vor[r.aId];
        if (!h || !a) return;
        h.p--; a.p--; h.gf -= r.s1; h.ga -= r.s2; a.gf -= r.s2; a.ga -= r.s1;
        if (r.s1 > r.s2) h.pts -= 3; else if (r.s1 < r.s2) a.pts -= 3; else { h.pts--; a.pts--; }
    });
    if (Object.values(vor).every(v => v.p <= 0)) return null;   // vor Spieltag 1 stand jeder auf Platz 1
    const gleich = (x, y) => x.pts === y.pts && x.gf - x.ga === y.gf - y.ga && x.gf === y.gf;
    const reihe = teams.slice().sort((a, b) => { const x = vor[a.id], y = vor[b.id];
        return y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf || teams.indexOf(a) - teams.indexOf(b); });
    const platz = {};
    let p = 1;
    reihe.forEach((t, i) => { if (i && !gleich(vor[reihe[i - 1].id], vor[t.id])) p = i + 1; platz[t.id] = p; });
    return platz;
},
// „▲2 (5)“ grün / „▼1 (3)“ rot hinter dem Platz; nichts bei gleichem Platz
_platzDelta: function(alt, neu) {
    if (alt == null || alt === neu) return '';
    const d = alt - neu;
    return `<span class="pl-delta ${d > 0 ? 'lvt-up' : 'lvt-dn'}" title="vor dem letzten Spieltag: ${alt}.">${d > 0 ? '▲' : '▼'}${Math.abs(d)}<span class="pl-alt">(${alt})</span></span>`;
},

// Liga-Spiele in Blöcken je Tag (mit Datum) und Anstoß, chronologisch – Markup .pm-tag/.pm-zeit vom Pokal.
// eintraege: [{zt: {d, t, datum}, html}] → HTML
_ligaZeitBloecke: function(eintraege) {
    const sortiert = eintraege.map((e, i) => [e, i]).sort((a, b) => Engine._slotSort(a[0].zt.d, a[0].zt.t) - Engine._slotSort(b[0].zt.d, b[0].zt.t) || a[1] - b[1]);
    let out = '', bt = '', bz = '';
    sortiert.forEach(([e]) => {
        const tag = (Engine._DAY_LABEL[e.zt.d] || e.zt.d) + (e.zt.datum ? ', ' + this._pokalTerminText(e.zt, true).slice(3) : '');
        if (tag !== bt) { out += `<div class="pm-tag">${tag}</div>`; bt = tag; bz = ''; }
        if (e.zt.t !== bz) { out += `<div class="pm-zeit">${e.zt.t} Uhr</div>`; bz = e.zt.t; }
        out += e.html;
    });
    return out;
},

// Abgesagte/verlegte Partien einer Liga an Termin t als Ergebniszeilen („abges.“/„verl.“ statt Ergebnis, darunter Grund und neuer Termin;
// Nutzer 28.12.2026: in die Liste integriert) → [{zt, md, html}] für _ligaZeitBloecke; Partien zurückgezogener Vereine entfallen
_ausfallZeilen: function(lid, t) {
    const v = id => Engine.teams[id] || GAME_DATA.teams[id] || {}, zeit = Engine.ligaAnstoss(t, lid) || {};
    const nm = id => `<span onclick="event.stopPropagation();App.showSteckbrief('${id}')" style="cursor:pointer">${v(id).name || id}</span>`;
    const wp = id => { const th = v(id).thumb || (GAME_DATA.teams[id] || {}).thumb; return th ? `<img src="${th}" class="res-wp" loading="lazy">` : '<span class="res-wp"></span>'; };
    return Engine.ligaAusfaelle(lid, t).filter(x => !v(x.hId).zg && !v(x.aId).zg).map(x => {
        const wetter = x.g === 'wetter', z = zeit[x.hId];
        return { md: x.md, zt: z && z.aId === x.aId ? z : null, html: `<div class="res-item res-ausfall">
            <div class="res-row"><span class="res-h">${nm(x.hId)}${wp(x.hId)}</span><b class="res-sc">${wetter ? 'abges.' : 'verl.'}</b><span class="res-a">${wp(x.aId)}${nm(x.aId)}</span></div>
            <div class="res-nh">${wetter ? '☔ Platz unbespielbar' : '🗓 Spiel verlegt'} · neu: ${this._terminText(Engine.terminDatum(x.n))}</div>
        </div>` };
    });
},

_upcomingFixtures: function(lid) {
    if (this.viewHistoryOffset !== null || this.matchdayViewIdx !== null || this.tsView) return null;
    const st = Engine.actionState;
    if (st && st.md != null) {
        // laufender Spieltag: offene Partien dieser Liga, nach Action-Tag gruppiert (Wochentag).
        // Laufende Halbzeit (phase 'HZ') NICHT als Vorschau – steht schon im Live-Block.
        const groups = [];
        for (let i = st.cursor; i < st.days.length; i++) {
            if (st.days[i].phase === 'HZ') continue;
            const dm = (st.days[i].matches || []).filter(m => m.lid === lid);
            if (dm.length) groups.push({ day: st.days[i].label, matches: dm });
        }
        const restM = (st.rest || []).filter(m => m.lid === lid);
        if (restM.length) groups.push({ day: null, matches: restM });
        const reg = [].concat(...groups.map(g => g.matches)).find(m => !m.nh);
        return groups.length ? { md: (reg || groups[0].matches[0]).md || st.md, nurNach: !reg, groups } : null;
    }
    // Kalender: nächster Termin DIESER Liga (sie pausiert evtl. am nächsten Termin), Liga-Spieltag aus m.md
    const kal = Engine._kalAktiv();
    const next = kal ? Engine.ligaNaechsterTermin(lid) : Engine.currentMatchday + 1;
    if (!next || next > Engine.totalMatchdays) return null;
    if (!Engine.schedule[next]) Engine.generateSchedule();
    // Partien, die an diesem Termin ausfallen werden, stehen noch normal in der Vorschau – abgesagt wird erst am Spieltag
    const ms = (Engine.schedule[next] || []).filter(m => m.lid === lid).concat(Engine.ligaAusfaelle(lid, next)), reg = ms.find(m => !m.nh);
    // zeiten: Anstoß je Heimverein (Engine.ligaAnstoss) → Blöcke je Tag und Uhrzeit wie beim Pokal
    return ms.length ? { md: (reg || ms[0]).md || next, nurNach: !reg, datum: kal ? Engine.terminDatum(next) : null, zeiten: Engine.ligaAnstoss(next, lid), groups: [{ day: null, matches: ms }] } : null;
},

// Spiel-Feed (#md-feed) höhenverstellbar: Mittelding zwischen eingeklappt und alles sichtbar.
// Drag-Griff (Maus+Touch), max-height + internes Scrollen, persistiert in ba_mdfeed_h (0 = unbegrenzt).
_initMdFeedResize: function() {
    const feed = document.getElementById('md-feed');
    const rez = document.getElementById('md-feed-resizer');
    if (!feed || !rez || rez.dataset.bound) return;
    rez.dataset.bound = '1';
    const clamp = h => Math.max(60, Math.min(Math.round(window.innerHeight * 0.7), h));
    let startY = 0, startH = 0, active = false;
    const onMove = e => { if (!active) return; feed.style.maxHeight = clamp(startH + (e.clientY - startY)) + 'px'; e.preventDefault(); };
    const onUp = () => {
        if (!active) return;
        active = false; document.body.style.userSelect = '';
        localStorage.setItem('ba_mdfeed_h', parseInt(feed.style.maxHeight, 10) || 0);
        window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp);
    };
    rez.addEventListener('pointerdown', e => {
        active = true; startY = e.clientY; startH = feed.getBoundingClientRect().height;
        document.body.style.userSelect = 'none';
        window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
        e.preventDefault();
    });
    // Doppelklick auf den Griff → zurück auf "alles sichtbar"
    rez.addEventListener('dblclick', () => { feed.style.maxHeight = 'none'; localStorage.setItem('ba_mdfeed_h', 0); });
},

// ── Tabellen-Spaltenbreiten (global, ziehbar) ────────────────────────────
// Mobil-Layout? Dieselbe Bedingung wie die CSS-Media-Query (Touch-Geräte immer mobil).
_isMobileLayout: function() {
    return typeof window !== 'undefined' && !!window.matchMedia
        && window.matchMedia('(max-width:768px), (pointer:coarse)').matches;
},
// Gezogene Breiten sind INLINE-Styles und schlagen damit jede Media-Query. Eine am Desktop (oder
// per Fehlgriff auf dem Handy) gezogene Spalte machte die Tabelle mobil breiter als den Bildschirm –
// Pkt/Form fielen rechts raus. Mobil deshalb gar nicht erst anwenden: der gespeicherte Wert bleibt
// für den Desktop erhalten, das Handy rendert wieder nach den Mobil-Regeln.
_colWidths: function() {
    if (this._isMobileLayout()) return {};
    try { return JSON.parse(localStorage.getItem('ba_coltab_w') || '{}') || {}; } catch (e) { return {}; }
},
_setColWidth: function(col, w, persist) {
    w = Math.round(Math.max(20, w));
    document.querySelectorAll(`.ltab th[data-col="${col}"]`).forEach(th => { th.style.width = th.style.minWidth = th.style.maxWidth = w + 'px'; });
    if (col === 'team') document.querySelectorAll('.ltab td.tm').forEach(td => { td.style.maxWidth = w + 'px'; });
    this._fitTeamNames();   // Live beim Ziehen: Namensspalte sofort voll↔Kurzname umschalten
    if (persist) { const cw = this._colWidths(); cw[col] = w; localStorage.setItem('ba_coltab_w', JSON.stringify(cw)); }
},
_resetColWidth: function(col) { const cw = this._colWidths(); delete cw[col]; localStorage.setItem('ba_coltab_w', JSON.stringify(cw)); this.loadLeague(this.activeLeague); },

// Spaltengriffe (.colrz): Drag = Breite (Maus+Touch), Doppeltipp = Standard. Einmalige Delegation am document.
// (preventDefault auf pointerdown unterdrückt natives dblclick → Doppeltipp selbst erkennen.)
_initColResize: function() {
    if (this._colResizeBound) return;
    this._colResizeBound = true;
    let th = null, startX = 0, startW = 0, col = null, moved = false;
    const onMove = e => { if (!th) return; if (Math.abs(e.clientX - startX) > 2) moved = true; this._setColWidth(col, startW + (e.clientX - startX), false); e.preventDefault(); };
    const onUp = e => {
        if (!th) return;
        const c = col;
        window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp);
        th = null; document.body.style.userSelect = '';
        if (moved) { this._setColWidth(c, startW + (e.clientX - startX), true); return; }
        // kein Drag → Doppeltipp-Erkennung für Reset
        const now = Date.now(), last = this._colTap;
        if (last && last.col === c && now - last.t < 350) { this._colTap = null; this._resetColWidth(c); }
        else this._colTap = { col: c, t: now };
    };
    document.addEventListener('pointerdown', e => {
        if (this._isMobileLayout()) return;   // mobil kein Ziehen: der Griff fräße sonst die Wischgeste
        const h = e.target.closest && e.target.closest('.ltab .colrz'); if (!h) return;
        th = h.closest('th'); col = th.dataset.col; startX = e.clientX; startW = th.getBoundingClientRect().width; moved = false;
        document.body.style.userSelect = 'none';
        window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
        e.preventDefault(); e.stopPropagation();
    });
},

// Liga-Ansicht der Testspiele: jeder Verein der Liga mit seinen Spielen des Fensters (Heim+Auswärts)
_renderLeagueFriendlies: function(lid, window) {
    const off = this.viewHistoryOffset;
    const season = off !== null ? (Engine.history[off]?.year) : Engine.getFormattedSeason();
    const teamData = off !== null ? (Engine.history[off]?.teams || {}) : Engine.teams;
    const fs = (Engine.friendlies || []).filter(f => f.season === season && f.window === window);
    const label = window === 'pre' ? 'Sommer-Vorbereitung (vor dem 1. Spieltag)' : 'Winterpause (nach Spieltag 17)';
    let html = `<div style="padding:6px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;"><b>⚽ Testspiele</b> – ${label} · ${season}</div>`;
    const teams = Object.entries(teamData).map(([id, t]) => (t.id ? t : { ...t, id })).filter(t => t.leagueId === lid && !t.isReserve).sort((a, b) => (b.strength || 0) - (a.strength || 0));
    const rows = teams.map(t => {
        const games = fs.filter(f => f.hId === t.id || f.aId === t.id);
        if (!games.length) return '';
        const thumb = t.thumb || GAME_DATA.teams[t.id]?.thumb;
        let g = `<div style="margin-bottom:10px"><div style="font-weight:bold;font-size:13px;margin-bottom:3px;display:flex;align-items:center;gap:6px">${thumb ? `<img src="${thumb}" width="18" height="18" style="object-fit:contain;flex-shrink:0">` : ''}<span onclick="App.showSteckbrief('${t.id}')" style="cursor:pointer">${t.name}</span></div>`;
        games.forEach(f => {
            const home = f.hId === t.id, oppId = home ? f.aId : f.hId;
            const opp = Engine.teams[oppId] || GAME_DATA.teams[oppId];
            const gf = home ? f.s1 : f.s2, ga = home ? f.s2 : f.s1;
            const col = gf > ga ? 'var(--c-win)' : gf < ga ? 'var(--c-fix-down)' : 'var(--muted)';
            g += `<div style="display:flex;align-items:center;gap:8px;font-size:12px;padding:2px 0 2px 24px;color:var(--muted)"><span style="width:14px;opacity:0.5">${home ? 'H' : 'A'}</span><span style="color:${col};font-weight:bold;width:34px">${gf}:${ga}</span><span onclick="App.showSteckbrief('${oppId}')" style="cursor:pointer;color:var(--text)">${opp?.name || oppId}</span><span style="opacity:0.4;font-size:10px">${Engine.leagues[opp?.leagueId]?.name || 'ligalos'}</span></div>`;
        });
        return g + '</div>';
    }).filter(Boolean).join('');
    return html + (rows ? `<div style="padding:8px 15px">${rows}</div>` : '<div style="padding:20px;opacity:0.5">Keine Testspiele in diesem Fenster.</div>');
},

simRest: function() {
    const btn = document.getElementById('btn-saison');
    if (btn) { btn.disabled = true; btn.textContent = '⏳'; }
    this.matchdayViewIdx = null;
    this.zonesCache = null;
    const self = this;
    setTimeout(() => {
        Engine.fastMode = true;
        Engine.simulateFullSeason();
        Engine.fastMode = false;
        self.loadLeague(self.activeLeague);
        self.updateStatus();
        Engine.saveNachBild();   // erst das Bild, dann speichern (Tempo Stufe 1)
    }, 0);
},

_toggleResults: function() {
    this.resultsCollapsed = !this.resultsCollapsed;
    this.loadLeague(this.activeLeague);
},

toggleNavCollapsed: function() {
    this.navCollapsed = !this.navCollapsed;
    this.loadLeague(this.activeLeague);
},

// Welche Ligen stehen in der Live-Navigation in welcher Reihe? Reine Berechnung (IDs) – der Kürzel-Editor
// Reine Berechnung (IDs); der Stil-Modus (app/stil_modus.js) zeigt das echte Spiel und braucht keine eigene Kopie.
_liveNavTeile: function(lid) {
    const l = Engine.leagues[lid];
    if (!l) return { parentId: null, siblings: [], children: [] };
    let parentId = Engine.UP_MAP[lid];
    if (!parentId && l.level > 1) {
        const up = Object.values(Engine.leagues).filter(lg => lg.level === l.level - 1);
        if (up.length === 1) parentId = up[0].id;
    }
    const siblings = parentId && Engine.DOWN_MAP[parentId] ? Engine.DOWN_MAP[parentId].filter(id => Engine.leagues[id])
        : Object.values(Engine.leagues).filter(lg => lg.level === l.level).map(lg => lg.id);
    let children = (Engine.DOWN_MAP[lid] || []).filter(id => Engine.leagues[id]);
    if (!children.length) {
        const dn = Object.values(Engine.leagues).filter(lg => lg.level === l.level + 1);
        if (dn.length === 1) children = [dn[0].id];
    }
    return { parentId: parentId || null, siblings, children };
},

_renderLeaguePyramidNav: function(lid) {
    const l = Engine.leagues[lid];
    if (!l) return '';

    const T = this._liveNavTeile(lid);
    const parentId = T.parentId, parentLeague = parentId ? Engine.leagues[parentId] : null;
    const siblings = T.siblings.map(id => Engine.leagues[id]).filter(Boolean);
    const children = T.children.map(id => Engine.leagues[id]).filter(Boolean);

    const escA = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
    const sym = type => type==='up' ? '↑ ' : type==='down' ? '↓ ' : '';
    const mkBtn = (league, type, g) => {
        const active = league.id === lid;
        const bg = type==='up' ? '#1b5e20' : type==='down' ? '#b71c1c' : active ? '#546e7a' : '#2d3e46';
        const bord = (type==='curr' && active) ? 'border:2px solid #90caf9;font-weight:bold;' : 'border:2px solid transparent;';
        const full  = Engine.leagues[league.id]?.name || league.id;
        const base = `onclick="App.loadLeague('${league.id}')" class="btn ligaNavBtn" style="flex:1;min-width:0;background:${bg};color:#fff;padding:4px ${g ? '4px' : '6px'};font-size:10px;border-radius:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${bord}"`;
        if (g) {
            // Gruppen-Modus: Tag (z.B. "RL") trägt Pfeil+Prefix, Button zeigt nur die Region.
            // LEAGUE_SHORT[id] darf das Region-Label überschreiben (z.B. lange Namen kürzen).
            const region = full.startsWith(g.prefix) ? full.slice(g.prefix.length) : full;
            const short = this._kurzMap()[league.id] || region;
            return `<button ${base} data-lid="${league.id}" data-grouped="1" data-full="${escA(full)}" data-short="${escA(short)}">${short}</button>`;
        }
        // Drei Namen: _navNamenWaehlen nimmt voll, sonst mittel, sonst kurz – je nachdem, was passt
        const short = this._nameKurz(league.id);
        return `<button ${base} data-lid="${league.id}" data-sym="${escA(sym(type))}" data-full="${escA(full)}" data-mid="${escA(this._nameMittel(league.id))}" data-short="${escA(short)}">${sym(type)}${short}</button>`;
    };

    // Gemeinsames Tag für Blöcke mit gleichem Prefix (spart pro Button die Wortwiederholung) – nur ab 4 Ligen sinnvoll
    const groupTagFor = lgs => {
        if (lgs.length < 4) return null;
        const first = (Engine.leagues[lgs[0].id]?.name || '').split(' ')[0];
        if (!this.NAV_GROUP_TAGS[first]) return null;
        if (!lgs.every(l => (Engine.leagues[l.id]?.name || '').startsWith(first + ' '))) return null;
        return { prefix: first + ' ', tag: this.NAV_GROUP_TAGS[first] };
    };
    const renderRow = (lgs, type, mb, block) => {
        const g = groupTagFor(lgs);
        const btns = lgs.map(l => mkBtn(l, type, g)).join('');
        // Gruppen-Zeilen dürfen die Außengrenzen leicht ins Nav-Padding ausdehnen (mehr px pro Button, kein Überlauf), Abstand minimal enger
        const wrap = inner => `<div class="navrow" data-block="${escA(block)}"${g ? ` data-tag="${escA(g.tag)}" data-tagarrow="${escA(sym(type))}"` : ''} style="display:flex;gap:${g ? '3px;margin-left:-7px;margin-right:-7px;' : '4px;'}${mb ? 'margin-bottom:3px;' : ''}">${inner}</div>`;
        if (!g) return wrap(btns);
        const tag = `<span class="navGroupTag" style="display:none;flex:0 0 auto;align-items:center;justify-content:center;background:#37474f;color:#cfd8dc;font-size:10px;font-weight:bold;padding:4px 7px;border-radius:4px;border:2px solid transparent;white-space:nowrap;">${sym(type)}${g.tag}</span>`;
        return wrap(tag + btns);
    };

    const col = this.navCollapsed;
    const togBtn = `<button onclick="App.toggleNavCollapsed()" class="btn" style="background:none;border:1px solid var(--border);color:var(--muted);font-size:10px;padding:1px 6px;border-radius:3px;">${col ? '▾ Liga' : '▴'}</button>`;
    const pyrBtn = this._swNavBtn(this._viewedSeason()) + this._pyrNavBtn(this._viewedSeason());

    let h = `<div class="navleiste" style="background:var(--panel-3);border-bottom:1px solid var(--border);padding:3px 8px 4px;">`;
    if (col) {
        h += `<div style="display:flex;justify-content:flex-end;gap:4px;">${pyrBtn}${togBtn}</div>`;
    } else {
        h += `<div style="display:flex;justify-content:flex-end;gap:4px;padding-bottom:3px;">${pyrBtn}${togBtn}</div>`;
        // Block = Geschwister mit derselben Liga darüber (Schrift, „…“, Pfeile je Block – app/nav_stil.js)
        if (parentLeague) h += renderRow([parentLeague], 'up', true, 'p:' + (this._liveNavTeile(parentId).parentId || '-'));
        h += renderRow(siblings, 'curr', children.length > 0, 'p:' + (parentId || '-'));
        if (children.length) h += renderRow(children, 'down', false, 'p:' + lid);
    }
    return h + '</div>';
},

// Prefix → Tag für gemeinsame Block-Labels im Liga-Baum (siehe renderRow/groupTagFor).
// Greift nur, wenn ALLE Ligen eines Blocks (≥4) denselben Prefix haben.
NAV_GROUP_TAGS: { "Regionalliga": "RL", "Landesliga": "LL", "Oberliga": "OL", "Verbandsliga": "VL", "Bezirksliga": "BzL" },

// Liga-Kürzel (id → kurzer Name) stehen seit dem Stil-Modus in app/nav_stil.js (NAV_STIL.kurz). Diese Eigenschaft bleibt
// als Kompatibilität für headless-Werkzeuge – das Spiel liest über _kurzMap(), damit der Entwurf im Stil-Modus wirkt.
LEAGUE_SHORT: (typeof NAV_STIL !== 'undefined' && NAV_STIL.kurz) || {},

// ---------- Drei Namen je Liga + Stil je Geschwisterblock (app/nav_stil.js, Stil-Modus) ----------
// Wirksamer Stil: im Spiel NAV_STIL; in Stil-Editor und -Vorschau zusätzlich der ungespeicherte Entwurf.
_navStil: function() {
    const basis = (typeof NAV_STIL !== 'undefined' && NAV_STIL) || {};
    const e = (typeof window !== 'undefined' && (window.STIL_VORSCHAU || window.STIL_EDITOR)) ? this._stilEntwurf : null;
    if (!e) return basis;
    if (this._navStilCache && this._navStilCache.e === e) return this._navStilCache.s;
    const zwei = (a, b) => Object.assign({}, a || {}, b || {});
    const bl = zwei(basis.bloecke);
    Object.keys(e.bloecke || {}).forEach(k => { const a = bl[k] || {}, b = e.bloecke[k];
        bl[k] = { handy: zwei(a.handy, b.handy), desktop: zwei(a.desktop, b.desktop) }; });
    const s = { version: basis.version || 1, mittel: zwei(basis.mittel, e.mittel), kurz: zwei(basis.kurz, e.kurz), bloecke: bl,
        seitenleiste: zwei(basis.seitenleiste, e.seitenleiste) };
    this._navStilCache = { e, s };
    return s;
},
_kurzMap: function() { return this._navStil().kurz || {}; },
// Handy = dieselbe Grenze wie die Mobil-Media-Query in template.html
_navGeraet: function() { return (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 768px), (pointer: coarse)').matches) ? 'handy' : 'desktop'; },
// Mittelstufe: eigener Eintrag, sonst automatisch (Ligatyp + Region, wie die Seitenleiste bisher)
_nameMittel: function(lid) {
    const m = this._navStil().mittel || {}; return m[lid] || this._nameMittelAuto(lid);
},
_nameMittelAuto: function(lid) {
    const h = this._histLeague(lid);
    // Ligatyp vorn weg, auch zweiteilig ("2. Amateurliga Nordbaden" -> "AL2 Nordbaden", sonst "AL2 Amateurliga Nordbaden")
    if (h) { const rest = h.name.replace(/^(?:2\. )?\S+ /, ''); return h.kurz && rest && rest !== h.name ? h.kurz + ' ' + rest : h.name; }
    const l = (typeof Engine !== 'undefined' && Engine.leagues && Engine.leagues[lid]) || GAME_DATA.leagues[lid];
    if (!l || ['1', '2', '3'].includes(lid)) return l ? l.name : lid;
    return this._sidebarMid ? this._sidebarMid(l) : l.name;
},
// Kurzform: eigenes Kürzel, sonst automatisch (1./2. BL, Typ + gekürzte Region)
_nameKurz: function(lid) {
    const k = this._kurzMap(); return k[lid] || this._nameKurzAuto(lid);
},
_nameKurzAuto: function(lid) {
    const h = this._histLeague(lid);
    if (h) return this._nameMittelAuto(lid);
    if (['1', '2', '3'].includes(lid)) return { '1': '1. BL', '2': '2. BL', '3': '3. L' }[lid];
    const l = (typeof Engine !== 'undefined' && Engine.leagues && Engine.leagues[lid]) || GAME_DATA.leagues[lid];
    return l && this._sidebarShort ? this._sidebarShort(l) : lid;
},

// Responsive Beschriftung: zeigt vollen Liga-Namen, wenn er in den Button passt – sonst das Kürzel.
// Läuft nach jedem Nav-Render (DOM muss stehen) + bei Viewport-Resize.
// Zu viele Ligen in einer Reihe (Nutzerwunsch 26.09.2026, besonders mobil): ab NAV_MIN_ZAHL Ligen UND wenn ein Knopf
// schmaler als NAV_MIN_KNOPF wäre, wird die Reihe auf zwei Zeilen halbiert (erste Zeile die größere Hälfte). Nur „wenn es
// wirklich zu viele sind“ – praktisch die DDR-Bezirksligen und die Unterligen der alten 2. Bundesliga; 4–6 Ligen bleiben
// einzeilig („sonst wäre es übertrieben“). Dass es dieselbe Ebene ist, zeigt weiter die
// Farbe. Feste Regel aus Breite und Anzahl – der Kürzel-Editor rechnet sie genauso. Reihen mit Gruppenschild
// (data-tag: RL/LL) haben ihre eigene Kurzform und bleiben einzeilig.
NAV_MIN_KNOPF: 60,
NAV_MIN_ZAHL: 7,
_navZeilenTeilen: function(root) {
    (root || document).querySelectorAll('.navrow:not([data-tag])').forEach(r => {
        const kn = [...r.children].filter(c => c.classList.contains('btn')), lbl = [...r.children].filter(c => !c.classList.contains('btn'));
        r.style.flexWrap = ''; r.style.paddingLeft = ''; lbl.forEach(c => { c.style.marginLeft = ''; });
        kn.forEach(b => { b.style.flex = '1 1 0%'; });   // Ausgangswert „flex:1“ der Knöpfe – nicht löschen
        const n = kn.length; if (n < this.NAV_MIN_ZAHL || !r.clientWidth) return;
        const gap = parseFloat(getComputedStyle(r).columnGap) || 3;
        const vorn = lbl.reduce((s, c) => s + c.offsetWidth + gap, 0);
        if ((r.clientWidth - vorn - gap * (n - 1)) / n >= this.NAV_MIN_KNOPF) return;
        const k = Math.ceil(n / 2);
        r.style.flexWrap = 'wrap'; r.style.rowGap = gap + 'px';
        // Staffelbuchstabe in den linken Rand, damit beide Zeilen bündig unter ihm beginnen
        if (vorn) { r.style.paddingLeft = vorn + 'px'; lbl[0].style.marginLeft = (-vorn) + 'px'; }
        kn.forEach(b => { b.style.flex = `0 0 calc((100% - 1px - ${(k - 1) * gap}px) / ${k})`; });   // 1 px gegen Rundungsumbruch
    });
},

// Schwere Fälle (Nutzerwunsch 26.09.2026): passt in einer Reihe trotz Kürzel ein Knopf nicht, bekommt die GANZE Reihe
// eine kleinere Schrift (.eng, template.html) – einheitlich statt einzelner kleiner Knöpfe. Zuerst zurücksetzen, dann messen.
_navSchriftAnpassen: function(root) {
    const reihen = [...(root || document).querySelectorAll('.navrow')];
    reihen.forEach(r => r.classList.remove('eng'));
    reihen.forEach(r => { if (r.classList.contains('fest')) return;   // feste Schrift aus dem Stil-Modus hat Vorrang
        const kn = [...r.children].filter(c => c.classList.contains('btn'));
        if (kn.length > 1 && kn.some(b => !this._passt(b))) { r.classList.add('eng'); this._navNamenWaehlen(r); } });
},

// Passt der Inhalt eines Elements in seine Innenbreite? Auf Bruchteile genau (Textbreite über eine Range). scrollWidth rundet
// auf ganze Pixel – ein halber Pixel Überstand galt dann als „passt“, der Browser setzte aber trotzdem „…“
// (Nutzerbefund 27.09.2026: „Bezirksliga Rheinland Mit…“ in der Seitenleiste, obwohl die Mittelstufe gepasst hätte).
_passt: function(el) {
    if (!el) return true;
    const cs = getComputedStyle(el), innen = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const r = document.createRange(); r.selectNodeContents(el);
    return r.getBoundingClientRect().width <= innen + 0.2;
},

// Stil des Geschwisterblocks (app/nav_stil.js, Stil-Modus): feste Schrift je Gerät; nur Handy: „…“ und ↑/↓-Pfeile an/aus.
_navStilAnwenden: function(root) {
    const geraet = this._navGeraet(), bl = this._navStil().bloecke || {};
    (root || document).querySelectorAll('.navrow[data-block]').forEach(r => {
        const b = bl[r.dataset.block] || {}, g = b[geraet] || {}, hy = geraet === 'handy' ? (b.handy || {}) : {};
        r.classList.toggle('fest', !!g.schrift);
        if (g.schrift) r.style.setProperty('--nav-fs', g.schrift + 'px'); else r.style.removeProperty('--nav-fs');
        r.classList.toggle('ohne-punkte', hy.punkte === false);
        r.dataset.pfeile = hy.pfeile === false ? '0' : '1';
    });
},

// Namen wählen: voll, sonst mittel, sonst kurz – je Knopf die erste Form, die passt (data-form merkt sich die Wahl,
// „kurz✂“ = selbst das Kürzel ist zu lang). Gruppenreihen (RL/LL-Schild): voll, sonst Schild + Region.
_navNamenWaehlen: function(root) {
    root = root || document;
    const reihen = root.classList && root.classList.contains('navrow') ? [root] : [...root.querySelectorAll('.navrow')];
    reihen.forEach(r => {
        const ohnePfeil = r.dataset.pfeile === '0';
        if (r.dataset.tag) {
            const tagEl = r.querySelector('.navGroupTag'), gbtns = [...r.querySelectorAll('.ligaNavBtn[data-grouped]')];
            if (tagEl) { tagEl.style.display = 'none'; tagEl.textContent = (ohnePfeil ? '' : (r.dataset.tagarrow || '')) + r.dataset.tag; }
            gbtns.forEach(b => { b.textContent = b.getAttribute('data-full'); b.dataset.form = 'voll'; });
            if (!gbtns.every(b => this._passt(b)) && tagEl) {
                tagEl.style.display = 'inline-flex';
                gbtns.forEach(b => { b.textContent = b.getAttribute('data-short'); b.dataset.form = this._passt(b) ? 'kurz' : 'kurz✂'; });
            }
            return;
        }
        r.querySelectorAll('.ligaNavBtn:not([data-grouped]), .navknopf[data-full]').forEach(btn => {
            const sym = ohnePfeil ? '' : (btn.getAttribute('data-sym') || '');
            let form = null;
            for (const [f, a] of [['voll', 'data-full'], ['mittel', 'data-mid'], ['kurz', 'data-short']]) {
                const t = btn.getAttribute(a); if (!t) continue;
                btn.textContent = sym + t;
                if (this._passt(btn)) { form = f; break; }
            }
            btn.dataset.form = form || 'kurz✂';
        });
    });
},

// Alles nach dem Zeichnen einer Navigation, Live und Archiv gleich: Stil → Zeilen teilen → Namen → enge Reihen kleiner.
_navFit: function(root) {
    root = root || document;
    root.querySelectorAll('.navrow.eng').forEach(r => r.classList.remove('eng'));
    this._navStilAnwenden(root);
    this._navZeilenTeilen(root);
    this._navNamenWaehlen(root);
    this._navSchriftAnpassen(root);
    if (typeof window !== 'undefined' && window.STIL_VORSCHAU && this._stilBericht) this._stilBericht();
},

_fitLeagueButtons: function() {
    this._initMdFeedResize(); // Spiel-Feed-Höhengriff (in allen loadLeague-Pfaden nach Render aufgerufen)
    this._initColResize();    // Spalten-Breitengriffe (einmalige Delegation)
    this._applyScroll();      // ggf. gemerkte Scroll-Position wiederherstellen (flüssiger Klick)
    this._navFit(document);   // Stil, Zeilen, drei Namen, enge Reihen – Live und Archiv gleich
    this._fitVerbleib();                                    // Ewige Tabelle: Ligen im Verbleib voll ↔ Kürzel
    this._fitTeamNames();                                   // Namensspalte adaptiv (voll ↔ Kurzname)
    if (!this._fitResizeBound) {                            // einmalig: bei Resize neu anpassen
        this._fitResizeBound = true;
        window.addEventListener('resize', () => {
            clearTimeout(this._fitResizeTimer);
            // _fitTeamNames gehoert mit hierher: sonst passten sich beim Schmalziehen nur die
            // Reiter-Buttons an, die Namensspalte behielt die Entscheidung der alten Breite bis zum
            // naechsten Render. Auf dem Handy faellt es nie auf, dort wird einmal gerendert.
            this._fitResizeTimer = setTimeout(() => { this._fitLeagueButtons(); this._fitVerbleib(); this._fitTeamNames(); }, 120);
        });
    }
},

// combi = Eintrag aus EWIGE_COMBI (beide Berlin-Staffeln in EINER Tabelle) oder null/undefined
// für die normale Einzelliga-Ansicht.
// Hinweis über der Ewigen Tabelle einer heutigen Liga mit historischen Vorgängern (HIST_EXT.ligaNachfolger, Nutzerwunsch
// 12.10.2026): welche Ligen mitzählen, mit Zeitraum und Ebene. Gleichnamige Vorgänger hintereinander werden zusammengefasst
// (Landesliga Hamburg 1963–74 Ebene 3 + 1974–78 Ebene 4). Der Schalter „frühere Ebenen“ blendet sie aus, sofern die Ebene abwich.
_vorgaengerHinweis: function(lids) {
    if (typeof HistExt === 'undefined' || !HistExt.ligaVorgaenger) return '';
    const vorg = [...new Set(lids.flatMap(l => HistExt.ligaVorgaenger(l)))].map(v => this._histLeague(v)).filter(Boolean)
        .sort((a, b) => a.firstYear - b.firstYear);
    if (!vorg.length) return '';
    // Saisons mit eigenem Namen (h.namen, Landesliga Berlin 1991/92) als eigene Abschnitte derselben Liga
    const abschnitte = vorg.flatMap(h => {
        const a = []; let von = h.firstYear;
        (h.namen || []).slice().sort((x, y) => x.von - y.von).forEach(n => {
            if (n.von > von) a.push({ name: h.name, von, bis: n.von - 1, level: h.level });
            a.push({ name: n.name, von: n.von, bis: n.bis, level: h.level }); von = n.bis + 1;
        });
        if (von <= h.lastYear) a.push({ name: h.name, von, bis: h.lastYear, level: h.level });
        return a;
    });
    const teile = [];
    abschnitte.forEach(h => {
        const t = teile[teile.length - 1];
        if (t && t.name === h.name && h.von <= t.bis + 1) { t.bis = Math.max(t.bis, h.bis); t.ebenen.add(h.level); }
        else teile.push({ name: h.name, von: h.von, bis: h.bis, ebenen: new Set([h.level]) });
    });
    const ebene = s => { const e = [...s].sort(); return 'Ebene ' + (e.length > 1 ? e[0] + '–' + e[e.length - 1] : e[0]); };
    const txt = teile.map(t => `${t.name} ${t.von}–${String(t.bis + 1).slice(-2)} (${ebene(t.ebenen)})`).join(' · ');
    return `<div class="vorg-hinweis" style="padding:6px 15px;font-size:11px;color:var(--muted);border-bottom:1px solid var(--border);min-width:0;overflow-wrap:anywhere">📜 Enthält Vorgänger-Ligen: ${txt}${this._feZaehlen() ? '' : ' – Saisons auf anderer Ebene sind ausgeblendet'}</div>`;
},
_renderEwigeTabelle: function(lid, combi, standY) {
    const lids = combi ? combi.ids : [lid];
    const history = Engine.history || [];
    // Archiv-only-Liga (DDR): statische Gesamttabelle, kein Stepper über die (BL-)history.
    const histL = combi ? null : this._histLeague(lid);
    // Wenn Season-Browser aktiv: ewige Tabelle mit Season-Ansicht synchronisieren
    const seasonSync = !histL && this.viewHistoryOffset !== null;
    const idx = histL ? null : (seasonSync ? this.viewHistoryOffset : this.ewigeSeasonIdx);
    // Combi-Staffeln liegen per Definition auf demselben Level → [0] genügt für die Aufstiegs-Zählung.
    const curLevel = (Engine.leagues[lids[0]] || {}).level;

    // Dauerhaftes Archiv (alle abgeschlossenen Saisons) als vollständige Basis.
    // Saison-Stepper rechnet die jüngeren (im 50-Fenster liegenden) Saisons exakt wieder heraus.
    const cloneArchive = () => {
        const et = {};
        for (const one of lids) {
            const src = (Engine.archive && Engine.archive.ewige && Engine.archive.ewige[one]) || {};
            for (const [id, a] of Object.entries(src)) {
                const e = et[id];
                // Verein hat (via rebalanceBerlin) schon in beiden Staffeln gespielt → Werte ADDIEREN,
                // nicht überschreiben, sonst verschwinden seine Jahre aus der ersten Staffel.
                if (!e) { et[id] = { ...a }; continue; }
                ['years','p','w','d','l','gf','ga','pts','titles','promotions'].forEach(k => e[k] = (e[k]||0) + (a[k]||0));
                if (a.name) e.name = a.name;
            }
            // Schalter „frühere Ebenen“ aus: Saisons, in denen die Liga auf einer anderen Ebene spielte, herausrechnen (Engine._foldHistExt)
            const fe = !this._feZaehlen() && Engine.archive && Engine.archive.histExtFe && Engine.archive.histExtFe[one];
            if (fe) for (const [id, a] of Object.entries(fe)) {
                const e = et[id]; if (!e) continue;
                ['years','p','w','d','l','gf','ga','pts','titles','promotions'].forEach(k => e[k] = (e[k]||0) - (a[k]||0));
                if (e.years <= 0) delete et[id];
            }
        }
        return et;
    };
    const accumulate = (et, teams, nextTeams, sign, statsOnly) => {
        Object.entries(teams || {}).forEach(([id, t]) => {
            if (lids.indexOf(t.leagueId) === -1 || !t.stats) return;
            let e = et[id];
            if (!e) e = et[id] = { name: t.name, years:0, p:0, w:0, d:0, l:0, gf:0, ga:0, pts:0, titles:0, promotions:0 };
            if (t.name) e.name = t.name;
            const s = t.stats;
            e.years += sign; e.p += sign*(s.p||0); e.w += sign*(s.w||0); e.d += sign*(s.d||0);
            e.l += sign*(s.l||0); e.gf += sign*(s.gf||0); e.ga += sign*(s.ga||0); e.pts += sign*(s.pts||0);
            if (statsOnly) return; // laufende Saison: keine Titel/Aufstiege werten
            if (t.rank === 1) e.titles += sign;
            const nt = nextTeams && nextTeams[id];
            if (nt && curLevel) {
                const nLvl = (Engine.leagues[nt.leagueId] || {}).level;
                if (nLvl && nLvl < curLevel) e.promotions += sign;
            }
        });
    };
    const tableAsOf = (X) => {
        const et = cloneArchive();
        if (X === null) {
            // laufende, noch nicht abgeschlossene Saison oben drauf (nur Stats)
            const cur = {};
            Object.values(Engine.teams || {}).filter(t => lids.indexOf(t.leagueId) !== -1).forEach(t => cur[t.id] = t);
            accumulate(et, cur, null, +1, true);
        } else {
            // Stand NACH Saison X = Archiv minus aller jüngeren Fenster-Saisons
            for (let i = X + 1; i < history.length; i++) {
                const nextTeams = i + 1 < history.length ? history[i + 1].teams : Engine.teams;
                accumulate(et, history[i].teams, nextTeams, -1, false);
            }
        }
        for (const id of Object.keys(et)) if (et[id].years <= 0) delete et[id];
        return et;
    };
    const finalize = (et) => {
        const sorted = Object.entries(et).map(([id, e]) => ({ id, ...e }))
            .sort((a, b) => b.pts-a.pts || (b.gf-b.ga)-(a.gf-a.ga) || b.gf-a.gf || b.years-a.years);
        const ranks = {};
        sorted.forEach((e, i) => ranks[e.id] = i + 1);
        return { sorted, ranks };
    };

    // Abgeschlossene Saison ohne history-Fenster (Archiv-Ansicht): Stand nach dieser Saison, aus den Abschlusstabellen (_ewigeStand)
    const standJ = standY ? parseInt(String(standY)) || 0 : 0;
    const standEt = standJ ? this._ewigeStand(lids, standJ) : null;
    if (standJ && !standEt) return `<div id="ew-stand-lade" style="padding:20px;color:var(--muted)">Ewige Tabelle nach ${standY} wird berechnet…</div>`;
    // Filter beides/historisch/simuliert (Nutzer 26.12.2026): historisch = Summen vor dem Sim-Start, simuliert = Stand minus diese Summen.
    // Archivstand rechnet beide Teile mit _ewigeStand (gleiche Regeln); Stände vor dem Sim-Start sind ganz historisch, dort kein Filter
    const S0 = Engine.startYear, hist = histL ? null : standJ ? (standJ >= S0 ? this._ewigeStand(lids, S0 - 1) : null) : this._ewHistSummen(lids);
    const quelle = hist && Object.keys(hist).length ? this._ewQuelle() : null;
    const teilVon = et => {
        if (quelle === 'h') return hist;
        if (quelle === 's') for (const id in hist) if (et[id]) {
            ['years','p','w','d','l','gf','ga','pts','titles','promotions'].forEach(k => et[id][k] = Math.max(0, (et[id][k]||0) - (hist[id][k]||0)));
            if (et[id].years <= 0) delete et[id];
        }
        return et;
    };
    const { sorted, ranks } = finalize(teilVon(standJ ? standEt : tableAsOf(idx)));
    let prevRanks = null;
    if (quelle === 'h')    prevRanks = null;                                  // ändert sich nicht mehr
    else if (standJ)       prevRanks = finalize(teilVon(this._ewigeStand(lids, standJ - 1))).ranks;
    else if (idx === null) prevRanks = finalize(teilVon(cloneArchive())).ranks;        // vor laufender Saison
    else if (idx - 1 >= 0) prevRanks = finalize(teilVon(tableAsOf(idx - 1))).ranks;
    if (quelle === 's' && prevRanks && !Object.keys(prevRanks).length) prevRanks = null;   // erste gespielte Saison: sonst überall „NEU“

    const seasonLabel = i => i === null ? 'Aktuell' : (history[i] ? history[i].year : `Saison ${i+1}`);
    // Hervorhebung folgt dem angezeigten Stand: Stand nach Saison Y → Teilnehmer von Y, sonst heutige (reine Archiv-Liga ohne Saison: keine)
    const teilY = standJ ? standY : histL ? undefined : (idx !== null && history[idx] ? history[idx].year : null);
    const teil = teilY === undefined ? null : this._teilnehmerLiga(lids, teilY);

    let out = '';
    if (combi) {
        // Kopfzeile nennt die Gruppe, damit klar ist, dass hier BEIDE Staffeln zusammengefasst sind.
        out += `<div style="padding:8px 15px;background:var(--panel-3);border-bottom:1px solid var(--border);font-size:12px;text-align:center;opacity:0.8;">
            ${combi.name} · ${combi.ids.map(i => (Engine.leagues[i]||{}).name || i).join(' + ')}
        </div>`;
    }
    if (standJ) {
        const heute = `App._ewHeute('${lid}','${standY}','${histL ? this._seasonStrOf(histL.lastYear) : ''}')`;
        out += `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;">
            <span style="flex:1;min-width:0;opacity:0.85;font-weight:bold;">Stand nach Saison ${standY}</span>
            <button id="ew-heute" class="btn" onclick="${heute}" style="padding:3px 10px;font-size:12px;white-space:nowrap">Gesamtstand heute</button>
        </div>`;
    } else if (histL) {
        out += `<div style="padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;text-align:center;opacity:0.85;font-weight:bold;">Ewige Tabelle · ${histL.name}</div>`;
    } else if (seasonSync) {
        out += `<div style="padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;text-align:center;">
            <span style="opacity:0.85;font-weight:bold;">Stand nach Saison ${seasonLabel(idx)}</span>
            <span style="opacity:0.4;font-size:11px;margin-left:8px;">(folgt Saisonansicht)</span>
        </div>`;
    } else {
        const noPrev = (idx === null && history.length === 0) || idx === 0;
        const noNext = idx === null;
        const db = dis => dis ? ' disabled style="opacity:0.35;cursor:default;"' : '';
        out += `<div style="display:flex;align-items:center;gap:8px;padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;">
            <button onclick="App._ewigeNav(-1)" class="btn" style="padding:3px 10px;"${db(noPrev)}>◀</button>
            <span style="flex:1;text-align:center;opacity:0.85;font-weight:bold;">${seasonLabel(idx)}</span>
            <button onclick="App._ewigeNav(1)" class="btn" style="padding:3px 10px;"${db(noNext)}>▶</button>
        </div>`;
    }

    const zur = this._ewStandZurueck;
    if (!standJ && zur && zur.ziel === lid) out += `<div style="padding:6px 15px;border-bottom:1px solid var(--border);font-size:12px">
        <button id="ew-zurueck" class="btn" onclick="App._ewStandZurueckGo()" style="padding:3px 10px;font-size:12px;white-space:nowrap">◂ Stand nach Saison ${zur.y}</button></div>`;
    if (quelle) out += this._ewQuelleHtml(quelle);
    if (!histL && quelle !== 's') out += this._feSchalter(lids.some(l => Engine.archive && Engine.archive.histExtFe && Engine.archive.histExtFe[l] && Object.keys(Engine.archive.histExtFe[l]).length), 'liga');
    if (!histL && quelle !== 's') out += this._vorgaengerHinweis(lids);
    if (!sorted.length) return out + '<div style="padding:20px;opacity:0.5;text-align:center;">Noch keine Daten.</div>';

    // Vereinssuche (gilt je Liga, filtert ohne Neuaufbau) + Sortierung nach jeder Spalte. Der Platz bleibt der echte Rang.
    const sk = lids.join('+');
    const such = this._ewSuche && this._ewSuche.k === sk ? this._ewSuche.q : '';
    const so = this._ewSort || { k: 'pl', d: 1 };
    const vbAn = this._ewVerbleibAn();
    const yrH = s => parseInt(String(s || '').split('/')[0]) || 0;
    const zl = vbAn ? this._ewZuletzt(lids, quelle === 'h' ? S0 - 1 : standJ || (idx !== null && history[idx] ? yrH(history[idx].year) : null)) : null;
    const wert = this._ewigeSortWert(ranks, prevRanks, zl);
    const zeigen = so.k === 'pl' && so.d === 1 ? sorted : sorted.slice().sort((a, b) => {
        const va = wert(so.k, a), vb = wert(so.k, b);
        const c = typeof va === 'string' ? va.localeCompare(vb, 'de') : va - vb;
        return c * so.d || ranks[a.id] - ranks[b.id];
    });
    out += `<div style="display:flex;align-items:center;gap:8px;padding:6px 15px;border-bottom:1px solid var(--border);font-size:12px">
        <button class="btn" onclick="App._ewigeVerbleibToggle()" title="Spalten Zuletzt und Verbleib: letzte Saison in dieser Liga, wo der Verein heute spielt bzw. was aus ihm wurde" style="padding:3px 8px;font-size:12px;white-space:nowrap;order:2;margin-left:auto">Verbleib ${vbAn ? '◂' : '▸'}</button>
        <input type="search" id="ew-suche" value="${this._attr(such)}" placeholder="🔍 Verein suchen" oninput="App._ewigeFilter(this.value,'${sk}')" style="flex:1;min-width:0;max-width:280px;padding:4px 8px;font-size:13px;background:var(--panel-3);color:var(--text);border:1px solid var(--border);border-radius:4px">
        <span id="ew-treffer" style="color:var(--muted);white-space:nowrap">${such.trim() ? sorted.filter(e => (e.name || '').toLowerCase().indexOf(such.trim().toLowerCase()) >= 0).length + ' Treffer' : ''}</span>
        ${teil && teil.size ? this._aktLegende(teilY) : ''}
    </div>`;
    const th = (k, txt, tip, st) => `<th onclick="App._ewigeSort('${k}')" style="cursor:pointer;white-space:nowrap;${st || ''}"${tip ? ` title="${tip}"` : ''}>${txt}${so.k === k ? (so.d > 0 ? ' ▲' : ' ▼') : ''}</th>`;
    out += '<table id="ew-tab"><thead><tr>' + th('pl', 'Pl.') + th('mv', '', 'Veränderung zur Vorsaison', 'width:28px;') + '<th></th>' + th('name', 'Mannschaft')
        + th('years', 'Jahre', 'Saisons in dieser Liga') + th('titles', 'Titel', 'Meistertitel / Ligenmeisterschaften') + th('promotions', 'Aufstiege', 'Aufstiege aus dieser Liga')
        + th('p', 'Sp.') + th('w', 'G.') + th('d', 'U.') + th('l', 'V.') + th('gf', 'Tore') + th('dif', 'Diff.') + th('pts', 'Pkt.') + th('pps', 'Pkt/Sp')
        + (vbAn ? th('zl', 'Zuletzt', 'Letzte Saison in dieser Liga' + (combi ? ' (beide Staffeln)' : '')) : '')
        + (vbAn ? th('vb', 'Verbleib', 'Heutige Liga im Spiel bzw. was aus dem Verein wurde; ? = nichts bekannt (Verbindung fehlt?)', 'text-align:left') : '')
        + '</tr></thead><tbody>';
    const sq = such.trim().toLowerCase();
    zeigen.forEach(e => {
        const i = ranks[e.id] - 1;
        const thumb = (Engine.teams[e.id] || {}).thumb || (GAME_DATA.teams[e.id] || {}).thumb || null;
        const pps = e.p > 0 ? (e.pts / e.p).toFixed(2) : '—';
        let arrow = '';
        if (prevRanks) {
            if (prevRanks[e.id] != null) {
                const diff = prevRanks[e.id] - (i + 1);
                if      (diff > 0) arrow = `<span style="color:#4caf50;font-size:11px;font-weight:bold;">▲${diff}</span>`;
                else if (diff < 0) arrow = `<span style="color:#f44336;font-size:11px;font-weight:bold;">▼${Math.abs(diff)}</span>`;
                else               arrow = `<span style="opacity:0.25;font-size:11px;">—</span>`;
            } else {
                arrow = `<span style="color:var(--c-gold);font-size:10px;font-weight:bold;">NEU</span>`;
            }
        }
        const titlesHtml = e.titles > 0
            ? `<span style="color:var(--c-gold);font-weight:bold;">${e.titles}</span>`
            : `<span style="opacity:0.3;">—</span>`;
        const promoHtml = e.promotions > 0
            ? `<span style="color:#4caf50;font-weight:bold;">${e.promotions}</span>`
            : `<span style="opacity:0.3;">—</span>`;
        out += `<tr data-n="${this._attr((e.name || '').toLowerCase())}"${teil && teil.has(e.id) ? ' class="akt"' : ''}${sq && (e.name || '').toLowerCase().indexOf(sq) < 0 ? ' style="display:none"' : ''}>
            <td style="text-align:center;font-weight:bold;">${i + 1}.</td>
            <td style="text-align:center;">${arrow}</td>
            <td class="wpc">${thumb ? `<img src="${thumb}" class="wp" loading="lazy">` : ''}</td>
            <td class="tm"><span class="tmn" data-full="${this._attr(e.name)}" data-short="${this._attr(this._teamShort(e.id, e.name))}" onclick="App.showSteckbrief('${e.id}')" style="cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${e.name}</span></td>
            <td style="text-align:center;">${e.years}</td>
            <td style="text-align:center;">${titlesHtml}</td>
            <td style="text-align:center;">${promoHtml}</td>
            <td>${e.p}</td><td>${e.w}</td><td>${e.d}</td><td>${e.l}</td>
            <td>${e.gf}:${e.ga}</td><td>${e.gf - e.ga}</td>
            <td><b>${e.pts}</b></td>
            <td style="opacity:0.7;">${pps}</td>
            ${vbAn ? `<td class="ew-zl" style="font-size:11px;white-space:nowrap;text-align:center${zl && zl(e.id) ? '' : ';color:var(--muted)'}">${!zl ? '…' : zl(e.id) ? this._seasonStrOf(zl(e.id)) : '—'}</td>` : ''}
            ${vbAn ? this._ewVerbleibTd(e.id) : ''}
        </tr>`;
    });
    return out + '</tbody></table>' + this._ewigeFussnoten(lids, quelle, standJ);
},

// Platztausch innerhalb eines Vereins („die Erste nie tiefer als die Zweite“, Nutzer 27.12.2026): sichtbare Zeile über der Tabelle der
// Saison y – in der Liga des abgegebenen Platzes und in der, aus der die höhere Mannschaft kam. Quelle archive.strafen (platz + erste/zwang/zg)
_mWort: function(id) { const t = Engine.teams[id]; return !t || !t.isReserve ? 'Erste' : Engine._reserveStufe(t) === 3 ? 'Dritte' : 'Zweite'; },
_tauschZeilen: function(lid, y) {
    const S = ((typeof Engine !== 'undefined' && Engine.archive && Engine.archive.strafen) || {})[y] || [], sy = parseInt(y);
    const nm = id => `<span onclick="App.showSteckbrief('${id}')" style="cursor:pointer;color:var(--text)">${this._sbName(id)}</span>`;
    return S.filter(s => s.art === 'platz').map(s => {
        const o = S.find(x => x.id === s.fuer && x.tausch === s.id);
        if (s.lid !== lid && !(o && o.lid === lid)) return '';
        const von = o && o.lid ? ' aus ' + this._archLeagueName(o.lid, sy) : '';
        const grund = !o ? '' : o.art === 'zwang' ? ` nach dem Zwangsabstieg${von}` : o.art === 'zg' ? ` nach dem Rückzug${von}` : o.lid ? ` nach dem Abstieg${von}` : ' aus dem Amateurpokal';
        return `<div class="tausch-z" style="padding:6px 15px;font-size:12px;color:var(--muted);border-bottom:1px solid var(--border)">⇅ Platztausch: ${nm(s.fuer)} übernimmt${grund} den Platz von ${nm(s.id)} in ${this._archLeagueName(s.lid, sy)}. ${nm(s.id)} spielt weiter ${s.nach ? 'in ' + this._archLeagueName(s.nach, sy) : 'im Amateurpokal'}.</div>`;
    }).join('');
},

// Fußzeile der Ewigen Tabelle wie in echten Ewigen Tabellen (Nutzer 08.11.2026): Punktabzüge (in den Punkten enthalten) und Rückzüge
// während der Saison (annullierte Spiele sind nicht enthalten, die Saison zählt als Jahr) aus Engine.archive.strafen, je Liga.
// Dazu Saisons ohne Wertung vor dem Sim-Start (_owIdx). quelle h/s = nur historisch/simuliert, bis = Archivstand
_ewigeFussnoten: function(lids, quelle, bis) {
    const S = (typeof Engine !== 'undefined' && Engine.archive && Engine.archive.strafen) || {}, zeilen = [];
    const nm = id => (Engine.teams[id] || GAME_DATA.teams[id] || {}).name || id;
    const ow = quelle !== 's' && this._owIdx();
    if (ow) lids.concat(...lids.map(l => HistExt.ligaVorgaenger(l))).forEach(l => (ow.byLid[l] || []).forEach(o => {
        if (!bis || o.jahr <= bis) zeilen.push([o.jahr, `${o.y} ${this._histClubName(o.id, o.y) || this._sbName(o.id)}: ${this._owText(o.id, o.jahr)}`]); }));
    zeilen.sort((a, b) => a[0] - b[0]).forEach((z, i) => { zeilen[i] = z[1]; });
    if (quelle !== 'h') Object.keys(S).sort().forEach(y => S[y].forEach(s => {
        if (!lids.includes(s.lid)) return;
        if (s.art === 'abzug') zeilen.push(`${y} ${nm(s.id)}: ${s.n} Punkt${s.n === 1 ? '' : 'e'} abgezogen`);
        else if (s.art === 'zg') zeilen.push(`${y} ${nm(s.id)}: ${(this._ZG_TEXT[s.v] || 'zurückgezogen')} (nach dem ${s.k}. Spiel)`);
    }));
    if (!zeilen.length) return '';
    return `<div class="ew-fn" style="padding:8px 12px;font-size:11px;color:var(--muted);line-height:1.5"><b>Anmerkungen</b> · Punktabzüge sind in den Punkten enthalten; annullierte Spiele zählen nicht, die Saison zählt als Jahr.<br>`
        + zeilen.map(z => this._esc ? this._esc(z) : z).join('<br>') + '</div>';
},

// Quelle der Ewigen Tabelle: b = beides (Standard), h = historisch, s = simuliert (localStorage ba_ew_quelle, gilt für alle Ligen)
_ewQuelle: function() {
    let q = 'b';
    try { q = localStorage.getItem('ba_ew_quelle') || 'b'; } catch (e) {}
    return ['b', 'h', 's'].includes(q) ? q : 'b';
},
_ewQuelleSetzen: function(q) {
    try { localStorage.setItem('ba_ew_quelle', q); } catch (e) {}
    this.loadLeague(this.activeLeague);
},
_ewQuelleHtml: function(q) {
    const S = Engine.startYear, txt = { b: '', h: `Saisons bis ${this._seasonStrOf(S - 1)}`, s: `Saisons ab ${this._seasonStrOf(S)}` };
    return `<div id="ew-quelle" style="display:flex;align-items:center;gap:8px;padding:6px 15px;font-size:11px;border-bottom:1px solid var(--border);flex-wrap:wrap"><div class="sb-lz-wahl">`
        + [['b', 'Beides'], ['h', 'Historisch'], ['s', 'Simuliert']].map(([m, t]) => `<button class="sb-lz-b${m === q ? ' an' : ''}" aria-pressed="${m === q}" onclick="App._ewQuelleSetzen('${m}')">${t}</button>`).join('')
        + `</div><span style="color:var(--muted)">${txt[q]}</span></div>`;
},
// Summen der Ligen lids VOR dem Sim-Start {id: Summen}, nach den Regeln von Engine._seedHistory und Engine._foldHistExt (Vorgänger-Ligen,
// Covid-Vorrunde, Zeile ohne Spiele = nur ein Jahr) samt Schalter „frühere Ebenen“. Sind die historischen Ligen noch gepackt: null,
// nach dem Entpacken wird neu gezeichnet. Prüfung .claude/skills/run/ewige_quelle_check.mjs vergleicht mit archive.ewige.
_ewHistSummen: function(lids) {
    if (typeof HistExt === 'undefined' || !HistExt.available()) return null;
    const x = HistExt.loaded();
    if (!x) { HistExt.load().then(y => { if (y && document.getElementById('ew-tab')) this.loadLeague(this.activeLeague); }); return null; }
    const RM = HistExt.remap(), auf = Engine._histAufstiege(x), fe = this._feZaehlen(), GL = GAME_DATA.leagues || {}, HL = HIST_EXT.ligen || {}, et = {};
    const add = (y, lid, r, s, u, n, gf, ga) => {
        const id = RM[r.id] || r.id, sp = s + u + n;
        const e = et[id] || (et[id] = { name: Engine._histHeuteName(id), years: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, titles: 0, promotions: 0 });
        e.years++; e.p += sp; e.w += s; e.d += u; e.l += n; e.gf += gf; e.ga += ga; e.pts += 3 * s + u;
        if (r.rank === 1 && sp) e.titles++;
        if ((auf[parseInt(y) + '|' + lid] || {})[id]) e.promotions++;
    };
    ((typeof HISTORY_SEED !== 'undefined' && HISTORY_SEED && HISTORY_SEED.seasons) || []).forEach(z => {
        if (lids.includes(z.lid)) (z.table || []).forEach(r => add(z.y, z.lid, r, r.s, r.u, r.n, r.gf, r.ga));
    });
    lids.forEach(ziel => [ziel, ...HistExt.ligaVorgaenger(ziel)].forEach(src => (x.byLid[src] || []).forEach(rec => {
        const andere = src !== ziel ? GL[ziel] && HL[src] && HL[src].level !== GL[ziel].level : rec.fe;
        if (!fe && andere) return;
        const vr = {}; (rec.vr || []).forEach(v => v.rows.forEach(q => { vr[q.id] = q; }));
        rec.rows.forEach(r => { const q = vr[r.id], S = q && !rec.kumS, T = q && !rec.kumT;
            add(rec.y, src, r, r.s + (S ? q.s : 0), r.u + (S ? q.u : 0), r.n + (S ? q.n : 0), r.gf + (T ? q.gf : 0), r.ga + (T ? q.ga : 0)); });
    })));
    return et;
},

// Sortierwert einer Spalte der Ewigen Tabelle; mv = Plätze gewonnen (NEU zuerst)
_ewigeSortWert: function(ranks, prevRanks, zl) {
    return (k, e) => {
        if (k === 'zl') return zl ? zl(e.id) : 0;
        if (k === 'pl') return ranks[e.id];
        if (k === 'name') return e.name || '';
        if (k === 'dif') return e.gf - e.ga;
        if (k === 'pps') return e.p > 0 ? e.pts / e.p : -1;
        if (k === 'mv') return !prevRanks ? 0 : prevRanks[e.id] == null ? 1e6 : prevRanks[e.id] - ranks[e.id];
        if (k === 'vb') { const v = this._ewVerbleib(e.id); return (v.k === 'unbekannt' ? '~' : v.k === 'liga' ? '0' : '1') + v.t; }
        return e[k] || 0;
    };
},

// Spaltenkopf geklickt: gleiche Spalte dreht die Richtung, neue Spalte beginnt mit dem Besten (Platz/Name aufsteigend, Zahlen absteigend)
_ewigeSort: function(k) {
    const so = this._ewSort || { k: 'pl', d: 1 };
    const auf = k === 'pl' || k === 'name' || k === 'vb';
    this._ewSort = so.k === k ? { k, d: -so.d } : { k, d: auf ? 1 : -1 };   // d +1 = aufsteigend
    this.loadLeague(this.activeLeague);
},

// Spalte „Verbleib“ der Ewigen Tabelle (Sheet: nach Wikipedia-Vorbild, standardmäßig eingeklappt; Merker je Browser)
_ewVerbleibAn: function() {
    if (this._ewVb == null) { try { this._ewVb = localStorage.getItem('ba_ew_verbleib') === '1'; } catch (e) { this._ewVb = false; } }
    return this._ewVb;
},
_ewigeVerbleibToggle: function() {
    this._ewVb = !this._ewVerbleibAn();
    try { localStorage.setItem('ba_ew_verbleib', this._ewVb ? '1' : '0'); } catch (e) {}
    this.loadLeague(this.activeLeague);
},
// Verbleib eines Vereins: Spielverein -> heutige Liga im Spiel; Fusions-Vorgänger -> Nachfolger;
// Nachfolger außerhalb des Spiels (tools/hist_nachfolger.json); sonst unbekannt (Hinweis auf fehlende Verbindung)
_ewVerbleib: function(id) {
    const t = Engine.teams && Engine.teams[id];
    if (t) return t.leagueId ? { k: 'liga', t: this._ligaShort(t.leagueId), lid: t.leagueId, tip: (Engine.leagues[t.leagueId] || {}).name || '' }
                             : { k: 'liga', t: 'ligalos', lid: '__ligalos__', tip: 'spielt derzeit in keiner Liga (Amateurpokal)' };
    const H = typeof HistExt !== 'undefined' ? HistExt : null;
    const nf = H && H.nachfolger ? H.nachfolger(id) : null;
    if (nf) {
        const nt = Engine.teams[nf.id], n = (nt || GAME_DATA.teams[nf.id] || {}).name
            || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[nf.id]) || nf.id;
        const nl = nt ? (nt.leagueId || '__ligalos__') : null;
        return { k: 'fusion', t: `Fusion ${nf.jahr || ''} → ${n}`.replace('  ', ' '), lid: nl, lt: nl ? (nt.leagueId ? this._ligaShort(nt.leagueId) : 'ligalos') : '', tip: `aufgegangen in ${n}` };
    }
    const x = H && H.nachfolgerExtern ? H.nachfolgerExtern(id) : null;
    if (x) {
        const teile = [];
        if (x.aufgeloest) teile.push('aufgelöst' + (x.aufgeloest === true ? '' : ' ' + x.aufgeloest));
        if (x.name) teile.push(x.art === 'umbenannt' ? (x.jahr ? `seit ${x.jahr} ` : 'heute ') + x.name
            : x.art === 'Nachfolger' ? 'Nachfolger ' + x.name
            : x.art === 'aufgegangen' || x.art === 'Fusion' ? 'aufgegangen in ' + x.name + (x.jahr ? ' ' + x.jahr : '')
            : 'heute ' + x.name);
        if (teile.length) return { k: 'extern', t: teile.join(' · '), tip: (x.name ? x.name + ' (nicht im Spiel). ' : '') + (x.beleg || '') };
    }
    return { k: 'unbekannt', t: '?', tip: 'Kein Verbleib bekannt – Nachfolger oder Verbindung fehlt?' };
},
_ewVerbleibTd: function(id) {
    const v = this._ewVerbleib(id);
    // „?“ links wie alle anderen Einträge (Sheet 24.10.2026: rechtsbündig/mittig „unschön“)
    const st = v.k === 'liga' ? 'text-align:left;' : 'color:var(--muted);text-align:left;';
    // Liga = Link in ihre laufende Saison (Gesamt-Tabelle); bei Fusion die Liga des Nachfolgers dahinter.
    // Voller Liganame, das Kürzel nur ohne Platz (_fitVerbleib, Sheet 24.10.2026)
    const kurz = v.k === 'fusion' ? v.lt : v.t;
    const voll = v.lid && v.lid !== '__ligalos__' ? this._leagueName(v.lid) : kurz;
    const go = v.lid ? `<a class="ew-vb-go" data-full="${this._attr(voll)}" data-short="${this._attr(kurz)}" onclick="event.stopPropagation();App.tableView='gesamt';App._gotoSeason(null,'live',null,'${v.lid}')" style="color:var(--c-link);cursor:pointer">${this._attr(voll)}</a>` : '';
    const txt = v.k === 'liga' ? go : this._attr(v.t) + (go ? ' · ' + go : '');
    return `<td class="ew-vb" title="${this._attr(v.tip)}" style="${st}font-size:11px;white-space:nowrap;max-width:240px;overflow:hidden;text-overflow:ellipsis">${txt}</td>`;
},

// Spalte „Zuletzt“ (Sheet: letzte Saison in dieser Liga, eingeklappt mit Verbleib): Saisons aus Datenbank + historischen
// Tabellen dieser Ligen und ihrer Vorgänger (die Ewige Tabelle zählt sie mit), dazu das history-Fenster (_idbPending) und
// die laufende Saison. Berlin: gemeinsame Ansicht = beide Staffeln, Staffelansicht = nur die eigene (lids). Lädt einmal je
// Liga und Saisonstand nach und zeichnet dann neu; bis dahin null. cap = Saison-Stepper („Stand nach Saison X“).
_ewZuletzt: function(lids, cap) {
    const yr = s => parseInt(String(s || '').split('/')[0]) || 0;
    const H = typeof HistExt !== 'undefined' ? HistExt : null;
    const alle = [...new Set(lids.concat(...lids.map(l => H && H.ligaVorgaenger ? H.ligaVorgaenger(l) : [])))];
    const key = lids.join('+') + '|' + (Engine.currentSeasonOffset || 0) + '|' + (Engine.history || []).length;
    const Z = this._ewZl;
    if (!Z || Z.key !== key) {
        this._ewZl = { key, data: null };
        if (typeof IDBStore === 'undefined') return null;
        IDBStore.getLigaSaisons(alle).then(res => {
            if (!this._ewZl || this._ewZl.key !== key) return;
            const add = (id, y) => (res[id] = res[id] || []).push([y, 0]);
            (Engine.history || []).forEach(h => Object.entries(h.teams || {}).forEach(([id, t]) => { if (t && lids.indexOf(t.leagueId) >= 0) add(id, yr(h.year)); }));
            const cur = Engine.startYear + Engine.currentSeasonOffset;
            Object.entries(Engine.teams || {}).forEach(([id, t]) => { if (t && lids.indexOf(t.leagueId) >= 0) add(id, cur); });
            this._ewZl.data = res;
            if (this.activeLeague && lids.indexOf(this.activeLeague) >= 0 && document.getElementById('ew-tab')) this.loadLeague(this.activeLeague);
        }).catch(() => {});
        return null;
    }
    if (!Z.data) return null;
    const fe = this._feZaehlen();
    return id => { let m = 0; (Z.data[id] || []).forEach(([y, f]) => { if ((fe || !f) && (cap == null || y <= cap) && y > m) m = y; }); return m; };
},

// Ewige Tabelle „Stand nach Saison y“ für abgeschlossene Saisons ohne history-Fenster (Nutzer 25.10.2026): aus allen
// Abschlusstabellen bis y neu aufaddiert, nach denselben Regeln wie die Summen im Archiv (_seedHistory, _foldHistExt,
// _archiveSeason): Vorgänger-Ligen zählen mit, Saison ohne gewertete Spiele nur als Jahr, Punktabzüge abgezogen, 3-Punkte-Regel, Covid-Vorrunde dazu,
// Schalter „frühere Ebenen“. Aufstiege vor dem Sim-Start aus Engine._histAufstiege, danach aus der Ebene der Folgesaison.
// Ein Lauf über alle Tabellen je Spielstand, danach aus dem Zwischenspeicher. Liefert {id: Summen} oder null (lädt, zeichnet neu).
_ewigeStand: function(lids, y) {
    const key = (Engine.saveId || '') + '|' + (Engine.currentSeasonOffset || 0) + '|' + (Engine.history || []).length;
    const C = this._ewSt;
    if (!C || C.key !== key) {
        this._ewSt = { key, byLid: null };
        if (typeof IDBStore === 'undefined') return null;
        const RM = typeof HistExt !== 'undefined' ? HistExt.remap() : {};
        const byLid = {}, wo = {}, gesehen = {};
        const nimm = r => { if (!r || !r.rows || gesehen[r.y + '|' + r.lid]) return; gesehen[r.y + '|' + r.lid] = 1;
            (byLid[r.lid] = byLid[r.lid] || []).push(r);
            const yy = parseInt(String(r.y)) || 0, l = this._archLevelOf(r.lid);
            r.rows.forEach(z => { const k = (RM[z.id] || z.id) + '|' + yy; if (!wo[k] || l < wo[k]) wo[k] = l; }); };
        this._ewSt.prom = IDBStore.scanSeasonTables(nimm, true).then(() => {
            if (!this._ewSt || this._ewSt.key !== key) return;
            ((Engine._idbPending || {}).tables || []).forEach(nimm);   // jüngste Saisons, noch nicht in der Datenbank
            const cur = Engine.startYear + (Engine.currentSeasonOffset || 0);
            Object.entries(Engine.teams || {}).forEach(([id, t]) => { if (t && t.leagueId) { const k = id + '|' + cur, l = this._archLevelOf(t.leagueId); if (!wo[k] || l < wo[k]) wo[k] = l; } });
            Object.assign(this._ewSt, { byLid, wo, RM, auf: Engine._histAufstiege(typeof HistExt !== 'undefined' ? HistExt.loaded() : null) });
            if (document.getElementById('ew-stand-lade')) this.loadLeague(this.activeLeague);
        }).catch(() => {});
        return null;
    }
    if (!C.byLid) return null;
    const NF = (typeof HIST_EXT !== 'undefined' && HIST_EXT.ligaNachfolger) || {}, HL = (typeof HIST_EXT !== 'undefined' && HIST_EXT.ligen) || {};
    const GL = GAME_DATA.leagues || {}, fe = this._feZaehlen(), S = Engine.startYear;
    const et = {};
    lids.concat(...lids.map(l => Object.keys(NF).filter(h => NF[h] === l))).forEach(src => {
        const ziel = lids.indexOf(src) >= 0 ? src : NF[src];
        const vorgEbene = ziel !== src && GL[ziel] && HL[src] && HL[src].level !== GL[ziel].level;
        (C.byLid[src] || []).forEach(rec => {
            const yy = parseInt(String(rec.y)) || 0;
            if (yy > y) return;
            if (!fe && GL[ziel] && (vorgEbene || (ziel === src && rec.fe))) return;
            const vr = {}; (rec.vr || []).forEach(v => v.rows.forEach(q => { vr[q.id] = q; }));
            const l = this._archLevelOf(src), aufH = yy < S ? (C.auf[yy + '|' + src] || {}) : null;
            const abzug = {}; ((yy >= S && Engine.archive && Engine.archive.strafen && Engine.archive.strafen[rec.y]) || []).forEach(z => { if (z.art === 'abzug' && z.lid === src) abzug[z.id] = (abzug[z.id] || 0) + z.n; });
            rec.rows.forEach(r => {
                const q = vr[r.id], s = r.s + (q && !rec.kumS ? q.s : 0), u = r.u + (q && !rec.kumS ? q.u : 0), n = r.n + (q && !rec.kumS ? q.n : 0);
                const id = C.RM[r.id] || r.id, nx = C.wo[id + '|' + (yy + 1)];
                const e = et[id] || (et[id] = { name: (((Engine.archive && Engine.archive.ewige || {})[ziel] || {})[id] || {}).name || (Engine.teams[id] || GAME_DATA.teams[id] || {}).name
                    || Engine._histHeuteName(id), years: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, titles: 0, promotions: 0 });
                e.years++; e.p += s + u + n; e.w += s; e.d += u; e.l += n; e.pts += 3 * s + u - (abzug[r.id] || 0);
                e.gf += r.gf + (q && !rec.kumT ? q.gf : 0); e.ga += r.ga + (q && !rec.kumT ? q.ga : 0);
                if (r.rank === 1 && s + u + n) e.titles++;
                if (aufH ? aufH[id] : nx && nx < l) e.promotions++;
            });
        });
    });
    return et;
},

// „Gesamtstand heute“ merkt sich, aus welcher Saison er kam – der Gegenknopf „◂ Stand nach Saison …“ führt dorthin zurück
// (Nutzer 25.10.2026: „geht nicht mehr rückgängig“). ziel = Liga der Gesamtansicht, von = Liga der Saisonansicht (Vorgänger)
_ewHeute: function(lid, y, histLetzte) {
    this._ewStandZurueck = { von: this.activeLeague, y, ziel: lid };
    this.viewArchivedSeason = histLetzte ? { y: histLetzte, lid } : null;
    this.loadLeague(lid);
},
_ewStandZurueckGo: function() {
    const z = this._ewStandZurueck; if (!z) return;
    this.tableView = 'ewige'; this.viewHistoryOffset = null;
    this.viewArchivedSeason = { y: z.y, lid: z.von };
    this.loadLeague(z.von);
},

// Vereinssuche: Zeilen nur aus-/einblenden, damit das Eingabefeld den Fokus behält
_ewigeFilter: function(q, sk) {
    this._ewSuche = { k: sk, q };
    const tab = document.getElementById('ew-tab'); if (!tab) return;
    const s = (q || '').trim().toLowerCase();
    let n = 0;
    tab.querySelectorAll('tbody tr').forEach(tr => { const ok = !s || tr.dataset.n.indexOf(s) >= 0; tr.style.display = ok ? '' : 'none'; if (ok) n++; });
    const t = document.getElementById('ew-treffer'); if (t) t.textContent = s ? n + ' Treffer' : '';
},

_toggleSiegerSort: function() {
    this._siegerSort = (this._siegerSort || 'desc') === 'desc' ? 'asc' : 'desc';
    this.activeLeague === '__pokal__' ? this.showPokal() : this.loadLeague(this.activeLeague);
},

// ── Teilnehmer der angezeigten Saison (Nutzer 27.10.2026): Ewige Tabellen und Siegerlisten heben sie farbig hervor.
// Gilt die Saison, die die Ansicht gerade zeigt – 1987/88 gewählt = Teilnehmer von damals, „Gesamtstand heute“ = heutige.
// Liga-Saison y (null/laufend = heute): history-Fenster aus Engine.history, ältere aus dem Archiv-Scan (_ewigeStand),
// dort mit Vorgänger-Ligen (ligaNachfolger) und umgehängten IDs (RM). null = Archiv lädt noch.
_teilnehmerLiga: function(lids, y) {
    const live = Engine.getFormattedSeason ? Engine.getFormattedSeason() : null;
    if (!y || y === live) return new Set(Object.values(Engine.teams || {}).filter(t => lids.indexOf(t.leagueId) >= 0).map(t => t.id));
    const h = (Engine.history || []).find(s => s.year === y);
    if (h) return new Set(Object.entries(h.teams || {}).filter(([, t]) => lids.indexOf(t.leagueId) >= 0).map(([id]) => id));
    const yy = parseInt(String(y)) || 0, C = this._ewSt;
    if (!C || !C.byLid) { this._ewigeStand(lids, yy); return null; }   // startet den Scan
    const NF = (typeof HIST_EXT !== 'undefined' && HIST_EXT.ligaNachfolger) || {}, out = new Set();
    lids.concat(...lids.map(l => Object.keys(NF).filter(q => NF[q] === l))).forEach(src => (C.byLid[src] || []).forEach(rec => {
        if ((parseInt(String(rec.y)) || 0) === yy) rec.rows.forEach(r => out.add(C.RM[r.id] || r.id));
    }));
    return out;
},
_teilnehmerLigaAsync: function(lids, y) {
    const s = this._teilnehmerLiga(lids, y);
    if (s) return Promise.resolve(s);
    return ((this._ewSt && this._ewSt.prom) || Promise.resolve()).then(() => this._teilnehmerLiga(lids, y) || new Set(), () => new Set());
},
// Pokal-Feld ('p' DFB-Pokal, 'a' Amateurpokal) der laufenden Saison (hIdx null) oder einer history-Saison
_teilnehmerCup: function(key, hIdx) {
    const src = hIdx == null ? Engine : (Engine.history || [])[hIdx];
    const P = src && (key === 'a' ? src.amateurpokal : src.pokal);
    if (!P || !P.rounds) return null;
    const out = new Set();
    (P.rounds[0]?.matches || []).forEach(m => { out.add(m.hId); out.add(m.aId); });
    (P.byes || []).forEach(id => out.add(id));
    return out;
},
// Legende zur Hervorhebung: farbiges Kästchen + „Teilnehmer 1987/88“
_aktLegende: function(y) {
    return `<span class="akt-leg" title="Farbig hinterlegt: Teilnehmer dieser Saison"><i></i>Teilnehmer ${y || Engine.getFormattedSeason()}</span>`;
},
// Klick auf eine Saison der Siegerliste: Liga → Abschlusstabelle dieser Saison (wie im Steckbrief)
_siegerSaisonGo: function(lid, y) {
    this._sbSaisonGo(lid, y === Engine.getFormattedSeason() ? '' : y);
},

_renderSiegerliste: function(lid) {
    const sort = this._siegerSort || 'desc';
    // Titel-Rangliste DAUERHAFT aus den Summen (ewige.titles) – synchron, sofort sichtbar
    const ewige = (Engine.archive && Engine.archive.ewige && Engine.archive.ewige[lid]) || {};
    const top = Object.entries(ewige).map(([id, e]) => ({
            id, count: e.titles || 0,
            name: (Engine.teams[id] || GAME_DATA.teams[id] || {}).name || e.name,
            thumb: (Engine.teams[id] || GAME_DATA.teams[id] || {}).thumb || null
        })).filter(t => t.count > 0).sort((a, b) => b.count - a.count).slice(0, 7);
    const teil = this._teilnehmerLiga([lid], this._navSaison());   // Archiv lädt noch → null, die Chronik zieht nach
    const rankHtml = top.map((v, i) => `<div class="${teil && teil.has(v.id) ? 'akt-row' : ''}" style="display:flex;align-items:center;gap:6px;padding:3px 0;font-size:12px;">
        <span style="opacity:0.4;width:14px;text-align:right;flex-shrink:0;">${i+1}.</span>
        ${v.thumb?`<img src="${v.thumb}" width="16" height="16" style="object-fit:contain;flex-shrink:0;">`:'<i style="width:16px;flex-shrink:0"></i>'}
        <span onclick="App.showSteckbrief('${v.id}')" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${v.name}</span>
        <span style="color:var(--c-gold);font-weight:bold;flex-shrink:0;">${v.count}×</span>
    </div>`).join('') || '<div style="opacity:0.4;font-size:11px">–</div>';

    const sortBtn = `<button onclick="App._toggleSiegerSort()" class="btn" style="padding:3px 10px;font-size:12px;">${sort === 'desc' ? '▼ Neueste zuerst' : '▲ Älteste zuerst'}</button>`;
    const header = `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);"><span id="sieger-count" style="opacity:0.5;font-size:12px;">…</span>${this._aktLegende(this._navSaison())}<div style="flex:1;"></div>${sortBtn}</div>`;

    // Volle Meister-Chronik async aus IndexedDB (Fallback: gekappte Archiv-Chronik) → _fillSiegerChronik nach Insert
    return header + `<div class="statcols rel-view sg-view">
        <div class="statcols-main"><table><thead><tr><th>Saison</th><th>Sieger</th></tr></thead><tbody id="sieger-chron"><tr><td colspan="2" style="opacity:0.5;padding:12px">Chronik lädt…</td></tr></tbody></table></div>
        <div class="statcols-side">
            <div style="font-size:10px;opacity:0.4;letter-spacing:1px;margin-bottom:8px;">RANGLISTE</div>
            ${rankHtml}
        </div>
    </div>`;
},

// Füllt die Sieger-Chronik async aus IndexedDB (volle Chronik); Fallback: gekappte Engine.archive-Chronik
_fillSiegerChronik: function(lid) {
    const tb = document.getElementById('sieger-chron');
    if (!tb) return;
    const sort = this._siegerSort || 'desc';
    const render = (champs, teil) => {
        if (document.getElementById('sieger-chron') !== tb) return; // Ansicht inzwischen gewechselt
        teil = teil || new Set();
        if (!champs || !champs.length) champs = (Engine.archive && Engine.archive.champions && Engine.archive.champions[lid]) || [];
        const entries = champs.map(c => { const live = Engine.teams[c.id] || GAME_DATA.teams[c.id]; return { season: c.y, id: c.id, name: this._histClubName(c.id, c.y) || live?.name || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[c.id]) || c.id, thumb: live?.thumb || GAME_DATA.teams[c.id]?.thumb || null, st: this._staffelOf(lid, c.y, c.id),
            auf: this._aufstiegAusgang ? this._aufstiegAusgang(c.id, c.y, lid) : null }; });
        if (Engine.currentMatchday >= Engine.totalMatchdays) {
            const champ = Object.values(Engine.teams).find(t => t.leagueId === lid && t.rank === 1);
            const cur = Engine.getFormattedSeason();
            if (champ && !entries.some(e => e.season === cur)) entries.push({ season: cur, id: champ.id, name: champ.name, thumb: champ.thumb || GAME_DATA.teams[champ.id]?.thumb || null });
        }
        const yr = s => parseInt((s || '').split('/')[0]) || 0;
        entries.sort((a, b) => sort === 'desc' ? yr(b.season) - yr(a.season) : yr(a.season) - yr(b.season));
        const cnt = document.getElementById('sieger-count'); if (cnt) cnt.textContent = entries.length + ' Einträge';
        tb.innerHTML = entries.length
            ? entries.map(e => `<tr${teil.has(e.id) ? ' class="akt"' : ''}><td class="sg-saison" onclick="App._siegerSaisonGo('${lid}','${e.season}')" title="Abschlusstabelle ${e.season}">${e.season}</td><td style="display:flex;align-items:center;gap:8px;">${e.thumb?`<img src="${e.thumb}" class="wp-s" loading="lazy">`:'<i class="wp-s"></i>'}<span onclick="App.showSteckbrief('${e.id}')" style="cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${e.name}</span>${e.st ? `<span style="color:var(--muted);font-size:11px">${e.st}</span>` : ''}${e.auf ? `<span style="color:${e.auf.farbe};font-size:11px;white-space:nowrap;margin-left:auto;padding-left:8px"${e.auf.tip ? ` title="${e.auf.tip.replace(/"/g, '&quot;')}"` : ''}>${e.auf.txt}${e.auf.tip ? ' <span style="opacity:0.6">ℹ</span>' : ''}</span>` : ''}</td></tr>`).join('')
            : '<tr><td colspan="2" style="opacity:0.5;padding:12px">Keine Daten</td></tr>';
    };
    const teilP = this._teilnehmerLigaAsync([lid], this._navSaison());
    const champP = typeof IDBStore !== 'undefined' ? IDBStore.getChampions(lid).catch(() => null) : Promise.resolve(null);
    Promise.all([champP, teilP]).then(([c, t]) => render(c, t), () => render(null, null));
},

// ── Staffelzuordnung: wo die Realität ab 2026/27 abweicht ────────────────────────────────────
// Der Spielstand bildet den Stand 2025/26 ab. Danach haben die Verbände neu geschnitten, und zwar
// beide Male nach demselben Motiv: kürzere Fahrten. Das wird hier NICHT nachgezogen – Staffeln
// jährlich umzubauen hieße, der Realität dauerhaft hinterherzulaufen, und würde die eigene
// Historie (ewige Tabelle, Karriere, Archiv) bei jedem Schnitt entwerten. Stattdessen ein
// sichtbarer Hinweis an der Liga, damit der Unterschied erklärt und nicht als Fehler gelesen wird.
//   * Niederrhein: die beiden Landesliga-Staffeln werden ab 26/27 anders geteilt (bis 25/26
//     Nord gegen Süd, danach West gegen Ost). Beide Quellen hatten recht – nur für andere Saisons.
//   * Südwest: einzelne Vereine wechseln den Fußballkreis (u.a. Freinsheim, Stetten, Eisenberg,
//     Queichhambach) – die frühere Starrheit der SWFV-Einteilung wird aufgeweicht.
// Hamburg plant ebenfalls einen kompletten Umbau; sobald der steht, kommt er hier dazu.
STAFFEL_ABWEICHUNG: {
    ids: {
        '6-27': 'nr', '6-28': 'nr',
        '7-1': 'sw', '7-2': 'sw', '8-1': 'sw', '8-2': 'sw', '8-3': 'sw', '8-4': 'sw'
    },
    txt: {
        nr: 'Der Niederrhein teilt seine beiden Landesliga-Staffeln ab 2026/27 anders auf (West/Ost statt Nord/Süd).',
        sw: 'Im Südwesten wechseln ab 2026/27 einzelne Vereine den Fußballkreis (u.&nbsp;a. Freinsheim, Stetten, Eisenberg, Queichhambach).'
    }
},

// Kurzform für den Steckbrief: ein ℹ hinter den Regionen-Chips, Text im title-Tooltip.
// Bewusst an der AKTUELLEN Liga festgemacht, nicht an regions[]: das Regionslabel („Rheinhessen“,
// „Niederrhein 1“) trägt jeder Verein des Gebiets bis hinauf zur Bundesliga – über regions[] hinge
// der Hinweis auch an Mainz 05, wo die Bezirkszuordnung nichts bedeutet. Er gehört dorthin, wo die
// Staffeleinteilung den Verein wirklich betrifft.
_staffelHinweisKurz: function(lid) {
    const k = this.STAFFEL_ABWEICHUNG.ids[lid];
    if (!k) return '';
    const txt = this.STAFFEL_ABWEICHUNG.txt[k].replace(/&nbsp;/g, ' ').replace(/"/g, '&quot;');
    return ` <span title="${txt} Grund ist die bessere Logistik. Diese Simulation bleibt beim Stand 2025/26." style="font-size:11px;color:var(--muted);cursor:help">ℹ ab 26/27 real anders</span>`;
},

// Hinweiszeile für eine Liga, deren reale Staffelzuordnung ab 26/27 abweicht – sonst ''.
_staffelHinweis: function(lid) {
    const k = this.STAFFEL_ABWEICHUNG.ids[lid];
    if (!k) return '';
    // Einzeilig zugeklappt (fiel mobil sofort ins Auge); Einzelheiten erst auf Antippen.
    return `<details style="padding:4px 15px;background:var(--panel-3);border-bottom:1px solid var(--border);font-size:11px;color:var(--muted);line-height:1.45">
        <summary style="cursor:pointer">ℹ Ab 26/27 real anders eingeteilt – hier Stand 2025/26</summary>
        <div style="padding:3px 0 2px">${this.STAFFEL_ABWEICHUNG.txt[k]} Grund ist die bessere Logistik (kürzere Fahrten). Die Einteilung wird bewusst nicht jedes Jahr nachgezogen.</div>
    </details>`;
},

// Staffel-Paare, die zusätzlich eine GEMEINSAME ewige Tabelle bekommen. Gedacht für Staffeln, die
// rein per Auslosung getrennt sind (Berlin 7-8/7-9) – dort ist die Staffel-Zugehörigkeit sportlich
// bedeutungslos, die Einzeltabellen zerreißen die Historie eines Vereins ohne Aussagewert.
// Geo-getrennte Staffeln stehen bewusst NICHT hier: dort ist die Staffel eine echte Region.
EWIGE_COMBI: [
    { ids: ['7-8', '7-9'], name: 'Landesliga Berlin (gesamt)', label: 'Ewige (gesamt)' }
],

// Gehört diese Liga zu einer Combi-Gruppe? → Eintrag oder null
_ewigeCombiFor: function(lid) {
    return this.EWIGE_COMBI.find(c => c.ids.includes(lid)) || null;
},

// Aufstiegsrunde zur Regionalliga im Archiv: betrifft sie diese Liga (Ziel oder Herkunft eines Teilnehmers)?
_rundeVon: function(e, lid) { return !!e.runde && (e.runde.ziel === lid || e.runde.tab.some(x => x.l === lid)); },
// Tabelle und Spiele einer Aufstiegsrunde (Spielfeed, Relegations-Ansicht, Berichte). R = { tab, auf|null, ziel, direkt? }, spiele = [{ kopf, sp:
// Solange die Runde läuft (auf = null), sind die ersten R.plaetze Ränge als Aufstiegsplätze markiert, entschieden tragen die Aufsteiger ▲ (Nutzer 29.12.2026)
// [{ h, a, erg, live, w }] }] – fehlt erg, steht das Spiel noch aus. Namen schrumpfen mit …, die Punkte bleiben immer sichtbar
_rundeHtml: function(R, spiele, y) {
    const T = id => Engine.teams[id] || GAME_DATA.teams[id] || {}, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const nm = id => esc((y && this._histClubName(id, y)) || T(id).name || id), wp = id => T(id).thumb ? `<img src="${T(id).thumb}" alt="" loading="lazy">` : '<i></i>';
    const v = (id, c) => `<span class="rd-t ${c || ''}" onclick="event.stopPropagation();App.showSteckbrief('${id}')">${wp(id)}<span class="rd-n">${nm(id)}</span></span>`;
    const auf = R.auf || [], direkt = (R.direkt || []).filter(x => x.id);
    return `<div class="rd"><div class="rd-tab">${R.tab.map((x, i) => `<div class="rd-z${auf.includes(x.id) ? ' rd-auf' : !R.auf && i < (R.plaetze || 0) ? ' rd-platz' : ''}"><span>${i + 1}.${auf.includes(x.id) ? '<i class="rd-pf" title="steigt auf">▲</i>' : ''}</span>${v(x.id)}<small>${esc(this._ligaShort(x.l))}</small><span>${x.gf}:${x.ga}</span><b>${x.pts}</b></div>`).join('')}</div>`
        + `<div class="rd-sp">${spiele.map(s => `<div class="rd-k"${s.t ? ` data-ko="${s.t}"` : ''}>${s.kopf}</div>${s.sp.map(m => `<div class="rd-m">${v(m.h, 'rd-h')}<b${m.live ? ' class="rd-live"' : ''}>${m.erg || '–:–'}</b>${v(m.a)}</div>`).join('')}`).join('')}</div>`
        + (R.auf ? `<div class="rd-fuss">▲ ${auf.map(nm).join(', ') || '–'}${direkt.length ? ` · direkt: ${direkt.map(x => nm(x.id)).join(', ')}` : ''}</div>` : '') + '</div>';
},
_rundeArchHtml: function(R, y) {
    return this._rundeHtml(R, [0, 1, 2].map(r => ({ kopf: `${r + 1}. Spieltag`, sp: R.sp.filter(m => m.r === r).map(m => ({ h: m.h, a: m.a, erg: `${m.s1}:${m.s2}` })) })).filter(s => s.sp.length), y);
},

// Hat diese Liga archivierte Relegationsdaten (als Teilnehmer-Herkunft)? → Tab-Button anzeigen
_leagueHasRelegation: function(lid) {
    const rel = (Engine.archive && Engine.archive.relegation) || [];
    return rel.some(snap => snap.results.some(e => e.lH === lid || e.lA === lid || e.lW === lid || this._rundeVon(e, lid)));
},

// Kompaktes Liga-Kürzel (für enge Labels, z.B. mobile Relegations-Ansicht):
// Top-Ligen → 1./2. BL, 3. L; sonst LEAGUE_SHORT bzw. NAV_GROUP_TAGS-Präfix (Regionalliga→RL …)
_ligaShort: function(lid) {
    if (!lid) return '–';
    if (lid === '1') return '1. BL';
    if (lid === '2') return '2. BL';
    if (lid === '3') return '3. L';
    if (this._kurzMap()[lid]) return this._kurzMap()[lid];
    const nm = (GAME_DATA.leagues[lid] || {}).name || lid;
    const first = nm.split(' ')[0];
    if (this.NAV_GROUP_TAGS && this.NAV_GROUP_TAGS[first]) return nm.replace(first, this.NAV_GROUP_TAGS[first]);
    return nm;
},

// Sonderfälle, wo die "letztes Wort = Stadt"-Heuristik scheitert oder die Stadt mehrdeutig ist
_TEAM_SHORT_OVERRIDE: {
    '1. FC Union Berlin': 'Union', 'Hertha BSC': 'Hertha', 'FC Bayern München': 'Bayern',
    'TSV 1860 München': '1860', 'Hamburger SV': 'Hamburg',
    'Borussia Mönchengladbach': "M'Gladbach", 'FC St. Pauli': 'St. Pauli',
    '1. FC Kaiserslautern': "K'lautern", 'Wuppertaler SV': 'Wuppertal',
    // Spielgemeinschaften: die Heuristik nimmt sonst nur das letzte Wort ("Bann",
    // "Wilmenrod", "Stadtfeld") und macht aus drei Orten einen einzigen falschen.
    'SG Oberarnbach/Obernheim-Kirchenarnbach/Bann': 'SG Oberarnbach/Ob.-Ki./Bann',
    'SG Westerburg/Gemünden/Wilmenrod': 'SG WGW',
    'SG Wallenborn/Neunkirchen/Stadtfeld': 'SG WNS',
},
// Generische Vereins-Präfixe/-Kürzel: dürfen NIE allein als Kürzel stehen (z.B. "Wuppertaler SV" → nicht "SV")
_TEAM_SHORT_GENERIC: /^(FC|FSV|SV|SC|SG|TSV|TSG|VfL|VfB|VfR|SSV|MSV|KFC|DSC|BSG|BFC|ETB|SpVgg|FV|BC|TV|TS|AK|IF)$/i,
// Gründungsjahr/Nummer am Namensende – auch als Doppeljahr aus einer Fusion: "04/19", "1911/20", "46/49"
_TEAM_SHORT_YEAR: /^\d{1,4}([\/\-]\d{1,4})?\.?$/,
// Kürzel, die mit einem Städter-Adjektiv zum Initial-Kürzel verschmelzen (Dresdner SC → DSC)
_TEAM_SHORT_INITIALS: /^(FC|SC|SV|FV|BC|TV|TS|AK)$/i,
// Ortsteile, die vor dem Ortsnamen stehen und mit ihm zusammengehören ("Bad Homburg", "St. Tönis")
_TEAM_SHORT_KEEP_PREV: /^(St\.?|Sankt|Bad|Neu|Alt|Groß|Klein)$/i,
// Kurzer Teamname für enge Labels: Stadt/Kurzform. Reihenfolge: Reserve-Suffix (II/III/U..) abtrennen →
// _TEAM_SHORT_OVERRIDE des Hauptvereins (so erbt "Bayern II") → Gründungsjahre hinten weg → klassisches
// Initial-Kürzel "<Städter>er FC/SC/SV/FV/BC/TV/TS/AK" → Initialen (Dresdner SC→DSC, Berliner AK→BAK) →
// sonst letztes Wort, wobei generische Kürzel (FC/SV/SC…) am Ende entfernt werden und ein
// zusammengehöriger Vorsatz ("Bad", "St.") mitkommt. Optionaler `name` = tatsächlich angezeigter
// (Era-/Archiv-/hist_-)Name → kürzt DIESEN, nicht zwingend den modernen.
_teamShort: function(id, name) {
    let nm = name || (GAME_DATA.teams[id] || (typeof Engine !== 'undefined' && Engine.teams && Engine.teams[id]) || {}).name
        || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[id]) || id;
    let suffix = '';
    const rm = nm.match(/\s+(II|III|IV|U\d+|Amateure|Am\.)$/);   // Reserve-Suffix separat halten, Amateure kurz als Am.
    if (rm) { suffix = ' ' + (rm[1] === 'Amateure' ? 'Am.' : rm[1]); nm = nm.slice(0, rm.index); }
    if (this._TEAM_SHORT_OVERRIDE[nm]) return this._TEAM_SHORT_OVERRIDE[nm] + suffix;
    const tok = nm.split(' ');
    // Gründungsjahre ZUERST abwerfen – erst dann steht "Würzburger FV 04" als "Würzburger FV" da und
    // das Initial-Kürzel greift. Andersherum blieb "04/19" von "Germania Ratingen 04/19" als Name stehen.
    while (tok.length > 1 && this._TEAM_SHORT_YEAR.test(tok[tok.length - 1])) tok.pop();
    // Klassisches Initial-Kürzel: genau "<Städter-Adjektiv>er <FC|SC|SV|…>" (DSC, KSC, CFC, ETV, BAK)
    if (tok.length === 2 && /er$/.test(tok[0]) && this._TEAM_SHORT_INITIALS.test(tok[1]))
        return tok[0][0].toUpperCase() + tok[1].toUpperCase() + suffix;
    // sonst: generische Kürzel (SV/SC/FC…) am Ende abwerfen, letztes Wort nehmen
    while (tok.length > 1 && this._TEAM_SHORT_GENERIC.test(tok[tok.length - 1])) tok.pop();
    let out = tok[tok.length - 1] || nm;
    if (tok.length > 1 && this._TEAM_SHORT_KEEP_PREV.test(tok[tok.length - 2])) out = tok[tok.length - 2] + ' ' + out;
    return out + suffix;
},

// Vereinsvorsatz am Namensanfang: traegt keine Identitaet ("SV Eintracht Trier" -> "Eintracht Trier").
// Bewusst NICHT drin: Beinamen wie Borussia/Eintracht/Viktoria/Concordia - die sind der Verein.
_TEAM_SHORT_VORSATZ: /^(\d+\.|FC|FSV|SV|SC|SG|SpVgg|SpVg|SpFr|SF|Sportfreunde|TSV|TSG|TuS|TuRa|TV|TS|VfL|VfB|VfR|SSV|MSV|KFC|BSG|BFC|ETB|FV|BC|AK|DJK|MTV|FSG|SpG|JSG|LSV|BSV|PSV|ASV|USV|HSV|SSC|RSV|VSG|SVG)$/i,
// Rumpfname = Zeitungsform: voller Name ohne Vereinsvorsatz vorn und ohne Gruendungsjahr/generisches
// Kuerzel hinten. Die MITTLERE Stufe zwischen vollem Namen und _teamShort - sie behaelt die Identitaet
// ("Grafschafter" statt "GSV", "Eintracht Trier" statt "Trier", "Tennis Borussia Berlin" statt "Berlin"),
// waehrend _teamShort auf ein einziges Wort eindampft. Reserve-Suffix (II/U19) bleibt erhalten.
_teamRumpf: function(nm) {
    let suffix = '';
    const rm = nm.match(/\s+(II|III|IV|U\d+|Amateure|Am\.)$/);
    if (rm) { suffix = ' ' + (rm[1] === 'Amateure' ? 'Am.' : rm[1]); nm = nm.slice(0, rm.index); }
    const tok = nm.split(' ');
    while (tok.length > 1 && this._TEAM_SHORT_VORSATZ.test(tok[0])) tok.shift();
    // Fusions-Doppeljahr vorn ("Sportfreunde 97/30 Lowick") ist nie Identitaet und darf weg. Ein
    // EINFACHES Jahr vorn muss bleiben - sonst wuerde aus "TSV 1860 Muenchen" ein blosses "Muenchen".
    while (tok.length > 1 && /^\d{1,4}[\/-]\d{1,4}\.?$/.test(tok[0])) tok.shift();
    while (tok.length > 1 && this._TEAM_SHORT_YEAR.test(tok[tok.length - 1])) tok.pop();
    while (tok.length > 1 && this._TEAM_SHORT_GENERIC.test(tok[tok.length - 1])) tok.pop();
    while (tok.length > 1 && /^(von|vom|am|an|der|zu|in)$/i.test(tok[tok.length - 1])) tok.pop();
    return tok.join(' ') + suffix;
},

// Attribut-Escape (data-full/data-short der Namensspalte)
_attr: function(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); },

// Einen Text so weit kuerzen, dass er in frei px passt; setzt s.textContent und liefert das Gezeigte.
// Gekuerzt wird zeichenweise mit angehaengtem …, weil die CSS-Ellipsis der ZELLE stattdessen die Staerke
// in Klammern abschneiden wuerde ("Wesel-Lackhausen (…"). Das Reserve-Kuerzel (II/U19) bleibt aussen vor
// - ohne es waere die Zeile falsch, gekuerzt wird nur der Name davor ("Steinbach-Haig… II").
_fitText: function(s, txt, frei) {
    s.textContent = txt;
    if (s.getBoundingClientRect().width <= frei) return txt;
    const sm = txt.match(/\s(II|III|IV|U\d+|Am\.)$/), suf = sm ? sm[0] : '';
    const basis = suf ? txt.slice(0, -suf.length) : txt;
    let t = basis;
    while (t.length > 4 && s.getBoundingClientRect().width > frei) {
        t = t.slice(0, -1).trimEnd();
        s.textContent = t + '…' + suf;
    }
    // Bleibt hinter dem letzten Trenner nur ein Stummel (< 3 Zeichen), sieht "Höhr-G…" schlechter
    // aus als "Höhr-…" – der Stummel fliegt, TRENNER UND Auslassungspunkte bleiben. Beides trägt
    // Bedeutung: "Höhr-Grenzhaus…" ist ein angeschnittenes Wort, "Hallbergmoos-…" ein fehlender
    // zweiter Ortsteil – ohne den Trenner sehen beide gleich aus, ohne … läse sich
    // "Fürfeld/Neu" wie ein vollständiger Vereinsname.
    const stummel = t.match(/^(.+)([\/-])[^\/-]{0,2}$/);
    if (stummel && t !== basis) s.textContent = stummel[1] + stummel[2] + '…' + suf;
    return s.textContent;
},

// Namensspalte adaptiv, vier Stufen – jede erst, wenn die vorige nicht passt:
//   1. voller Name
//   2. kuratiertes Kürzel aus _TEAM_SHORT_OVERRIDE (Bayern, M'Gladbach…), falls es eins gibt
//   3./4. Rumpfname (_teamRumpf) UND Kurzname (_teamShort), beide auf die Breite gekürzt – gezeigt
//      wird der mit mehr Zeichen. Der Rumpf gewinnt fast immer, und genau darum geht es: der Sprung
//      vom vollen Namen direkt auf _teamShort verschenkte bei 214 von 339 Zellen über 30 px und machte
//      aus sechs Berliner Vereinen sechsmal "Berlin". Wo _teamShort klüger ist als blindes Kürzen
//      ("TSV Steinbach-Haiger II" → "Steinbach-Haiger II"), gewinnt es die Zeichenzahl von selbst.
// Messung über die NATÜRLICHE Breite des Namens-Spans (getBoundingClientRect – unbeeinflusst vom
// Ellipsis-Clipping des td, anders als td.scrollWidth) gegen den freien Platz (Zellen-Innenbreite
// minus Badges/Stärke). Breitengesteuert → Mobil, Rotation UND Spalten-Ziehen.
// Idempotent (setzt erst auf voll zurück); läuft nach jedem Render + bei Resize + live beim Ziehen.
// Verbleib der Ewigen Tabelle: Ligen ausgeschrieben, nur ohne Platz das Kürzel (Sheet 24.10.2026, wie _fitTeamNames).
// Eine Spalte wächst mit ihrem Inhalt – „kein Platz“ heißt hier: die Tabelle wird breiter als ihr Rahmen. Dann für
// die ganze Spalte das Kürzel (einheitlich lesbar), sonst überall der volle Name.
_fitVerbleib: function() {
    const tab = document.getElementById('ew-tab'), links = tab ? [...tab.querySelectorAll('a.ew-vb-go[data-full]')] : [];
    if (!links.length) return;
    const setze = k => links.forEach(a => { const t = a.getAttribute(k); if (a.textContent !== t) a.textContent = t; });
    setze('data-full');
    const rahmen = tab.parentElement;
    if (rahmen && tab.getBoundingClientRect().width > rahmen.clientWidth + 1) setze('data-short');
},
_fitTeamNames: function() {
    // Handy: ragt die Ligatabelle über den Rand, gibt die Namensspalte genau so viel nach (mindestens 78px bleiben) – die Namen kürzt der Code
    // darunter, die Info-Spalte bleibt lesbar (Nutzer 30.12.2026)
    if (window.matchMedia && window.matchMedia('(max-width:768px), (pointer:coarse)').matches) document.querySelectorAll('table.ltab').forEach(T => {
        const z = T.querySelectorAll('td.tm, th:nth-child(3)'), P = T.parentElement; if (!z.length || !P) return;
        z.forEach(x => x.style.maxWidth = '');
        const td = T.querySelector('td.tm'), cs = td && getComputedStyle(td), rand = cs && cs.boxSizing !== 'border-box' ? parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) : 0;
        for (let i = 0, w = td ? td.getBoundingClientRect().width - rand : 0; i < 3 && w > 78; i++) {   // die übrigen Spalten rücken nach, deshalb nachmessen
            const zuviel = P.scrollWidth - P.clientWidth; if (zuviel <= 0) break;
            w = Math.max(78, Math.floor(w) - zuviel); z.forEach(x => x.style.maxWidth = w + 'px');
        }
    });
    document.querySelectorAll('.ltab td.tm, #ew-tab td.tm, #ap-ew td.tm').forEach(td => {
        const s = td.querySelector('.tmn'); if (!s) return;
        // full === short (einwortige Vereinsnamen) darf NICHT aussteigen – die Kürzung unten
        // greift auch dort, sonst frisst die Zell-Ellipsis die Stärke in Klammern.
        const full = s.getAttribute('data-full'), short = s.getAttribute('data-short') || full;
        if (!full) return;
        if (s.textContent !== full) s.textContent = full;          // erst vollen Namen versuchen
        const cs = getComputedStyle(td);
        const innerW = td.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
        let othersW = 0;                                           // Platz von Badges + Stärke-Wert; .strf-txt steht am Handy in eigener Zeile (block)
        for (const c of td.children) if (c !== s && getComputedStyle(c).display !== 'block') othersW += c.getBoundingClientRect().width;
        const frei = innerW - othersW - 2;
        if (s.getBoundingClientRect().width <= frei) return;
        // Handgepflegtes Kürzel schlägt jede Rechnung – aber nur, wenn es ganz passt.
        // Amateure (damaliger Name, Nutzer 11.10.2026) zuerst nur zu "Am." kuerzen - der Rest des Namens bleibt ganz
        if (/\sAmateure$/.test(full)) { const am = full.replace(/\sAmateure$/, ' Am.'); s.textContent = am; if (s.getBoundingClientRect().width <= frei) return; }
        const rs = full.match(/\s(II|III|IV|U\d+|Amateure)$/);
        if (this._TEAM_SHORT_OVERRIDE[rs ? full.slice(0, rs.index) : full]
            && this._fitText(s, short, frei) === short) return;
        const a = this._fitText(s, this._teamRumpf(full), frei);
        const b = this._fitText(s, short, frei);
        const zeichen = x => x.replace(/…/g, '').length;
        s.textContent = zeichen(a) >= zeichen(b) ? a : b;
    });
},

// Waagerechter Touch-Schieberegler der Ewigen Tabelle (Nutzer 12.11.2026: „trotz touchscreen ein schieberegler in den spalten“).
// Android zeigt den Scrollbalken von #content nur an, anfassen lässt er sich nicht (wie bei der Ligenliste, _initSbTouchRegler).
// Der Regler klebt unten links in #content (sticky in beiden Achsen), ist so breit wie der sichtbare Bereich und scrollt
// #content proportional; Tippen auf die Schiene springt dorthin. Nur Touch, nur wenn die Tabelle breiter ist als der Bildschirm.
_ewRegler: function(tabId) {   // tabId: Standard 'ew-tab', Amateurpokal 'ap-ew'
    const c = document.getElementById('content'), tab = document.getElementById(tabId || 'ew-tab');
    if (!c || !tab || !window.matchMedia || !window.matchMedia('(pointer: coarse)').matches) return;
    if (c.scrollWidth - c.clientWidth < 8) return;
    const r = document.createElement('div');
    r.id = 'ew-regler'; r.setAttribute('aria-hidden', 'true'); r.innerHTML = '<i></i>';
    tab.insertAdjacentElement('afterend', r);
    const g = r.firstChild;
    const lage = () => {
        if (!r.isConnected) return;
        const max = c.scrollWidth - c.clientWidth;
        r.style.width = c.clientWidth + 'px';
        const gw = Math.max(36, r.clientWidth * c.clientWidth / c.scrollWidth);
        g.style.width = gw + 'px';
        g.style.transform = `translateX(${max > 0 ? (r.clientWidth - gw) * c.scrollLeft / max : 0}px)`;
    };
    let versatz = null;
    const zu = x => {
        const b = r.getBoundingClientRect(), gw = g.getBoundingClientRect().width;
        c.scrollLeft = Math.max(0, Math.min(1, (x - versatz - b.left) / (b.width - gw))) * (c.scrollWidth - c.clientWidth);
    };
    r.addEventListener('pointerdown', e => {
        const gb = g.getBoundingClientRect();
        versatz = (e.clientX >= gb.left && e.clientX <= gb.right) ? e.clientX - gb.left : gb.width / 2;   // Schiene: Griffmitte springt hin
        r.classList.add('aktiv'); r.setPointerCapture(e.pointerId); zu(e.clientX); e.preventDefault(); e.stopPropagation();
    });
    r.addEventListener('pointermove', e => { if (versatz !== null) { zu(e.clientX); e.preventDefault(); } });
    const ende = () => { versatz = null; r.classList.remove('aktiv'); };
    r.addEventListener('pointerup', ende); r.addEventListener('pointercancel', ende);
    if (!this._ewReglerBound) {                       // #content bleibt, der Regler wird bei jedem Render neu gebaut
        this._ewReglerBound = true;
        c.addEventListener('scroll', () => { if (App._ewReglerLage) App._ewReglerLage(); }, { passive: true });
        window.addEventListener('resize', () => { if (App._ewReglerLage) App._ewReglerLage(); });
    }
    this._ewReglerLage = lage;
    lage();
},

// BILANZ der Relegations-Ansicht aus derselben Chronik wie die Liste (Nutzer 24.12.2026: „die Regionalliga Nord hat 6x 1860 München“).
// Ein Verein zählt nur für die Liga, in der er in DIESER Saison spielte (lH/lA) – vorher standen auch die Gegner drin, dazu mit ihren
// Duellen aus allen Ligen (relStats; der Steckbrief zeigt sie weiter). Alte Aufstiegsduelle ohne bekannte Herkunftsliga tragen das
// Aufstiegsziel als Liga (_seedHistory): dort spielte der Verein gerade nicht, sie zählen hier nicht.
_relBilanzHtml: function(seasons, lid) {
    const B = {};
    const zaehl = (e, id, l) => { if (l !== lid || (e.zw === 2 && e.winnerId === id) || (e.aufstieg && l === e.lW)) return;
        const r = B[id] || (B[id] = { id, played: 0, won: 0, lost: 0 }); r.played++; e.winnerId === id ? r.won++ : r.lost++; };
    seasons.forEach(s => s.results.forEach(e => { if (e.hId && e.aId) { zaehl(e, e.hId, e.lH); zaehl(e, e.aId, e.lA); } }));
    const top = Object.values(B).sort((a, b) => b.played - a.played || b.won - a.won).slice(0, 8);
    return top.map((v, i) => {
        const nm = (Engine.teams[v.id] || GAME_DATA.teams[v.id] || {}).name
            || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[v.id])
            || (typeof AUFSTIEG_SEED !== 'undefined' && (AUFSTIEG_SEED.vereine || {})[v.id]) || v.id;
        const th = (Engine.teams[v.id] || GAME_DATA.teams[v.id] || {}).thumb;
        return `<div style="display:flex;align-items:center;gap:6px;padding:3px 0;font-size:12px;">
            <span style="opacity:0.4;width:14px;text-align:right;flex-shrink:0;">${i+1}.</span>
            ${th?`<img src="${th}" width="16" height="16" style="object-fit:contain;flex-shrink:0;">`:'<i style="width:16px;flex-shrink:0"></i>'}
            <span onclick="App.showSteckbrief('${v.id}')" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${nm}</span>
            <span style="flex-shrink:0;font-weight:bold;" title="${v.played} Teilnahmen: ${v.won} gewonnen / ${v.lost} verloren"><span style="color:var(--text)">${v.played}×</span> <span style="color:#4caf50;font-size:11px">${v.won}↑</span> <span style="color:#f44336;font-size:11px">${v.lost}↓</span></span>
        </div>`;
    }).join('') || '<div style="opacity:0.4;font-size:11px">–</div>';
},

// Relegations-Ansicht: Gerüst; Chronik und Bilanz füllt _fillRelegationChronik async aus IndexedDB
_renderRelegation: function(lid) {
    const sort = this._siegerSort || 'desc';
    const sortBtn = `<button onclick="App._toggleSiegerSort()" class="btn" style="padding:3px 10px;font-size:12px;">${sort === 'desc' ? '▼ Neueste zuerst' : '▲ Älteste zuerst'}</button>`;
    const header = `<div style="display:flex;align-items:center;gap:8px;padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);"><span id="rel-count" style="opacity:0.5;font-size:12px;">…</span><div style="flex:1;"></div>${sortBtn}</div>`;

    return header + `<div class="statcols rel-view">
        <div class="statcols-main" id="rel-chron"><div style="padding:12px;opacity:0.5">Chronik lädt…</div></div>
        <div class="statcols-side">
            <div style="font-size:10px;opacity:0.4;letter-spacing:1px;margin-bottom:8px;" title="Nur Vereine, die in der jeweiligen Saison in dieser Liga spielten, und nur ihre Duelle für diese Liga">BILANZ (ALL-TIME)</div>
            <div id="rel-bilanz"></div>
        </div>
    </div>`;
},

// Füllt die Relegations-Chronik async aus IndexedDB (volle Chronik); Fallback: gekappte Engine.archive-Chronik
_fillRelegationChronik: function(lid) {
    const el = document.getElementById('rel-chron');
    if (!el) return;
    const sort = this._siegerSort || 'desc';
    const mob = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width:768px), (pointer:coarse)').matches;
    // Era-echter Name (historische Relegationen: z.B. „Bayer 05 Uerdingen" 1982/83 statt „KFC Uerdingen 05");
    // Kurzname mobil aus DIESEM Namen abgeleitet. Fallback moderner Name → HISTORIC_CLUBS → id.
    const nameOf = (id, y) => {
        const nm = this._histClubName(id, y) || (Engine.teams[id] || GAME_DATA.teams[id] || {}).name
            || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[id])
            || (typeof AUFSTIEG_SEED !== 'undefined' && (AUFSTIEG_SEED.vereine || {})[id]) || id;
        return mob ? this._teamShort(id, nm) : nm;
    };
    const ligaOf = l => l ? this._ligaShort(l) : '';   // Aufstiegsduelle kennen die abgebende Liga nicht
    const yr = s => parseInt((s || '').split('/')[0]) || 0;
    const team = (id, l, y, cls) => {
        const thumb = (Engine.teams[id] || GAME_DATA.teams[id] || {}).thumb, liga = ligaOf(l);
        return `<span class="rel-t ${cls}" onclick="App.showSteckbrief('${id}')">${thumb ? `<img src="${thumb}" alt="">` : '<i></i>'}<span class="rel-n">${nameOf(id, y)}</span>${liga ? `<span class="rel-l">${liga}</span>` : ''}</span>`;
    };
    const render = (rel) => {
        if (document.getElementById('rel-chron') !== el) return; // Ansicht inzwischen gewechselt
        if (!rel || !rel.length) rel = (Engine.archive && Engine.archive.relegation) || [];
        const seasons = rel
            .map(snap => ({ y: snap.y, results: (snap.results || []).filter(e => e.lH === lid || e.lA === lid || e.lW === lid || this._rundeVon(e, lid)) }))
            .filter(s => s.results.length)
            .sort((a, b) => sort === 'desc' ? yr(b.y) - yr(a.y) : yr(a.y) - yr(b.y));
        const cnt = document.getElementById('rel-count'); if (cnt) cnt.textContent = seasons.length + ' Saison' + (seasons.length === 1 ? '' : 's') + ' mit Relegation';
        const bil = document.getElementById('rel-bilanz'); if (bil) bil.innerHTML = this._relBilanzHtml(seasons, lid);
        if (!seasons.length) { el.innerHTML = '<div style="padding:20px;opacity:0.5;">Noch keine Relegationsdaten (greift ab dieser Version prospektiv).</div>'; return; }
        // Aufbau wie die Spielliste: Heim | Ergebnis | Gast, Gesamtstand groß, Hin-/Rückspiel und Elfmeterschießen klein darunter
        const body = seasons.map(s => `<div class="rel-s"><div class="rel-y">${s.y}</div><div class="rel-ds">${s.results.map(e => {
            const win = e.winnerId;
            if (e.runde) return `<div class="rel-rd"><div class="rel-rdk">${e.match}</div>${this._rundeArchHtml(e.runde, s.y)}</div>`;
            if (!e.hId || !e.aId) return `<div class="rel-d">${team(win, e.lW, s.y, 'rel-h rel-auf')}<span class="rel-e rel-auf">▲</span><span class="rel-dir">${(e.result || e.match || '').replace(/^▲\s*/, '')}</span></div>`;
            const her = l => e.aufstieg && l === e.lW ? '' : l;   // Herkunftsliga unbekannt: dort steht das Aufstiegsziel (_seedHistory)
            const m = (e.result || '').match(/^\s*(\d+:\d+)\s*(.*)$/);
            return `<div class="rel-d">${team(e.hId, her(e.lH), s.y, 'rel-h' + (win === e.hId ? ' rel-w' : ''))}<span class="rel-e"><b>${m ? m[1] : e.result || '–'}</b>${m && m[2] ? `<small>${m[2]}</small>` : ''}</span>${team(e.aId, her(e.lA), s.y, win === e.aId ? 'rel-w' : '')}</div>`;
        }).join('')}</div></div>`).join('');
        el.innerHTML = body;
    };
    if (typeof IDBStore !== 'undefined') IDBStore.getRelegation().then(render).catch(() => render(null));
    else render(null);
},

// Read-only Abschlusstabelle einer archivierten Saison (aus IndexedDB season_tables).
// Punkte epochenecht: bis 1994/95 = 2-Punkte (2*s+u), ab 1995/96 = 3-Punkte (3*s+u). Sortierung = hist. rank.
// Era-Vereinsname für eine archivierte Saison (aus HISTORIC_NAMES), sonst null → heutiger Name.
// Vergleich über das Saison-Startjahr (y und from/to sind "YYYY/YY").
_histClubName: function(id, y) {
    if (typeof HISTORIC_NAMES === 'undefined' || !HISTORIC_NAMES[id]) return null;
    const sy = parseInt((y || '').split('/')[0]) || 0;
    for (const e of HISTORIC_NAMES[id]) {
        const from = e.from ? (parseInt(e.from.split('/')[0]) || 0) : -Infinity;
        const to   = e.to   ? (parseInt(e.to.split('/')[0])   || 0) : Infinity;
        if (sy >= from && sy <= to) return e.name;
    }
    return null;
},

// Heutiger Name eines historischen Vereins (Name seiner letzten Saison, HIST_EXT.letzter), sonst Grundname, sonst null – für Steckbrief,
// Suche, Rekorde, Pokal-Historie. NICHT für Saisonansichten: dort ist der Grundname der Name aller Saisons ohne Zeitnamen (Nutzer 14.11.2026)
_histHeute: function(id) {
    return (typeof HIST_EXT !== 'undefined' && HIST_EXT.letzter && HIST_EXT.letzter[id]) || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[id]) || null;
},
// Name eines Vereins in einer Archivsaison, wie die Tabelle ihn zeigt (damaliger Name, sonst heutiger)
_archClubName: function(id, y) {
    return this._histClubName(id, y) || (Engine.teams[id] || GAME_DATA.teams[id] || {}).name
        || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[id]) || id;
},
// Steht der Verein in dieser Saison in einer Tabelle der Historie? (ohne entpackte Historie: ja)
_archSpieltIn: function(id, s) {
    const x = typeof HistExt !== 'undefined' && HistExt.loaded(); if (!x || !x.bySeason) return true;
    const c = this._spieltCache || (this._spieltCache = {});
    if (!c[s]) { c[s] = new Set(); Object.values(x.bySeason[s] || {}).forEach(t => t.rows.forEach(q => c[s].add(q.id))); }
    return c[s].has(id);
},
// Umbenannt oder nur anders geschrieben? Gleich gelten: Groß/klein, Zeichen, Jahreszahlen, Lok = Lokomotive, SpVgg = SpVg und ein
// Name, dessen Wörter alle im anderen stehen (Ortszusatz „SV Yesilyurt Berlin“, Gründungsjahr „SV 1929 Niederauerbach“)
_nurSchreibweise: function(a, b) {
    const w = n => String(n || '').toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
        .replace(/\blok\b/g, 'lokomotive').replace(/\bspvgg\b/g, 'spvg').split(/[^a-z]+/).filter(Boolean);
    const A = w(a), B = w(b), [k, g] = A.length <= B.length ? [A, B] : [B, A];
    // fällt eine Sportvereinigung der DDR weg oder kommt dazu (Motor Robur Zittau → Robur Zittau 1976), ist das eine Umbenennung
    const BSG = /^(motor|lokomotive|empor|vorwaerts|stahl|chemie|traktor|dynamo|aufbau|einheit|fortschritt|aktivist|turbine|rotation|wismut|post|energie|medizin)$/;
    return k.length > 0 && k.every(x => g.includes(x)) && !g.filter(x => !k.includes(x)).some(x => BSG.test(x));
},

// Virtuelle Archiv-only-Liga (DDR-Oberliga): Button-Leiste (Abschluss/Ewige/Sieger) + read-only Inhalt.
// Default = letzte Archiv-Saison; out-of-range/Fremdliga-Jahr wird auf lastYear geklammert.
_renderHistLeague: function(lid) {
    const hist = this._histLeague(lid); if (!hist) return;
    // Vorgänger einer heutigen Liga: Ewige Tabelle und Meister gibt es durchgehend (ab 1978) nur bei der heutigen Liga
    const nf = typeof HistExt !== 'undefined' && HistExt.ligaNachfolger && HistExt.ligaNachfolger(lid);
    if (nf && Engine.leagues[nf] && this.tableView === 'sieger') { this.viewArchivedSeason = null; this.loadLeague(nf); return; }
    this.viewHistoryOffset = null; this.tsView = null; this.matchdayViewIdx = null;
    const va = this.viewArchivedSeason, sy = va ? (parseInt((va.y || '').split('/')[0]) || 0) : 0;
    if (!va || va.lid !== lid || sy < hist.firstYear || sy > hist.lastYear)
        this.viewArchivedSeason = { y: this._seasonStrOf(hist.lastYear), lid };
    const tv = this.tableView;
    const btn = (v, label) => `<button onclick="App.setTableView('${v}')" class="btn" style="padding:4px 12px;font-size:12px;background:${tv === v ? 'var(--border)' : 'var(--panel-3)'};color:var(--text);margin-right:4px;">${label}</button>`;
    const hasCup = lid === 'ddr1' && typeof FDGB_POKAL_SEED !== 'undefined';
    const quelle = typeof HIST_EXT !== 'undefined' && HIST_EXT.ligen[lid] && tv !== 'gesamt' ? `<div style="margin-top:4px">${this._histQuelle()}</div>` : '';
    const heute = nf && Engine.leagues[nf];
    // Mit Name und Zeitraum: derselbe Name kann heute eine andere Liga sein (Landesliga Hamburg 1963–78 = heute Oberliga Hamburg,
    // die heutige Landesliga Hamburg ist Ebene 6)
    // Name und Zeitraum der angezeigten Saison (Liga mit Namen je Saison: Landesliga Berlin 1991/92, danach Verbandsliga)
    const sy0 = parseInt((this.viewArchivedSeason || {}).y) || 0, nE = this._histNamenEintrag(hist, sy0);
    let vVon = nE ? nE.von : hist.firstYear, vBis = nE ? nE.bis : hist.lastYear;
    if (!nE) (hist.namen || []).forEach(e => { if (e.bis < sy0) vVon = Math.max(vVon, e.bis + 1); else if (e.von > sy0) vBis = Math.min(vBis, e.von - 1); });
    const vermerk = heute ? `<div style="margin-top:5px;font-size:11px;color:var(--muted)">${nE ? nE.name : hist.name} ${vVon}–${String(vBis + 1).slice(-2)}: damals Ebene ${hist.level} – heute ${heute.name} (Ebene ${heute.level}). Der Ligenbaum war in dieser Saison anders aufgebaut.</div>` : '';
    const bar = `<div style="padding:6px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);">${btn('gesamt', 'Abschlusstabelle')}${btn('ewige', 'Ewige Tabelle')}${btn('sieger', '🏆 Meister')}${hasCup ? btn('fdgbpokal', '🏆 FDGB-Pokal') : ''}${quelle}${vermerk}</div>`;
    const nav = this._renderArchivedPyramidNav(lid, this.viewArchivedSeason.y);
    if (tv === 'ewige') {
        // Stand nach der gewählten Saison; ein Vorgänger zeigt dabei die Ewige Tabelle der heutigen Liga (sie zählt ihn mit)
        const yE = this.viewArchivedSeason.y, letzte = parseInt(yE) >= hist.lastYear;
        document.getElementById('content').innerHTML = nav + bar + (heute ? this._renderEwigeTabelle(nf, null, yE) : this._renderEwigeTabelle(lid, null, letzte ? null : yE));
        this._fitLeagueButtons(); this.updateStatus(); return;
    }
    if (tv === 'sieger') {
        document.getElementById('content').innerHTML = nav + bar + this._renderSiegerliste(lid);
        this._fillSiegerChronik(lid); this._fitLeagueButtons(); this.updateStatus(); return;
    }
    if (tv === 'fdgbpokal' && hasCup) {
        document.getElementById('content').innerHTML = nav + bar + this._renderFdgbSiegerliste();
        this._fitLeagueButtons(); this.updateStatus(); return;
    }
    this._renderArchivedSeason(lid, this.viewArchivedSeason.y, bar); // Abschlusstabelle (async), Leiste oben
    this.updateStatus();
},

// FDGB-Pokal-Siegerliste (DDR): Chronik aus FDGB_POKAL_SEED (epochenechte Namen via _histClubName) +
// Rekordsieger-Rangliste (nach teamId konsolidiert → moderne Anzeige). Sieger klickbar → Steckbrief.
_renderFdgbSiegerliste: function() {
    if (typeof FDGB_POKAL_SEED === 'undefined') return '<div style="padding:20px;opacity:0.5">Keine FDGB-Pokal-Daten.</div>';
    const sort = this._siegerSort || 'desc';
    const known = v => !!((Engine.teams && Engine.teams[v]) || GAME_DATA.teams[v] || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[v]));
    const modernName = v => (Engine.teams && Engine.teams[v] || GAME_DATA.teams[v] || {}).name || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[v]) || v;
    const thumbOf = v => (Engine.teams && Engine.teams[v] || GAME_DATA.teams[v] || {}).thumb || null;
    const entries = Object.keys(FDGB_POKAL_SEED).map(season => {
        const v = FDGB_POKAL_SEED[season];
        return { season, id: known(v) ? v : null, name: this._histClubName(v, season) || modernName(v), thumb: thumbOf(v) };
    });
    const yr = s => parseInt((s || '').split('/')[0]) || 0;
    entries.sort((a, b) => sort === 'desc' ? yr(b.season) - yr(a.season) : yr(a.season) - yr(b.season));
    const counts = {};
    entries.forEach(e => { const k = e.id || e.name; if (!counts[k]) counts[k] = { id: e.id, count: 0, name: e.id ? modernName(e.id) : e.name, thumb: e.thumb }; counts[k].count++; });
    const top = Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 7);

    const sortBtn = `<button onclick="App._toggleSiegerSort()" class="btn" style="padding:3px 10px;font-size:12px;">${sort === 'desc' ? '▼ Neueste zuerst' : '▲ Älteste zuerst'}</button>`;
    const header = `<div style="display:flex;align-items:center;gap:8px;padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);"><span style="opacity:0.6;font-size:12px;font-weight:bold;">FDGB-Pokal · ${entries.length} Sieger</span><div style="flex:1;"></div>${sortBtn}</div>`;
    const rowsHtml = entries.map(e => `<tr>
        <td style="opacity:0.6;white-space:nowrap;">${e.season}</td>
        <td style="display:flex;align-items:center;gap:8px;">${e.thumb ? `<img src="${e.thumb}" class="wp-s" loading="lazy">` : ''}${e.id ? `<span onclick="App.showSteckbrief('${e.id}')" style="cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${e.name}</span>` : `<span style="opacity:0.7">${e.name}</span>`}</td>
    </tr>`).join('');
    const rankHtml = top.map((v, i) => `<div style="display:flex;align-items:center;gap:6px;padding:3px 0;font-size:12px;">
        <span style="opacity:0.4;width:14px;text-align:right;flex-shrink:0;">${i + 1}.</span>
        ${v.thumb ? `<img src="${v.thumb}" width="16" height="16" style="object-fit:contain;flex-shrink:0;">` : ''}
        <span ${v.id ? `onclick="App.showSteckbrief('${v.id}')" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer"` : `style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"`} onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${v.name}</span>
        <span style="color:var(--c-gold);font-weight:bold;flex-shrink:0;">${v.count}×</span>
    </div>`).join('');
    return header + `<div style="display:flex;align-items:flex-start;">
        <div style="flex:1;overflow:hidden;min-width:0;"><table><thead><tr><th>Saison</th><th>Pokalsieger</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>
        <div style="width:170px;flex-shrink:0;padding:12px;border-left:1px solid var(--border);background:var(--panel-3);">
            <div style="font-size:10px;opacity:0.4;letter-spacing:1px;margin-bottom:8px;">REKORDSIEGER</div>
            ${rankHtml}
        </div>
    </div>`;
},

_renderArchivedSeason: function(lid, y, extraBar) {
    const content = document.getElementById('content');
    if (content) content.innerHTML = '<div style="padding:20px;color:var(--muted)">Abschlusstabelle lädt…</div>';
    const py = this._prevSeasonStr(y), ny = this._nextSeasonStr(y);
    // Badges = Status der VORSAISON (amtierender Meister M / Vize V / Aufsteiger N↑ / Absteiger A↓ /
    // Relegations-Überlebender R / Pokalsieger P) – aus Vergleich mit X-1. Zonenfarben dagegen = Ergebnis
    // DIESER Saison (Auf-/Abstieg/Relegation) – aus Vergleich mit X+1. R-Epoche: 1981/82–1990/91 & ab 2008/09.
    const render = (rec, prevInfo, hasPrev, prevCount1, nextLid, hasNext, avail, pyr, availAlle) => {
        if (this.viewArchivedSeason?.y !== y || this.activeLeague !== lid) return; // Ansicht inzwischen gewechselt
        // Race: bei virtueller Liga inzwischen auf Ewige/Sieger/FDGB-Pokal gewechselt → nicht überschreiben
        if ((this._histLeague(lid) && ['sieger', 'fdgbpokal'].includes(this.tableView)) || this.tableView === 'ewige') return;   // Spiel-Liga: Reiter Ewige
        const c = document.getElementById('content'); if (!c) return;
        if (!rec || !rec.rows || !rec.rows.length) {
            // Doppelsaison (Bayern 2019–21) steht unter ihrem ersten Jahr
            const x = typeof HistExt !== 'undefined' && HistExt.loaded(), vorher = x && x.byKey[py + '|' + lid];
            const doppel = vorher && vorher.doppel ? ` Die Saison ${vorher.doppel} wurde als Doppelsaison gespielt – ihre Tabelle steht unter ${py}.` : '';
            // Gab es die Liga damals noch nicht, ist die Ebene trotzdem besetzt gewesen (3. Liga 2006/07 ->
            // Regionalliga Nord/Sued). Diese Vorgaenger derselben Ebene als Link anbieten, statt den Nutzer
            // mit einer Sackgasse stehen zu lassen (Nutzerwunsch 20.09.2026).
            const lvlLeer = this._archLevelOf(lid);
            const gebLeer = this._histGebiet(lid);
            const syLeer = parseInt(y) || 0;
            // Zuerst: wo spielte das Gebiet damals (Vorgänger, DDR-Bezirksligen). Nachbarn nach Ebene nur, wo die Ebene damals dieselbe
            // war (_archRatenErlaubt) – sonst schlug die Sachsenliga 1989/90 die Bezirksligen im Südwesten vor (Nutzerbefund 05.11.2026).
            const damals = this._archDamals(lid, syLeer, availAlle || avail);
            const ersatz = damals.length ? damals : avail && this._archRatenErlaubt(lid, syLeer) ? [...avail].filter(id => id !== lid && this._archLevelOf(id) === lvlLeer
                    && this._histGebiet(id) === gebLeer)
                .sort((a, b) => ((this._histLeague(a) || {}).ord || 0) - ((this._histLeague(b) || {}).ord || 0) || a.localeCompare(b)) : [];
            const ddr = id => this._histLeague(id) && this._histGebiet(id) === 'DDR' ? ' (DDR)' : '';
            const vorschlag = ersatz.length
                ? `<div style="margin-top:10px;font-size:13px;">${damals.length ? 'Das Gebiet dieser Liga spielte ' + y + ' in:' : 'Auf dieser Ebene spielten ' + y + ':'}</div>`
                  + `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">`
                  + ersatz.map(id => `<button onclick="App.viewArchivedSeason={y:'${y}',lid:'${id}'};App.loadLeague('${id}')" class="btn"`
                      + ` style="padding:4px 10px;font-size:12px;">${this._archLeagueName(id, syLeer)}${ddr(id)}</button>`).join('')
                  + `</div>` : '';
            // Der Ligenbaum bleibt auch ohne Tabelle stehen – sonst ist die Ansicht eine Sackgasse, aus der
            // man nur ueber die Seitenleiste herausfindet (Nutzerwunsch 20.09.2026: "steht immer").
            const navLeer = this._renderArchivedPyramidNav(lid, y, avail, pyr);
            c.innerHTML = navLeer + `<div style="padding:20px;color:var(--muted)">Für ${y} liegt für diese Liga keine archivierte Abschlusstabelle vor.${doppel}${vorschlag}</div>`;
            this._navFit(c); if (this._applyScroll) this._applyScroll(); return;
        }
        const sy = parseInt((y || '').split('/')[0]) || 0;
        const twoPt = sy < 1995;
        const hl = this._histLeague(lid);
        const lvl = (Engine.leagues[lid] || {}).level || (hl && hl.level) || (lid === '1' ? 1 : lid === '2' ? 2 : 99);
        const eraRel = yr => !hl && ((yr >= 1981 && yr <= 1990) || yr >= 2008); // BL↔2.BL-Relegation 1981/82–1990/91 & ab 2008/09; DDR hat keine Playoff-Daten → kein R/Relegations-Zone
        const playoffEra = eraRel(sy), prevPlayoff = eraRel(sy - 1);
        // Badge = Vorsaison-Status (Vergleich mit X-1)
        const badgeFor = (r) => {
            const pi = prevInfo[r.id]; const b = [];
            if (hasPrev) {
                if (pi && pi.level !== lvl) b.push(pi.level > lvl ? 'N' : 'A');           // Vorjahr tiefer→aufgestiegen, höher→abgestiegen
                else if (pi && pi.level === lvl) {
                    if (pi.rank === 1) b.push('M');                                       // amtierender Meister/Staffelsieger
                    else if (pi.rank === 2) b.push('V');
                    else if (prevPlayoff && ((lvl === 1 && pi.rank === prevCount1 - 2) || (lvl === 2 && pi.rank === 3))) b.push('R');
                } else if (!pi && (lvl >= 2 || hl)) b.push('N');                          // Vorjahr in keiner erfassten Liga → von unten hoch (DDR: aus DDR-Liga, Bodenliga: aus dem Amateurpokal)
            }
            const pokalSeed = this._histGebiet(lid) === 'DDR' ? (typeof FDGB_POKAL_SEED !== 'undefined' ? FDGB_POKAL_SEED : null) // DDR: FDGB-Pokal
                                 : (typeof POKAL_SEED !== 'undefined' ? POKAL_SEED : null);           // BRD: DFB-Pokal
            if (pokalSeed && pokalSeed[py] === r.id) b.push('P');                          // amtierender Pokalsieger
            return b.length ? b : null;
        };
        // Zonenfarbe + Ligapyramiden-Verknüpfung = Ergebnis DIESER Saison (Vergleich mit X+1): wohin auf-/abgestiegen.
        // Zielliga-Name EPOCHENECHT (_tierName): vor 1974 Regionalliga statt 2.BL, tiefer Amateurliga/Oberliga je nach Jahr.
        const COL = { 'row-quali': 'var(--c-gold)', 'row-fix-up': 'var(--c-fix-up)', 'row-fix-down': 'var(--c-fix-down)', 'row-var-up': 'var(--c-var-up)', 'row-var-down': 'var(--c-var-down)' };
        const tname = lv => this._tierName(lv, sy, lid);
        // Bodenliga: darunter liegt keine Liga mehr, sondern der Amateurpokal – wer dort verschwindet,
        // ist nicht "in eine unbekannte Liga" abgestiegen, sondern ausgelost worden.
        // Den Amateurpokal gibt es erst im Spiel (Nutzer 25.10.2026: „Amateurpokal ist für Sim-Saisons reserviert“)
        const vorStart = sy < (Engine.startYear || 2025);
        const istBoden = !hl && !vorStart && lvl >= 5 && !((Engine.DOWN_MAP[lid] || []).length);
        // Vor dem Sim-Start: wer die Liga verlässt, obwohl ein schlechter Platzierter derselben Staffel drinbleibt, ist nicht
        // sportlich abgestiegen, sondern hat sich zurückgezogen (Thüringenliga 2015/16: Meister Dachwig/Döllstädt). Bleibt
        // niemand der Tabelle in der Folgesaison auf dieser Ebene, fehlt die Folgetabelle – dann keine Behauptung.
        // Wechselt die LIGA selbst die Ebene (Oberliga 1993/94 dritte, 1994/95 vierte Liga), ist ihre Folge-Ebene der Maßstab –
        // sonst hieße jeder, der in ihr bleibt, „Abstieg“ oder „Rückzug“ (Nutzer 30.10.2026). tools/liga_schicksal_scan.cjs: 67 Fälle
        const { fort, lvlF, bleibt, rueckzug } = this._archAusscheiden(lid, sy, rec.rows, hasNext ? nextLid : {}, avail);
        // Liga ohne Fortsetzung (Regionalliga Nord 1973/74): wer auf derselben Ebene unterkommt, ist nicht „geblieben“, sondern
        // wurde für die neue Liga zugelassen – gelb, Pfeil zur Seite. DDR 1990/91: Eingliederung in die gesamtdeutschen Ligen
        const aufgeloest = hasNext && !fort && !Object.values(nextLid).includes(lid);
        const ddrEnde = this._histGebiet(lid) === 'DDR' && sy >= 1990;
        const folgeDa = rec && rec.rows && rec.rows.some(bleibt);
        // Europapokal-Startplatz dieser Saison (EUROPA_SEED, recherchiert je Saison – KEINE feste Regel:
        // 1963/64 vergab die Liga nur den Meisterplatz, 2023/24 gab es fuenf CL-Plaetze). Steht vor den
        // Auf-/Abstiegsfaellen, weil ein Europaplatz die Zeile sonst leer liesse.
        const europaFor = (r) => {
            if (typeof EUROPA_SEED === 'undefined' || !EUROPA_SEED.saisons) return null;
            const p = (EUROPA_SEED.saisons[y] || {})[String(r.rank)];
            if (!p) return null;
            const w = (EUROPA_SEED.wett || {})[p[0]];
            if (!w) return null;
            return { cls: 'row-' + w[1], full: w[0], compact: p[0],
                tip: w[0] + (p[1] ? ' – nicht über die Liga, sondern über den DFB-Pokal' : '') };
        };
        // Gleicher Verein, neuer Name in der Folgesaison? → neuer Name, sonst null (Rückzug-Scan 31.10.2026, Nutzer: „statt rückzug würde
        // dann stehen dass die mannschaft anders heißt, außer bei ständigen rechtschreibänderungen“) – Schreibvarianten (hist_schreibweise)
        // tragen keinen damaligen Namen. Springt der Name im Jahr davor oder danach zurück (Jahn Regensburg II/Amateure/II), schreibt nur
        // die Quelle mal so, mal so
        const umbenannt = r => {
            const nm = s => this._archClubName(r.id, s), alt = nm(y), neu = nm(ny);
            const zurueck = (s, n) => this._archSpieltIn(r.id, s) && nm(s) === n;   // nur Saisons, in denen er spielte (Irxleben 1990)
            return alt !== neu && !this._nurSchreibweise(alt, neu) && !zurueck(this._nextSeasonStr(ny), alt) && !zurueck(this._prevSeasonStr(y), neu) ? neu : null;
        };
        const infoFor0 = (r, groupCount) => {
            const eu = lid === '1' ? europaFor(r) : null;   // NUR die Bundesliga – die DDR-Oberliga hatte eigene Plätze
            if (eu) return eu;
            if (!hasNext) return null;
            const nid = nextLid[r.id], nl = nid != null ? this._archLevelOf(nid) : null;
            const nst = nid != null ? this._staffelOf(nid, ny, r.id) : '';   // Zielstaffel steht in der FOLGEsaison
            const nname = nid != null ? this._archLeagueName(nid, sy) + (nst ? ' ' + nst : '') : '';
            const nk = nid != null && this._histLeague(nid) ? (this._histLeague(nid).kurz || nid) : nid;   // mobil kein interner Schlüssel
            if (nid != null && ((ddrEnde && nl <= 3) || (aufgeloest && !ddrEnde && nl === lvlF))) {
                const zn = this._archLeagueName(nid, sy + 1) + (nst ? ' ' + nst : '');
                const quali = !ddrEnde || nl <= 2;
                return { cls: 'row-quali', full: `➔ ${quali ? 'Qualifiziert für ' : ''}${zn}`, compact: `➔ ${nk}`, ziel: nid,
                    tip: `${quali ? 'qualifiziert für' : 'eingegliedert in'} ${zn} ${ny}` + (ddrEnde ? ' (Eingliederung der DDR-Ligen)' : ` – ${this._archLeagueName(lid, sy)} wurde aufgelöst`) };
            }
            // DDR 1990/91 ohne Folgetabelle, aber ein schlechter Platzierter derselben Staffel wurde eingegliedert: qualifiziert und
            // trotzdem nicht angetreten (Chemie Guben → Oberliga Nordost, Nutzer 31.10.2026: „dann wohl rot statt gelb“)
            if (ddrEnde && nid == null) {
                const q = rec.rows.find(q => (q.g || '') === (r.g || '') && (q.rank || 0) > (r.rank || 0) && nextLid[q.id] != null && this._archLevelOf(nextLid[q.id]) <= 3);
                if (q) { const zn = this._archLeagueName(nextLid[q.id], sy + 1);
                    return { cls: 'row-fix-down', full: `↘ Rückzug trotz Qualifikation für ${zn}`, compact: '↘', tip: `für ${zn} ${ny} qualifiziert, aber nicht angetreten` }; }
            }
            // DDR 1990/91: die neuen Landes-/Verbandsligen nahmen die Besten der Bezirksligen auf, damals Ebene 3 wie die Bezirksligen
            // (tools/farchiv_ebenen.mjs, Nutzer 01.11.2026 „weg a nehmen“) – gelb wie die Eingliederung 1991, kein Abstieg/Rückzug
            const nh = nid != null && nid !== lid && nl === lvlF && this._histGebiet(lid) === 'DDR' ? this._histLeague(nid) : null;
            if (nh && nh.firstYear === sy + 1)
                return { cls: 'row-quali', full: `➔ Qualifiziert für ${nname}`, compact: `➔ ${nk}`, ziel: nid, tip: `${ny} in die neu gegründete ${nname}` };
            const rd = playoffEra ? this._releDuell(r.id, y) : null, rz = rd ? rd.runde ? ' (Aufstiegsrunde)' : ' (Relegation)' : '', rk = rd ? ' ⇄' : '';
            if (nl != null && nl < lvlF) return { cls: 'row-fix-up', full: `▲ ${nname}${rz}`, compact: `▲ ${nk}${rk}`, ziel: nid, rtip: rd && rd.tip };   // aufgestiegen
            if (vorStart && (nid == null || nl > lvlF)) {
                // In einen anderen Verein aufgegangen (tools/hist_fusion.json, Fusionsjahr = Beginn der Folgesaison)
                const fu = typeof HistExt !== 'undefined' && HistExt.nachfolger ? HistExt.nachfolger(r.id) : null;
                if (fu && fu.jahr === sy + 1) {
                    const fn = (Engine.teams[fu.id] || GAME_DATA.teams[fu.id] || {}).name || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[fu.id]) || fu.id;
                    const fz = nextLid[fu.id];
                    return { cls: '', full: `⇢ Fusion: ${fn}`, compact: '⇢ F', tip: `${sy + 1} aufgegangen in ${fn}`, ziel: fz != null ? fz : undefined };
                }
                if (nid == null && !folgeDa) return null;
                if (rueckzug(r)) return nid != null   // Rückzug ist eine Art Abstieg -> rot (Nutzer 25.10.2026)
                    ? { cls: 'row-fix-down', full: `↘ Rückzug in ${nname}`, compact: `↘ ${nk}`, ziel: nid }
                    // nicht in den Daten = nicht belegt (Nutzer 01.11.2026: „verbleib unbekannt ist richtig“) – Rückzug, Abstieg in eine
                    // nicht erfasste Liga, Auflösung oder Umbenennung sind nicht zu unterscheiden, darum neutral statt rot
                    : { cls: '', full: '? Verbleib unbekannt', compact: '?', tip: 'steht in der Folgesaison in keiner Tabelle der Daten – Rückzug, Abstieg in eine nicht erfasste Liga, Auflösung oder neuer Name' };
                if (nid == null && lvl >= 6) return { cls: 'row-fix-down', full: '▼ tiefere Liga', compact: '▼', tip: 'die Liga der Folgesaison ist nicht im Spiel' };
            }
            if (nl != null && nl > lvlF) return { cls: 'row-fix-down', full: `▼ ${nname}${rz}`, compact: `▼ ${nk}${rk}`, ziel: nid, rtip: rd && rd.tip }; // abgestiegen (Zielstaffel bekannt)
            if (nid == null && lvl <= 2) return { cls: 'row-fix-down', full: `▼ ${tname(lvl + 1)}`, compact: `▼ ${lvl + 1}` }; // in NICHT erfasste tiefere Ebene abgestiegen
            // Vor dem Sim-Start endet das Archiv mit Ebene 3: wer dort nicht mehr steht, spielte eine Ebene tiefer
            if (nid == null && lvl >= 3 && lvl <= 5 && sy < (Engine.startYear || 2025)) return { cls: 'row-fix-down', full: `▼ ${tname(lvl + 1)}`, compact: `▼ ${lvl + 1}` };
            if (nid == null && istBoden) return { cls: 'row-fix-down', full: '▼ Amateurpokal', compact: '▼ AP' };         // Ligaplatz an den Amateurpokal verloren
            if (nl === lvlF && rd) return this._releGeblieben(rd);
            if (nl === lvl && playoffEra && ((lvl === 1 && r.rank === groupCount - 2) || (lvl === 2 && r.rank === 3)))
                return { cls: lvl === 1 ? 'row-var-down' : 'row-var-up', full: '⇄ Relegation', compact: '⇄' };              // Relegation (überlebt)
            // Aufstiegsrunde mitgespielt, aber die Liga nicht gewechselt: aus dem Vergleich mit X+1 ist das
            // nicht zu sehen (er steht ja wieder hier). Die Aufstiegsdaten wissen es (Nutzerwunsch 20.09.2026:
            // "auch in archiv-saison immer korrekt markiert ... einschl. rueckzug").
            if (nl === lvlF && this._aufstiegAusgang) {
                const a = this._aufstiegAusgang(r.id, y, lid);
                if (a && /kein Aufstieg/.test(a.txt))
                    return { cls: 'row-var-up', full: '✖ kein Aufstieg', compact: '✖', tip: a.tip };
                if (a && /Relegation|aufgestiegen/.test(a.txt))
                    return { cls: 'row-var-up', full: '⇄ Aufstiegsrunde', compact: '⇄', tip: 'in der Aufstiegsrunde gescheitert' };
            }
            const neu = nid != null ? umbenannt(r) : null;   // gleicher Verein, neuer Name, Liga bleibt
            if (neu) return { cls: '', full: `✎ umbenannt in ${neu}`, compact: '✎', tip: `${ny}: ${neu}`, ziel: nid };
            return null;
        };
        // Ligawechsel UND neuer Name: ▲/▼/↘ bleibt die Anzeige, der Name kommt als Fußnote + antippbares ✎ dazu (Nutzer 31.10.2026: „A und B kombinieren“)
        const infoFor = (r, groupCount) => {
            const i = infoFor0(r, groupCount);
            if (i && i.ziel != null && /^[▲▼↘]/.test(i.full)) { const neu = umbenannt(r); if (neu) return Object.assign({}, i, { umb: neu }); }
            return i;
        };
        let fnNr = 0;   // Fußnoten fortlaufend über alle Tabellen der Seite (Staffeln), Liste je Tabelle darunter
        const BC = { M: 'var(--c-gold)', V: '#b0b0b0', N: '#4caf50', A: '#f44336', R: '#ff9800', P: '#9c6af7', AP: '#00bcd4' };
        const BA = { N: ' ↑', A: ' ↓' };
        const badgeHtml = b => b ? ` <span style="font-size:12px;font-weight:bold;opacity:0.9">(${b.map(x => `<span style="color:${BC[x] || 'var(--text)'}">${x}${BA[x] || ''}</span>`).join(', ')})</span>` : '';

        // Amtliche Punkte, wo die Quelle sie hat (Punktabzug, Umwertung); geschätzte S/U/N (e:1) gedämpft mit Hinweis
        // ab: Punktabzug einer gespielten Saison (Engine._abzugNachziehen) – die Archivzeile hat sonst nur S/U/N
        const ptsOf = r => (twoPt ? (r.p2 ? r.p2[0] : r.p != null ? r.p : 2 * r.s + r.u) : (r.p != null ? r.p : 3 * r.s + r.u)) + (r.b || 0) - (r.ab || 0);   // b: mitgenommene Vorrunden-Punkte
        // Verzicht und Zwangsabstieg dieser Saison (Engine.archive.strafen) als Zeichen am Namen
        const strafeAm = {};
        (((typeof Engine !== 'undefined' && Engine.archive && Engine.archive.strafen) || {})[y] || []).forEach(s => { if (s.lid === lid && s.art !== 'abzug') strafeAm[s.id] = s; });
        const tName = id => (Engine.teams[id] || GAME_DATA.teams[id] || {}).name || id;
        const owL = (this._owIdx() || { byLid: {} }).byLid[lid] || [];
        const strafeHtml = id => { const s = strafeAm[id];
            if (!s) return owL.some(o => o.id === id && o.y === y) ? ` <span class="strf-txt ow" title="${this._attr(this._owText(id, sy))}">ohne Wertung${this._OW_GRUND[id + '|' + sy] ? ' – ' + this._OW_GRUND[id + '|' + sy][0] : ''}</span>` : '';
            if (s.art === 'zg') return ' <span class="strf" style="cursor:help">⛔</span>' + this._zgHtml(s, ' – danach ' + (s.tausch ? `die Zweite wird zur Ersten: Platz der ${tName(s.tausch)} in ${this._archLeagueName(s.nach, sy)}`
                : s.nach ? 'in ' + this._archLeagueName(s.nach, sy) : 'ligalos, Amateurpokal'));
            // „Die Zweite wird zur Ersten“ (Nutzer 08.11.2026): ausdrücklich so benennen – bei der Ersten und bei der Reserve
            const tip = s.art === 'verzicht' ? 'Verzicht auf den Aufstieg (Geld, Stadion oder Lizenz)'
                : s.art === 'sperre' ? 'kein Aufstiegsrecht – Reserve darf nicht neben oder über die erste Mannschaft, der Nächste rückt nach'
                : s.art === 'weicht' ? `Muss absteigen, weil die erste Mannschaft (${tName(s.fuer)}) in diese Liga kommt – zählt als Absteiger, dafür bleibt ein sportlicher Absteiger drin`
                : s.art === 'nachrueck' ? (s.bleibt ? 'Relegation verloren, bleibt aber in der Liga: nach Lizenzentzügen war ein Platz frei' : `Rückt in ${this._archLeagueName(s.nach, sy)} nach: dort war nach Lizenzentzügen ein Platz frei`)
                : s.art === 'platz' ? `${s.sport ? 'Platz an die höhere Mannschaft' : 'Die Zweite wird zur Ersten: Platz an die erste Mannschaft'} (${tName(s.fuer)}) abgegeben, die nach ${s.sport ? 'dem Abstieg' : 'einem Zwangsabstieg'} hier weiterspielt – ${tName(s.id)} ${s.nach ? 'spielt weiter in ' + this._archLeagueName(s.nach, sy) : 'ist ligalos (Amateurpokal)'}`
                : s.art === 'erste' ? `Platztausch im Verein: übernimmt den Platz von ${tName(s.tausch)} in ${this._archLeagueName(s.nach, sy)}, damit die höhere Mannschaft nicht unter der tieferen steht`
                : 'Zwangsabstieg / Rückzug (Lizenzentzug, Insolvenz oder Abmeldung) – ' + (s.tausch ? `die Zweite wird zur Ersten: weiter auf dem Platz der ${tName(s.tausch)} in ${this._archLeagueName(s.nach, sy)}`
                    : s.nach ? 'weiter in ' + this._archLeagueName(s.nach, sy) : 'ligalos, Amateurpokal');
            const zeichen = s.art === 'verzicht' ? '✋' : s.art === 'sperre' ? '🔒' : s.art === 'platz' || s.art === 'erste' ? '⇅' : s.art === 'weicht' ? '↘' : s.art === 'nachrueck' ? '⤴' : '⛔';
            return ` <span class="strf" title="${this._attr(tip)}" style="cursor:help">${zeichen}</span>${s.art === 'platz' || s.art === 'weicht' || s.art === 'nachrueck' || s.tausch ? `<span class="strf-txt">${s.art === 'platz' ? 'Platz an die ' + this._mWort(s.fuer) : s.art === 'weicht' ? 'weicht der Ersten' : s.art === 'nachrueck' ? (s.bleibt ? 'bleibt drin' : 'nachgerückt') : s.art === 'erste' ? 'Platz der ' + this._mWort(s.tausch) + 'n' : 'Zweite wird Erste'}</span>` : ''}`; };
        const estTd = r => r.e ? ' style="font-style:italic;opacity:0.6" title="geschätzt – die Quelle nennt nur Spiele, Punkte und Tore"' : '';
        const rowHtml = (r, i, groupCount, schlicht, fn) => {
            const pl = r.rank || (i + 1), sp = r.sp != null ? r.sp : r.s + r.u + r.n, pts = ptsOf(r), diff = r.gf - r.ga;
            const tdCol = diff > 0 ? 'var(--c-win)' : diff < 0 ? 'var(--c-fix-down)' : 'var(--muted)';
            const nm = this._histClubName(r.id, y) || (Engine.teams[r.id] || GAME_DATA.teams[r.id] || {}).name
                || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[r.id]) || r.id;
            const thumb = (Engine.teams[r.id] || GAME_DATA.teams[r.id] || {}).thumb;
            const badges = schlicht ? null : badgeFor(r), champ = !schlicht && pl === 1, info = schlicht ? null : infoFor(r, groupCount);
            const infCell = info
                ? (() => {
                    const spr = info.ziel ? `App.viewArchivedSeason={y:'${ny}',lid:'${info.ziel}'};App.loadLeague('${info.ziel}')` : '';
                    const tip = this._attr((info.rtip ? info.rtip + ' · ' : '') + (info.ziel ? info.full + ' – Saison ' + ny + ' ansehen' : (info.tip || info.full)));
                    const stil = 'color:' + (COL[info.cls] || 'var(--muted)') + (info.ziel ? ';cursor:pointer' : '');
                    let sup = '', mk = '';
                    if (info.umb && fn) {
                        const n = ++fnNr, ftxt = `ab ${ny} als ${info.umb}`;
                        fn.push(`<sup>${n}</sup> ${nm}: ${ftxt}`);
                        sup = `<sup style="font-size:9px;margin-left:1px">${n}</sup>`;
                        mk = `<span class="imk" onclick="App._toggleInfo(this,event)" title="${this._attr(ftxt)}" data-f="${this._attr(ftxt)}" style="cursor:pointer;margin-left:4px;padding:4px 3px">✎</span>`;
                    }
                    return (info.ziel
                        ? `<span class="itxt" onclick="${spr}" style="cursor:pointer;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:2px${info.cls === 'row-quali' ? ';color:var(--c-gold)' : ''}" title="${tip}">${info.full}${sup}</span>`
                        : `<span class="itxt" title="${tip}">${info.full}${sup}</span>`)
                      + `<span class="iarr" style="${stil}" onclick="${info.ziel ? spr : 'App._toggleInfo(this,event)'}" title="${tip}" data-c="${info.compact}" data-f="${info.full}">${info.compact.replace(/\S+-\S+/, k => `<span class="nb">${k}</span>`)}${sup}</span>` + mk;
                  })()
                : '';
            return `<tr class="${info ? info.cls : ''}" style="border-bottom:1px solid var(--border);border-left:3px solid ${champ ? '#f0c040' : 'transparent'};">
                <td style="padding:4px 6px;text-align:center;font-weight:bold;white-space:nowrap">${pl}${r.gr != null ? `<span style="font-weight:normal;opacity:0.6"> (${r.gr})</span>` : ''}${champ && r.gr == null ? this._festHtml(this._archMeisterArt(lid, r, info, hasNext, nextLid, lvlF), '') : ''}</td>
                <td class="wpc">${thumb ? `<img src="${thumb}" class="wp" loading="lazy">` : ''}</td>
                <td class="tm"><span class="tmn" data-full="${this._attr(nm)}" data-short="${this._attr(this._teamShort(r.id, nm))}" onclick="App.showSteckbrief('${r.id}')" style="cursor:pointer;${champ ? 'font-weight:bold' : ''}" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${nm}</span>${badgeHtml(badges)}${strafeHtml(r.id)}</td>
                <td class="c">${sp}</td><td class="c"${estTd(r)}>${r.s}</td><td class="c"${estTd(r)}>${r.u}</td><td class="c"${estTd(r)}>${r.n}</td>
                <td class="c">${r.gf}:${r.ga}</td><td class="c" style="color:${tdCol}">${diff > 0 ? '+' : ''}${diff}</td>
                <td class="c" style="font-weight:bold">${pts}${r.ab ? `<sup class="abz" title="Punktabzug: ${r.ab} Punkte">−${r.ab}</sup>` : ''}${rec.abbruch && sp ? `<span style="font-weight:normal;opacity:0.6;font-size:11px"> (${(pts / sp).toFixed(2).replace('.', ',')})</span>` : ''}</td>
                <td class="inf" style="font-size:12px;opacity:0.8;">${infCell}</td></tr>`;
        };
        const head = `<thead><tr><th style="text-align:center">Pl.</th><th></th><th>Mannschaft</th><th class="c">Sp</th><th class="c">S</th><th class="c">U</th><th class="c">N</th><th class="c">Tore</th><th class="c">Diff</th><th class="c">Pkt</th><th></th></tr></thead>`;
        const tableHtml = (rows, schlicht) => { const sorted = rows.slice().sort((a, b) => (a.rank || 999) - (b.rank || 999)), fn = [];
            const body = sorted.map((r, i) => rowHtml(r, i, sorted.length, schlicht, fn)).join('');
            return `<table class="ltab">${head}<tbody>${body}</tbody></table>`
                + (fn.length ? `<div class="ifn" style="font-size:12px;color:var(--muted);padding:6px 15px;line-height:1.5">${fn.join('<br>')}</div>` : ''); };
        const kopfZeile = (txt, klein) => `<div style="padding:6px 15px;background:var(--panel-3);border-bottom:1px solid var(--border);font-weight:bold;font-size:13px">${txt}${klein ? `<span style="font-weight:normal;color:var(--muted);font-size:11px"> · ${klein}</span>` : ''}</div>`;
        // Covid-Modus: Vorrunde wie eine vorgeschaltete Pokalrunde getrennt oben, danach die Platzierungsrunden
        let vorrunde = '';
        if (rec.vr && rec.vr.length) {
            const zaehl = rec.kumS ? 'Tabellen unten enthalten die Vorrunde' : rec.kumT ? 'unten S/U/N nur aus der Runde, Tore und Punkte mit Vorrunde' : 'unten nur die Spiele der Runde';
            vorrunde = `<div style="padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-weight:bold">Vorrunde</div>`
                + rec.vr.map(v => (v.g ? kopfZeile(v.g) : '') + tableHtml(v.rows, true)).join('')
                + `<div style="padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);border-top:2px solid var(--border);font-weight:bold">Platzierungsrunden<span style="font-weight:normal;color:var(--muted);font-size:11px"> · ${zaehl} · Platz durchgezählt, in Klammern der Platz in der Runde</span></div>`;
        }
        const isGrouped = rec.rows.some(r => r.g);
        let inner;
        if (isGrouped) {
            const byG = {}; rec.rows.forEach(r => (byG[r.g] = byG[r.g] || []).push(r));
            const REIHE = ['Meisterrunde', 'Aufstiegsrunde', 'Abstiegsrunde', 'Nord', 'Mitte', 'Süd', 'Ost', 'West'];
            const labels = REIHE.filter(g => byG[g]).concat(Object.keys(byG).filter(g => !REIHE.includes(g)).sort());
            const wort = hl ? 'Staffel' : 'Gruppe';
            inner = vorrunde + labels.map(g => kopfZeile(/runde$/.test(g) ? g : `${wort} ${g}`) + tableHtml(byG[g])).join('');
        } else {
            inner = tableHtml(rec.rows);
        }
        inner = this._releArchFeed(lid, y) + this._tauschZeilen(lid, y) + inner;
        // Paket 5: Saison-Rückblick (Meister/Absteiger) – nur eingleisige Saisons; Absteiger = Folgesaison-Vergleich (wie Zonenfarben)
        let review = '';
        if (!isGrouped) {
            const sorted = rec.rows.slice().sort((a, b) => (a.rank || 999) - (b.rank || 999));
            if (sorted.length >= 2) {
                const nmOf = r => this._histClubName(r.id, y) || (Engine.teams[r.id] || GAME_DATA.teams[r.id] || {}).name
                    || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[r.id]) || r.id;
                const abst = hasNext ? sorted.filter(r => { const inf = infoFor(r, sorted.length); return inf && inf.cls === 'row-fix-down'; }).map(nmOf) : [];
                // Liga aufgelöst / DDR 1990/91: je Zielliga die Vereine (ab sieben nur die Zahl), statt „Abstieg aus …“
                let aufloesung = null;
                if (hasNext && (aufgeloest || ddrEnde)) {
                    const grp = {};
                    sorted.forEach(r => { const nid = nextLid[r.id]; if (nid == null) return;
                        const z = this._archLeagueName(nid, sy + 1) + ((s => s ? ' ' + s : '')(this._staffelOf(nid, ny, r.id)));
                        (grp[z] = grp[z] || []).push(nmOf(r)); });
                    const liste = a => a.length > 6 ? `${a.length} Vereine` : a.length > 1 ? a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1] : a[0];
                    const teile = Object.entries(grp).map(([z, a]) => `${liste(a)} in der ${z}`);
                    if (teile.length) aufloesung = (ddrEnde ? `Letzte Saison vor der Eingliederung in den DFB – ${ny} spielen ` : `Die ${this._archLeagueName(lid, sy)} wird aufgelöst – ${ny} spielen `)
                        + (teile.length > 1 ? teile.slice(0, -1).join(', ') + ' und ' + teile[teile.length - 1] : teile[0]) + '.';
                }
                review = this._seasonReviewBox({ y, lid, liga: hl ? this._histNameIn(hl, sy) : lvl <= 3 ? tname(lvl) : this._archLeagueName(lid, sy), meister: nmOf(sorted[0]), vize: nmOf(sorted[1]),
                    punkte: ptsOf(sorted[0]), vsp: Math.max(0, ptsOf(sorted[0]) - ptsOf(sorted[1])), absteiger: abst, aufloesung });
            }
        }
        c.innerHTML = this._renderArchivedPyramidNav(lid, y, avail, pyr) + (extraBar || '')
            + `<div style="padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;color:var(--muted)">📜 Archiv · Abschlusstabelle ${y}${isGrouped ? (rec.vr ? ' · Vorrunde und Platzierungsrunden' : hl ? ' · ' + new Set(rec.rows.map(r => r.g)).size + ' Staffeln' : ' · Nord/Süd') : ''}${twoPt ? ' · 2-Punkte-Ära' : ''}${rec.doppel ? ` · Doppelsaison ${rec.doppel}` : ''}${rec.abbruch ? ' · <b>abgebrochen</b> (Covid) – ungleiche Spielzahl, in Klammern die Punkte je Spiel; wie gewertet wurde, entschied der Verband' : ''}${rec.rows.some(r => r.e) ? ' · <i>S/U/N kursiv = geschätzt</i>' : ''}${rec.ext ? `<div>${this._histQuelle()}</div>` : ''}</div>` + review + inner;
        this._navFit(c);   // Stil, zwei Zeilen, drei Namen, enge Reihen – wie live
        this._fitTeamNames();   // Tabelle kommt asynchron (IDB) – der Lauf in _fitLeagueButtons war schon vorbei, mobil lief der Name ueber
        if (this._applyScroll) this._applyScroll();
    };
    // Vor- (Badges) + Folgesaison (Auf-/Abstiegs-Markierungen) laden; deren Fehlen darf die Ansicht nicht killen.
    if (typeof IDBStore === 'undefined') { render(null, {}, false, 0, {}, false, null); return; }
    const hl = this._histLeague(lid);
    // Die GANZE Nachbarsaison laden, nicht nur Ebene 1+2: unterhalb der 3. Liga sagt die Ebene nichts
    // darüber, in WELCHE Staffel ein Verein gegangen ist – und wer in keiner der geladenen Tabellen
    // steht, sähe fälschlich wie ein Abstieg ins Nichts aus. Archiv-only (DDR) bleibt bei der eigenen Liga.
    const scan = yy => !yy ? Promise.resolve({}) : IDBStore.getSeasonAll(yy).catch(() => ({}));
    const geb = this._histGebiet(lid);
    const usable = ll => this._histGebiet(ll) === geb;   // BRD-Sicht liest keine DDR-Tabelle mit und umgekehrt
    Promise.all([IDBStore.getSeasonTable(y, lid), scan(py), scan(ny), scan(y)])
        .then(([rec, prevAll, nextAll, curAll]) => {
            const prevInfo = {}; let hasPrev = false, prevCount1 = 0;
            Object.keys(prevAll).forEach(ll => {
                const t = prevAll[ll]; if (!t || !t.rows || !t.rows.length || !usable(ll)) return;
                hasPrev = true;
                if (ll === '1') prevCount1 = t.rows.length;             // Relegationsrang der 1. BL (Playoff-Ära)
                const lv = this._archLevelOf(ll);
                t.rows.forEach(r => { prevInfo[r.id] = { level: lv, rank: r.rank, lid: ll }; });
            });
            const nextLid = {}; let hasNext = false;
            // Letzte DDR-Saison 1990/91: die Vereine gingen in gesamtdeutsche Ligen – sonst stünde bei keinem etwas (Nutzer 30.10.2026)
            const usableN = ll => usable(ll) || (geb === 'DDR' && parseInt(y) >= 1990);
            Object.keys(nextAll).forEach(ll => {
                const t = nextAll[ll]; if (!t || !t.rows || !t.rows.length || !usableN(ll)) return;
                hasNext = true; t.rows.forEach(r => { nextLid[r.id] = ll; });
            });
            // Dieselbe Zuordnung wie die Ligapyramide (Staffel, Region) – macht die Nachbar-Reihen kurz (Ansichts-Ökonomie)
            let pyr = null; try { if (this._pyrBaue) pyr = this._pyrBaue(y, curAll, nextAll, prevAll, 'eng'); } catch (e) {}
            // availAlle: auch die DDR-Tabellen – nur für den Hinweis „Das Gebiet spielte damals in“ (_archDamals)
            const availAlle = new Set(Object.keys(curAll).filter(ll => curAll[ll] && curAll[ll].rows && curAll[ll].rows.length));
            render(rec, prevInfo, hasPrev, prevCount1, nextLid, hasNext, new Set(Object.keys(curAll).filter(usable)), pyr, availAlle);
        }).catch(() => render(null, {}, false, 0, {}, false, null));
},

// Vor-/Folgesaison-Label im Stored-Format ("1986/87"↔"1985/86"/"1987/88"; Sonderfall Jahrtausendwende "1999/2000").
_prevSeasonStr: function(y) {
    const sy = parseInt((y || '').split('/')[0]); if (!sy) return null;
    // DDR-Sonderkalender (nur diese Jahre existieren im DDR-Track; BL beginnt erst 1963/64):
    // 1955 Übergangsrunde + 1956–1960 einjährig, 1961/62 folgt auf Kalenderjahr 1960.
    if (!('' + y).includes('/')) {
        if (sy === 1955) return '1954/55';
        if (sy === 1956) return '1955';
        if (sy >= 1957 && sy <= 1960) return '' + (sy - 1);
    }
    if (sy === 1961) return '1960';
    const py = sy - 1;
    return py === 1999 ? '1999/2000' : `${py}/${String(py + 1).slice(-2)}`;
},
_nextSeasonStr: function(y) {
    const sy = parseInt((y || '').split('/')[0]); if (!sy) return null;
    if (!('' + y).includes('/')) {
        if (sy >= 1955 && sy <= 1959) return '' + (sy + 1);
        if (sy === 1960) return '1961/62';
    }
    if (sy === 1954) return '1955';
    const ny = sy + 1;
    return ny === 1999 ? '1999/2000' : `${ny}/${String(ny + 1).slice(-2)}`;
},

// Epochenechter Liga-Name einer Ebene für ein Saison-Startjahr (deutsche Fußball-Pyramide):
// Ebene 2 war vor 1974/75 die Regionalliga (erst danach 2. Bundesliga); Ebene 3 Amateurliga→Oberliga→
// Regionalliga→3. Liga je nach Epoche. Genutzt in Info-Spalte + Archiv-Navleiste.
_tierName: function(level, year, lid) {
    const hl = lid && this._histLeague(lid);
    if (hl && (hl.gebiet || 'DDR') === 'DDR') return level <= 1 ? 'DDR-Oberliga' : level === 2 ? 'DDR-Liga' : level === 3 ? 'Bezirksliga' : 'tiefere Liga';
    if (level <= 1) return '1. Bundesliga';
    if (level === 2) return year < 1974 ? 'Regionalliga' : '2. Bundesliga';
    if (level === 3) return year < 1978 ? 'Amateurliga' : year < 1994 ? 'Oberliga' : year < 2008 ? 'Regionalliga' : '3. Liga';
    if (level === 4 && year >= 1994 && year < 2008) return 'Oberliga';
    return 'tiefere Liga';
},

// Ebene einer Liga-ID im Archiv-Kontext (Spielliga → Engine/GAME_DATA, Archiv-only wie DDR → _histLeague).
// Wo spielt die Liga lid nach der Saison sy weiter? Die Liga der Folgesaison, in der die MEHRHEIT ihrer Vereine steht – aber
// nur, wenn es dieselbe Liga ist (Schlüssel ohne Ebenen-Präfix, gemeinsamer Nachfolger, gleicher Name, oder sie endet genau
// jetzt und eine gleichartige beginnt: Oberliga Bayern → Bayernliga 2008). Regionalliga Nord 1973/74 → Oberliga Nord ist eine
// ANDERE Liga: wer dort landet, ist abgestiegen. Rückgabe {lid, d} (d = Ebenen-Sprung) oder null. tools/liga_schicksal_scan.cjs
_ligaFortsetzung: function(lid, sy, rows, nextLid) {
    const z = {}; (rows || []).forEach(r => { const n = nextLid[r.id]; if (n != null) z[n] = (z[n] || 0) + 1; });
    const [f, k] = Object.entries(z).sort((a, b) => b[1] - a[1])[0] || [];
    if (!f || k < rows.length / 2) return null;
    const d = this._archLevelOf(f) - this._archLevelOf(lid);
    const HX = typeof HIST_EXT !== 'undefined' ? HIST_EXT : {}, NF = HX.ligaNachfolger || {}, HL = HX.ligen || {};
    const kern = l => String(l).replace(/^h\d+d?-/, ''), nm = l => (HL[l] || GAME_DATA.leagues[l] || {}).name || l;
    const gleich = kern(lid) === kern(f) || NF[lid] === f || (NF[lid] && NF[lid] === NF[f]) || nm(lid) === nm(f)
        || (HL[lid] && HL[f] && HL[lid].lastYear === sy && HL[f].firstYear === sy + 1 && HL[lid].gebiet === HL[f].gebiet
            && HL[lid].region === HL[f].region && HL[lid].kurz === HL[f].kurz);
    return gleich ? { lid: f, d } : null;
},
// Nicht-sportliches Ausscheiden – EINE Regel für Archiv-Tabelle und Steckbrief: wer die Liga verlässt, obwohl ein schlechter
// Platzierter derselben Staffel drinbleibt, ist nicht abgestiegen. lvlF = Ebene der Liga in der Folgesaison. Nur Ligen, die es in
// DIESER Saison schon gab (avail): wer schlechter war und in eine neu gegründete Liga kam (2. Bundesliga 1974, Regionalliga 1994 –
// Zulassung über mehrere Jahre), hat den Besseren nicht verdrängt.
_archAusscheiden: function(lid, sy, rows, nextLid, avail) {
    const fort = this._ligaFortsetzung(lid, sy, rows, nextLid), lvlF = this._archLevelOf(lid) + (fort ? fort.d : 0);
    const bleibt = q => nextLid[q.id] != null && this._archLevelOf(nextLid[q.id]) <= lvlF;
    // 2. Bundesliga 1980/81: aus zwei Staffeln wurde eine, qualifiziert nach mehrjähriger Platzziffer – kein Rückzug (Ulm 5., Trier 8.)
    const umbau = lid === '2' && sy === 1980;
    const rueckzug = r => !umbau && rows.some(q => (q.g || '') === (r.g || '') && (q.rank || 0) > (r.rank || 0) && bleibt(q) && !(avail && !avail.has(nextLid[q.id])));
    return { fort, lvlF, bleibt, rueckzug };
},
// Alle historischen Tabellen einer Saison (Startjahr) ohne Datenbank: {t: {lid: rows}, wo: {id: lid}, doppel: {lid: 1}} aus HISTORY_SEED
// und HistExt; null, solange HistExt nicht entpackt ist
_histTabellen: function(sy) {
    const x = typeof HistExt !== 'undefined' && HistExt.loaded(); if (!x) return null;
    let I = this._histTabIdx;
    if (!I || I.x !== x) {
        I = this._histTabIdx = { x, j: {} };
        const add = (y, lid, rows, doppel) => { const s = parseInt(y), J = I.j[s] = I.j[s] || { t: {}, wo: {}, doppel: {} };
            if (J.t[lid]) return; J.t[lid] = rows; if (doppel) J.doppel[lid] = doppel; rows.forEach(r => { J.wo[r.id] = lid; }); };
        ((typeof HISTORY_SEED !== 'undefined' && HISTORY_SEED.seasons) || []).forEach(s => add(s.y, s.lid, s.table || []));
        Object.values(x.byKey).forEach(r => add(r.y, r.lid, r.rows, r.doppel));
    }
    return I.j[sy] || { t: {}, wo: {}, doppel: {} };
},
// Steckbrief-Saisonhistorie vor dem Sim-Start: nicht-sportlicher Abgang nach Saison sy ({art:'raus'|'weg', tip}) oder null.
// raus = steht danach tiefer, weg = in keiner Tabelle; Fusion, Ligaauflösung und das Ende der DDR sind keiner.
_histRaus: function(id, lid, sy) {
    if (!sy || sy + 1 >= (Engine.startYear || 2025)) return null;
    const J = this._histTabellen(sy), N = this._histTabellen(sy + 1); if (!J || !J.t[lid]) return null;
    const ddr = this._histGebiet(lid) === 'DDR'; if (ddr && sy >= 1990) return null;
    const rows = J.t[lid], me = rows.find(r => r.id === id); if (!me) return null;
    const next = {}; rows.forEach(r => { const n = N.wo[r.id]; if (n != null && this._histGebiet(n) === this._histGebiet(lid)) next[r.id] = n; });
    const A = this._archAusscheiden(lid, sy, rows, next, new Set(Object.keys(J.t)));
    if (A.bleibt(me) || !A.rueckzug(me)) return null;
    const fu = HistExt.nachfolger(id); if (fu && fu.jahr === sy + 1) return null;
    const ex = next[id] == null && HistExt.nachfolgerExtern(id); if (ex && parseInt(ex.jahr) === sy + 1) return null;
    const pl = `Platz ${me.rank}, schlechter Platzierte blieben in der Liga`;
    return next[id] != null ? { art: 'raus', tip: `kein sportlicher Abstieg, sondern Rückzug oder Lizenzentzug (${pl}) – danach ${this._archLeagueName(next[id], sy + 1)}` }
        : { art: 'weg', tip: `kein sportlicher Abstieg (${pl}) – danach in keiner Tabelle: Rückzug, nicht erfasste Liga, Auflösung oder neuer Name` };
},
// Auf- oder Abstieg nach einer Saison vor dem Sim-Start: 'N' | 'A' | '' (geblieben, Reform, DDR-Ende) oder null (Folgesaison unbekannt).
// Gleicher Maßstab wie die Archiv-Tabelle: Ebene der Folgesaison gegen lvlF – rutscht die ganze Liga eine Ebene tiefer (Regionalliga
// 2008, Oberliga 1994), ist das kein Abstieg. Doppelsaison 2019–21: verglichen wird mit 2021/22. Nutzer 25.12.2026
_histWechsel: function(id, lid, sy) {
    if (!sy || !lid || sy + 1 >= (Engine.startYear || 2025)) return null;
    const J = this._histTabellen(sy); if (!J || !J.t[lid]) return null;
    const N = this._histTabellen(sy + (J.doppel[lid] ? 2 : 1)), geb = this._histGebiet(lid);
    if (geb === 'DDR' && sy >= 1990) return '';   // Eingliederung in die gesamtdeutschen Ligen
    const rows = J.t[lid], next = {};
    rows.forEach(r => { const n = N.wo[r.id]; if (n != null && this._histGebiet(n) === geb) next[r.id] = n; });
    if (next[id] == null) return null;
    const { lvlF } = this._archAusscheiden(lid, sy, rows, next, new Set(Object.keys(J.t))), nl = this._archLevelOf(next[id]);
    return nl < lvlF ? 'N' : nl > lvlF ? 'A' : '';
},
// Warum fehlt der Verein in den Jahren a..b? st = Saisons des Ligaverlaufs. Rückgabe {t} (Text für Diagramm, Info und Liste) je Jahr.
// Maßstab sind die Mitabsteiger davor bzw. Mitaufsteiger danach: fehlen auch sie, ist die LIGA nicht erfasst, sonst fehlt nur der Verein.
_histLuecke: function(id, y, vor, nach) {
    const J = this._histTabellen(y); if (!J) return null;
    const P = vor && this._histTabellen(vor.y), N = nach && this._histTabellen(nach.y);
    const name = p => this._archLeagueName(p.lid, p.y);
    if (vor && vor.y === y - 1 && P.doppel[vor.lid]) return { t: `Doppelsaison ${P.doppel[vor.lid]} – steht unter ${this._seasonStrOf(vor.y)}` };
    const vg = HistExt.vorgaenger(id);
    if (!vor && vg && vg.jahr > y) return { t: `Verein entstand ${vg.jahr} durch Fusion` };
    const neu = !vor && ((HistExt.vermerk(id) || []).find(v => v.neu) || {}).neu;   // Neugründung (tools/hist_vermerk.json, VfR Heilbronn 96/18)
    if (neu > y) return { t: `Verein erst ${neu} gegründet` };
    if (!vor && !nach) return null;
    // Anteil der Vereine einer Tabelle, die in Saison Z irgendwo stehen – kaum einer: die Liga selbst fehlt dort
    const da = (rows, Z) => rows.filter(r => r.id !== id && Z.wo[r.id] != null);
    const pruef = (p, Z, Zy) => {
        const rows = (this._histTabellen(p.y).t[p.lid] || []); if (!rows.length) return null;
        const drin = da(rows, Z);
        if (drin.length < rows.length / 3) return Zy === 2020 ? 'corona' : 'selbst';
        const L = this._archLevelOf(p.lid), tiefer = drin.filter(r => this._archLevelOf(Z.wo[r.id]) > L).length;
        const weg = rows.filter(r => r.id !== id && Z.wo[r.id] == null).length;
        return weg ? 'liga' : tiefer ? 'verein' : 'offen';
    };
    const g = vor ? pruef(vor, this._histTabellen(vor.y + 1), vor.y + 1) : pruef(nach, this._histTabellen(nach.y - 1), nach.y - 1);
    if (g === 'corona' && y === 2020) return { t: 'Corona-Saison ohne eigene Tabelle' };
    if (g === 'corona' || g === 'selbst') return { t: `Liga nicht erfasst (${name(vor || nach)})` };
    const raus = vor && this._histRaus(id, vor.lid, vor.y), wie = raus ? `nach Rückzug aus ${name(vor)}: ` : '';
    if (g === 'verein') return { t: `${wie || `nach Abstieg aus ${name(vor || nach)}: `}Verein in keiner Tabelle` };
    if (!vor) return { t: `Liga nicht erfasst (vor Aufstieg in ${name(nach)})` };
    return { t: wie ? wie + 'Liga nicht erfasst' : `Liga nicht erfasst (unter ${name(vor)})` };
},
// Letzte Ansicht über das Neuladen retten (Nutzer 12/2026): Saison + Reiter der Ligatabelle, je Spielstand. Die Saison steht als Jahr
// da, nicht als Index – der verschiebt sich mit jeder gespielten Saison.
_ansichtMerken: function(lid) {
    const h = this.viewHistoryOffset !== null ? Engine.history[this.viewHistoryOffset] : null;
    try { localStorage.setItem('ba_ansicht', JSON.stringify({ lid, s: Engine.saveId || null, y: this.viewArchivedSeason ? this.viewArchivedSeason.y : h ? h.year : null, tv: this.tableView || 'gesamt' })); } catch (e) {}
},
_ansichtHolen: function(lid) {
    let a = null; try { a = JSON.parse(localStorage.getItem('ba_ansicht')); } catch (e) {}
    if (!a || a.lid !== lid || a.s !== (Engine.saveId || null)) return;
    if (a.tv) this.tableView = a.tv;
    if (!a.y || a.y === Engine.getFormattedSeason()) return;
    const i = Engine.history.findIndex(h => h.year === a.y);
    if (i >= 0) this.viewHistoryOffset = i; else this.viewArchivedSeason = { y: a.y, lid };
},
// Relegationsduell des Vereins in Saison y aus archive.relegation: {sieg, tip} oder null. Ob er Verteidiger oder Aufstiegskandidat war,
// sagt der Verbleib (geblieben + gewonnen = Klasse gehalten), nicht lH/lA – die sind bei historischen Duellen nur geschätzt.
_releDuell: function(id, y) {
    const P = y === Engine.getFormattedSeason() && Engine.saisonPlan && Engine.saisonPlan();   // laufende Saison, alles gespielt
    const R = P ? { results: P.rele } : ((Engine.archive && Engine.archive.relegation) || []).find(r => r.y === y);
    const g = R && (R.results || []).find(e => e.runde && e.runde.tab.some(x => x.id === id));   // Aufstiegsrunde zur Regionalliga
    if (g) return { sieg: g.runde.auf.includes(id), runde: 1, tip: `${g.match}: Platz ${g.runde.tab.findIndex(x => x.id === id) + 1} von ${g.runde.tab.length}` };
    const e = R && (R.results || []).filter(e => e.hId && e.aId && (e.hId === id || e.aId === id)).pop(); if (!e) return null;
    const nm = i => (Engine.teams[i] || GAME_DATA.teams[i] || {}).name || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[i]) || i;
    return { sieg: e.winnerId === id, ohne: e.zw === 1, tip: `Relegation: ${nm(e.hId)} – ${nm(e.aId)} ${e.result || ''}`.trim() };
},
// Laufende Saison, Relegation oder Aufstiegsrunde schon entschieden: Zone nach dem Ausgang statt „⇄ … (Relegation)“ – sonst sah die Tabelle
// bis zum Saisonwechsel so aus, als stünde sie noch aus (Nutzer 28.12.2026). Zwangsabsteiger behalten ihre eigene Anzeige
_releStand: function(t, ft, lid) {
    const R = Engine.relegation, l = Engine.leagues[lid];
    if (!R || R.y !== Engine.getFormattedSeason() || !l || Engine._zwangBekannt().has(t.id)) return null;
    const auf = (ziel, wort, tip) => ziel ? { cls: 'row-fix-up', full: `▲ ${ziel.name} (${wort})`, compact: `▲ ${ziel.id} ⇄`, col: 'var(--c-fix-up)', ziel: ziel.id, tip } : null;
    const nm = i => (Engine.teams[i] || {}).name || i, dabei = Object.values(R.d);
    const g = dabei.find(d => d.auf && d.feld.some(x => x.id === t.id));
    if (g) { const I = Engine._RUNDEN[g.k], T = Engine._rundeTab(g), tip = `${I.name}: Platz ${T.findIndex(x => x.id === t.id) + 1} von ${T.length}`;
        return g.auf.includes(t.id) ? auf(Engine.leagues[I.ziel], 'Aufstiegsrunde', tip) : this._releGeblieben({ runde: 1, sieg: false, tip }); }
    const d = dabei.filter(d => d.winnerId && (d.hoch === t.id || d.tief === t.id)).pop();   // das letzte Duell zählt (Halbfinale, dann Endspiel)
    if (!d) return null;
    const vor = d.hin || { s1: 0, s2: 0 }, tip = `Relegation: ${nm(d.hoch)} – ${nm(d.tief)} ${vor.s1 + d.rueck.s1}:${vor.s2 + d.rueck.s2}`, sieg = d.winnerId === t.id;
    const gr = Engine._grpVon(d.k), x = gr && (Engine._grpStand(gr).feld.find(f => f && f.id === t.id) || {});
    if (gr && sieg && !Engine._grpFinal(d.k)) return { cls: x.h ? 'row-var-down' : 'row-var-up', full: gr === 'bw' ? '⇄ 2. Runde der Aufstiegsspiele' : '⇄ Endspiel der Relegation', compact: '⇄ ✓', col: x.h ? 'var(--c-var-down)' : 'var(--c-var-up)', ziel: '', tip, rele: 1 };
    if (gr && !x.h) return !sieg ? this._releGeblieben({ sieg: false, tip }) : Engine._grpHalt(gr) || Engine._GRP[gr].auf ? auf(Engine.leagues[Engine._GRP[gr].ziel], Engine._grpHalt(gr) ? 'Relegation' : 'Aufstiegsspiele', tip)
        : { cls: 'row-var-up', full: '⇄ rückt nach, wenn ein Platz frei ist', compact: '⇄ ✓', col: 'var(--c-var-up)', ziel: '', tip, rele: 1 };
    if (!gr && (d.k === 'rl' || d.tief === t.id)) return sieg ? auf(Engine.findTarget(ft, l.level - 1, lid), 'Relegation', tip) : this._releGeblieben({ sieg: false, tip });
    if (sieg) return this._releGeblieben({ sieg: true, tip });
    const z = Engine.findTarget(ft, l.level + 1, lid);
    return z ? { cls: 'row-fix-down', full: `▼ ${z.name} (Relegation)`, compact: `▼ ${z.id} ⇄`, col: 'var(--c-fix-down)', ziel: z.id, tip } : null;
},
// Relegation Bayern hat begonnen: die Paarungen stehen fest – ein anderer Verein auf diesen Plätzen spielt keine (z. B. Reserve, deren Erste herunterkommt)
_releByFest: function(id, lid) {
    if (lid !== '4-5') {   // Hessenliga, Bayernligen, NOFV-Oberligen: Feld ab dem ersten Duell gespeichert
        const F = Engine.relegation && Engine.relegation.y === Engine.getFormattedSeason() && Engine.relegation.f || {}, g = Object.keys(F).find(g => Engine._GRP[g].feld.some(x => x[0] === lid && x[1] === 'h'));
        return !!g && !F[g].feld.some(x => x && x.id === id);
    }
    const R = Engine.relegation, D = R && R.y === Engine.getFormattedSeason() ? Object.keys(Engine._RELE_BY).map(k => R.d[k]).filter(Boolean) : [];
    return D.length > 0 && !D.some(d => d.hoch === id);
},
// Zone für einen Relegationsteilnehmer, der in seiner Liga blieb (beide Saison-Ansichten)
_releGeblieben: function(d) {
    if (d.runde) return { cls: 'row-var-up', full: '⇄ Aufstiegsrunde verpasst', compact: '⇄ ✗', col: 'var(--c-var-up)', ziel: '', tip: d.tip, rele: 1 };
    if (d.sieg && d.ohne) return { cls: 'row-var-up', full: '⇄ gewonnen, kein Platz frei', compact: '⇄ –', col: 'var(--c-var-up)', ziel: '', tip: d.tip + ' – kein Platz in der höheren Liga frei', rele: 1 };
    return d.sieg ? { cls: 'row-var-down', full: '⇄ Relegation gewonnen', compact: '⇄ ✓', col: 'var(--c-var-down)', ziel: '', tip: d.tip + ' – Klasse gehalten', rele: 1 }
        : { cls: 'row-var-up', full: '⇄ Relegation verloren', compact: '⇄ ✗', col: 'var(--c-var-up)', ziel: '', tip: d.tip + ' – Aufstieg verpasst', rele: 1 };
},
_archLevelOf: function(lid) {
    const l = Engine.leagues[lid] || GAME_DATA.leagues[lid];
    if (l && l.level) return l.level;
    const hl = this._histLeague(lid);
    if (hl) return hl.level;
    return lid === '1' ? 1 : lid === '2' ? 2 : 99;
},
// Anzeigename einer Liga-ID im Archiv: Spitzenligen epochenecht (Ebene 2 war vor 1974 die Regionalliga),
// der Unterbau trägt seinen echten Staffelnamen – "tiefere Liga" bleibt nur, wo die Liga unbekannt ist.
// Name einer historischen Liga in der Saison sy (Startjahr): einzelne Saisons hießen anders (HIST_EXT.ligen[].namen –
// Landesliga Berlin 1991/92, Badenliga 1977/78). EINE Liga, EINE Ewige Tabelle, nur der Name wechselt (Nutzer 24.10.2026).
_histNamenEintrag: function(hl, sy) { return (sy && hl && (hl.namen || []).find(n => sy >= n.von && sy <= n.bis)) || null; },
_histNameIn: function(hl, sy) { const n = this._histNamenEintrag(hl, sy); return n ? n.name : hl.name; },
// Spiel-Liga mit damals anderem Namen (HIST_EXT.ligaNamen, Wikipedia-geprüft: Niederrheinliga 2008–12, Verbandsliga Berlin bis 2007/08)
_spielNameIn: function(lid, sy) {
    const L = sy && typeof HIST_EXT !== 'undefined' && HIST_EXT.ligaNamen && HIST_EXT.ligaNamen[lid];
    return (L && L.find(n => sy >= n.von && sy <= n.bis)) || null;
},
_archLeagueName: function(lid, sy) {
    const hl = this._histLeague(lid);
    if (hl) return this._histNameIn(hl, sy);
    const lv = this._archLevelOf(lid);
    if (lv <= 3) return this._tierName(lv, sy, lid);
    const sn = this._spielNameIn(lid, sy); if (sn) return sn.name;
    return (Engine.leagues[lid] || GAME_DATA.leagues[lid] || {}).name || this._tierName(lv, sy, lid);
},

// Nächsthöhere Liga für den Ligaverlauf. Historische Ligen haben keinen Eintrag in UP_MAP: DDR-Bezirksliga → DDR-Liga →
// DDR-Oberliga, BRD Ebene 3 → 2. Bundesliga, Ebene 2 (Regionalliga) → Bundesliga. Vor 1974 hat Ebene 2 keine Tabelle
// unter '2' – das Band wird dann aus der nächsten Saison geschätzt (schraffiert).
_archUpOf: function(l, jahr) {
    const h08 = typeof HIST_EXT !== 'undefined' && HIST_EXT.hoch2008;
    if (h08 && h08[l] && (jahr == null ? this._histLeague(l) : jahr >= 2008 && jahr <= 2011)) return h08[l];
    // Oberligen 1994–2008 (Ebene 4): Regionalliga darüber wechselt 2000 (vier → zwei); ohne Jahr die letzte Zuordnung
    const h94 = typeof HIST_EXT !== 'undefined' && HIST_EXT.hoch1994 && HIST_EXT.hoch1994[l];
    if (h94) return (h94.find(e => jahr != null && jahr >= e[0] && jahr <= e[1]) || h94[h94.length - 1])[2];
    const h = this._histLeague(l);
    if (h) {
        if ((h.gebiet || 'DDR') === 'DDR') return h.level === 3 ? 'h2d-ddrliga-ddrliga' : h.level === 2 ? 'ddr1' : null;
        return h.level === 3 ? '2' : h.level === 2 ? '1' : null;
    }
    return (typeof Engine !== 'undefined' && Engine.UP_MAP[l]) || (l === '2' ? '1' : l === '3' ? '2' : null);
},

// Kurzname einer historischen Liga für enge Zellen: Kürzel + Region ("AL Hessen", "BZL Karl-Marx-Stadt").
// Quellenhinweis für die historischen Tabellen aus app/history_ext.js (Nutzerwunsch: Quellen offen nennen).
_histQuelle: function() {
    return `<span style="font-size:11px;color:var(--muted)">Quellen: f-archiv.de, ifosta.de, Wikipedia, fussball.de, fussball-ddr.de, RSSF</span>`;
},
_histKurzName: function(lid, sy) {
    const h = this._histLeague(lid), n = this._histNamenEintrag(h, sy);   // Saison mit eigenem Namen: Kürzel aus diesem Namen
    if (!n && this._kurzMap()[lid]) return this._kurzMap()[lid];   // eigenes Kürzel (app/nav_stil.js)
    if (!h) return lid;
    const name = n ? n.name : h.name, kurz = n ? n.kurz : h.kurz;
    const rest = name.split(' ').slice(1).join(' ');
    return kurz && rest ? kurz + ' ' + rest : name;
},

// Heutige Liga in einer Saison OHNE eigene Tabelle (gab es noch nicht / keine Daten): Nachbarn nach Ebene raten geht nur, wo die
// Ebene damals dieselbe war – bis Ebene 4 und nicht im Osten bis einschließlich 1990/91 (letzte DDR-Saison). Darunter verschob 2008 alles um eine Ebene (Westfalenliga
// 1985 = Verbandsliga Ebene 4, 1995 Ebene 5, heute 6), und die Sachsenliga stand 1989/90 sonst zwischen westdeutschen Landesligen
// (Nutzerbefund 05.11.2026). Prüfung .claude/skills/run/pyramide_fehlliga_check.mjs
_ARCH_OST: [['Mecklenburg-Vorpommern', ['rostock', 'schwerin', 'neubrandenburg']], ['Brandenburg', ['potsdam', 'frankfurtoder', 'cottbus']],
    ['Berlin', ['berlin']], ['Sachsen-Anhalt', ['halle', 'magdeburg']], ['Thüringen', ['erfurt', 'gera', 'suhl']],
    ['Sachsen(?!-Anhalt)', ['dresden', 'leipzig', 'karlmarxstadt']]],
// Vorgänger, die NICHT als ligaNachfolger eingetragen sind (eine Liga damals, zwei heute)
_ARCH_DAMALS_KERN: { '6-25': ['westfalen-verbandsliga'], '6-26': ['westfalen-verbandsliga'] },
// Saisons OHNE WERTUNG vor dem Sim-Start (Nutzer 26.12.2026, Anlass Rot-Weiss Essen 1993/94): die Tabelle führt den Verein mit 0 Spielen,
// die Saison zählt als Jahr, sonst nichts. Grund (und sportliche Bilanz) je 'id|Startjahr' aus den Saisonartikeln der deutschen Wikipedia,
// Stand 26.12.2026; ohne Eintrag steht nur „ohne Wertung“ – keine Gründe raten
_OW_GRUND: {
    'rotweissessen_1127|1993': ['Lizenz während der Saison entzogen', '9-11-18, 44:60 Tore; Gegner behielten ihre Ergebnisse'],
    'hist_fa_traktormirow|1964': ['Rückzug in der Rückrunde (21. Spieltag)'],
    'hist_fa_chemieboehlenii|1978': ['Rückzug vor Saisonbeginn'],
    'hist_fa_hummelsbuettlersv|1986': ['Rückzug nach dem 14. Spieltag'],
    'ksvhessenkassel_994|1997': ['Konkurs in der Winterpause'],
    'tuerkguecuemuenchen_20|2021': ['Rückzug nach dem 31. Spieltag'],
    'djksportfreundebadhomburg_1063|1998': ['Rückzug nach dem 16. Spieltag (Finanzen)'],
    'hist_fa_baesweiler09|1999': ['Rückzug während der Saison'],
    'hist_fa_harburgertb|2000': ['Rückzug im Dezember 2000'],
    'greifswalderfc_699|2001': ['Insolvenz'],
    'bfcdynamo_701|2001': ['Insolvenz'],
    'bsgstahlriesa_891|2001': ['Insolvenz nach Saisonende'],
    'eintrachtnorderstedt_480|2002': ['Rückzug vor dem ersten Spieltag'],
    'hist_fa_rheydtersv|2002': ['Insolvenz, Spielbetrieb nach dem 9. Spieltag eingestellt'],
    'hist_fa_1fcpforzheim|2003': ['Insolvenz im April 2004'],
    '1fcschweinfurt05_17|2004': ['Insolvenz im Oktober 2004'],
    'hist_stahleisenhuettenstadt|2004': ['Insolvenz kurz nach Saisonstart'],
    'scfortunakoeln_1074|2004': ['Spielbetrieb nach dem 18. Spieltag eingestellt'],
    'hist_fa_psiyurdumsporkoeln|2005': ['Insolvenz, Spielbetrieb nach dem 18. Spieltag eingestellt'],
    'hist_fa_svweingarten|2005': ['Insolvenz, Rückzug vor Saisonbeginn'],
    'hist_fa_fckutzhof|2006': ['Insolvenz, Rückzug vor Saisonbeginn'],
    'hist_fa_svyesilyurt|2007': ['Rückzug im November 2007'],
    'ssvulm1846_906|2010': ['Insolvenz im Januar 2011'],
    'vfbluebeck_638|2012': ['Insolvenz, Rückzug in der Winterpause'],
    'vfcplauen_837|2014': ['Insolvenz im Januar 2015'],
    'rotweisserfurt_824|2019': ['Rückzug im Januar 2020 (Zahlungsunfähigkeit)'],
    'sgwattenscheid09_1210|2019': ['Insolvenzantrag, Rückzug im Herbst 2019'],
    'kfcuerdingen05_1140|2024': ['Insolvenz, Spielbetrieb im April 2025 eingestellt'],
    'spvgfrechen20_1083|1998': ['Rückzug während der Saison'],
    'hist_fa_gfcdueren09|1998': ['Rückzug während der Saison'],
    'hist_fa_tuslangerwehe|1999': ['Rückzug während der Saison'],
    'hist_fb_fcbremerhavenii|2000': ['Rückzug nach dem 8. Spieltag'],
    'hist_fa_ssvkoerrenzig|2000': ['Rückzug während der Saison'],
    'hist_fa_eschweilersg|2001': ['Rückzug während der Saison'],
    'hist_fb_svhuelser_nv|2002': ['Rückzug während der Saison'],
    'hist_fa_tsceuskirchen|2004': ['Rückzug während der Saison'],
    '1fckleve_1149|2010': ['Rückzug im Dezember 2010'],
    'hist_fa_vflkirchheimteck|2011': ['Rückzug vor Saisonbeginn (Finanzen)'],
    'hist_fa_eintrachtnordhorn|2011': ['Insolvenz im Februar 2012'],
    'tuerkiyemsporberlin_790|2011': ['Insolvenz, Spielbetrieb im Dezember 2011 eingestellt'],
    'hist_fa_1fcgera03|2011': ['Insolvenz, Rückzug im Februar 2012'],
    'tsvwulsdorf_463|2012': ['im März 2013 nach drei Nichtantritten ausgeschlossen'],
    'hist_wk_fcsylt|2012': ['Rückzug nach dem 9. Spieltag'],
    'hist_wk_fcelmshorn|2014': ['Rückzug im Dezember 2014 (Finanzen)'],
    'hist_wk_svnzweibruecken|2015': ['Rückzug im Januar 2016'],
    'hist_fa_schassel|2017': ['Rückzug nach dem 12. Spieltag'],
    'hist_fa_tsceuskirchen|2018': ['Rückzug vor Saisonbeginn'],
    'hist_wk_tsvschilksee|2018': ['nach drei Nichtantritten aus der Wertung genommen'],
    'hist_wk_vfl05hohensteinernstthal|2019': ['Rückzug im Januar 2020'],
    'vfbmerseburg_897|2021': ['Rückzug in der Winterpause'],
    'hist_svroechlingvoelklingen|2021': ['Rückzug im Mai 2022 (Spielermangel)'],
    'bcviktoriagleschpaffendorf_1087|2023': ['Rückzug während der Saison'],
    'svstraelen_1135|2023': ['Rückzug in der Winterpause'],
    'cfchertha06_713|2023': ['Insolvenz, Auflösung im Februar 2024'],
    'tusboevinghausen_1213|2024': ['Insolvenz, Rückzug im März 2025'],
    'hist_fa_1fclokleipzigii|2003': ['Insolvenz des VfB Leipzig im Februar 2004'],
    'hist_dresdnersc|2005': ['Insolvenz im April 2006'],
    'hist_fb_nfvgelbweissgoerlitz|2016': ['Rückzug'],
    'hist_fb_svolbernhau|2018': ['Rückzug nach dem 9. Spieltag']
},
_owText: function(id, jahr) {
    const g = this._OW_GRUND[id + '|' + jahr];
    return (g ? g[0] + ' – ' : '') + 'ohne Wertung' + (g && g[1] ? ` (sportlich ${g[1]})` : '');
},
// Alle Zeilen ohne gewertete Spiele: {byId, byLid} je [{id, y, jahr, lid}], null solange HistExt gepackt ist. Hat die ganze Tabelle/Staffel
// keine Zahlen (2. Amateurliga Südwest 1966/67), fehlen nur die Daten – kein Hinweis. Gewertete Covid-Vorrunde = hat Spiele.
_owIdx: function() {
    const x = typeof HistExt !== 'undefined' && HistExt.loaded(); if (!x) return null;
    if (this._owC && this._owC.x === x) return this._owC;
    const C = this._owC = { x, byId: {}, byLid: {} }, RM = HistExt.remap(), sp = r => r.s + r.u + r.n;
    const nimm = (y, lid, rows, vr) => rows.forEach(r => {
        if (sp(r) || !rows.some(q => (q.g || '') === (r.g || '') && sp(q)) || (vr || []).some(v => v.rows.some(q => q.id === r.id && sp(q)))) return;
        const o = { id: RM[r.id] || r.id, y, jahr: parseInt(y), lid };
        (C.byId[o.id] = C.byId[o.id] || []).push(o); (C.byLid[lid] = C.byLid[lid] || []).push(o);
    });
    ((typeof HISTORY_SEED !== 'undefined' && HISTORY_SEED && HISTORY_SEED.seasons) || []).forEach(s => nimm(s.y, s.lid, s.table || []));
    for (const lid in x.byLid) x.byLid[lid].forEach(rec => nimm(rec.y, lid, rec.rows, rec.kumS ? null : rec.vr));
    for (const id in C.byId) C.byId[id].sort((a, b) => a.jahr - b.jahr);
    return C;
},
// Rückzug während der Saison (Engine.RUECKZUG_ART): „zg.“ + sichtbare Zeile, wie gewertet wird (mobil unter dem Namen, .strf-txt)
_ZG_TEXT: { A: 'zurückgezogen – alle Spiele annulliert', C: 'zurückgezogen – Hinrunde gewertet, Rückrunde gestrichen',
    D: 'zurückgezogen – Spiele bis zum Rückzug gewertet, Rest gestrichen', B: 'zurückgezogen – Restspiele 2:0 für den Gegner gewertet' },
_zgHtml: function(zg, extra) {
    const txt = this._ZG_TEXT[zg.v] || 'zurückgezogen';
    return ` <span class="zg" title="${this._attr(txt + ' (nach dem ' + zg.k + '. Spiel)' + (extra || ''))}">zg.</span><span class="strf-txt">${txt}</span>`;
},
// Zwangsabstieg, der schon während der Saison feststeht (Engine.sonderMeldungen, Nutzer 14.11.2026): „ZA“ + Grund wie bei „zg.“
_ZA_TEXT: { insolvenz: 'Insolvenz – steht als Zwangsabsteiger fest', antrag: 'keinen Lizenzantrag gestellt – steht als Absteiger fest',
    lizenz: 'keine Lizenz für die neue Saison – Zwangsabstieg', abmeldung: 'meldet die Mannschaft ab – Zwangsabstieg' },
// Meldung eines Vereins, sofern sie am angezeigten Termin schon feststeht (vergangener Spieltag der laufenden Saison: nur bis dahin)
_sonderMeldung: function(id, lid) {
    if (this.viewHistoryOffset !== null || typeof Engine.sonderMeldungen !== 'function') return null;
    const m = Engine.sonderMeldungen(lid).find(x => x.id === id);
    if (!m || this.matchdayViewIdx === null) return m || null;
    const h = Engine.matchdayHistory[this.matchdayViewIdx], bis = h && h.md;
    return bis == null || m.t == null || m.t <= bis ? m : null;
},
_zaHtml: function(id, lid) {
    const m = this._sonderMeldung(id, lid);
    if (!m || m.art === 'zg') return '';
    const txt = this._ZA_TEXT[m.art] || 'Zwangsabstieg';
    return ` <span class="zg" title="${this._attr(txt + ' (' + m.md + '. Spieltag)')}">ZA</span><span class="strf-txt">${txt}</span>`;
},
// Meldezeilen unter den Ergebnissen eines Spieltags: was an genau diesem Liga-Spieltag feststand (Rückzug, Zwangsabstieg)
_sonderMeldZeilen: function(lid, md, t) {   // t = Termin der Ansicht (mit Kalender genauer als die Spieltagsnummer)
    if (this.viewHistoryOffset !== null || typeof Engine.sonderMeldungen !== 'function') return '';
    const nm = id => (Engine.teams[id] || GAME_DATA.teams[id] || {}).name || id;
    const z = Engine.sonderMeldungen(lid).filter(m => m.t != null && t != null ? m.t === t : m.md === md).map(m => {
        const n = `<b onclick="event.stopPropagation();App.showSteckbrief('${m.id}')" style="cursor:pointer">${nm(m.id)}</b>`;
        const txt = m.art === 'zg' ? `${n} zieht seine Mannschaft zurück – ${(this._ZG_TEXT[m.v] || 'zurückgezogen').replace(/^zurückgezogen – /, '')}`
            : m.art === 'insolvenz' ? `${n}: Insolvenzverfahren eröffnet – der Verein steht als Zwangsabsteiger fest und spielt die Saison zu Ende`
            : m.art === 'antrag' ? `${n} stellt keinen Lizenzantrag für die neue Saison und steht als Absteiger fest`
            : m.art === 'lizenz' ? `${n} erhält keine Lizenz für die neue Saison – Zwangsabstieg`
            : `${n} meldet die Mannschaft für die neue Saison ab – Zwangsabstieg`;
        return `<div>🚨 ${txt}</div>`;
    });
    return z.length ? `<div class="res-streaks res-meld">${z.join('')}</div>` : '';
},
// „Steht fest“ (Nutzer 14.11.2026): Meister, Aufstieg, Europapokal, Relegation (beide Richtungen), Abstieg. Gefülltes Kästchen mit
// Symbol AN DER PLATZZAHL – nicht zu verwechseln mit den Vorjahres-Kürzeln „(M, N ↑)“ hinter dem Namen (Nutzer: „unterscheiden können“)
_FEST: { meister: ['🏆', 'Meister', 'fest-m'], auf: ['⬆', 'Aufstieg', 'fest-a'],
    // Meister mit Zusatz (Nutzer 15.11.2026): Zeichen unten rechts im Pokal; „kein Aufstieg“ wahlweise ausgegraut (Einstellungen)
    meister_auf: ['🏆', 'Meister – Aufstieg sicher', 'fest-m', '✓', 'mk-ok'], meister_rele: ['🏆', 'Meister – muss ins Aufstiegsspiel', 'fest-m', '↕', 'mk-rel'],
    meister_nein: ['🏆', 'Meister – kein Aufstieg', 'fest-m', '✗', 'mk-no'],
    cl: ['★', 'Champions League', 'fest-cl'], el: ['★', 'mindestens Europa League', 'fest-el'], ecl: ['★', 'mindestens Conference League', 'fest-ecl'],
    rele_up: ['↕', 'Relegation um den Aufstieg', 'fest-ru'], rele_down: ['↕', 'Relegation gegen den Abstieg', 'fest-rd'], ab: ['⬇', 'Abstieg', 'fest-ab'] },
// Liga-Spieltag der Ansicht: laufend = jetzt (null), vergangener Termin = gespielte Liga-Spieltage bis dahin
_festBisMd: function(lid) {
    if (this.matchdayViewIdx === null) return null;
    const h = Engine.matchdayHistory[this.matchdayViewIdx], K = Engine.kalender;
    if (!h || h.md == null || !K || !K.liga || !K.liga[lid]) return null;
    return Engine._standMd(lid, h.md);
},
_festHtml: function(art, praefix) {
    const f = this._FEST[art];
    if (!f) return '';
    const grau = art === 'meister_nein' && this._meisterGrau(), tip = (praefix || 'steht fest: ') + f[1];
    return `<span class="fest ${grau ? 'fest-mg' : f[2]}" title="${tip}" onclick="App._toggleInfo && App._toggleInfo(this,event)" data-f="${tip}"><span class="pk">${f[0]}</span>${f[3] && !grau ? `<span class="mk ${f[4]}">${f[3]}</span>` : ''}</span>`;
},
// Einstellung „Meister ohne Aufstieg“: rotes ✗ im Pokal (Standard) oder ausgegrauter Pokal (Nutzer 15.11.2026)
_meisterGrau: function() {
    if (this._mGrau == null) { try { this._mGrau = localStorage.getItem('ba_meister_stil') === 'grau'; } catch (e) { this._mGrau = false; } }
    return this._mGrau;
},
_meisterGrauSetzen: function(an) {
    this._mGrau = !!an;
    try { localStorage.setItem('ba_meister_stil', an ? 'grau' : 'x'); } catch (e) {}
    this.showEinstellungen();
    if (this.activeLeague && this.activeLeague !== '__pokal__') this.loadLeague(this.activeLeague);
},
// ··· → ⚙️ Einstellungen (erste Option: Darstellung des Meisters ohne Aufstieg)
showEinstellungen: function() {
    const g = this._meisterGrau();
    const opt = (an, txt, vorschau) => `<label style="display:flex;align-items:center;gap:10px;padding:8px 0;cursor:pointer">
        <input type="radio" name="mstil" ${g === an ? 'checked' : ''} onchange="App._meisterGrauSetzen(${an})" style="width:18px;height:18px">
        <span style="font-size:20px;min-width:30px">${vorschau}</span><span>${txt}</span></label>`;
    const x = `<span class="fest fest-m"><span class="pk">🏆</span><span class="mk mk-no">✗</span></span>`, gr = `<span class="fest fest-mg"><span class="pk">🏆</span></span>`;
    this.openModal('Einstellungen', `<div style="max-width:520px">
        <h3 style="margin:4px 0 6px">Meister ohne Aufstieg</h3>
        <p style="color:var(--muted);font-size:13px;margin:0 0 6px">Wie die Tabelle einen Meister kennzeichnet, der sicher nicht aufsteigt (Zwangsabstieg, Verzicht) – auch in vergangenen Saisons.</p>
        ${opt(false, 'Pokal mit rotem ✗', x)}${opt(true, 'ausgegrauter Pokal', gr)}</div>`, false);
},
// Zeilen unter den Ergebnissen: was an genau diesem Liga-Spieltag NEU feststand
_festZeilen: function(lid, md) {
    if (this.viewHistoryOffset !== null || typeof Engine.stehtFest !== 'function' || !md) return '';
    if (!this.zonesCache) this.zonesCache = Engine.calcZones();
    const jetzt = Engine.stehtFest(lid, md, this.zonesCache), vor = md > 1 ? Engine.stehtFest(lid, md - 0.0005, this.zonesCache) : {};   // Stand unmittelbar davor (auch nach Nachholspielen)
    const nm = id => `<b onclick="event.stopPropagation();App.showSteckbrief('${id}')" style="cursor:pointer">${(Engine.teams[id] || GAME_DATA.teams[id] || {}).name || id}</b>`;
    const satz = { meister: n => `${n} ist Meister`, auf: n => `${n} steht als Aufsteiger fest`, cl: n => `${n} spielt sicher Champions League`, el: n => `${n} hat mindestens die Europa League sicher`, ecl: n => `${n} hat mindestens die Conference League sicher`,
        meister_auf: n => `${n} ist Meister und steigt auf`, meister_rele: n => `${n} ist Meister und spielt um den Aufstieg`, meister_nein: n => `${n} ist Meister – ohne Aufstieg`,
        rele_up: n => `${n} hat mindestens die Aufstiegsrelegation sicher`, rele_down: n => `${n} muss in die Relegation gegen den Abstieg`, ab: n => `${n} steht als Absteiger fest` };
    const ord = ['meister', 'meister_auf', 'meister_rele', 'meister_nein', 'auf', 'cl', 'el', 'ecl', 'rele_up', 'rele_down', 'ab'];
    const z = Object.entries(jetzt).filter(([id, a]) => vor[id] !== a).sort((a, b) => ord.indexOf(a[1]) - ord.indexOf(b[1]))
        .map(([id, a]) => `<div>${this._festHtml(a)} ${satz[a](nm(id))}</div>`);
    return z.length ? `<div class="res-streaks res-fest">${z.join('')}</div>` : '';
},
// Relegation und Aufstiegsrunden einer gespielten, abgeschlossenen Saison über der Tabelle (Nutzer 29.12.2026: beim Zurückblättern nicht mehr
// einsehbar) – aus archive.relegation, gezeichnet wie der Saisonbericht. Beide Wege: 50-Saison-Fenster (_releFeed) und _renderArchivedSeason
_releArchFeed: function(lid, y) {
    if (!(parseInt(y) >= Engine.startYear)) return '';
    const s = ((Engine.archive && Engine.archive.relegation) || []).find(r => r.y === y);
    const L = s ? s.results.filter(e => e.runde ? this._rundeVon(e, lid) : e.hId && e.aId && (e.lH === lid || e.lA === lid || e.lW === lid)) : [];
    return L.length ? this._releKlapp(L.some(e => !e.runde), L.filter(e => e.runde).length, `<div class="rele-arch">${this._releBericht(L, true)}</div>`, true) : '';
},
// Kopfzeile zum Ein-/Ausklappen wie bei den Spieltagen (Nutzer 29.12.2026: „man will ja hauptsächlich die abschlusstabellen sehen“).
// Vergangene Saison anfangs zu, laufende offen; die Wahl gilt beim Weiterblättern. Umschalten ohne Neuzeichnen (Archiv lädt asynchron)
_releAuf: { alt: false, neu: true },
_releKlapp: function(duelle, runden, inhalt, alt) {
    const auf = this._releAuf[alt ? 'alt' : 'neu'], titel = [duelle && 'Relegation', runden && (runden > 1 ? 'Aufstiegsrunden' : 'Aufstiegsrunde')].filter(Boolean).join(' und ');
    return `<div class="rele-klapp"><div class="rele-schalter" onclick="App._releUm(this, '${alt ? 'alt' : 'neu'}')"><span>⚔ ${titel}</span><small>${auf ? '▴' : '▾ einblenden'}</small></div><div class="rele-inhalt"${auf ? '' : ' style="display:none"'}>${inhalt}</div></div>`;
},
_releUm: function(kopf, art, auf) {
    this._releAuf[art] = auf = auf === undefined ? !this._releAuf[art] : auf;
    kopf.lastElementChild.textContent = auf ? '▴' : '▾ einblenden'; kopf.nextElementSibling.style.display = auf ? '' : 'none';
},
// Relegation der laufenden Saison (Engine.kalender.rele / Engine.relegation, Nutzer 15.11.2026): Block im Spiel-Feed der beteiligten
// Ligen ab den letzten drei Spieltagen – Termine, Paarung (vor dem Hinspiel „Stand jetzt“ nach Tabelle), Hin-/Rückspiel, Gesamt, Sieger
_releFeed: function(lid) {
    const K = Engine.kalender, h = this.viewHistoryOffset !== null ? Engine.history[this.viewHistoryOffset] : null;
    if (h) return this.matchdayViewIdx === null ? this._releArchFeed(lid, h.year) : '';   // vergangene Saison, Abschlusstabelle
    if (this.viewHistoryOffset !== null || !K || !K.rele || !Engine._kalAktiv || !Engine._kalAktiv()) return '';
    const L = K.liga[lid] || [];
    if (!L.length || Engine.ligaMd(lid) < L.length - 3) return '';
    const R = Engine.relegation && Engine.relegation.y === Engine.getFormattedSeason() ? Engine.relegation.d : {};
    const nm = id => (Engine.teams[id] || GAME_DATA.teams[id] || {}).name || id;
    const nSpan = id => `<span onclick="event.stopPropagation();App.showSteckbrief('${id}')" style="cursor:pointer">${nm(id)}</span>`;
    const wp = id => { const th = (Engine.teams[id] || GAME_DATA.teams[id] || {}).thumb; return th ? `<img src="${th}" class="res-wp" alt="" loading="lazy">` : '<span class="res-wp"></span>'; };
    const tag = t => `${this._kalWt(K.slots[t - 1])} ${this._kalKurz(K.slots[t - 1])}`;
    let out = '';
    const AL = Engine.actionLive && Engine.actionLive.koTag && this.matchdayViewIdx === null ? Engine.actionLive : null;   // Halbzeit-Modus: Zwischenstand
    K.rele.filter(r => r.l.includes(lid)).forEach(r => {
        const d = R[r.k], info = Engine._RELE[r.k];
        const p = d || Engine._relePaarung(r.k);
        let zeilen;
        const ez = r.t.length === 1, gr = Engine._grpVon(r.k);
        if (!p) zeilen = `<div style="color:var(--muted)">${gr === 'no' ? R.no1 === undefined && Engine.relegation && Engine.relegation.y === Engine.getFormattedSeason() && (Engine.relegation.f || {}).no ? 'Nicht nötig: gerade Zahl von Absteigern' : 'Nur bei ungerader Zahl von Absteigern' : gr && !Engine._GRP[gr].baum[r.k].every(x => typeof x === 'number') ? 'Paarung steht nach der ersten Runde fest' : 'Paarung steht noch nicht fest'}</div>`;
        else {
            const hinHoch = Engine._releHinHoch(r.k, p);
            const spiel = (leg, t) => {
                const hh = leg === 'hin' ? hinHoch : !hinHoch, s = d && d[leg];
                const [hId, aId] = hh ? [p.hoch, p.tief] : [p.tief, p.hoch];
                const lx = AL && !s && AL.live.find(x => x.art === 'rele' && x.k === r.k && x.leg === leg), lp = lx && lx.parts[Math.min(AL.stage, lx.parts.length) - 1];
                const erg = lp ? `${lp.h}:${lp.a}` : s ? (hh ? `${s.s1}:${s.s2}` : `${s.s2}:${s.s1}`) + (s.pen ? ` i.E. ${hh ? s.pen[0] + ':' + s.pen[1] : s.pen[1] + ':' + s.pen[0]}` : s.nv ? ' n.V.' : '') : '–:–';
                return `<div class="res-row" data-ko="${t}"><span class="res-h">${nSpan(hId)}${wp(hId)}</span><b class="res-sc"${lp ? ' style="color:var(--c-var-up)"' : ''}>${erg}</b><span class="res-a">${wp(aId)}${nSpan(aId)}</span></div>
                    <div style="font-size:11px;color:${lp ? 'var(--c-var-up)' : 'var(--muted)'};text-align:center;margin-top:-2px">${lp ? '⏱ ' + lp.label + ' · ' : ''}${ez ? 'neutraler Platz' : leg === 'hin' ? 'Hinspiel' : 'Rückspiel'} · ${tag(t)}, ${Engine._koZeit(r.k, leg === 'hin' || ez ? 0 : 1, t)} Uhr</div>`;
            };
            const fertig = d && d.winnerId, vor = (d && d.hin) || { s1: 0, s2: 0 }, aH = fertig ? vor.s1 + d.rueck.s1 : 0, aT = fertig ? vor.s2 + d.rueck.s2 : 0;
            zeilen = (d ? '' : '<div style="font-size:11px;color:var(--muted);padding-bottom:2px">Paarung nach Stand jetzt – fest nach dem letzten Spieltag</div>')
                + (ez ? spiel('rueck', r.t[0]) : spiel('hin', r.t[0]) + spiel('rueck', r.t[1]))
                + (fertig ? `<div style="padding-top:4px;font-weight:bold">${ez ? '' : `Gesamt ${nm(p.hoch)} ${aH}:${aT} ${nm(p.tief)} → `}${nm(d.winnerId)} ${Engine._releFolge(r.k, d)}</div>` : '');
        }
        out += `<div style="background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;padding:6px 15px 8px">
            <div style="opacity:0.6;padding-bottom:4px">⚔ ${info.name} · ${r.t.map(tag).join(' und ')}</div><div class="reslist">${zeilen}</div></div>`;
    });
    // Aufstiegsrunden zur Regionalliga: Tabelle und drei Spieltage; vor dem ersten Spiel Feld nach Stand jetzt
    (K.runden || []).filter(r => r.l.includes(lid)).forEach(r => {
        const info = Engine._RUNDEN[r.k], da = Engine._rundeHolen(r.k), d = da || Object.assign({ k: r.k, sp: [] }, Engine._rundeFeld(r.k));
        const spiele = r.t.map((t, i) => {
            const P = Engine._rundePaare(d, i);
            return { t, kopf: `${i + 1}. Spieltag · ${tag(t)}, ${Engine._koZeit(r.k, i, t)} Uhr${P.some(p => p.n) ? ' · neutraler Platz' : ''}${!P.length && d.feld.length === 3 ? ' · Paarung nach dem 1. Spiel' : ''}`,
                sp: P.map(p => { const s = d.sp.find(x => x.r === i && x.h === p.h), lx = AL && !s && AL.live.find(x => x.art === 'runde' && x.k === r.k && x.r === i && x.hId === p.h), lp = lx && lx.parts[Math.min(AL.stage, lx.parts.length) - 1];
                    return { h: p.h, a: p.a, erg: lp ? `${lp.h}:${lp.a}` : s ? `${s.s1}:${s.s2}` : '', live: !!lp }; }) };
        });
        out += `<div class="rd-feed"><div class="rd-titel">⚔ ${info.name} · ${info.auf === 1 ? 'ein Platz' : info.auf + ' Plätze'}</div>${da ? '' : '<div class="rd-hinweis">Feld nach Stand jetzt – fest nach dem letzten Spieltag</div>'}
            ${this._rundeHtml({ tab: Engine._rundeTab(d), auf: d.auf || null, plaetze: info.auf, direkt: Object.entries(d.direkt || {}).map(([l, id]) => ({ l, id })) }, spiele)}</div>`;
    });
    const n = K.rele.some(r => r.l.includes(lid)), m = (K.runden || []).filter(r => r.l.includes(lid)).length;
    return out && this._releKlapp(n, m, out, false);
},
// Meister einer abgeschlossenen Saison im Archiv: ✓ aufgestiegen (auch „qualifiziert für“ eine höhere Ebene), ✗ in der Folgesaison auf
// gleicher oder tieferer Ebene, ohne Zeichen bei der obersten Liga oder unbekanntem Verbleib
_archMeisterArt: function(lid, r, info, hasNext, nextLid, lvlF) {
    if (this._archLevelOf(lid) <= 1 || !hasNext) return 'meister';
    const nid = nextLid && nextLid[r.id], nl = nid != null ? this._archLevelOf(nid) : null;
    if ((info && info.cls === 'row-fix-up') || (nl != null && nl < lvlF)) return 'meister_auf';
    return nl != null ? 'meister_nein' : 'meister';
},
_archOstLaender: function(lid) {
    const r = ((GAME_DATA.leagues[lid] || {}).region) || '';
    return this._ARCH_OST.filter(([land]) => new RegExp('(^|[ ,(])' + land).test(r));
},
_archRatenErlaubt: function(lid, sy) {
    if (this._histLeague(lid)) return true;
    return this._archLevelOf(lid) <= 4 && !(sy < 1991 && this._archOstLaender(lid).length);
},
// Wo spielte das Gebiet einer heutigen Liga in der Saison sy, in der sie keine Tabelle hat? Vorgänger (ligaNachfolger) und
// _ARCH_DAMALS_KERN mit Tabelle, im Osten bis 1990/91 die DDR-Bezirksligen der Bezirke des Landes (nur bei EINEM Land).
_archDamals: function(lid, sy, avail) {
    if (!avail || this._histLeague(lid)) return [];
    const da = id => avail.has(id), out = [];
    const add = id => { if (da(id) && !out.includes(id)) out.push(id); };
    if (typeof HistExt !== 'undefined' && HistExt.ligaVorgaenger) HistExt.ligaVorgaenger(lid).forEach(add);
    const kern = this._ARCH_DAMALS_KERN[lid];
    if (kern) [...avail].filter(id => kern.includes(String(id).replace(/^h\d+d?-/, ''))).forEach(add);
    const ost = this._archOstLaender(lid);
    if (sy < 1991 && ost.length === 1) ost[0][1].forEach(b => add('h3d-' + b + '-bezirksliga'));
    return out;
},

// Welche Ligen stehen in der Archiv-Navigation in welcher Reihe? Reine Berechnung, KEIN HTML – damit der Kürzel-Editor
// und das Zeichnen getrennt bleiben (Block-Schlüssel, drei Namen, Stil-Modus-Bericht).
// Rückgabe: {sy, hl, curLvl, vorStart, upIds, upName, gleicheEbene, downIds, downGruppen, istBoden, ohneMich}
_archNavTeile: function(lid, y, avail, pyr) {
    const sy = parseInt((y || '').split('/')[0]) || 0;
    const hl = this._histLeague(lid);
    const curLvl = this._archLevelOf(lid);
    // Vor dem Sim-Start (und in historischen Ligen) kennen UP_MAP/DOWN_MAP die Nachbarn nicht: dann die Ligen
    // DESSELBEN Gebiets eine Ebene höher/tiefer, die in dieser Saison eine Tabelle haben.
    const geb = this._histGebiet(lid);
    const ordnen = ids => ids.sort((a, b) => ((this._histLeague(a) || {}).ord || 0) - ((this._histLeague(b) || {}).ord || 0) || a.localeCompare(b));
    const nachbarn = lv => avail ? ordnen([...avail].filter(id => id !== lid && this._histGebiet(id) === geb && this._archLevelOf(id) === lv)) : [];
    const vorStart = sy < (Engine.startYear || 2025);
    let upIds = hl ? [] : [Engine.UP_MAP[lid] || (lid === '2' ? '1' : lid === '3' ? '2' : null)].filter(Boolean);
    let downIds = hl ? [] : (lid === '1' ? ['2'] : lid === '2' ? ['3'] : (Engine.DOWN_MAP[lid] || []));
    // Ohne eigene Tabelle in dieser Saison gab es die Liga nicht – dann hat sie auch keine unteren Ligen.
    // (Die Vorgaenger derselben Ebene stehen als Vorschlag unter der Meldung.)
    const ohneMich = !!(avail && avail.size && !avail.has(lid) && !hl);
    const ohneBezug = ohneMich && !this._archRatenErlaubt(lid, sy);   // Ebene damals unbekannt: keine fremden Nachbarn raten
    if (ohneBezug) { upIds = []; downIds = []; }
    else if (hl || vorStart) {
        // Beziehung dieser Saison (2008–2012 eigene Zuordnung, sonst UP_MAP); wo es keine gibt (vor 2008), die ganze Ebene
        const hoch = id => this._archUpOf(id, sy);
        const u = hoch(lid);
        const upRel = u && avail && avail.has(u) ? [u] : [];
        const dnRel = avail ? [...avail].filter(id => id !== lid && this._archLevelOf(id) === curLvl + 1 && hoch(id) === lid) : [];
        const up = upRel.length ? upRel : sy < 2008 ? nachbarn(curLvl - 1) : [];
        if (up.length) upIds = up;
        downIds = dnRel.length ? dnRel : sy < 2008 ? nachbarn(curLvl + 1) : [];   // vor dem Sim-Start gibt es die heutigen Staffeln darunter noch nicht
    }
    // Mit der Zuordnung der Ligapyramide (Nutzerentscheidung 26.09.2026, Ansichts-Ökonomie): nur die EIGENE Liga darüber –
    // bei Staffeln mit Namen („DDR-Liga Staffel B“) –, nur die Geschwister derselben Staffel und nur die eigenen Unterligen;
    // statt „ganze Ebene“ (bis 17 in einer Reihe). Eine Liga mit mehreren Staffeln bekommt je Staffel eine eigene ↓-Reihe.
    let upName = null, downGruppen = null, pyrSib = null, blockMitte = null, blockOben = null, blockUnten = 'p:' + lid;
    const pk = pyr && (hl || vorStart) ? pyr.knoten.filter(k => !k.ghost) : [];
    const meine = pk.filter(k => k.lid === lid);
    if (meine.length && !ohneBezug) {
        const eltern = [...new Set(meine.map(k => k.parent).filter(Boolean))];
        if (eltern.length) {
            upIds = [...new Set(eltern.map(e => e.split('#')[0]))];
            const e = eltern.length === 1 && pk.find(k => k.key === eltern[0]); if (e && e.g) upName = e.name;
            blockMitte = 'p:' + eltern[0];
            const en = pk.find(k => k.key === eltern[0]); blockOben = 'p:' + ((en && en.parent) || '-');
        }
        if (meine.length === 1) blockUnten = 'p:' + meine[0].key;
        pyrSib = ordnen([...new Set(pk.filter(k => k.lid !== lid && k.parent && eltern.includes(k.parent)).map(k => k.lid))]);
        // Nur direkte Aufstiegskonkurrenten: getrennte Aufstiegsrunden unter derselben Liga teilen die Reihe (1981–93 u. a.)
        if (meine.length === 1 && eltern.length === 1 && this._pyrRundenSchwestern) {
            const rs = this._pyrRundenSchwestern(lid, y, eltern[0], pyrSib, pyr); if (rs) pyrSib = rs; }
        const kinder = k => ordnen([...new Set(pk.filter(c => c.parent === k.key).map(c => c.lid))]);
        downIds = ordnen([...new Set(meine.flatMap(kinder))]);
        if (meine.length > 1) downGruppen = meine.map(k => ({ g: k.g, ids: kinder(k), block: 'p:' + k.key })).filter(x => x.ids.length);
    }
    // Bodenliga: darunter liegt keine Liga mehr, sondern der Amateurpokal (wie in der Live-Tabelle).
    const istBoden = !hl && !vorStart && curLvl >= 5 && !downIds.length;   // den Amateurpokal gibt es erst im Spiel
    // Nachbarstaffeln DERSELBEN Ebene – aber nur die mit Bezug zu dieser Liga: gleiche Liga darueber.
    // In der Live-Tabelle stehen sie laengst, im Archiv fehlten sie (Nutzerbefund 20.09.2026: die vier
    // anderen Regionalligen tauchten bei der Regionalliga Bayern nicht auf). Historische Ligen bekommen ihre
    // Geschwister aus der Pyramide (Nutzerwunsch 26.09.2026: „alle Geschwister, eben geodynamisch gekürzt“).
    const gleicheEbene = (() => {
        if (ohneBezug) return [];
        if (pyrSib) return pyrSib;
        if (hl) return [];                              // ohne Pyramide: kein Nachbar bekannt
        const zielOben = vorStart ? this._archUpOf(lid, sy) : (Engine.UP_MAP[lid] || (lid === '2' ? '1' : lid === '3' ? '2' : null));
        // Geschwister = alle Ligen, die in DIESELBE Liga aufsteigen (Live: DOWN_MAP der Liga darueber)
        let ids = [];
        if (!vorStart && zielOben) ids = (Engine.DOWN_MAP[zielOben] || []).filter(id => id !== lid);
        else if (avail) ids = [...avail].filter(id => id !== lid && this._archLevelOf(id) === curLvl
            && this._histGebiet(id) === geb && this._archUpOf(id, sy) === zielOben);
        // Nicht auf hasData filtern: die ↓-Zeile zeigt ihre Ligen auch ohne Tabelle (dann gedimmt),
        // sonst verschwaende die Ebene je nach Datenlage mal ganz, mal halb.
        return ordnen(ids);
    })();
    // Block-Schlüssel wie in der Live-Navigation: „p:“ + Liga (bzw. Staffel) darüber
    const upEins = upIds[0] || null;
    if (!blockMitte) blockMitte = 'p:' + (upEins || '-');
    if (!blockOben) blockOben = 'p:' + ((upEins && (Engine.UP_MAP[upEins] || (upEins === '2' ? '1' : upEins === '3' ? '2' : null))) || '-');
    return { sy, hl, curLvl, vorStart, upIds, upName, gleicheEbene, downIds, downGruppen, istBoden, ohneMich, ohneBezug, blockOben, blockMitte, blockUnten };
},

// Liga-Pyramiden-Navleiste für die Archiv-Ansicht (↑ höhere / aktuelle / ↓ tiefere Ligen). Welche Ligen in welcher
// Reihe stehen, rechnet _archNavTeile; hier wird nur gezeichnet. `avail` = Set der Liga-IDs mit Tabelle in DIESER
// Saison (aus _renderArchivedSeason); ohne das Set greift die BL-Historien-Heuristik (2.BL ab 1974/75).
_renderArchivedPyramidNav: function(lid, y, avail, pyr) {
    const { sy, curLvl, upIds, upName, gleicheEbene, downIds, downGruppen, istBoden, ohneMich, ohneBezug, blockOben, blockMitte, blockUnten } = this._archNavTeile(lid, y, avail, pyr);
    const upId = upIds[0] || null;
    const hasData = id => avail ? avail.has(id) : (id === '1' || (id === '2' && sy >= 1974));
    const cell = (id, type, label) => {
        const name = label || this._archLeagueName(id, sy);
        const txt = name;
        const sym = type === 'up' ? '↑ ' : type === 'down' ? '↓ ' : '';
        // Drei Namen wie live (_navNamenWaehlen); feste Beschriftungen (Staffelname, Platzhalter) bleiben, wie sie sind
        const sn = id && this._spielNameIn(id, sy);   // damaliger Name: auch Mittel- und Kurzform aus der Saison
        const namen = id && !label ? ` data-lid="${id}" data-sym="${this._attr(sym)}" data-full="${this._attr(name)}" data-mid="${this._attr(sn ? sn.name : this._nameMittel(id))}" data-short="${this._attr(sn ? sn.kurz || sn.name : this._nameKurz(id))}"` : '';
        // Geschwister dunkler, gewählte Liga hellgrau mit blauem Rahmen – wie die Live-Leiste (Nutzer 30.10.2026: im Archiv sahen
        // Auswahl und Geschwister gleich aus)
        const bg = type === 'up' ? '#1b5e20' : type === 'down' ? '#b71c1c' : type === 'curr' ? '#546e7a' : '#2d3e46';
        const bord = type === 'curr' ? 'border:2px solid #90caf9;font-weight:bold;' : 'border:2px solid transparent;';
        const base = `flex:1;min-width:0;background:${bg};color:#fff;padding:4px 6px;font-size:10px;border-radius:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;${bord}`;
        if (type !== 'curr' && id && hasData(id)) return `<button onclick="App.loadLeague('${id}')" class="btn navknopf"${namen} style="${base}" title="${this._attr(name)}">${sym}${txt}</button>`;
        const dim = type === 'curr' ? '' : 'opacity:0.5;';
        return `<div class="btn navknopf"${namen} style="${base}${dim}cursor:default;" title="${this._attr(type === 'curr' ? name : (id ? 'keine Archivdaten' : name))}">${sym}${txt}</div>`;
    };
    const row = (inner, block) => `<div class="navrow" data-block="${this._attr(block)}" style="display:flex;gap:3px;margin-bottom:3px;">${inner}</div>`;
    let h = `<div class="navleiste" style="background:var(--panel-3);border-bottom:1px solid var(--border);padding:4px 8px;">`
        + `<div style="display:flex;justify-content:flex-end;gap:4px;margin-bottom:3px;">${this._swNavBtn(y)}${this._pyrNavBtn(y)}</div>`;
    if (curLvl > 1) h += row(upIds.length > 1 ? upIds.map(id => cell(id, 'up')).join('')
        : cell(upId, 'up', upId ? upName : ohneBezug ? 'höhere Liga' : this._tierName(curLvl - 1, sy, lid)), blockOben);
    if (gleicheEbene.length) h += row(gleicheEbene.map(id => cell(id, 'sib')).concat([cell(lid, 'curr')]).join(''), blockMitte);
    else h += row(cell(lid, 'curr'), blockMitte);
    // Statt der ganzen Ebene darunter (die zu dieser Liga keinen Bezug hat) bleibt der Platzhalter stehen –
    // mit seinem Namen, falls _tierName einen kennt. Nicht entfernen, nur nicht falsch fuellen.
    if (ohneMich) h += `<div style="display:flex;gap:3px;">` + cell(null, 'down', ohneBezug ? 'tiefere Liga' : this._tierName(curLvl + 1, sy, lid)) + `</div>`;
    else if (downGruppen && downGruppen.length > 1) downGruppen.forEach(gr => {
        h += `<div class="navrow" data-block="${this._attr(gr.block)}" style="display:flex;gap:3px;margin-bottom:3px;align-items:stretch;"><span style="flex:0 0 auto;display:flex;align-items:center;padding:0 5px;font-size:10px;font-weight:bold;color:var(--muted);">${gr.g}</span>`
            + gr.ids.map(id => cell(id, 'down')).join('') + `</div>`; });
    else h += `<div class="navrow" data-block="${this._attr(blockUnten)}" style="display:flex;gap:3px;">` + (downIds.length
        ? downIds.map(id => cell(id, 'down')).join('')
        : cell(null, 'down', istBoden ? 'Amateurpokal' : this._tierName(curLvl + 1, sy, lid))) + `</div>`;
    return h + '</div>';
},

_ewigeNav: function(dir) {
    const history = Engine.history || [];
    if (dir === -1) {
        this.ewigeSeasonIdx = this.ewigeSeasonIdx === null
            ? history.length - 1
            : Math.max(0, this.ewigeSeasonIdx - 1);
    } else {
        this.ewigeSeasonIdx = (this.ewigeSeasonIdx >= history.length - 1)
            ? null
            : this.ewigeSeasonIdx + 1;
    }
    this.activeLeague === '__pokal__' ? this.showPokal() : this.loadLeague(this.activeLeague);
}

});

// ── Ligalose Vereine ─────────────────────────────────────────────────────────
// Die frühere reine Liste ist ab v0.8.71 der Teilnehmerfeld-Tab des Amateurpokals (mit Zielliga + Stärke).
// Alias bleibt bestehen, damit Altstände/Deeplinks weiter landen.
Object.assign(App, {
showLeagueless: function() {
    this.amateurTab = -1;
    this.showAmateurpokal();
},
});
