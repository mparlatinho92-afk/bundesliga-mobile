const LEAGUE_LOGOS = {
    '1':'bundesliga.png','2':'bundesliga_2.png','3':'3_liga.png',
    '4-1':'regionalliga_suedwest.png','4-2':'regionalliga_nord.png','4-3':'regionalliga_nordost.png','4-4':'regionalliga_west.png','4-5':'regionalliga_bayern.png',
    '5-1':'oberliga_suedwest_fussball_regional_verband_suedwest.png','5-2':'oberliga_baden_wuerttembergsvg.png','5-3':'hessischer_fussballverband.png',
    '5-4':'schleswig_holstein_flens_oberliga.png','5-5':'hamburger_fussball_verband_logosvg.png','5-6':'niedersachsen.png',
    '5-7':'bremen.png','5-8':'nofv_nordost.png','5-9':'nofv_nordost.png','5-10':'oberliga_westfalen.png',
    '5-11':'oberliga_niederrhein.png','5-12':'mittelrhein.png','5-13':'bayerischer_fussballverbandsvg.png','5-14':'bayerischer_fussballverbandsvg.png',
    '6-1':'suedwestdeutscher_fussballverband.png','6-2':'rheinland.png','6-3':'saarlandliga.png',
    '6-4':'badischer_fussballverband.png','6-5':'suedbaden.png','6-6':'wuerttemberg.png',
    '6-7':'hessischer_fussballverband.png','6-8':'hessischer_fussballverband.png','6-9':'hessischer_fussballverband.png',
    '6-10':'schleswig_holsteinischer_fussbalvlerband.png','6-11':'schleswig_holsteinischer_fussbalvlerband.png',
    '6-12':'hamburger_fussball_verband_logosvg.png','6-13':'hamburger_fussball_verband_logosvg.png',
    '6-14':'niedersachsen.png','6-15':'niedersachsen.png','6-16':'niedersachsen.png','6-17':'niedersachsen.png',
    '6-18':'bremen.png','6-19':'mecklenburg_vorpommern.png','6-20':'brandenburg.png','6-21':'berlin.png',
    '6-22':'fussballverband_sachsen_anhalt_logosvg.png','6-23':'thueringer_fussball_verbandsvg.png','6-24':'sachsen.png',
    '6-25':'westfaelischer_fussballverband.png','6-26':'westfaelischer_fussballverband.png',
    '6-27':'oberliga_niederrhein.png','6-28':'oberliga_niederrhein.png',
    '6-29':'mittelrhein.png','6-30':'mittelrhein.png',
    '6-31':'bayerischer_fussballverbandsvg.png','6-32':'bayerischer_fussballverbandsvg.png','6-33':'bayerischer_fussballverbandsvg.png','6-34':'bayerischer_fussballverbandsvg.png','6-35':'bayerischer_fussballverbandsvg.png',
    '7-1':'suedwestdeutscher_fussballverband.png','7-2':'suedwestdeutscher_fussballverband.png',
    '7-3':'rheinland.png','7-4':'rheinland.png','7-5':'rheinland.png',
    '7-6':'saarlaendischer_fussball_verbandsvg.png','7-7':'saarlaendischer_fussball_verbandsvg.png',
    '7-8':'berlin.png','7-9':'berlin.png',
    '8-1':'suedwestdeutscher_fussballverband.png','8-2':'suedwestdeutscher_fussballverband.png','8-3':'suedwestdeutscher_fussballverband.png','8-4':'suedwestdeutscher_fussballverband.png'
};
// Liga- und Verbandswappen je Saison (Nutzer 26./27.12.2026; Quellen und offene Punkte: docs/LIGAWAPPEN.md). [letzte Saison (Startjahr), Datei];
// null = bewusst keins. Ohne eigenes Ligalogo steht das damalige Verbandswappen. Saisons danach: LEAGUE_LOGOS.
const _LZ_DFB = [[1994, 'dfb_1945.png'], [2002, 'dfb_1995.png'], [2007, 'dfb_2003.png'], [2015, 'dfb_2008.png']];
const _LZ_RL = [_LZ_DFB[0], _LZ_DFB[1], [2011, 'regionalliga_1994.png']];   // das Logo enthält das DFB-Emblem von 2003
const _LZ_WFV = [[2004, 'wuerttemberg_1951.png'], [2025, 'wuerttemberg.png'], [Infinity, 'wuerttemberg_2026.png']];
const _LZ_SBFV = [[2016, 'suedbaden_alt.png']], _LZ_BFV = [[2022, 'berlin.png'], [Infinity, 'berlin_2023.png']];
const LEAGUE_LOGOS_ZEIT = {
    '1': [[1994, 'dfb_1945.png'], [1995, 'dfb_1995.png'], [2001, 'bundesliga_1996.png'], [2009, 'bundesliga_2002.png'], [2011, 'bundesliga_2010.png'], [2012, 'bundesliga_2012.png'], [2016, 'bundesliga_2010.png']],
    '2': [[1994, 'dfb_1945.png'], [2000, 'dfb_1995.png']],   // ab 2001 Ligaverband; Logo 2001–2017 nicht gefunden → heutiges
    '3': [[2013, '3_liga_2008.png'], [2016, '3_liga_2014.png'], [2017, '3_liga_2017.png'], [2018, '3_liga_2014.png']],
    '4-1': [[2011, 'regionalliga_1994.png'], [2022, 'regionalliga_suedwest_2012.png']], '4-2': _LZ_RL, '4-3': _LZ_RL, '4-4': _LZ_RL, 'h4-sued-regionalliga': _LZ_RL,
    'h3-nord-regionalliga': _LZ_RL, 'h3-nordost-regionalliga': _LZ_RL, 'h3-sued-regionalliga': _LZ_RL, 'h3-westsuedwest-regionalliga': _LZ_RL,
    '5-2': [[2016, null]], 'h5-nrw-oberliga': [[2011, 'nrw_liga.png']],
    '6-5': _LZ_SBFV, '6-6': _LZ_WFV, '6-21': [[2007, 'berlin.png'], [Infinity, 'berlin_liga.png']], '7-8': _LZ_BFV, '7-9': _LZ_BFV,
    'ddr1': [[1957, null], [1990, 'ddr_dfv.png']]
};
// Vorgänger-IDs (app/history_ext.js) mit denselben Wappen; h3d-…-landesliga/-verbandsliga 1990/91 gehören schon den neuen Landesverbänden
const _LZ_VOR = [[/^h\d-suedbaden-/, _LZ_SBFV], [/^h\d-(nord|)wuerttemberg-|^h3-schwarzwaldbodensee-/, _LZ_WFV], [/^h\d-berlin-(amateur|ober|verbands)liga/, _LZ_BFV], [/^h2d-|^h3d-.*-bezirksliga$/, LEAGUE_LOGOS_ZEIT.ddr1]];
const LOGO_PFAD = 'Wappen/Ligen, Verbände und Pokale/';
// Im Template leer (Bilder kommen aus dem Ordner). manage-v setzt hier alle Dateien des Ordners eingebettet ein (Datei → Bilddaten),
// damit die heruntergeladene index.html auch ohne Internet jedes Wappen hat (Nutzer 27.12.2026).
const LOGO_DATEN = {};
const logoUrl = f => LOGO_DATEN[f] || LOGO_PFAD + f;
// saison = '2004/05' oder 2004; ohne Angabe die laufende Saison
const leagueLogo = (id, saison) => {
    const z = LEAGUE_LOGOS_ZEIT[id] || (_LZ_VOR.find(e => e[0].test(id)) || [])[1], y = z && parseInt(saison || Engine.getFormattedSeason());
    const e = z && z.find(e => y <= e[0]), f = e ? e[1] : LEAGUE_LOGOS[id];
    return f ? logoUrl(f) : null;
};
// DFB-Pokal: bis 2015/16 das damalige DFB-Wappen, danach das Pokal-Logo (dessen erstes Jahr ist nicht belegt)
const pokalLogo = saison => { const e = saison && _LZ_DFB.find(e => parseInt(saison) <= e[0]); return e ? logoUrl(e[1]) : DFB_POKAL_BASE64; };
document.addEventListener('DOMContentLoaded', () => {
    const el = document.getElementById('btn-changelog');
    if (el) el.textContent = '📋 v' + VERSION;
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light');
        const btn = document.getElementById('btn-theme');
        if (btn) btn.textContent = '🌙';
    }
    App.init();
    // Mobile sidebar drawer + touch swipe
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const btnMenu = document.getElementById('btn-menu');
    function openDrawer()  { sidebar.classList.add('open');    overlay.classList.add('visible'); }
    function closeDrawer() { sidebar.classList.remove('open'); overlay.classList.remove('visible'); }
    btnMenu.addEventListener('click', () => sidebar.classList.contains('open') ? closeDrawer() : openDrawer());
    overlay.addEventListener('click', closeDrawer);
    document.getElementById('league-list').addEventListener('click', e => { if (window.innerWidth <= 768 && !(e.target.closest && e.target.closest('.hist-sb'))) closeDrawer(); });   // Auf-/Zuklappen lässt die Leiste offen
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#gs-wrap'))   App._gsClose();
        if (!e.target.closest('#dots-wrap')) App._dotsClose();
        if (!e.target.closest('#spicker') && !e.target.closest('#season-info')) { const p = document.getElementById('spicker'); if (p) p.style.display = 'none'; }
    });
    let sx = 0, sy = 0;
    document.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    document.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - sx;
        const dy = Math.abs(e.changedTouches[0].clientY - sy);
        if (dy > Math.abs(dx) || Math.abs(dx) < 50) return;
        if (dx > 50 && sx < 50) openDrawer();
        if (dx < -50 && sidebar.classList.contains('open')) closeDrawer();
    }, { passive: true });
});
const App = {
    activeLeague: null,
    viewHistoryOffset: null,
    viewArchivedSeason: null, // {y, lid} – Saison außerhalb des 50er-history-Fensters (aus IndexedDB), read-only Tabelle
    matchdayViewIdx: null,
    tsView: null,
    tableView: 'gesamt',
    resultsCollapsed: false,
    ewigeSeasonIdx: null,
    navCollapsed: false,
    pokalTab: 0,
    pokalMatchesOpen: true,
    zonesCache: null,
    _gsActiveTypes: new Set(['liga', 'verein']),

    toggleTheme: function() {
        const isLight = document.body.classList.toggle('light');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        const btn = document.getElementById('btn-theme');
        if (btn) btn.textContent = isLight ? '🌙' : '☀️';
    },

    // Läuft das Template (Module als <script src>) oder der gebaute Monolith (alles inline)?
    _istTemplate: function() { return !!document.querySelector('script[src="app/league.js"]'); },

    init: function() {
        // Stil-Modus gibt es nur im Template (Nutzerentscheidung 27.09.2026) – im gebauten Monolithen sind die Module inline
        const template = this._istTemplate();
        if (!template) { const m = document.querySelector('.dots-item[onclick*="stilModusOeffnen"]'); if (m) m.remove(); }
        if (template && window.STIL_EDITOR && this._stilEditorStart) { this._stilEditorStart(); return; }   // ?stil: Stil-Modus (app/stil_modus.js)
        if(!Engine.init()) return;
        if (template && window.STIL_VORSCHAU && this._stilVorschauStart) this._stilVorschauStart();   // ?stilvorschau: eingefroren, schreibt nichts
        this.initTabLock();   // vor dem ersten Rendern: ein zweiter Tab darf nichts schreiben
        this.renderSidebar();
        this._initSidebarResize();
        this._initSbTouchRegler();   // Handy: eigener Schieberegler für die Ligenliste
        const first = Object.keys(Engine.leagues).sort((a,b) => Engine.leagues[a].level - Engine.leagues[b].level)[0];
        const saved = localStorage.getItem('ba_lastLeague');
        if (saved === '__pokal__') { this.showPokal(); }
        else if (saved === '__amateur__' || saved === '__ligalos__') { this.showAmateurpokal(); }  // __ligalos__ = Altstand
        else if (saved === '__aufstieg__') { this.showAufstieg(); }
        else if (saved === '__amdm__' && this.showAmateurDM) { this.showAmateurDM(); }
        else if (saved === '__pyramide__') { this.showPyramide(); }
        else if (saved && (Engine.leagues[saved] || this._histLeague(saved))) { this._ansichtHolen(saved); this.loadLeague(saved); }
        else { this.loadLeague(first); }
        this.updateStatus();
        // Reload mitten in einer Live-Konferenz (depth 4): mit denselben vorsimulierten Daten neu öffnen
        const st = Engine.actionState;
        const cd = st && st.days && st.days[st.cursor];
        if (cd && cd.conf === 'running' && !cd.played && this.startConference) this.startConference(cd);
        if (localStorage.getItem('ba_savebar_c') === '1') {
            const bar = document.getElementById('save-bar');
            const lbl = document.getElementById('savebar-toggle-lbl');
            if (bar) bar.classList.add('collapsed');
            if (lbl) lbl.textContent = '▾';
        }
    },

    updateStatus: function() {
        if (this._kalChip) this._kalChip();   // Datumsfeld (app/kalender.js) – vor allen Zweigen, auch Archiv blendet es aus
        const el = document.getElementById('season-info');
        const label = this.viewHistoryOffset !== null
            ? (Engine.history[this.viewHistoryOffset]?.year || '?')
            : Engine.getFormattedSeason();
        const sS = `onclick="App._openSeasonPicker(event)" style="cursor:pointer;border-bottom:1px dotted rgba(200,200,200,0.4);"`;
        const mS = `onclick="App._openMatchdayPicker(event)" style="cursor:pointer;border-bottom:1px dotted rgba(200,200,200,0.4);"`;

        // Archivierte Saison (read-only Abschlusstabelle aus IndexedDB) – kein Spieltag-Picker/Aktionen
        const archY = this.viewArchivedSeason ? this.viewArchivedSeason.y : this._pokalHistAktiv();   // auch historische Pokalsaison
        if (archY) {
            if (el) el.innerHTML = `<span ${sS}>${archY}</span> <span style="opacity:0.45;font-size:0.88em;">(Archiv)</span>`;
            const pB = document.getElementById('btn-play'); if (pB) { pB.textContent = 'Woche'; pB.disabled = true; }
            const sB = document.getElementById('btn-saison'); if (sB) { sB.disabled = true; sB.textContent = 'Saison'; }
            const mB = document.getElementById('btn-mega'); if (mB) mB.disabled = true;
            const uB = document.getElementById('btn-undo'); if (uB) uB.disabled = true;
            return;
        }

        if (this.viewHistoryOffset === null) {
            const tot = Engine.totalMatchdays;
            const leagueTot = Engine.leagues[this.activeLeague]?.seasonLength || tot;
            if (this.tsView) {
                if (el) el.innerHTML = `<span ${sS}>${label}</span> | <span ${mS}>⚽ Testspiele ${this.tsView === 'pre' ? 'Sommer' : 'Winter'}</span>`;
            } else {
                const md = this.matchdayViewIdx !== null
                    ? (Engine.matchdayHistory[this.matchdayViewIdx]?.md ?? '?')
                    : Engine.currentMatchday;
                const aDay = (this.matchdayViewIdx === null && this.actionActive()) ? this._actionDayLabel() : null;
                const kE = this.matchdayViewIdx !== null ? Engine.matchdayHistory[this.matchdayViewIdx] : null;
                const kal = (this.matchdayViewIdx === null || kE) ? this._kalInfo(this.activeLeague, kE) : null;
                const span = (!kal && typeof md === 'number') ? this._matchdaySpan(md || 1, this.activeLeague, Engine.currentSeasonOffset) : '';
                const mdTxt = kal ? this._kalLabel(this.activeLeague, kal, true)
                    : (typeof md === 'number' && md >= 1) ? `${md}. ST${span ? ` · ${span}` : ''}` : (span ? `Start · ${span}` : `Tag ${md}/${leagueTot}`);
                if (el) el.innerHTML = `<span ${sS}>${label}</span> | <span ${mS}>${aDay && /^Termin /.test(mdTxt) ? aDay : mdTxt + (aDay ? ` · ${aDay}` : '')}</span>`;   // Pokal-Ansicht: „Termin 67“ neben dem Tag ist überflüssig, der Titel braucht den Platz
            }
            const finished = Engine.currentMatchday >= tot;
            const playBtn = document.getElementById('btn-play');
            if (playBtn) playBtn.textContent = this.actionActive() ? 'Nächster Tag' : 'Woche';
            playBtn.disabled = finished;
            const btnS = document.getElementById('btn-saison');
            if (btnS) { btnS.disabled = false; btnS.textContent = finished ? 'Abschluss' : 'Saison'; }
            document.getElementById('btn-mega').disabled = false;
            const btnU = document.getElementById('btn-undo');
            // direkt nach einer Multi-Sim (Spieltag 0, Sicherung gültig) macht ↩ den ganzen Lauf rückgängig
            const mega = Engine.currentMatchday === 0 && !this.tsView && this._megaSichGueltig && this._megaSichGueltig();
            if (btnU) {
                btnU.disabled = !(mega || (Engine.currentMatchday > 0 && !Engine.actionState && !this.tsView));
                btnU.title = mega ? `Multi-Sim rückgängig (zurück zu ${mega.label})` : 'Letzten Spieltag rückgängig (löscht die Ergebnisse)';
            }
        } else {
            const archMdHist = Engine.history[this.viewHistoryOffset]?.matchdayHistory || [];
            const archMd = this.matchdayViewIdx !== null ? archMdHist[this.matchdayViewIdx]?.md : null;
            const archKal = this.matchdayViewIdx !== null && archMdHist[this.matchdayViewIdx] ? this._kalInfo(this.activeLeague, archMdHist[this.matchdayViewIdx]) : null;
            const archSpan = (archMd != null && !archKal) ? this._matchdaySpan(archMd, this.activeLeague, this.viewHistoryOffset) : '';
            const mdPart = this.tsView
                ? ` | <span ${mS}>⚽ Testspiele ${this.tsView === 'pre' ? 'Sommer' : 'Winter'}</span>`
                : archKal ? ` | <span ${mS}>${archKal.md != null ? `${archKal.md}. ST · ` : archKal.nh ? 'Nachholspiele · ' : ''}${this._terminText(archKal.datum)}</span>`
                : (archMd != null ? ` | <span ${mS}>${archMd}. ST${archSpan ? ` · ${archSpan}` : ''}</span>` : (archMdHist.length ? ` | <span ${mS}>Tag ?/${archMdHist.length}</span>` : ''));
            if (el) el.innerHTML = `<span ${sS}>${label}</span>${mdPart} <span style="opacity:0.45;font-size:0.88em;">(Archiv)</span>`;
            const playBtn = document.getElementById('btn-play');
            if (playBtn) { playBtn.textContent = 'Woche'; playBtn.disabled = true; }
            const btnS = document.getElementById('btn-saison');
            if (btnS) { btnS.disabled = true; btnS.textContent = 'Saison'; }
            document.getElementById('btn-mega').disabled = true;
            const btnU = document.getElementById('btn-undo');
            if (btnU) btnU.disabled = true; // im Archiv kein Undo
        }
    },

    // Scroll-Position über ein Re-Render hinweg erhalten (flüssige Button-Klicks: Spieltag/Action/Undo
    // springen nicht mehr nach oben). Nur gesetzt, wenn dieselbe Ansicht neu gerendert wird (nicht bei Navigation).
    _captureScroll: function() {
        const c = document.getElementById('content'), f = document.getElementById('md-feed');
        this._pendingScroll = { y: c ? c.scrollTop : 0, fy: f ? f.scrollTop : 0 };
    },
    _applyScroll: function() {
        this._flashResults = null; this._rankBefore = null; // Live-Konferenz-Flash einmalig konsumiert
        const s = this._pendingScroll;
        if (!s) return;
        this._pendingScroll = null;
        const c = document.getElementById('content'); if (c) c.scrollTop = s.y;
        const f = document.getElementById('md-feed'); if (f) f.scrollTop = s.fy;
    },

    // Zurückblättern = ältere Saison (über die GESAMTE Liste: history-Fenster + Archiv)
    prevSeason: function() {
        if (this.activeLeague === '__pyramide__') { this._pyrSchritt(-1); return; }   // Pyramide blättert durch ALLE Saisons
        this._allSeasonsList().then(list => {
            const curY = this._viewedSeason();
            let idx = list.findIndex(e => e.y === curY);
            if (idx === -1) idx = list.length - 1;
            if (idx > 0) { const e = list[idx - 1]; this._gotoSeason(e.y, e.kind, e.offset, e.lid); }
        });
    },

    nextSeasonView: function() {
        if (this.activeLeague === '__pyramide__') { this._pyrSchritt(1); return; }
        this._allSeasonsList().then(list => {
            const curY = this._viewedSeason();
            let idx = list.findIndex(e => e.y === curY);
            if (idx === -1) idx = list.length - 1;
            if (idx >= 0 && idx < list.length - 1) { const e = list[idx + 1]; this._gotoSeason(e.y, e.kind, e.offset, e.lid); }
        });
    },

    _mdHist: function() {
        if (this._pokalHistAktiv()) return [];   // historische Pokalsaison: keine Termine der laufenden zeigen
        return this.viewHistoryOffset !== null
            ? (Engine.history[this.viewHistoryOffset]?.matchdayHistory || [])
            : Engine.matchdayHistory;
    },

    // Saison der aktuellen Ansicht (laufend oder Archiv) als String
    _viewedSeason: function() {
        if (this.viewArchivedSeason) return this.viewArchivedSeason.y;
        if (this._pokalHistAktiv()) return this.pokalHistY;
        return this.viewHistoryOffset !== null
            ? (Engine.history[this.viewHistoryOffset]?.year || null)
            : (Engine.getFormattedSeason ? Engine.getFormattedSeason() : null);
    },

    // Heutige Liga + ihre historischen Vorgänger (HIST_EXT.ligaNachfolger, z. B. Oberliga Westfalen Ebene 3/4 → 5-10):
    // {haupt, vorg:[lid]} oder null. Gilt von beiden Seiten – auch in einer Vorgänger-Saison ist es "dieselbe Liga".
    _ligaFamilie: function(lid) {
        if (typeof HistExt === 'undefined' || !HistExt.ligaNachfolger || !lid) return null;
        const haupt = HistExt.ligaNachfolger(lid) || lid, vorg = HistExt.ligaVorgaenger(haupt);
        return vorg.length ? { haupt, vorg } : null;
    },
    // Welches Familienmitglied hat die Saison y? (Vorgänger nach firstYear/lastYear, sonst die heutige Liga)
    _ligaFuerJahr: function(lid, y) {
        const fam = this._ligaFamilie(lid), sy = parseInt(String(y || '')) || 0;
        if (!fam || !sy) return lid;
        const h = fam.vorg.find(v => { const l = HIST_EXT.ligen[v]; return l && sy >= l.firstYear && sy <= l.lastYear; });
        return h || fam.haupt;
    },

    // Geordnete Liste ALLER Saisons der aktiven Liga (alt→neu): archiviert (IDB) ∪ history-Fenster ∪ laufend.
    // Mit historischen Vorgängern (_ligaFamilie) EINE durchgehende Liste; deren Einträge tragen lid + ebene (damals).
    _allSeasonsList: function() {
        const yr = s => parseInt((s || '').split('/')[0]) || 0;
        const fam = this._ligaFamilie(this.activeLeague);
        const lid0 = fam ? fam.haupt : this.activeLeague;
        const histLeague = this._histLeague && this._histLeague(lid0);
        const histYears = new Set(Engine.history.map(h => h.year));
        const curY = Engine.getFormattedSeason ? Engine.getFormattedSeason() : null;
        const build = (archYears, vorgYears) => {
            const out = [], mit = fam ? { lid: lid0 } : {};
            // Archiv-only-Liga (DDR): nur archivierte Saisons, kein history-Fenster / keine laufende Saison.
            (archYears || []).forEach(y => { if (histLeague || (!histYears.has(y) && y !== curY)) out.push({ y, kind: 'arch', offset: null, ...mit }); });
            if (!histLeague) {
                Engine.history.forEach((h, i) => out.push({ y: h.year, kind: 'hist', offset: i, ...mit }));
                if (curY) out.push({ y: curY, kind: 'live', offset: null, ...mit });
            }
            (vorgYears || []).forEach((ys, i) => { const v = fam.vorg[i]; ys.forEach(y => out.push({ y, kind: 'arch', offset: null, lid: v, ebene: HIST_EXT.ligen[v].level })); });
            out.sort((a, b) => yr(a.y) - yr(b.y) || (a.kind === 'live' ? 1 : b.kind === 'live' ? -1 : 0));
            return out;
        };
        if (lid0 && lid0 !== '__pokal__' && typeof IDBStore !== 'undefined') {
            const keys = l => IDBStore.listSeasonKeys(l).catch(() => []);
            return Promise.all([keys(lid0), ...(fam ? fam.vorg.map(keys) : [])]).then(([own, ...vorg]) => build(own, vorg), () => build([]));
        }
        // DFB-Pokal: vor den simulierten Saisons die historischen ab 1935 (app/pokal_hist.js, Nutzer 27.12.2026)
        return Promise.resolve(build(lid0 === '__pokal__' && this._pokalHistDa() ? POKAL_HIST.saisons.map(s => s.y) : []));
    },

    // Zu einer beliebigen Saison springen (live / history-Fenster / Archiv); lid = Liga des Eintrags (Vorgänger-Saison)
    _gotoSeason: function(y, kind, offset, lid) {
        const p = document.getElementById('spicker'); if (p) p.style.display = 'none';
        this.matchdayViewIdx = null; this.zonesCache = null; this.tsView = null;
        const ziel = lid || this.activeLeague;
        if (ziel === '__pokal__') { this._pokalSaisonZu(y); return; }
        // In eine Vorgänger-Saison: deren Abschlusstabelle zeigen (Ewige Tabelle/Meister gibt es nur durchgehend bei der heutigen Liga)
        if (ziel !== this.activeLeague && this._histLeague && this._histLeague(ziel) && (this.tableView === 'ewige' || this.tableView === 'sieger')) this.tableView = 'gesamt';
        if (kind === 'live') { this.viewHistoryOffset = null; this.viewArchivedSeason = null; }
        else if (kind === 'arch') { this.viewHistoryOffset = null; this.viewArchivedSeason = { y: y, lid: ziel }; }
        else { this.viewHistoryOffset = offset; this.viewArchivedSeason = null; }
        this.loadLeague(ziel);
        this.updateStatus();
    },

    // Chronologische Token-Liste: [Testspiele Sommer?] · Spieltag 1..17 · [Testspiele Winter?] · 18.. · Aktuell
    _navTokens: function() {
        const hist = this._mdHist() || [];
        const season = this._viewedSeason();
        const tsGen = w => typeof Engine.friendliesGenerated === 'function' && season && Engine.friendliesGenerated(w, season);
        const preOn = tsGen('pre');
        const winOn = tsGen('winter');
        const toks = [];
        if (preOn) toks.push({ ts: 'pre' });
        let winAdded = false;
        for (let i = 0; i < hist.length; i++) {
            const e = hist[i];
            // Kalender: Winter-Testspiele entstehen am ersten Termin im neuen Jahr (Engine._winterSlot) → davor einreihen
            if (winOn && !winAdded && e?.k && e.a.slice(5, 7) < '07') { toks.push({ ts: 'winter' }); winAdded = true; }
            toks.push({ md: i });
            if (winOn && !winAdded && !e?.k && (e?.md ?? (i + 1)) === 17) { toks.push({ ts: 'winter' }); winAdded = true; }
        }
        if (winOn && !winAdded) toks.push({ ts: 'winter' });
        toks.push({ live: true });
        return toks;
    },
    _navCurrentIdx: function(toks) {
        if (this.tsView === 'pre')    return toks.findIndex(t => t.ts === 'pre');
        if (this.tsView === 'winter') return toks.findIndex(t => t.ts === 'winter');
        if (this.matchdayViewIdx === null) return toks.findIndex(t => t.live);
        return toks.findIndex(t => t.md === this.matchdayViewIdx);
    },
    _navApply: function(tok) {
        if (!tok) return;
        if (tok.ts) { this.tsView = tok.ts; this.matchdayViewIdx = null; }
        else if (tok.live) { this.tsView = null; this.matchdayViewIdx = null; }
        else { this.tsView = null; this.matchdayViewIdx = tok.md; }
        this.zonesCache = null;
        const p = document.getElementById('spicker'); if (p) p.style.display = 'none';
        if (this.activeLeague === '__pokal__') this.showPokal(); else this.loadLeague(this.activeLeague);
        this.updateStatus();
    },

    prevMatchday: function() {
        const toks = this._navTokens();
        let idx = this._navCurrentIdx(toks);
        if (idx < 0) idx = toks.length - 1;
        if (idx > 0) this._navApply(toks[idx - 1]);
    },

    nextMatchday: function() {
        const toks = this._navTokens();
        let idx = this._navCurrentIdx(toks);
        if (idx < 0) idx = toks.length - 1;
        if (idx < toks.length - 1) this._navApply(toks[idx + 1]);
    },

    renderSidebar: function() {
        const list = document.getElementById('league-list');
        list.innerHTML = "";
        // DFB-Pokal Eintrag
        const pokalDiv = document.createElement('div');
        pokalDiv.className = 'pokal-item' + (this.activeLeague === '__pokal__' ? ' active' : '');
        const badge = Engine.pokal?.hasNewResults ? '<span class="pokal-badge">NEU</span>' : '';
        pokalDiv.innerHTML = `<img src="${DFB_POKAL_BASE64}" class="league-logo-mini"> DFB-Pokal ${badge}`;
        pokalDiv.onclick = () => this.showPokal();
        list.appendChild(pokalDiv);
        const pokalSep = document.createElement('div');
        pokalSep.style.cssText = 'border-top:1px solid var(--border);margin:0;opacity:0.15;';
        list.appendChild(pokalSep);
        const LEVEL_COLORS = ['#FFD700','#FF8C00','#FF4500','#CC2255','#9922AA','#5544DD','#2277FF','#00AACC'];
        const parseId = id => id.split('-').map(Number);
        const sorted = Object.values(Engine.leagues).sort((a,b) => {
            const pa = parseId(a.id), pb = parseId(b.id);
            for(let i=0;i<Math.max(pa.length,pb.length);i++){
                const d=(pa[i]||0)-(pb[i]||0);
                if(d) return d;
            }
            return 0;
        });
        let prevLevel = null, rahmen = null, rahmenVon = null;
        // Ebene 4 bis Bodenligen zuklappbar (Nutzer 25.12.2026): ganz oben alle auf einmal, je Ebene ein Kopf. Zugeklappt bleibt nur die gewählte Liga stehen
        const zu = this._ebenenZu(), klapp = [...new Set(sorted.map(l => l.level))].filter(v => v >= this._SB_KLAPP_AB), alleZu = klapp.every(v => zu.has(v));
        const kopf = (cls, offen, text, zahl, onclick) => {
            const d = document.createElement('div');
            d.className = 'hist-sb ' + cls;
            d.innerHTML = `<span class="hist-sb-pfeil">${offen ? '▾' : '▸'}</span><span class="hist-sb-txt">${text}</span><span class="hist-sb-zahl">${zahl}</span>`;
            d.onclick = onclick;
            return d;
        };
        if (klapp.length) list.insertBefore(kopf('sb-ebenen-alle', !alleZu, `Ebene ${klapp[0]}–${klapp[klapp.length - 1]} ${alleZu ? 'aufklappen' : 'zuklappen'}`, '', () => this._ebenenSetzen(alleZu ? [] : klapp)), list.firstChild);
        sorted.forEach(l => {
            if(prevLevel !== null && l.level !== prevLevel) {
                const sep = document.createElement('div');
                sep.style.cssText = 'border-top:1px solid var(--border);margin:0;opacity:0.25;';
                list.appendChild(sep);
            }
            if (l.level !== prevLevel && klapp.includes(l.level)) list.appendChild(kopf('sb-ebene', !zu.has(l.level), `Ebene ${l.level}`, sorted.filter(x => x.level === l.level).length,
                () => { const z = this._ebenenZu(); z.has(l.level) ? z.delete(l.level) : z.add(l.level); this._ebenenSetzen([...z]); }));
            prevLevel = l.level;
            const div = document.createElement('div');
            // In einer Vorgänger-Saison (historische ID) bleibt die heutige Liga markiert – es ist dieselbe Liga
            const aktiv = this.activeLeague === l.id || (typeof HistExt !== 'undefined' && HistExt.ligaNachfolger && HistExt.ligaNachfolger(this.activeLeague) === l.id);
            if (!aktiv && zu.has(l.level)) return;
            div.className = `league-item ${aktiv ? 'active' : ''}`;
            div.dataset.level = l.level;
            const c = LEVEL_COLORS[(l.level-1) % LEVEL_COLORS.length];
            const logo = leagueLogo(l.id);
            const logoHtml = logo ? `<img src="${logo}" class="league-logo-mini" loading="lazy">` : '';
            div.dataset.lid = l.id;
            div.innerHTML = `<span class="league-level" style="background:${c}">${l.id}</span>${logoHtml} <span class="league-name" data-full="${l.name}" data-mid="${this._nameMittel(l.id)}" data-short="${this._nameKurz(l.id)}">${l.name}</span>`;
            div.onclick = () => this.loadLeague(l.id);
            // Geschwisterligen (dieselbe Liga darüber, UP_MAP) mit dünner schwarzer Linie umrandet (Nutzer 29.12.2026); Einzelne und zugeklappte Ebenen ohne
            const eltern = Engine.UP_MAP[l.id], von = eltern && !zu.has(l.level) && sorted.some(x => x !== l && x.level === l.level && Engine.UP_MAP[x.id] === eltern) ? eltern : null;
            if (von && von !== rahmenVon) { rahmen = document.createElement('div'); rahmen.className = 'sb-gesch'; list.appendChild(rahmen); }
            rahmenVon = von;
            (von ? rahmen : list).appendChild(div);
        });
        // Historische Ligen (nur Archiv, kein Live-Betrieb): EINE aufklappbare Gruppe, darin Epochen → Ebene → Region
        if (typeof HIST_ARCHIVE_LEAGUES !== 'undefined' && Object.keys(HIST_ARCHIVE_LEAGUES).length) {
            const haSep = document.createElement('div');
            haSep.style.cssText = 'border-top:1px solid var(--border);margin:0;opacity:0.25;';
            list.appendChild(haSep);
            this._renderHistSidebar(list, LEVEL_COLORS);
        }
        // Amateurpokal – der Wettbewerb der ligalosen Vereine, ihr Ersatz für den Ligabetrieb
        const llSep = document.createElement('div');
        llSep.style.cssText = 'border-top:1px solid var(--border);margin:0;opacity:0.25;';
        list.appendChild(llSep);
        const llCount = (Engine.ligalosTeams ? Engine.ligalosTeams() : Object.values(GAME_DATA.teams).filter(t => !t.leagueId)).length;
        const llDiv = document.createElement('div');
        llDiv.className = `league-item ${this.activeLeague === '__amateur__' ? 'active' : ''}`;
        llDiv.innerHTML = `<span class="league-level" style="background:var(--panel-2)">&#127949;</span> <span class="league-name" data-full="Amateurpokal (${llCount})" data-mid="Amateurpokal (${llCount})" data-short="Amateurp. (${llCount})">Amateurpokal (${llCount})</span>`;
        llDiv.onclick = () => this.showAmateurpokal();
        list.appendChild(llDiv);
        // Aufstiegsrunden – historische Entscheidungen zwischen den Ligen, eigener Wettbewerb wie die Pokale
        if (typeof AUFSTIEG_SEED !== 'undefined') {
            const auDiv = document.createElement('div');
            const auN = (AUFSTIEG_SEED.runden || []).length;
            auDiv.className = `league-item ${this.activeLeague === '__aufstieg__' ? 'active' : ''}`;
            auDiv.innerHTML = `<span class="league-level" style="background:var(--panel-2)">&#11014;</span> <span class="league-name" data-full="Aufstiegsrunden (${auN})" data-mid="Aufstiegsrunden (${auN})" data-short="Aufstiegsr. (${auN})">Aufstiegsrunden (${auN})</span>`;
            auDiv.onclick = () => this.showAufstieg();
            list.appendChild(auDiv);
        }
        // Deutsche Amateurmeisterschaft 1951–98 – nicht mehr ausgespielt, deshalb ganz unten (app/amateur_dm.js)
        if (typeof AMATEUR_DM !== 'undefined' && this.showAmateurDM) {
            const amDiv = document.createElement('div');
            amDiv.className = `league-item ${this.activeLeague === '__amdm__' ? 'active' : ''}`;
            amDiv.innerHTML = `<span class="league-level" style="background:var(--panel-2)">&#129351;</span> <span class="league-name" data-full="Amateurmeisterschaft (bis 1998)" data-mid="Amateurmeisterschaft" data-short="Amateurm.">Amateurmeisterschaft (bis 1998)</span>`;
            amDiv.onclick = () => this.showAmateurDM();
            list.appendChild(amDiv);
        }
        this._fitSidebarLabels();
    },

    // Zugeklappte Ebenen der Seitenleiste (localStorage ba_sb_ebenen); Standard: alle offen
    _SB_KLAPP_AB: 4,
    _ebenenZu: function() {
        let o = [];
        try { o = JSON.parse(localStorage.getItem('ba_sb_ebenen') || '[]'); } catch (e) {}
        return new Set(Array.isArray(o) ? o : []);
    },
    _ebenenSetzen: function(ebenen) {
        try { localStorage.setItem('ba_sb_ebenen', JSON.stringify(ebenen)); } catch (e) {}
        const l = document.getElementById('league-list'), top = l ? l.scrollTop : 0;
        this.renderSidebar();
        if (l) l.scrollTop = top;
    },
    // Aufklapp-Zustand der Historien-Gruppe: 'all' = Gruppe selbst, Epochen-IDs darunter (localStorage ba_sb_hist).
    _histSbOffen: function() {
        let o = [];
        try { o = JSON.parse(localStorage.getItem('ba_sb_hist') || '[]'); } catch (e) {}
        return new Set(Array.isArray(o) ? o : []);
    },
    _histSbToggle: function(key) {
        const o = this._histSbOffen();
        o.has(key) ? o.delete(key) : o.add(key);
        try { localStorage.setItem('ba_sb_hist', JSON.stringify([...o])); } catch (e) {}
        this.renderSidebar();
    },
    // Gruppe "Historische Ligen": Kopf → Epochen (BRD 1963–1978 …, DDR) → Ligen nach Ebene und Region.
    // Die Epoche der gerade angezeigten Liga ist immer offen, damit die Markierung sichtbar bleibt.
    _renderHistSidebar: function(list, LEVEL_COLORS) {
        // Ligen mit heutigem Nachfolger (Oberliga Westfalen 1978–2008 …) stehen nicht hier, sondern unter der heutigen Liga
        const nf = id => typeof HistExt !== 'undefined' && HistExt.ligaNachfolger && HistExt.ligaNachfolger(id);
        const alle = Object.values(HIST_ARCHIVE_LEAGUES).filter(h => !nf(h.id));
        const offen = this._histSbOffen();
        const aktiv = (!nf(this.activeLeague) && HIST_ARCHIVE_LEAGUES[this.activeLeague]) || null;
        const auf = key => offen.has(key) || (aktiv && (key === 'all' || key === aktiv.epoche));
        const kopf = (cls, pfeil, text, zahl, onclick) => {
            const d = document.createElement('div');
            d.className = 'hist-sb ' + cls;
            d.innerHTML = `<span class="hist-sb-pfeil">${pfeil}</span><span class="hist-sb-txt">${text}</span><span class="hist-sb-zahl">${zahl}</span>`;
            d.onclick = onclick;
            list.appendChild(d);
        };
        const gAuf = auf('all');
        kopf('hist-sb-kopf', gAuf ? '▾' : '▸', '📜 Historische Ligen', alle.length, () => this._histSbToggle('all'));
        if (!gAuf) return;
        const epochen = typeof HIST_EPOCHEN !== 'undefined' ? HIST_EPOCHEN : [{ id: 'ddr', name: 'DDR' }];
        epochen.forEach(ep => {
            const ligen = alle.filter(h => (h.epoche || 'ddr') === ep.id)
                .sort((a, b) => a.level - b.level || (a.ord || 0) - (b.ord || 0) || a.name.localeCompare(b.name, 'de'));
            if (!ligen.length) return;
            const eAuf = auf(ep.id);
            kopf('hist-sb-epoche', eAuf ? '▾' : '▸', `${ep.name}${ep.sub ? `<small>${ep.sub}</small>` : ''}`, ligen.length, () => this._histSbToggle(ep.id));
            if (!eAuf) return;
            let lv = null, reg = null;
            ligen.forEach(h => {
                if (h.level !== lv) {
                    lv = h.level; reg = null;
                    const t = document.createElement('div');
                    t.className = 'hist-sb-ebene';
                    t.textContent = `Ebene ${h.level}`;
                    list.appendChild(t);
                }
                // Region nur benennen, wo es auf dieser Ebene mehrere gibt (DDR: Bezirke stehen in amtlicher Reihenfolge)
                if (h.region && h.region !== reg && ligen.filter(x => x.level === lv && x.region !== h.region).length && h.gebiet !== 'DDR') {
                    reg = h.region;
                    const t = document.createElement('div');
                    t.className = 'hist-sb-region';
                    t.textContent = h.region;
                    list.appendChild(t);
                }
                const c = LEVEL_COLORS[(h.level - 1) % LEVEL_COLORS.length];
                const div = document.createElement('div');
                div.className = `league-item hist-sb-liga ${this.activeLeague === h.id ? 'active' : ''}`;
                div.dataset.level = 'h' + h.level;
                const jahre = `${h.firstYear}–${String(h.lastYear + 1).slice(-2)}`;
                // Drei Namen wie in der Navigation (app/nav_stil.js): mittel = eigener Eintrag oder Ligatyp + Region
                // („AL Schleswig-Holstein“), kurz = eigenes Kürzel („AL SH“) erst, wenn auch das nicht passt.
                const auto = this._nameMittel(h.id);
                const kurz = this._nameKurz(h.id);
                div.dataset.lid = h.id;
                div.title = `${h.name} · ${jahre}`;
                div.innerHTML = `<span class="league-level" style="background:${c}">${h.kurz || h.id.toUpperCase()}</span> <span class="league-name" data-full="${h.name}" data-mid="${auto}" data-short="${kurz}">${h.name}</span><span class="hist-sb-jahre">${jahre}</span>`;
                div.onclick = () => this.loadLeague(h.id);
                list.appendChild(div);
            });
        });
    },

    // Sidebar-eigene Kürzung (NICHT der Baum), 3-stufig & voll algorithmisch:
    //   full = voller Name | mid = nur Typ-Tag + Struktur (Region BLEIBT voll) | short = + Region kürzen.
    _TYPE_TAGS: { "Regionalliga": "RL", "Landesliga": "LL", "Bezirksliga": "BZL", "Verbandsliga": "VL", "Oberliga": "OL" },
    // mid: Liga-Typ → Tag (Regionalliga→RL …), NOFV-Oberliga→NOFV-OL, Gruppe→Gr., Staffel→St.; Region voll.
    _sidebarMid: function(l) {
        const full = l.name, fw = full.split(' ')[0], tag = this._TYPE_TAGS[fw];
        let s = tag ? tag + full.slice(fw.length) : full;
        return s.replace(/NOFV-Oberliga/g, 'NOFV-OL').replace(/\bGruppe\b/g, 'Gr.').replace(/\bStaffel\b/g, 'St.');
    },
    // short: mid + Region-/Wort-Kürzung (letzte Stufe vor Ellipsis). Mehrwortregionen zuerst.
    _sidebarShort: function(l) {
        let s = this._sidebarMid(l)
            .replace(/Rheinland-Pfalz/g, 'RLP').replace(/Baden-Württemberg/g, 'Baden-W.')
            .replace(/Schleswig-Holstein/g, 'S-H').replace(/Mecklenburg-Vorpommern/g, 'Meckl.-Vpom.')
            .replace(/Sachsen-Anhalt/g, 'Sachsen-A.')
            .replace(/\bRheinland\b/g, 'Rhld.').replace(/\bBraunschweig\b/g, 'Braunschw.')
            .replace(/\bHamburg\b/g, 'HH').replace(/\bNiedersachsen\b/g, 'NS');
        // Himmelsrichtung nur als QUALIFIER (Position >=2, nicht direkt hinter dem Tag):
        // "RL/VL Südwest" bleiben ausgeschrieben, "LL Bayern NW"/"VL Saarland NO" kürzen.
        return s.split(' ').map((tok, i) => {
            const m = i >= 2 && tok.match(/^(Nord|Süd)-?(Ost|West)$/i);
            return m ? m[1][0].toUpperCase() + m[2][0].toUpperCase() : tok;
        }).join(' ');
    },

    // Sidebar-Labels responsiv, 3-stufig: Typ-Stufe GRUPPENWEISE pro Level (Einheitlichkeit unter
    // Nachbarn), Region-Stufe PRO VEREIN (individuelle Namen so voll wie möglich).
    _fitSidebarLabels: function() {
        const groups = {};
        document.querySelectorAll('#league-list .league-item').forEach(it => {
            if (!it.querySelector('.league-name')) return;
            (groups[it.dataset.level || '0'] = groups[it.dataset.level || '0'] || []).push(it);
        });
        const set = (it, attr) => { it.querySelector('.league-name').textContent = it.querySelector('.league-name').getAttribute(attr); };
        // Flex-Einträge (Historien-Gruppe) kürzen den Namen selbst per Ellipsis – dort am Namen messen
        // genau messen (App._passt): ganzer Eintrag (Block) bzw. die Namensspalte (Flex-Eintrag der Historien-Gruppe)
        const over = it => { const n = it.querySelector('.league-name');
            return !this._passt(it) || (getComputedStyle(n).display !== 'inline' && !this._passt(n)); };   // Inline-Span hat keine eigene Breite
        // Eine einheitliche Schrift für die ganze Seitenleiste, je Gerät (app/nav_stil.js, Stil-Modus)
        const liste = document.getElementById('league-list'), sfs = ((this._navStil && this._navStil().seitenleiste) || {})[this._navGeraet ? this._navGeraet() : 'desktop'];
        if (liste) { liste.classList.toggle('sb-fest', !!sfs); if (sfs) liste.style.setProperty('--sb-fs', sfs + 'px'); else liste.style.removeProperty('--sb-fs'); }
        // Je Eintrag (Nutzerwunsch 26.09.2026: „OL Hamburg, VL Südwest zu früh das Kürzel, wenn noch Platz ist“):
        // voll, solange er passt – sonst mittel, sonst kurz. Früher kürzte EINE zu lange Liga die ganze Ebene.
        Object.values(groups).forEach(group => group.forEach(it => {
            set(it, 'data-full'); it.dataset.form = 'voll';
            if (over(it)) { set(it, 'data-mid'); it.dataset.form = 'mittel';
                if (over(it)) { set(it, 'data-short'); it.dataset.form = over(it) ? 'kurz✂' : 'kurz'; } }
        }));
        if (window.STIL_VORSCHAU && this._stilBericht) this._stilBericht();
    },

    // Touch-Schieberegler für die Ligenliste (Nutzer 05.11.2026): Android lässt den Scrollbalken einer Liste nicht
    // anfassen, er zeigt nur an. Deshalb ein eigener Griff am rechten Rand (nur Touch, nur wenn die Liste scrollt):
    // ziehen = Liste proportional mitscrollen. Nur der Griff fängt Berührungen, der Rest der Zeilen bleibt antippbar.
    _initSbTouchRegler: function() {
        if (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches) return;
        const sb = document.getElementById('sidebar'), list = document.getElementById('league-list');
        if (!sb || !list || document.getElementById('sb-regler')) return;
        const g = document.createElement('div');
        g.id = 'sb-regler'; g.setAttribute('aria-hidden', 'true');
        sb.appendChild(g);
        const H = 48;
        const lage = () => {
            const max = list.scrollHeight - list.clientHeight;
            if (max < list.clientHeight * 0.2) { g.style.display = 'none'; return; }
            g.style.display = '';
            const top = list.offsetTop, spiel = list.clientHeight - H;
            g.style.top = (top + spiel * (list.scrollTop / max)) + 'px';
        };
        let aktiv = false, versatz = 0;
        const zu = y => {
            const r = list.getBoundingClientRect(), max = list.scrollHeight - list.clientHeight;
            const anteil = Math.max(0, Math.min(1, (y - versatz - r.top) / (list.clientHeight - H)));
            list.scrollTop = anteil * max;
        };
        g.addEventListener('pointerdown', e => {
            aktiv = true; versatz = e.clientY - g.getBoundingClientRect().top;
            g.classList.add('aktiv'); g.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation();
        });
        g.addEventListener('pointermove', e => { if (aktiv) { zu(e.clientY); e.preventDefault(); } });
        const ende = () => { aktiv = false; g.classList.remove('aktiv'); };
        g.addEventListener('pointerup', ende); g.addEventListener('pointercancel', ende);
        list.addEventListener('scroll', lage, { passive: true });
        if (window.ResizeObserver) new ResizeObserver(lage).observe(list);
        if (window.MutationObserver) new MutationObserver(() => requestAnimationFrame(lage)).observe(list, { childList: true, subtree: true });
        window.addEventListener('resize', lage);
        lage();
    },

    // Sidebar-Breite per Drag-Griff frei einstellbar (Pointer-Events = Maus + Touch),
    // persistiert in localStorage 'ba_sidebar_w'; Clamp gegen zu schmal/zu breit.
    _initSidebarResize: function() {
        const sb = document.getElementById('sidebar');
        const rez = document.getElementById('sidebar-resizer');
        if (!sb || !rez) return;
        const MIN = 150, maxW = () => Math.min(560, Math.round(window.innerWidth * 0.85));
        const apply = w => { sb.style.width = Math.max(MIN, Math.min(maxW(), w)) + 'px'; };
        const saved = parseInt(localStorage.getItem('ba_sidebar_w') || '', 10);
        if (saved) { apply(saved); this._fitSidebarLabels(); }
        window.addEventListener('resize', () => {
            clearTimeout(this._sbFitTimer);
            this._sbFitTimer = setTimeout(() => App._fitSidebarLabels(), 120);
        });
        let startX = 0, startW = 0, active = false, raf = 0;
        const onMove = e => {
            if (!active) return;
            apply(startW + (e.clientX - startX));
            if (!raf) raf = requestAnimationFrame(() => { raf = 0; App._fitSidebarLabels(); });
            e.preventDefault();
        };
        const onUp = () => {
            if (!active) return;
            active = false;
            document.body.style.userSelect = '';
            localStorage.setItem('ba_sidebar_w', parseInt(sb.style.width, 10));
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
        };
        rez.addEventListener('pointerdown', e => {
            active = true;
            startX = e.clientX;
            startW = sb.getBoundingClientRect().width;
            document.body.style.userSelect = 'none';
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            e.preventDefault();
        });
    },

    // ── Globale Suche ─────────────────────────────────────────────────────────
    // ── ··· Overflow-Dropdown ─────────────────────────────────────────────────
    _dotsToggle: function() {
        const m = document.getElementById('dots-menu');
        if (!m) return;
        m.style.display = m.style.display === 'block' ? 'none' : 'block';
    },
    _dotsClose: function() {
        const m = document.getElementById('dots-menu');
        if (m) m.style.display = 'none';
    },
    _seasonAction: function() {
        const finished = Engine.currentMatchday >= Engine.totalMatchdays;
        if (finished) { this.showSeasonEnd(); return; }
        const rem = Engine.totalMatchdays - Engine.currentMatchday;
        if (!confirm(`Saison komplett simulieren?\n\nNoch ${rem} ${Engine._kalAktiv() ? 'Termin' : 'Spieltag'}${rem !== 1 ? 'e' : ''} ausstehend.\nDies kann nicht rückgängig gemacht werden.`)) return;
        this.simRest();
    },

    _openSeasonPicker: function(evt) {
        evt.stopPropagation();
        const p = document.getElementById('spicker');
        if (!p) return;
        if (p.dataset.mode === 'season' && p.style.display !== 'none') { p.style.display = 'none'; return; }
        const r = evt.target.getBoundingClientRect();
        p.dataset.mode = 'season';
        p.innerHTML = '<div class="dots-item" style="opacity:0.5">lädt…</div>';
        p.style.display = 'block'; p.style.top = (r.bottom + 4) + 'px'; p.style.left = Math.max(4, r.left - 20) + 'px';
        // Gesamtliste (inkl. Archiv aus IndexedDB) async aufbauen, neueste zuerst
        this._allSeasonsList().then(list => {
            if (p.dataset.mode !== 'season' || p.style.display === 'none') return;
            const curY = this._viewedSeason();
            // Vorgänger-Saisons (andere Ebene, anderer Ligenbaum): Trenner mit Ebene + Zeitraum, je Saison ein Kürzel "E4"
            const rev = list.slice().reverse();
            p.innerHTML = rev.map((e, i) => {
                const active = e.y === curY ? ' picker-active' : '';
                const tag = e.kind === 'live' ? ' ✓' : e.ebene ? ` <span class="spicker-ebene">E${e.ebene}</span>` : (e.kind === 'arch' ? ' <span style="opacity:0.4;font-size:10px">Archiv</span>' : '');
                const vor = rev[i - 1];
                let sep = '';
                if (e.ebene && (!vor || vor.lid !== e.lid)) {
                    const gl = rev.filter(x => x.lid === e.lid), von = gl[gl.length - 1].y.split('/')[0], bis = String(parseInt(gl[0].y) + 1);
                    sep = `<div class="spicker-sep">damals Ebene ${e.ebene} · ${von}–${bis}</div>`;
                }
                return `${sep}<div class="dots-item${active}" onclick="App._gotoSeason('${e.y}','${e.kind}',${e.offset == null ? 'null' : e.offset}${e.lid ? `,'${e.lid}'` : ''})">${e.y}${tag}</div>`;
            }).join('');
        });
    },

    _openMatchdayPicker: function(evt) {
        evt.stopPropagation();
        const p = document.getElementById('spicker');
        if (!p) return;
        if (p.dataset.mode === 'matchday' && p.style.display !== 'none') { p.style.display = 'none'; return; }
        const hist = this._mdHist() || [];
        const toks = this._navTokens();
        if (!hist.length && toks.length <= 1) return; // nur {live} → nichts auszuwählen
        const curIdx = this._navCurrentIdx(toks);
        const pkOff = this.viewHistoryOffset !== null ? this.viewHistoryOffset : Engine.currentSeasonOffset;
        // Kalender: nur die Termine, an denen die Liga spielt – außer es ist keiner erkennbar
        // (Archiv im fastMode kennt Ebene 5–8 nicht), dann alle mit Datum
        const kals = toks.map(t => t.md != null && hist[t.md] ? this._kalInfo(this.activeLeague, hist[t.md]) : null);
        const nurSpiel = Engine.leagues[this.activeLeague] && kals.some(k => k && (k.spielt || k.nh));
        // Neueste zuerst (Aktuell oben → Testspiele Sommer unten)
        const html = toks.map((t, i) => {
            const active = i === curIdx ? ' picker-active' : '';
            if (t.live)            return `<div class="dots-item${active}" onclick="App._selectMatchday(null)">Aktuell</div>`;
            if (t.ts === 'winter') return `<div class="dots-item${active}" onclick="App._selectTsView('winter')">⚽ Testspiele (Winter)</div>`;
            if (t.ts === 'pre')    return `<div class="dots-item${active}" onclick="App._selectTsView('pre')">⚽ Testspiele (Sommer)</div>`;
            const k = kals[i];
            if (k) {
                if (nurSpiel && !k.spielt && !k.nh && !active) return '';
                return `<div class="dots-item${active}" onclick="App._selectMatchday(${t.md})">${k.spielt ? `Spieltag ${k.md} · ` : k.nh ? 'Nachholspiele · ' : ''}${this._terminText(k.datum)}${k.spielt || k.nh || !nurSpiel ? '' : ' · spielfrei'}</div>`;
            }
            const md = hist[t.md]?.md ?? (t.md + 1);
            const sp = this._matchdaySpan(md, this.activeLeague, pkOff);
            return `<div class="dots-item${active}" onclick="App._selectMatchday(${t.md})">Spieltag ${md}${sp ? ` · ${sp}` : ''}</div>`;
        }).reverse();
        // Relegation/Aufstiegsrunde der Liga, soweit gespielt: zwischen „Aktuell“ und dem letzten Spieltag (Nutzer 28.12.2026)
        if (this.viewHistoryOffset === null && Engine._kalAktiv() && Engine.kalender.liga[this.activeLeague]) {
            const ko = this._kalKo(this.activeLeague), je = Object.keys(ko).map(Number).filter(t => !ko[t].sonder && t <= Engine.currentMatchday).sort((a, b) => b - a);
            const wt = t => { const a = Engine.kalender.slots[t - 1]; return `${this._kalWt(a)} ${this._kalKurz(a)}`; };
            html.splice(1, 0, ...je.map(t => `<div class="dots-item" onclick="App._selectKo(${t})">⚔ ${ko[t].kurz} · ${wt(t)}</div>`));
        }
        p.innerHTML = html.join(''); p.dataset.mode = 'matchday';
        const r = evt.target.getBoundingClientRect();
        p.style.display = 'block'; p.style.top = (r.bottom + 4) + 'px'; p.style.left = Math.max(4, r.left - 20) + 'px';
    },

    _selectMatchday: function(idx) {
        const p = document.getElementById('spicker'); if (p) p.style.display = 'none';
        this.matchdayViewIdx = idx; this.zonesCache = null; this.tsView = null;
        if (this.activeLeague === '__pokal__') this.showPokal(); else this.loadLeague(this.activeLeague);
        this.updateStatus();
    },

    // Relegationstermin aus der Auswahl: aktuelle Ansicht (die Tabelle ändert sich danach nicht mehr), zum Spiel im Feed springen
    _selectKo: function(t) {
        this._selectMatchday(null);
        const zu = document.querySelector('#md-feed .rele-schalter'); if (zu && !this._releAuf.neu) this._releUm(zu, 'neu', true);   // eingeklappt: erst öffnen
        const z = [...document.querySelectorAll(`#md-feed [data-ko="${t}"]`)];
        if (z[0]) z[0].scrollIntoView({ block: 'center' });
        z.forEach(e => e.classList.add('res-new'));
    },

    // Saisonkalender: ein Termin ist NICHT der Liga-Spieltag. e = Eintrag aus matchdayHistory, null = laufender
    // Termin. null ohne Kalender (Altstand: Termin = Spieltag). Laufende Saison rechnet aus Engine.kalender;
    // archivierte Saisons kennen nur die Ergebnisse (r.md) – im fastMode fehlen dort die Ebenen 5–8 (md null).
    _kalInfo: function(lid, e) {
        const cur = this.viewHistoryOffset === null, live = cur && Engine._kalAktiv();
        if (e ? !e.k : !live) return null;
        const t = e ? e.md : Engine.currentMatchday;
        const datum = e ? new Date(e.a + 'T12:00:00') : Engine.terminDatum(t);
        if (live && Engine.kalender.liga[lid]) {
            const md = Engine.ligaMd(lid, t);
            return { t, md, spielt: md > 0 && Engine.ligaTermin(lid, md) === t, nh: Engine.ligaNachTermine(lid, t).includes(t), n: Engine.kalender.liga[lid].length, datum };
        }
        const rs = e ? (e.results || []).filter(x => x.leagueId === lid && x.md) : [], r = rs.find(x => !x.nh);
        return { t, md: r ? r.md : null, spielt: !!r, nh: rs.some(x => x.nh), n: null, datum };
    },
    // Termin-Datum: Mittwoch "Mi 24.09.", sonst Wochenende als "Fr.–So."-Spanne um den Samstag
    _terminText: function(d) {
        if (!d) return '';
        if (d.getDay() === 3) return `Mi ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.`;
        return this._wochenendText(d);
    },
    // kurz = das Datum steht schon im Datumsfeld (#kal-chip): nur der Liga-Spieltag, gedämpft wenn die Liga pausiert
    _kalLabel: function(lid, k, kurz) {
        if (kurz) {
            if (!Engine.leagues[lid] || !Engine.kalender.liga[lid]) return k.t ? `Termin ${k.t}` : 'Start';
            if (k.spielt) return `${k.md}. ST`;
            if (k.nh) return `${k.md}. ST · Nachholspiele`;
            return k.md ? `<span style="opacity:0.55" title="Spieltag ${k.md} gespielt, heute spielfrei">${k.md}. ST</span>` : 'Start';
        }
        const dt = this._terminText(k.datum);
        if (!Engine.leagues[lid]) return dt || 'Start';   // Pokal-Ansicht u. Ä.: nur das Datum
        if (k.spielt) return `${k.md}. ST · ${dt}`;
        if (!k.datum) { const t1 = Engine.ligaTermin(lid, 1); return t1 ? `Start · ${this._terminText(Engine.terminDatum(t1))}` : 'Start'; }
        if (k.nh) return `Nachholspiele · ${dt}`;
        if (k.n && k.md >= k.n) return `${k.md}. ST · Saisonende`;
        return `${dt} · spielfrei`;
    },
    // "Termin 23 (Mi 24.09.)" im Kalender, sonst "Spieltag 23" – für Rückfragen und Meldungen
    _terminWort: function(t) {
        return Engine._kalAktiv() ? `Termin ${t}${Engine.terminDatum(t) ? ` (${this._terminText(Engine.terminDatum(t))})` : ''}` : `Spieltag ${t}`;
    },

    // Spieltag → echtes Spielwochenende als "Fr.–So."-Spanne (Phase 2 Kalender). Leerstring wenn n/a.
    _matchdaySpan: function(md, leagueId, offset) {
        if (!md || md < 1) return '';
        const sat = Engine.matchdayWeekend(leagueId, md, offset);
        return sat ? this._terminText(sat) : '';
    },
    _wochenendText: function(sat) {
        const fri = new Date(sat); fri.setDate(fri.getDate() - 1);
        const sun = new Date(sat); sun.setDate(sun.getDate() + 1);
        const p = n => String(n).padStart(2, '0');
        return fri.getMonth() === sun.getMonth()
            ? `${p(fri.getDate())}.–${p(sun.getDate())}.${p(sun.getMonth() + 1)}.`
            : `${p(fri.getDate())}.${p(fri.getMonth() + 1)}.–${p(sun.getDate())}.${p(sun.getMonth() + 1)}.`;
    },

    // Testspiel-Pseudo-Spieltag wählen ('pre' = Sommer vor 1. Spieltag, 'winter' = nach Spieltag 17)
    _selectTsView: function(window) {
        const p = document.getElementById('spicker'); if (p) p.style.display = 'none';
        this.tsView = window; this.matchdayViewIdx = null; this.zonesCache = null;
        if (this.activeLeague !== '__pokal__') this.loadLeague(this.activeLeague);
        this.updateStatus();
    },

    _gsOpen: function() {
        const wrap = document.getElementById('gs-wrap');
        if (!wrap) return;
        if (wrap.classList.contains('open')) { this._gsClose(); return; }
        wrap.classList.add('open');
        setTimeout(() => document.getElementById('gs-input')?.focus(), 210);
    },

    _gsClose: function() {
        const wrap = document.getElementById('gs-wrap');
        const inp  = document.getElementById('gs-input');
        const dl   = document.getElementById('gs-list');
        if (wrap) wrap.classList.remove('open');
        if (inp)  { inp.value = ''; inp.blur(); }
        if (dl)   dl.style.display = 'none';
    },

    _gsShow: function() {
        const inp = document.getElementById('gs-input');
        const dl  = document.getElementById('gs-list');
        if (!dl || !inp) return;
        const q = inp.value.toLowerCase().trim();
        if (!q) { dl.style.display = 'none'; return; }

        const types = this._gsActiveTypes;
        const results = [];

        if (types.has('liga')) {
            for (const l of Object.values(GAME_DATA.leagues)) {
                if (l.name.toLowerCase().includes(q))
                    results.push({ type:'liga', id:l.id, label:l.name, sub:'Liga – Ebene ' + l.level, logo:leagueLogo(l.id) });
            }
            // Historische Ligen (DDR-Oberliga + HIST_EXT.ligen, Nutzer 29.10.2026: „in Suche rechts oben fehlen Historische Ligen
            // (Unterschied zu Liga, Hinweis auf Historisch)“): eigenes Kennzeichen, Zeitraum, Ebene, bei Vorgängern die heutige Liga
            if (typeof HIST_ARCHIVE_LEAGUES !== 'undefined') {
                const nf = id => typeof HistExt !== 'undefined' && HistExt.ligaNachfolger ? HistExt.ligaNachfolger(id) : null;
                for (const h of Object.values(HIST_ARCHIVE_LEAGUES)) {
                    if (!h.name || !h.name.toLowerCase().includes(q)) continue;
                    const heute = GAME_DATA.leagues[nf(h.id)];
                    const zeit = h.firstYear == null ? '' : h.firstYear === h.lastYear ? this._seasonStrOf(h.firstYear)
                        : this._seasonStrOf(h.firstYear) + '–' + this._seasonStrOf(h.lastYear);
                    results.push({ type:'hliga', id:h.id, label:h.name, logo:null,
                        // gleicher Name wie heute (Oberliga Westfalen): nur die heutige Ebene, sonst schneidet das Handy ab
                        sub: [zeit, h.level ? 'Ebene ' + h.level : '', heute ? 'heute ' + (heute.name === h.name ? 'Ebene ' + heute.level : heute.name) : ''].filter(Boolean).join(' · ') });
                }
            }
        }
        if (types.has('verein')) {
            const eng = typeof Engine !== 'undefined' ? Engine.teams : null;
            for (const t of Object.values(GAME_DATA.teams)) {
                if (!t.name.toLowerCase().includes(q)) continue;
                // ligalos = leagueId null: `||` fiele auf die Liga vom Sim-Anfang zurück (nach 25 Saisons 131 Vereine)
                const lid  = eng && eng[t.id] ? eng[t.id].leagueId : t.leagueId;
                const liga = GAME_DATA.leagues[lid];
                results.push({ type:'verein', id:t.id, label:t.name, sub:liga?.name || lid || 'ligalos', leagueId:lid, logo:t.thumb || null });
            }
            // Aufgelöste/historische Vereine (nur HISTORIC_CLUBS) – Steckbrief zeigt Archiv-Historie
            if (typeof HISTORIC_CLUBS !== 'undefined') {
                // auf den heutigen Nachfolger umgehängte Seed-IDs (HIST_EXT.remap) nicht als eigenen Verein zeigen
                const umgehaengt = typeof HistExt !== 'undefined' ? HistExt.remap() : {};
                for (const [id, name] of Object.entries(HISTORIC_CLUBS)) {
                    if (umgehaengt[id]) continue;
                    // heutiger Name = Name der letzten Saison (HIST_EXT.letzter, Nutzer 14.11.2026); Grundname bleibt suchbar
                    const zuletzt = this._histHeute(id) || name;
                    if (!name.toLowerCase().includes(q) && !zuletzt.toLowerCase().includes(q)) continue;
                    // historische ID, die heute Spielverein ist (z.B. Zülpich seit v0.8.228.45): nicht als „ehemalig“ doppeln
                    const heute = (eng?.[id] || GAME_DATA.teams[id] || {}).name;
                    if (heute && heute.toLowerCase() === name.toLowerCase()) continue;
                    results.push({ type:'verein', id, label: heute ? name : zuletzt, sub: heute ? 'früher · ' + heute : 'ehemaliger Verein' + (zuletzt !== name ? ' · früher ' + name : ''), leagueId:null, logo:(GAME_DATA.teams[id] || {}).thumb || null });
                }
            }
            // Era-/Altnamen aktiver Vereine (HISTORIC_NAMES) suchbar → JEDE passende Namensform sichtbar
            // (z.B. "Empor" → "BSG Empor Lauter" UND "SC Empor Rostock"; "Vorwärts" → Berlin UND Frankfurt).
            if (typeof HISTORIC_NAMES !== 'undefined') {
                for (const [id, eras] of Object.entries(HISTORIC_NAMES)) {
                    const cur = (eng?.[id] || GAME_DATA.teams[id] || {}).name
                        || this._histHeute(id) || '';
                    const seen = new Set([cur.toLowerCase()]);                 // aktueller Name nicht als "früher" doppeln
                    for (const e of (eras || [])) {
                        if (!e.name || !e.name.toLowerCase().includes(q)) continue;
                        if (seen.has(e.name.toLowerCase())) continue;          // Dublette / = aktueller Name
                        seen.add(e.name.toLowerCase());
                        results.push({ type:'verein', id, label:e.name, sub:'früher · ' + (cur || id), leagueId:null, logo:(GAME_DATA.teams[id] || {}).thumb || null });
                    }
                }
            }
        }

        // dieselbe Namensform desselben Vereins aus zwei Quellen (HISTORIC_CLUBS + HISTORIC_NAMES) nur einmal
        const gesehen = new Set();
        const eindeutig = results.filter(r => {                         // erster Treffer gewinnt (Spielverein vor Altname)
            const k = r.type + '|' + r.id + '|' + r.label.toLowerCase();
            return gesehen.has(k) ? false : (gesehen.add(k), true);
        });
        results.length = 0; results.push(...eindeutig);

        results.sort((a, b) => {
            const aP = a.label.toLowerCase().startsWith(q), bP = b.label.toLowerCase().startsWith(q);
            if (aP !== bP) return aP ? -1 : 1;
            return a.label.localeCompare(b.label, 'de');
        });

        const shown = results.slice(0, 20);
        const chipDef = [{ key:'liga', label:'Liga', col:'#1a4fa8' }, { key:'verein', label:'Verein', col:'#1a7a35' }];
        const chips = chipDef.map(c => {
            const sel = types.has(c.key);
            const bg  = sel ? c.col : 'var(--panel-2)';
            const brd = sel ? c.col : 'var(--border)';
            const txt = sel ? '#fff' : 'var(--text)';
            return `<span style="display:inline-block;padding:2px 7px;border-radius:10px;font-size:10px;font-weight:bold;color:${txt};background:${bg};border:1px solid ${brd};cursor:pointer;user-select:none" onclick="App._gsToggle('${c.key}')">${c.label}</span>`;
        }).join(' ');

        const filterBar = `<div style="padding:6px 10px;display:flex;gap:4px;border-bottom:1px solid var(--border)">${chips}</div>`;
        const TC = { liga:'#1a4fa8', hliga:'#8a5a14', verein:'#1a7a35' };
        const TL = { liga:'Liga', hliga:'Historisch', verein:'Verein' };

        const rows = shown.length
            ? shown.map(r => {
                const col  = TC[r.type], tl = TL[r.type];
                const logo = r.logo ? `<img src="${r.logo}" style="width:24px;height:24px;object-fit:contain;flex-shrink:0;opacity:0.9" onerror="this.style.display='none'">` : '';
                return `<div style="padding:5px 10px;cursor:pointer;display:flex;align-items:center;gap:6px" onmousedown="event.preventDefault()" onclick="App._gsSelect('${r.type}','${r.id.replace(/'/g,"\\'")}')">` +
                    `<span style="font-size:9px;padding:1px 4px;border-radius:3px;color:#fff;background:${col};flex-shrink:0">${tl}</span>` +
                    `<div style="min-width:0;flex:1"><div style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.label}</div>` +
                    `<div style="font-size:10px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.sub}</div></div>` +
                    logo + `</div>`;
            }).join('')
            : '<div style="padding:8px 10px;color:var(--muted);font-size:12px">Keine Treffer</div>';

        dl.innerHTML = filterBar + rows;
        dl.style.display = 'block';
    },

    _gsToggle: function(type) {
        if (this._gsActiveTypes.has(type)) this._gsActiveTypes.delete(type);
        else this._gsActiveTypes.add(type);
        this._gsShow();
    },

    _gsSelect: function(type, id) {
        const dl  = document.getElementById('gs-list');
        const inp = document.getElementById('gs-input');
        if (dl)  dl.style.display = 'none';
        if (inp) inp.value = '';
        if (type === 'liga') {
            App.loadLeague(id);
        } else if (type === 'hliga') {
            // historische Liga: letzte Saison öffnen (wie die Ligen-Chronik; Vorgänger hängen an der heutigen Liga)
            const h = typeof HIST_ARCHIVE_LEAGUES !== 'undefined' && HIST_ARCHIVE_LEAGUES[id];
            App._sbSaisonGo(id, h && h.lastYear != null ? App._seasonStrOf(h.lastYear) : null);
        } else if (type === 'verein') {
            App.showSteckbrief(id);   // Verein → Steckbrief (auch ligalose/historische Vereine ohne Liga)
        }
    }
};
