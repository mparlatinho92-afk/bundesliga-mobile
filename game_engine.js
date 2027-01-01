/**
 * BUNDESLIGA ARCHITECT - ENGINE V66 (THE FINAL CUT)
 * - FORMAT: Vollständig expandierter Code (keine versteckten Einzeiler).
 * - FIX: Explizite Routing-Regeln für Salmrohr, Engers & Co (Vorrang vor Regionen).
 * - LOGIK: Two-Pass Kaskade (Vorausberechnung + Ausführung) für exakte 18/20er Ligen.
 * - SAFETY: Anti-Teleportation (Nur 1 Level Sprung erlaubt).
 * - SORTING: Tie-Breaker nach Stärke verhindert Zufalls-Tabellen bei Saisonstart.
 */

const Engine = {
    startYear: 2025,
    currentSeasonOffset: 0, // 0 = 2025/26
    currentMatchday: 0,
    totalMatchdays: 34,
    kalender: null,   // Terminplan der laufenden Saison (generateSchedule), null = Gleichschritt (Altstand)
    kalV: 0,          // 1 = Saison laeuft nach Kalender; Altstaende spielen ihre laufende Saison im Gleichschritt zu Ende; 2 = mit Relegation
    relegation: null, // laufende Saison: { y, d: { bl|zl|rl: { k, hoch, tief, hin:{s1,s2}, rueck:{s1,s2,nv,pen}, winnerId } } } (_releTag)
    fastMode: false,
    
    leagues: {},
    teams: {},
    history: [],
    // SPIELSTAND-KENNUNG. Die IndexedDB-Stores sind nach Fachgroessen geschluesselt ("y|lid", y) -
    // zwei Spielstaende teilen sich also denselben Schluesselraum. Ohne Kennung serviert ein neues
    // Spiel die Chronik des alten (ewige Tabellen, Siegerlisten, Saison-Archiv, Rekord-Backfill).
    // saveId steht im Save, wird bei jedem IDB-Schreibvorgang mitgeschrieben und beim Lesen gefiltert.
    // Der Zeitanteil (Date.now, base36) macht ausserdem nachpruefbar, WANN ein Stand begonnen wurde -
    // genau der Beleg, der bei "behobener Fehler ist zurueck" die Datenfrage in Minuten entscheidet.
    saveId: null,
    // Darf dieser Stand die Zeilen OHNE Kennung sehen (aus der Zeit vor v0.8.131)? Nur der Stand,
    // der beim Update schon existierte. Ein NEU begonnenes Spiel bekommt false und sieht sie nie.
    idbLegacy: false,
    archive: null, // Dauerhaftes Langzeit-Archiv {ewige, champions, relegation, relStats}. Summen dauerhaft; Chronik auf ARCHIVE_CHRONIK_CAP Saisons begrenzt
    ARCHIVE_CHRONIK_CAP: 100, // max. behaltene Chronik-Saisons (champions/relegation) – Performance/Speicher; Summen bleiben unbegrenzt
    _idbPending: null, // Puffer ungespeicherter Chronik-Saisons für IndexedDB (volle Chronik); Flush in saveGame
    verbandspokalPlan: null, // JSON-Plan aus tools/verbandspokal_planner (localStorage ba_vp_plan_v1)

    migrations: [],
    relegationResults: [],
    leagueStats: {},
    matchdayResults: [],
    matchdayHistory: [],
    seasonResults: [],
    friendlies: [],
    actionState: null, // Action-Modus: laufender Spieltag in Teilschritten (null = kein Spieltag offen)
    actionLive: null,  // depth 3: aktuell laufender Slot mit Halbzeit-Ständen (transient, aus actionState rekonstruiert)
    seasonSeed: null, // Seed für den deterministischen Saison-Spielplan (persistiert → fester Plan über Reloads)
    schedule: {}, // Spielplan (in-memory, deterministisch aus seasonSeed neu erzeugbar)
    pokal: null,
    amateurpokal: null, // Amateurpokal der ligalosen Vereine (ihr Ersatz für den Ligabetrieb) – s. initAmateurpokal
    debugLog: [],

    HARD_LINKS: {
        "3": ["4-1", "4-2", "4-3", "4-4", "4-5"],
        "4-1": ["5-1", "5-2", "5-3"],
        "4-2": ["5-4", "5-5", "5-6", "5-7"],
        "4-3": ["5-8", "5-9"],
        "4-4": ["5-10", "5-11", "5-12"],
        "4-5": ["5-13", "5-14"],
        "5-1": ["6-1", "6-2", "6-3"],
        "5-2": ["6-4", "6-5", "6-6"],
        "5-3": ["6-7", "6-8", "6-9"],
        "5-4": ["6-10", "6-11"],
        "5-5": ["6-12", "6-13"],
        "5-6": ["6-14", "6-15", "6-16", "6-17"],
        "5-7": ["6-18"],
        "5-8": ["6-19", "6-20", "6-21"],
        "5-9": ["6-22", "6-23", "6-24"],
        "5-10": ["6-25", "6-26"],
        "5-11": ["6-27", "6-28"],
        "5-12": ["6-29", "6-30"],
        "5-13": ["6-31", "6-32"],
        "5-14": ["6-33", "6-34", "6-35"],
        "6-1": ["7-1", "7-2"],
        "6-2": ["7-3", "7-4", "7-5"],
        "6-3": ["7-6", "7-7"],
        "6-21": ["7-8", "7-9"],
        "7-1": ["8-1", "8-2"],
        "7-2": ["8-3", "8-4"]
    },

    // Ligen die gemeinsam geo-balanciert werden
    // axis: "geo" = _heimatBalance: Vereine bleiben in ihrer homeStaffel, Ausgleich nach Preis
    //               gegen die echten Schwerpunkte der aktuellen Besetzung
    // axis: "lat" = einfache Nord→Süd-Sortierung (gleichmäßige Aufteilung)
    SIBLING_GROUPS: [
        { ids: ["5-8", "5-9"], axis: "geo" },
        { ids: ["5-13", "5-14"], axis: "lat" },
        { ids: ["6-10", "6-11"], axis: "geo" },
        { ids: ["6-12", "6-13"], axis: "geo" },
        { ids: ["6-25", "6-26"], axis: "geo" },
        { ids: ["6-27", "6-28"], axis: "geo" },
        { ids: ["6-29", "6-30"], axis: "geo" },
        { ids: ["6-31", "6-32"], axis: "geo" },
        { ids: ["6-33", "6-34", "6-35"], axis: "geo" },
        { ids: ["7-3", "7-4", "7-5"], axis: "geo" },
        { ids: ["7-6", "7-7"], axis: "geo" }
    ],

    // Mapping: Regions-String (aus team.regions) → Liga-ID
    // Iteration von hinten (spezifischster Eintrag zuerst)
    REGION_TO_LEAGUE_ID: {
        "Rheinhessen": "8-1", "Vorderpfalz": "8-2", "Nahe": "8-3", "Westpfalz": "8-4",
        "Südwest Ost": "7-1", "Südwest West": "7-2",
        "Rheinland West": "7-3", "Rheinland Mitte": "7-4", "Rheinland Ost": "7-5",
        "Saarland Nord-Ost": "7-6", "Saarland Süd-West": "7-7",
        "Südwestdeutscher Fußballverband": "6-1", "Fußballverband Rheinland": "6-2", "Saarland": "6-3",
        "Baden": "6-4", "Südbaden": "6-5", "Württemberg": "6-6",
        "Hessen Nord": "6-7", "Hessen Mitte": "6-8", "Hessen Süd": "6-9",
        "Schleswig": "6-10", "Holstein": "6-11", "Hammonia": "6-12", "Hansa": "6-13",
        "Weser-Ems": "6-14", "Lüneburg": "6-15", "Hannover": "6-16", "Braunschweig": "6-17",
        "Bremen": "6-18",
        "Mecklenburg-Vorpommern": "6-19", "Brandenburg": "6-20", "Berlin": "6-21",
        "Sachsen-Anhalt": "6-22", "Thüringen": "6-23", "Sachsen": "6-24",
        "Westfalen 1 (Münsterland/OWL)": "6-25", "Westfalen 2 (Südwestfalen)": "6-26",
        "Niederrhein 1 (Süd)": "6-27", "Niederrhein 2 (Nord)": "6-28",
        "Mittelrhein 1 (Ost)": "6-29", "Mittelrhein 2 (West)": "6-30",
        "Bayern Nordwest": "6-31", "Bayern Nordost": "6-32", "Bayern Mitte": "6-33",
        "Bayern Südwest": "6-34", "Bayern Südost": "6-35"
    },

    // LEAGUE_CENTERS wurde entfernt: die gepflegten Schwerpunkte lagen bis zu 121 km daneben
    // (6-32) und Berlin 7-8/7-9 trugen denselben Punkt. Seit _heimatBalance (v0.8.86) misst die
    // Balancierung gegen die ECHTEN Schwerpunkte der aktuellen Besetzung; die Tabelle war nur noch
    // Rückfall für eine Staffel ganz ohne Koordinaten – über 60 Saisons kein einziges Mal erreicht.

    DOWN_MAP: {}, 
    UP_MAP: {},

    // --- ROUTER V66 (Explizit + Verband) ---
    ROUTING_RULES: [
        // 1. HARDCODED FIXES (Die "Salmrohr-Klausel")
        // Diese Teams werden namentlich abgefangen, egal was in den Regionen steht.
        { 
            keys: ["Salmrohr", "Engers", "Karbach", "Koblenz", "Trier", "Mülheim-Kärlich", "Eisbachtal", "Ahrweiler"], 
            target: "Rheinlandliga" 
        },
        { 
            keys: ["Elversberg", "Saarbrücken", "Homburg", "Neunkirchen", "Völklingen", "Wiesbach", "Auersmacher"], 
            target: "Saarlandliga" 
        },
        
        // 2. VERBANDS-ZUWEISUNG (Daten-Basis)
        { keys: ["Fußballverband Rheinland"], target: "Rheinlandliga" },
        { keys: ["Südwestdeutscher Fußballverband"], target: "Verbandsliga Südwest" },
        { keys: ["Saarländischer Fußballverband"], target: "Saarlandliga" },

        // 3. REGIONALE FALLBACKS
        { keys: ["Saarland", "Saar"], target: "Saarlandliga" },
        { keys: ["Rheinland"], not: ["Pfalz", "Südwest", "Hessen"], target: "Rheinlandliga" },
        { keys: ["Südwest", "Pfalz", "Rheinhessen", "Nahe"], target: "Verbandsliga Südwest" },
        
        // 4. HAMBURG EXKLAVE
        { keys: ["Hamburg", "Altona", "Eimsbüttel"], target: "Oberliga Hamburg" }
    ],

    REGION_MAPPING: {
        "Regionalliga West": ["Westfalen", "Niederrhein", "Mittelrhein", "Nordrhein-Westfalen"],
        "Regionalliga Nordost": ["Berlin", "Brandenburg", "Mecklenburg-Vorpommern", "Sachsen", "Sachsen-Anhalt", "Thüringen"],
        "NOFV-Oberliga Nord": ["Berlin", "Brandenburg", "Mecklenburg-Vorpommern"],
        "NOFV-Oberliga Süd": ["Sachsen", "Sachsen-Anhalt", "Thüringen"],
        "Oberliga Niedersachsen": ["Niedersachsen"]
    },

    GEO_BLOCKED: ["Hamburg", "Saarland", "Berlin", "Bremen", "Hessen", "Südwest", "Baden", "Südbaden", "Württemberg", "Schleswig", "Niedersachsen", "Weser-Ems", "Lüneburg", "Hannover", "Braunschweig"],

    // Nach loadGame(): was ein GELADENER Stand braucht (Heim-/Auswärtsstats, Amateurpokal, Spielplan aus seasonSeed,
    // Auslosung zum Saisonstart). Nicht nur beim Start (init), sondern auch nach Import und Auto-Save – loadGame allein
    // ließ dort den Spielplan des VORHER geladenen Spiels stehen: Vereine, die im importierten Stand ligalos sind,
    // spielten weiter in ihrer alten Liga und rissen den ersten Spieltag (Nutzerbefund 18.11.2026: TSG Backnang, FSV Zwickau).
    _nachLaden: function() {
        this._idbPending = null;   // gepufferte Chronik gehört zum VORHER geladenen Stand – nie unter der neuen Kennung schreiben
        const needsRebuild = Object.values(this.teams).some(t => !t.homeStats);
        if (needsRebuild && this.seasonResults.length > 0) {
            // homeStats/awayStats aus seasonResults rekonstruieren (alter Save ohne gespeicherte Stats)
            const apply = (s, gf, ga) => {
                s.p++; s.gf += gf; s.ga += ga;
                if (gf > ga) { s.w++; s.pts += 3; } else if (gf < ga) s.l++; else { s.d++; s.pts += 1; }
            };
            Object.values(this.teams).forEach(t => {
                this.sanitizeTeam(t, GAME_DATA.teams[t.id]);
                t.homeStats = { p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0 };
                t.awayStats = { p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0 };
            });
            this.seasonResults.forEach(r => {
                const h = this.teams[r.hId], a = this.teams[r.aId];
                if (!h || !a) return;
                apply(h.homeStats, r.s1, r.s2);
                apply(a.awayStats, r.s2, r.s1);
            });
        } else {
            Object.values(this.teams).forEach(t => {
                this.sanitizeTeam(t, GAME_DATA.teams[t.id]);
                if(!t.homeStats) t.homeStats = { p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0 };
                if(!t.awayStats) t.awayStats = { p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0 };
            });
        }
        const seedWasMissing = this.seasonSeed == null;
        if (!this.amateurpokal) this.initAmateurpokal();   // Altstand vor v0.8.71: Wettbewerb nachziehen
        this.generateSchedule(); // Spielplan deterministisch aus seasonSeed (Altsave: jetzt erzeugt)
        // Altstand vor v0.8.228.70 zum „Start“ einer Saison: dort liegt noch die zurückgesetzte Auslosung der Vorsaison
        // (Feld eine Saison zu alt) → jetzt auslosen und festschreiben
        let pokalNeu = false;
        if (this.currentMatchday === 0 && this.history && this.history.length && (!this.pokal || this.pokal.y !== this.getFormattedSeason())) { this._pokaleAuslosen(); pokalNeu = true; }
        if (seedWasMissing || pokalNeu) this.saveGame(); // Seed/Auslosung sofort festschreiben → Altsave reload-stabil
    },

    // Gemeinsamer Abschluss für neues Spiel UND geladenen Stand (Ligabaum, Testspiele, idempotente Backfills, VP-Plan).
    _nachStart: function() {
        this.generateDynamicTree();
        this.ensureSeasonFriendlies(); // Testspiele der aktuellen Saison sicherstellen (frisch + geladen)
        this._seedHistory(); // historische Abschlusstabellen in die ewige Statistik falten (idempotent)
        this._cupBackfill(); // dauerhafte Pokalsummen fuer Altstaende nachziehen (einmalig)
        this._apNachrueckBackfill(); // Nachrücker aus dem Ligalosen als Amateurpokal-Aufstieg (einmalig, history-Fenster)
        this._recDoppelHeilung();    // Doppelzähler apUp/vp nach zu frühem Neuladen (einmalig)
        this.loadVerbandspokalPlan();
        // Rückzüge (t.zg, nicht gespeichert) samt annullierter Spiele (r.an – fehlt in älteren Ergebnisblöcken, die Markierung kommt
        // nachträglich) sofort wiederherstellen, nicht erst vor dem nächsten Spieltag: _zgGeprueft galt je Sitzung, nach einem Import
        // ohne Neuladen spielte der Rückzieher den nächsten Spieltag mit (Befund 18.11.2026, save_bloecke_check Export/Import).
        this._zgGeprueft = true; this.sortTables();
        // Stand von vor den Terminen der Sonder-Relegation, Saison schon ausgespielt: Ansetzungen jetzt auslosen
        if (!this.actionState && this._kalAktiv() && this.kalender.sonder && this.currentMatchday === this.kalender.sonder[0] - 1) this._sonderTag(this.currentMatchday);
    },

    // Chronik in IndexedDB auf den geladenen Stand zurückschneiden: alle eigenen Zeilen ab der laufenden Saison weg.
    // Nach Import/Auto-Save eines ÄLTEREN Stands derselben Kennung blieben sonst die späteren Saisons im Archiv stehen, und beim
    // Neuspielen hängte appendSeason ihre Meister ein zweites Mal an (Befund 22.11.2026). Laufende Saison hat noch keine Zeilen.
    _chronikAbschneiden: function() {
        if (typeof IDBStore === 'undefined' || !IDBStore.deleteAb) return Promise.resolve(0);
        return IDBStore.deleteAb(this.getFormattedSeason());
    },

    init: function() {
        if (typeof GAME_DATA === 'undefined') { alert("Daten fehlen!"); return false; }
        let geladen = false;
        if (this.loadGame()) {
            console.log("Spielstand geladen.");
            this._nachLaden(); geladen = true;
        }
        else {
            try {
                // Neues Spiel: eigene Kennung, und die Zeilen ohne Kennung gehoeren ihm NICHT.
                // Deshalb muss hier nichts geloescht werden - der alte Bestand wird unsichtbar, nicht
                // vernichtet. Wichtig, weil dieser Zweig auch bei einem BESCHAEDIGTEN Spielstand
                // feuert (loadGame faengt jeden Fehler ab): ein clear() wuerde dort die komplette
                // Chronik ausloeschen, obwohl vielleicht nur die Quota voll war.
                this.saveId = this._newSaveId();
                this.idbLegacy = false;
                this._applyIdbScope();
                this.history = [];
                this.archive = { ewige: {}, champions: {}, relegation: [], relStats: {} };
                this.currentSeasonOffset = 0;
                this.migrations = [];
                this.pokal = null;
                this.friendlies = [];
                this.leagues = JSON.parse(JSON.stringify(GAME_DATA.leagues));
                const rawTeams = {};
                Object.entries(GAME_DATA.teams).forEach(([id, t]) => {
                    rawTeams[id] = { id: t.id, name: t.name, leagueId: t.leagueId, regions: t.regions, lat: t.lat, lon: t.lon, isReserve: t.isReserve, nachbarStaffel: t.nachbarStaffel, parentId: t.parentId };
                });
                this.teams = rawTeams;
                // Ligalose bleiben ab v0.8.71 im State: leagueId=null ist ein gültiger Zustand (Amateurpokal
                // ist ihr Wettbewerb). Vorher wurden sie hier verworfen und existierten nur in GAME_DATA.
                Object.values(this.teams).forEach(t => {
                    if (GAME_DATA.teams[t.id]) t.thumb = GAME_DATA.teams[t.id].thumb;
                });
                this._umbenennungen();   // Startsaison: Startname (ein vorher geladener Spielstand kann GAME_DATA umbenannt haben)
                this.calculateStrengths();
                this.generateDynamicTree(); 
                this.resetSeason();
                this.sortTables(); // Wichtig: Initiale Sortierung nach Stärke
            } catch (e) { console.error('Engine.init:', e); const el = document.getElementById('league-title'); if (el) el.innerText = 'Init-Fehler: ' + e.message; return false; }
        }
        this._nachStart();
        if (geladen) this._chronikHeilen();   // nach einem Import: App._chronikEinspielen
        return true;
    },

    generateDynamicTree: function() {
        this.DOWN_MAP = JSON.parse(JSON.stringify(this.HARD_LINKS));
        this.UP_MAP = {};
        Object.keys(this.DOWN_MAP).forEach(p => this.DOWN_MAP[p].forEach(c => this.UP_MAP[c] = p));
    },

    _newSaveId: function() {
        return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    },

    // Geltungsbereich an IDBStore durchreichen. MUSS nach jedem Laden und nach jedem Neustart laufen,
    // sonst liest die naechste Abfrage noch mit der Kennung des vorherigen Spielstands.
    _applyIdbScope: function() {
        if (typeof IDBStore !== 'undefined' && IDBStore.setScope) IDBStore.setScope(this.saveId, this.idbLegacy);
    },

    log: function(type, msg) {
        this.debugLog.push({ t: new Date().toLocaleTimeString(), season: this.getFormattedSeason ? this.getFormattedSeason() : '?', type, msg });
        if (this.debugLog.length > 1000) this.debugLog.shift();
    },

    sanityCheck: function() {
        const issues = [];
        if (!this.totalMatchdays || this.totalMatchdays < 2) issues.push(`totalMatchdays=${this.totalMatchdays}`);
        const counts = {};
        const orphans = [];
        Object.values(this.teams).forEach(t => {
            if (!t.leagueId) return;                       // ligalos = gültiger Zustand (Amateurpokal), kein Orphan
            if (!this.leagues[t.leagueId]) orphans.push(t);
            else counts[t.leagueId] = (counts[t.leagueId] || 0) + 1;
        });
        if (orphans.length) issues.push(`${orphans.length} Teams ohne Liga: ${orphans.slice(0,3).map(t=>t.name).join(', ')}`);
        Object.values(this.leagues).forEach(l => {
            if ((counts[l.id] || 0) < 2) issues.push(`${l.name}: ${counts[l.id] || 0} Teams`);
        });
        return issues;
    },

    getKeywords: function(name) {
        return name.replace(/(Liga|Verband|Landes|Bezirks|Kreis|Klasse|Staffel|Gruppe|Region|Ober|Nord|Süd|West|Ost|Mitte|1|2|3|\d+)/gi, "").split(/[\s\/-]+/).filter(w => w.length > 3);
    },

    resetSeason: function() {
        this.currentMatchday = 0;
        this.kalV = 8;   // ab hier echte Termine je Liga (docs/kalender-konzept/); 2 = mit Relegationsterminen (Nutzer 15.11.2026), 3 = mit Spielausfällen (27.12.2026), 4 = Wellen wie gemessen (28.12.2026), 5 = Januar-Mittwoche für Pokal-Nachholspiele, Ausfälle je Ebene, 6 = Aufstiegsrunden zur Regionalliga (28.12.2026), 8 = Regionalligen spielen an Länderspiel-Wochenenden (30.12.2026)
        this.relegation = null;
        this._assignStartRanks(); // Saisonstart-Reihenfolge nach Vorsaison (Aufsteiger ans Ende)
        this.relegationResults = [];
        this.seasonResults = [];
        this.matchdayHistory = [];
        this.actionState = null; this.actionLive = null; // laufenden Action-Spieltag verwerfen
        this.seasonSeed = (Math.random() * 0xFFFFFFFF) >>> 0; // neuer Spielplan-Seed je Saison
        Object.values(this.teams).forEach(t => {
            t.stats     = { p:0, w:0, d:0, l:0, gf:0, ga:0, pts:0, awayGf:0 };
            t.homeStats = { p:0, w:0, d:0, l:0, gf:0, ga:0, pts:0 };
            t.awayStats = { p:0, w:0, d:0, l:0, gf:0, ga:0, pts:0 };
        });
        this.generateSchedule();
        this.sortTables();
        if (!this.fastMode) {
            const issues = this.sanityCheck();
            if (issues.length) this.log('warn', `resetSeason: ${issues.join(' | ')}`);
            else this.log('info', `Saison gestartet — maxTag:${this.totalMatchdays} Teams:${Object.values(this.teams).length}`);
        }
        // Pokal sauber auf "noch nicht gespielt" zurückrollen; frische Auslosung kommt bei Spieltag 1 (initPokal)
        this.rollbackPokalToMatchday(0);
        this.rollbackAmateurToMatchday(0);
        // fastMode (Multi-Sim): KEIN Per-Saison-Save – sonst wird das wachsende Archiv jede Saison neu
        // serialisiert+komprimiert (linearer Slowdown). megaSim speichert am Ende (finish/cancel/exception).
        if (!this.fastMode) this.saveGame();
    },

    // Team → einer der 21 Landesverbände. Exakter Element-Match (nicht Substring):
    // verhindert dass 'Rheinland-Pfalz/Saar' fälschlich als 'Rheinland' zählt. Reihenfolge: spezifisch zuerst.
    _verbandOf: function(team) {
        const regs = team.regions || [];
        const VB = [
            ['Saarland',                ['Saarland']],
            ['Südbaden',                ['Südbaden']],
            ['Baden',                   ['Baden']],
            ['Württemberg',             ['Württemberg']],
            ['Hessen',                  ['Hessen']],
            ['Rheinland',               ['Fußballverband Rheinland','Rheinland Mitte','Rheinland West','Rheinland Ost','Rheinland']],
            ['Südwest',                 ['Südwestdeutscher Fußballverband','Vorderpfalz','Rheinhessen','Westpfalz','Nahe']],
            ['Schleswig-Holstein',      ['Schleswig-Holstein']],
            ['Hamburg',                 ['Hamburg']],
            ['Bremen',                  ['Bremen']],
            ['Niedersachsen',           ['Niedersachsen']],
            ['Mecklenburg-Vorpommern',  ['Mecklenburg-Vorpommern']],
            ['Brandenburg',             ['Brandenburg']],
            ['Berlin',                  ['Berlin']],
            ['Sachsen-Anhalt',          ['Sachsen-Anhalt']],
            ['Thüringen',               ['Thüringen']],
            ['Sachsen',                 ['Sachsen']],
            ['Westfalen',               ['Westfalen']],
            ['Niederrhein',             ['Niederrhein']],
            ['Mittelrhein',             ['Mittelrhein']],
            ['Bayern',                  ['Bayern']]
        ];
        for (const [vb, tags] of VB) if (regs.some(r => tags.includes(r))) return vb;
        return null;
    },

    // Verbandspokal: einfacher KO unter den Amateuren eines Verbands → emergenter Sieger (kein Bias).
    _simulateVerbandCup: function(ids) {
        return this._simulateVerbandCupAdvanced(ids, null);
    },

    // KO mit optionalen Freilosen (byeIds überspringen die erste Runde).
    _simulateVerbandCupAdvanced: function(ids, byeIds) {
        if (!ids || !ids.length) return null;
        const bye = byeIds instanceof Set ? byeIds : (byeIds ? new Set(byeIds) : new Set());
        const shuffle = arr => {
            for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
            return arr;
        };
        let pool = shuffle(ids.filter(id => this.teams[id]));
        if (!pool.length) return null;
        let pendingByes = pool.filter(id => bye.has(id));
        let fighters = pool.filter(id => !bye.has(id));
        const playRound = list => {
            const next = [];
            for (let i = 0; i < list.length; i += 2) {
                if (i + 1 >= list.length) { next.push(list[i]); continue; }
                const h = this.teams[list[i]], a = this.teams[list[i + 1]];
                if (!h || !a) { next.push(h ? list[i] : list[i + 1]); continue; }
                const res = this.simulateKnockoutMatch(h, a);
                let w;
                if (res.score1 !== res.score2) w = res.score1 > res.score2 ? list[i] : list[i + 1];
                else w = Math.random() < (h.strength || 50) / ((h.strength || 50) + (a.strength || 50)) ? list[i] : list[i + 1];
                next.push(w);
            }
            return next;
        };
        if (fighters.length > 1) fighters = playRound(fighters);
        else if (!fighters.length && pendingByes.length) fighters = pendingByes.splice(0);
        pool = shuffle(fighters.concat(pendingByes));
        pendingByes = [];
        while (pool.length > 1) pool = shuffle(playRound(pool));
        return pool[0] || null;
    },

    VP_PLAN_KEY: 'ba_vp_plan_v1',

    loadVerbandspokalPlan: function() {
        try {
            const raw = localStorage.getItem(this.VP_PLAN_KEY);
            this.verbandspokalPlan = raw ? JSON.parse(raw) : null;
        } catch (e) { this.verbandspokalPlan = null; }
        return this.verbandspokalPlan;
    },

    setVerbandspokalPlan: function(plan) {
        this.verbandspokalPlan = plan || null;
        if (plan) localStorage.setItem(this.VP_PLAN_KEY, JSON.stringify(plan));
        else localStorage.removeItem(this.VP_PLAN_KEY);
    },

    getVerbandspokalPlanInfo: function() {
        const p = this.verbandspokalPlan || this.loadVerbandspokalPlan();
        if (!p || !p._meta) return null;
        return {
            applies: this._vpPlanApplies(p),
            season: p._meta.planAppliesFromSeason,
            basis: p._meta.basisSeason,
            cups: (p.cups || []).length
        };
    },

    _vpPlanApplies: function(plan) {
        if (!plan || !plan._meta) return false;
        const m = plan._meta;
        if (m.planAppliesFromSeasonOffset != null && m.planAppliesFromSeasonOffset === this.currentSeasonOffset) return true;
        if (m.planAppliesFromSeason && m.planAppliesFromSeason === this.getFormattedSeason()) return true;
        return false;
    },

    // Slot-Regel → teamId zur Laufzeit (Platzhalter-Auflösung für VP-Plan).
    resolveVpSlot: function(rule) {
        if (!rule) return null;
        if (rule.type === 'ligalos' && rule.teamId) {
            const t = this.teams[rule.teamId];
            return (t && !t.isReserve) ? rule.teamId : null;
        }
        if (rule.leagueId && rule.rank) {
            const list = Object.values(this.teams).filter(t => !t.isReserve && t.leagueId === rule.leagueId)
                .sort((a, b) => (a.rank || 999) - (b.rank || 999));
            const t = list[rule.rank - 1];
            return t ? t.id : null;
        }
        return null;
    },

    _resolvePlanCupParticipants: function(cupDef, pros) {
        const ids = [], byeIds = new Set();
        for (const e of (cupDef.entries || [])) {
            const id = this.resolveVpSlot(e.rule) || e.resolvedTeamId;
            if (!id || pros.has(id) || !this.teams[id]) continue;
            if (ids.includes(id)) continue;
            ids.push(id);
            if (e.bye || e.zone === 'bye') byeIds.add(id);
        }
        return { ids, byeIds };
    },

    _vpWinnersFromPlan: function(plan, pros) {
        const winners = [], verbandMap = {};
        const EXTRA = ['Bayern', 'Niedersachsen', 'Westfalen'];
        const VB_ORDER = ['Saarland','Südbaden','Baden','Württemberg','Hessen','Rheinland','Südwest','Schleswig-Holstein','Hamburg','Bremen','Niedersachsen','Mecklenburg-Vorpommern','Brandenburg','Berlin','Sachsen-Anhalt','Thüringen','Sachsen','Westfalen','Niederrhein','Mittelrhein','Bayern'];
        const byVerband = {};
        for (const cup of (plan.cups || [])) {
            if (!cup.verband) continue;
            const { ids, byeIds } = this._resolvePlanCupParticipants(cup, pros);
            if (!ids.length) continue;
            const w = this._simulateVerbandCupAdvanced(ids, byeIds);
            if (!w) continue;
            (byVerband[cup.verband] = byVerband[cup.verband] || []).push({ winner: w, cupId: cup.cupId, ids, byeIds });
        }
        const addWinner = (id, vb) => {
            if (!id || winners.includes(id)) return;
            winners.push(id);
            verbandMap[id] = vb;
        };
        for (const vb of VB_ORDER) {
            const list = byVerband[vb] || [];
            if (!list.length) continue;
            addWinner(list[0].winner, vb);
            if (EXTRA.includes(vb)) {
                if (list.length > 1) addWinner(list[1].winner, vb);
                else {
                    const rest = list[0].ids.filter(x => x !== list[0].winner);
                    const w2 = this._simulateVerbandCupAdvanced(rest, list[0].byeIds);
                    addWinner(w2, vb);
                }
            }
        }
        return { winners, verbandMap };
    },

    _legacyVerbandCupWinners: function(pros) {
        const lvlOf = t => parseInt((t.leagueId || '0').split('-')[0]) || 0;
        const amateurs = Object.values(this.teams).filter(t => !t.isReserve && lvlOf(t) >= 4 && !pros.has(t.id));
        const groups = {};
        amateurs.forEach(t => { const vb = this._verbandOf(t); if (vb) (groups[vb] = groups[vb] || []).push(t.id); });
        const cupWinners = [], vpVerband = {};
        const EXTRA = ['Bayern', 'Niedersachsen', 'Westfalen'];
        Object.keys(groups).forEach(vb => {
            const w1 = this._simulateVerbandCup(groups[vb]);
            if (w1) { cupWinners.push(w1); vpVerband[w1] = vb; }
            if (EXTRA.includes(vb)) {
                const w2 = this._simulateVerbandCup(groups[vb].filter(x => x !== w1));
                if (w2) { cupWinners.push(w2); vpVerband[w2] = vb; }
            }
        });
        return { winners: cupWinners, verbandMap: vpVerband };
    },

    // Heimrecht für den unterklassigen Verein (höheres Level = unterklassig = Heim); gleiches Level → zufällig
    _pokalHomeFirst: function(idA, idB) {
        const lvl = id => parseInt((this.teams[id]?.leagueId || '0').split('-')[0]) || 0;
        const la = lvl(idA), lb = lvl(idB);
        if (la !== lb) return la > lb ? [idA, idB] : [idB, idA];
        return Math.random() < 0.5 ? [idA, idB] : [idB, idA];
    },

    initPokal: function() {
        const shuffle = arr => {
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        };
        const lvlOf = t => parseInt((t.leagueId || '0').split('-')[0]) || 0;
        // Profis qualifizieren sich über die QUALIFIZIERUNGS-SAISON (= Vorsaison), wie beim DFB: alle 18 BL + 18 2.BL
        // der Vorsaison (also auch deren Absteiger) + die 4 bestplatzierten der 3. Liga (ohne Reserven).
        // Bis 05.11.2026 zählte die Liga der NEUEN Saison mit dem Platz der alten – Bundesliga-Absteiger landeten so in
        // Topf 2, Drittliga-Aufsteiger in Topf 1, Zweitliga-Absteiger fehlten (tools/pokal_topf_check.cjs).
        const lastHist = (this.history && this.history.length) ? this.history[this.history.length - 1] : null;
        const H = lastHist && lastHist.teams ? lastHist.teams : null;
        const dabei = id => this.teams[id] && !this.teams[id].isReserve;
        const vorLiga = lid => H ? Object.keys(H).filter(id => H[id] && H[id].leagueId === lid && dabei(id)).sort((a, b) => (H[a].rank || 99) - (H[b].rank || 99)) : [];
        const ausVorsaison = H && vorLiga('1').length > 0;
        let l1, l2, l3top4;
        if (ausVorsaison) {
            l1 = vorLiga('1'); l2 = vorLiga('2'); l3top4 = vorLiga('3').slice(0, 4);
        } else {
            // ohne Vorsaison (1. Saison eines Spielstands): heutige Ligen, 3. Liga nach Stärke
            l1 = Object.values(this.teams).filter(t => !t.isReserve && t.leagueId === '1').map(t => t.id);
            l2 = Object.values(this.teams).filter(t => !t.isReserve && t.leagueId === '2').map(t => t.id);
            l3top4 = Object.values(this.teams).filter(t => !t.isReserve && t.leagueId === '3')
                .sort((a, b) => (b.strength || 0) - (a.strength || 0)).slice(0, 4).map(t => t.id);
        }
        const pros = new Set([...l1, ...l2, ...l3top4]);

        // Verbandspokalsieger: VP-Plan (ba_vp_plan_v1) wenn für diese Saison gültig, sonst Legacy-KO
        let cupWinners = [];
        const vpVerband = {};
        const vpPlan = this.verbandspokalPlan || this.loadVerbandspokalPlan();
        if (vpPlan && this._vpPlanApplies(vpPlan)) {
            const fromPlan = this._vpWinnersFromPlan(vpPlan, pros);
            cupWinners = fromPlan.winners;
            Object.assign(vpVerband, fromPlan.verbandMap);
        } else {
            const leg = this._legacyVerbandCupWinners(pros);
            cupWinners = leg.winners;
            Object.assign(vpVerband, leg.verbandMap);
        }

        const amateurs = Object.values(this.teams).filter(t => !t.isReserve && lvlOf(t) >= 4 && !pros.has(t.id));

        // Auf exakt 64 bringen – niemals 'undefined'-Paarungen
        let participants = [...new Set([...pros, ...cupWinners])];
        if (participants.length < 64) {
            const have = new Set(participants);
            const fill = shuffle(amateurs.map(t => t.id).filter(id => !have.has(id)));
            while (participants.length < 64 && fill.length) participants.push(fill.shift());
            if (participants.length < 64) {
                const more = shuffle(Object.values(this.teams).filter(t => !t.isReserve && !have.has(t.id) && !participants.includes(t.id)).map(t => t.id));
                while (participants.length < 64 && more.length) participants.push(more.shift());
            }
        }
        participants = shuffle(participants).slice(0, 64);

        // Qualifikations-Metadaten für Teilnehmerfeld-Badges
        const entrants = {};
        const setE = (ids, type) => ids.forEach(id => { if (!entrants[id]) entrants[id] = { type }; });
        setE(l1, 'BL'); setE(l2, '2BL'); setE(l3top4, '3L');
        cupWinners.forEach(id => { if (!entrants[id]) entrants[id] = { type: 'VP', verband: vpVerband[id] }; });
        participants.forEach(id => { if (!entrants[id]) entrants[id] = { type: 'fill' }; });

        // Lostöpfe (echtes DFB-Verfahren, KEIN Nord/Süd – national gibt es das nicht): nach Stärke seeden →
        // Topf 1 = stärkste Hälfte (BL + beste 2.BL), Topf 2 = schwächere Hälfte (auch schwache Profis landen hier).
        // Auslosung 1. Runde: jedes Topf-2-Team hat Heimrecht gegen ein zufällig gezogenes Topf-1-Team.
        // Seeding nach Ebene und Platz der Vorsaison → Topf 1 = 18 BL + 14 bestplatzierte 2.BL (DFB-Regel)
        const prevRankAny = id => (lastHist && lastHist.teams[id]) ? (lastHist.teams[id].rank || 50) : 50;
        const seedLvl = id => {
            const v = ausVorsaison && H[id] && H[id].leagueId;
            return v ? ((this.leagues[v] && this.leagues[v].level) || parseInt(String(v).split('-')[0]) || 99) : (lvlOf(this.teams[id]) || 99);
        };
        if (ausVorsaison) participants.forEach(id => { if (entrants[id] && H[id] && H[id].leagueId) { entrants[id].vl = H[id].leagueId; entrants[id].vr = H[id].rank || null; } });
        const seeded = participants.slice().sort((a, b) =>
            seedLvl(a) - seedLvl(b) ||
            prevRankAny(a) - prevRankAny(b) ||
            (this.teams[b].strength || 0) - (this.teams[a].strength || 0));
        const half = Math.floor(seeded.length / 2);
        seeded.slice(0, half).forEach(id => { if (entrants[id]) entrants[id].topf = 1; });
        seeded.slice(half).forEach(id  => { if (entrants[id]) entrants[id].topf = 2; });
        const topf1 = shuffle(seeded.slice(0, half));   // stärkere Hälfte → Auswärts
        const topf2 = shuffle(seeded.slice(half));      // schwächere Hälfte → Heimrecht
        const r1 = [];
        for (let i = 0; i < Math.min(topf1.length, topf2.length); i++) {
            r1.push({ hId: topf2[i], aId: topf1[i], hGoals: null, aGoals: null, winnerId: null, nv: false, penalties: false });
        }
        const PT = this._kalAktiv() ? this.kalender.pokal : [2, 8, 14, 20, 27, 34];   // Termin je Runde
        this.pokal = {
            y: this.getFormattedSeason(),   // Saison der Auslosung – _beginMatchday/loadGame erkennen daran eine veraltete
            vj: ausVorsaison ? lastHist.year : null,   // Qualifizierungs-Saison (Überschriften im Teilnehmerfeld)
            rounds: [
                { name: '1. Runde',      matchday: PT[0], matches: r1, played: false },
                { name: '2. Runde',      matchday: PT[1], matches: [], played: false },
                { name: 'Achtelfinale',  matchday: PT[2], matches: [], played: false },
                { name: 'Viertelfinale', matchday: PT[3], matches: [], played: false },
                { name: 'Halbfinale',    matchday: PT[4], matches: [], played: false },
                { name: 'Finale',        matchday: PT[5], matches: [], played: false }
            ],
            entrants: entrants,
            hasNewResults: false,
            winner: null
        };
        if (!this.fastMode) {
            const vpNote = (vpPlan && this._vpPlanApplies(vpPlan)) ? `VP-Plan ${vpPlan._meta.planAppliesFromSeason}` : 'Legacy-VP';
            this.log('info', `Pokal ausgelost: ${r1.length} Erstrundenspiele, ${cupWinners.length} VP-Sieger (${vpNote})`);
        }
    },

    // Pokal-Runden zurückrollen die nach Spieltag `md` lägen (für Spieltag-Undo / Saison-Reset).
    // Pokal läuft asynchron zur Liga – Runden an festen Spieltagen (2/8/14/20/27/34).
    // ── Relegation als Teil der Saison (Nutzer 15.11.2026: „Relegationsspiele müssten generell schon Teil der Simulation der Saison
    // sein und im Kalender erscheinen … der Relegation fehlt übrigens das Rückspiel“) ──
    // Drei Duelle wie bisher (Saisonwechsel Schritt 2): bl = Bundesliga 16. – 2. Liga 3., zl = 2. Liga 16. – 3. Liga 3.,
    // rl = Aufstiegsspiel der beiden Regionalliga-Meister ohne Direktaufstieg. Hin- und Rückspiel; Gleichstand nach beiden Spielen →
    // Verlängerung + Elfmeterschießen im Rückspiel, keine Auswärtstorregel (abgeschafft 2021). Heimrecht wie in echt: bl Hinspiel beim
    // Erstligisten, zl Hinspiel beim Drittligisten, rl fest gelost (_strafeZahl). Zählt in keiner Ewigen Tabelle und keinem Rekord.
    _RELE: { bl: { name: 'Relegation Bundesliga', farbe: 'gold', match: '1.BL/2.BL' }, zl: { name: 'Relegation 2. Bundesliga', farbe: 'silver', match: '2.BL/3.L' },
             rl: { name: 'Aufstiegsspiele 3. Liga', farbe: '#cd7f32', match: 'Aufstieg 3.L' },
             byn: { name: 'Relegation Regionalliga Bayern (Bayernliga Nord)', farbe: 'var(--c-var-down)', match: 'RL Bayern/BYL Nord' },
             bys: { name: 'Relegation Regionalliga Bayern (Bayernliga Süd)', farbe: 'var(--c-var-down)', match: 'RL Bayern/BYL Süd' },
             // Aufstieg in Oberliga und Ebene 6 (_GRP, ab kalV 7); e = ein Spiel auf neutralem Platz
             bw1: { name: 'Aufstiegsspiele Oberliga Baden-Württemberg, 1. Runde', farbe: 'var(--c-var-up)', match: 'OL BW 1. Runde' },
             bw2: { name: 'Aufstiegsspiele Oberliga Baden-Württemberg, 2. Runde', farbe: 'var(--c-var-up)', match: 'OL BW 2. Runde' },
             he1: { name: 'Relegation Hessenliga, Halbfinale 1', farbe: 'var(--c-var-down)', match: 'Hessenliga Halbfinale 1' },
             he2: { name: 'Relegation Hessenliga, Halbfinale 2', farbe: 'var(--c-var-down)', match: 'Hessenliga Halbfinale 2' },
             he3: { name: 'Relegation Hessenliga, Endspiel', farbe: 'var(--c-var-down)', match: 'Hessenliga Endspiel', e: 1 },
             bn1: { name: 'Relegation Bayernliga Nord, 1. Duell', farbe: 'var(--c-var-down)', match: 'BYL Nord 1. Duell' },
             bn2: { name: 'Relegation Bayernliga Nord, 2. Duell', farbe: 'var(--c-var-down)', match: 'BYL Nord 2. Duell' },
             bs1: { name: 'Relegation Bayernliga Süd, 1. Duell', farbe: 'var(--c-var-down)', match: 'BYL Süd 1. Duell' },
             bs2: { name: 'Relegation Bayernliga Süd, 2. Duell', farbe: 'var(--c-var-down)', match: 'BYL Süd 2. Duell' },
             bs3: { name: 'Relegation Bayernliga Süd, 3. Duell', farbe: 'var(--c-var-down)', match: 'BYL Süd 3. Duell' },
             sh1: { name: 'Aufstiegsspiele Oberliga Schleswig-Holstein', farbe: 'var(--c-var-up)', match: 'OL Schleswig-Holstein' },
             hh1: { name: 'Aufstiegsspiele Oberliga Hamburg', farbe: 'var(--c-var-up)', match: 'OL Hamburg' },
             no1: { name: 'Abstiegsduell der NOFV-Oberligen', farbe: 'var(--c-var-down)', match: 'NOFV-Abstiegsduell' },
             vs1: { name: 'Aufstiegsspiele Verbandsliga Südwest', farbe: 'var(--c-var-up)', match: 'VL Südwest' },
             sl1: { name: 'Aufstiegsspiel Saarlandliga', farbe: 'var(--c-var-up)', match: 'Saarlandliga', e: 1 } },
    // ── Aufstieg in Oberliga und Ebene 6 wie in echt (Nutzer 29.12.2026, Quellen docs/AUFSTIEGSRUNDEN.md), ab kalV 7 ──
    // feld: [Liga, Platz unter den Berechtigten (1 = Zweiter)] oder [Liga, 'h'] = Verteidiger über den Abstiegsplätzen. baum: Duell → zwei
    // Teilnehmer (Feldplatz oder Sieger eines Duells), tage = Mi/So-Termine. auf = zusätzliche Plätze, frei = Sieger (dann Verlierer)
    // rückt nach, wenn die Liga unter ihrer Sollstärke bliebe. nach = erst nach diesen Runden/Duellen (Zahl der Absteiger steht dann fest).
    // Mit Verteidigern bleibt die Zahl der Plätze gleich: Sieger spielt oben, Verlierer unten
    _GRP: {
        bw: { ziel: '5-2', auf: 1, feld: [['6-4', 1], ['6-5', 1], ['6-6', 1]], baum: { bw1: [0, 1], bw2: ['bw1', 2] }, tage: { bw1: [0, 1], bw2: [2, 3] } },
        he: { ziel: '5-3', auf: 0, los: 1, feld: [['5-3', 'h'], ['6-7', 1], ['6-8', 1], ['6-9', 1]], baum: { he1: [0, 1], he2: [2, 3], he3: ['he1', 'he2'] },
            tage: { he1: [0, 1], he2: [0, 1], he3: [2] }, nach: ['sw'] },
        bn: { ziel: '5-13', auf: 0, feld: [['5-13', 'h'], ['5-13', 'h'], ['6-31', 1], ['6-32', 1]], baum: { bn1: [0, 2], bn2: [1, 3] }, nach: ['byn', 'bys'] },
        bs: { ziel: '5-14', auf: 0, feld: [['5-14', 'h'], ['5-14', 'h'], ['5-14', 'h'], ['6-33', 1], ['6-34', 1], ['6-35', 1]], baum: { bs1: [0, 3], bs2: [1, 4], bs3: [2, 5] }, nach: ['byn', 'bys'] },
        sh: { ziel: '5-4', auf: 1, frei: 1, feld: [['6-10', 1], ['6-11', 1]], baum: { sh1: [0, 1] } },
        hh: { ziel: '5-5', auf: 0, frei: 1, feld: [['6-12', 1], ['6-13', 1]], baum: { hh1: [0, 1] } },
        no: { ziel: null, auf: 0, feld: [['5-8', 'h'], ['5-9', 'h']], baum: { no1: [0, 1] }, nach: ['rl'], auch: '4-3' },   // nur bei ungerader Zahl von Absteigern
        vs: { ziel: '6-1', auf: 1, feld: [['7-1', 1], ['7-2', 1]], baum: { vs1: [0, 1] } },
        sl: { ziel: '6-3', auf: 1, feld: [['7-6', 1], ['7-7', 1]], baum: { sl1: [0, 1] }, tage: { sl1: [0] } }
    },
    _grpAn: function() { return this.kalV >= 7; },
    _grpVon: function(k) { for (const g in this._GRP) if (this._GRP[g].baum[k]) return g; return null; },
    _grpHalt: function(g) { return this._GRP[g].feld.some(x => x[1] === 'h'); },
    // Letztes Duell der Gruppe? (kein anderes wartet auf den Sieger)
    _grpFinal: function(k) { const g = this._grpVon(k); return !g || !Object.values(this._GRP[g].baum).some(p => p.includes(k)); },
    // Teilnehmer nach der Tabelle: { feld: [{id, l, h?}|null], direkt: {Liga: id|null} }
    _grpFeld: function(g) {
        const G = this._GRP[g], vorher = this._zwangJetzt, direkt = {}, halt = {}, los = x => this._strafeZahl(x.id, 'grpLos');
        if (!vorher) this._zwangJetzt = new Set(Object.keys(this.leagues).flatMap(l => this.sonderMeldungen(l).map(m => m.id)));
        try {
            const zonen = this.calcZones(), ebene = this._rundeEbene(zonen);
            let feld = G.feld.map(([l, i]) => {
                if (!this.leagues[l]) return null;
                if (i === 'h') { const H = halt[l] || (halt[l] = this._haltPlaetze(l, zonen).sort((a, b) => los(a) - los(b))), t = H.shift(); return t ? { id: t.id, l, h: 1 } : null; }
                const x = this._aufstiegsKandidaten(l, this.leagues[l].level - 1, ebene);
                direkt[l] = x[0] ? x[0].id : null;
                return x[i] ? { id: x[i].id, l } : null;
            });
            if (G.los) feld = feld.filter(Boolean).sort((a, b) => los(a) - los(b)).concat(feld.filter(x => !x));
            return { feld, direkt };
        } finally { this._zwangJetzt = vorher; }
    },
    // Feld der laufenden Saison: ab dem ersten Duell gespeichert (relegation.f), vorher nach Stand der Tabelle
    _grpStand: function(g) { const R = this.relegation; return R && R.y === this.getFormattedSeason() && R.f && R.f[g] || this._grpFeld(g); },
    // Sieger eines Duells: Teilnehmer | null (Platz leer) | undefined (noch offen). Fehlt ein Gegner, ist der andere kampflos weiter
    _grpSieger: function(g, x, S) {
        if (typeof x === 'number') return S.feld[x] || null;
        const [a, b] = this._GRP[g].baum[x].map(p => this._grpSieger(g, p, S));
        if (a === undefined || b === undefined) return undefined;
        if (!a || !b) return a || b;
        const R = this.relegation, d = R && R.y === this.getFormattedSeason() && R.d[x];
        return d && d.winnerId ? S.feld.find(f => f && f.id === d.winnerId) : undefined;
    },
    _grpPaarung: function(k) {
        const g = this._grpVon(k); if (!g || !this._grpAn()) return null;
        const S = this._grpStand(g), [a, b] = this._GRP[g].baum[k].map(p => this._grpSieger(g, p, S));
        if (!a || !b) return null;
        return b.h && !a.h ? { hoch: b.id, tief: a.id } : { hoch: a.id, tief: b.id };
    },
    // Endsieger einer Gruppe [{id, l, h?}] oder null (noch nicht entschieden). Rechnet nie selbst ein Feld aus (Aufruf in calcZones)
    _grpAuf: function(g) {
        const R = this.relegation, S = R && R.y === this.getFormattedSeason() && R.f && R.f[g]; if (!S) return null;
        const x = Object.keys(this._GRP[g].baum).filter(k => this._grpFinal(k)).map(k => this._grpSieger(g, k, S));
        return x.includes(undefined) ? null : x.filter(Boolean);
    },
    // Was bringt der Sieg? (Spielfeed, Archiv)
    _releFolge: function(k, d) {
        const g = this._grpVon(k);
        if (!g) return k !== 'rl' && d.winnerId === d.hoch ? 'bleibt drin' : 'steigt auf';
        if (!this._grpFinal(k)) return g === 'bw' ? 'ist in der 2. Runde' : 'ist im Endspiel';
        const x = this._grpStand(g).feld.find(f => f && f.id === d.winnerId);
        return x && x.h ? 'bleibt drin' : this._grpHalt(g) || this._GRP[g].auf ? 'steigt auf' : 'rückt nach, wenn ein Platz frei ist';
    },
    // Die Vereine direkt über den Abstiegsplätzen, die ihren Platz verteidigen müssen (Zahl = zonen[lid].releDown)
    _haltPlaetze: function(lid, zonen) {
        const z = zonen[lid], zw = this._zwangJetzt, lvl = this.leagues[lid].level;
        if (!z || !z.releDown) return [];
        const alle = Object.values(this.teams).filter(t => t.leagueId === lid).sort((a, b) => a.rank - b.rank), da = alle.filter(t => !(zw && zw.has(t.id)));
        // eine Zweite, deren Erste in diese Liga herunterkommt, muss ohnehin weichen – sie spielt keine Relegation
        const ebene = this._rundeEbene(zonen), pool = da.filter(t => !this._hoehereMannschaften(t).some(h => ebene(h) >= lvl));
        const ab = Math.max(0, z.fixDown + z.varDown - z.releDown - (alle.length - da.length));
        return pool.slice(0, pool.length - ab).slice(-z.releDown);
    },
    // Wie viele Verteidiger stellt die Liga? odd = ungerade Zahl von Absteigern der NOFV-Oberligen
    _releDownZahl: function(lid, odd) {
        if (lid === '4-5' && this._rundenAn()) return 2;
        if (!this._grpAn()) return 0;
        for (const g in this._GRP) { const n = this._GRP[g].feld.filter(x => x[0] === lid && x[1] === 'h').length; if (n) return g === 'no' && !odd ? 0 : n; }
        return 0;
    },
    // Termine: Mi/So nach dem Ende der beteiligten Ligen und nach den Runden, von denen die Zahl der Absteiger abhängt. fertig = bisherige Termine
    _grpTermine: function(plaene, fertig) {
        if (!this._grpAn()) return [];
        const out = [];
        for (const g in this._GRP) {
            const G = this._GRP[g], l = [...new Set([G.ziel].concat(G.feld.map(x => x[0])))].filter(x => x && this.leagues[x]);
            const basis = l.concat(G.auch || []).map(x => (plaene[x] || []).slice(-1)[0]).filter(Boolean).sort().pop(); if (!basis || l.length < 2) continue;
            const vor = fertig.filter(x => (G.nach || []).includes(x.k)).map(x => x.d[x.d.length - 1]).sort().pop() || '';
            const tage = []; let d = this._kPlus(new Date(basis + 'T12:00:00'), 3);
            while (tage.length < 4) { if ((d.getDay() === 0 || d.getDay() === 3) && this._kIso(d) > vor) tage.push(this._kIso(d)); d = this._kPlus(d, 1); }
            for (const k in G.baum) out.push({ k, l, d: ((G.tage || {})[k] || [0, 1]).map(i => tage[i]) });
        }
        return out;
    },
    // ── Aufstieg in die Regionalliga wie in echt (Nutzer 28.12.2026, Quellen docs/AUFSTIEGSRUNDEN.md), ab kalV 6 ──
    // Bayern: die beiden Vereine über den Abstiegsplätzen gegen die Zweiten der Bayernligen (Hin/Rück, _RELE byn/bys).
    // Nord: Niedersachsens Meister direkt; Meister Bremen, Hamburg, Schleswig-Holstein + Zweiter Niedersachsen spielen um 2 Plätze.
    // Südwest: drei Meister direkt, die drei Zweiten spielen um 1 Platz. feld = [Liga, Platz unter den Berechtigten (0 = Erster)]
    _RELE_BY: { byn: '5-13', bys: '5-14' },
    _RUNDEN: {
        nord: { name: 'Aufstiegsrunde Regionalliga Nord', ziel: '4-2', auf: 2, feld: [['5-7', 0], ['5-5', 0], ['5-4', 0], ['5-6', 1]] },
        sw: { name: 'Aufstiegsrunde Regionalliga Südwest', ziel: '4-1', auf: 1, feld: [['5-2', 1], ['5-3', 1], ['5-1', 1]] },
        rps: { ab: 7, name: 'Aufstiegsrunde Oberliga Rheinland-Pfalz/Saar', ziel: '5-1', auf: 1, feld: [['6-2', 1], ['6-1', 1], ['6-3', 1]] },
        rhl: { ab: 7, name: 'Aufstiegsrunde Rheinlandliga', ziel: '6-2', auf: 1, feld: [['7-3', 1], ['7-4', 1], ['7-5', 1]] }
    },
    _rundenK: function() { return Object.keys(this._RUNDEN).filter(k => this.kalV >= (this._RUNDEN[k].ab || 6)); },   // Runden dieser Saison
    _rundenAn: function() { return this.kalV >= 6; },
    // Wie steigt man aus der Liga lid auf? { direkt: Zahl der Direktaufsteiger, k: Runde/Duell für den Nächsten } oder null (nur direkt)
    _aufModus: function(lid) {
        if (!this._rundenAn()) return null;
        for (const k of this._rundenK()) { const f = this._RUNDEN[k].feld.find(x => x[0] === lid); if (f) return { direkt: f[1], k }; }
        for (const k in this._RELE_BY) if (this._RELE_BY[k] === lid) return { direkt: 1, k };
        if (this._grpAn()) for (const g in this._GRP) if (this._GRP[g].feld.some(x => x[0] === lid && x[1] !== 'h')) return { direkt: 1, k: g, grp: 1 };
        return null;
    },
    // Ebene der höheren Mannschaft in der nächsten Saison; 16. der 2. Bundesliga: höchstens Abstieg in die 3. Liga
    _rundeEbene: function(zonen) {
        // Verteidiger, der seine Relegation schon verloren hat, spielt eine Ebene tiefer (1860 München, dessen Zweite sonst mitspielte)
        const R = this.relegation, ab = new Set(R && R.y === this.getFormattedSeason() ? Object.values(R.d).filter(d => d.winnerId && d.winnerId !== d.hoch && (this._RELE_BY[d.k]
            || (this._grpVon(d.k) && ((R.f || {})[this._grpVon(d.k)] || { feld: [] }).feld.some(x => x && x.h && x.id === d.hoch)))).map(d => d.hoch) : []);
        return h => ab.has(h.id) ? this.leagues[h.leagueId].level + 1 : (this.leagues[h.leagueId] || {}).level === 2 && h.rank === 16 && !this._zwangBekannt().has(h.id) ? 3 : this._ebeneNaechsteSaison(h, zonen);
    },
    // Feld einer Runde nach der Tabelle: { feld: [{id, l}], direkt: {Liga: id|null} }. Ohne sonst: alle Zwangsabsteiger außen vor (_relePaarung)
    _rundeFeld: function(k) {
        const vorher = this._zwangJetzt, R = this._RUNDEN[k], feld = [], direkt = {};
        if (!vorher) this._zwangJetzt = new Set(Object.keys(this.leagues).flatMap(l => this.sonderMeldungen(l).map(m => m.id)));
        try {
            const ebene = this._rundeEbene(this.calcZones());
            R.feld.forEach(([l, i]) => { if (!this.leagues[l]) return;
                const x = this._aufstiegsKandidaten(l, this.leagues[l].level - 1, ebene);
                if (i) direkt[l] = x[0] ? x[0].id : null;
                if (x[i]) feld.push({ id: x[i].id, l }); });
        } finally { this._zwangJetzt = vorher; }
        feld.sort((a, b) => this._strafeZahl(a.id, 'rundeLos') - this._strafeZahl(b.id, 'rundeLos'));   // Reihenfolge gelost
        return { feld, direkt };
    },
    // Paarungen des Spieltags r (0–2) als [Heim, Gast, neutral]. Vier: jeder ein Heim-, ein Auswärts- und ein Spiel auf neutralem Platz.
    // Drei: der Verlierer des ersten Spiels muss gleich wieder ran (bei Remis der Gastgeber), jeder einmal zu Hause. Zwei: Hin und Rück
    _rundePaare: function(d, r) {
        const F = d.feld.map(x => x.id), R = this._RUNDEN[d.k];
        let P;
        if (F.length <= R.auf || F.length < 2) P = [];
        else if (F.length === 4) P = [[[0, 1], [2, 3]], [[1, 2], [3, 0]], [[0, 2, 1], [1, 3, 1]]][r];
        else if (F.length === 3) {
            if (r === 0) P = [[0, 1]];
            else { const e = (d.sp || []).find(x => x.r === 0); if (!e) return [];
                const gast = [[1, 2]], heim = [[2, 0]]; P = (e.s1 > e.s2) === (r === 1) ? gast : heim; }
        } else P = [[[0, 1]], [[1, 0]], []][r];
        return (P || []).map(([h, a, n]) => ({ h: F[h], a: F[a], n: n || 0 }));
    },
    _rundeSpiel: function(p) {
        const H = this.teams[p.h], A = this.teams[p.a]; if (!H || !A) return null;
        const heim = this.GOAL_HOME;
        if (p.n) this.GOAL_HOME = 0;
        try { const x = this.simulateMatch(H, A); return { s1: x.score1, s2: x.score2 }; } finally { this.GOAL_HOME = heim; }
    },
    _rundeBuchen: function(d, r, p, e) {
        if (!e || d.sp.some(x => x.r === r && x.h === p.h)) return;
        d.sp.push(Object.assign({ r, h: p.h, a: p.a }, p.n ? { n: 1 } : {}, { s1: e.s1, s2: e.s2 }));
        this._rundeFertig(d);
    },
    _rundeFertig: function(d) {
        if ([0, 1, 2].every(r => (r === 0 || d.sp.length || d.feld.length <= this._RUNDEN[d.k].auf) && this._rundePaare(d, r).every(p => d.sp.some(x => x.r === r && x.h === p.h))))
            d.auf = this._rundeTab(d).slice(0, this._RUNDEN[d.k].auf).map(x => x.id);
        return !!d.auf;
    },
    // Tabelle der Runde: Punkte, Tordifferenz, Tore, direkter Vergleich, Los. Zählt in keiner Ewigen Tabelle und keinem Rekord
    _rundeTab: function(d) {
        const T = {}; d.feld.forEach(x => { T[x.id] = { id: x.id, l: x.l, p: 0, s: 0, u: 0, n: 0, gf: 0, ga: 0, pts: 0 }; });
        (d.sp || []).forEach(m => [[m.h, m.s1, m.s2], [m.a, m.s2, m.s1]].forEach(([id, f, g]) => { const t = T[id]; if (!t) return;
            t.p++; t.gf += f; t.ga += g; if (f > g) { t.s++; t.pts += 3; } else if (f === g) { t.u++; t.pts++; } else t.n++; }));
        const direkt = (a, b) => (d.sp || []).reduce((x, m) => x + (m.h === a.id && m.a === b.id ? m.s1 - m.s2 : m.h === b.id && m.a === a.id ? m.s2 - m.s1 : 0), 0);
        return Object.values(T).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || direkt(b, a) || this._strafeZahl(a.id, 'rundeTab') - this._strafeZahl(b.id, 'rundeTab'));
    },
    // Runde der laufenden Saison; anlegen = Feld jetzt nach der Tabelle bestimmen (am ersten Spieltag sind alle beteiligten Ligen fertig)
    _rundeHolen: function(k, anlegen) {
        const y = this.getFormattedSeason();
        if (!this.relegation || this.relegation.y !== y) { if (!anlegen) return null; this.relegation = { y, d: {} }; }
        let d = this.relegation.d[k];
        if (!d && anlegen) { if (this.fastMode) this.sortTables(); d = this.relegation.d[k] = Object.assign({ k, sp: [] }, this._rundeFeld(k)); this.sortTables(); this._rundeFertig(d); }
        return d || null;
    },
    _rundeTag: function(d, r) { this._rundePaare(d, r).forEach(p => { if (!d.sp.some(x => x.r === r && x.h === p.h)) this._rundeBuchen(d, r, p, this._rundeSpiel(p)); }); },
    // Ergebnis für den Saisonwechsel: in der Saison gespielt oder jetzt nachgespielt → { d, rec } (rec.runde = Tabelle und Spiele fürs Archiv)
    _rundeErgebnis: function(k) {
        const d = this._rundeHolen(k, true), R = this._RUNDEN[k];
        for (let r = 0; r < 3 && !d.auf; r++) this._rundeTag(d, r);
        const auf = d.auf || [], nm = id => (this.teams[id] || {}).name || id;
        return { d, rec: { match: R.name, result: '', winner: auf.map(nm).join(', '), color: 'var(--c-var-up)',
            runde: { k, ziel: R.ziel, auf, tab: this._rundeTab(d), sp: d.sp, direkt: Object.entries(d.direkt).filter(x => x[1]).map(([l, id]) => ({ id, l })) } } };
    },
    // Bayern: welche zwei Regionalligisten müssen in die Relegation (die beiden über den Abstiegsplätzen), wer trifft auf welche Bayernliga?
    _releBayern: function() {
        const zonen = this.calcZones(), out = {}, paar = this._haltPlaetze('4-5', zonen);
        if (paar.length < 2) return out;
        // nach Heimat, wie in echt; kommen beide aus derselben Hälfte, entscheidet das Los
        const ks = Object.keys(this._RELE_BY), ziel = paar.map(t => (this.findTarget(t, 5, '4-5') || {}).id), wert = (a, b) => (ziel[0] === this._RELE_BY[a]) + (ziel[1] === this._RELE_BY[b]);
        const g = wert(ks[0], ks[1]) - wert(ks[1], ks[0]), dreh = g ? g < 0 : this._strafeZahl(paar[0].id + '|' + paar[1].id, 'releBayern') < 0.5;
        ks.forEach((k, i) => { const x = this._aufstiegsKandidaten(this._RELE_BY[k], 4, this._rundeEbene(zonen));
            if (x[1]) out[k] = { hoch: paar[dreh ? 1 - i : i].id, tief: x[1].id, direkt: x[0].id }; else out[k] = null; });
        return out;
    },
    // Termine nach dem letzten Spieltag der beteiligten Ligen (ISO), wie in echt: bl Do/Mo, zl Fr/Di, rl Mi/So – jeweils nach dem
    // späteren Ende der beiden beteiligten Ligen
    _releTermine: function(plaene) {
        const D = a => new Date(a + 'T12:00:00'), ende = ids => ids.map(l => (plaene[l] || []).slice(-1)[0]).filter(Boolean).sort().slice(-1)[0];
        const lv = n => Object.values(this.leagues).filter(l => l.level === n).map(l => l.id);
        // Hinspiel am ersten Wochentag wt (0 = So) frühestens min Tage nach dem Ende, Rückspiel 4 Tage später (Do→Mo, Fr→Di, Mi→So)
        const out = [], add = (k, l, basis, wt, min) => { if (!basis || l.length < 2) return;
            let h = this._kPlus(D(basis), min); while (h.getDay() !== wt) h = this._kPlus(h, 1);
            out.push({ k, l, d: [this._kIso(h), this._kIso(this._kPlus(h, 4))] }); };
        const l1 = lv(1)[0], l2 = lv(2)[0], l3 = lv(3)[0];
        add('bl', [l1, l2].filter(Boolean), ende([l1, l2]), 4, 3);
        add('zl', [l2, l3].filter(Boolean), ende([l2, l3]), 5, 3);
        const po = this.getPromotionInfo().playoff || [];
        const rl = Object.values(this.leagues).filter(l => po.includes(l.name)).map(l => l.id);
        if (rl.length === 2) add('rl', rl, ende(rl), 3, 3);
        // Relegation Bayern: spielt der Meister um den Aufstieg in die 3. Liga, steht erst danach fest, wie viele direkt absteigen
        if (this._rundenAn() && this.leagues['4-5']) { const auf = rl.includes('4-5') && out.find(x => x.k === 'rl');
            for (const k in this._RELE_BY) { const l = ['4-5', this._RELE_BY[k]].filter(x => this.leagues[x]);
                add(k, l, [ende(l.concat(l3)), auf && auf.d[1]].filter(Boolean).sort().pop(), auf ? 3 : 5, 3); } }
        return out.concat(this._grpTermine(plaene, out.concat(this._rundenTermine(plaene))));
    },
    // Aufstiegsrunden: drei Spieltage Mi/So/Mi nach dem Ende der beteiligten Oberligen (2025 und 2026 ebenso oder einen Tag daneben)
    _rundenTermine: function(plaene) {
        if (!this._rundenAn()) return [];
        const oben = Object.values(this.leagues).filter(l => l.level === 2 || l.level === 3).map(l => l.id);
        return this._rundenK().map(k => [k, this._RUNDEN[k]]).filter(([, R]) => this.leagues[R.ziel]).map(([k, R]) => {
            const l = [R.ziel].concat(R.feld.map(x => x[0])).filter(x => this.leagues[x]);
            const basis = (R.ab ? l : l.concat(oben)).map(x => (plaene[x] || []).slice(-1)[0]).filter(Boolean).sort().pop();
            let h = this._kPlus(new Date(basis + 'T12:00:00'), 3); while (h.getDay() !== 3) h = this._kPlus(h, 1);
            return { k, l, d: [0, 4, 7].map(n => this._kIso(this._kPlus(h, n))) };
        });
    },
    // Paarung (hoch = höhere Liga bzw. erster Regionalliga-Meister, tief = Gegner) – dieselbe Auswahl wie früher im Saisonwechsel
    // Zwangsabsteiger und Rückzieher (stehen am Termin des Hinspiels alle fest, sonderMeldungen) dürfen nicht aufsteigen – genau wie im
    // Saisonwechsel (_zwangJetzt in _darfAufsteigen). Ohne das spielte die Saison ein anderes Duell als der Saisonwechsel (Prüfung 2034/35).
    _relePaarung: function(k) {
        const vorher = this._zwangJetzt;
        if (!vorher) this._zwangJetzt = new Set(Object.keys(this.leagues).flatMap(l => this.sonderMeldungen(l).map(m => m.id)));
        try { return this._relePaarungRoh(k); } finally { this._zwangJetzt = vorher; }
    },
    _relePaarungRoh: function(k) {
        const lv = n => Object.values(this.leagues).find(l => l.level === n);
        if (k === 'bl') { const a = lv(1), b = lv(2); const h = a && this.getTeamByRank(a.id, 16), t = b && this._aufstiegsKandidaten(b.id, 1)[2]; return h && t ? { hoch: h.id, tief: t.id } : null; }
        if (k === 'zl') { const a = lv(2), b = lv(3); const h = a && this.getTeamByRank(a.id, 16), t = b && this._aufstiegsKandidaten(b.id, 2)[2]; return h && t ? { hoch: h.id, tief: t.id } : null; }
        if (this._RELE_BY[k]) return this._rundenAn() ? this._releBayern()[k] || null : null;
        if (this._grpVon(k)) return this._grpPaarung(k);
        // Reserven nach der Ebene ihrer Ersten in der NÄCHSTEN Saison, wie im Saisonwechsel – sonst spielt eine Zweite mit, die nicht
        // aufsteigen darf, oder eine berechtigte fehlt (Befund 26.12.2026). Offene Relegation der Ersten (16. der 2. BL) und Zwangsabstieg: nicht dabei.
        const po = this.getPromotionInfo().playoff || [], ts = [], zonen = this.calcZones(), zw = this._zwangJetzt;
        const ebeneVon = h => { const l = (this.leagues[h.leagueId] || {}).level;
            return zw && zw.has(h.id) || (l === 2 && h.rank === 16) ? 3 : this._ebeneNaechsteSaison(h, zonen); };
        Object.values(this.leagues).forEach(l => { if (po.includes(l.name)) { const x = this._aufstiegsKandidaten(l.id, 3, ebeneVon)[0]; if (x) ts.push({ x, l: l.id }); } });
        return ts.length === 2 ? { hoch: ts[0].x.id, tief: ts[1].x.id, lH: ts[0].l, lT: ts[1].l } : null;
    },
    // Wer hat im Hinspiel Heimrecht? (true = hoch)
    _releHinHoch: function(k, d) { return k === 'bl' || d.e ? true : k === 'zl' || this._RELE_BY[k] || /^b[ns]\d/.test(k) ? false : this._strafeZahl(d.hoch + '|' + d.tief, 'releHeim') < 0.5; },
    // Verlängerung + Elfmeterschießen (Gesamtstand gleich nach dem Rückspiel), Heim = Gastgeber des Rückspiels
    _releVerlaengerung: function(h, a) {
        const eff1 = (h.strength || 50) + this.GOAL_HOME + this._tagesform(h.id, 8), eff2 = (a.strength || 50) + this._tagesform(a.id, 8);
        const rate = this._goalRates(eff1, eff2, h.strength || 50, a.strength || 50);
        const g1 = this._torZiehung(rate.h * 0.33, rate.fade), g2 = this._torZiehung(rate.a * 0.33, rate.fade);
        if (g1 !== g2) return { g1, g2, pen: null };
        const so = this._penaltyShootout(h, a);
        return { g1, g2, pen: so.winner === 'h' ? [so.h, so.a] : [so.h, so.a], sieger: so.winner };
    },
    // Klassenfaktor nur in Relegationsspielen (Nutzer 15.11.2026: „Mischung aus Statistik und Plausibilität“): Zuschlag auf die
    // Spielstärke einer Seite, geeicht per Simulation auf Zielquoten = echte Quote, zur Teamstärke hin gezogen mit Gewicht n/(n+10):
    // bl Erstligist bleibt echt 21/27 = 78 % (RELEGATION_SEED), nach Teamstärke 55 % → Ziel 72 % – Kader/Erfahrung einer BL-Saison;
    // zl Zweitligist bleibt echt 6/18 = 33 % (de.wikipedia „Aufstieg zur 2. Fußball-Bundesliga“ 2009–2026), nach Stärke 45 % → Ziel 37 %
    // – Schwung des Drittligisten aus dem Aufstiegsrennen; rl gleichklassig, keine Daten → reine Teamstärke. Eichung tools/relegation_eichung.cjs
    // Geeicht 15.11.2026 IN der Saison (tools/relegation_quote_check.cjs, je 150 Saisons): ohne Zuschlag bl 55 % / zl 45 %; bl +10 → 64 %,
    // +16 → 83 % → +12; zl +5 → 43 %, +6 → 34 % → +6. Die Wiederholung am Saisonende (tools/relegation_eichung.cjs) unterschätzt die Wirkung (+16 nötig).
    // Dass bl einen Zuschlag braucht, zeigt: der BL-16. ist im Spiel schwächer als der 2.-Liga-Dritte (Ø −2,2) – eine Frage der
    // Stärke-Abstände zwischen den Ligen, hier bewusst nur in der Relegation ausgeglichen.
    // zl nachgeeicht 31.12.2026 (tools/krise_eichung.cjs, jedes Duell am Spieltag 20-mal, 6240 je Wert): +6 → 43 %, +8 → 40, +9 → 38, +10 → 35 → +9
    // byn/bys: Regionalligist bleibt echt 17/22 = 77 % (2012/13–2025/26, de.wikipedia „Fußball-Oberliga“ je Saison), ohne Zuschlag 56 % → Ziel
    // 70 %: +7 → 77 %, +5 gewählt (tools/regionalliga_runden_check.cjs 50 --quote --plus=…, 28.12.2026)
    RELE_KLASSE: { bl: { seite: 'hoch', plus: 12 }, zl: { seite: 'tief', plus: 9 }, byn: { seite: 'hoch', plus: 5 }, bys: { seite: 'hoch', plus: 5 } },
    // Ein Spiel des Duells d (leg 'hin' | 'rueck'). Ergebnisse in hoch:tief-Orientierung.
    _releSpiel: function(d, leg) {
        const x = this._releRechnen(d, leg);
        if (x) this._releBuchen(d, leg, x);
    },
    _releBuchen: function(d, leg, x) { d[leg] = x.s; if (x.winnerId) d.winnerId = x.winnerId; },
    // Spiel ausrechnen, ohne es einzutragen (Action-Modus: Halbzeit/Konferenz zeigen erst, _releBuchen am Ende).
    // stufen: Zwischenstände mitliefern wie _simulateKnockoutStaged. → { s, winnerId?, live: {hId, aId, s1, s2, parts, winner, decided, pso} }
    _releRechnen: function(d, leg, stufen) {
        if (d.e && this.GOAL_HOME) {   // ein Spiel auf neutralem Platz: kein Heimvorteil
            const heim = this.GOAL_HOME; this.GOAL_HOME = 0;
            try { return this._releRechnen(d, leg, stufen); } finally { this.GOAL_HOME = heim; }
        }
        let H = this.teams[d.hoch], T = this.teams[d.tief];
        if (!H || !T) return null;
        const kl = this.RELE_KLASSE[d.k];
        if (kl && kl.plus) {   // Kopie mit Zuschlag – die Stärke des Vereins selbst bleibt unverändert
            if (kl.seite === 'hoch') H = Object.assign({}, H, { strength: (H.strength || 50) + kl.plus });
            else T = Object.assign({}, T, { strength: (T.strength || 50) + kl.plus });
        }
        const hochHeim = d.e ? true : leg === 'hin' ? this._releHinHoch(d.k, d) : !this._releHinHoch(d.k, d);
        const [heim, gast] = hochHeim ? [H, T] : [T, H];
        const r = this.simulateMatch(heim, gast);
        const s = hochHeim ? { s1: r.score1, s2: r.score2 } : { s1: r.score2, s2: r.score1 };
        const L = { hId: heim.id, aId: gast.id, s1: r.score1, s2: r.score2, decided: 'reg', winner: null, pso: null, parts: [] };
        if (stufen) { const hz = this._splitHalves(r.score1, r.score2);
            L.parts.push({ label: '1. Halbzeit', h: hz.h1, a: hz.h2 }, { label: 'Endstand', h: r.score1, a: r.score2 }); }
        const aus = id => { if (id) L.winner = id === heim.id ? 'h' : 'a'; return { s, winnerId: id, live: L }; };
        if (leg === 'hin') return aus(null);
        const vorH = d.hin || { s1: 0, s2: 0 }, aH = vorH.s1 + s.s1, aT = vorH.s2 + s.s2;
        if (aH !== aT) return aus(aH > aT ? d.hoch : d.tief);
        const v = this._releVerlaengerung(heim, gast);
        const vH = hochHeim ? v.g1 : v.g2, vT = hochHeim ? v.g2 : v.g1;
        if (stufen) { const e = this._splitHalves(v.g1, v.g2); L.parts[1].label = '90′';
            L.parts.push({ label: 'Verläng. 1. HZ', h: L.s1 + e.h1, a: L.s2 + e.h2 }, { label: 'n.V. (120′)', h: L.s1 + v.g1, a: L.s2 + v.g2 }); }
        L.s1 += v.g1; L.s2 += v.g2; L.decided = 'aet';
        s.s1 += vH; s.s2 += vT; s.nv = 1;
        if (vH !== vT) return aus(vH > vT ? d.hoch : d.tief);
        const hochSiegt = (v.sieger === 'h') === hochHeim;
        s.pen = hochHeim ? v.pen : [v.pen[1], v.pen[0]];   // hoch:tief
        L.decided = 'pen'; L.pso = v.pen.join(':');
        if (stufen) L.parts.push({ label: `Elfmeterschießen ${L.pso}`, h: L.s1, a: L.s2, pso: L.pso });
        return aus(hochSiegt ? d.hoch : d.tief);
    },
    // Duell der laufenden Saison holen; beim Hinspiel entsteht die Paarung (alle beteiligten Ligen sind dann fertig)
    _releDuellAnlegen: function(k) {
        const y = this.getFormattedSeason();
        if (!this.relegation || this.relegation.y !== y) this.relegation = { y, d: {} };
        let d = this.relegation.d[k];
        if (!d) { if (this.fastMode) this.sortTables(); const g = this._grpAn() && this._grpVon(k);
            if (g) { const F = this.relegation.f = this.relegation.f || {}; if (!F[g]) F[g] = this._grpFeld(g); }
            const p = this._relePaarung(k); if (p) d = this.relegation.d[k] = Object.assign({ k }, p, this._RELE[k].e ? { e: 1 } : {}); this.sortTables(); }
        return d || null;
    },
    // Termin t: fällige Relegationsspiele (Kalender v2). Die Paarung entsteht beim Hinspiel – dann sind alle beteiligten Ligen fertig.
    _releTag: function(t) {
        const K = this.kalender;
        if (!K || !this._kalAktiv()) return;
        (K.runden || []).forEach(r => { const i = r.t.indexOf(t), d = i < 0 ? null : this._rundeHolen(r.k, i === 0); if (d) this._rundeTag(d, i); });
        (K.rele || []).forEach(r => {
            const i = r.t.indexOf(t);
            if (i < 0) return;
            const y = this.getFormattedSeason();
            const d = i === 0 ? this._releDuellAnlegen(r.k) : this.relegation && this.relegation.y === y ? this.relegation.d[r.k] : null;
            if (!d) return;
            if (d.e) { if (!d.rueck) this._releSpiel(d, 'rueck'); return; }
            if (i === 0 && !d.hin) this._releSpiel(d, 'hin');
            if (i === 1 && d.hin && !d.rueck) this._releSpiel(d, 'rueck');
        });
    },
    // „Spieltag rückgängig“: Relegationsspiele nach Termin md zurücknehmen (Paarung fällt mit dem Hinspiel)
    rollbackReleToMatchday: function(md) {
        const K = this.kalender, R = this.relegation;
        if (!K || !R || !R.d) return;
        (K.runden || []).forEach(r => { const d = R.d[r.k]; if (!d) return;
            if (r.t[0] > md) delete R.d[r.k]; else if (r.t[r.t.length - 1] > md && d.sp.length) { d.sp = d.sp.filter(x => r.t[x.r] <= md); delete d.auf; } });
        (K.rele || []).forEach(r => {
            const d = R.d[r.k]; if (!d) return;
            if (r.t[r.t.length - 1] > md) { delete d.rueck; delete d.winnerId; }
            if (r.t[0] > md) delete R.d[r.k];
        });
        for (const g in R.f || {}) if ((K.rele || []).every(r => !this._GRP[g].baum[r.k] || r.t[0] > md)) delete R.f[g];   // Feld fällt mit dem ersten Duell
    },
    // Ergebnis eines Duells für den Saisonwechsel: in der Saison gespielt (gleiche Paarung) oder jetzt nachgespielt (Altstand,
    // Kalender v1, Gleichschritt) – immer mit Hin- und Rückspiel. → { winner, rec } (rec = Eintrag für relegationResults/Archiv)
    _releErgebnis: function(k, hoch, tief) {
        let d = this.relegation && this.relegation.y === this.getFormattedSeason() && this.relegation.d[k];
        if (!d || d.hoch !== hoch.id || d.tief !== tief.id || !d.winnerId) {
            d = Object.assign({ k, hoch: hoch.id, tief: tief.id }, this._RELE[k].e ? { e: 1 } : {});
            if (!d.e) this._releSpiel(d, 'hin'); this._releSpiel(d, 'rueck');
            if (!this.relegation || this.relegation.y !== this.getFormattedSeason()) this.relegation = { y: this.getFormattedSeason(), d: {} };
            this.relegation.d[k] = d;
        }
        const vorH = d.hin || { s1: 0, s2: 0 }, aH = vorH.s1 + d.rueck.s1, aT = vorH.s2 + d.rueck.s2;
        const zus = d.rueck.pen ? ` i.E. ${d.rueck.pen[0]}:${d.rueck.pen[1]}` : d.rueck.nv ? ' n.V.' : '';
        const W = this.teams[d.winnerId], R = this._RELE[k];
        return { winner: W, rec: { match: `${R.match}: ${hoch.name} vs ${tief.name}`, result: d.e ? `${aH}:${aT}${zus}` : `${aH}:${aT} (${d.hin.s1}:${d.hin.s2}, ${d.rueck.s1}:${d.rueck.s2})${zus}`,
            winner: W.name, winnerId: W.id, hId: hoch.id, aId: tief.id, color: R.farbe, ...(d.hin ? { hin: d.hin } : {}), rueck: d.rueck, heimHin: this._releHinHoch(k, d) ? hoch.id : tief.id } };
    },

    rollbackPokalToMatchday: function(md) {
        if (!this.pokal) return;
        const rounds = this.pokal.rounds;
        this._cupZurueck(rounds, md);
        // Paarungen einer Runde existieren nur, wenn die Feeder-Runde gespielt ist
        for (let i = 1; i < rounds.length; i++) if (!rounds[i - 1].played) rounds[i].matches = [];
        const fin = rounds[rounds.length - 1];
        this.pokal.winner = fin.played ? (fin.matches[0]?.winnerId || null) : null;
        this.pokal.hasNewResults = false;
    },

    // Erwartete Tore beider Seiten - EIN Modell fuer Liga, DFB-Pokal, Verbandspokal,
    // Amateurpokal und Testspiele. Die vier Wettbewerbe bekommen bewusst KEINE eigenen
    // Wahrscheinlichkeiten: was dort passiert, faellt aus denselben Staerkewerten heraus.
    // Gerade deshalb muss man sie nachmessen - im Ligabetrieb treffen fast nur Gleichstarke
    // aufeinander, erst im Pokal prallen Ebene 1 und Ebene 8 zusammen (tools/pokal_effekt.cjs).
    //
    // Vier Wuerfel greifen ineinander, und alle haengen an derselben Grenze GOAL_KNEE
    // (Staerke 69 = Regionalliga/Oberliga, bezahlt gegen Amateur):
    //
    // WELCHE STAERKE ZAEHLT WO - das ist der haeufigste Denkfehler an dieser Stelle:
    //   * NIVEAU + ABSTAND: der Schnitt beider Staerken (avg). Ein Spiel zweier Landesligisten
    //     ist ein Landesliga-Spiel.
    //   * BREMSE + EINBRUCH: die SCHWAECHERE Seite (untenS). Tore fallen gegen eine Abwehr, nicht
    //     gegen einen Mittelwert. Am Schnitt gemessen bekam ausgerechnet die Pokalpaarung
    //     Bundesligist gegen Sechstligisten (Schnitt 74, also "bezahlter Fussball") die volle
    //     Profi-Bremse und gar keinen Einbruch - der DFB-Pokal kam ueber 12 Saisons nie ueber
    //     7 Tore hinaus. Jetzt erreicht er bei grossem Abstand 8-9, wie in Wirklichkeit.
    //
    // (1) NIVEAU: je tiefer die Spielklasse, desto mehr Tore. Das ist keine bessere Offensive,
    //     sondern eine schlechtere Defensive - unten wird gepatzt, nicht besser gestuermt.
    //     Traeger ist die ECHTE Staerke (ohne Tagesform), sonst schwankte das Niveau von Spiel
    //     zu Spiel. Staerke kommt aus der Ligaebene (calculateStrengths: 109 - 10*level).
    //
    //     KALIBRIERT AUF GEMESSENE WIRKLICHKEIT (nicht geschaetzt), Ebene 1-4 aus 15.024
    //     Einzelergebnissen (openfootball, bis 16 Saisons), Ebene 5-8 aus 195 Abschlusstabellen
    //     der Saison 2025/26 (FuPa). Werkzeuge: tools/torverteilung_real.mjs, tools/torschnitt_fupa.mjs.
    //
    //         Ebene   1     2     3     4     5     6     7     8      (9)   (10)  (11)
    //         real  3,04  2,79  2,73  3,04  3,66  3,87  4,04  4,34    4,60  4,72  4,96
    //
    //     Diese Kurve ist U-FOERMIG, keine Gerade und auch keine flache Stufe. Sie hat DREI
    //     Abschnitte, und jeder hat einen eigenen Grund:
    //
    //       Spitze (Staerke > GOAL_TOP)   Bundesliga 3,04 - Einzelqualitaet und offene Spiele,
    //                                     Zuschlag GOAL_TOP_LVL je Staerkepunkt darueber
    //       Mitte  (GOAL_KNEE .. TOP)     2. Liga 2,79 / 3. Liga 2,73 - organisiert und defensiv,
    //                                     der TIEFSTE Punkt der ganzen Kurve (GOAL_BASE)
    //       Amateur (< GOAL_KNEE)         ab Oberliga 3,66 aufwaerts - Sprung GOAL_STEP an der
    //                                     Grenze, dann GOAL_LEVEL je Staerkepunkt
    //
    //     Der Sprung an der Amateurgrenze ist im selben Datensatz derselben Saison sichtbar
    //     (FuPa 2025/26: Ebene 4 = 3,21, Ebene 5 = 3,66) - kein Quellen- oder Epochenartefakt.
    //
    //     Zwei verworfene Zwischenstaende, damit sie niemand erneut probiert:
    //       * Gerade ueber alle acht Ebenen (2,74 + 0,0193/Punkt): traf Ebene 1 und 5-8 auf +-0,1,
    //         lag in der Halbprofi-Delle aber bis zu 0,67 daneben (3. Liga 3,40 statt 2,73).
    //       * Nur Knick ohne oberen Ast: 3. Liga passte, dafuer lag die Bundesliga 0,2 zu tief
    //         und bekam ueber 25 Saisons kein einziges 8:0 mehr.
    //
    //     Die frueheren 2,8/0,028 liefen von Ebene 1 an linear hoch und lagen ab der 3. Liga
    //     0,6-1,0 Tore zu hoch (Ebene 8: 5,07 statt 4,34).
    //
    // (2) ABSTAND: je groesser der Klassenunterschied, desto mehr Tore INSGESAMT. Ein Favorit
    //     hoert nicht auf, wenn die Abwehr nicht mehr mitkommt.
    //
    // (3) VERTEILUNG: derselbe Abstand entscheidet ueber die AUFTEILUNG (Logistik). Bei Augenhoehe
    //     ~50:50, bei zwei Klassen Unterschied faellt fast alles auf eine Seite. Die Breite
    //     GOAL_SPLIT ist NICHT konstant: oben eng (der Bessere dominiert proportional), unten
    //     breiter. Grund ist gemessen - mit einer festen engen Breite hatte die Engine ab der
    //     Oberliga rund ein Drittel zu viele Spiele, in denen eine Mannschaft 6+ Tore schoss
    //     (ein reales 4:3 wurde zum 6:1), mit einer festen breiten Breite brachte die
    //     Bundesliga in 25 Saisons kein einziges 8:0 mehr zustande.
    //
    // (4) EINBRUCH: unterhalb der Grenze bricht mit GOAL_CRASH_P eine Mannschaft ganz weg, die
    //     Erwartung des Favoriten steigt dann aufs 1- bis (1+GOAL_CRASH)-fache. Ohne diesen
    //     Wuerfel fehlten die echten Ausreisser: real gab es 2025/26 ein 16:0 in der
    //     Verbandsliga, ein 17:0 in der Kreisliga A und ein 21:0 in der Kreisliga B. Die
    //     Wirklichkeit ist unten ZWEIGIPFLIG - normale Spiele sind eng (die 0:0-Quote stimmt
    //     auf allen Ebenen), einzelne brechen voellig weg. Ein breiterer Streufaktor haette
    //     stattdessen alle Spiele wilder gemacht und die 0:0 kaputt.
    //     Die Wahrscheinlichkeit steigt NICHT weiter mit der Tiefe (GOAL_CRASH_RAMP deckelt
    //     sie ab Ebene 6): real ist die Quote der Spiele mit 10+ Toren ab Ebene 6 flach bei
    //     0,4-0,6 %, nicht steigend.
    //
    // GEGENPROBE VOR JEDER AENDERUNG: tools/tor_kalib.cjs stellt Torschnitt, 0:0-Quote,
    // >=6/8/10/12-Quoten, Hoechstwert UND Remis-/Heimsiegquote je Ebene neben die echten
    // Werte. Ein stimmender Torschnitt sagt nichts ueber die Verteilung, und GOAL_SPLIT
    // verschiebt still den Heimvorteil (s. GOAL_HOME).
    //
    // eH/eA = Tagesform-Werte (inkl. Heimvorteil), sH/sA = echte Staerken.
    // Vereinsgroesse (s. _vereinsGroesse). STR_CAP liegt ueber 99, weil die Groesse die Spitze
    // sonst gegen eine Wand druecken wuerde - alle grossen Vereine landeten auf exakt 99.
    STR_IDENT: 13,          // Staerkepunkte je Verdopplung der Stadionkapazitaet
    STR_IDENT_MAX: 6,      // Bonus nach oben, gekappt. War 20: dann zaehlte das Olympiastadion (74.064) wie die Allianz
                           // Arena, und sobald das Gedaechtnis die echte Historie vergessen hat, war Hertha Bayern-Klasse -
                           // 32-35 Titel in 214 Saisons, Rekordmeister in 3 von 3 Laeufen. Mit 6 zaehlen alle grossen Stadien
                           // (ab ~1,4x Median) gleich, Hertha 10-16 Titel. Siegserien ab 7 Spielen: 20/10/6 nicht
                           // unterscheidbar (4,0-4,8 % in 2x150 Saisons, tools/serien_check.mjs) - der Deckel kostet nichts.
    STR_IDENT_NEG: 7,      // Bremse nach unten, deutlich kleiner (s. _vereinsGroesse)
    STR_IDENT_LVL: 1,      // Wirkung faellt je Ebene unter der 2. Liga um diesen Anteil
    STR_IDENT_MIN: 0,      // ... bleibt aber nie ganz aus
    STR_BL_PLUS: 5,        // zusätzliche Grundstärke der Bundesliga gegenüber 109 − 10 × Ebene
    // Stärke beim Ligawechsel: STR_AUF_L = Abschlag beim Aufstieg IN Ebene L, STR_AB_L = Zuschlag beim Abstieg AUS Ebene L.
    // Fehlt eine Ebene, gilt −8/+6 (Altbestand). Ebene 2–7: tools/aufsteiger_verweildauer.cjs (Verweildauer gegen echt).
    STR_AUF_1: 2,          // Bundesliga (tools/ligaabstand_messung.cjs)
    STR_AB_1: 0,
    STR_AUF_2: 0, STR_AB_2: 0,
    STR_AUF_3: -8, STR_AB_3: 0,  // negativ = Bonus: Regionalliga-Meister kommen in der 3. Liga sonst kaum an (echt bleiben 78 % im 1. Jahr)
    STR_AUF_4: 0, STR_AB_4: 0,
    STR_AUF_5: -3, STR_AB_5: 0,
    STR_AUF_6: -3, STR_AUF_7: -3,   // Bonus wie Ebene 5 (Nutzer 30.12.2026, docs/LIGABETRIEB.md): mit 8 stiegen dort 53 % sofort wieder ab, echt 29 / 21 %
    STR_AB_6: 0, STR_AB_7: 0,       // Absteiger kamen mit +6 als Favorit an (30.12.2026)
    STR_AUF_8: 8,                   // wirkungslos: unter Ebene 8 kommt nur der Amateurpokal
    // KRISE (Nutzer 30.12.2026, s. _krisen): Wahrscheinlichkeit je Saison, dass eine beginnt, nach der Lage am Saisonende
    KRISE_TIEFE: 10,       // Staerkepunkte, die jedes Krisenjahr kostet (0 = aus)
    KRISE_P: { ab: 0.3, unten: 0.08, mitte: 0.03, oben: 0.01 },   // gerade abgestiegen / zwei Jahre untere Haelfte / dazwischen / zwei Jahre oberes Drittel
    KRISE_EBENE: { 1: 0.3, 2: 0.03, 3: 0.05, 4: 0.08, 5: 0.13, 6: 0.45, 7: 0.9, 8: 1 },   // Faktor je Ebene, geeicht am Anteil der Absteiger, die gleich weiter fallen. 2. Liga fast null: mit 0,4 kamen 17-31 statt 0-3 Vereine von Ebene 4-6 in die Bundesliga
    KRISE_AB: { 2: [0.8, 1], 6: [0.85, 1] },   // frische Absteiger IN Ebene L: [Faktor statt KRISE_EBENE, hoechstens so viele Saisons] (31.12.2026). Nur ein Jahr: laenger wandert die Krise mit, dann gibt die 3. Liga zu viele weiter (16-22 statt 11 %) und Ebene 7 hat zu viele Kantersiege (tor_pruefung)
    KRISE_KOMET: 2,        // Faktor, wenn der Verein in den letzten fuenf Saisons mindestens zwei Ebenen geklettert ist
    KRISE_DAUER: [2, 4],   // Saisons
    KRISE_BODEN: 14,       // tiefer als so viele Punkte unter das Niveau der eigenen Ebene drueckt keine Krise (sonst zu viele Kantersiege)
    STR_CAP: 122,          // Obergrenze der Staerke (vorher 99)
    // RÜCKHALT DER RESERVEN (Nutzer 27.12.2026, s. _reserveRueckhalt): Punkte je Ebene, die eine Zweite/Dritte unter ihrer üblichen
    // Ebene spielt. Üblich = gemessen an den echten Tabellen 2012–2024, je Ebene der nächsthöheren Mannschaft des Vereins.
    STR_RES: 10, STR_RES_MAX: 20, STR_RES_NEG: 6,   // je Ebene, höchstens nach oben / als Bremse, wenn sie höher spielt als üblich
    // Kader der Zweiten in der Saison (s. _kaderHilfe): Schnitt, Wellen, Punkte je fehlendem Punkt im Punkteschnitt, Grenze
    RES_KADER: 5, RES_WELLE: 5, RES_TABELLE: 25, RES_SCHNITT: 1.35, RES_TRAEGE: 10, RES_MAX: 20,
    STR_RES_SOLL: { 1: 3.9, 2: 4.4, 3: 5.2, 4: 5.8, 5: 6.3, 6: 7, 7: 8 },
    // Standort (s. _standort): Einwohner je Verein der eigenen Gemeinde, gegen den Median der eigenen Ebene.
    STR_ORT: 0.7,          // Staerkepunkte je Zehnerpotenz Einwohner-je-Verein Vorsprung. Kalibriert mit tools/standort_sim.cjs:
                           // echt spielt ein Verein 0,70 Ebenen hoeher je Zehnerpotenz; ohne Standort zerfliesst das in
                           // 214 Saisons auf 0,48, mit 0,7 bleibt es bei 0,75-0,83 (1 -> 0,86, 4 -> 1,42: sehr empfindlich,
                           // weil unterhalb der 2. Liga sonst nichts Dauerhaftes wirkt). Drift + Durchlaessigkeit unveraendert.
    STR_ORT_MAX: 8,        // Bonus/Malus gekappt, symmetrisch
    STR_ORT_EW_MAX: 1000000, // Millionenstaedte glaetten: eine Gemeinde zaehlt hoechstens so viele Einwohner. Echt gemessen
                             // (tools/standort_analyse.py): Berlin spielte ungeglaettet 0,54 Ebenen UNTER seinem Wert, danach
                             // -0,17; Hamburg +0,10, Koeln unveraendert, Gesamterklaerung besser (R2 0,103 -> 0,110). Ungeglaettet
                             // galt ein Berliner Amateurverein (123.000 Einwohner je Verein) als gross - Berlin stieg im Spiel auf.
    // Aera (s. _aera): gute und schlechte Jahrzehnte je Verein, aus der Stadiongroesse herausgeschnitten.
    STR_AERA: 10,          // Amplitude der Aera in Staerkepunkten (+-)
    STR_AERA_LEN: 10,      // Saisons zwischen zwei Stuetzstellen - Laenge einer Aera
    STR_AERA_ANTEIL: 0.3,  // Anteil der Stadiongroesse, den die Aera ersetzt (0 = Stadion zaehlt voll)
    // Erfolgsgedaechtnis (s. _erfolgsGedaechtnis): Vereinsgroesse aus der eigenen Geschichte statt nur aus dem Stadion.
    STR_GED_ANTEIL: 0.7,   // Anteil des Gedaechtnisses an der Vereinsgroesse (Rest = Stadion)
    STR_GED: 20,           // Staerkepunkte je Pyramidenstufe Vorsprung vor dem Median der eigenen Ebene
    STR_GED_MAX: 20,       // Bonus nach oben, gekappt
    STR_GED_NEG: 2,        // Bremse nach unten, fast null: bei 7 kam kein gefallener Riese mehr aus Ebene 4-6 zurueck (2 statt 11 in 3x214 Saisons)
    STR_GED_HALB: 12,      // Halbwertszeit in Saisons
    STR_GED_FENSTER: 50,   // so weit reicht das Gedaechtnis zurueck (= Laenge von Engine.history)
    STR_GED_TITEL: 1.5,    // Zusatzhoehe fuer den Bundesliga-MEISTER in _gedHoehe (Stufen) - das Geld haengt am Titel.
                           // tools/dynastie_check.cjs, je 62 Saisons, 6 Laeufe: Top-Verein 26-41 Titel (echt Bayern 33,
                           // vorher 11-16), laengste Serie 6-13 (echt 11, vorher 3-4), Meister 71-74 Punkte (echt 72).
                           // Die Laeufe streuen: mal entsteht eine Dynastie, mal nicht - wie in echt.
    STR_GED_CL: 0,         // Zusatzhoehe fuer Bundesliga-Platz 2-4 (Champions League). 0: schon 0,25-0,5 bildete ein Kartell der Ersten vier (nur 9-10 verschiedene Meister statt 13)
    STR_GED_MAX_L1: 40,    // Gedaechtnis-Bonus in Liga 1 gekappt (sonst STR_GED_MAX). Mit 20 kam der Titelbonus nicht an; 40 auch in Liga 2 blockierte die Aufstiegsplaetze (Durchlaessigkeit)
    STR_AERA_EBENE: 1,    // nur Liga 1: in der 2. Liga zog sie Kleine von Ebene 4-6 nach oben (harte Nebenbedingung)
    STR_KADER: 0,          // Kaderstaerke Ebene 5-8 (Amplitude, s. _kader). 0 = aus (Entwurf, nicht freigegeben)
    STR_KADER_L4: 0,       // ... Regionalliga
    STR_KADER_L3: 0,       // ... 3. Liga
    STR_KADER_LEN: 5,      // Saisons zwischen zwei Stuetzstellen
    STR_FORM_SLOW: 0.25,    // Anteil der Tagesform, der BLEIBEND ist (0 = wie vor v0.8.150)
    STR_FORM_LEN: 5,       // Spieltage zwischen zwei Stuetzstellen - Laenge eines Laufs
    STR_FORM_SD: 0.496,      // gemessene Streuung von _form; haelt die Gesamtstreuung konstant
    STR_FORM: 20,          // Tagesform je Ligaspiel: +-diese Staerkepunkte. WAR HARTKODIERT.
                           // Zum Vergleich: in Liga 1 lagen zwei Vereine nur 13 Punkte
                           // auseinander - der Zufall war also lauter als die Qualitaet, und
                           // genau daher kommt die Titel-Lotterie (28 verschiedene Meister in
                           // 100 Saisons statt real 8 in 30).

    GOAL_BASE: 2.50,       // Grundniveau der Halbprofi-Mitte (Ebene 2-4), tiefster Punkt der Kurve
    GOAL_TOP: 88,          // ab dieser Staerke zieht die Spitzenqualitaet die Torzahl wieder hoch
    GOAL_TOP_LVL: 0.028,   // ... je Staerkepunkt darueber -> 1. Bundesliga (97) ~+0,26 Tore
    GOAL_KNEE: 69,         // Staerke der Grenze bezahlt/Amateur (Ebene 4 = Regionalliga)
    GOAL_STEP: 0.60,       // Sprung unterhalb dieser Grenze
    GOAL_STEP_W: 5,        // ... eingeblendet ueber so viele Staerkepunkte (Regionalliga
                           // liegt AUF der Grenze, eine harte Kante machte sie zweigipflig)
    GOAL_LEVEL: 0.0210,    // Zuschlag je Staerkepunkt UNTERHALB der Grenze -> Bezirksliga ~4,2
    GOAL_GAP: 0.02,        // Zuschlag je Punkt Klassenunterschied (gedeckelt bei 70)
    GOAL_SPLIT: 16,        // Logistik-Breite der Aufteilung OBEN: kleiner = einseitiger
    GOAL_SPLIT_LVL: 0.2,   // ... breiter je Staerkepunkt unter GOAL_KNEE, gedeckelt bei Ebene 6
    GOAL_DRAW: 0.25,       // Remis-Korrektur OBEN (s. simulateMatch)
    GOAL_DRAW_LVL: 0.045,  // ... schwaecher je Staerkepunkt unter GOAL_KNEE
    GOAL_DRAW_MIN: 0.5,    // ... aber nie unter der Haelfte
    GOAL_DRAW_UP_LVL: 0.006, // ... Richtung kippt nach unten hin (s. _goalRates)
    GOAL_DRAW_UP_MIN: 0.45,  // ... hoechstens bis hierhin
    GOAL_DRAW_UP: 0.7,     // ... und zwar zu 70 % nach OBEN (1:0 -> 1:1). Bei 50:50 endeten
                           // 31 % aller Unentschieden 0:0, real sind es 23 % - ein 1:1 ist
                           // haeufiger als ein 0:0.
    GOAL_HOME: 5,          // Heimvorteil in Staerkepunkten. Haengt an GOAL_SPLIT: dieselben Punkte
                           // wiegen in einer breiteren Aufteilung weniger. Mit SPLIT 12 und +3 lag
                           // die Heimsiegquote bei ~43 %, mit SPLIT 16 fiel sie auf 40 %. Gemessen
                           // (2025/26, dieselben Spiele): Ebene 1 43,8 % steigend bis Ebene 8
                           // 47,6 %; Remis dagegen FALLEND von 24,5 auf 16,7 %. Wer an GOAL_SPLIT
                           // dreht, zieht GOAL_HOME und GOAL_DRAW mit nach - tools/tor_kalib.cjs
                           // gibt beide Quoten je Ebene neben den echten Werten aus.
    GOAL_SAT: 5,           // ab dem wievielten Tor einer Mannschaft die Ermuedung greift
    GOAL_FADE: 0.5,        // Ueberlebenswahrscheinlichkeit jedes weiteren Tores, OBEN (s. _torZiehung)
    GOAL_FADE_LVL: 0.025,  // ... schwaecher je Staerkepunkt, den die SCHWAECHERE Seite unter
                           // GOAL_KNEE liegt; ab Ebene 6 gar keine Bremse mehr
    GOAL_CRASH_P: 0.035,   // Einbruch-Wahrscheinlichkeit unterhalb GOAL_KNEE (s. _goalRates)
    GOAL_CRASH_RAMP: 20,   // ... voll erst 20 Punkte darunter (Ebene 6), davor QUADRATISCH
                           // gedaempft - knapp unter der Grenze (Regionalliga) fast nichts
    GOAL_CRASH: 2.1,       // ... dann liegt die Torerwartung des Favoriten beim 1- bis 3,1-fachen

    // FORM: der bleibende Anteil der Tagesform. Jede Mannschaft hat IMMER einen Wert, neutral
    // (nahe 0) ist der Normalzustand - nicht die Abwesenheit von Form.
    //
    // WARUM ZUSTANDSLOS: kein gespeicherter Wert je Verein, sondern eine Funktion aus
    // (Verein, seasonSeed, Spieltag). Damit
    //   * bleibt das Save-Format unveraendert, alte Spielstaende laufen weiter,
    //   * kann undoLastMatchday keine Form "vergessen" - sie ist reproduzierbar,
    //   * kostet ein 500-Saisons-MegaSim kein Byte zusaetzlich.
    // Geglaettetes Wertrauschen: zwischen Stuetzstellen alle STR_FORM_LEN Spieltage wird weich
    // interpoliert, der Wert driftet also langsam statt je Spiel neu zu wuerfeln.
    //
    // WAS SIE BEHEBEN SOLL (tools/serien_check.mjs, 1. Bundesliga gegen echte Ergebnisse):
    //   Siegserie ab  3     6     8    10   laengste
    //   real        54,6  12,5   4,2  2,3      19
    //   Engine      67,9   8,3   2,5  0,4      13
    // Zu viele kurze, zu wenige lange Serien - die Signatur fehlender Persistenz. Der Mittelwert
    // stimmt bereits (3,34 gegen 3,18), es geht also NUR um die Verteilung.
    //
    // Sieglose Serien passen dagegen schon (52,9 gegen 52,3 %) und duerfen sich nicht bewegen.
    _formHash: function(id, k) {
        let h = (this.seasonSeed || 1) >>> 0;
        for (let i = 0; i < id.length; i++) h = (Math.imul(h ^ id.charCodeAt(i), 2654435761)) >>> 0;
        h = (h ^ Math.imul(k + 1, 0x9E3779B1)) >>> 0;
        // murmur3-Finalizer. Der vorherige xorshift mischte zu schwach: der Mittelwert lag bei
        // 0,08 statt 0. Ein gemeinsamer Versatz kuerzt sich zwar in der Differenz beider
        // Mannschaften weg, aber ein Zufallsgenerator, der messbar schief ist, gehoert repariert
        // und nicht wegerklaert.
        h ^= h >>> 16; h = Math.imul(h, 0x85EBCA6B) >>> 0;
        h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35) >>> 0;
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    },

    // Formwert eines Vereins am gegebenen Spieltag, roh (Streuung STR_FORM_SD, Mittel 0).
    _form: function(id, md) {
        if (!id) return 0;                                   // Testspiel-Platzhalter ohne id
        const L = Math.max(1, this.STR_FORM_LEN);
        const k = Math.floor(md / L), t = (md % L) / L;
        const a = this._formHash(id, k), b = this._formHash(id, k + 1);
        const w = t * t * (3 - 2 * t);                       // Smoothstep: weicher Uebergang
        return (a + (b - a) * w) * 2 - 1;
    },

    // Tagesform EINER Mannschaft = bleibender Anteil + Wuerfel je Spiel. Die Summe der Streuung
    // bleibt exakt die von STR_FORM (bzw. amp im Pokal): STR_FORM_SLOW verschiebt nur, WIE VIEL
    // davon bleibend ist. Bei STR_FORM_SLOW = 0 ist das Ergebnis identisch zu vorher - der Regler
    // kann also nichts kaputtmachen, ohne dass es sofort messbar waere.
    _tagesform: function(id, amp) {
        const p = this.STR_FORM_SLOW;
        const wuerfel = amp * Math.sqrt(1 - p);
        const bleibend = amp * Math.sqrt(p / 3) / this.STR_FORM_SD;
        // Mit Kalender zaehlt die Form Spiele (stats.p), nicht Termine - sonst liefe sie bei ~58 Terminen langsamer
        const fmd = this._kalAktiv() ? (((this.teams[id] && this.teams[id].stats && this.teams[id].stats.p) || 0) + 1) : this.currentMatchday;
        return this._form(id, fmd) * bleibend
             + (Math.random() * 2 * wuerfel - wuerfel);
    },

    _goalRates: function(eH, eA, sH, sA) {
        const avg = ((sH || 50) + (sA || 50)) / 2;
        const unten = Math.max(0, this.GOAL_KNEE - avg);
        // Bremse und Einbruch haengen NICHT am Schnitt, sondern an der SCHWAECHEREN Seite -
        // Tore fallen gegen eine Abwehr, nicht gegen einen Mittelwert. Am Schnitt gemessen bekam
        // ausgerechnet die Pokalpaarung Bundesligist gegen Sechstligisten (Schnitt 74, also
        // "bezahlter Fussball") die volle Profi-Bremse und gar keinen Einbruch: der DFB-Pokal kam
        // ueber 12 Saisons nie ueber 7 Tore hinaus, obwohl dort real 8:0 und hoeher fallen.
        const untenS = Math.max(0, this.GOAL_KNEE - Math.min(sH || 50, sA || 50));
        // Die Niveaukurve hat DREI Abschnitte, nicht zwei - sie ist U-foermig (s. Kopfkommentar):
        // Spitze hoch, Halbprofi-Mitte tief, Amateur wieder hoch. GOAL_TOP/GOAL_TOP_LVL sind der
        // obere Ast; ohne ihn lag die Bundesliga 0,2 Tore zu tief und die 3. Liga 0,2 zu hoch.
        // Schwelle wandert mit STR_BL_PLUS: der zusätzliche Abstand der Bundesliga soll Sieg/Niederlage verschieben, nicht die
        // Torzahl (ohne: Bundesliga 3,20 statt 3,09 Tore, tor_pruefung-Befund 15.11.2026)
        const oben  = Math.max(0, avg - this.GOAL_TOP - (this.STR_BL_PLUS || 0));
        // Der Sprung an der Amateurgrenze setzt nicht schlagartig ein, sondern ueber
        // GOAL_STEP_W Staerkepunkte. Grund: die Regionalliga LIEGT auf der Grenze. Mit harter
        // Kante bekam dieselbe Liga je nach Paarung den vollen Sprung oder gar nichts - der
        // Schnitt stimmte (3,10 gegen real 3,04), aber die Verteilung wurde zweigipflig und
        // lieferte 2,66 % Spiele mit 6+ Toren einer Mannschaft statt 1,57 %.
        const stufe = this.GOAL_STEP * Math.min(1, unten / this.GOAL_STEP_W);
        const basis = this.GOAL_BASE + oben * this.GOAL_TOP_LVL
                    + (unten > 0 ? stufe + unten * this.GOAL_LEVEL : 0);
        const d = eH - eA;
        const total = basis + Math.min(Math.abs(d), 70) * this.GOAL_GAP;
        // Aufteilung: oben proportional (der Bessere dominiert), unten gleichmaessiger - dort
        // sind normale Spiele hin und her, und die einseitigen kommen aus dem Einbruch unten.
        const split = this.GOAL_SPLIT + Math.min(20, unten) * this.GOAL_SPLIT_LVL;
        const p = 1 / (1 + Math.exp(-d / split));
        // Bremsstaerke fuer _torZiehung haengt an derselben Ebene: oben stark, unten gar nicht.
        const fade = Math.min(1, this.GOAL_FADE + untenS * this.GOAL_FADE_LVL);
        let rH = total * p, rA = total * (1 - p);
        // EINBRUCH (3. Schraube): ohne ihn hat die Engine zu viele 6er/7er und zu wenige 10er -
        // die Wirklichkeit ist zweigipfliger. Nicht ALLE Spiele sind unten wilder (die 0:0-Quote
        // stimmt auf allen Ebenen exakt), sondern EINZELNE brechen ganz weg. Deshalb kein
        // breiterer Streufaktor, sondern ein seltener Sprung: mit p bricht der Unterlegene
        // zusammen und die Erwartung des Favoriten steigt aufs 1- bis (1+GOAL_CRASH)-fache.
        // Nur unterhalb der Amateurgrenze und nach unten zunehmend - oben (Ebene 1-4) trifft die
        // Engine die Verteilung bereits, dort waere der Sprung ein Fehler.
        // Rampe QUADRATISCH, nicht linear: knapp unter der Grenze (Regionalliga, wo die
        // schwaechere Seite nur ein paar Punkte fehlt) darf fast nichts passieren - real
        // hat die Regionalliga kein einziges Spiel mit 10 Toren einer Mannschaft. Linear
        // bekam sie 0,054 % davon und einen Hoechstwert von 15.
        const tiefe = Math.min(1, untenS / this.GOAL_CRASH_RAMP);
        if (untenS > 0 && Math.random() < this.GOAL_CRASH_P * tiefe * tiefe) {
            const f = 1 + Math.random() * this.GOAL_CRASH;
            if (rH >= rA) rH *= f; else rA *= f;
        }
        // Remis-Staerke wandert mit: real faellt die Remisquote von 24,4 % (Bundesliga) auf
        // 16,7 % (Bezirksliga), im Modell blieb sie mit einem festen GOAL_DRAW zu flach
        // (23,6 -> 19,8 %). Unten wird seltener gemauert und oefter durchgewechselt.
        const draw = this.GOAL_DRAW * Math.max(this.GOAL_DRAW_MIN, 1 - unten * this.GOAL_DRAW_LVL);
        // WIE VIELE Remis (draw) und WELCHE ART (drawUp) sind zwei verschiedene Groessen und
        // brauchen zwei Regler. Mit nur einem wanderte der Befund zwischen Remisquote und
        // 0:0-Quote hin und her: weniger Remis unten heisst auch weniger torlose. Real faellt
        // der Anteil torloser AN den Remis von 23,5 % (Bundesliga) auf 12,9 % (Bezirksliga) -
        // aber langsamer, als reines Poisson bei 4,3 Toren je Spiel hergibt. Deshalb wird
        // unten oefter nach UNTEN gezogen (1:0 -> 0:0).
        const drawUp = Math.max(this.GOAL_DRAW_UP_MIN, this.GOAL_DRAW_UP - unten * this.GOAL_DRAW_UP_LVL);
        return { h: rH, a: rA, fade: fade, draw: draw, drawUp: drawUp };
    },


    // Poisson-Sampler (Knuth). cap ist optional (Vorgabe 6); der einzige Aufrufer _torZiehung
    // zieht ungedeckelt und bremst den Schwanz stattdessen weich ab – s. dort, warum.
    _poisson: function(lambda, cap) {
        const L = Math.exp(-lambda); let k = 0, p = 1;
        do { k++; p *= Math.random(); } while (p > L);
        return Math.min(k - 1, cap == null ? 6 : cap);
    },

    // Torzahl EINER Mannschaft: Poisson + Ermuedung. Einzige Ziehstelle fuer Liga UND beide Pokale.
    //
    // OBEN ist Poisson zu fett, UNTEN zu duenn - das ist der ganze Witz dieser Funktion.
    // Anteil Spiele mit >= X Toren EINER Mannschaft, gemessen an echten Ergebnissen:
    //
    //                          >=6      >=8     >=10    hoechstes Ergebnis
    //     Ebene 1  real      1,98 %   0,21 %   0,00 %     9  (5211 Spiele, 16 Saisons)
    //     Ebene 1  Poisson   4,41 %   0,59 %   0,07 %    12  (3060 Spiele, 10 Saisons)
    //     Ebene 6  real      6,31 %   1,49 %   0,41 %    16  (7857 Spiele, 1 Saison)
    //     Ebene 6  Bremse    5,70 %   0,35 %   0,01 %    11  (mit fester Bremse 0,5)
    //
    // In 63 Bundesligasaisons (~19.400 Spiele) gab es GENAU EIN Spiel mit 12 Toren einer
    // Mannschaft - dort muss gebremst werden. In der Verbandsliga fiel dagegen in EINER Saison
    // ein echtes 16:0 (SF Koellerbach - Bor. Neunkirchen), in der Kreisliga B ein 21:0. Eine
    // feste Bremse macht die unteren Ligen um den Faktor 25 zu brav.
    //
    // Der Unterschied ist plausibel: oben wird eine Fuehrung verwaltet, unten bricht eine
    // Mannschaft zusammen. Deshalb haengt die Bremsstaerke an derselben Amateurgrenze wie das
    // Niveau (GOAL_KNEE, s. _goalRates): oberhalb GOAL_FADE, darunter je Staerkepunkt schwaecher
    // und ab Ebene 6 gar nicht mehr (fade >= 1 -> Ziehung unveraendert).
    //
    // Weiterhin KEIN Deckel - ein Cap war eine Wand, hinter der sich alles auf exakt einer Zahl
    // stapelte (nach 500 Saisons stand in jedem Spielstand 9:0 als Rekord). Wo gebremst wird,
    // faellt die Wahrscheinlichkeit geometrisch.
    _torZiehung: function(lambda, fade) {
        const k = this._poisson(lambda, Infinity);
        if (fade == null) fade = this.GOAL_FADE;
        if (k <= this.GOAL_SAT || fade >= 1) return k;
        let g = this.GOAL_SAT;
        for (let i = this.GOAL_SAT; i < k; i++) if (Math.random() < fade) g++;
        return g;
    },

    // Elfmeterschießen: Best-of-5 mit Früh-Abbruch (uneinholbar) + Sudden Death; Trefferquote ~70% leicht
    // stärkegewichtet. Gibt {h,a,winner} mit realistischem Schützen-Stand (4:2, 5:4, Sudden Death 7:6 …).
    _penaltyShootout: function(h, a) {
        const conv = s => Math.min(0.85, Math.max(0.60, 0.70 + ((s || 50) - 50) * 0.0025));
        const pH = conv(h && h.strength), pA = conv(a && a.strength);
        let gh = 0, ga = 0, kh = 0, ka = 0; // Tore + bereits geschossene Elfmeter je Team
        for (let i = 0; i < 5; i++) {
            if (Math.random() < pH) gh++; kh++;
            if (gh > ga + (5 - ka)) break;        // Heim uneinholbar vorn
            if (Math.random() < pA) ga++; ka++;
            if (ga > gh + (5 - kh)) break;        // Auswärts uneinholbar vorn
        }
        while (gh === ga) {                        // Sudden Death (je 1 Schuss, bis Entscheidung)
            const sh = Math.random() < pH ? 1 : 0, sa = Math.random() < pA ? 1 : 0;
            gh += sh; ga += sa;
        }
        return { h: gh, a: ga, winner: gh > ga ? 'h' : 'a' };
    },

    simulateKnockoutMatch: function(h, a, noise) {
        // noise = Tagesform-Rauschen (rundenabhängig, steuert Upset-Wahrscheinlichkeit). h = Heim (+3 Bonus).
        // Tore aus dem gemeinsamen Modell _goalRates (Niveau + Klassenunterschied), s. dort.
        noise = noise || 8;
        // Form gilt auch im Pokal - dieselbe Mannschaft, derselbe Lauf. Herausgeschnitten aus
        // dem rundeneigenen Rauschen, damit die Sensationsquote nicht still mitwandert.
        const eff1 = (h.strength || 50) + this.GOAL_HOME + this._tagesform(h.id, noise);
        const eff2 = (a.strength || 50) + this._tagesform(a.id, noise);
        // Gemeinsames Tor-Modell mit der Liga (_goalRates): Niveau + Klassenunterschied.
        const rate = this._goalRates(eff1, eff2, h.strength || 50, a.strength || 50);
        const P = this._torZiehung.bind(this);
        // Gezogen wird ueber _torZiehung - Poisson MIT ebenenabhaengiger Ermuedung, dieselbe
        // wie in der Liga; rate.fade traegt die Bremsstaerke. Immer noch kein Deckel (der war
        // eine Wand, s. dort).
        let g1 = P(rate.h, rate.fade), g2 = P(rate.a, rate.fade);
        if (g1 !== g2) return { score1: g1, score2: g2, decided: 'reg', winner: g1 > g2 ? 'h' : 'a' };
        // 90 min Remis → Verlängerung (geringere Torerwartung)
        g1 += P(rate.h * 0.33, rate.fade);
        g2 += P(rate.a * 0.33, rate.fade);
        if (g1 !== g2) return { score1: g1, score2: g2, decided: 'aet', winner: g1 > g2 ? 'h' : 'a' };
        // Weiter Remis → Elfmeterschießen (simulierter Schützen-Stand)
        const so = this._penaltyShootout(h, a);
        return { score1: g1, score2: g2, decided: 'pen', winner: so.winner, pso: `${so.h}:${so.a}` };
    },

    // Gestaffeltes KO-Spiel für den Action-Halbzeit-Modus: 2 Teile (1.HZ, Endstand 90′) bis 5 Teile
    // (+ Verlängerung 1./2. HZ + Elfmeter). parts[] = kumulative Zwischenstände; finales Ergebnis identisch zu simulateKnockoutMatch.
    _simulateKnockoutStaged: function(h, a, noise) {
        noise = noise || 8;
        // Form gilt auch im Pokal - dieselbe Mannschaft, derselbe Lauf. Herausgeschnitten aus
        // dem rundeneigenen Rauschen, damit die Sensationsquote nicht still mitwandert.
        const eff1 = (h.strength || 50) + this.GOAL_HOME + this._tagesform(h.id, noise);
        const eff2 = (a.strength || 50) + this._tagesform(a.id, noise);
        // Gemeinsames Tor-Modell mit der Liga (_goalRates): Niveau + Klassenunterschied.
        const rate = this._goalRates(eff1, eff2, h.strength || 50, a.strength || 50);
        const P = this._torZiehung.bind(this);
        const splitH = g => { let x = 0; for (let i = 0; i < g; i++) if (Math.random() < 0.45) x++; return x; };
        // Gezogen wird ueber _torZiehung - Poisson MIT ebenenabhaengiger Ermuedung, dieselbe
        // wie in der Liga; rate.fade traegt die Bremsstaerke. Immer noch kein Deckel (der war
        // eine Wand, s. dort).
        let g1 = P(rate.h, rate.fade), g2 = P(rate.a, rate.fade);
        const g1a = splitH(g1), g2a = splitH(g2);
        const parts = [{ label:'1. Halbzeit', h:g1a, a:g2a }, { label:'Endstand', h:g1, a:g2 }];
        if (g1 !== g2) return { parts, score1:g1, score2:g2, winner: g1>g2?'h':'a', decided:'reg' };
        parts[1].label = '90′';                                  // Remis nach 90 → Verlängerung
        const e1 = P(rate.h * 0.33, rate.fade), e2 = P(rate.a * 0.33, rate.fade);
        const e1a = splitH(e1), e2a = splitH(e2);
        parts.push({ label:'Verläng. 1. HZ', h:g1+e1a, a:g2+e2a });
        parts.push({ label:'n.V. (120′)', h:g1+e1, a:g2+e2 });
        g1 += e1; g2 += e2;
        if (g1 !== g2) return { parts, score1:g1, score2:g2, winner: g1>g2?'h':'a', decided:'aet' };
        const so = this._penaltyShootout(h, a);
        parts.push({ label:`Elfmeterschießen ${so.h}:${so.a}`, h:g1, a:g2, pso:`${so.h}:${so.a}` });
        return { parts, score1:g1, score2:g2, winner: so.winner, decided:'pen', pso:`${so.h}:${so.a}` };
    },

    // Teilmenge einer Pokalrunde spielen (Ergebnisse setzen) – für Action-Modus Di/Mi-Split.
    _playPokalMatches: function(roundIdx, matches) {
        // Rundenabhängige Upset-Stärke: frühe Runden mehr Pokalmagie, Endrunden Favoriten verlässlicher
        const NOISE = [16, 16, 12, 12, 9, 9];
        const noise = NOISE[roundIdx] != null ? NOISE[roundIdx] : 8;
        (matches || []).forEach(m => {
            const h = this.teams[m.hId], a = this.teams[m.aId];
            if (!h || !a) { m.winnerId = m.hId; return; }
            const res = this.simulateKnockoutMatch(h, a, noise);
            m.hGoals = res.score1; m.aGoals = res.score2;
            m.winnerId = res.winner === 'h' ? m.hId : m.aId;
            m.nv = res.decided === 'aet';        // nach Verlängerung entschieden
            m.penalties = res.decided === 'pen'; // im Elfmeterschießen entschieden
            m.pso = res.pso || null;             // Schützen-Stand (z.B. "5:4")
        });
        this.pokal.hasNewResults = true;
    },

    // Runde abschließen: played setzen + nächste Runde auslosen (oder Sieger küren).
    _advancePokalRound: function(roundIdx) {
        const round = this.pokal.rounds[roundIdx];
        if (round.matches.some(m => !m.winnerId)) return;   // Nachholspiel offen: die nächste Runde wird erst danach ausgelost
        round.played = true;
        const next = this.pokal.rounds[roundIdx + 1];
        if (next) {
            const winners = round.matches.map(m => m.winnerId).filter(Boolean);
            next.matches = [];
            // 2. Runde (aus roundIdx 0): weiterhin Heimrecht für Underdog; ab Achtelfinale neutrale Auslosungsreihenfolge
            for (let i = 0; i + 1 < winners.length; i += 2) {
                const pair = roundIdx === 0 ? this._pokalHomeFirst(winners[i], winners[i + 1]) : [winners[i], winners[i + 1]];
                next.matches.push({ hId: pair[0], aId: pair[1], hGoals: null, aGoals: null, winnerId: null, nv: false, penalties: false });
            }
        } else {
            this.pokal.winner = round.matches[0]?.winnerId || null;
        }
        this.log('info', `Pokal ${round.name} gespielt`);
    },

    simulatePokalRound: function(roundIdx) {
        const round = this.pokal.rounds[roundIdx];
        if (!round || round.played || !round.matches.length) return;
        this._playPokalMatches(roundIdx, round.matches.filter(m => !m.winnerId && !(m.vl && this._cupTermin(round, m) > this.currentMatchday)));
        this._advancePokalRound(roundIdx);
    },

    // ── AMATEURPOKAL ─────────────────────────────────────────────────────────
    // Bundesweiter KO aller ligalosen Vereine – für sie der Ersatz für den Ligabetrieb, unabhängig von den
    // Verbandspokalen. Die 16 Sieger des Sechzehntelfinals (= die Achtelfinalisten) steigen in die Bodenliga
    // ihrer Heimat-Pyramide auf; danach wird nur noch der Titel ausgespielt.
    // Das Feld ist konstant (Auf-/Abstieg strikt 1:1), heute 261 → 5 Qualifikationsspiele auf 256.
    AMATEUR_ROUNDS: [
        { name: 'Qualifikation',     matchday: 2  },
        { name: '1. Runde',          matchday: 4  },
        { name: '2. Runde',          matchday: 7  },
        { name: '3. Runde',          matchday: 10 },  // ab hier 64 Teams → Bracket wie beim DFB-Pokal
        { name: 'Sechzehntelfinale', matchday: 14 },  // Sieger = Aufsteiger
        { name: 'Achtelfinale',      matchday: 18 },
        { name: 'Viertelfinale',     matchday: 23 },
        { name: 'Halbfinale',        matchday: 28 },
        { name: 'Finale',            matchday: 33 }
    ],
    AMATEUR_LIVE_AB: 5,       // Action-Modus: Halbzeit und Live-Konferenz ab dem Achtelfinale, davor (bis 128 Partien) nur Ergebnisse
    AMATEUR_PROMO_ROUND: 4,   // Index des Sechzehntelfinals in AMATEUR_ROUNDS
    AMATEUR_BRACKET_ROUND: 3, // ab dieser Runde stehen 64 Teams → Bracket-Darstellung

    // Ziel-Bodenliga eines Aufsteigers. Wie homeFloorLeagueId, aber bei mehreren Kindstaffeln (Berlin 7-8/7-9,
    // rein per Auslosung ohne Geografie) die dünnere statt immer [0] – sonst bekäme Staffel 2 nie einen.
    amateurTargetLeagueId: function(team) {
        let id = this.resolveHomeLeagueId(team);
        if (!id || !this.leagues[id]) return null;
        let guard = 0;
        while (this.DOWN_MAP[id] && this.DOWN_MAP[id].length && guard++ < 12) {
            const kids = this.DOWN_MAP[id];
            if (kids.length === 1) { id = kids[0]; continue; }
            const size = lid => Object.values(this.teams).filter(t => t.leagueId === lid).length;
            id = kids.slice().sort((a, b) => size(a) - size(b))[0];
        }
        return id;
    },

    ligalosTeams: function() {
        return Object.values(this.teams).filter(t => !t.leagueId);
    },

    initAmateurpokal: function() {
        const ids = this.ligalosTeams().map(t => t.id);
        if (ids.length < 8) { this.amateurpokal = null; return; }
        const shuffle = arr => {
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        };
        // Setzliste nach Stärke (analog DFB-Lostöpfe): die schwächsten müssen in die Qualifikation, alle
        // anderen haben Freilos bis zur 1. Runde. Frisch Abgestiegene sind dadurch nie in der Quali.
        const seeded = ids.slice().sort((a, b) => (this.teams[b].strength || 0) - (this.teams[a].strength || 0));
        const pow2 = 1 << Math.floor(Math.log2(seeded.length));
        const qTeams = seeded.length - pow2;              // 261 → 5 Spiele, 10 Teams
        const qPool = shuffle(seeded.slice(seeded.length - qTeams * 2));
        const byes = seeded.slice(0, seeded.length - qTeams * 2);
        const q = [];
        for (let i = 0; i + 1 < qPool.length; i += 2)
            q.push({ hId: qPool[i], aId: qPool[i + 1], hGoals: null, aGoals: null, winnerId: null, nv: false, penalties: false });

        this.amateurpokal = {
            y: this.getFormattedSeason(),   // Saison der Auslosung (s. initPokal)
            rounds: this.AMATEUR_ROUNDS.map((r, i) => ({
                name: r.name, matchday: this._kalAktiv() ? this.kalender.ama[i] : r.matchday, matches: i === 0 ? q : [], played: q.length === 0 && i === 0
            })),
            byes: byes,
            field: ids.length,
            hasNewResults: false,
            winner: null,
            promoted: []
        };
        // Feld exakt 2er-Potenz (theoretisch): Quali entfällt, Freilose ziehen direkt in die 1. Runde
        if (!q.length) this._advanceAmateurRound(0);
        if (!this.fastMode) this.log('info', `Amateurpokal ausgelost: ${ids.length} Vereine, ${q.length} Qualifikationsspiele`);
    },

    _amateurNoise: function(ri) { const N = [18, 16, 16, 14, 12, 12, 10, 9, 9]; return N[ri] != null ? N[ri] : 9; },
    _playAmateurMatches: function(roundIdx, matches) {
        // Alle Teilnehmer liegen auf derselben virtuellen Ebene → Rauschen erzeugt hier die Pokalmagie,
        // nicht der Klassenunterschied. Späte Runden laufen berechenbarer.
        const noise = this._amateurNoise(roundIdx);
        (matches || []).forEach(m => {
            const h = this.teams[m.hId], a = this.teams[m.aId];
            if (!h || !a) { m.winnerId = m.hId; return; }
            const res = this.simulateKnockoutMatch(h, a, noise);
            m.hGoals = res.score1; m.aGoals = res.score2;
            m.winnerId = res.winner === 'h' ? m.hId : m.aId;
            m.nv = res.decided === 'aet';
            m.penalties = res.decided === 'pen';
            m.pso = res.pso || null;
        });
        this.amateurpokal.hasNewResults = true;
    },

    _advanceAmateurRound: function(roundIdx) {
        const A = this.amateurpokal;
        const round = A.rounds[roundIdx];
        round.played = true;
        // Sechzehntelfinale gespielt → die 16 Sieger sind Achtelfinalisten UND Aufsteiger
        if (roundIdx === this.AMATEUR_PROMO_ROUND)
            A.promoted = round.matches.map(m => m.winnerId).filter(Boolean);
        const next = A.rounds[roundIdx + 1];
        if (!next) { A.winner = round.matches[0]?.winnerId || null; return; }
        let pool = round.matches.map(m => m.winnerId).filter(Boolean);
        if (roundIdx === 0) pool = pool.concat(A.byes || []);   // Freilose steigen zur 1. Runde ein
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        next.matches = [];
        for (let i = 0; i + 1 < pool.length; i += 2)
            next.matches.push({ hId: pool[i], aId: pool[i + 1], hGoals: null, aGoals: null, winnerId: null, nv: false, penalties: false });
        if (!this.fastMode) this.log('info', `Amateurpokal ${round.name} gespielt`);
    },

    simulateAmateurRound: function(roundIdx) {
        const A = this.amateurpokal;
        if (!A) return;
        const round = A.rounds[roundIdx];
        if (!round || round.played || !round.matches.length) return;
        // im Action-Modus schon Gespieltes bleibt, Abgesagtes wartet auf seinen Nachholtermin
        const jetzt = round.matches.filter(m => !m.winnerId && !(m.vl && this._cupTermin(round, m) > this.currentMatchday));
        if (jetzt.length) this._playAmateurMatches(roundIdx, jetzt);
        if (round.matches.every(m => m.winnerId)) this._advanceAmateurRound(roundIdx);
    },

    // Fällige Amateurpokal-Runden spielen (Normal- und Action-Modus). Holt bewusst ALLE überfälligen Runden
    // nach: bei einem Altstand entsteht der Wettbewerb mitten in der Saison, dann liegen Runden in der
    // Vergangenheit und würden sonst diese Saison nie gespielt (und es gäbe keine Aufsteiger).
    playDueAmateurRound: function(md) {
        if (!this.amateurpokal) return;
        for (let i = 0; i < this.amateurpokal.rounds.length; i++) {
            const r = this.amateurpokal.rounds[i];
            if (r.played || r.matchday > md) continue;
            this.simulateAmateurRound(i);
        }
    },

    rollbackAmateurToMatchday: function(md) {
        const A = this.amateurpokal;
        if (!A) return;
        this._cupZurueck(A.rounds, md);
        for (let i = 1; i < A.rounds.length; i++) if (!A.rounds[i - 1].played) A.rounds[i].matches = [];
        const promo = A.rounds[this.AMATEUR_PROMO_ROUND];
        A.promoted = (promo && promo.played) ? promo.matches.map(m => m.winnerId).filter(Boolean) : [];
        const fin = A.rounds[A.rounds.length - 1];
        A.winner = fin.played ? (fin.matches[0]?.winnerId || null) : null;
        A.hasNewResults = false;
        const T = this._kalAktiv() && this.kalender.sonder;
        if (!T || md < T[0] - 1) { delete A.sonder; delete A.sonderPlan; }
        else if (md < T[0]) (A.sonder || []).forEach(sr => {   // ausgelost bleibt ausgelost, gespielt ist nichts
            const s = new Set(sr.spiele.map(m => m.winnerId));
            sr.auf = sr.auf.filter(id => !s.has(id));
            if (sr.frei === 1 && sr.spiele.some(m => m.r === 'Halbfinale')) sr.spiele = sr.spiele.filter(m => m.r === 'Halbfinale');
            sr.spiele = sr.spiele.map(m => this._sonderSpiel(m.r, m.hId, m.aId));
        });
        else if (md < T[1]) (A.sonder || []).forEach(sr => sr.spiele.filter(m => m.r === 'Finale' && m.winnerId).forEach(m => {
            sr.auf = sr.auf.filter(id => id !== m.winnerId);
            m.hGoals = m.aGoals = m.winnerId = null; delete m.nv; delete m.penalties; delete m.pso;
        }));
    },

    // Auf-/Abstieg aus dem Amateurpokal. Strikt 1:1 JE LIGA: für jeden Aufsteiger in Liga X verlässt der
    // Tabellenletzte von X die Pyramide. Dadurch kann keine Ligagröße wandern – Liga-Schutz und
    // Überschuss-Stopp der Kaskade können gar nicht anspringen. Läuft NACH der Kaskade (5b), damit nichts
    // umgelenkt wird, was dort gerade entschieden wurde.
    // zwangAus (optional): Bodenliga -> Zahl der Zwangsabsteiger, die schon ligalos sind; sie ersetzen dort den Absteiger (1:1 bleibt)
    _applyAmateurPromotions: function(zwangAus, zwangWer) {
        const out = { up: [], down: [] };
        const A = this.amateurpokal;
        if (!A || !A.promoted || !A.promoted.length) return out;
        const byLeague = {};
        // Am Saisonende schon gespielte Sonder-Relegation (_sonderTag): Ziel-Ligen und Ausgleich gelten wie bei der Auslosung.
        // Ohne sie (Altstand, vorzeitig beendete Saison) wird unten wie früher nachgespielt.
        const plan = A.sonderPlan && A.sonderPlan.y === this.getFormattedSeason() && A.sonderPlan.wer === this._sonderWer(zwangWer) ? A.sonderPlan : null;
        const ausgleich = lid => (plan ? plan.ap[lid] : zwangAus && zwangAus[lid]) || 0;
        A.promoted.forEach(id => {
            const t = this.teams[id];
            if (!t || t.leagueId) return;                  // schon einsortiert → überspringen
            const tgt = (plan && plan.ziel[id]) || this.amateurTargetLeagueId(t);
            if (!tgt || !this.leagues[tgt]) { this.log('warn', `Amateurpokal: keine Ziel-Bodenliga für ${t.name}`); return; }
            (byLeague[tgt] = byLeague[tgt] || []).push(t);
        });
        const mig = (t, from, to, typ) => this.migrations.push({
            team: t.name, id: t.id,
            from: from ? (this.leagues[from]?.name || from) : 'Amateurpokal',
            to:   to   ? (this.leagues[to]?.name   || to)   : 'Amateurpokal',
            toId: to, type: typ, sortId: from
        });
        // Absteiger aus dem ENDSTAND der gerade beendeten Saison bestimmen, nicht aus dem
        // aktuellen Ligabestand. 5b2 läuft nach der Abstiegskaskade, und dann stehen in der
        // Bodenliga bereits die Vereine, die eben erst aus der Liga darüber heruntergereicht
        // wurden – mit ihrem dort erreichten Rang. `rank` ist aber nur INNERHALB einer Liga
        // vergleichbar: ein Mittelrheinliga-Sechzehnter sortiert sich unter den Letzten der
        // Landesliga und verließ die Pyramide sofort wieder. Gemessen waren 58 % aller
        // Pyramiden-Abgänge solche Doppelabstiege in einem einzigen Sommer.
        // history[last].teams ist der Endstand vor allen Bewegungen – genau die Tabelle,
        // um die es geht.
        const endstand = (this.history[this.history.length - 1] || {}).teams || null;
        Object.entries(byLeague).forEach(([lid, ups]) => {
            const table = Object.values(this.teams)
                .filter(t => t.leagueId === lid && (!endstand || (endstand[t.id] && endstand[t.id].leagueId === lid)))
                .sort((a, b) => ((endstand ? endstand[a.id].rank : a.rank) || 999)
                              - ((endstand ? endstand[b.id].rank : b.rank) || 999));
            const nAb = Math.max(0, ups.length - ausgleich(lid));   // Zwangsabsteiger ins Ligalose zählen mit
            const downs = nAb ? table.slice(-nAb) : [];   // die letzten N – bei N Aufsteigern
            downs.forEach(t => {
                mig(t, lid, null, 'down_amateur');
                t.leagueId = null; t.rank = 0;
                out.down.push(t);
            });
            const lvl = this.leagues[lid].level;
            ups.forEach(t => {
                t.leagueId = lid;
                // Auf die Zielliga neu ankern: Niveau der Liga minus dem üblichen Aufsteiger-Malus.
                t.strength = Math.max(1, Math.min(99, 109 - lvl * 10 - 8));
                mig(t, null, lid, 'up_amateur');
                out.up.push(t);
            });
        });
        // Zwangsabsteiger ins Ligalose, für die oben kein Absteiger wegfallen konnte (Bodenliga ohne Amateurpokal-Aufsteiger in dieser
        // Saison): Sonder-Relegation der im Amateurpokal am weitesten gekommenen Ligalosen derselben Heimat-Bodenliga (Nutzer 14.11.2026,
        // vorher rückte der Stärkste nach – Stärke sieht niemand). Sonst schrumpft die Pyramide je Fall um einen Verein.
        const snapA = (this.history[this.history.length - 1] || {}).amateurpokal;
        if (snapA) { delete snapA.sonder; delete snapA.sonderPlan; }
        for (const lid in (zwangAus || {})) {
            if (!this.leagues[lid]) continue;
            const gedeckt = plan ? plan.ap[lid] : Math.min(zwangAus[lid], (byLeague[lid] || []).length);
            const rest = zwangAus[lid] - gedeckt;
            if (rest <= 0) continue;
            const sr = (plan && (A.sonder || []).find(x => x.lid === lid)) || this._sonderRelegation(lid, rest, A, out.down);
            if (plan) { this._sonderRunde(sr, 'Halbfinale'); this._sonderRunde(sr, 'Finale'); }   // nur, was noch offen ist
            sr.ausl = (zwangWer && zwangWer[lid]) || []; sr.ap = gedeckt;
            if (snapA) (snapA.sonder = snapA.sonder || []).push(sr);
            if (sr.auf.length < rest) this.log('warn', `Sonder-Relegation ${this.leagues[lid].name}: ${rest} Plätze frei, nur ${sr.auf.length} Kandidaten`);
            const lvl = this.leagues[lid].level;
            for (const id of sr.auf) {
                const t = this.teams[id];
                if (!t || t.leagueId) { this.log('warn', `Sonder-Relegation ${this.leagues[lid].name}: Aufsteiger ${id} nicht ligalos`); continue; }
                t.leagueId = lid;
                t.strength = Math.max(1, Math.min(99, 109 - lvl * 10 - 8));
                mig(t, null, lid, 'up_amateur');
                out.up.push(t);
                // Aufstieg aus dem Amateurpokal ohne Platz in promoted: im Snapshot merken, _recordSeason zählt ihn in apUp
                // (Ewige Tabelle des Amateurpokals, Spalte Aufstiege) – Nutzer 13.11.2026, SV Blau-Weiß 90 Neustadt/Orla
                if (snapA) (snapA.nachrueck = snapA.nachrueck || []).push(t.id);
            }
        }
        if (out.up.length) this.log('info', `Amateurpokal: ${out.up.length} auf, ${out.down.length} ab`);
        return out;
    },

    // Sonder-Relegation (Nutzer 14.11.2026): k freie Plätze in Bodenliga lid, die kein Amateurpokal-Aufsteiger füllt. Teilnehmer: die
    // Ligalosen derselben Heimat-Bodenliga, die im Amateurpokal am weitesten kamen; Gleichstand: Ausscheidungsspiel (i.E. vor knapp vor
    // hoch), dann Los fest je Spielstand – nie Stärke. Heimat fest (s. unten). Spiele nur soweit
    // nötig: k = 1 → Halbfinale + Finale (Freilose für die Besten), k ≥ 2 → die schlechtesten 2·(n−k) spielen paarweise, der Rest
    // steigt direkt auf, k ≥ n → alle ohne Spiel. ausgenommen = eben aus der Liga Abgestiegene (spielten keinen Amateurpokal).
    // → { lid, frei, nb, kand: [{id, r, g, e, x}], spiele: [{r, hId, aId, hGoals, aGoals, winnerId, nv, penalties}], auf: [ids] }
    _sonderRelegation: function(lid, k, A, ausgenommen) {
        const sr = this._sonderFeld(lid, k, A, ausgenommen);
        this._sonderRunde(sr, 'Halbfinale'); this._sonderRunde(sr, 'Finale');
        return sr;
    },
    // Eine Runde spielen; bereits Gespieltes bleibt. Ein Platz: das Finale entsteht aus den Halbfinalsiegern. Mehrere Plätze: jeder Sieger steigt auf.
    _sonderRunde: function(sr, runde) {
        sr.spiele.filter(m => m.r === runde && !m.winnerId).forEach(m =>
            this._sonderBuchen(sr, m, this.simulateKnockoutMatch(this.teams[m.hId], this.teams[m.aId], 9)));
        if (runde === 'Halbfinale' && sr.frei === 1 && !sr.spiele.some(m => m.r === 'Finale')) {
            const s = sr.spiele.map(m => m.winnerId);
            if (s.length) sr.spiele.push(this._sonderSpiel('Finale', s.length === 1 ? sr.kand[0].id : s[0], s[s.length - 1]));
        }
    },
    _sonderBuchen: function(sr, m, res) {
        m.hGoals = res.score1; m.aGoals = res.score2; m.winnerId = res.winner === 'h' ? m.hId : m.aId;
        if (res.decided === 'aet') m.nv = true; else if (res.decided === 'pen') { m.penalties = true; if (res.pso) m.pso = res.pso; }
        if (m.r === 'Finale' || sr.frei > 1) sr.auf.push(m.winnerId);
    },
    _sonderSpiel: function(r, hId, aId) { return { r, hId, aId, hGoals: null, aGoals: null, winnerId: null }; },
    _sonderWer: function(wer) { return Object.keys(wer || {}).sort().map(l => l + ':' + wer[l].map(x => x.id).sort().join(',')).join('|'); },
    // Termine der Sonder-Relegation (kalender.sonder): Halbfinale, Finale. Ausgelost wird einen Termin vorher, sobald alles andere gespielt
    // ist – so stehen die Ansetzungen vor dem Halbfinale fest (Nutzer 26.12.2026). Ergebnis übernimmt _applyAmateurPromotions.
    _sonderTag: function(t) {
        const T = this._kalAktiv() && this.kalender.sonder, A = this.amateurpokal;
        if (!T || !A || t < T[0] - 1) return;
        if (!A.sonderPlan || A.sonderPlan.y !== this.getFormattedSeason()) this._sonderPlanen();
        if (!A.sonderPlan || t < T[0]) return;
        (A.sonder || []).forEach(sr => { this._sonderRunde(sr, 'Halbfinale'); if (t === T[1]) this._sonderRunde(sr, 'Finale'); });
        A.hasNewResults = true;
    },
    // Felder auslosen, sobald alle Ligen und der Amateurpokal fertig sind – dieselbe Rechnung wie im Saisonwechsel (5a + 5b2):
    // je Bodenliga Zwangsabsteiger ins Ligalose minus Amateurpokal-Aufsteiger dorthin = freie Plätze.
    // → A.sonder [sr], A.sonderPlan { y, wer (Auslöser), ziel: {Aufsteiger: Liga}, ap: {Liga: ausgeglichene Plätze} }
    _sonderPlanen: function() {
        const A = this.amateurpokal;
        delete A.sonder; delete A.sonderPlan;
        if (!A.promoted || !A.promoted.length) return;
        this.sortTables();
        const zwang = this._zwangBestimmen(), wer = {}, ziel = {}, ap = {}, n = {}, vorher = this._zwangJetzt;
        zwang.forEach(z => { if (z.ziel) return; const fl = this.homeFloorLeagueId(z.t) || z.lid;
            (wer[fl] = wer[fl] || []).push({ id: z.t.id, lid: z.lid, art: z.platzFuer ? 'platz' : z.zg ? 'zg' : 'zwang' }); });
        A.promoted.forEach(id => { const t = this.teams[id], l = t && !t.leagueId && this.amateurTargetLeagueId(t);
            if (l && this.leagues[l]) { ziel[id] = l; n[l] = (n[l] || 0) + 1; } });
        A.sonder = [];
        this._zwangJetzt = zwang;
        try {
            const zonen = this.calcZones();
            // Ebene der höheren Mannschaften in der NÄCHSTEN Saison (Reserve-Sperre) – der Saisonwechsel ist hier noch nicht gerechnet
            // Fällt die Erste zwangsweise ins Ligalose (99), kommt die Zweite nicht vor ihr zurück – sonst tauschten beide nach dem Finale und der
            // Sieger stand ohne Liga da (Eintracht Norderstedt II, Berliner SC II; Nutzer 29.12.2026)
            const ebeneVon = h => zwang.has(h.id) ? ((zwang.get(h.id).ziel || {}).level || 99) : this._ebeneNaechsteSaison(h, zonen);
            const darf = (t, lvl) => this._darfAufsteigen(t, lvl, ebeneVon)
                && !(t.isReserve && ziel[t.parentId] && this.leagues[ziel[t.parentId]].level >= lvl);   // Erste steigt selbst aus dem Pokal auf
            for (const lid in wer) {
                ap[lid] = Math.min(wer[lid].length, n[lid] || 0);
                const frei = wer[lid].length - ap[lid];
                if (!frei || !this.leagues[lid]) continue;
                // Beide Runden laufen überall gleichzeitig: wer schon in einem Feld steht (Nachbarstaffel derselben Gruppe), fehlt im nächsten –
                // sonst gewinnt ein Verein zwei Finals und ein Platz bleibt leer
                const weg = Object.keys(ziel).concat(A.sonder.flatMap(x => x.kand.map(c => c.id))).map(id => this.teams[id]);
                A.sonder.push(Object.assign(this._sonderFeld(lid, frei, A, weg, darf), { ausl: wer[lid], ap: ap[lid] }));
            }
        } finally { this._zwangJetzt = vorher; }
        A.sonderPlan = { y: this.getFormattedSeason(), wer: this._sonderWer(wer), ziel, ap };
    },
    // Teilnehmer und erste Paarungen. darf(t, Ebene) optional: Reserve-Sperre mit Ebenen der nächsten Saison (_sonderPlanen).
    _sonderFeld: function(lid, k, A, ausgenommen, darf) {
        darf = darf || ((t, l) => this._darfAufsteigen(t, l) && !this._hoehereMannschaften(t, true).some(h => !h.leagueId));   // nachgespielt: ligalose Erste sperrt ebenso
        const RUNDEN = (A && A.rounds) || [];
        const raus = new Set((ausgenommen || []).map(t => t.id)), zl = this._zwangLigalos || new Set();
        const lvl = (this.leagues[lid] || {}).level || 99;   // Reserve-Sperre wie überall: nie neben/über die Erste (_darfAufsteigen)
        // Heimat fest (Nutzer 14.11.2026: „fixe Regionen wie Hannover dürfen nicht zur Not zu Lüneburg“): Kandidat ist nur, wessen
        // Heimatliga (resolveHomeLeagueId) lid selbst ist oder darüber liegt. Das trifft die ausgelosten Staffeln (Berlin: Heimat
        // Berlin-Liga → Staffel 1 und 2), nie eine Nachbarliga mit eigener Region (Lüneburg, Sachsen, Brandenburg …).
        // Dazu die dynamischen Staffelgruppen (Nutzer 14.11.2026: „was die Ligen untereinander können, sollten auch die Nachrücker
        // dürfen“): Bayern, Rheinland, Saarland, Westfalen, Niederrhein, Mittelrhein, Hamburg, Schleswig/Holstein (_dynGruppen) und
        // Berlin 1/2 (rebalanceBerlin) teilen sich das Feld.
        const gruppe = new Set([lid]);
        this._dynGruppen().concat([[['7-8', '7-9']]]).forEach(([ids]) => { if (ids.includes(lid)) ids.forEach(x => gruppe.add(x)); });
        const ueber = new Set(); gruppe.forEach(s => { for (let x = s, g = 0; x && g < 12; x = this.UP_MAP[x], g++) ueber.add(x); });
        const kand = Object.values(this.teams).filter(t => !t.leagueId && !raus.has(t.id) && !zl.has(t.id) && darf(t, lvl)
            && ueber.has(this.resolveHomeLeagueId(t)));
        const nb = kand.some(t => this.amateurTargetLeagueId(t) !== lid);   // Kandidaten aus der Nachbarstaffel der Gruppe dabei
        const grund = t => {   // letzte Partie im Amateurpokal = Ausscheidungsspiel
            let g = null;
            RUNDEN.forEach((rd, i) => (rd.matches || []).forEach(m => {
                if (m.winnerId == null || (m.hId !== t.id && m.aId !== t.id)) return;
                const heim = m.hId === t.id;
                g = { r: i, g: heim ? m.aId : m.hId, e: heim ? [m.hGoals, m.aGoals] : [m.aGoals, m.hGoals], x: m.penalties ? 'ie' : m.nv ? 'nv' : '' };
            }));
            return g;
        };
        const feld = kand.map(t => { const g = grund(t); return { t, g, tiefe: g ? g.r : -1,
                knapp: !g ? -99 : g.x === 'ie' ? 1 : -Math.abs((g.e[0] || 0) - (g.e[1] || 0)), los: this._strafeZahl(t.id, 'sonderLos') }; })
            .sort((a, b) => b.tiefe - a.tiefe || b.knapp - a.knapp || a.los - b.los)
            .slice(0, Math.max(4, k));
        const n = feld.length, ids = feld.map(b => b.t.id);
        const out = { lid, frei: k, nb: nb || undefined, spiele: [], auf: [],
            kand: feld.map(b => Object.assign({ id: b.t.id }, b.g ? { r: (RUNDEN[b.g.r] || {}).name || '', g: b.g.g, e: b.g.e.join(':'), x: b.g.x || undefined } : {})) };
        const spiel = (r, h, a) => out.spiele.push(this._sonderSpiel(r, h, a));
        if (k >= n) out.auf = ids.slice();
        else if (k === 1) {
            if (n === 2) spiel('Finale', ids[0], ids[1]);
            else if (n === 3) spiel('Halbfinale', ids[1], ids[2]);
            else { spiel('Halbfinale', ids[0], ids[3]); spiel('Halbfinale', ids[1], ids[2]); }
        } else {
            const L = n - k, direkt = n - 2 * L, rest = ids.slice(direkt);
            out.auf = ids.slice(0, direkt);
            for (let i = 0; i < L; i++) spiel(L === 1 ? 'Finale' : 'Halbfinale', rest[i], rest[rest.length - 1 - i]);
        }
        return out;
    },

    // Deterministischer PRNG (mulberry32) – fester Spielplan über Reloads.
    _mulberry32: function(seed) {
        let a = seed >>> 0;
        return function() {
            a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    },
    // RNG aus seasonSeed; fehlt der Seed (frisch/Altsave), wird einmal einer erzeugt.
    _rng: function() {
        if (this.seasonSeed == null) this.seasonSeed = (Math.random() * 0xFFFFFFFF) >>> 0;
        return this._mulberry32(this.seasonSeed);
    },

    // Eine Hinrunde (vollständiges Round-Robin) als Spieltag-Liste: Berger-Paarungen + Greedy-H/A.
    // Gibt Array von Spieltagen, jeder = Array von {hId,aId,lid}. (n-1 Spieltage bei n Teams inkl. Freilos.)
    _buildRoundRobin: function(teams, lid) {
        const arr = [...teams];
        if (arr.length % 2 !== 0) arr.push(null);          // Freilos bei ungerader Anzahl
        const n = arr.length;
        const halfPairs = [];
        for (let r = 0; r < n - 1; r++) {
            const roundPairs = [];
            const rot = [arr[0]];
            for (let k = 1; k < n; k++) rot.push(arr[1 + ((r + k - 1) % (n - 1))]);
            for (let k = 0; k < n / 2; k++) {
                const t1 = rot[k], t2 = rot[n - 1 - k];
                if (t1 && t2) roundPairs.push([t1, t2, k]);
            }
            halfPairs.push(roundPairs);
        }
        const lastWasHome = {}, homeGames = {};
        return halfPairs.map(roundPairs => roundPairs.map(([t1, t2, k]) => {
            const p1 = lastWasHome[t1.id] === false ? 2 : lastWasHome[t1.id] === undefined ? 1 : 0;
            const p2 = lastWasHome[t2.id] === false ? 2 : lastWasHome[t2.id] === undefined ? 1 : 0;
            let h, a;
            if (p1 !== p2) { [h, a] = p1 > p2 ? [t1, t2] : [t2, t1]; }
            else if (p1 === 1) { [h, a] = k % 2 === 0 ? [t1, t2] : [t2, t1]; }
            else {
                const hc1 = homeGames[t1.id] || 0, hc2 = homeGames[t2.id] || 0;
                if (hc1 !== hc2) [h, a] = hc1 < hc2 ? [t1, t2] : [t2, t1];
                else [h, a] = k % 2 === 0 ? [t1, t2] : [t2, t1];
            }
            lastWasHome[h.id] = true; lastWasHome[a.id] = false;
            homeGames[h.id] = (homeGames[h.id] || 0) + 1;
            return { hId: h.id, aId: a.id, lid };
        }));
    },

    generateSchedule: function() {
        this.schedule = {};
        const rng = this._rng(); // deterministisch: gleicher Seed → gleicher Spielplan
        // Vorlauf: Spieltage je Round-Robin (n-1) und Hin+Rück-Basis je Liga; Zielwert = größte Liga
        const info = {}, byL = this._teamsJeLiga();
        Object.keys(this.leagues).forEach(lid => {
            const cnt = (byL[lid] || []).length;
            if (cnt < 2) return;
            const n = cnt % 2 ? cnt + 1 : cnt;
            info[lid] = { mdPerRound: n - 1 };
        });
        const targetMd = 34;     // Zielband ~30–38 (typische Vollsaison); Rumpf-Ligen runden dahin auf
        let maxMd = 0;
        const runden = {};
        Object.keys(this.leagues).forEach(lid => {
            const inf = info[lid]; if (!inf) return;
            const teams = (byL[lid] || []).slice();
            for (let i = teams.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [teams[i], teams[j]] = [teams[j], teams[i]]; }
            const firstHalf = this._buildRoundRobin(teams, lid);                          // Hinrunde
            const secondHalf = firstHalf.map(r => r.map(m => ({ hId: m.aId, aId: m.hId, lid }))); // Rückrunde (Heimrecht getauscht)
            // FIKTION: Rumpf-Ligen bekommen mehr vollständige Round-Robins, damit ihre Spieltagzahl ~ an die
            // großen Ligen kommt; dynamisch je Saison (Teamzahl), immer ganze Runden → jeder gegen jeden gleich oft.
            const numRounds = Math.min(6, Math.max(2, Math.round(targetMd / inf.mdPerRound)));
            const allRounds = [];
            for (let r = 0; r < numRounds; r++) allRounds.push(...(r % 2 === 0 ? firstHalf : secondHalf));
            this.leagues[lid].seasonLength = allRounds.length;
            runden[lid] = allRounds;
            if (allRounds.length > maxMd) maxMd = allRounds.length;
        });
        this.kalender = null;
        if (this.kalV >= 1) { this._kalenderVerteilen(runden); return; }
        // Gleichschritt (Altstand bis Saisonende): Spieltag md jeder Liga = Runde md
        Object.entries(runden).forEach(([lid, allRounds]) => {
            for (let md = 1; md <= allRounds.length; md++) {
                if (!this.schedule[md]) this.schedule[md] = [];
                this.schedule[md].push(...allRounds[md - 1]);
            }
        });
        if (maxMd > 0) this.totalMatchdays = maxMd;
    },

    // Kalender: jede Liga spielt an ihren eigenen Terminen. Eine Runde (currentMatchday) ist ein Termin;
    // es gibt nur Termine, an denen irgendetwas gespielt wird. schedule[t] traegt je Spiel den Liga-Spieltag md.
    _kalenderVerteilen: function(runden) {
        const y = this.startYear + this.currentSeasonOffset, plaene = {};
        Object.entries(runden).forEach(([lid, r]) => { plaene[lid] = this.kalenderPlan(lid, r.length, y, (this.leagues[lid] || {}).level || 8); });
        const pokal = this.pokalTermine(y), ama = this.amateurTermine(y);
        const alle = new Set(pokal.concat(ama));
        Object.values(plaene).forEach(pl => pl.forEach(a => alle.add(a)));
        const rele = this.kalV >= 2 ? this._releTermine(plaene) : [];
        const rundenT = this._rundenTermine(plaene);
        rele.concat(rundenT).forEach(r => r.d.forEach(a => alle.add(a)));
        // Spielausfälle: im Frühjahr jeden Mittwoch einen Termin anbieten – dort werden in echt die Winterabsagen nachgeholt
        if (this.kalV >= 3) for (let d = this._kAb(y + 1, 3, 8, 3); d <= this._kd(y + 1, 5, 15); d = this._kPlus(d, 7)) alle.add(this._kIso(d));
        // Mittwoche der zweiten Januarhälfte: nur dort lässt sich ein abgesagtes DFB-Pokal-Achtelfinale vor dem Viertelfinale nachholen (in echt
        // 19.01.2011). Erst ab neuen Saisons (kalV 5), sonst verschöben sich die Termine einer laufenden
        if (this.kalV >= 5) for (let d = this._kAb(y + 1, 1, 15, 3); this._kIso(d) < pokal[3]; d = this._kPlus(d, 7)) alle.add(this._kIso(d));
        // Sonder-Relegation: Halbfinale und Finale an den zwei Samstagen nach allem anderen. Immer die letzten beiden Termine – deshalb
        // verschiebt sich in einer laufenden Saison (Altstand) kein früherer Termin.
        const letzter = [...alle].sort().pop();
        let sa = this._kPlus(new Date(letzter + 'T12:00:00'), 2); while (sa.getDay() !== 6) sa = this._kPlus(sa, 1);
        // Das Spieljahr endet am 30.06.: fiele der zweite Samstag in den Juli (späte Relegationsrunden der Ebene 7), ist das Finale am Mittwoch
        const sonder = [this._kIso(sa), this._kIso(this._kPlus(sa, this._kIso(this._kPlus(sa, 7)).slice(5) >= '07-01' ? 4 : 7))];
        sonder.forEach(a => alle.add(a));
        const slots = [...alle].sort(), idx = {};
        slots.forEach((a, i) => { idx[a] = i + 1; this.schedule[i + 1] = []; });
        const liga = {};
        Object.entries(runden).forEach(([lid, r]) => {
            liga[lid] = plaene[lid].map(a => idx[a]);
            r.forEach((matches, k) => this.schedule[liga[lid][k]].push(...matches.map(m => ({ ...m, md: k + 1 }))));
        });
        const winter = slots.findIndex(a => a >= `${y + 1}-01-01`) + 1 || Math.ceil(slots.length / 2);
        this.kalender = { y, slots, liga, pokal: pokal.map(a => idx[a]), ama: ama.map(a => idx[a]), winter, sonder: sonder.map(a => idx[a]),
            rele: rele.map(r => ({ k: r.k, l: r.l, t: r.d.map(a => idx[a]) })), runden: rundenT.map(r => ({ k: r.k, l: r.l, t: r.d.map(a => idx[a]) })) };
        this.totalMatchdays = slots.length;
        if (this.kalV >= 3) this._ausfaellePlanen();
    },

    // ── Spielausfälle und Nachholspiele (Nutzer 27.12.2026, gemessen in docs/SPIELAUSFALL.md, Prüfung tools/spielausfall_check.cjs) ──
    // Der Spielplan entsteht nach jedem Laden neu aus dem Seed; deshalb wird das Wetter der ganzen Saison hier mitgewürfelt (eigener
    // Zufall aus demselben Seed) – nichts zu speichern, „rückgängig“ und Neuladen liefern dieselben Absagen. Die Oberfläche zeigt eine
    // Absage erst, wenn ihr Termin da ist (ligaAusfaelle, ligaNachTermine).
    // Anteil ausgefallener Spiele in % je Wetterregion: August … Dezember, Januar … Mai (Ebene 5–8, vier echte Saisons; Januar geschätzt)
    _AUSFALL_PROZENT: {
        nord:   [4.3, 3.6, 8.2, 17.6, 21.9, 26, 31.0, 12.3, 5.2, 1.1],
        ost:    [2.9, 3.4, 2.8, 8.0, 19.7, 22, 24.1, 5.8, 3.3, 1.4],
        west:   [1.7, 1.2, 2.0, 4.4, 10.7, 9, 6.9, 2.9, 1.2, 0.7],
        hessen: [6.6, 4.5, 5.0, 13.1, 20.0, 25, 30.0, 6.3, 4.5, 0.8],
        rps:    [2.8, 2.8, 1.8, 5.8, 20.8, 13, 4.5, 2.1, 2.1, 0.8],
        bawue:  [3.5, 1.3, 1.2, 4.6, 7.5, 12, 16.1, 1.3, 1.8, 1.0],
        bayern: [4.2, 2.2, 3.2, 13.2, 18.8, 20, 19.8, 5.4, 2.5, 0.3]
    },
    // Innerhalb des Monats (vier Saisons gleichgerichtet): November bis zum 13. ruhig, danach viel; Februar bis zum 24. viel, danach wenig.
    // Monat → [letzter Tag der ersten Hälfte, Faktor bis dahin, Faktor danach]; ab kalV 4
    _AUSFALL_HALB: { 3: [13, 0.42, 1.65], 6: [24, 1.2, 0.64] },
    // Sockel: bis zu diesem Anteil verlegen sich Vereine ohne Wetter (Spätsommer-Niveau), einzeln und unabhängig
    _AUSFALL_SOCKEL: { nord: 3.6, ost: 2.9, west: 1.2, hessen: 4.5, rps: 1.8, bawue: 1.2, bayern: 2.2 },
    // Rasenheizung und Pflicht zum Winterrasen: Ebene 1–3 trifft das Wetter kaum, abgesprochene Verlegungen gibt es dort nicht
    _AUSFALL_PROFI: { 1: 0.03, 2: 0.03, 3: 0.08 },
    _wetterRegion: function(t) {
        const g = GAME_DATA.teams[t.id], R = (g && g.regions) || t.regions || [], hat = x => R.includes(x);
        return hat('Norddeutscher Fußball-Verband') ? 'nord' : hat('Nordostdeutscher Fußballverband') ? 'ost' : hat('Westdeutscher Fußballverband') ? 'west'
            : hat('Bayern') ? 'bayern' : hat('Hessen') ? 'hessen' : hat('Baden-Württemberg') ? 'bawue' : 'rps';
    },
    // Wetterstärke je Region und Termin (Mittel 1): meist fast nichts, selten eine Welle, die eine ganze Region lahmlegt. Nachbarregionen
    // hängen zusammen (bundesweiter Anteil), aufeinanderfolgende Termine auch (gefrorener Boden bleibt), manche Winter sind härter.
    // streu 1,0 ab kalV 4: 1,55 gab zu viele Totalausfälle und zu wenige mittlere Wellen (10–50 %); Saisons mit kalV 3 behalten ihren Plan.
    _WETTER: { streu: 1.0, bund: 0.55, dauer: 0.35, winter: 0.35 },
    _wetterWerte: function() { return this.kalV >= 4 ? this._WETTER : { ...this._WETTER, streu: 1.55 }; },
    _wetterLage: function(rng, termine) {
        const W = this._wetterWerte(), gauss = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
        const reg = Object.keys(this._AUSFALL_PROZENT), alt = {}, out = [];
        const jahr = Math.exp(W.winter * gauss() - W.winter * W.winter / 2);
        for (let i = 0; i < termine; i++) {
            const bund = gauss(), o = {};
            reg.forEach(k => {
                const neu = Math.sqrt(W.bund) * bund + Math.sqrt(1 - W.bund) * gauss();
                const z = alt[k] == null ? neu : W.dauer * alt[k] + Math.sqrt(1 - W.dauer * W.dauer) * neu;
                alt[k] = z;
                o[k] = jahr * Math.exp(W.streu * z - W.streu * W.streu / 2);
            });
            out.push(o);
        }
        return out;
    },
    // Mehr als 97 % eines Termins fallen nie aus; diese Kappung starker Wellen senkt den Mittelwert. Der Faktor gleicht das aus, damit der
    // gemessene Monatsanteil w (0–1) im Schnitt wieder herauskommt (Halbierungssuche über die Verteilung von _wetterLage).
    _wetterFaktor: function(w) {
        const C = this._wfCache = this._wfCache || {}, W = this._wetterWerte(), k = W.streu + '|' + w.toFixed(4);
        if (C[k]) return C[k];
        const s2 = W.streu * W.streu + W.winter * W.winter, sg = Math.sqrt(s2);
        const mittel = c => { let a = 0, n = 0; for (let z = -5; z <= 5; z += 0.1) { const g = Math.exp(-z * z / 2); n += g; a += g * Math.min(0.97, w * c * Math.exp(sg * z - s2 / 2)); } return a / n; };
        let lo = 1, hi = 6;
        for (let i = 0; i < 25; i++) { const c = (lo + hi) / 2; if (mittel(c) < w) lo = c; else hi = c; }
        return C[k] = (lo + hi) / 2;
    },
    _ausfaellePlanen: function() {
        const K = this.kalender, S = this.schedule, tage = K.slots.map(a => new Date(a + 'T12:00:00'));
        const rng = this._mulberry32(((this.seasonSeed >>> 0) ^ 0x5EED0A11) >>> 0), wetter = this._wetterLage(rng, K.slots.length);
        K.ausfall = {}; K.nach = {}; K.nachLiga = {}; K.wetter = wetter;
        const belegt = {}, region = {};
        K.slots.forEach((_, i) => (S[i + 1] || []).forEach(m => { (belegt[m.hId] = belegt[m.hId] || new Set()).add(i + 1); (belegt[m.aId] = belegt[m.aId] || new Set()).add(i + 1); }));
        // Nachholtermine: nicht an Relegations- und Sonderterminen, Ebene 1–4 auch nicht an DFB-Pokaltagen (darunter ist fast niemand mehr
        // dabei), nicht in der Winterpause. An Amateurpokaltagen spielen die Ligen ohnehin.
        const zu = new Set([].concat(K.sonder, ...K.rele.concat(K.runden || []).map(x => x.t))), dfb = new Set(K.pokal);
        const pause = (t, lv) => { const a = K.slots[t - 1].slice(5); return lv <= 3 ? (a >= '12-22' || a <= '01-10') : (a >= '12-15' || a <= '02-08'); };
        // Tage bis zum Nachholtermin: gemessene Zehntel (Median 51, Hälfte 25–115)
        const Q = [7, 11, 20, 28, 39, 51, 75, 103, 126, 150, 200];
        const frist = () => { const x = rng() * 10, i = Math.floor(x); return Q[i] + (Q[i + 1] - Q[i]) * (x - i); };
        for (let t = 1; t <= K.slots.length; t++) {
            const mon = (tage[t - 1].getMonth() + 5) % 12;   // August = 0 … Mai = 9
            if (mon > 9) continue;                           // Juni/Juli: nur Saisonrand
            const bleibt = [];
            (S[t] || []).forEach(m => {
                const L = K.liga[m.lid], lv = (this.leagues[m.lid] || {}).level || 8, wuerfel = rng(), w2 = rng();
                if (t >= L[L.length - 2]) { bleibt.push(m); return; }   // die letzten beiden Spieltage laufen zeitgleich
                const rg = region[m.hId] || (region[m.hId] = this._wetterRegion(this.teams[m.hId] || { id: m.hId }));
                const A = this._ausfallAnteil(t, rg), profi = this._AUSFALL_PROFI[lv], eb = this.kalV >= 5 && this._AUSFALL_EBENE[lv] || [1, 1];   // je Ebene ab kalV 5
                const g = wuerfel < Math.min(0.97, A.wetter * eb[0]) * (profi || 1) ? 'wetter' : (!profi && !m.nh && w2 < A.sockel * eb[1]) ? 'verlegt' : null;
                if (!g) { bleibt.push(m); return; }
                const ziel = +tage[t - 1] + frist() * 864e5, frei = [];
                for (let x = t + 1; x < L[L.length - 1]; x++) {
                    if (zu.has(x) || (lv <= 4 && dfb.has(x)) || pause(x, lv) || belegt[m.hId].has(x) || belegt[m.aId].has(x) || (tage[x - 1] - tage[t - 1]) < 6 * 864e5) continue;
                    frei.push(x);
                }
                if (!frei.length) { bleibt.push(m); return; }           // kein freier Termin mehr: es wird gespielt
                const n = frei.find(x => +tage[x - 1] >= ziel) || frei[frei.length - 1];
                belegt[m.hId].delete(t); belegt[m.aId].delete(t); belegt[m.hId].add(n); belegt[m.aId].add(n);
                const md = m.md;
                (K.ausfall[t] = K.ausfall[t] || []).push({ lid: m.lid, hId: m.hId, aId: m.aId, md, g, n, ...(m.nh ? { nh: 1 } : {}) });
                S[n].push({ hId: m.hId, aId: m.aId, lid: m.lid, md, nh: t });
            });
            S[t] = bleibt;
            bleibt.forEach(m => {
                if (!m.nh) return;
                (K.nach[t] = K.nach[t] || {})[m.hId + '|' + m.aId] = m.md;
                const N = K.nachLiga[m.lid] = K.nachLiga[m.lid] || {};
                N[t] = Math.min(N[t] || Infinity, m.nh);                 // ab Termin m.nh bekannt
            });
        }
    },
    // Ausfallanteile (0–1) einer Wetterregion an Termin t: { wetter, sockel }; Juni/Juli null. Gemeinsam für Liga und Pokale
    _ausfallAnteil: function(t, rg) {
        const K = this.kalender, d = new Date(K.slots[t - 1] + 'T12:00:00'), mon = (d.getMonth() + 5) % 12;
        if (mon > 9) return null;
        const H = this.kalV >= 4 && this._AUSFALL_HALB[mon], halb = H ? (d.getDate() <= H[0] ? H[1] : H[2]) : 1;
        const p = this._AUSFALL_PROZENT[rg][mon] * halb, sockel = Math.min(p, this._AUSFALL_SOCKEL[rg]), w = (p - sockel) / 100;
        return { wetter: w > 0 ? Math.min(0.97, w * this._wetterFaktor(w) * K.wetter[t - 1][rg]) : 0, sockel: sockel / 100 };
    },
    // ── Ausfälle in DFB-Pokal und Amateurpokal (Nutzer 28.12.2026, Messung docs/SPIELAUSFALL.md, Prüfung tools/pokal_ausfall_check.cjs) ──
    // Es zählt immer der Platz, auf dem gespielt wird. Dasselbe Wetter wie in der Liga (kalender.wetter). Entschieden wird am Termin selbst
    // (_cupAbsagen), fest je Spielstand/Paarung/Termin; das Spiel trägt vl = [{ t: abgesagter Termin, n: neuer Termin, g, a, b: Daten }].
    // Faktor je Ebene, gemessen in derselben Region und Woche: Ligaspiele (ab kalV 5) und Amateurpokal, dort vertreten Ligalose die Ebene unter ihrer Heimat-Bodenliga
    // [Wetter, Absprache]: schlechtes Wetter trifft alle fast gleich, abgesprochen verlegt wird unten viel öfter
    _AUSFALL_EBENE: { 5: [0.91, 0.75], 6: [0.92, 0.73], 7: [1.02, 1.05], 8: [1.24, 1.39] },
    // DFB-Pokal: Anteil der Gastgeber, die in ein größeres Stadion umziehen, nach Plätzen im eigenen (< 4.000, < 7.000, mehr); 16 Saisons
    _POKAL_UMZUG: { 3: [0.03, 0.03, 0.03], 4: [0.36, 0.17, 0.06], 5: [0.83, 0.35, 0.15], 6: [0.95, 0.75, 0.55] },   // 6: 10 von 12 Gastgebern
    // Spielort einer DFB-Pokal-Partie: null = eigener Platz bzw. Finale, sonst { stad, ort, id (Verein, dem das Stadion gehört) }. Fest je Saison
    pokalOrt: function(ri, m) {
        if (m.ort) return m.ort;
        const t = this.teams[m.hId], lv = t && (this.leagues[t.leagueId] || {}).level || 9, U = this._POKAL_UMZUG[Math.min(lv, 6)];
        if (!U || ri === 5 || !this._kalAktiv() || !this.kalender.wetter) return null;
        const C = this.kalender.orte = this.kalender.orte || {}, key = m.hId + '|' + this.saveId;
        if (C[key] !== undefined) return C[key];
        const kap = x => Math.max(0, ...(x || []).map(v => v.kapazitaet || 0)), g = GAME_DATA.teams[m.hId] || {}, eigen = kap(g.venues);
        if (g.lat == null || this._strafeZahl(m.hId, 'pokalOrt') >= U[eigen < 4000 ? 0 : eigen < 7000 ? 1 : 2]) return C[key] = null;
        // eines der drei nächsten Stadien ab 10.000 Plätzen, dessen Verein höchstens Ebene 5 spielt (in echt 31 von 51 Umzügen)
        const nah = [], cos = Math.cos(g.lat * Math.PI / 180);
        Object.values(this.teams).forEach(x => {
            if (x.id === m.hId || ((this.leagues[x.leagueId] || {}).level || 9) > 5) return;
            ((GAME_DATA.teams[x.id] || {}).venues || []).forEach(v => { if (v.kapazitaet >= 10000 && v.kapazitaet > eigen && v.lat != null)
                nah.push({ stad: v.stadName, ort: v.gem || v.ort, id: x.id, lv: this.leagues[x.leagueId].level, d: Math.hypot((v.lat - g.lat) * 111.2, (v.lon - g.lon) * 111.2 * cos) }); });
        });
        // dasselbe Stadion mehrerer Vereine: der höchste zählt (er pflegt den Platz)
        const drei = [];
        nah.sort((a, b) => Math.round(a.d * 2) - Math.round(b.d * 2) || a.lv - b.lv).forEach(v => { if (drei.length < 3 && v.d > 0.3 && !drei.some(w => Math.abs(w.d - v.d) < 0.5)) drei.push(v); });
        const z = this._strafeZahl(m.hId, 'pokalStadion'), v = drei[z < 0.6 ? 0 : z < 0.85 ? 1 : 2] || drei[0];
        return C[key] = v && v.d <= 100 ? { stad: v.stad, ort: v.ort, id: v.id } : null;
    },
    // Termin einer Pokalpartie: der Rundentermin oder der letzte Nachholtermin
    _cupTermin: function(r, m) { return m.vl && m.vl.length ? m.vl[m.vl.length - 1].n : r.matchday; },
    // Fällt die Partie an Termin t aus? → 'wetter' | 'verlegt' | null
    _cupFaelltAus: function(art, ri, m, t) {
        const h = this.teams[m.hId]; if (!h) return null;
        const wurf = this._mulberry32((this.seasonSeed ^ Math.floor(this._strafeZahl(m.hId + '>' + m.aId, 'ausfall' + art + t) * 4294967296)) >>> 0), x = wurf(), y = wurf();
        if (art === 'dfb') {
            if (ri === 5) return null;                                                  // Finale in Berlin
            const o = this.pokalOrt(ri, m), platz = this.teams[o ? o.id : m.hId] || h, A = this._ausfallAnteil(t, this._wetterRegion(platz));
            // Stadien der Bundesligen haben Rasenheizung. Darunter, auch in der 3. Liga, 45 % des Amateurwetters (der DFB nimmt den Platz ab):
            // ergibt gut 4 Absagen in 16 Saisons wie in echt (Offenbach, Koblenz, Lotte, Saarbrücken)
            // Abgesprochene Verlegungen gibt es im DFB-Pokal nicht
            const lv = (this.leagues[platz.leagueId] || {}).level || 9;
            return A && x < A.wetter * (lv <= 2 ? this._AUSFALL_PROFI[lv] : 0.45) ? 'wetter' : null;
        }
        const A = this._ausfallAnteil(t, this._wetterRegion(h)); if (!A) return null;
        const f = this._AUSFALL_EBENE[Math.min(8, ((this.leagues[this.homeFloorLeagueId(h)] || {}).level || 7) + 1)] || [1, 1];
        return x < Math.min(0.97, A.wetter * f[0]) ? 'wetter' : !m.vl && y < A.sockel * f[1] ? 'verlegt' : null;
    },
    // Nachholtermin vor der nächsten Runde: beide Vereine frei, nicht in der Winterpause, DFB-Pokal nur mittwochs. null = es wird gespielt
    _cupNachTermin: function(art, ri, m, t) {
        const K = this.kalender, T = art === 'dfb' ? K.pokal : K.ama, bis = ri + 1 < T.length ? T[ri + 1] : K.sonder[0] - 1, tag = x => +new Date(K.slots[x - 1] + 'T12:00:00') / 864e5;
        const ligalos = id => !(this.teams[id] || {}).leagueId, z = this._strafeZahl(m.hId + '>' + m.aId, 'nach' + art + t);
        const spielt = x => (this.schedule[x] || []).some(s => s.hId === m.hId || s.aId === m.hId || s.hId === m.aId || s.aId === m.aId)
            || (ligalos(m.hId) || ligalos(m.aId)) && (art === 'dfb' ? K.ama : K.pokal).includes(x);
        const frei = [];
        for (let x = t + 1; x < bis; x++) {
            const a = K.slots[x - 1].slice(5), mitte = this._terminMitte(x);
            if (tag(x) - tag(t) < 4 || (art === 'dfb' ? !mitte || a >= '12-22' || a <= '01-10' : a >= '12-15' || a <= '02-08') || spielt(x)) continue;
            frei.push(x);
        }
        // DFB-Pokal in echt 14 bis 35 Tage später, Amateure 7 bis 50; ist bis dahin nichts frei, der letzte mögliche Termin
        const ziel = tag(t) + (art === 'dfb' ? 14 + z * 21 : 7 + z * 43);
        return frei.find(x => tag(x) >= ziel) || frei[frei.length - 1] || null;
    },
    // Am Termin t: Partien absagen, deren Platz unbespielbar ist oder die verlegt werden (beide Pokale)
    _cupAbsagen: function(t) {
        if (!this._kalAktiv() || !this.kalender.wetter) return;
        [['dfb', this.pokal], ['ama', this.amateurpokal]].forEach(([art, P]) => P && P.rounds.forEach((r, ri) => {
            if (r.played) return;
            r.matches.forEach(m => {
                if (m.winnerId || this._cupTermin(r, m) !== t) return;
                if (art === 'dfb') { const o = this.pokalOrt(ri, m); if (o) m.ort = o; }
                const g = this._cupFaelltAus(art, ri, m, t), n = g && this._cupNachTermin(art, ri, m, t);
                if (n) (m.vl = m.vl || []).push({ t, n, g, a: this.kalender.slots[t - 1], b: this.kalender.slots[n - 1] });
            });
        }));
    },
    // Runde des DFB-/Amateurpokals mit Partien an Termin md (Rundentermin oder Nachholspiel), sonst -1
    _cupRunde: function(P, md) { return P ? P.rounds.findIndex(r => !r.played && r.matches.some(m => !m.winnerId && this._cupTermin(r, m) === md)) : -1; },
    // Pokalrunden auf den Stand nach Termin md zurückrollen: Ergebnisse und Absagen danach verschwinden
    _cupZurueck: function(rounds, md) {
        rounds.forEach(r => {
            let weg = r.matchday > md;
            r.matches.forEach(m => {
                const t = this._cupTermin(r, m);
                if (m.vl) { m.vl = m.vl.filter(v => v.t <= md); if (!m.vl.length) delete m.vl; }
                if (t <= md) return;
                if (m.winnerId) weg = true;
                m.hGoals = null; m.aGoals = null; m.winnerId = null; m.nv = false; m.penalties = false; m.pso = null;
            });
            if (r.played && weg) r.played = false;
        });
    },
    // Anstoß „Mi 20:30“ einer nachgeholten Partie (sonst null = Slot der Runde)
    _cupNachZeit: function(art, r, m) {
        if (!m.vl || !m.vl.length) return null;
        const d = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][(this.terminDatum(this._cupTermin(r, m)) || new Date()).getDay()];
        return d + ' ' + (art === 'dfb' ? '20:30' : d === 'Mi' ? '19:30' : '15:00');
    },
    // Abgesagte Spiele einer Liga an Termin t: [{hId, aId, md, g: wetter|verlegt, n: neuer Termin, nh?: war schon Nachholspiel}]
    ligaAusfaelle: function(lid, t) {
        return this._kalAktiv() && this.kalender.ausfall ? (this.kalender.ausfall[t] || []).filter(x => x.lid === lid) : [];
    },
    // Termine mit Nachholspielen einer Liga, soweit an Termin t bekannt (aufsteigend)
    ligaNachTermine: function(lid, t) {
        if (t == null) t = this.currentMatchday;
        const N = this._kalAktiv() && this.kalender.nachLiga && this.kalender.nachLiga[lid];
        return N ? Object.keys(N).map(Number).filter(x => N[x] <= t).sort((a, b) => a - b) : [];
    },
    // Stand einer Liga an Termin t als Spieltagszahl mit Nachkommastelle: 20 = nach dem 20. Spieltag, 20,004 = vier Termine später
    // (nach einem Nachholspiel). _standTermin ist die Umkehrung.
    _standMd: function(lid, t) {
        const L = this._kalAktiv() && this.kalender.liga[lid];
        if (!L) return t;
        const c = L.filter(x => x <= t).length;
        return c + (t - (c ? L[c - 1] : 0)) / 1000;
    },
    _standTermin: function(lid, md) {
        const L = this.kalender.liga[lid], c = Math.floor(md);
        return Math.min((c ? L[c - 1] : 0) + Math.round((md - c) * 1000), c < L.length ? L[c] - 1 : Infinity);
    },
    // Termin, an dem die Winter-Testspiele entstehen (Kalender: erster Termin im neuen Jahr; Gleichschritt: Spieltag 17)
    _winterSlot: function() { return this.kalender ? this.kalender.winter : 17; },
    // Kalender gehoert zur laufenden Saison? (nach "Saison loeschen" kann ein fremder Plan liegen)
    _kalAktiv: function() { const K = this.kalender; return !!(K && K.y === this.startYear + this.currentSeasonOffset); },
    // Gespielte Spieltage einer Liga bis einschliesslich Termin t (Standard: aktueller Termin)
    ligaMd: function(lid, t) {
        if (t == null) t = this.currentMatchday;
        if (!this._kalAktiv()) return Math.min(t, (this.leagues[lid] && this.leagues[lid].seasonLength) || t);
        const L = this.kalender.liga[lid];
        return L ? L.filter(x => x <= t).length : 0;
    },
    // Termin-Index, an dem Liga lid ihren Spieltag md spielt (null ohne Kalender)
    ligaTermin: function(lid, md) { return this._kalAktiv() && this.kalender.liga[lid] ? (this.kalender.liga[lid][md - 1] || null) : null; },
    // Naechster Termin > t, an dem die Liga spielt (null = Saison fuer sie beendet)
    ligaNaechsterTermin: function(lid, t) {
        if (t == null) t = this.currentMatchday;
        if (!this._kalAktiv()) return t < ((this.leagues[lid] && this.leagues[lid].seasonLength) || 0) ? t + 1 : null;
        const L = this.kalender.liga[lid] || [], a = L.find(x => x > t), b = this.ligaNachTermine(lid, t).find(x => x > t);
        return (a && b ? Math.min(a, b) : a || b) || null;
    },
    // Datum eines Termins (Date, 12 Uhr) oder null
    terminDatum: function(t) { return this._kalAktiv() && this.kalender.slots[t - 1] ? new Date(this.kalender.slots[t - 1] + 'T12:00:00') : null; },
    // Mittwochstermin = englische Woche
    _terminMitte: function(t) { const d = this.terminDatum(t); return !!(d && d.getDay() === 3); },
    // Eintrag fuer matchdayHistory; mit Kalender zusaetzlich k (Kennung) und a (Anker-Datum)
    _mdEintrag: function(t) {
        const e = { md: t, results: this.matchdayResults.slice() };
        if (this._kalAktiv()) { e.k = 1; e.a = this.kalender.slots[t - 1]; }
        return e;
    },

    // Virtuelle Ebene der ligalosen Vereine. BEWUSST eine einzige Basis für alle, unabhängig davon wie tief
    // die Heimat-Pyramide reicht: sonst läge ein Ligaloser unter einer Level-6-Bodenliga bei 39 und einer
    // unter einer Level-8-Bodenliga bei 19 – 20 Punkte Spreizung im gemeinsamen Amateurpokal. Die richtige
    // Kaskade stellt sich beim Aufstieg von selbst her (Stärke wird auf die Zielliga neu geankert).
    LIGALOS_BASE: 30,
    LIGALOS_SPREAD: 8,

    // Einmalige Erstvergabe für Vereine ohne Stärke (Backfill aus Altsaves) – OHNE die Drift aus
    // calculateStrengths, die sonst bei jedem Reload alle Stärken Richtung Basis zöge.
    _seedStrength: function(t) {
        if (t.strength != null) return;
        if (t.leagueId && this.leagues[t.leagueId]) t.strength = Math.min(99, 109 - this.leagues[t.leagueId].level * 10);
        else t.strength = Math.max(1, this.LIGALOS_BASE + Math.round((Math.random() * 2 - 1) * this.LIGALOS_SPREAD));
    },

    // Dauerhafte VEREINSGROESSE, einmal je Spielstand aus der Stadionkapazitaet abgeleitet.
    //
    // WARUM UEBERHAUPT: calculateStrengths zog Vereine IN einer Liga ohne jeden vereinseigenen
    // Anteil auf 109-10*ebene. Zwei Klubs, die lange in derselben Liga stehen, hatten damit exakt
    // dieselbe Staerke - es gab keine dauerhaft grossen und kleinen Vereine. Gemessene Folgen ueber
    // 30 Saisons (tools/liga_realismus.cjs, tools/serien_check.mjs):
    //     14 verschiedene Meister in 30 Saisons (real 8), laengste Titelserie 3 (real 11)
    //     Meister 62,4 Punkte statt ~72, Letzter 28,8 statt ~21, Abstand 33,6 statt ~51
    //     Ebene 1 hatte die ENGSTE Staerkespanne (13) - real ist die Bundesliga die ungleichste
    //     Siegserien ab 8 Spielen: 0,4 % statt real 4,2 %, laengste 8 statt 19
    // Die Ursache war eine einzige: in Liga 1 lagen zwei Vereine hoechstens 13 Punkte auseinander,
    // die Tagesform wuerfelt aber +-20. Der Zufall war dreimal so laut wie die Qualitaet.
    //
    // Bemerkenswert: fuer LIGALOSE Vereine stand dieselbe Ueberlegung schon in dieser Funktion
    // ("sonst waere der Pokal reine Lotterie ... So hat das Feld echte Favoriten"). Fuer
    // Ligavereine wurde sie nie gezogen.
    //
    // WOHER DIE GROESSE: team.venues[].kapazitaet aus game_data.js - 1228 von 1262 Vereinen haben
    // einen Wert. Das Stadion ist der ehrlichste verfuegbare Groessenmassstab und es sind DATEN,
    // keine gesetzte Rangliste. Dass Schalke und der HSV gross sind, obwohl sportlich gerade nicht,
    // ist gewollt: ein gefallener Riese soll Aufstiegsfavorit bleiben.
    //
    // WIE: Verhaeltnis zur MEDIAN-Kapazitaet der START-Ebene des Vereins, logarithmisch (Ebene 6
    // reicht von 500 bis 49.327 - linear wuerde ein einzelner Ausreisser alles sprengen) und
    // gekappt. Danach je Startebene auf Mittelwert 0 zentriert, damit sich das NIVEAU einer Liga
    // nicht verschiebt (daran haengt die gesamte Torkalibrierung) und nur die SPREIZUNG waechst.
    // Der Wert wird nicht gespeichert - er faellt aus game_data.js, ist also fuer jeden Spielstand
    // derselbe und ueberlebt jedes Format.
    _vereinsGroesse: function() {
        if (this._groesse) return this._groesse;
        const G = {}, proEbene = {};
        const kapOf = t => {
            const v = (t.venues || []).map(x => x && x.kapazitaet).filter(x => x > 0);
            return v.length ? Math.max.apply(null, v) : null;
        };
        const startLvl = t => {
            const L = GAME_DATA.leagues[t.leagueId];
            return L ? L.level : null;
        };
        // Median der Kapazitaet je Startebene
        Object.values(GAME_DATA.teams).forEach(t => {
            const lvl = startLvl(t), k = kapOf(t);
            if (lvl == null || k == null || t.isReserve) return;
            (proEbene[lvl] = proEbene[lvl] || []).push(k);
        });
        const median = {};
        for (const lvl in proEbene) {
            const v = proEbene[lvl].sort((a, b) => a - b);
            median[lvl] = v[Math.floor(v.length / 2)];
        }
        // Absolute Groesse je Verein (log2 der Kapazitaet) + log2-Median JE EBENE als Massstab.
        // Verglichen wird zur Laufzeit gegen die Ebene, in der der Verein GERADE spielt - nicht
        // gegen seine Startebene. Das ist der Unterschied zwischen "gross" und "gross fuer seine
        // Liga": ein Verein mit 10.500 Plaetzen ist gross in der Oberliga und winzig in der
        // Bundesliga. Gegen die Startebene gerechnet schleppte er den Bonus mit nach oben und
        // wurde zum Foerderband - Ebene 4/5 erreichten in 100 Saisons 13/5-mal die Bundesliga
        // statt 1/0. So dagegen schrumpft der Vorsprung mit jedem Aufstieg von selbst, und der
        // Verein bleibt auf der Ebene stehen, die zu seiner Groesse passt.
        // GETEILTE STADIEN: 55 Spielstaetten sind mehreren Vereinen zugeordnet - das Fritz-Walter-
        // Stadion etwa dem 1. FC Kaiserslautern (Ebene 2), dem VfR Kaiserslautern (Ebene 6) UND
        // der TSG Kaiserslautern (Ebene 8). Das ist ein Artefakt der Stadion-Zuordnung ueber den
        // ORT ("gleicher Ort ist nicht gleicher Verein", s. Wappen-/Stadion-Pipeline). Ohne diese
        // Regel waere ein Achtligist der groesste Verein der Republik. Die Kapazitaet zaehlt
        // deshalb nur fuer den Nutzer, der dort zu Spielbeginn am hoechsten spielt; alle anderen
        // bekommen kein Groessensignal (null = neutral). Reserven ohnehin nie.
        const proStadion = {};
        Object.values(GAME_DATA.teams).forEach(t => {
            const v = (t.venues || []).filter(x => x && x.kapazitaet > 0)
                                      .sort((a, b) => b.kapazitaet - a.kapazitaet)[0];
            if (!v || t.isReserve) return;
            // Koordinate gehört dazu: acht Paare hießen nur gleich („Jahnstadion“ in Dinklage und Schwalbach), 18 bis 444 km entfernt
            const k = [v.stadName || '', v.kapazitaet, v.lat, v.lon].join('|');
            const lvl = startLvl(t);
            if (lvl == null) return;
            if (!proStadion[k] || lvl < proStadion[k].lvl) proStadion[k] = { id: t.id, lvl: lvl };
        });
        const darf = {};
        Object.values(proStadion).forEach(x => { darf[x.id] = true; });

        Object.values(GAME_DATA.teams).forEach(t => {
            const k = kapOf(t);
            G[t.id] = (k == null || t.isReserve || !darf[t.id]) ? null : Math.log2(k);
        });
        G._median = {};
        for (const lvl in median) G._median[lvl] = Math.log2(median[lvl]);
        return (this._groesse = G);
    },

    // STANDORT: wie viele Menschen hat ein Verein fuer sich? log10(Einwohner der Gemeinde des Hauptstadions /
    // Zahl der ersten Mannschaften bis Ebene 6 in derselben Gemeinde). Gemeinde + Einwohner stehen je Spielstaette
    // in game_data.js (BKG VG250-EW, tools/stadion_gemeinden.py).
    // WARUM GERADE DIESE GROESSE (tools/standort_analyse.py, 777 erste Mannschaften Ebene 1-6, echte Liga 2025/26):
    //   - Gemeindegroesse sagt die Liga voraus, auch wenn man das Stadion herausrechnet (t ~ 7): ein Dorf hat es schwerer.
    //   - Berlin spielt 0,75 Ebenen tiefer, als 3,7 Mio. Einwohner erwarten liessen, Hamburg 0,37 - dort teilen sich
    //     30 Vereine EINE Gemeinde. Das Ruhrgebiet spielt genau so hoch, wie seine Staedte gross sind (+0,03): jede
    //     Stadt hat ihre eigenen Einwohner. Ein Umkreis-Konkurrenzwert erklaert darueber hinaus nichts.
    //   - Einwohner JE VEREIN der Gemeinde erklaert die Liga besser als die nackte Zahl und nimmt Hamburg ganz,
    //     Berlin zur Haelfte den Ausreisser.
    // Gezaehlt wird der Stand von game_data.js (Startaufstellung), damit der Wert zustandslos bleibt. Reserven und
    // Vereine ohne Einwohnerzahl: null = neutral.
    _standort: function() {
        if (this._ortCache) return this._ortCache;
        const haupt = t => (t.venues || []).filter(v => v && v.ew > 0 && v.ags)
                                           .sort((a, b) => (b.kapazitaet || 0) - (a.kapazitaet || 0))[0] || null;
        const lvlOf = t => { const L = GAME_DATA.leagues[t.leagueId]; return L ? L.level : null; };
        const n = {};
        Object.values(GAME_DATA.teams).forEach(t => {
            const v = haupt(t), l = lvlOf(t);
            if (v && !t.isReserve && l != null && l <= 6) n[v.ags] = (n[v.ags] || 0) + 1;
        });
        const O = {};
        Object.values(GAME_DATA.teams).forEach(t => {
            const v = haupt(t), l = lvlOf(t);
            if (!v || t.isReserve) { O[t.id] = null; return; }
            const zahl = (n[v.ags] || 0) + (l != null && l <= 6 ? 0 : 1);
            O[t.id] = Math.log10(Math.min(v.ew, this.STR_ORT_EW_MAX) / Math.max(1, zahl));
        });
        return (this._ortCache = O);
    },

    // AERA: gute und schlechte Jahrzehnte eines Vereins, Wert -1..+1. Gebaut wie die Form
    // (_form), nur ueber Saisons statt Spieltage, und ebenso ZUSTANDSLOS: eine Funktion aus
    // (saveId, Verein, Saison) - kein Byte im Spielstand, alte Staende laufen weiter.
    // WARUM: die Stadiongroesse allein ist ewig. Im 100-Saisons-Lauf stiegen Bayern, HSV,
    // Frankfurt, Dortmund, Schalke und Hertha NIE ab - genau die Rangliste der Stadien -, waehrend
    // echte Bundesliga-Vereine mit 10+ Saisons zu 5,1 % abstiegen (Engine 1,4 %). Daraus folgte der
    // Abstiegs-Flaschenhals: die Abstiegsplaetze blieben den Aufsteigern (57 % statt real 38 %).
    // Die Phase ist je Verein versetzt, damit nicht alle Aeren in derselben Saison kippen; die
    // saveId macht jeden Spielstand zu einer eigenen Geschichte.
    _aeraHash: function(id, k) {
        const sid = String(this.saveId || '');
        let h = 0x811C9DC5;
        for (let i = 0; i < sid.length; i++) h = Math.imul(h ^ sid.charCodeAt(i), 16777619) >>> 0;
        for (let i = 0; i < id.length; i++) h = (Math.imul(h ^ id.charCodeAt(i), 2654435761)) >>> 0;
        h = (h ^ Math.imul(k + 7, 0x9E3779B1)) >>> 0;
        h ^= h >>> 16; h = Math.imul(h, 0x85EBCA6B) >>> 0;
        h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35) >>> 0;
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    },
    _aera: function(id, saison) {
        const L = Math.max(1, this.STR_AERA_LEN);
        const x = saison + this._aeraHash(id, -1) * L;      // Phase je Verein versetzt
        const k = Math.floor(x / L), t = (x - k * L) / L;
        const a = this._aeraHash(id, k), b = this._aeraHash(id, k + 1);
        const w = t * t * (3 - 2 * t);
        return (a + (b - a) * w) * 2 - 1;
    },

    // KRISE: ein Verein verliert mehrere Jahre lang Substanz, auch ueber einen Abstieg hinweg (Doppel- und Mehrfachabstiege, docs/LIGABETRIEB.md).
    // Vorher kam jeder Absteiger als Favorit in die Liga darunter (10 Punkte je Ebene) und fiel fast nie weiter. Wen es trifft, haengt an der
    // eigenen Tabellenlage; ob er absteigt, entscheiden die Spiele. ZUSTANDSLOS aus Engine.history und _aeraHash wie _aera. Reserven haben ihren
    // eigenen Rueckhalt. -> {id: Punkte}, die calculateStrengths fuer die neue Saison abzieht, je Ebene auf Summe 0 (Ligniveau bleibt).
    // dran (Set, freiwillig): bekommt jeden Verein, der gerade in einer Krise steckt - auch wenn KRISE_BODEN dieses Jahr keinen Abzug mehr zulaesst.
    _krisen: function(dran) {
        const out = {};
        if (!this.KRISE_TIEFE) return out;
        const jetzt = this.startYear + (this.currentSeasonOffset || 0), [d0, d1] = this.KRISE_DAUER, H = {}, n = {};
        (this.history || []).forEach(e => { const y = parseInt(e.year, 10); if (e.teams && y < jetzt && y >= jetzt - d1 - 6) { H[y] = e.teams; n[y] = {}; Object.values(e.teams).forEach(r => { n[y][r.leagueId] = (n[y][r.leagueId] || 0) + 1; }); } });
        const ebene = (id, y) => { const r = y === jetzt ? this.teams[id] : H[y] && H[y][id], L = r && this.leagues[r.leagueId]; return L ? L.level : y === jetzt || H[y] ? 9 : null; };
        const platz = (id, y) => { const r = H[y] && H[y][id]; return r && r.rank ? r.rank / n[y][r.leagueId] : null; };
        const beginn = (id, y) => {   // Krise ab Saison y? -> hoechste Dauer, 0 = keine. Lage aus den Saisons davor
            const L = ebene(id, y), v = ebene(id, y - 1), a = platz(id, y - 1), b = platz(id, y - 2), P = this.KRISE_P;
            if (a == null || L > 8) return 0;
            let p = L > v ? P.ab : b == null ? P.mitte : a > 0.5 && b > 0.5 ? P.unten : a <= 0.34 && b <= 0.34 ? P.oben : P.mitte;
            for (let k = 2; k <= 5; k++) if ((ebene(id, y - k) || 0) >= Math.min(L, v) + 2) { p *= this.KRISE_KOMET; break; }
            const [fk, dm] = (L > v && this.KRISE_AB[L]) || [this.KRISE_EBENE[L] || 0, d1];
            return this._aeraHash(id, 5000 + y) < p * fk ? dm : 0;
        };
        const je = {};
        for (const id in this.teams) {
            const t = this.teams[id], lg = this.leagues[t.leagueId];
            if (!lg) continue;
            (je[lg.level] = je[lg.level] || []).push(id);
            if (t.isReserve) continue;
            for (let k = 0; k < d1; k++) if (k < d0 + Math.floor(this._aeraHash(id, 9000 + jetzt - k) * (d1 - d0 + 1)) && k < beginn(id, jetzt - k)) {
                const niv = 109 - lg.level * 10;
                if (dran) dran.add(id);
                out[id] = Math.min(this.KRISE_TIEFE, Math.max(0, (t.strength || niv) * 0.7 + niv * 0.3 - niv + this.KRISE_BODEN)); break; }
        }
        for (const lv in je) { const m = je[lv].reduce((s, id) => s + (out[id] || 0), 0) / je[lv].length; je[lv].forEach(id => { out[id] = (out[id] || 0) - m; }); }
        return out;
    },

    // TALFAHRT (Nutzer 31.12.2026, ersetzt die Anzeige „Krise“): der Stärkeabzug (Merker t.krise) allein genügt nicht, der Verein muss mindestens
    // TALFAHRT_AB Punkte unter dem EIGENEN Normalzustand liegen = Schnitt der bis zu zehn Saisons vor dem Abzug. Wer nur auf sein altes Niveau
    // zurückfällt (Neukirchen b. Hl. Blut 2131/32), ist nicht auf Talfahrt. UND mindestens TALFAHRT_LIGA Punkte unter dem Schnitt seiner
    // jetzigen Liga: eine Ebene tiefer sind rund 10 Punkte weniger normal (Ansbach, Havelse 2133/34). Reine Anzeige, keine Simulation.
    // reihe: je Saison in Folge {st, kr, sl = Ligaschnitt} oder null (unbekannt) → je Saison true/false. Ab dem ersten Treffer gilt sie, solange der Abzug läuft.
    TALFAHRT_AB: 8,
    TALFAHRT_LIGA: 5,
    _talfahrt: function(reihe) {
        let norm = null, an = false;
        return reihe.map((s, i) => {
            if (!s || !s.kr) { an = false; norm = null; return false; }
            if (norm == null) { const v = reihe.slice(Math.max(0, i - 10), i).filter(x => x && x.st); norm = v.length ? v.reduce((a, x) => a + x.st, 0) / v.length : Infinity; }   // nichts davor bekannt: Merker gilt
            return an = an || (norm - s.st >= this.TALFAHRT_AB && (s.sl == null || s.sl - s.st >= this.TALFAHRT_LIGA));
        });
    },
    // Stärkeschnitt je Liga {lid: Schnitt} einer Saison (h = history-Eintrag, ohne h die laufende). Ohne Reserven: deren Wert schwankt mit
    // der Kader-Hilfe während der Saison, eine Talfahrt darf davon nicht kommen und gehen. history-Saisons ändern sich nicht mehr → gemerkt
    _ligaSchnitte: function(h) {
        const M = this._ligaSchnittM = this._ligaSchnittM || new WeakMap(), T = h ? h.teams || {} : this.teams;
        if (h && M.has(T)) return M.get(T);
        const c = {};
        for (const id in T) { const t = T[id]; if (!t.leagueId || !t.strength || t.strSch || (this.teams[id] || {}).isReserve) continue; const k = c[t.leagueId] = c[t.leagueId] || [0, 0]; k[0] += t.strength; k[1]++; }
        for (const l in c) c[l] = c[l][0] / c[l][1];
        if (h) M.set(T, c);
        return c;
    },
    // Talfahrten eines Vereins über history + laufende Saison: Array wie history, letzter Eintrag = jetzt
    talfahrten: function(id) {
        const r = this.history.map(h => { const t = (h.teams || {})[id]; return t && t.leagueId ? (t.strength && !t.strSch ? { st: t.strength, kr: t.krise, sl: t.krise && this._ligaSchnitte(h)[t.leagueId] } : null) : { st: ((h.amateurpokal || {}).st || {})[id] || this.LIGALOS_BASE }; });
        const t = this.teams[id]; r.push(t ? { st: t.strength, kr: t.leagueId && t.krise, sl: t.leagueId && t.krise ? this._ligaSchnitte()[t.leagueId] : null } : null);
        return this._talfahrt(r);
    },

    // KADERSTAERKE (Entwurf 24.12.2026): ab der 3. Liga waren alle Vereine einer Liga fast gleich stark – Regionalliga-Meister 65 statt
    // 75 Punkte, Letzter 30 statt 22 (tools/liga_spreizung.cjs). Symmetrische Schwankung ueber STR_KADER_LEN Saisons, je Liga auf
    // Mittelwert 0 zentriert, zustandslos wie _aera: kein Verein hat sie dauerhaft, deshalb kein Foerderband.
    _kader: function() {
        const amp = lv => lv === 3 ? this.STR_KADER_L3 : lv === 4 ? this.STR_KADER_L4 : lv >= 5 ? this.STR_KADER : 0;
        const out = {}, je = {};
        const L = Math.max(1, this.STR_KADER_LEN);
        for (const id in this.teams) {
            const t = this.teams[id], lg = this.leagues[t.leagueId], a = lg ? amp(lg.level) : 0;
            if (!a) continue;
            const x = (this.currentSeasonOffset || 0) + this._aeraHash(id, -2) * L, k = Math.floor(x / L), f = (x - k * L) / L;
            const u = this._aeraHash(id, 1000 + k), v = this._aeraHash(id, 1001 + k);
            out[id] = ((u + (v - u) * f) * 2 - 1) * a;
            (je[t.leagueId] = je[t.leagueId] || []).push(id);
        }
        for (const lid in je) { const m = je[lid].reduce((s, id) => s + out[id], 0) / je[lid].length; je[lid].forEach(id => { out[id] -= m; }); }
        return out;
    },

    // ERFOLGSGEDAECHTNIS: wie hoch hat ein Verein in den letzten Jahrzehnten gespielt?
    // Hoehe einer Saison = Pyramidenstufe + Tabellenplatz als durchgehende Skala (BL-Meister ~8,9,
    // BL-Letzter 8,0, Zweitliga-Meister ~7,9). Gedaechtnis = gewichteter Mittelwert ueber STR_GED_FENSTER
    // Saisons, Halbwertszeit STR_GED_HALB. Vor dem Sim-Start aus HISTORY_SEED (BL, 2. BL, DDR-Oberliga
    // als Stufe 2), danach aus Engine.history - ZUSTANDSLOS, nichts Neues im Spielstand.
    // WARUM: die Stadiongroesse allein machte Dortmund, Hertha und Duesseldorf zu Dauermeistern
    // (Nutzerlauf 182 Saisons: BVB 31, Bayern 24, Hertha 23, Schalke 21, Stuttgart 16, Fortuna 13 -
    // exakt die Rangliste der Stadien). Das Olympiastadion misst keine Vereinsgroesse. Mit Gedaechtnis
    // wird gross, wer gewinnt, und schrumpft, wer lange unten ist - auch Bayern.
    // SPITZE: linear nach Platz waren Meister und Vizemeister fast gleich (8,94 gegen 8,89) - ein Titel brachte keinen
    // Vorsprung, und es entstand keine Dynastie (tools/dynastie_check.cjs: Top-Verein 11-16 Titel je 62 Saisons, echt
    // Bayern 33; laengste Serie 3-4, echt 11). In echt haengt an Titel und Champions League das Geld. Gilt fuer den
    // Seed genauso: Bayerns echte Titel tragen es in die ersten Simulationsjahrzehnte.
    _gedHoehe: function(lvl, rank, n) {
        let h = (9 - lvl) + (n > 0 && rank > 0 ? (n - rank) / n : 0.5);
        if (lvl === 1 && rank >= 1 && rank <= 4) h += rank === 1 ? this.STR_GED_TITEL : this.STR_GED_CL;
        return h;
    },
    _gedSeed: function() {
        if (this._gedSeedCache) return this._gedSeedCache;
        const S = {};
        const seasons = (typeof HISTORY_SEED !== 'undefined' && HISTORY_SEED.seasons) || [];
        seasons.forEach(s => {
            const lvl = s.lid === '1' ? 1 : (s.lid === '2' || s.lid === 'ddr1') ? 2 : null;
            if (!lvl) return;
            const y = parseInt(s.y, 10);
            const n = {};                                    // 2. BL 1974-81/1991-92: Platz je Staffel
            s.table.forEach(r => { const g = r.g || ''; n[g] = (n[g] || 0) + 1; });
            s.table.forEach(r => {
                const h = this._gedHoehe(lvl, r.rank, n[r.g || '']);
                const m = (S[r.id] = S[r.id] || {});
                if (m[y] == null || h > m[y]) m[y] = h;
            });
        });
        return (this._gedSeedCache = S);
    },
    _erfolgsGedaechtnis: function() {
        const jetzt = this.startYear + (this.currentSeasonOffset || 0);   // Startjahr der laufenden Saison
        const F = this.STR_GED_FENSTER, lam = Math.pow(0.5, 1 / this.STR_GED_HALB);
        const sum = {}, wsum = {}, ids = Object.keys(this.teams);
        const add = (id, alter, h) => {
            const w = Math.pow(lam, alter - 1);
            sum[id] = (sum[id] || 0) + w * h; wsum[id] = (wsum[id] || 0) + w;
        };
        const gespielt = {};
        (this.history || []).forEach(e => {
            const y = parseInt(e.year, 10), alter = jetzt - y;
            if (!(alter >= 1 && alter <= F) || !e.teams) return;
            gespielt[y] = true;
            const n = {};
            Object.values(e.teams).forEach(r => { n[r.leagueId] = (n[r.leagueId] || 0) + 1; });
            ids.forEach(id => {
                const r = e.teams[id], L = r && this.leagues[r.leagueId];
                add(id, alter, L ? this._gedHoehe(L.level, r.rank, n[r.leagueId]) : 0);   // ligalos = 0
            });
        });
        // Vor dem Sim-Start: wer in keiner erfassten Tabelle steht, spielte unterhalb der 2. Liga -
        // angesetzt auf seiner Startebene, aber nie hoeher als Stufe 3.
        const seed = this._gedSeed();
        for (let y = jetzt - F; y < this.startYear; y++) {
            const alter = jetzt - y;
            if (alter < 1 || gespielt[y]) continue;
            ids.forEach(id => {
                const m = seed[id];
                let h = m && m[y];
                if (h == null) {
                    const g = GAME_DATA.teams[id], L0 = g && GAME_DATA.leagues[g.leagueId];
                    h = this._gedHoehe(Math.max(3, L0 ? L0.level : 9), 0, 0);
                }
                add(id, alter, h);
            });
        }
        const M = {};
        for (const id in sum) M[id] = sum[id] / wsum[id];
        return M;
    },

    // RÜCKHALT DER RESERVEN: Größe und Standort zählen für Reserven nicht, sie liefen deshalb zum Schnitt ihrer Liga und sackten ab
    // (Zweite der Bundesligisten auf Ebene 6+: nach 35 Saisons 31 %, echt 0 %). Wer tiefer spielt als für seinen Verein üblich, wird
    // stärker; steigt die Erste ab, sinkt der Anspruch. Kaskade: maßgeblich ist die nächsthöhere Mannschaft, eine Dritte richtet
    // sich also nach der Zweiten. Je Ebene zentriert, damit das Ligniveau (Torkalibrierung) stehen bleibt. Rückgabe {id: Punkte}.
    _reserveRueckhalt: function(jeEbene) {
        const R = {};
        if (!this.STR_RES) return R;
        const lv = t => (this.leagues[t.leagueId] || {}).level;
        for (const l in jeEbene) {
            const ids = jeEbene[l];
            let summe = 0;
            ids.forEach(id => {
                const t = this.teams[id];
                if (!t.isReserve) return;
                const oben = this._hoehereMannschaften(t).map(lv).filter(Boolean);
                const soll = oben.length ? this.STR_RES_SOLL[Math.max(...oben)] : null;
                if (soll == null) return;
                summe += R[id] = Math.max(-this.STR_RES_NEG, Math.min(this.STR_RES_MAX, (l - soll) * this.STR_RES));
            });
            ids.forEach(id => { R[id] = (R[id] || 0) - summe / ids.length; });
        }
        return R;
    },

    calculateStrengths: function() {
        const groesse = this._vereinsGroesse();
        // Gedaechtnis je Verein, verglichen mit dem Median der Ebene, auf der er GERADE spielt (wie
        // beim Stadion: "gross fuer seine Liga", kein Foerderband).
        const ged = this.STR_GED_ANTEIL ? this._erfolgsGedaechtnis() : {};
        const gedMed = {};
        if (this.STR_GED_ANTEIL) {
            const pro = {};
            Object.values(this.teams).forEach(t => {
                const L = this.leagues[t.leagueId];
                if (L && ged[t.id] != null) (pro[L.level] = pro[L.level] || []).push(ged[t.id]);
            });
            for (const lv in pro) { const v = pro[lv].sort((a, b) => a - b); gedMed[lv] = v[Math.floor(v.length / 2)]; }
        }
        // Identitaet je Verein bestimmen und JE EBENE auf Mittelwert 0 zentrieren. Ohne das
        // Zentrieren hebt allein die asymmetrische Kappung (+20/-7) das Ligniveau an: Werte unter
        // -7 werden hochgeklemmt, der Schnitt steigt. Gemessen kostete das in der 1. Bundesliga
        // +0,11 Tore je Spiel - und am Ligniveau haengt die gesamte Torkalibrierung
        // (tools/tor_pruefung.cjs). Wachsen soll nur die SPANNE, nicht das Mittel.
        const identOf = {}, jeEbene = {};
        Object.values(this.teams).forEach(t => {
            const L = this.leagues[t.leagueId]; if (!L) return;
            const gk = groesse[t.id], gm = groesse._median[L.level];
            const roh = (gk == null || gm == null) ? 0 : (gk - gm) * this.STR_IDENT;
            identOf[t.id] = roh >= 0 ? Math.min(this.STR_IDENT_MAX, roh)
                                     : Math.max(-this.STR_IDENT_NEG, roh);
            if (this.STR_GED_ANTEIL) {
                const gr = ged[t.id] == null || gedMed[L.level] == null ? 0 : (ged[t.id] - gedMed[L.level]) * this.STR_GED;
                // In Liga 1 hoeher gedeckelt (Dynastie, s. STR_GED_MAX_L1); in Liga 2 haette derselbe Deckel gefallene
                // Riesen die Aufstiegsplaetze blockieren lassen - Sechstligisten erreichten die 2. Liga nur noch 2- statt 4-8-mal.
                const gi = gr >= 0 ? Math.min(L.level === 1 ? this.STR_GED_MAX_L1 : this.STR_GED_MAX, gr) : Math.max(-this.STR_GED_NEG, gr);
                identOf[t.id] = identOf[t.id] * (1 - this.STR_GED_ANTEIL) + gi * this.STR_GED_ANTEIL;
            }
            // Aera NACH der Kappung: symmetrisch, ein grosser Verein kann genauso tief fallen wie
            // ein kleiner steigen. Das Zentrieren unten haelt das Ligniveau trotzdem fest.
            if (this.STR_AERA && L.level <= this.STR_AERA_EBENE) identOf[t.id] = identOf[t.id] * (1 - this.STR_AERA_ANTEIL)
                + this._aera(t.id, this.currentSeasonOffset || 0) * this.STR_AERA;
            (jeEbene[L.level] = jeEbene[L.level] || []).push(t.id);
        });
        for (const lv in jeEbene) {
            const ids = jeEbene[lv];
            const m = ids.reduce((a, id) => a + identOf[id], 0) / ids.length;
            ids.forEach(id => { identOf[id] -= m; });
        }
        // STANDORT (s. _standort): auf ALLEN Ebenen, gegen den Median der Ebene, auf der der Verein GERADE spielt -
        // wie beim Stadion, sonst wuerde eine Grossstadt zum Foerderband. Je Ebene zentriert, damit das Ligniveau
        // (und mit ihm die Torkalibrierung) stehen bleibt; verschoben wird nur, wer in seiner Liga oben steht.
        const ortOf = {};
        if (this.STR_ORT) {
            const ort = this._standort(), pro = {}, med = {};
            Object.values(this.teams).forEach(t => {
                const L = this.leagues[t.leagueId];
                if (L && ort[t.id] != null) (pro[L.level] = pro[L.level] || []).push(ort[t.id]);
            });
            for (const lv in pro) { const v = pro[lv].sort((a, b) => a - b); med[lv] = v[Math.floor(v.length / 2)]; }
            for (const lv in jeEbene) {
                const ids = jeEbene[lv];
                ids.forEach(id => {
                    const o = ort[id];
                    ortOf[id] = (o == null || med[lv] == null) ? 0
                        : Math.max(-this.STR_ORT_MAX, Math.min(this.STR_ORT_MAX, (o - med[lv]) * this.STR_ORT));
                });
                const m = ids.reduce((a, id) => a + ortOf[id], 0) / ids.length;
                ids.forEach(id => { ortOf[id] -= m; });
            }
        }
        const resOf = this._reserveRueckhalt(jeEbene);
        const kad = this._kader(), kriseVon = new Set(), krise = this._krisen(kriseVon);
        Object.values(this.teams).forEach(t => {
            if (kriseVon.has(t.id)) t.krise = 1; else delete t.krise;   // fuer den Steckbrief gemerkt, nicht nachgerechnet: spaetere Aenderungen an KRISE_* schreiben die Vergangenheit nicht um
            if (!t.leagueId || !this.leagues[t.leagueId]) {
                // Erstvergabe streut um die Basis; danach normale Drift dorthin. Ein frisch abgestiegener
                // Verein bringt seine Bodenliga-Stärke mit und bleibt so 2–4 Saisons Amateurpokal-Favorit.
                if (t.strength == null) {
                    t.strength = Math.max(1, this.LIGALOS_BASE + Math.round((Math.random() * 2 - 1) * this.LIGALOS_SPREAD));
                    return;
                }
                // Drift zur Basis + Zufallsschritt. Ohne den Schritt zöge die Drift den ganzen Pool binnen
                // ~10 Saisons auf exakt die Basis zusammen (Ligalose haben keine Auf-/Abstiegs-Impulse) und
                // der Pokal wäre reine Lotterie. So pendelt das Feld um 30 ± 4 und hat echte Favoriten.
                t.strength = Math.max(1, Math.round((t.strength * 0.7) + (this.LIGALOS_BASE * 0.3) + (Math.random() * 2 - 1) * 3));
                return;
            }
            const lvl = this.leagues[t.leagueId].level;
            // Zielwert = Ligniveau + dauerhafte Vereinsgroesse (s. _vereinsGroesse). Ohne den
            // zweiten Summanden liefen alle Vereine einer Liga auf denselben Wert zusammen.
            // Die Groesse wirkt nach unten hin schwaecher (STR_IDENT_LVL): im bezahlten Fussball
            // sagt die Stadiongroesse etwas ueber die Mannschaft, im Amateurbereich ist sie ein
            // historisches Ueberbleibsel - ein Dorfverein im verfallenen Kommunalstadion ist
            // deshalb nicht staerker. OHNE diese Daempfung liefen gefallene Riesen wie auf einem
            // Foerderband nach oben: Vereine aus Ebene 4-6 erreichten in 100 Saisons 14/10/5-mal
            // die Bundesliga statt 1/0/0. Ein seltenes Ereignis, das jedes zehnte Jahr eintritt,
            // ist kein Reiz mehr - die Durchlaessigkeit der Pyramide ist eine harte Nebenbedingung
            // (tools/liga_realismus.cjs misst sie).
            const wirk = Math.max(this.STR_IDENT_MIN, 1 - Math.max(0, lvl - 2) * this.STR_IDENT_LVL);
            // ASYMMETRISCH: der Bonus nach oben ist gross, die Bremse nach unten klein.
            // Begruendung aus der Messung (tools/serien_check.mjs): der Engine fehlten NUR die
            // langen SIEGserien (ab 8 Spielen 0,4 % statt real 4,2 %), die sieglosen Serien
            // passten bereits (52,3 gegen 53,8 %). Es fehlt also Ueberlegenheit an der Spitze,
            // nicht zusaetzliche Hoffnungslosigkeit unten. Symmetrisch gekappt bekam ein Verein
            // mit 500 Plaetzen 20 Punkte Abzug und wurde zum Dauerkeller - Ebene 4 erreichte
            // Ebene 3 nur noch 23-mal statt 61-mal in 100 Saisons.
            // Sachlich stimmt es auch: ein grosses Stadion ist ein Beleg fuer einen grossen
            // Verein, ein kleines heisst vor allem kleine Stadt - die Mannschaft kann trotzdem
            // gut sein.
            // STR_BL_PLUS: zusätzlicher Abstand der Bundesliga zur 2. Liga (Nutzer 15.11.2026, Pokal BL gegen 2. BL echt 71 %, tools/ligaabstand_messung.cjs)
            let base = Math.min(this.STR_CAP, 109 - (lvl * 10) + (lvl === 1 ? this.STR_BL_PLUS : 0) + (identOf[t.id] || 0) * wirk + (ortOf[t.id] || 0) + (resOf[t.id] || 0) + (kad[t.id] || 0));
            if (!t.strength) t.strength = base;
            t.strength = Math.max(1, Math.min(this.STR_CAP, Math.round((t.strength * 0.7) + (base * 0.3) - (krise[t.id] || 0))));
        });
    },

    getFormattedSeason: function(offset) {
        if(offset === undefined) offset = this.currentSeasonOffset;
        const y = this.startYear + offset;
        return `${y}/${(y+1).toString().substr(2)}`;
    },

    // --- KALENDER (Phase 2): echte Daten + gestaffelte Wochen ---
    // Spiel-Wochenenden (Samstage) einer Saison: erster Sa ab 1. August bis erster Sa ab 1. Juni,
    // ohne Winterpause (18.12.–12.01.). Deterministisch, pro Saison-Offset gecacht.
    _weekendCache: {},
    matchWeekends: function(offset) {
        if (offset == null) offset = this.currentSeasonOffset;
        if (this._weekendCache[offset]) return this._weekendCache[offset];
        const y = this.startYear + offset;
        const firstSatFrom = (yr, mon, day) => { const d = new Date(yr, mon, day); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7)); return d; };
        const start = firstSatFrom(y, 7, 1);                                   // erster Samstag ab 1. August
        const end   = (() => { const d = new Date(y + 1, 5, 0); d.setDate(d.getDate() - ((d.getDay() + 1) % 7)); return d; })(); // letzter Samstag im Mai
        const winterFrom = new Date(y, 11, 18), winterTo = new Date(y + 1, 0, 12); // Winterpause
        const arr = [];
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 7)) {
            if (d >= winterFrom && d <= winterTo) continue;
            arr.push(new Date(d));
        }
        this._weekendCache[offset] = arr;
        return arr;
    },
    // Spieltag → Spielwochenende (Samstag-Date), gleichmäßig über die Saison verteilt (= Staffelung:
    // Ligen mit weniger Spieltagen bekommen größere Lücken, enden aber alle Ende Mai).
    matchdayWeekend: function(leagueId, md, offset) {
        if (md == null || md < 1) return null;
        // Saisonkalender: echtes Datum aus dem Terminplan (Mittwoch = englische Woche), nur laufende Saison
        if ((offset == null || offset === this.currentSeasonOffset) && this._kalAktiv()) {
            const t = this.ligaTermin(leagueId, md);
            if (t) return this.terminDatum(t);
        }
        const N = (this.leagues[leagueId] && this.leagues[leagueId].seasonLength) || this.totalMatchdays;
        const pool = this.matchWeekends(offset);
        const W = pool.length;
        if (!W) return null;
        const idx = N <= 1 ? 0 : Math.round((md - 1) / (N - 1) * (W - 1));
        return pool[Math.max(0, Math.min(idx, W - 1))];
    },

    // --- SAISONKALENDER: Terminplan je Liga (Konzept docs/kalender-konzept/) ---
    // Ein Termin ist ein Anker-Datum 'YYYY-MM-DD': Samstag = Wochenende, Mittwoch = englische Woche.
    // Quelle je Liga: echt (KALENDER_SEED, nur bei passender Spieltagzahl), sonst Regeln je Ebene,
    // abgeleitet aus den echten Kalendern 2023/24–2025/26 (tools/kalender_real.json).
    // Gegenprobe: node tools/kalender_test.cjs (Regel gegen echte Saisons, mit --selbsttest).
    _kd: function(y, m, d) { return new Date(y, m - 1, d, 12); },
    _kIso: function(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
    _kPlus: function(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; },
    // erster Wochentag wd (6 = Sa, 3 = Mi) am oder nach dem Datum
    _kAb: function(y, m, d, wd) { const x = this._kd(y, m, d); x.setDate(x.getDate() + ((wd - x.getDay() + 7) % 7)); return x; },
    _kOstern: function(Y) {   // Gauß/Anonymus: Ostersonntag
        const a = Y % 19, b = Math.floor(Y / 100), c = Y % 100, d = Math.floor(b / 4), e = b % 4;
        const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
        const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
        const mon = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
        return this._kd(Y, mon, day);
    },
    // Sommer-WM im Jahr y (2022 war Winter-WM in Katar): Saison startet eine Woche spaeter
    _kWm: function(y) { return y % 4 === 2 && y !== 2022; },
    // Letzter Profi-Spieltag: mit Sommerturnier Mitte Mai (EM/WM in geraden Jahren, Klub-WM seit 2025
    // alle vier Jahre), sonst eine Woche spaeter. Gemessen: 2024 18.05., 2025 17.05., 2026 16.05., 2027 22.05.
    _kProfiEnde: function(y) { const Y = y + 1; return this._kAb(Y, 5, (Y % 2 === 0 || Y % 4 === 1) ? 15 : 20, 6); },
    // DFB-Pokal: sechs Runden-Termine (Regel). Echte Termine aus KALENDER_SEED gehen vor.
    pokalTermine: function(y) {
        const Y = y + 1, I = d => this._kIso(d);
        const seed = (typeof KALENDER_SEED !== 'undefined' && KALENDER_SEED[y] && KALENDER_SEED[y].pokal) || [];
        const ost = this._kOstern(Y);
        let hf = this._kAb(Y, 4, 1, 3);
        const vorOstern = (ost - hf) / 864e5;
        if (vorOstern >= 0 && vorOstern <= 6) hf = this._kPlus(ost, 17);   // nicht in die Karwoche
        const regel = [I(this._kAb(y, 8, this._kWm(y) ? 19 : 12, 6)), I(this._kAb(y, 10, 28, 3)), I(this._kAb(y, 12, 1, 3)),
                       I(this._kAb(Y, 1, 30, 3)), I(hf), I(this._kPlus(this._kProfiEnde(y), 7))];
        return regel.map((r, i) => seed[i] || r);
    },
    // Amateurpokal: kein echtes Vorbild. Spielt vor dem Saisonstart der Bodenligen, an Feiertagswochen
    // (3. Oktober, Allerheiligen, Buss- und Bettag, Ostern, 1. Mai, Pfingsten) und am Ende ihrer Winterpause.
    amateurTermine: function(y) {
        const Y = y + 1, ost = this._kOstern(Y);
        const mi = d => this._kPlus(d, 2 - ((d.getDay() + 6) % 7));
        const roh = [this._kAb(y, 8, 1, 6), this._kAb(y, 8, 8, 6), mi(this._kd(y, 10, 3)), mi(this._kd(y, 11, 1)),
                     this._kAb(y, 11, 16, 3), this._kAb(Y, 2, 21, 6), mi(this._kPlus(ost, 1)), mi(this._kd(Y, 5, 1)), mi(this._kPlus(ost, 50))];
        const out = [];
        roh.forEach(d => { let x = d; while (out.length && this._kIso(x) <= out[out.length - 1]) x = this._kPlus(x, 7); out.push(this._kIso(x)); });
        return out;
    },
    // Terminplan einer Liga: n Anker, aufsteigend. level 1..8, lid nur fuer den Seed.
    kalenderPlan: function(lid, n, y, level) {
        const seed = (typeof KALENDER_SEED !== 'undefined' && KALENDER_SEED[y] && KALENDER_SEED[y][lid]) || null;
        if (seed && seed.length === n) return seed.slice();
        return this._kalenderRegel(n, y, level, lid);
    },
    // Regionalligen an Länderspiel-Wochenenden (Nutzer 30.12.2026), gemessen an 14 Pausen 2022–2026 (FuPa): Südwest, Nord und Bayern spielen
    // immer, Nordost nie, West 5 von 14 – je Pause fest aus Jahr und Nummer. Ab kalV 8, laufende Saisons behalten ihren Plan.
    _LSP_SPIELT: { '4-1': 1, '4-2': 1, '4-3': 0, '4-4': 5 / 14, '4-5': 1 },
    // Wer durchspielt, pausiert dafür im Winter länger (ebenda gemessen): Saisonstart ab, Winterpause von, bis [Monat, Tag]
    _RL_RAHMEN: { '4-1': [[7, 24], [12, 11], [2, 20]], '4-2': [[7, 24], [12, 4], [2, 20]], '4-5': [[7, 18], [12, 4], [2, 23]] },
    _lspSpielt: function(lid, y, i) {
        const p = this.kalV >= 8 ? this._LSP_SPIELT[lid] || 0 : 0;
        return p > 0 && (p >= 1 || this._mulberry32((y * 31 + i) * 2654435761)() < p);
    },
    _kalenderRegel: function(n, y, level, lid) {
        const Y = y + 1, I = d => this._kIso(d), S = (yy, m, d) => this._kAb(yy, m, d, 6);
        const pk = this.pokalTermine(y);
        const pokalSa = pk[0], pokalMi = new Set(pk.slice(1, 5));
        // Laenderspielfenster; ab 2026 legt die FIFA September und Oktober zu EINEM Doppelfenster zusammen
        const ls = (y >= 2026 ? [S(y, 9, 22), this._kPlus(S(y, 9, 22), 7), S(y, 11, 12), S(Y, 3, 22)]
                              : [S(y, 9, 5), S(y, 10, 8), S(y, 11, 12), S(Y, 3, 22)]).map(I);
        const ost = this._kOstern(Y);
        let start, ende, winterAb, winterBis, frei = new Set(), mwPref = [];
        const wPlus = (sa, n2) => this._kPlus(sa, n2);   // Sa + 4 = Mittwoch danach
        if (level === 1) {
            start = this._kPlus(this._kd(...pokalSa.split('-').map(Number)), 7); ende = this._kProfiEnde(y);
            winterAb = this._kd(y, 12, 24); winterBis = this._kd(Y, 1, 7);
            ls.forEach(x => frei.add(x));
            const re = S(Y, 1, 8);
            mwPref = [re, S(Y, 2, 25), wPlus(re, 14), S(y, 9, 25), S(Y, 4, 2), S(y, 10, 17), S(Y, 3, 6)].map(s => wPlus(s, 4));
        } else if (level <= 3) {
            start = this._kPlus(this._kd(...pokalSa.split('-').map(Number)), -14); ende = this._kProfiEnde(y);
            winterAb = this._kd(y, 12, 24); winterBis = this._kd(Y, 1, 14);
            ls.forEach(x => frei.add(x)); frei.add(pokalSa);
            mwPref = [S(y, 9, 13), S(y, 9, 25), S(Y, 2, 25), S(Y, 4, 2), S(y, 10, 17), S(Y, 3, 6), S(Y, 1, 15), S(Y, 4, 16)].map(s => wPlus(s, 4));
        } else if (level === 4) {
            start = S(y, 7, 24); ende = this._kProfiEnde(y);
            winterAb = this._kd(y, 12, 14); winterBis = this._kd(Y, 2, 7);
            const ra = this.kalV >= 8 && this._RL_RAHMEN[lid];
            if (ra) { start = S(y, ...ra[0]); winterAb = this._kd(y, ...ra[1]); winterBis = this._kd(Y, ...ra[2]); }
            ls.forEach((x, i) => { if (!this._lspSpielt(lid, y, i)) frei.add(x); });
            mwPref = [this._kPlus(this._kd(y, 10, 3), 0), wPlus(S(y, 8, 17), 4), wPlus(S(Y, 3, 7), 4), wPlus(S(y, 10, 18), 4), wPlus(S(y, 9, 6), 4), wPlus(S(Y, 3, 28), 4)];
        } else {
            start = level === 5 ? S(y, 7, 31) : level === 6 ? S(y, 8, 7) : S(y, 8, 14);
            ende = level === 5 ? S(Y, 5, 22) : level === 6 ? S(Y, 5, 29) : S(Y, 6, 5);
            winterAb = this._kd(y, 12, level === 5 ? 14 : 7); winterBis = this._kd(Y, level === 5 ? 2 : 3, level === 5 ? 21 : 1);
            // Feiertagswochen zuerst: 3. Oktober, Ostern, 1. Mai, Himmelfahrt, Pfingsten
            mwPref = [this._kd(y, 10, 3), this._kPlus(ost, 1), this._kd(Y, 5, 1), this._kPlus(ost, 39), this._kPlus(ost, 50)];
            for (let d = S(Y, 3, 1); d < ende; d = this._kPlus(d, 14)) mwPref.push(wPlus(d, 4));
            for (let d = S(y, 9, 1); d < winterAb; d = this._kPlus(d, 14)) mwPref.push(wPlus(d, 4));
        }
        // Feiertag -> Mittwoch seiner Woche (Mo–So)
        const mittwoch = d => { const wd = (d.getDay() + 6) % 7; return this._kPlus(d, 2 - wd); };
        const sa = [];
        for (let d = new Date(start); d <= ende; d = this._kPlus(d, 7)) {
            const k = I(d);
            if (d >= winterAb && d <= winterBis) continue;
            if (frei.has(k)) continue;
            sa.push(k);
        }
        let plan = sa.map(a => a);
        if (n > plan.length) {
            const lsWo = new Set(ls.map(x => I(wPlus(this._kd(...x.split('-').map(Number)), 4))));
            const ok = m => { const k = I(m); return m > start && m < ende && !(m >= winterAb && m <= winterBis)
                && !(level <= 3 && (pokalMi.has(k) || lsWo.has(k))) && !plan.includes(k); };
            const kand = mwPref.map(mittwoch).filter(ok);
            for (let d = this._kPlus(start, 4); d < ende; d = this._kPlus(d, 7)) kand.push(d);   // Notreserve: jeder Mittwoch
            for (const m of kand) { if (plan.length >= n) break; if (ok(m)) plan.push(I(m)); }
            for (let d = this._kPlus(ende, 7); plan.length < n; d = this._kPlus(d, 7)) plan.push(I(d)); // letzte Reserve: verlaengern
        } else if (n < plan.length) {
            // Spielfreie Wochenenden: zuerst Ostern und Herbstferien, dann gleichmaessig verteilt
            const raus = new Set();
            [I(this._kPlus(ost, -1)), I(S(y, 10, 17))].forEach(k => { if (raus.size < plan.length - n && plan.includes(k)) raus.add(k); });
            const rest = plan.filter(k => !raus.has(k)), k2 = plan.length - n - raus.size;
            for (let i = 1; i <= k2; i++) raus.add(rest[Math.round(i * rest.length / (k2 + 1)) - 1]);
            plan = plan.filter(k => !raus.has(k));
        }
        return plan.sort();
    },

    // Ein fertiges Ergebnis (lid,hId,aId,s1,s2) auf Stats/Heim-Auswärts + seasonResults/matchdayResults anwenden.
    // Getrennt von der Simulation → Action-Halbzeit-Modus kann vorab simulieren und erst beim Endstand anwenden.
    _applyResult: function(r) {
        const h = this.teams[r.hId], a = this.teams[r.aId];
        if (!h || !a) return;
        const applyTo = (s, gf, ga) => {
            s.p++; s.gf += gf; s.ga += ga;
            if (gf > ga) { s.w++; s.pts += 3; }
            else if (gf < ga) { s.l++; }
            else { s.d++; s.pts += 1; }
        };
        applyTo(h.stats, r.s1, r.s2);
        applyTo(a.stats, r.s2, r.s1);
        const nmd = this._kalAktiv() && this.kalender.nach && (this.kalender.nach[this.currentMatchday] || {})[r.hId + '|' + r.aId];   // Nachholspiel: sein alter Spieltag
        const kmd = nmd || (this._kalAktiv() ? this.ligaMd(r.lid) : 0);   // Liga-Spieltag (Kalender: Termin != Spieltag)
        if (!this.fastMode) {
            if (!h.homeStats) h.homeStats = { p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0 };
            if (!a.awayStats) a.awayStats = { p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0 };
            applyTo(h.homeStats, r.s1, r.s2);
            applyTo(a.awayStats, r.s2, r.s1);
            a.stats.awayGf = (a.stats.awayGf || 0) + r.s2;
            this.matchdayResults.push({ leagueId: r.lid, home: h.name, away: a.name, score1: r.s1, score2: r.s2, ...(kmd ? { md: kmd } : {}), ...(nmd ? { nh: 1 } : {}), ...(r.w ? { w: 1 } : {}) });
        } else if (parseInt((r.lid || '99').split('-')[0]) <= 4) {
            this.matchdayResults.push({ leagueId: r.lid, home: h.name, away: a.name, score1: r.s1, score2: r.s2, ...(kmd ? { md: kmd } : {}), ...(nmd ? { nh: 1 } : {}), ...(r.w ? { w: 1 } : {}) });
        }
        this.seasonResults.push({ lid: r.lid, hId: r.hId, aId: r.aId, s1: r.s1, s2: r.s2, ...(r.w ? { w: 1 } : {}) });   // w: 2:0-Wertung (Rückzug)
    },

    // Eine Match-Liste spielen: Ergebnis simulieren + anwenden. Von playNextMatchday UND Action genutzt.
    _playMatches: function(matches) {
        if (!this._zgGeprueft) { this._zgGeprueft = true; this.sortTables(); }   // nach Laden: t.zg (nicht gespeichert) neu setzen
        (matches || []).forEach(m => {
            const h = this.teams[m.hId], a = this.teams[m.aId];
            if (!h || !a) return;
            // Zurückgezogen: annulliert/gestrichen -> kein Spiel; „alles gewertet“ -> 2:0 für den Gegner ohne Spiel (r.w)
            const X = h.zg ? h : a.zg ? a : null;
            if (h.zg && a.zg) return;   // beide zurückgezogen: kein Spiel, auch keine Wertung
            if (X) { if (X.zg.v === 'B') this._applyResult({ lid: m.lid, hId: m.hId, aId: m.aId, s1: X === h ? 0 : 2, s2: X === h ? 2 : 0, w: 1 }); return; }
            const res = this.simulateMatch(h, a);
            this._applyResult({ lid: m.lid, hId: m.hId, aId: m.aId, s1: res.score1, s2: res.score2 });
        });
    },

    // Halbzeit-Stand aus dem Endstand ableiten: je Team fallen seine Tore unabhängig mit ~45% in HZ1.
    _splitHalves: function(s1, s2) {
        const half = g => { let h = 0; for (let i = 0; i < g; i++) if (Math.random() < 0.45) h++; return h; };
        return { h1: half(s1), h2: half(s2) };
    },

    // Tor-Minuten für die Live-Konferenz: HZ-Tore (h1/h2) in Minute 1–45, 2.-HZ-Tore in 46–90 (kleine
    // Nachspielzeit-Chance 90–93). Gibt sortierte Events [{minute, side:'h'|'a'}] anhand der HZ-Aufteilung.
    _goalMinutes: function(s1, s2, h1, h2) {
        const ev = [], rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
        for (let i = 0; i < h1; i++) ev.push({ minute: rnd(1, 45), side: 'h' });
        for (let i = 0; i < s1 - h1; i++) ev.push({ minute: rnd(46, Math.random() < 0.12 ? 93 : 90), side: 'h' });
        for (let i = 0; i < h2; i++) ev.push({ minute: rnd(1, 45), side: 'a' });
        for (let i = 0; i < s2 - h2; i++) ev.push({ minute: rnd(46, Math.random() < 0.12 ? 93 : 90), side: 'a' });
        return ev.sort((a, b) => a.minute - b.minute);
    },

    // KO-Tor-Minuten für die Konferenz aus den kumulativen Phasen-Ständen (_simulateKnockoutStaged.parts):
    // 1.HZ 1–45, 2.HZ 46–90, Verläng. 1.HZ 91–105, Verläng. 2.HZ 106–120. Elfmeter = kein Spieltor (pso separat).
    _goalMinutesFromParts: function(parts) {
        const ev = [], rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
        const wins = [[1,45],[46,90],[91,105],[106,120]];
        let prevH = 0, prevA = 0;
        for (let i = 0; i < parts.length && i < 4; i++) {
            const p = parts[i];
            for (let k = prevH; k < p.h; k++) ev.push({ minute: rnd(wins[i][0], wins[i][1]), side: 'h' });
            for (let k = prevA; k < p.a; k++) ev.push({ minute: rnd(wins[i][0], wins[i][1]), side: 'a' });
            prevH = p.h; prevA = p.a;
        }
        return ev.sort((a, b) => a.minute - b.minute);
    },

    // Kopf eines Spieltags: Zähler hoch, Pokal/Testspiele, Spielplan – gemeinsam für Normal+Action.
    _beginMatchday: function() {
        this.currentMatchday++;
        // Spieltag 1 = neue Saison → frischen Pokal aufbauen. Auch bei null (alter Spielstand).
        // Ausgelost wird seit 05.11.2026 schon beim Saisonwechsel (_pokaleAuslosen); hier nur noch, wenn keiner da ist oder
        // der vorhandene aus einer anderen Saison stammt (Altstand ohne y).
        const sy = this.getFormattedSeason();
        if (!this.pokal || (this.currentMatchday === 1 && this.pokal.y !== sy)) this.initPokal();
        if (!this.amateurpokal || (this.currentMatchday === 1 && this.amateurpokal.y !== sy)) this.initAmateurpokal();
        // Winter-Testspiele automatisch nach Spieltag 17 (auch im Multi-Sim via simulateFullSeason)
        if (this.currentMatchday === this._winterSlot()) this.generateFriendlies('winter');
        this.matchdayResults = [];
        if (!this.schedule[this.currentMatchday]) this.generateSchedule();
        this._cupAbsagen(this.currentMatchday);
    },

    playNextMatchday: function() {
        if (this.currentMatchday >= this.totalMatchdays) return false;
        this._beginMatchday();
        this._playMatches(this.schedule[this.currentMatchday] || []);
        if (!this.fastMode) this.sortTables();
        // Spieltag-Historie in BEIDEN Modi (für Archivierung der letzten 5 Saisons)
        if (this.matchdayResults.length) {
            this.matchdayHistory.push(this._mdEintrag(this.currentMatchday));
            if (this.matchdayHistory.length > 80) this.matchdayHistory.shift(); // Kalender: ~60 Termine je Saison komplett
        }
        if (this.pokal) {
            const ri = this._cupRunde(this.pokal, this.currentMatchday);
            if (ri !== -1) this.simulatePokalRound(ri);
        }
        this.playDueAmateurRound(this.currentMatchday);   // läuft im Hintergrund, keine Action/Konferenz
        this._releTag(this.currentMatchday);               // Relegation (Hin-/Rückspiel) nach dem letzten Spieltag
        this._sonderTag(this.currentMatchday);             // Sonder-Relegation (letzte zwei Termine)
        if (!this.fastMode) this.saveGame();
        return true;
    },

    // ── Action-Modus (Layer 1 Tag / Layer 2 Uhrzeit) ─────────────────────────
    // Reale Anstoß-Slots je Level (Tag+Uhrzeit, w = typische Anzahl); Spiele werden proportional
    // zur Liga-Größe verteilt. _ = Level 5+ (Amateur). Recherche: bundesliga.com/kicker/diefalsche9/dfb.
    _ACTION_SLOTS: {
        1: [{d:'Fr',t:'20:30',w:1},{d:'Sa',t:'15:30',w:5},{d:'Sa',t:'18:30',w:1},{d:'So',t:'15:30',w:1},{d:'So',t:'17:30',w:1}],
        2: [{d:'Fr',t:'18:30',w:2},{d:'Sa',t:'13:00',w:3},{d:'Sa',t:'20:30',w:1},{d:'So',t:'13:30',w:3}],
        3: [{d:'Fr',t:'19:00',w:1},{d:'Sa',t:'14:00',w:6},{d:'Sa',t:'16:30',w:1},{d:'So',t:'13:30',w:1},{d:'So',t:'16:30',w:1}],
        4: [{d:'Fr',t:'19:00',w:1},{d:'Sa',t:'14:00',w:6},{d:'So',t:'14:00',w:2}],
        // Ebene 5–8 GEMESSEN (tools/liga_anstoss_fupa.mjs, FuPa 2025/26, je Liga die letzten ~100 Spiele, Fr–Mo, Slots ab 3 %;
        // Nutzer 29.10.2026). Vorher eine Schätzung für alle: Sa 15:00 7/9 – real spielen Ebene 6–8 überwiegend sonntags.
        5: [{d:'Sa',t:'14:00',w:209},{d:'So',t:'15:00',w:195},{d:'So',t:'14:00',w:117},{d:'Sa',t:'15:00',w:94},{d:'So',t:'15:30',w:78},{d:'Sa',t:'15:30',w:70},{d:'Fr',t:'19:00',w:54},{d:'Fr',t:'19:30',w:52}],
        6: [{d:'So',t:'15:00',w:669},{d:'Sa',t:'15:00',w:370},{d:'Sa',t:'14:00',w:316},{d:'Sa',t:'15:30',w:157},{d:'So',t:'15:30',w:132},{d:'Sa',t:'16:00',w:131},{d:'So',t:'14:00',w:118},{d:'Fr',t:'19:30',w:113},{d:'Fr',t:'19:00',w:85}],
        7: [{d:'So',t:'15:00',w:1247},{d:'Sa',t:'15:00',w:299},{d:'Sa',t:'14:00',w:208},{d:'So',t:'15:30',w:172},{d:'Sa',t:'16:00',w:155},{d:'Sa',t:'15:30',w:154},{d:'So',t:'14:00',w:137}],
        8: [{d:'So',t:'15:00',w:1145},{d:'Sa',t:'15:00',w:407},{d:'So',t:'15:30',w:132},{d:'So',t:'14:00',w:131},{d:'Sa',t:'14:00',w:125},{d:'Sa',t:'16:00',w:117},{d:'So',t:'15:15',w:117}],
        _: [{d:'So',t:'15:00',w:1145},{d:'Sa',t:'15:00',w:407},{d:'So',t:'15:30',w:132},{d:'So',t:'14:00',w:131},{d:'Sa',t:'14:00',w:125},{d:'Sa',t:'16:00',w:117},{d:'So',t:'15:15',w:117}]
    },
    _ACTION_SLOTS_MW: [{d:'Di',t:'18:30',w:2},{d:'Di',t:'20:30',w:1},{d:'Mi',t:'18:30',w:2},{d:'Mi',t:'20:30',w:2}],   // englische Woche (Ebene 1–3)
    // Englische Woche ab Ebene 4 GEMESSEN (tools/liga_anstoss_fupa.mjs, Di–Do, Slots ab 6 %): Amateure abends 19–20 Uhr, auch donnerstags
    _ACTION_SLOTS_MW_EBENE: {
        4: [{d:'Mi',t:'19:00',w:33},{d:'Di',t:'19:00',w:21},{d:'Do',t:'19:00',w:7}],
        5: [{d:'Mi',t:'19:30',w:35},{d:'Mi',t:'19:00',w:30},{d:'Do',t:'19:00',w:22},{d:'Do',t:'19:30',w:20},{d:'Di',t:'19:00',w:19}],
        6: [{d:'Mi',t:'19:00',w:48},{d:'Mi',t:'19:30',w:33},{d:'Do',t:'20:00',w:30},{d:'Do',t:'19:30',w:26},{d:'Mi',t:'20:00',w:23},{d:'Di',t:'19:00',w:21}],
        7: [{d:'Mi',t:'19:30',w:48},{d:'Do',t:'19:30',w:43},{d:'Mi',t:'19:00',w:37},{d:'Do',t:'20:00',w:37},{d:'Mi',t:'20:00',w:33},{d:'Do',t:'19:00',w:32}],
        8: [{d:'Do',t:'19:30',w:46},{d:'Mi',t:'19:00',w:38},{d:'Do',t:'20:00',w:30},{d:'Mi',t:'20:00',w:22},{d:'Mi',t:'18:30',w:21},{d:'Mi',t:'19:30',w:20},{d:'Do',t:'19:00',w:16}]
    },
    // Zeitgleiche Schlussspieltage je Liga – GEMESSEN, keine Regel (tools/schlussspieltage_fupa.mjs, FuPa 2025/26 + 2024/25;
    // Nutzer 17.10.2026: „prüfe jede echte liga“). Schlüssel lid → { 0: letzter, 1: vorletzter Liga-Spieltag } → Anstoß.
    // Fehlt eine Liga oder ein Spieltag, spielte die echte Liga dort NICHT zeitgleich (Oberliga Westfalen, Berlin-Liga …).
    // Fällt der Spieltag im Spiel auf einen Mittwochstermin (englische Woche), gilt die gemessene Uhrzeit am Mittwoch.
    // Erzeugt von tools/schlussspieltage_einbau.mjs – nicht von Hand ändern.
    // SCHLUSS-START
    _ACTION_SCHLUSS: {
        '1': {0: {d:'Sa',t:'15:30'}},
        '2': {0: {d:'So',t:'15:30'}},
        '3': {0: {d:'Sa',t:'13:30'}},
        '4-1': {0: {d:'Sa',t:'14:00'}, 1: {d:'Sa',t:'14:00'}},
        '4-2': {0: {d:'Sa',t:'18:00'}},
        '4-3': {0: {d:'Sa',t:'14:00'}},
        '4-4': {0: {d:'Sa',t:'14:00'}},
        '4-5': {0: {d:'Sa',t:'14:00'}},
        '5-2': {0: {d:'Sa',t:'15:30'}},
        '5-3': {0: {d:'Sa',t:'15:00'}},
        '5-4': {0: {d:'Sa',t:'14:00'}},
        '5-5': {0: {d:'Fr',t:'19:00'}},
        '5-6': {0: {d:'So',t:'15:00'}},
        '5-7': {0: {d:'Fr',t:'19:15'}},
        '5-8': {0: {d:'Sa',t:'14:00'}},
        '5-9': {0: {d:'Sa',t:'14:00'}},
        '5-13': {0: {d:'Sa',t:'14:00'}},
        '5-14': {0: {d:'Sa',t:'14:00'}},
        '6-1': {0: {d:'So',t:'15:00'}},
        '6-5': {0: {d:'Sa',t:'14:30'}},
        '6-6': {0: {d:'Sa',t:'15:30'}, 1: {d:'Sa',t:'15:30'}},
        '6-10': {0: {d:'Sa',t:'14:00'}},
        '6-11': {0: {d:'So',t:'14:00'}},
        '6-14': {0: {d:'Sa',t:'15:30'}},
        '6-15': {0: {d:'Sa',t:'16:00'}},
        '6-18': {0: {d:'Sa',t:'15:00'}},
        '6-19': {0: {d:'Sa',t:'15:00'}},
        '6-20': {0: {d:'Sa',t:'15:00'}},
        '6-22': {0: {d:'Fr',t:'19:00'}},
        '6-23': {0: {d:'Sa',t:'15:00'}},
        '6-24': {0: {d:'Sa',t:'15:00'}},
        '6-26': {0: {d:'So',t:'15:00'}},
        '6-31': {0: {d:'Sa',t:'14:00'}},
        '6-32': {0: {d:'Sa',t:'14:00'}},
        '6-33': {0: {d:'Sa',t:'14:00'}},
        '6-34': {0: {d:'Sa',t:'14:00'}},
        '6-35': {0: {d:'Sa',t:'14:00'}},
        '7-1': {0: {d:'So',t:'15:00'}},
        '7-2': {0: {d:'So',t:'15:00'}},
        '8-2': {0: {d:'So',t:'15:30'}},
        '8-3': {0: {d:'So',t:'15:15'}}
    },
    // SCHLUSS-END
    // Letzter Liga-Spieltag je Liga dieser Saison (mit Saisonkalender m.md = Liga-Spieltag, sonst der Termin)
    _ligaLetzterSpieltag: function() {
        const last = {};
        Object.entries(this.schedule || {}).forEach(([t, ms]) => (ms || []).forEach(m => {
            const n = m.md || +t; if (!(last[m.lid] >= n)) last[m.lid] = n;
        }));
        return last;
    },
    _DAY_LABEL: { Fr:'Freitag', Sa:'Samstag', So:'Sonntag', Mo:'Montag', Di:'Dienstag', Mi:'Mittwoch', Do:'Donnerstag' },
    _DAY_ORDER: { Fr:1, Sa:2, So:3, Mo:4, Di:5, Mi:6, Do:7 },
    _slotSort: (d, t) => (({ Fr:1, Sa:2, So:3, Mo:4, Di:5, Mi:6, Do:7 })[d] || 9) * 10000 + parseInt(t.replace(':',''), 10),

    // DFB-Pokal: Anstoß-Slots je Rundenart, GEMESSEN an openfootball 2024/25 (cup.txt; 2025/26 gleiches Muster).
    // 1. Runde Fr–Mo (w = Spiele je Slot), 2. Runde + Achtelfinale Di/Mi je 18:00 + 20:45, Viertel-/Halbfinale nur 20:45,
    // Finale Sa 20:00. Bis 2022/23 lag die frühe Schiene auf 18:30 – das Spiel nimmt den heutigen Stand.
    _POKAL_SLOTS: {
        we:     [{d:'Fr',t:'18:00',w:3},{d:'Fr',t:'20:45',w:1},{d:'Sa',t:'13:00',w:2},{d:'Sa',t:'15:30',w:6},{d:'Sa',t:'18:00',w:3},
                 {d:'So',t:'13:00',w:2},{d:'So',t:'15:30',w:6},{d:'So',t:'18:00',w:3},{d:'Mo',t:'18:00',w:3},{d:'Mo',t:'20:45',w:1}],
        mw:     [{d:'Di',t:'18:00',w:1},{d:'Di',t:'20:45',w:1},{d:'Mi',t:'18:00',w:1},{d:'Mi',t:'20:45',w:1}],
        spaet:  [{d:'Di',t:'20:45',w:1},{d:'Mi',t:'20:45',w:1}],
        weKlein:[{d:'Sa',t:'18:00',w:1},{d:'So',t:'18:00',w:1}],
        finale: [{d:'Sa',t:'20:00',w:1}],
        finaleMw:[{d:'Mi',t:'20:45',w:1}]
    },
    // Slots + Zuteilung einer Pokalrunde: Anzahl je Slot nach größtem Rest, die attraktivsten Partien (Stärkesumme,
    // leicht verrauscht) in die besten Zeiten (20:45 > Sa 18:00 > 18:00 > 15:30 > 13:00). → [{d,t,idx:[…]}]
    _pokalSlots: function(ri, wochenende) {
        const r = this.pokal.rounds[ri], n = r.matches.length, S = this._POKAL_SLOTS;
        const slots = n === 1 ? (wochenende ? S.finale : S.finaleMw) : n < 8 ? (wochenende ? S.weKlein : S.spaet) : (wochenende ? S.we : S.mw);
        const W = slots.reduce((s, x) => s + x.w, 0), roh = slots.map(s => n * s.w / W), zahl = roh.map(Math.floor);
        roh.map((v, i) => [v - zahl[i], i]).sort((a, b) => b[0] - a[0]).slice(0, n - zahl.reduce((a, b) => a + b, 0)).forEach(([, i]) => zahl[i]++);
        const rang = s => s.t >= '20:00' ? 4 : s.t === '18:00' ? (s.d === 'Sa' ? 3 : 2) : s.t === '15:30' ? 1 : 0;
        const st = id => (this.teams[id] || {}).strength || 0;
        const reiz = r.matches.map((m, i) => [st(m.hId) + st(m.aId) + Math.random() * 10, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
        const reihe = slots.map((s, i) => i).sort((a, b) => rang(slots[b]) - rang(slots[a]) || slots[a].w - slots[b].w);
        const out = slots.map(s => ({ d: s.d, t: s.t, idx: [] }));
        let k = 0;
        reihe.forEach(i => { for (let c = 0; c < zahl[i]; c++) out[i].idx.push(reiz[k++]); });
        return out.filter(s => s.idx.length).map(s => ({ ...s, idx: s.idx.sort((a, b) => a - b) }));
    },
    // Anstoßzeiten einer ausgelosten Runde, EINMAL festgelegt und im Pokal gespeichert (r.zeiten: Spielindex → 'Sa 15:30'),
    // damit Pokalansicht und Action-Modus dieselben Termine zeigen. r.zeitKey erkennt eine neue Auslosung (Undo).
    pokalZeiten: function(ri) {
        const r = this.pokal && this.pokal.rounds[ri];
        if (!r || !r.matches.length) return null;
        let h = 5381; r.matches.forEach(m => { for (const c of m.hId + '>' + m.aId) h = ((h << 5) + h + c.charCodeAt(0)) | 0; });
        if (!r.zeiten || r.zeitKey !== h) {
            const z = {};
            this._pokalSlots(ri, this._kalAktiv() && !this._terminMitte(r.matchday)).forEach(s => s.idx.forEach(i => z[i] = s.d + ' ' + s.t));
            r.zeiten = z; r.zeitKey = h;
        }
        return this._cupZeiten('dfb', r);
    },
    // Anstoßzeiten der Runde, Nachholspiele mit ihrer neuen Zeit
    _cupZeiten: function(art, r) {
        if (!r.matches.some(m => m.vl)) return r.zeiten;
        const z = Object.assign({}, r.zeiten);
        r.matches.forEach((m, i) => { z[i] = this._cupNachZeit(art, r, m) || z[i]; });
        return z;
    },
    // Anstoß eines Pokalspiels → {d, t, datum}; datum aus dem Saisonkalender (Ankertag Sa/Mi des Termins ± Tage), sonst null
    pokalAnstoss: function(ri, i, alt) {
        const r = this.pokal && this.pokal.rounds[ri], z = ((alt ? this.pokalZeiten(ri) && r.zeiten : this.pokalZeiten(ri)) || {})[i];   // alt: ursprünglicher Termin einer abgesagten Partie
        if (!z) return null;
        const [d, t] = z.split(' '), a = this.terminDatum(alt ? r.matchday : this._cupTermin(r, r.matches[i]));
        let datum = null;
        if (a) { const diff = ({ So:0, Mo:1, Di:2, Mi:3, Do:4, Fr:5, Sa:6 })[d] - a.getDay(); datum = new Date(a); datum.setDate(a.getDate() + ((diff + 10) % 7) - 3); }
        return { d, t, datum };
    },
    // Amateurpokal: Anstoß-Slots GEMESSEN an 475 Pokalspielen 2025/26 von Mannschaften der Ebenen 8–11 (FuPa, Kreis-/Bezirks-/
    // Verbandspokale; tools/amateurpokal_anstoss_fupa.mjs, Nutzer 29.10.2026). we = Fr–Mo (265 Spiele, Slots ab 4 Spielen = 81 %),
    // mw = Di–Do (210 Spiele, 88 %). Kein Fernsehen, keine Zugpferde: die Partien fallen zufällig auf die Slots, nicht nach Stärke.
    _AMATEUR_SLOTS: {
        we: [{d:'So',t:'15:00',w:81},{d:'So',t:'14:00',w:28},{d:'Sa',t:'15:00',w:25},{d:'Sa',t:'14:00',w:19},{d:'So',t:'17:00',w:11},
             {d:'Sa',t:'13:00',w:9},{d:'Fr',t:'18:30',w:7},{d:'So',t:'13:00',w:6},{d:'Fr',t:'19:00',w:6},{d:'So',t:'10:00',w:6},
             {d:'So',t:'12:00',w:5},{d:'So',t:'16:00',w:4},{d:'Mo',t:'19:00',w:4},{d:'Fr',t:'19:30',w:4}],
        mw: [{d:'Mi',t:'19:00',w:39},{d:'Mi',t:'19:30',w:39},{d:'Do',t:'19:30',w:27},{d:'Do',t:'19:00',w:17},{d:'Di',t:'19:30',w:14},
             {d:'Mi',t:'18:30',w:11},{d:'Mi',t:'20:00',w:9},{d:'Do',t:'18:30',w:7},{d:'Di',t:'18:30',w:6},{d:'Di',t:'19:00',w:6},
             {d:'Mi',t:'18:00',w:5},{d:'Do',t:'20:00',w:4}]
    },
    _AMATEUR_MITTE: [0, 0, 1, 1, 0, 0, 1, 1, 1],   // Ankertag der Regeltermine ohne Saisonkalender (amateurTermine): Sa oder Mi
    // Anstoßzeiten einer ausgelosten Amateurpokal-Runde wie pokalZeiten: EINMAL je Auslosung festgelegt und in der Runde gespeichert
    // (r.zeiten: Spielindex → 'So 15:00'; r.zeitKey erkennt eine neue Auslosung). Anzahl je Slot nach größtem Rest, dann gemischt.
    amateurZeiten: function(ri) {
        const r = this.amateurpokal && this.amateurpokal.rounds[ri];
        if (!r || !r.matches.length) return null;
        let h = 5381; r.matches.forEach(m => { for (const c of m.hId + '>' + m.aId) h = ((h << 5) + h + c.charCodeAt(0)) | 0; });
        if (!r.zeiten || r.zeitKey !== h) {
            const mitte = this._kalAktiv() ? this._terminMitte(r.matchday) : !!this._AMATEUR_MITTE[ri];
            const slots = this._AMATEUR_SLOTS[mitte ? 'mw' : 'we'], n = r.matches.length;
            const W = slots.reduce((s, x) => s + x.w, 0), roh = slots.map(s => n * s.w / W), zahl = roh.map(Math.floor);
            roh.map((v, i) => [v - zahl[i], i]).sort((a, b) => b[0] - a[0]).slice(0, n - zahl.reduce((a, b) => a + b, 0)).forEach(([, i]) => zahl[i]++);
            const plaetze = [];
            slots.forEach((s, i) => { for (let c = 0; c < zahl[i]; c++) plaetze.push(s.d + ' ' + s.t); });
            for (let i = plaetze.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [plaetze[i], plaetze[j]] = [plaetze[j], plaetze[i]]; }
            const z = {};
            plaetze.forEach((p, i) => z[i] = p);
            r.zeiten = z; r.zeitKey = h;
        }
        return this._cupZeiten('ama', r);
    },
    // Anstoß eines Amateurpokalspiels → {d, t, datum} wie pokalAnstoss (Datum aus dem Saisonkalender, sonst null)
    amateurAnstoss: function(ri, i, alt) {
        const r = this.amateurpokal && this.amateurpokal.rounds[ri], z = ((alt ? this.amateurZeiten(ri) && r.zeiten : this.amateurZeiten(ri)) || {})[i];   // alt: ursprünglicher Termin einer abgesagten Partie
        if (!z) return null;
        const [d, t] = z.split(' '), a = this.terminDatum(alt ? r.matchday : this._cupTermin(r, r.matches[i]));
        let datum = null;
        if (a) { const diff = ({ So:0, Mo:1, Di:2, Mi:3, Do:4, Fr:5, Sa:6 })[d] - a.getDay(); datum = new Date(a); datum.setDate(a.getDate() + ((diff + 10) % 7) - 3); }
        return { d, t, datum };
    },
    // Liga: Anstoß-Slots eines Termins – Ebene (_ACTION_SLOTS), englische Woche (_ACTION_SLOTS_MW) oder gemessener
    // zeitgleicher Schlussspieltag (_ACTION_SCHLUSS, alle Spiele in EINEM Slot). ligaMd = Liga-Spieltag der Partien.
    _ligaSlots: function(md, lid, ligaMd) {
        const lvl = (this.leagues[lid] || {}).level || 9, mw = this._terminMitte(md);
        const letzter = this._ligaLetzterSpieltag()[lid];
        const schluss = letzter ? (this._ACTION_SCHLUSS[lid] || {})[letzter - (ligaMd || md)] : null;   // 0 = letzter, 1 = vorletzter
        return schluss ? [{ d: mw ? 'Mi' : schluss.d, t: schluss.t, w: 1 }]
             : mw ? (this._ACTION_SLOTS_MW_EBENE[lvl] || this._ACTION_SLOTS_MW) : (this._ACTION_SLOTS[lvl] || this._ACTION_SLOTS._);
    },
    // Anstoß aller Partien einer Liga an Termin md → { hId: {d, t, datum} }. FEST statt gewürfelt (Nutzer 29.10.2026: Vorschau
    // und Ergebnisse je Tag und Uhrzeit wie beim Pokal): Anzahl je Slot nach größtem Rest, Reihenfolge nach einem Hash aus
    // Saison, Termin und Paarung – gleiche Zeiten nach jedem Neuladen, ohne Speicher; der Action-Modus spielt genau diese.
    ligaAnstoss: function(md, lid) {
        if (!this.schedule[md]) return null;
        // abgesagte Partien behalten ihre Anstoßzeit: die Vorschau zeigt sie, bis der Termin da ist
        const aus = this.ligaAusfaelle(lid, md);   // Nachholspiele hinten, auch erneut abgesagte – sonst fehlen dem Termin alle Uhrzeitblöcke
        const ms = this.schedule[md].filter(m => m.lid === lid && !m.nh).concat(aus.filter(m => !m.nh), this.schedule[md].filter(m => m.lid === lid && m.nh), aus.filter(m => m.nh));
        if (!ms.length) return null;
        const y = this.startYear + (this.currentSeasonOffset || 0);
        const key = y + '|' + md + '|' + lid + '|' + ms.map(m => m.hId + '>' + m.aId).join(',');
        this._ligaZeitCache = this._ligaZeitCache || {};
        if (this._ligaZeitCache[md + '|' + lid] && this._ligaZeitCache[md + '|' + lid].key === key) return this._ligaZeitCache[md + '|' + lid].z;
        const slots = this._ligaSlots(md, lid, ms[0].md), n = ms.length;
        const W = slots.reduce((s, x) => s + x.w, 0), roh = slots.map(s => n * s.w / W), zahl = roh.map(Math.floor);
        roh.map((v, i) => [v - zahl[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, n - zahl.reduce((a, b) => a + b, 0)).forEach(([, i]) => zahl[i]++);
        const hash = s => { let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return h; };
        const reihe = ms.slice().sort((a, b) => hash(y + '|' + md + '|' + a.hId + '>' + a.aId) - hash(y + '|' + md + '|' + b.hId + '>' + b.aId));
        const anker = this.terminDatum(md), z = {};
        let k = 0;
        slots.forEach((s, i) => {
            let datum = null;
            if (anker) { const diff = ({ So:0, Mo:1, Di:2, Mi:3, Do:4, Fr:5, Sa:6 })[s.d] - anker.getDay(); datum = new Date(anker); datum.setDate(anker.getDate() + ((diff + 10) % 7) - 3); }
            for (let c = 0; c < zahl[i]; c++) { const m = reihe[k++]; z[m.hId] = { d: s.d, t: s.t, datum, aId: m.aId }; }
        });
        this._ligaZeitCache[md + '|' + lid] = { key, z };
        return z;
    },
    // Action-Tage einer Pokalrunde je Tiefe: 1 = je Tag, 2/3 = je Anstoßzeit, 4 = Konferenz je Tag (Match trägt t).
    // pokalZeit: Spielindex → 'Sa 15:30' (= pokalZeiten) für die Vorschau in der Pokalansicht.
    _pokalActionTage: function(ri, depth) {
        const zeit = this.pokalZeiten(ri), slotOf = {};
        const R = this.pokal.rounds[ri], heute = Object.entries(zeit).filter(([i]) => !R.matches[i].winnerId && this._cupTermin(R, R.matches[i]) === this.currentMatchday);
        heute.forEach(([i, z]) => { const [d, t] = z.split(' '); (slotOf[z] = slotOf[z] || { d, t, idx: [] }).idx.push(+i); });
        const slots = Object.values(slotOf).sort((a, b) => this._slotSort(a.d, a.t) - this._slotSort(b.d, b.t));
        slots.forEach(s => s.idx.sort((a, b) => a - b));
        if (depth === 2 || depth === 3) return slots.map(s => ({ key: s.d, label: `${s.d} ${s.t} (Pokal)`, sort: this._slotSort(s.d, s.t),
            pokalRound: ri, pokalIdx: s.idx, pokalZeit: zeit, matches: [] }));
        const tage = {};
        slots.forEach(s => (tage[s.d] = tage[s.d] || []).push(s));
        return Object.entries(tage).map(([d, ss]) => {
            const idx = [].concat(...ss.map(s => s.idx)), day = { key: d, label: `${this._DAY_LABEL[d]} (Pokal)`, sort: this._slotSort(d, ss[0].t), pokalRound: ri, pokalZeit: zeit };
            return depth === 4 ? { ...day, conf: true, matches: [].concat(...ss.map(s => s.idx.map(i => ({ pokalIdx: i, t: s.t })))) }
                               : { ...day, pokalIdx: idx, matches: [] };
        });
    },

    // Spieltagsplan für den Action-Modus bauen: gewählte Ligen → Tag/Uhrzeit-Steps (depth), Rest → 'rest'.
    _buildActionPlan: function(cfg) {
        const md = this.currentMatchday;
        const depth = cfg.depth || 1;                          // 1 = Tag (Fr/Sa/So), 2 = Uhrzeit
        const rest = [], byLid = {}, slotMap = {};             // slotMap key "d|t" → {d,t,matches}
        (this.schedule[md] || []).forEach(m => {
            // Partien eines zurückgezogenen Vereins nie live: _playMatches (rest) streicht sie bzw. wertet sie 2:0
            const zg = (this.teams[m.hId] && this.teams[m.hId].zg) || (this.teams[m.aId] && this.teams[m.aId].zg);
            if (cfg.leagues && cfg.leagues[m.lid] && !zg) (byLid[m.lid] = byLid[m.lid] || []).push(m);
            else rest.push(m);
        });
        Object.entries(byLid).forEach(([lid, ms]) => {
            // Anstoß je Partie fest aus ligaAnstoss (dieselben Zeiten wie Vorschau und Ergebnisblöcke; Slots: _ligaSlots)
            const zeit = this.ligaAnstoss(md, lid) || {};
            // depth 2/3 = je Uhrzeit-Slot; depth 1/4 = je Tag (bei 4 trägt jedes Match seine Anstoßzeit für die Konferenz)
            const bySlot = depth === 2 || depth === 3;
            ms.forEach(m => {
                const slot = zeit[m.hId] || (this._ligaSlots(md, lid, m.md)[0]);
                const key = bySlot ? slot.d + '|' + slot.t : slot.d;
                (slotMap[key] = slotMap[key] || { d:slot.d, t:slot.t, matches:[] }).matches.push(depth === 4 ? { ...m, t: slot.t } : m);
            });
        });
        const bySlot = depth === 2 || depth === 3;
        let dayList = Object.values(slotMap).map(s => ({
            key: s.d,
            label: bySlot ? `${s.d} ${s.t}` : this._DAY_LABEL[s.d],
            sort: bySlot ? this._slotSort(s.d, s.t) : this._DAY_ORDER[s.d] * 10000,
            matches: s.matches,
            halves: depth === 3,                                // depth 3: erst Halbzeit, dann Endstand
            conf: depth === 4                                   // depth 4: Echtzeit-Konferenz (Liga-Tage)
        }));
        if (cfg.pokal && this.pokal) {                          // Pokalrunde fällig → echte Tage + Anstoßzeiten (_pokalSlots)
            const ri = this._cupRunde(this.pokal, md);
            if (ri !== -1) {
                const pdays = this._pokalActionTage(ri, depth);
                if (pdays.length) {
                    pdays.sort((a, b) => a.sort - b.sort);
                    pdays[pdays.length - 1].pokalAdvance = true;
                    pdays.forEach(d => { if (depth === 3) d.halves = true; dayList.push(d); });
                }
            }
        }
        this._koTage(cfg, md, depth).forEach(d => dayList.push(d));   // Relegation, Aufstiegsspiele, Sonder-Relegation
        dayList.sort((a, b) => a.sort - b.sort);                 // gemeinsame Zeitachse über alle Ligen
        this.actionState = { md, days: dayList, cursor: 0, rest };
    },

    // ── K.-o.-Tage am Saisonende im Action-Modus (Nutzer 26.12.2026): Relegation/Aufstiegsspiele, wenn eine beteiligte Liga gewählt ist
    // (cfg.leagues), Sonder-Relegation mit cfg.ama. Nicht gewählte Duelle spielt _finalizeActionMatchday (_releTag/_sonderTag) mit.
    // Anstoß nach echten Ansetzungen (dfb.de 2025/2026): Relegation 20:30, Aufstiegsspiele Mi 19:00 und So 13:30; Sonder-Relegation
    // zur häufigsten Samstagszeit der Amateurpokale (_AMATEUR_SLOTS).
    _koZeit: function(k, i, t) { if (k === 'sonder' && this.terminDatum(t).getDay() === 3) return '19:00'; return (this.KO_ANSTOSS[k] || [])[i] || (this.terminDatum(t).getDay() === 0 ? '15:00' : '19:00'); },
    KO_ANSTOSS: { bl: ['20:30', '20:30'], zl: ['20:30', '20:30'], rl: ['19:00', '13:30'], byn: ['18:30', '18:30'], bys: ['18:30', '18:30'],
        nord: ['19:00', '15:00', '19:00'], sw: ['19:00', '14:00', '19:00'], sonder: ['15:00', '15:00'] },
    // day.ko = [{ art: 'rele', k, leg } | { art: 'sonder', lid, i }], je Eintrag gruppe (Überschrift) und t (Anstoß)
    _koTage: function(cfg, md, depth) {
        const K = this.kalender, out = {}, A = this.amateurpokal, bySlot = depth === 2 || depth === 3;
        // Amateurpokal-Runde (Nutzer 26.12.2026): Tage und Anstoßzeiten aus amateurAnstoss, dieselben wie im Reiter der Runde
        const ri = cfg.ama ? this._cupRunde(A, md) : -1;
        if (ri >= 0) {
            const live = ri >= this.AMATEUR_LIVE_AB;
            A.rounds[ri].matches.map((m, i) => ({ m, i, z: this.amateurAnstoss(ri, i) }))
                .filter(x => x.z && !x.m.winnerId && this._cupTermin(A.rounds[ri], x.m) === md && this.teams[x.m.hId] && this.teams[x.m.aId])
                .sort((a, b) => this._slotSort(a.z.d, a.z.t) - this._slotSort(b.z.d, b.z.t) || a.i - b.i).forEach(({ i, z }) => {
                    const k = bySlot ? z.d + z.t : z.d;
                    const day = out[k] = out[k] || { key: z.d, label: `${bySlot ? z.d + ' ' + z.t : this._DAY_LABEL[z.d]} (Amateurpokal)`, sort: this._slotSort(z.d, z.t),
                        koWort: 'Amateurpokal', ko: [], matches: [], halves: live && depth === 3, conf: live && depth === 4 };
                    day.ko.push({ art: 'ama', ri, i, t: z.t, gruppe: `Amateurpokal · ${A.rounds[ri].name}` });
                });
        }
        if (!this._kalAktiv()) return Object.values(out);
        const d = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][this.terminDatum(md).getDay()];
        const add = (t, wort, e) => { const day = out[t + wort] = out[t + wort] || { key: d, label: `${depth === 2 || depth === 3 ? d + ' ' + t : this._DAY_LABEL[d]} (${wort})`,
            sort: this._slotSort(d, t), koWort: wort, ko: [], matches: [], halves: depth === 3, conf: depth === 4 }; day.ko.push(Object.assign(e, { t })); };
        (K.rele || []).forEach(r => {
            const i = r.t.indexOf(md);
            if (i < 0 || !r.l.some(l => cfg.leagues && cfg.leagues[l])) return;
            const leg = i || r.t.length === 1 ? 'rueck' : 'hin', du = i ? (this.relegation && this.relegation.y === this.getFormattedSeason() && this.relegation.d[r.k]) : this._releDuellAnlegen(r.k);
            if (!du || du[leg] || (i && !du.hin)) return;
            const wort = r.k === 'rl' ? 'Aufstieg' : this._grpVon(r.k) && !this._grpHalt(this._grpVon(r.k)) ? 'Aufstiegsspiele' : 'Relegation';
            const hh = this._releHinHoch(r.k, du), hin = du.hin && (hh ? [du.hin.s2, du.hin.s1] : [du.hin.s1, du.hin.s2]);   // aus Sicht des Rückspiels (Heim zuerst)
            add(this._koZeit(r.k, i, md), wort, { art: 'rele', k: r.k, leg,
                gruppe: `${this._RELE[r.k].name} · ${du.e ? 'neutraler Platz' : i ? `Rückspiel (Hinspiel ${hin[0]}:${hin[1]})` : 'Hinspiel'}` });
        });
        (K.runden || []).forEach(r => {
            const i = r.t.indexOf(md);
            if (i < 0 || !r.l.some(l => cfg.leagues && cfg.leagues[l])) return;
            const du = this._rundeHolen(r.k, i === 0); if (!du) return;
            this._rundePaare(du, i).forEach(p => { if (!du.sp.some(x => x.r === i && x.h === p.h))
                add(this._koZeit(r.k, i, md), 'Aufstiegsrunde', { art: 'runde', k: r.k, r: i, p, gruppe: `${this._RUNDEN[r.k].name} · ${i + 1}. Spieltag` }); });
        });
        const T = K.sonder, si = T ? T.indexOf(md) : -1;
        if (cfg.ama && si >= 0 && A) {
            if (!A.sonderPlan || A.sonderPlan.y !== this.getFormattedSeason()) this._sonderPlanen();
            const runde = si ? 'Finale' : 'Halbfinale';
            (A.sonder || []).forEach(sr => sr.spiele.forEach((m, i) => { if (m.r === runde && !m.winnerId)
                add(this._koZeit('sonder', si, this.kalender.sonder[si]), 'Sonder-Rel.', { art: 'sonder', lid: sr.lid, i, gruppe: `Sonder-Relegation ${this.leagues[sr.lid].name} · ${runde}` }); }));
        }
        return Object.values(out);
    },
    // Partien eines K.-o.-Tags ausrechnen, ohne sie einzutragen → [{…Eintrag, ko: true, hId, aId, home, away, s1, s2, parts, winner, decided, pso, buch}]
    _koRechnen: function(day) {
        return day.ko.map(e => {
            let L, buch = null;
            if (e.art === 'rele') {
                const x = this._releRechnen(this.relegation.d[e.k], e.leg, true);
                if (!x) return null;
                L = x.live; buch = { s: x.s, winnerId: x.winnerId };
            } else if (e.art === 'runde') {
                const x = this._rundeSpiel(e.p);
                if (!x) return null;
                const hz = this._splitHalves(x.s1, x.s2);
                L = { hId: e.p.h, aId: e.p.a, s1: x.s1, s2: x.s2, winner: null, decided: 'reg', pso: null, parts: [{ label: '1. Halbzeit', h: hz.h1, a: hz.h2 }, { label: 'Endstand', h: x.s1, a: x.s2 }] };
                buch = x;
            } else {
                const ama = e.art === 'ama', A = this.amateurpokal;
                const m = ama ? A.rounds[e.ri].matches[e.i] : A.sonder.find(x => x.lid === e.lid).spiele[e.i];
                const x = this._simulateKnockoutStaged(this.teams[m.hId], this.teams[m.aId], ama ? this._amateurNoise(e.ri) : 9);
                L = { hId: m.hId, aId: m.aId, s1: x.score1, s2: x.score2, parts: x.parts, winner: x.winner, decided: x.decided, pso: x.pso };
            }
            return Object.assign({}, e, L, { ko: true, home: this.teams[L.hId].name, away: this.teams[L.aId].name, buch });
        }).filter(Boolean);
    },
    _koBuchen: function(live) {
        (live || []).forEach(x => {
            if (x.art === 'rele') return this._releBuchen(this.relegation.d[x.k], x.leg, x.buch);
            if (x.art === 'runde') return this._rundeBuchen(this.relegation.d[x.k], x.r, x.p, x.buch);
            if (x.art === 'ama') {
                const m = this.amateurpokal.rounds[x.ri].matches[x.i];
                m.hGoals = x.s1; m.aGoals = x.s2; m.winnerId = x.winner === 'h' ? x.hId : x.aId;
                m.nv = x.decided === 'aet'; m.penalties = x.decided === 'pen'; m.pso = x.pso || null;
                return;
            }
            const sr = this.amateurpokal.sonder.find(s => s.lid === x.lid);
            this._sonderBuchen(sr, sr.spiele[x.i], { score1: x.s1, score2: x.s2, winner: x.winner, decided: x.decided, pso: x.pso });
        });
        // Amateurpokal: letzte Partie der Runde gespielt → nächste Runde auslosen
        const a = (live || []).find(x => x.art === 'ama'), R = a && this.amateurpokal.rounds[a.ri];
        if (R) { this.amateurpokal.hasNewResults = true; if (!R.played && R.matches.every(m => m.winnerId)) this._advanceAmateurRound(a.ri); }
    },

    startActionMatchday: function(cfg) {
        if (this.currentMatchday >= this.totalMatchdays) return false;
        this._mdVorher = this.matchdayResults; this._releVorher = JSON.stringify(this.relegation || null);   // für confVerwerfen
        this._beginMatchday();
        this._buildActionPlan(cfg);
        return true;
    },

    // Einen Action-Tag spielen; nach dem letzten Tag finalisieren. Gibt {day, done, phase} zurück.
    // depth 3 (halves): erster Klick = Halbzeit (vorsimuliert, NICHT auf Tabelle), zweiter Klick = Endstand.
    playActionStep: function() {
        const st = this.actionState;
        if (!st) return null;
        const day = st.days[st.cursor];
        let phase = null;
        if (day) {
            if (day.ko) {
                // gestaffelt wie der DFB-Pokal: 1. HZ → 90′ → (Verl. 1. HZ → n.V.) → (Elfmeter); ohne Halbzeit-Tiefe alles auf einmal
                if (!day.live) { day.live = this._koRechnen(day); day.stage = 0; day.maxParts = Math.max(...day.live.map(x => x.parts.length), 2); }
                day.stage++;
                if (!day.halves || day.stage >= day.maxParts) {
                    this._koBuchen(day.live);
                    day.results = []; day.played = true; day.phase = 'FT'; this.actionLive = null; phase = 'FT'; st.cursor++;
                } else { day.phase = 'HZ'; this.actionLive = { koTag: true, stage: day.stage, live: day.live }; phase = 'HZ'; }
            } else if (day.pokalRound != null && day.halves) {
                // DFB-Pokal Halbzeit-Modus: gestaffelt 1.HZ → 90′ → (Verl. 1./2. HZ) → (Elfmeter); 2–5 Teile
                const r = this.pokal && this.pokal.rounds[day.pokalRound], idx = day.pokalIdx || [];
                if (!day.stage) {
                    const NOISE = [16,16,12,12,9,9]; const noise = NOISE[day.pokalRound] != null ? NOISE[day.pokalRound] : 8;
                    day.plive = idx.map(i => {
                        const m = r.matches[i], h = this.teams[m.hId], a = this.teams[m.aId];
                        if (!h || !a) return null;
                        const sim = this._simulateKnockoutStaged(h, a, noise);
                        return { i, hId:m.hId, aId:m.aId, home:h.name, away:a.name, parts:sim.parts, score1:sim.score1, score2:sim.score2, winner:sim.winner, decided:sim.decided, pso:sim.pso };
                    }).filter(Boolean);
                    day.maxParts = Math.max(...day.plive.map(x => x.parts.length), 2);
                    day.stage = 1; day.phase = 'HZ';
                    this.actionLive = { pokal:true, round: day.pokalRound, stage: 1, live: day.plive }; phase = 'HZ';
                } else {
                    day.stage++;
                    if (day.stage >= day.maxParts) {
                        // letzter Teil = finale Enthüllung + ins Bracket schreiben + ggf. Runde fortschreiben
                        day.plive.forEach(x => { const m = r.matches[x.i]; m.hGoals = x.score1; m.aGoals = x.score2; m.winnerId = x.winner==='h'?x.hId:x.aId; m.nv = x.decided==='aet'; m.penalties = x.decided==='pen'; m.pso = x.pso || null; });
                        this.pokal.hasNewResults = true;
                        if (day.pokalAdvance) this._advancePokalRound(day.pokalRound);
                        day.results = []; day.played = true; day.phase = 'FT'; this.actionLive = null; phase = 'FT';
                        if (!this.fastMode) this.sortTables();
                        st.cursor++;
                    } else {
                        this.actionLive = { pokal:true, round: day.pokalRound, stage: day.stage, live: day.plive }; phase = 'HZ';
                    }
                }
            } else if (day.pokalRound != null) {
                const r = this.pokal && this.pokal.rounds[day.pokalRound];
                if (r) { this._playPokalMatches(day.pokalRound, (day.pokalIdx || []).map(i => r.matches[i])); if (day.pokalAdvance) this._advancePokalRound(day.pokalRound); }
                day.results = []; day.played = true; st.cursor++;
                if (!this.fastMode) this.sortTables();
            } else if (day.halves && day.phase !== 'FT') {
                if (!day.phase) {
                    // Liga-Halbzeit: Endergebnisse vorab simulieren + HZ ableiten, aber NICHT auf die Tabelle anwenden
                    day.live = (day.matches || []).map(m => {
                        const h = this.teams[m.hId], a = this.teams[m.aId];
                        if (!h || !a) return null;
                        const res = this.simulateMatch(h, a);
                        const hz = this._splitHalves(res.score1, res.score2);
                        return { lid:m.lid, hId:m.hId, aId:m.aId, home:h.name, away:a.name, s1:res.score1, s2:res.score2, hz1:hz.h1, hz2:hz.h2 };
                    }).filter(Boolean);
                    day.phase = 'HZ'; this.actionLive = day.live; phase = 'HZ';
                } else {
                    const b = this.matchdayResults.length;
                    (day.live || []).forEach(r => this._applyResult(r));
                    day.results = this.matchdayResults.slice(b);
                    day.phase = 'FT'; day.played = true; this.actionLive = null; phase = 'FT';
                    if (!this.fastMode) this.sortTables();
                    st.cursor++;
                }
            } else {
                const b = this.matchdayResults.length; this._playMatches(day.matches); day.results = this.matchdayResults.slice(b);
                day.played = true; st.cursor++;
                if (!this.fastMode) this.sortTables();
            }
        }
        let done = false;
        if (st.cursor >= st.days.length) { this._finalizeActionMatchday(); done = true; }
        if (!this.fastMode) this.saveGame();
        return { day: day || null, done, phase };
    },

    _finalizeActionMatchday: function() {
        const st = this.actionState;
        this._playMatches(st.rest || []);                          // nicht gewählte Ligen in einem Rutsch
        if (!this.fastMode) this.sortTables();
        if (this.matchdayResults.length) {
            this.matchdayHistory.push(this._mdEintrag(st.md));
            if (this.matchdayHistory.length > 80) this.matchdayHistory.shift();
        }
        const pokalHandled = st.days.some(d => d.pokalRound != null && d.played);
        if (this.pokal && !pokalHandled) {
            const ri = this._cupRunde(this.pokal, st.md);
            if (ri !== -1) this.simulatePokalRound(ri);
        }
        this.playDueAmateurRound(st.md);   // Amateurpokal ist nicht Teil des Action-Plans (bis zu 128 Partien/Runde)
        this._releTag(st.md); this._sonderTag(st.md);   // wie playNextMatchday – fehlte hier bis 26.12.2026
        this.actionState = null;
    },

    // ── Live-Konferenz (depth 4) ──────────────────────────────────────────────
    // Tag vorsimulieren: Endstände + Tor-Minuten je Match; idempotent (Reload → gleiche Daten).
    // Liga-Tag → simulateMatch+HZ; Pokal-Tag (day.pokalRound) → _simulateKnockoutStaged (inkl. Verläng./Elfmeter).
    confPrepareDay: function(day) {
        if (day.live) return day.live;
        if (day.ko) {
            day.live = this._koRechnen(day).map(x => Object.assign(x, { events: this._goalMinutesFromParts(x.parts) }));
        } else if (day.pokalRound != null) {
            const r = this.pokal.rounds[day.pokalRound];
            const NOISE = [16,16,12,12,9,9], noise = NOISE[day.pokalRound] != null ? NOISE[day.pokalRound] : 8;
            day.live = (day.matches || []).map(m => {
                const pm = r.matches[m.pokalIdx], h = this.teams[pm.hId], a = this.teams[pm.aId];
                if (!h || !a) return null;
                const sim = this._simulateKnockoutStaged(h, a, noise);
                return { ko:true, idx:m.pokalIdx, hId:pm.hId, aId:pm.aId, home:h.name, away:a.name, t:m.t,
                         s1:sim.score1, s2:sim.score2, winner:sim.winner, decided:sim.decided, pso:sim.pso,
                         events: this._goalMinutesFromParts(sim.parts) };
            }).filter(Boolean);
        } else {
            day.live = (day.matches || []).map(m => {
                const h = this.teams[m.hId], a = this.teams[m.aId];
                if (!h || !a) return null;
                const res = this.simulateMatch(h, a);
                const hz = this._splitHalves(res.score1, res.score2);
                return { lid:m.lid, hId:m.hId, aId:m.aId, home:h.name, away:a.name, t:m.t,
                         s1:res.score1, s2:res.score2, hz1:hz.h1, hz2:hz.h2,
                         events: this._goalMinutes(res.score1, res.score2, hz.h1, hz.h2) };
            }).filter(Boolean);
        }
        day.conf = 'running';   // bewusst KEIN Speichern: gebucht und gespeichert wird erst mit „Fertig“ (confCommitDay)
        return day.live;
    },
    // „Abbrechen“ in der Konferenz (Nutzer 26.12.2026): Ergebnisse verwerfen, nichts buchen. War es der erste Tag des Spieltags,
    // ist auch der Spieltag wieder ungeöffnet; frühere Tage desselben Spieltags bleiben gespielt.
    confVerwerfen: function() {
        const st = this.actionState, day = st && st.days[st.cursor];
        if (!day || !day.conf || day.played) return;
        delete day.live; day.conf = true;
        if (st.cursor > 0) return;
        this.actionState = null; this.actionLive = null;
        this.currentMatchday--;
        [this.pokal, this.amateurpokal].forEach(P => P && this._cupZurueck(P.rounds, this.currentMatchday));   // Absagen dieses Termins
        this.matchdayResults = this._mdVorher || [];
        if (this._releVorher) this.relegation = JSON.parse(this._releVorher);   // beim Öffnen angelegte Paarungen
    },
    // Konferenz-Tag verbuchen: vorsimulierte Ergebnisse anwenden, cursor++, ggf. Spieltag finalisieren.
    confCommitDay: function() {
        const st = this.actionState; if (!st) return;
        const day = st.days[st.cursor]; if (!day || !day.conf || day.played) return;
        if (day.ko) { this._koBuchen(day.live); day.results = []; }
        else if (day.pokalRound != null) {                         // Pokal ins Bracket schreiben
            const r = this.pokal.rounds[day.pokalRound];
            (day.live || []).forEach(x => { const m = r.matches[x.idx]; m.hGoals = x.s1; m.aGoals = x.s2; m.winnerId = x.winner === 'h' ? x.hId : x.aId; m.nv = x.decided === 'aet'; m.penalties = x.decided === 'pen'; m.pso = x.pso || null; });
            this.pokal.hasNewResults = true;
            if (day.pokalAdvance) this._advancePokalRound(day.pokalRound);
            day.results = [];
        } else {
            const b = this.matchdayResults.length;
            (day.live || []).forEach(r => this._applyResult(r));
            day.results = this.matchdayResults.slice(b);
        }
        day.played = true; day.conf = 'done'; st.cursor++;
        if (!this.fastMode) this.sortTables();
        if (st.cursor >= st.days.length) this._finalizeActionMatchday();
        if (!this.fastMode) this.saveGame();
    },

    simulateFullSeason: function() {
        // Knopf „Saison“/„Multi-Saison“ mitten im Action-Spieltag: ihn erst zu Ende spielen. Bis v0.8.247.1 fielen seine offenen Partien weg
        // (33 statt 34 Spiele in der ganzen Bundesliga, 26.12.2026).
        while (this.actionState) {
            const d = this.actionState.days[this.actionState.cursor];
            if (d && d.conf && !d.played) { this.confPrepareDay(d); this.confCommitDay(); } else this.playActionStep();
        }
        while(this.currentMatchday < this.totalMatchdays) { this.playNextMatchday(); }
        if (this.fastMode) this.sortTables();
    },

    // Saisonstart-Reihenfolge je Verein anhand Vorsaison-Platzierung in der NEUEN Liga:
    // Absteiger (kamen aus höherer Liga) oben, Verbleiber nach letztem Rang, Aufsteiger unten (~wie 16.).
    // Wird als finaler Tiebreaker in sortTables genutzt → greift v.a. an Tag 0 (alle Stats gleich).
    _assignStartRanks: function() {
        const prev = (this.history && this.history.length) ? this.history[this.history.length - 1].teams : null;
        const lvl = lid => (this.leagues[lid] ? this.leagues[lid].level : 99);
        Object.values(this.teams).forEach(t => {
            if (!t.leagueId) { t.startRank = 99999; return; }
            const curLvl = lvl(t.leagueId);
            const p = prev ? prev[t.id] : null;
            const pLid = p ? (Array.isArray(p) ? p[0] : p.leagueId) : null;
            const pRank = p ? (Array.isArray(p) ? p[1] : p.rank) || 50 : 50;
            if (pLid) {
                const prevLvl = lvl(pLid);
                const bucket = prevLvl < curLvl ? -1 : prevLvl > curLvl ? 1 : 0; // Absteiger oben, Aufsteiger unten
                t.startRank = bucket * 1000 + pRank;
            } else {
                t.startRank = 500 - (t.strength || 50); // ohne Vorsaison (1. Saison): nach Stärke
            }
        });
    },

    sortTables: function() {
        const buckets = {};
        Object.values(this.teams).forEach(t => {
            if(!t.leagueId) return;
            if(!buckets[t.leagueId]) buckets[t.leagueId] = [];
            buckets[t.leagueId].push(t);
        });
        Object.keys(buckets).forEach(lid => {
            const arr = buckets[lid];
            this._rueckzugNachziehen(arr, lid);                         // Rückzug während der Saison (rechnet die Liga ggf. neu)
            arr.forEach(t => this._abzugNachziehen(t, arr.length));   // Punktabzug vor dem Sortieren (auch nach Rückgängig)
            arr.sort((a,b) => {
                if (b.stats.pts !== a.stats.pts) return b.stats.pts - a.stats.pts;
                const da = a.stats.gf - a.stats.ga, db = b.stats.gf - b.stats.ga;
                if (db !== da) return db - da;
                if (b.stats.gf !== a.stats.gf) return b.stats.gf - a.stats.gf;
                return (a.startRank ?? 1e9) - (b.startRank ?? 1e9); // Tag 0 (alle Stats gleich): Vorsaison-Reihenfolge
            });
            // H2H-Tiebreaker innerhalb punktgleicher Gruppen (DFL Kriterien 3-5)
            const basicKey = t => `${t.stats.pts}_${t.stats.gf - t.stats.ga}_${t.stats.gf}`;
            let i = 0;
            while (i < arr.length) {
                let j = i + 1;
                while (j < arr.length && basicKey(arr[j]) === basicKey(arr[i])) j++;
                if (j - i > 1) {
                    const sorted = this.h2hTiebreak(arr.slice(i, j), lid);
                    arr.splice(i, j - i, ...sorted);
                }
                i = j;
            }
            // Zurückgezogene Mannschaft steht immer am Ende (gilt als erster Absteiger)
            if (arr.some(t => t.zg)) { const neu = arr.filter(t => !t.zg).concat(arr.filter(t => t.zg)); arr.splice(0, arr.length, ...neu); }
            arr.forEach((t, i) => t.rank = i + 1);
        });
    },

    h2hTiebreak: function(group, lid) {
        const ids = new Set(group.map(t => t.id));
        const h2h = {};
        group.forEach(t => { h2h[t.id] = { pts: 0, gd: 0, gf: 0, away: 0 }; });
        (this.seasonResults || []).forEach(r => {
            if (r.an || r.lid !== lid || !ids.has(r.hId) || !ids.has(r.aId)) return;   // annullierte Spiele zählen nicht
            h2h[r.hId].gf += r.s1; h2h[r.hId].gd += r.s1 - r.s2;
            h2h[r.aId].gf += r.s2; h2h[r.aId].gd += r.s2 - r.s1;
            h2h[r.aId].away += r.s2;
            if (r.s1 > r.s2) h2h[r.hId].pts += 3;
            else if (r.s1 < r.s2) h2h[r.aId].pts += 3;
            else { h2h[r.hId].pts++; h2h[r.aId].pts++; }
        });
        return [...group].sort((a, b) => {
            const ha = h2h[a.id], hb = h2h[b.id];
            if (hb.pts  !== ha.pts)  return hb.pts  - ha.pts;   // 3. H2H Punkte
            if (hb.gd   !== ha.gd)   return hb.gd   - ha.gd;    // 3. H2H Tordiff
            if (hb.gf   !== ha.gf)   return hb.gf   - ha.gf;    // 3. H2H Tore
            if (hb.away !== ha.away) return hb.away - ha.away;   // 4. H2H Auswärtstore
            const awa = a.stats.awayGf || 0, awb = b.stats.awayGf || 0;
            if (awb !== awa) return awb - awa;                    // 5. Alle Auswärtstore
            return (b.strength || 0) - (a.strength || 0);        // → geteilter Platz
        });
    },

    // KADER DER ZWEITEN (Nutzer 27.12.2026: „höherwertiger Kader, aber genauso gut gehen die Spieler wieder weg“, keine geskriptete Rettung):
    // Reserven von Vereinen aus Liga 1–3 sind im Schnitt etwas besser besetzt (RES_KADER), der Kader schwankt in Wellen (RES_WELLE, wie
    // die Form), und der Punkteschnitt wirkt fließend ab dem 1. Spiel in BEIDE Richtungen: unten kommt eher Hilfe, oben werden eher
    // Spieler hochgezogen (RES_TABELLE je Punkt Abstand zu RES_SCHNITT, gedämpft wie RES_TRAEGE Durchschnittsspiele). Nur auf der üblichen
    // Ebene oder darunter (STR_RES_SOLL), nicht in der 3. Liga. Ändert t.strength nicht; hängt nur an Verein, seasonSeed, Spielen und
    // Punkten – „rückgängig“ und _saisonStaerke rechnen also dasselbe nach. p/pts optional (Vorgabe: aktueller Stand).
    _kaderHilfe: function(t, p, pts) {
        if (!t || !t.isReserve || !t.leagueId) return 0;
        const e = this.teams[t.parentId], L = e && this.leagues[e.leagueId];
        if (!L || L.level > 3 || (this.leagues[t.leagueId] || {}).level < Math.round(this.STR_RES_SOLL[L.level])) return 0;
        if (p == null) { p = (t.stats && t.stats.p) || 0; pts = (t.stats && t.stats.pts) || 0; }
        const schnitt = (pts + this.RES_SCHNITT * this.RES_TRAEGE) / (p + this.RES_TRAEGE);
        const h = this.RES_KADER + this._form(t.id + '|kader', p + 1) / this.STR_FORM_SD * this.RES_WELLE + (this.RES_SCHNITT - schnitt) * this.RES_TABELLE;
        return Math.max(-this.RES_MAX, Math.min(this.RES_MAX, h));
    },
    // Stärke, mit der ein Verein gerade antritt (Anzeige): Grundstärke + Kader-Schwankung der Reserve
    staerkeJetzt: function(t) { return t && t.strength != null ? Math.max(1, Math.round(t.strength + this._kaderHilfe(t))) : null; },
    // Durchschnittliche Stärke der laufenden Saison je Reserve mit Kader-Schwankung { id: Stärke } – aus den Ergebnissen nachgerechnet,
    // geht in den Saison-Schnappschuss (Stärkeverlauf). Die nächste Saison rechnet weiter mit der Grundstärke (calculateStrengths).
    _saisonStaerke: function() {
        const Z = {}, out = {};
        (this.seasonResults || []).forEach(r => { if (r.an) return;
            [[r.hId, r.s1, r.s2], [r.aId, r.s2, r.s1]].forEach(([id, gf, ga]) => {
                const t = this.teams[id]; if (!t || !t.isReserve) return;
                const z = Z[id] = Z[id] || { p: 0, pts: 0, s: 0, n: 0 };
                if (!r.w) { z.s += this._kaderHilfe(t, z.p, z.pts); z.n++; }
                z.p++; z.pts += gf > ga ? 3 : gf === ga ? 1 : 0;
            }); });
        for (const id in Z) if (Z[id].n && this.teams[id].strength != null) out[id] = Math.max(1, Math.round(this.teams[id].strength + Z[id].s / Z[id].n));
        return out;
    },

    // Ligaspiel. Bis v0.8.128 wurde der Sieger ueber margin bestimmt und die Torzahl danach
    // GLEICHVERTEILT aus 1..4 gezogen - 4:0 war damit das hoechstmoegliche Ligaergebnis ueberhaupt,
    // und untere Ligen spielten genauso torarm wie die Bundesliga. Jetzt dasselbe Poisson-Modell
    // wie im Pokal (_goalRates). Remis entstehen dabei von selbst, der alte Sonderzweig entfaellt.
    simulateMatch: function(t1, t2) {
        const s1 = (t1.strength || 50) + this._kaderHilfe(t1);
        const s2 = (t2.strength || 50) + this._kaderHilfe(t2);
        const f = this.STR_FORM;                                  // Tagesform-Amplitude
        const p1 = s1 + this._tagesform(t1.id, f) + this.GOAL_HOME; // leichter Heimvorteil
        const p2 = s2 + this._tagesform(t2.id, f);
        const r = this._goalRates(p1, p2, s1, s2);
        let g1 = this._torZiehung(r.h, r.fade), g2 = this._torZiehung(r.a, r.fade);
        // Remis-Korrektur (Dixon-Coles-Gedanke): zwei unabhaengige Poisson-Ziehungen liefern
        // systematisch zu wenige Unentschieden - reale Ligen haben ~25 %, das reine Modell ~17 %.
        // Knappe, torarme Ergebnisse werden deshalb anteilig auf Remis gezogen, meist nach oben
        // (1:0 -> 1:1), seltener nach unten (1:0 -> 0:0) - GOAL_DRAW_UP. Bei 50:50 endeten in der
        // Bundesliga 31 % aller Unentschieden torlos, real sind es 23 %.
        // NUR in der Liga: im K.-o. ist ein Remis kein Ergebnis, sondern Verlaengerung.
        if (Math.abs(g1 - g2) === 1 && g1 + g2 <= 3 && Math.random() < r.draw) {
            if (Math.random() < r.drawUp) { const m = Math.max(g1, g2); g1 = m; g2 = m; }
            else { const m = Math.min(g1, g2); g1 = m; g2 = m; }
        }
        return { score1: g1, score2: g2 };
    },

    // Luftlinie in km (Haversine) – für Testspiel-Nachbarn
    _distKm: function(a, b) {
        if (!a || !b || a.lat == null || b.lat == null) return Infinity;
        if ((a.lat === 0 && a.lon === 0) || (b.lat === 0 && b.lon === 0)) return Infinity;
        const R = 6371, toR = Math.PI / 180;
        const dLat = (b.lat - a.lat) * toR, dLon = (b.lon - a.lon) * toR;
        const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLon / 2) ** 2;
        return 2 * R * Math.asin(Math.sqrt(h));
    },

    // Stärke für Testspiele; ligalose Vereine (kein leagueId/strength) bekommen 20 (< 8. Liga ≈ 29)
    _friendlyStrength: function(t) {
        if (t.strength != null) return t.strength;
        const lvl = (t.leagueId && this.leagues[t.leagueId]) ? this.leagues[t.leagueId].level : null;
        return lvl ? Math.min(99, Math.round(109 - lvl * 10)) : 20;
    },

    friendliesGenerated: function(window, season) {
        season = season || this.getFormattedSeason();
        return (this.friendlies || []).some(f => f.season === season && f.window === window);
    },

    // Nachbarliste eines Vereins (nächste K Teams nach Luftlinie). Koordinaten sind STATISCH →
    // einmal berechnen + cachen (entscheidend für Multi-Sim-Tempo, sonst O(Hosts×AlleTeams) pro Saison).
    _neighborList: function(host, all) {
        if (!this._nbrCache) this._nbrCache = {};
        if (this._nbrCache[host.id]) return this._nbrCache[host.id];
        const list = all.filter(o => o.id !== host.id)
            .map(o => ({ id: o.id, d: this._distKm(host, o) }))
            .filter(o => o.d !== Infinity)
            .sort((a, b) => a.d - b.d)
            .slice(0, 64); // 64 nächste reichen für 3 Spiele + Auffüllung weit über 50 km
        return (this._nbrCache[host.id] = list);
    },

    // Testspiele: 3 pro Profiverein (Liga 1-3, keine Reserve) gegen Nachbarn im 50-km-Umkreis
    // (jede Liga inkl. ligalos, keine 2. Mannschaften); <3 im Umkreis → mit Nächstgelegenen auffüllen.
    // Gegenseitigkeit: treffen sich zwei Profivereine, zählt das Spiel für beide. Nur letzte 5 Saisons behalten.
    generateFriendlies: function(window) {
        if (!this.friendlies) this.friendlies = [];
        if (this.friendliesGenerated(window)) return 0;
        const season = this.getFormattedSeason(), off = this.currentSeasonOffset;
        const RADIUS = 50, PER = 3;
        const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
        const all = Object.values(this.teams).filter(t => !t.isReserve && t.lat != null && !(t.lat === 0 && t.lon === 0));
        const hosts = all.filter(t => t.leagueId === '1' || t.leagueId === '2' || t.leagueId === '3');
        const need = {}; hosts.forEach(h => need[h.id] = PER);
        const pairKey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
        const pairs = new Set();
        let created = 0;
        shuffle(hosts.slice()).forEach(h => {
            if (need[h.id] <= 0) return;
            const ranked = this._neighborList(h, all);
            const pool = shuffle(ranked.filter(o => o.d <= RADIUS).map(o => o.id));
            const beyond = ranked.filter(o => o.d > RADIUS).map(o => o.id); // Nächstgelegene zuerst (Auffüllung)
            // Kandidat gültig, wenn Paarung neu ist und der Gegner kein bereits "voller" Profiverein ist
            // (Profis: need[x] definiert; <=0 → schon 3 Spiele → nicht erneut ziehen, sonst >3)
            const ok = x => !pairs.has(pairKey(h.id, x)) && !(need[x] != null && need[x] <= 0);
            const pick = () => {
                while (pool.length)   { const x = pool.shift();   if (ok(x)) return x; }
                while (beyond.length) { const x = beyond.shift(); if (ok(x)) return x; }
                return null;
            };
            while (need[h.id] > 0) {
                const oppId = pick();
                if (oppId == null) break;
                pairs.add(pairKey(h.id, oppId));
                const res = this.simulateMatch(
                    { id: h.id,   strength: this._friendlyStrength(this.teams[h.id]) },
                    { id: oppId,  strength: this._friendlyStrength(this.teams[oppId]) });
                this.friendlies.push({ season, off, window, hId: h.id, aId: oppId, s1: res.score1, s2: res.score2 });
                created++;
                need[h.id]--;
                if (need[oppId] != null && need[oppId] > 0) need[oppId]--; // Gegenseitigkeit
            }
        });
        // Pruning: nur Testspiele der letzten 5 Saisons behalten (Speicher/Multi-Sim)
        this.friendlies = this.friendlies.filter(f => f.off == null || (off - f.off) < 5);
        return created;
    },

    // Automatik: Pre-Testspiele zu Saisonbeginn, Winter-Testspiele ab Spieltag 17 (kein Button nötig)
    ensureSeasonFriendlies: function() {
        this.generateFriendlies('pre');
        if (this.currentMatchday >= this._winterSlot()) this.generateFriendlies('winter');
    },

    // offset: fuer eine ANDERE als die laufende Saison rechnen (Aufstiegsplan vor- und rueckwaerts).
    // Ohne Argument wie bisher die laufende Saison.
    getPromotionInfo: function(offset) {
        const off = offset == null ? this.currentSeasonOffset : offset;
        const year = ((off % 3) + 3) % 3;   // auch fuer negative Offsets (Saisons vor dem Sim-Start)
        let direct = ["Regionalliga West", "Regionalliga Südwest"];
        let playoff = [];
        if(year === 0) { direct.push("Regionalliga Nord"); playoff = ["Regionalliga Nordost", "Regionalliga Bayern"]; }
        else if(year === 1) { direct.push("Regionalliga Nordost"); playoff = ["Regionalliga Nord", "Regionalliga Bayern"]; }
        else { direct.push("Regionalliga Bayern"); playoff = ["Regionalliga Nord", "Regionalliga Nordost"]; }
        return { direct: direct, playoff: playoff, year: year };
    },

    // Darf dieser Verein auf Ziel-Level aufsteigen? Spiegelt exakt die RESERVE-SPERRE in
    // processSeasonTransition (Schritt 5). Wird VOR der Planung gefragt, damit ein gesperrter
    // Meister seinen Platz an den Nächstplatzierten abgibt, statt ihn ersatzlos verfallen zu lassen.
    // ebeneVon (optional): Ebene der höheren Mannschaft in der NÄCHSTEN Saison. Steigt Werder II in die
    // Liga ab, in die Werder III aufsteigen würde, ist die III schon jetzt gesperrt (und der Zweite rückt nach).
    // ── Punktabzug, Aufstiegsverzicht, Zwangsabstieg/Rückzug nach der Saison (Fix-Liste, Nutzer 08.11.2026) ──
    // Anteile je Mannschaft und Saison, je Ebene [übrige, Ost], gemessen in echten Daten: tools/rueckzug_messung.cjs,
    // docs/rueckzug_messung/bericht.txt (fussball.de 2001–2025, Vereinsfolgen 1995–2025). Ost lag 2–6× höher, Rheinland nicht.
    // Unter 3 Fällen ist die Messung keine Aussage – dort der Wert der Nachbarn bzw. ein kleiner Rest („nie 0 %“, Nutzer).
    // Die Entscheidung ist fest je Verein + Saison (Hash statt Zufallszustand): Anzeige, „Spieltag rückgängig“ und Saisonwechsel
    // sehen dasselbe. Rückzug WÄHREND der Saison (annullieren oder werten?) ist bewusst noch offen (Nutzer 08.11.2026).
    STRAFE_ABZUG:     { 1: [.002, .002], 2: [.02, .02], 3: [.018, .018], 4: [.041, .05], 5: [.021, .021], 6: [.017, .039], 7: [.013, .013], 8: [.002, .002] },
    STRAFE_ABZUG_MED: { 1: 3, 2: 3, 3: 5, 4: 5, 5: 3, 6: 2, 7: 3, 8: 3 },   // Median der Abzüge je Ebene
    STRAFE_VERZICHT:  { 2: [.003, .003], 3: [.003, .003], 4: [.025, .025], 5: [.055, .055], 6: [.017, .11], 7: [.02, .02], 8: [.02, .02] },
    STRAFE_ZWANG:     { 1: [.001, .001], 2: [.006, .006], 3: [.005, .011], 4: [.0012, .0017], 5: [.003, .003], 6: [.003, .003], 7: [.003, .003], 8: [.002, .002] },
    _strafeZahl: function(id, art) {   // [0,1), fest je Spielstand, Verein, Saison und Art (FNV-1a) – saveId: jeder Spielstand eigene Geschichte
        const s = String(this.saveId || '') + '|' + id + '|' + this.getFormattedSeason() + '|' + art;
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
        return (h >>> 0) / 4294967296;
    },
    _strafeOst: function(lid) { return /Mecklenburg|Brandenburg|Berlin|Thüringen|Sachsen|Nordost/.test(((this.leagues[lid] || {}).region || '').replace(/Niedersachsen/g, '')); },
    _strafeP: function(tab, lid) { const l = this.leagues[lid], e = l && tab[l.level]; return e ? e[this._strafeOst(lid) ? 1 : 0] : 0; },
    // Aufstiegsverzicht (Geld, Stadion, Lizenz der höheren Liga): in der Anzeige erst im letzten Saisonviertel, im Saisonwechsel immer.
    // Wirkt wie die Reserve-Sperre (_darfAufsteigen) – der Nächstplatzierte rückt nach.
    _verzichtet: function(t) {
        if (!t || !t.leagueId || t.isReserve || !this.leagues[t.leagueId] || this.leagues[t.leagueId].level <= 1) return false;
        if (this.totalMatchdays && this.currentMatchday < 0.75 * this.totalMatchdays) return false;
        return this._strafeZahl(t.id, 'verzicht') < this._strafeP(this.STRAFE_VERZICHT, t.leagueId);
    },
    // Punktabzug (Lizenzauflagen, Insolvenz, Sportgericht): wirksam ab einem festen Anteil der eigenen Spiele (25–90 %), Höhe um den
    // gemessenen Median, selten ein Vielfaches (Insolvenz). Steht in stats.abzug; sortTables zieht ihn nach – auch nach „Spieltag
    // rückgängig“, das die Stats aus den Ergebnissen neu aufbaut. n = Vereine der Liga.
    _abzugNachziehen: function(t, n) {
        const s = t.stats;
        if (!s || s.abzug || !t.leagueId) return;
        const a = this._abzugPlan(t, n);
        if (!a || (s.p || 0) < a.ab) return;
        s.abzug = a.pkt; s.pts -= a.pkt;
    },
    // null oder { pkt, ab }: Punktabzug von pkt Punkten ab dem ab-ten eigenen Spiel (fest je Spielstand/Verein/Saison)
    _abzugPlan: function(t, n) {
        if (!t.leagueId || !this.leagues[t.leagueId]) return null;
        const p = this._strafeP(this.STRAFE_ABZUG, t.leagueId);
        if (!p || this._strafeZahl(t.id, 'abzug') >= p) return null;
        const med = this.STRAFE_ABZUG_MED[this.leagues[t.leagueId].level] || 3, z = this._strafeZahl(t.id, 'abzugWie');
        return { pkt: Math.max(1, Math.round(z < 0.05 ? med * (3 + 60 * z) : med * (0.4 + 1.2 * z))),
                 ab: Math.round(2 * Math.max(1, n - 1) * (0.25 + 0.65 * this._strafeZahl(t.id, 'abzugWann'))) };
    },

    // ── Rückzug WÄHREND der Saison (Nutzer 08.11.2026: „nach der echten Häufigkeit alle Varianten zulassen“) ──
    // Anteil je Ebene [übrige, Ost] aus fussball.de 2001–2025 (tools/rueckzug_messung.cjs), Wertungsart je Ebene aus 790 echten
    // Rückzügen (tools/rueckzug_zeitpunkt.cjs, docs/rueckzug_saison/zeitpunkt.txt). Ebene 1–4 immer annulliert (Verbandsregel 3. Liga/RL).
    //   A annulliert – alle Spiele gestrichen · C Hinrunde zählt, Rückrunde gestrichen (Rückzug in der Hinrunde: wie A)
    //   D bis zum Rückzug gespielt zählt, Rest gestrichen · B alles gewertet, jedes Restspiel 2:0 für den Gegner
    // Der Verein steht immer am Ende und fällt beim Saisonwechsel wie ein Zwangsabsteiger (1b). Annullierte Spiele bleiben in
    // seasonResults (r.an, für Rekorde – Nutzer 08.11.2026), zählen aber in keiner Tabelle; Wertungen tragen r.w.
    STRAFE_RUECKZUG: { 1: [.0005, .0005], 2: [.001, .001], 3: [.002, .002], 4: [.003, .003], 5: [.003, .01], 6: [.004, .0054], 7: [.002, .002], 8: [.001, .001] },
    RUECKZUG_ART: { 4: [['A', 1]], 6: [['A', .59], ['C', .09], ['D', .08], ['B', .24]], 8: [['A', .65], ['C', .05], ['D', .15], ['B', .14]] },
    // null oder { k: Rückzug nach dem k-ten eigenen Spiel, v: Wertungsart } – fest je Spielstand, Verein und Saison
    _rueckzugPlan: function(t, n) {
        const l = this.leagues[t.leagueId];
        if (!l) return null;
        const p = this._strafeP(this.STRAFE_RUECKZUG, l.id);
        if (!p || this._strafeZahl(t.id, 'rzs') >= p) return null;
        const tab = this.RUECKZUG_ART[l.level <= 4 ? 4 : l.level <= 6 ? 6 : 8];
        let z = this._strafeZahl(t.id, 'rzsArt'), v = tab[tab.length - 1][0];
        for (const [a, q] of tab) { if (z < q) { v = a; break; } z -= q; }
        const voll = 2 * Math.max(1, n - 1), k = Math.max(1, Math.round(voll * (0.1 + 0.8 * this._strafeZahl(t.id, 'rzsWann'))));
        if (v === 'C' && k < n - 1) v = 'A';   // Rückzug noch in der Hinrunde: annulliert, wie bei den Verbänden
        return { k, v };
    },
    // ── Sonder-Abstieg: Art und Zeitpunkt (Nutzer 14.11.2026: „wann der Sonder-Abstieg feststeht, realistisch machen“) ──
    // Gezählt in 92 Wikipedia-Saisonartikeln 3. Liga/Regionalligen 2008/09–2025/26 (tools/zwangsabstieg_gruende.cjs,
    // docs/rueckzug_messung/zwangsabstieg_gruende.md): Ebene 3 1 von 7 während der Saison (Insolvenz), Rest Lizenz im Juni;
    // Ebene 4 Insolvenz 8 (28 %), kein Lizenzantrag 10 (34 %, steht im März/April fest), 11 nach der Saison. Ebene 1–2 und ab 5
    // nicht gezählt: dort steht alles nach der Saison fest (Lizenz bzw. Abmeldung). Häufigkeit bleibt STRAFE_ZWANG – nur der
    // Zeitpunkt der Meldung ist neu. Rest der Tabelle = nach der Saison.
    ZWANG_ART: { 3: [['insolvenz', .15]], 4: [['insolvenz', .30], ['antrag', .35]] },
    _zwangArt: function(t) {
        const l = this.leagues[t.leagueId];
        let z = this._strafeZahl(t.id, 'zwangArt');
        for (const [a, q] of (l && this.ZWANG_ART[l.level]) || []) { if (z < q) return a; z -= q; }
        return l && l.level <= 4 ? 'lizenz' : 'abmeldung';
    },
    // null oder { art, k }: der Zwangsabstieg steht nach dem k-ten eigenen Spiel fest. Gleiche Entscheidung wie im Saisonwechsel (1b):
    // wer während der Saison zurückzieht (_rueckzugPlan), hat dort seine eigene Meldung. n = Vereine der Liga.
    _zwangPlan: function(t, n) {
        const l = this.leagues[t.leagueId];
        if (!l || this._rueckzugPlan(t, n)) return null;
        const p = this._strafeP(this.STRAFE_ZWANG, l.id);
        if (!p || this._strafeZahl(t.id, 'zwang') >= p) return null;
        const art = this._zwangArt(t), voll = 2 * Math.max(1, n - 1), w = this._strafeZahl(t.id, 'zwangWann');
        const k = art === 'insolvenz' ? voll * (0.25 + 0.6 * w) : art === 'antrag' ? voll * (0.7 + 0.15 * w) : voll;
        return { art, k: Math.max(1, Math.min(voll, Math.round(k))) };
    },
    // Meldungen der laufenden Saison einer Liga, die bis jetzt feststehen: Rückzug (t.zg) und Zwangsabstieg (_zwangPlan).
    // [{ id, art: zg|insolvenz|antrag|lizenz|abmeldung, k, v?, t: Kalendertermin, md: Liga-Spieltag }] – t/md = Termin des k-ten Spiels
    // (Spielplan this.schedule; ohne Kalender md = k). Leer für das Archiv. Prüfung tools/sonder_meldung_check.cjs
    sonderMeldungen: function(lid) {
        const arr = Object.values(this.teams).filter(t => t.leagueId === lid);
        const key = lid + '|' + (this.seasonResults || []).length + '|' + this.currentMatchday + '|' + this.getFormattedSeason();
        this._smCache = this._smCache || {};
        if (this._smCache[lid] && this._smCache[lid].key === key) return this._smCache[lid].v;
        const out = [];
        for (const t of arr) {
            const pl = t.zg ? { art: 'zg', k: t.zg.k, v: t.zg.v } : this._zwangPlan(t, arr.length);
            if (!pl) continue;
            // Lizenz/Abmeldung: am Saisonende der Liga – nicht nach k Spielen, denn Spiele gegen einen zurückgezogenen Gegner
            // fallen weg und die volle Zahl wird nie erreicht (Prüfung: Bremer SV 29 von 30, Zwangsabstieg ohne Meldung)
            if (pl.art === 'lizenz' || pl.art === 'abmeldung') {
                const L = this.kalender && this.kalender.liga && this.kalender.liga[lid];
                if (L && L.length ? this.currentMatchday < L[L.length - 1] : this.currentMatchday < this.totalMatchdays) continue;
                out.push(Object.assign({ id: t.id }, pl, L && L.length ? { t: L[L.length - 1], md: L.length } : { t: null, md: this.totalMatchdays }));
                continue;
            }
            const gesp = (this.seasonResults || []).filter(r => r.lid === lid && (r.hId === t.id || r.aId === t.id)).length;
            if (gesp < pl.k) continue;
            out.push(Object.assign({ id: t.id }, pl, this._kTermin(lid, t.id, pl.k)));
        }
        this._smCache[lid] = { key, v: out };
        return out;
    },
    // ── „Steht fest“ (Nutzer 14.11.2026: reguläre Meisterschaften, Aufstiege, Europapokalplätze, Relegationen beider Richtungen und
    // Abstiege kennzeichnen – in Tabelle und Spieltags-Schlagzeilen, nicht im Kalender) ──
    // Je Verein beste und schlechteste mögliche Endplatzierung aus Punkten (nach Abzug) und Restspielen laut Spielplan (this.schedule):
    // best = 1 + wer schon mehr Punkte hat, als der Verein noch erreichen kann; schlecht = 1 + wer ihn noch erreichen ODER einholen kann
    // (Gleichstand gilt als verloren – lieber einen Spieltag später fest als zu früh). Gekennzeichnet wird nur, wenn beide Grenzen in
    // derselben FESTEN Zone liegen (calcZones fixUp/varUp/fixDown, Liga 1/2 Platz 16 = Relegation); Plätze, die von anderen Ligen
    // abhängen (Kaskade, Amateurpokal vor dem Sechzehntelfinale), bleiben offen. Rückzieher (zg) und feststehende Zwangsabsteiger (ZA)
    // stehen außerhalb: sie belegen einen Absteigerplatz (wie 1b) und steigen nicht auf. Ein späterer Lizenzentzug ANDERER kann einen
    // „feststehenden“ Absteiger noch retten – wie in echt (Havelse 2026).
    // bisMd: Stand nach dem md-ten Liga-Spieltag (null = jetzt). → { id: meister|auf|cl|el|ecl|rele_up|rele_down|ab }. Prüfung tools/steht_fest_check.cjs
    stehtFest: function(lid, bisMd, zonen, nurPlatz) {
        const l = this.leagues[lid];
        if (!l) return {};
        const arr = Object.values(this.teams).filter(t => t.leagueId === lid), n = arr.length;
        if (n < 2) return {};
        // Spielplan der Liga: je Paarung die Liga-Spieltage ALLER Auftritte (aufsteigend). Kleine Ligen spielen eine Drei-/Vierfachrunde
        // (39 Ligen auf Ebene 6–8, z. B. Verbandsliga Baden 14 Vereine/273 Spiele) – dieselbe Paarung kommt dort 2–4-mal vor.
        // Nutzerbefund 15.11.2026: „Meister – Aufstieg sicher“ mit offenen Spielen, weil nach Paarungen statt nach Spielen gezählt wurde.
        // Jetzt: das k-te Ergebnis einer Paarung gehört zu ihrem k-ten Auftritt; Restspiele = Auftritte ohne Ergebnis bis bisMd.
        const S = this.schedule || {}, occ = {}, rest = {}, mdMax = { v: 0 };
        arr.forEach(t => rest[t.id] = 0);
        // Nachholspiele zählen ab ihrem neuen Termin (_standMd), nicht ab ihrer alten Spieltagsnummer
        const kal = this._kalAktiv();
        Object.entries(S).forEach(([t, ms]) => { let st = null; (ms || []).forEach(m => {
            if (m.lid !== lid || !m.md) return;
            const md = kal ? (st == null ? st = this._standMd(lid, +t) : st) : m.md;
            (occ[m.hId + '|' + m.aId] = occ[m.hId + '|' + m.aId] || []).push(md); if (md > mdMax.v) mdMax.v = md;
        }); });
        Object.values(occ).forEach(a => a.sort((x, y) => x - y));
        const gespielt = {}, pts = {}, nr = {}, gezaehlt = {};
        arr.forEach(t => { gespielt[t.id] = 0; pts[t.id] = 0; });
        const bis = bisMd == null ? Infinity : bisMd;
        (this.seasonResults || []).forEach(r => {
            if (r.lid !== lid || pts[r.hId] == null || pts[r.aId] == null) return;
            const key = r.hId + '|' + r.aId, k = nr[key] = (nr[key] || 0) + 1, md = (occ[key] || [])[k - 1];
            if (md != null && md > bis) return;
            if (md == null && bisMd != null) return;   // ohne Spielplanzuordnung nur im Jetzt-Stand
            gezaehlt[key] = (gezaehlt[key] || 0) + 1;
            if (r.an) return;
            gespielt[r.hId]++; gespielt[r.aId]++;
            if (r.s1 > r.s2) pts[r.hId] += 3; else if (r.s1 < r.s2) pts[r.aId] += 3; else { pts[r.hId]++; pts[r.aId]++; }
        });
        Object.entries(occ).forEach(([key, mds]) => {
            const offen = Math.max(0, mds.length - (gezaehlt[key] || 0)), [h, a] = key.split('|');
            if (rest[h] != null) rest[h] += offen; if (rest[a] != null) rest[a] += offen;
        });
        if (!mdMax.v) arr.forEach(t => { rest[t.id] = 999; });   // ohne Spielplan: Restspiele unbekannt → nichts steht fest
        // Punktabzug: wirkt ab seinem Spiel; ein noch kommender Abzug kann die eigenen Punkte nur senken (zählt für „max“ nicht)
        arr.forEach(t => { const a = this._abzugPlan(t, n); if (a && gespielt[t.id] >= a.ab) pts[t.id] -= a.pkt; });
        const ausser = new Set(arr.filter(t => t.zg).map(t => t.id));
        const za = new Set((typeof this.sonderMeldungen === 'function' ? this.sonderMeldungen(lid) : []).filter(m => m.art !== 'zg' && (bisMd == null || (kal && m.t != null ? this._standMd(lid, m.t) : m.md) <= bisMd)).map(m => m.id));
        const pool = arr.filter(t => !ausser.has(t.id) && !za.has(t.id));
        const max = id => pts[id] + 3 * rest[id];
        const grenzen = (t, gruppe) => {
            let best = 1, schlecht = 1;
            for (const o of gruppe) {
                if (o.id === t.id) continue;
                if (pts[o.id] > max(t.id)) best++;
                if (max(o.id) >= pts[t.id]) schlecht++;
            }
            return { best, schlecht };
        };
        const z = (zonen || this.calcZones())[lid] || { fixUp: 0, varUp: 0, fixDown: 0, varDown: 0 };
        // Abfrage für EINEN Verein (4. Parameter): schlechtestmöglicher Platz im Pool + Zahl aller Abstiegsplätze (fix + variabel) –
        // für den Reserve-Meister (_ersteSicher)
        if (nurPlatz) {
            const t = arr.find(x => x.id === nurPlatz);
            if (!t) return null;
            return { schlecht: grenzen(t, pool.includes(t) ? pool : arr).schlecht, N: pool.length, unten: (z.fixDown || 0) + (z.varDown || 0), za: za.has(t.id) || ausser.has(t.id) };
        }
        const out = {};
        // oben: alle außer Rückziehern (ein Zwangsabsteiger kann Meister werden, steigt aber nicht auf)
        const oben = arr.filter(t => !ausser.has(t.id));
        // Aufstiegsrecht sicher verneint: Zwangsabsteiger, Aufstiegsverzicht (Hash), Reserve unter gesperrter Erster bleibt Bedrohung
        const ohneRecht = t => za.has(t.id) || (l.level > 1 && this._strafeZahl(t.id, 'verzicht') < this._strafeP(this.STRAFE_VERZICHT, lid));
        const berechtigt = oben.filter(t => !ohneRecht(t));
        oben.forEach(t => {
            const g = grenzen(t, oben);
            // Meister mit Aufstiegs-Zusatz (Nutzer 15.11.2026: „ein Meister steigt nicht automatisch auf“): meister_auf ✓ (sicherer
            // direkter Platz, berechtigt, Liga > 8 – sonst hält ihn der Liga-Schutz), meister_rele ↕ (Liga ohne direkten Aufstieg →
            // Aufstiegsspiel), meister_nein ✗ (Zwangsabsteiger, Aufstiegsverzicht ab dem letzten Saisonviertel), meister = offen/Bundesliga
            // (Reserve: Recht hängt an der Ersten)
            if (g.schlecht === 1) out[t.id] = l.level === 1 ? 'meister'
                : (za.has(t.id) || this._verzichtet(t)) ? 'meister_nein'
                : ohneRecht(t) ? 'meister'
                // Reserve (Nutzerbefund 15.11.2026: Waldhof U21 Meister der Verbandsliga Baden ohne Haken, stieg aber auf): sicher, sobald die
                // Erste nicht mehr absteigen kann – dann bleibt die Reserve sicher unter ihr
                : (t.isReserve && !this._ersteSicher(t, lid, bisMd, zonen)) ? 'meister'
                : (z.fixUp >= 1 && n > 8 && this._darfAufsteigen(t, l.level - 1)) ? 'meister_auf'
                : (!z.fixUp && z.varUp && this._darfAufsteigen(t, l.level - 1)) ? 'meister_rele' : 'meister';   // Recht auch fürs Aufstiegsspiel (Hansa II, Erste schon 3. Liga)
            // Bundesliga: Europapokal nach Wettbewerb (Nutzer 14.11.2026: „aufgliedern“), gezeigt wird, was MINDESTENS sicher ist –
            // Live-Regel 1–4 Champions League, 5 Europa League, 6 Conference League
            if (l.level === 1) { if (!out[t.id]) out[t.id] = g.schlecht <= 4 ? 'cl' : g.schlecht <= 5 ? 'el' : g.schlecht <= 6 ? 'ecl' : undefined; if (!out[t.id]) delete out[t.id]; return; }
            if (t.isReserve || ohneRecht(t) || !this._darfAufsteigen(t, l.level - 1)) return;
            // Aufstiegsränge zählen nur unter den Berechtigten (aufstiegsZonen überspringt die anderen); als Bedrohung zählt jeder
            // „sicher vorn“ nur, wer sicher aufsteigen darf (keine Reserve – deren Sperre hängt an der Ersten): sonst rückt man nach
            const gb = { best: 1 + berechtigt.filter(o => o.id !== t.id && !o.isReserve && pts[o.id] > max(t.id)).length, schlecht: g.schlecht };
            if (z.fixUp && gb.schlecht <= z.fixUp) out[t.id] = out[t.id] || 'auf';
            else if (z.varUp && gb.best > z.fixUp && gb.schlecht <= z.fixUp + z.varUp && !out[t.id]) out[t.id] = 'rele_up';
        });
        // unten: im Pool ohne Rückzieher/Zwangsabsteiger; die belegen je einen festen Absteigerplatz
        const N = pool.length, ab = this._abstiegSicher(lid, n, n - N, zonen || this.calcZones());
        const releDown = (l.level === 1 || l.level === 2) && n === N;   // Platz 16 nur ohne Sonderfälle eindeutig
        pool.forEach(t => {
            if (out[t.id]) return;
            const g = grenzen(t, pool);
            if (ab && g.best > N - ab && this._abstiegPlatz(t, lid, ab)) out[t.id] = 'ab';
            else if (releDown && g.best > N - (z.fixDown || 0) - 1 && g.schlecht <= N - (z.fixDown || 0)) out[t.id] = 'rele_down';   // Platz 16
        });
        return out;
    },
    // Hat die Liga, in die DIESER Verein absteigen würde (findTarget nach Region – kann zur Nachbar-Oberliga gehören), Platz für bis zu ab
    // Absteiger? Sonst kann der Überschuss-Stopp ihn halten (Prüfung: VfB Krieschow, NOFV-Oberliga Süd → Brandenburg-Liga)
    _abstiegPlatz: function(t, lid, ab) {
        const l = this.leagues[lid];
        if (l.level + 1 < 6) return true;
        const ziel = this.findTarget(t, l.level + 1, lid);
        if (!ziel) return false;
        const cap = Math.min((ziel.max || 18) + 3, 20), groesse = Object.values(this.teams).filter(x => x.leagueId === ziel.id).length;
        return cap - groesse >= ab;
    },
    // Kann die Erste einer Reserve sicher nicht mehr absteigen (schlechtester Platz über allen Abstiegsplätzen, kein Zwangsabsteiger)?
    // bisMd ist der Spieltag der Reserve-Liga – über den Kalendertermin in den Spieltag der Liga der Ersten umrechnen
    // Alle HÖHEREN Mannschaften des Vereins zählen (Erste und bei einer III auch die II – _darfAufsteigen; Prüfung: Werder Bremen III
    // Meister mit ✓, aber die II hätte noch auf ihre Ebene fallen können)
    _ersteSicher: function(t, lid, bisMd, zonen) {
        const lv = this.leagues[lid] && this.leagues[lid].level;
        const hoeher = Object.values(this.teams).filter(x => x.id !== t.id && x.leagueId && this.leagues[x.leagueId] && this.leagues[x.leagueId].level < lv
            && (x.id === t.parentId || (x.isReserve && x.parentId === t.parentId)));
        if (!hoeher.length) return false;
        const K = this.kalender, L = K && K.liga && K.liga[lid];
        return hoeher.every(p => {
            let pMd = null;
            if (bisMd != null) {
                const LP = K && K.liga && K.liga[p.leagueId];
                if (!L || !LP) return false;
                pMd = this._standMd(p.leagueId, this._standTermin(lid, bisMd));
            }
            const r = this.stehtFest(p.leagueId, pMd, zonen, p.id);
            return !!r && !r.za && r.schlecht <= r.N - r.unten;
        });
    },
    // Gehört JEDER Verein der Liga c beim Aufstieg in die Liga lid? NOFV-Region: je nach Heimat Oberliga Nord oder Süd – dann ist der
    // Zugang nicht sicher (Prüfung 28.12.2026: Blau-Weiß 90 Berlin blieb als fester Absteiger, der Aufsteiger ging in die andere Staffel)
    _aufstiegNur: function(c, lid) {
        const key = [this.saveId, this.getFormattedSeason(), c, lid].join('|'), C = this._anCache && this._anCache.src === this.teams ? this._anCache : (this._anCache = { src: this.teams });
        if (C[key] === undefined) C[key] = Object.values(this.teams).filter(t => t.leagueId === c).every(t => {
            const heim = t.berlinHome, z = this.findTarget(t, this.leagues[lid].level, c);
            if (t.berlinHome !== heim) { if (heim === undefined) delete t.berlinHome; else t.berlinHome = heim; }   // Abfrage vergibt keine Heimatstaffel
            return !!z && z.id === lid;
        });
        return C[key];
    },
    // Wie viele der festen Abstiegsplätze steigen auch im ungünstigsten Fall ab? Der Schrumpf-Schutz im Saisonwechsel (4b) streicht
    // feste Abstiege, wenn die Liga sonst unter ihre Mindestgröße fiele – das hängt von Zu- und Abgängen anderer Ligen ab (Prüfung:
    // 3. Liga Platz 17, Sachsenliga, Berlin blieben trotz „fest“ drin). Gerechnet wie 4b: Größe − höchstens Aufsteiger (fix + Relegation)
    // − feste Absteiger + SICHERE Zugänge (Aufsteiger der Ligen darunter, Absteiger der Liga darüber, wenn sie nur hierher können);
    // was unter der Mindestgröße fehlt, kann gestrichen werden. z = Zwangsabsteiger/Rückzieher der Liga (belegen je einen Platz, 1b).
    _abstiegSicher: function(lid, n, zw, zonen) {
        const l = this.leagues[lid], z = zonen[lid] || {};
        const base = z.fixDown || 0;
        // Bodenliga: wer in den Amateurpokal muss, hängt an dessen Aufsteigern und an Zwangsabsteigern der ganzen Pyramide (ersetzen den
        // Pokal-Absteiger, _applyAmateurPromotions) – steht erst im Saisonwechsel fest
        if (!base || (l.level >= 5 && !(this.DOWN_MAP[lid] || []).length)) return 0;
        const unter = Object.keys(this.leagues).filter(c => this.UP_MAP[c] === lid || (l.level <= 2 && this.leagues[c].level === l.level + 1));
        const ueber = this.UP_MAP[lid] || (l.level <= 3 ? Object.keys(this.leagues).find(p => this.leagues[p].level === l.level - 1) : null);
        const kinderVonUeber = ueber ? Object.keys(this.leagues).filter(c => this.UP_MAP[c] === ueber || (this.leagues[ueber].level <= 2 && this.leagues[c].level === this.leagues[ueber].level + 1)) : [];
        let zu = unter.reduce((s, c) => s + (this._aufstiegNur(c, lid) ? (zonen[c] || {}).fixUp || 0 : 0), 0);
        if (ueber && kinderVonUeber.length === 1) zu += Math.max(0, ((zonen[ueber] || {}).fixDown || 0) - 1);   // einer könnte selbst gestrichen werden
        const min = l.min || (l.level === 3 ? 20 : l.level === 4 ? 18 : 8);
        const proj = n - ((z.fixUp || 0) + (z.varUp || 0)) - base + zu;
        let sicher = Math.max(0, base - zw - Math.max(0, min - proj));
        // Abstiegsduell der NOFV-Oberligen: der Verlierer geht zusätzlich, dafür kann der Schrumpf-Schutz einen festen Absteiger halten
        if ((lid === '5-8' || lid === '5-9') && this._grpAn() && (z.releDown || (this.relegation && this.relegation.y === this.getFormattedSeason() && this.relegation.d.no1))) sicher = Math.max(0, sicher - 1);
        // Überschuss-Stopp (Ausführung, Zielliga ab Ebene 6): ist die Liga darunter voll (min(max+3, 20)), bleibt der Absteiger.
        // Wohin ein Absteiger geht, entscheidet seine Region – also zählt die vollste Zielliga (Prüfung: Landesliga Südwest Ost)
        if (l.level + 1 >= 6) unter.forEach(c => {
            const cap = Math.min((this.leagues[c].max || 18) + 3, 20), groesse = Object.values(this.teams).filter(x => x.leagueId === c).length;
            sicher = Math.min(sicher, Math.max(0, cap - groesse));
        });
        return sicher;
    },
    // Alle Zwangsabsteiger/Rückzieher dieser Saison samt Ziel – Saisonwechsel (1b) und Sonder-Relegation am Saisonende (_sonderPlanen)
    // rechnen mit derselben Funktion; nach dem letzten Spieltag aller Ligen kommt beide Male dasselbe heraus.
    _zwangBestimmen: function() {
        const zwang = new Map();   // id -> { t, lid, ziel (Liga oder null = ligalos), fall }
        for (const t of Object.values(this.teams)) {
            const l = this.leagues[t.leagueId];
            if (!l) continue;
            // während der Saison zurückgezogen (t.zg): immer, wie ein Zwangsabsteiger; sonst nach STRAFE_ZWANG
            if (!t.zg) { const p = this._strafeP(this.STRAFE_ZWANG, l.id); if (!p || this._strafeZahl(t.id, 'zwang') >= p) continue; }
            const { ziel, fall } = this._zwangZiel(t);
            zwang.set(t.id, { t, lid: l.id, ziel, fall, zg: t.zg || null, g: t.zg ? null : this._zwangArt(t) });
        }
        // „Die Zweite wird zur Ersten“ (Nutzer 08.11.2026): fiele die Erste auf die Ebene ihrer höchsten Reserve oder darunter (auch
        // ligalos), übernimmt sie deren Ligaplatz – der Verein spielt mit der Ersten dort weiter, wo bisher die Zweite spielte. Die Reserve
        // gibt den Platz ab und wird ligalos (Amateurpokal). Sonst stünde die Zweite über der Ersten. Nicht, wenn die Reserve selbst Zwangsabsteiger ist.
        for (const z of [...zwang.values()]) {
            const t = z.t;
            if (t.isReserve) continue;
            const lv = this.leagues[z.lid].level;
            const res = Object.values(this.teams).filter(r => r.isReserve && r.parentId === t.id && r.leagueId && this.leagues[r.leagueId] && !zwang.has(r.id))
                .sort((a, b) => this.leagues[a.leagueId].level - this.leagues[b.leagueId].level)[0];
            if (!res) continue;
            const rLvl = this.leagues[res.leagueId].level;
            if (rLvl < lv || (z.ziel ? z.ziel.level : 99) < rLvl) continue;   // auch bei gleicher Ebene (Bodenliga, Internationale)
            z.ziel = this.leagues[res.leagueId]; z.tausch = res;
            zwang.set(res.id, { t: res, lid: res.leagueId, ziel: null, fall: 0, platzFuer: t });
        }
        return zwang;
    },
    // Dieselbe Liste für Anzeige und Vorausschau, aber nur, was schon gemeldet ist (sonderMeldungen) – nie vorab verraten. Im
    // Saisonwechsel gilt _zwangJetzt (alle). Reserven, deren Platz die Erste übernimmt (platzFuer), gehören dazu.
    _zwangBekannt: function() {
        if (this._zwangJetzt instanceof Map) return this._zwangJetzt;
        const key = [this.saveId, this.getFormattedSeason(), this.currentMatchday, (this.seasonResults || []).length].join('|'), C = this._zbCache;
        if (C && C.key === key && C.src === this.teams) return C.v;
        const da = new Set(Object.keys(this.leagues).flatMap(l => this.sonderMeldungen(l).map(m => m.id))), v = new Map();
        if (da.size) this._zwangBestimmen().forEach((z, id) => { if (da.has(id) || (z.platzFuer && da.has(z.platzFuer.id))) v.set(id, z); });
        this._zbCache = { key, src: this.teams, v };
        return v;
    },
    // Ziel eines Zwangsabsteigers: meist 2 Ebenen tiefer, selten 3; unter der Bodenliga seiner Heimat ligalos (ziel null).
    // Saisonwechsel (1b) und Vorschau im Reiter „Sonder-Relegation“ (App._renderAmateurSonder) rechnen hiermit.
    _zwangZiel: function(t) {
        const l = this.leagues[t.leagueId];
        const fall = this._strafeZahl(t.id, 'zwangTief') < 0.1 ? 3 : 2, zielLvl = l.level + fall;
        const floorId = this.homeFloorLeagueId(t), floorLvl = floorId && this.leagues[floorId] ? this.leagues[floorId].level : 99;
        let ziel = zielLvl <= floorLvl ? this.findTarget(t, zielLvl, l.id) : null;
        if (ziel && ziel.level !== zielLvl) ziel = null;
        return { ziel, fall, floorId };
    },
    // Termin (Kalender-Slot t, Liga-Spieltag md) des k-ten Spiels eines Vereins nach dem Spielplan
    _kTermin: function(lid, id, k) {
        const S = this.schedule || {}, ts = Object.keys(S).map(Number).sort((a, b) => a - b);
        let n = 0;
        for (const t of ts) for (const m of S[t] || []) {
            if (m.lid !== lid || (m.hId !== id && m.aId !== id)) continue;
            if (++n === k) return { t: this.kalender ? t : null, md: m.nh ? this.ligaMd(lid, t) : m.md || t };
        }
        return { t: null, md: k };
    },

    // Aus sortTables: hat ein Verein sein k-tes Spiel gemacht, Ergebnisse markieren (an/w) und die Liga neu rechnen. Funktioniert auch
    // nachträglich (Schnellsimulation spielt weiter – dann werden die Spiele nach k gestrichen bzw. in 2:0-Wertungen umgeschrieben).
    _rueckzugNachziehen: function(arr, lid) {
        const n = arr.length;
        let neu = false;
        for (const t of arr) {
            if (t.zg) continue;
            const pl = this._rueckzugPlan(t, n);
            if (!pl) continue;
            const rs = (this.seasonResults || []).filter(r => r.lid === lid && (r.hId === t.id || r.aId === t.id));
            if (rs.length < pl.k) continue;
            const gesehen = new Set();
            rs.forEach((r, i) => {
                const geg = r.hId === t.id ? r.aId : r.hId, hin = !gesehen.has(geg);
                gesehen.add(geg);
                if (i < pl.k) { if (pl.v === 'A' || (pl.v === 'C' && !hin)) r.an = 1; }
                else if (pl.v === 'B') { if (!r.w) { r.w = 1; r.s1 = r.hId === t.id ? 0 : 2; r.s2 = r.hId === t.id ? 2 : 0; } }
                else r.an = 1;
            });
            t.zg = { v: pl.v, k: pl.k };
            neu = true;
        }
        if (neu) this._ligaStatsNeu(lid, arr);
    },
    // Stats einer Liga aus seasonResults neu (ohne annullierte Spiele). Punktabzug setzt sortTables danach wieder (_abzugNachziehen).
    _ligaStatsNeu: function(lid, arr) {
        const leer = () => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
        arr.forEach(t => { t.stats = Object.assign(leer(), { awayGf: 0 }); t.homeStats = leer(); t.awayStats = leer(); });
        const ap = (s, gf, ga) => { s.p++; s.gf += gf; s.ga += ga; if (gf > ga) { s.w++; s.pts += 3; } else if (gf < ga) s.l++; else { s.d++; s.pts += 1; } };
        (this.seasonResults || []).forEach(r => {
            if (r.lid !== lid || r.an) return;
            const h = this.teams[r.hId], a = this.teams[r.aId];
            if (!h || !a) return;
            ap(h.stats, r.s1, r.s2); ap(a.stats, r.s2, r.s1); ap(h.homeStats, r.s1, r.s2); ap(a.awayStats, r.s2, r.s1);
            a.stats.awayGf += r.s2;
        });
    },
    // „Spieltag rückgängig“ (app/save_manager.js) VOR dem Neuaufbau: liegt der Rückzug danach in der Zukunft, wird er zurückgenommen
    _rueckzugRueckgaengig: function() {
        Object.values(this.teams).forEach(t => {
            if (!t.zg) return;
            const rs = (this.seasonResults || []).filter(r => r.lid === t.leagueId && (r.hId === t.id || r.aId === t.id));
            if (rs.length >= t.zg.k) return;
            rs.forEach(r => { delete r.an; });
            delete t.zg;
        });
    },

    // Liga, in die ein ligaloser Verein nach dieser Saison über den Amateurpokal aufsteigt (steht ab dem Sechzehntelfinale fest), sonst null
    _pokalLiga: function(id) {
        const A = this.amateurpokal, t = this.teams[id];
        if (!t || t.leagueId || !A || !(A.promoted || []).includes(id)) return null;
        const l = (A.sonderPlan && A.sonderPlan.y === this.getFormattedSeason() && A.sonderPlan.ziel[id]) || this.amateurTargetLeagueId(t);
        return l && this.leagues[l] ? l : null;
    },
    _darfAufsteigen: function(t, zielLvl, ebeneVon) {
        if (t && this._zwangJetzt && this._zwangJetzt.has(t.id)) return false;   // Zwangsabsteiger dieses Saisonwechsels
        if (this._verzichtet(t)) return false;
        if (!t || !t.isReserve) return true;
        if (zielLvl <= 2) return false;                 // II-Mannschaft nie in 2. BL oder höher
        for (const h of this._hoehereMannschaften(t)) {
            const hLvl = ebeneVon ? ebeneVon(h) : (this.leagues[h.leagueId]?.level || 0);
            if (!hLvl) continue;
            // Sonderregel: gleiche Ebene nur, wenn es dort eine Nachbarstaffel gibt (Berlin-Liga hat keine), nie drüber
            if (t.nachbarStaffel && h.id === t.parentId) {
                if (zielLvl < hLvl || (zielLvl === hLvl && !this._nachbarStaffelId(h.leagueId))) return false;
                continue;
            }
            if (zielLvl <= hLvl) return false;          // nie neben/über Erster oder (bei III) der II
        }
        // Vorausschau: eine ligalose Erste, die über den Amateurpokal zurückkehrt, zählt auf ihrer neuen Ebene (FC Internationale 1980,
        // Nutzer 27.12.2026: ▲ an der Zweiten, obwohl beide danach Landesliga spielen – mit nachbarStaffel ist DAS erlaubt, darüber nicht)
        // Ebenso eine ligalose II für ihre III (HSV: III stieg auf Ebene 5, während die II auf Ebene 6 zurückkam)
        if (ebeneVon) for (const h of this._hoehereMannschaften(t, true)) {
            const neu = this._pokalLiga(h.id);
            if (!neu && !t.leagueId) return false;   // die höhere Mannschaft bleibt ligalos: die Reserve kommt nicht vor ihr zurück
            if (!neu) continue;
            const nLvl = this.leagues[neu].level;
            if (zielLvl < nLvl || (zielLvl === nLvl && !(t.nachbarStaffel && h.id === t.parentId && this._nachbarStaffelId(neu)))) return false;
        }
        return true;
    },

    // Mannschaften desselben Vereins, unter denen t bleiben muss: die Erste (parentId) und bei einer
    // III auch die II. Beide Reserven zeigen mit parentId auf die Erste (Werder III, HSV III), die
    // Rangfolge steht nur im Namen.
    _reserveStufe: function(t) {
        return /\bIII\b/.test(t && t.name || '') ? 3 : 2;
    },
    // Tempo (28.10.2026): statt je Aufruf alle ~1.300 Vereine zu durchsuchen, ein Verzeichnis Erste -> alle Mannschaften des
    // Vereins. Gilt für genau ein teams-Objekt (Laden/Neues Spiel tauscht es aus) und wird zu Beginn jedes Saisonwechsels
    // neu gebaut. leagueId wird weiter LIVE geprüft – nur die Zugehörigkeit steht im Verzeichnis. Reihenfolge wie zuvor.
    // ligalos = true: statt der Mannschaften mit Liga die ligalosen (für die Rückkehr über den Amateurpokal, _darfAufsteigen)
    _hoehereMannschaften: function(t, ligalos) {
        if (!t || !t.isReserve || !t.parentId) return [];
        const s = this._reserveStufe(t);
        let V = this._vereinIdx;
        if (!V || V.src !== this.teams) {
            V = this._vereinIdx = { src: this.teams, g: {} };
            for (const x of Object.values(this.teams)) { const k = x.isReserve && x.parentId ? x.parentId : x.id; (V.g[k] = V.g[k] || []).push(x); }
        }
        return (V.g[t.parentId] || []).filter(x => x !== t && !x.leagueId === !!ligalos &&
            (x.id === t.parentId || (x.isReserve && x.parentId === t.parentId && this._reserveStufe(x) < s)));
    },

    // Wer in dieser Tabelle steigt auf, wer spielt Relegation? Die Zonen aus calcZones zählen nur
    // Plätze; gesperrte Reserven überspringt die Simulation (_aufstiegsKandidaten), die Anzeige muss
    // es genauso tun, sonst steht „▲ 2. Bundesliga“ an einer II. teams = Anzeige-Reihenfolge.
    // Ergebnis: { id: 'fix' | 'var' | 'gesperrt' | 'verzicht' | 'zwang' } – 'gesperrt' nur für Plätze innerhalb der Zone.
    aufstiegsZonen: function(lid, teams, zonen) {
        const l = this.leagues[lid], z = zonen && zonen[lid], out = {};
        if (!l || l.level <= 1 || !z) return out;
        let fix = z.fixUp || 0, vari = z.varUp || 0;
        const ebeneVon = h => this._ebeneNaechsteSaison(h, zonen), zb = this._zwangBekannt();
        for (const t of teams) {
            if (fix + vari === 0) break;
            if (zb.has(t.id)) { out[t.id] = 'zwang'; continue; }   // Zwangsabsteiger/Rückzieher: ▼ statt ▲, der Nächste rückt nach
            if (!this._darfAufsteigen(this.teams[t.id] || t, l.level - 1, ebeneVon)) { out[t.id] = this._verzichtet(this.teams[t.id] || t) ? 'verzicht' : 'gesperrt'; continue; }
            if (fix > 0) { out[t.id] = 'fix'; fix--; } else { out[t.id] = 'var'; vari--; }
        }
        return out;
    },

    // Hat der Verein seinen Platz in der Relegation dieser Saison schon verloren (Liga 1/2, Bayern, Verteidiger der _GRP)? Ohne das trug die
    // Zweite von 1860 München ▲, obwohl die Erste nach verlorener Relegation in ihre Ziel-Ebene abstieg (Nutzer 29.12.2026)
    _releVerloren: function(id) {
        const R = this.relegation;
        if (!R || R.y !== this.getFormattedSeason()) return false;
        return Object.values(R.d || {}).some(d => { if (!d.winnerId || d.hoch !== id || d.winnerId === id) return false;
            const g = this._grpVon(d.k); return d.k === 'bl' || d.k === 'zl' || !!this._RELE_BY[d.k] || (!!g && ((R.f || {})[g] || { feld: [] }).feld.some(x => x && x.h && x.id === id)); });
    },

    // Ebene einer (höheren) Mannschaft nach dem Saisonwechsel, geschätzt aus den Zonen nach aktuellem Rang:
    // Abstiegsplatz (fest oder Überhang ▽) -> eine tiefer, fester Aufstiegsplatz (berechtigt) -> eine höher.
    // Nicht gezählt: die Relegationsplätze von Liga 1/2 (extraVarDown in calcZones) – die entscheidet erst das Spiel.
    // byL (optional): Vereine je Liga, schon gruppiert (Tempo, Saisonwechsel Phase 1) – sonst aus allen Vereinen gefiltert
    _ebeneNaechsteSaison: function(h, zonen, byL) {
        const lvl = this.leagues[h.leagueId]?.level || 0, z = zonen && zonen[h.leagueId], za = this._zwangBekannt().get(h.id);
        if (za) return za.ziel ? za.ziel.level : 0;   // Zwangsabstieg: 2–3 Ebenen tiefer oder ligalos
        if (this._releVerloren(h.id)) return lvl + 1;
        if (!z || h.rank == null) return lvl;
        const n = byL ? (byL[h.leagueId] || []).length : Object.values(this.teams).filter(x => x.leagueId === h.leagueId).length;
        const runter = (z.fixDown || 0) + Math.max(0, (z.varDown || 0) - (lvl <= 2 ? 1 : z.releDown || 0));
        if (n - h.rank + 1 <= runter) return lvl + 1;
        if (z.fixUp && this._aufstiegsKandidaten(h.leagueId, lvl - 1, null, byL && (byL[h.leagueId] || [])).slice(0, z.fixUp).includes(h)) return lvl - 1;
        return lvl;
    },

    // SONDERREGEL nachbarStaffel (FC Internationale 1980 II, Nutzer 11.10.2026): die Zweite darf auf der
    // Ebene der Ersten spielen, aber nie darüber und nie in derselben Staffel. Läuft NACH allen
    // Staffel-Ausgleichen (balanceDynamicGroups/rebalanceBerlin), denn die mischen Staffeln einer Ebene neu.
    // Liegt sie zu hoch oder in der Staffel der Ersten: Nachbarstaffel derselben Ebene (Tausch mit deren
    // Letztem, damit die Größen bleiben), gibt es keine, eine Ebene tiefer wie die normale Reserve-Kaskade.
    // Nachbarstaffel = Geschwister unter derselben Liga darüber MIT gleichem Ligennamen ohne Staffelzusatz
    // (Landesliga Berlin Staffel 1/2). Die Berlin-Liga hat keine: ihre Geschwister Brandenburg-/MV-Liga
    // sind andere Ligen, keine Staffeln.
    _nachbarStaffelId: function(lid) {
        const basis = id => (this.leagues[id]?.name || '').replace(/\s*(Staffel|St\.)\s*\S+$/, '');
        return (this.DOWN_MAP[this.UP_MAP[lid]] || []).find(id => id !== lid && this.leagues[id] && basis(id) === basis(lid)) || null;
    },

    // DIE ERSTE NIE TIEFER ALS DIE ZWEITE (Nutzer 27.12.2026, erst Internationale, dann alle Vereine): ist eine Mannschaft nach allen Auf- und
    // Abstiegen ligalos (Amateurpokal), während eine tiefere desselben Vereins noch eine Liga hat, übernimmt sie den Platz der höchsten
    // davon, die wird ligalos – wie beim Zwangsabstieg (_zwangBestimmen). Von oben nach unten, so rückt auch eine II auf den Platz der III.
    // Tausch 1:1, die Ligagrößen bleiben. Vor den Staffel-Ausgleichen, damit die den Verein wie jeden anderen einsortieren.
    _ersteVorZweite: function() {
        const V = {};
        Object.values(this.teams).forEach(t => { if (t.isReserve && t.parentId && this.teams[t.parentId]) (V[t.parentId] = V[t.parentId] || [this.teams[t.parentId]]).push(t); });
        const stufe = t => t.isReserve ? this._reserveStufe(t) : 1, lv = t => (this.leagues[t.leagueId] || {}).level || 99;
        for (const id in V) {
            const L = V[id].sort((a, b) => stufe(a) - stufe(b));
            for (const o of L) {
                const u = L.filter(x => stufe(x) > stufe(o) && x.leagueId && lv(x) < lv(o)).sort((a, b) => lv(a) - lv(b))[0];
                if (!u) continue;
                const lid = u.leagueId, alt = o.leagueId || null;   // alt: Werder II nach Zwangsabstieg auf Ebene 6, III auf Ebene 5 → Tausch
                o.leagueId = lid;
                if (o.berlinHome) o.berlinHome = lid;
                if (o.homeStaffel) o.homeStaffel = lid;
                u.leagueId = alt;
                if (!alt) u.rank = 0;
                else { if (u.berlinHome) u.berlinHome = alt; if (u.homeStaffel) u.homeStaffel = alt; }
                this.log('info', `Platz an die höhere Mannschaft: ${u.name} gibt den Platz in ${this.leagues[lid]?.name} an ${o.name} ab (${alt ? this.leagues[alt]?.name : 'ligalos'})`);
                this.logMigration(o, alt, lid, (((this.archive || {}).strafen || {})[this.getFormattedSeason()] || []).some(x => x.id === o.id && (x.art === 'zwang' || x.art === 'zg')) ? 'down_zwang_tausch' : 'platz_erste');
                this.logMigration(u, lid, alt, 'down_platz_reserve');
                const y = this.getFormattedSeason(), st = this.archive && (this.archive.strafen = this.archive.strafen || {});
                if (!st) continue;
                // Beide Seiten vermerken (Ligatabelle, Saisonhistorie, Bericht): wer schon Zwangsabstieg/Rückzug/„Platz an …“ trägt, behält
                // den Grund und bekommt den übernommenen Platz dazu, sonst eigener Vermerk 'erste' (lid = Liga der Saison, null = Amateurpokal)
                const L2 = st[y] = st[y] || [], h = (this.history || []).find(x => x.year === y);
                const alt0 = L2.find(x => x.id === o.id && ['zwang', 'zg', 'platz', 'weicht'].includes(x.art));
                if (alt0) { alt0.nach = lid; alt0.tausch = u.id; }
                else L2.push({ id: o.id, lid: (h && h.teams[o.id] && h.teams[o.id].leagueId) || null, art: 'erste', nach: lid, tausch: u.id });
                L2.push({ id: u.id, lid, art: 'platz', fuer: o.id, ...(alt0 && (alt0.art === 'zwang' || alt0.art === 'zg') ? {} : { sport: 1 }), ...(alt ? { nach: alt } : {}) });
            }
        }
    },

    _nachbarStaffelRegel: function() {
        Object.values(this.teams).forEach(t => {
            if (!t.nachbarStaffel || !t.parentId || !t.leagueId) return;
            const par = this.teams[t.parentId];
            if (!par || !par.leagueId) return;
            const rLvl = this.leagues[t.leagueId]?.level, pLvl = this.leagues[par.leagueId]?.level;
            if (rLvl === undefined || pLvl === undefined) return;
            if (rLvl > pLvl || (rLvl === pLvl && t.leagueId !== par.leagueId)) return;
            const old = t.leagueId;
            const zielId = this._nachbarStaffelId(par.leagueId);
            const ziel = zielId ? this.leagues[zielId] : null;
            if (ziel) {
                t.leagueId = ziel.id;
                if (t.berlinHome) t.berlinHome = ziel.id;
                if (t.homeStaffel) t.homeStaffel = ziel.id;
                // Größe halten: nur bei einem Wechsel innerhalb der Ebene, der Letzte der Zielstaffel geht zurück
                if (rLvl === pLvl) {
                    const tausch = Object.values(this.teams).filter(x => x.leagueId === ziel.id && x !== t && x !== par && !x.nachbarStaffel)
                        .sort((a, b) => (b.rank || 0) - (a.rank || 0))[0];
                    if (tausch) {
                        tausch.leagueId = old;
                        if (tausch.berlinHome) tausch.berlinHome = old;
                        if (tausch.homeStaffel) tausch.homeStaffel = old;
                        this.logMigration(tausch, ziel.id, old, 'geo');
                    }
                }
                this.log('info', `Nachbarstaffel-Regel: ${t.name} → ${ziel.name} (nie mit ${par.name} in einer Staffel)`);
                this.logMigration(t, old, ziel.id, rLvl < pLvl ? 'down_reserve' : 'geo');
                return;
            }
            const floorId = this.homeFloorLeagueId(t);
            const floorLvl = floorId && this.leagues[floorId] ? this.leagues[floorId].level : 99;
            if (pLvl + 1 > floorLvl) return;
            const tief = this.findTarget(t, pLvl + 1, t.leagueId);
            if (tief && tief.id !== t.leagueId) {
                t.leagueId = tief.id;
                this.log('info', `Nachbarstaffel-Regel: ${t.name} → ${tief.name} (keine Nachbarstaffel)`);
                this.logMigration(t, old, tief.id, 'down_reserve');
            }
        });
    },

    // Tabelle einer Liga, aber nur die aufstiegsberechtigten Vereine – in Tabellenreihenfolge.
    // kand[0] = Aufsteiger, kand[2] = Relegationsteilnehmer. So ziehen Planung, Relegationsspiel
    // und Ausführung immer denselben Verein heran.
    // liste (optional): die Vereine der Liga, schon gruppiert (Tempo) – sonst aus allen Vereinen gefiltert
    _aufstiegsKandidaten: function(lid, zielLvl, ebeneVon, liste) {
        return (liste ? liste.slice() : Object.values(this.teams).filter(t => t.leagueId === lid))
            .sort((a, b) => a.rank - b.rank)
            .filter(t => this._darfAufsteigen(t, zielLvl, ebeneVon));
    },

    // Nachrücker für einen freien Platz in Liga l (Ebene 1–3), Bester zuerst: Verlierer des Aufstiegsspiels, dann nach Tabellenplatz; mehrere
    // Staffeln (Regionalliga) bei gleichem Platz nach Punkten je Spiel. Nur Berechtigte ohne schon geplanten Wechsel.
    _nachruecker: function(l, zwang, moves, ebeneVon, byLv) {
        const weg = new Set(moves.map(m => m.t.id)), art = { 1: 'bl', 2: 'zl', 3: 'rl' }[l.level];
        const d = this.relegation && this.relegation.y === this.getFormattedSeason() && this.relegation.d[art];
        const verlierer = d && d.winnerId ? (d.winnerId === d.hoch ? d.tief : d.hoch) : null;
        const proSpiel = t => t.stats && t.stats.p ? t.stats.pts / t.stats.p : 0;
        return Object.values(this.leagues).filter(c => c.level === l.level + 1)
            .flatMap(c => this._aufstiegsKandidaten(c.id, l.level, ebeneVon, byLv[c.id] || []))
            .filter(t => !weg.has(t.id) && !zwang.has(t.id) && !t.zg)
            .sort((a, b) => (b.id === verlierer) - (a.id === verlierer) || a.rank - b.rank || proSpiel(b) - proSpiel(a));
    },

    // Read-only Two-Pass: berechnet hypothetische Zonen ohne teams zu mutieren
    calcZones: function() {
        const promoInfo = this.getPromotionInfo();
        // Wie viele Amateurpokal-Aufsteiger steuern welche Bodenliga an? Steht erst nach dem
        // Sechzehntelfinale fest (A.promoted wird dort gefüllt); vorher bleibt die Zone leer.
        const amateurZiele = {};
        const _A = this.amateurpokal;
        if (_A && _A.promoted && _A.promoted.length) {
            for (const id of _A.promoted) {
                const t = this.teams[id];
                if (!t || t.leagueId) continue;
                const z = this.amateurTargetLeagueId(t);
                if (z) amateurZiele[z] = (amateurZiele[z] || 0) + 1;
            }
        }
        const sorted = Object.values(this.leagues).sort((a,b) => a.level - b.level);
        // Tempo: Vereine EINMAL je Liga gruppieren statt je Liga alle ~1.300 zu filtern (calcZones verändert keine leagueId)
        const byL = {};
        for (const t of Object.values(this.teams)) if (t.leagueId) (byL[t.leagueId] = byL[t.leagueId] || []).push(t);
        const lStats = {};
        Object.keys(this.leagues).forEach(lid => {
            lStats[lid] = { old: (byL[lid] || []).length, pending_incoming: 0 };
        });
        const planned = [];

        // Phase 1: Fixe Slots
        for (const l of sorted) {
            const ts = (byL[l.id] || []).slice().sort((a,b) => (a.rank||99)-(b.rank||99));
            let up = 0, dn = 0;
            if      (l.level === 1) { dn = 2; }
            else if (l.level === 2) { up = 2; dn = 2; }
            else if (l.level === 3) { up = 2; dn = 4; }
            else if (l.level === 4) {
                up = 1; // immer 1 für korrekte Overflow-Cascade (Playoff vs. Direkt nur für Anzeige)
                dn = Math.min(3, (this.DOWN_MAP[l.id]||[]).length);
            }
            else if (this.DOWN_MAP[l.id]) { up = 1; dn = Math.min(3, this.DOWN_MAP[l.id].length); }
            else {
                // Bodenliga: unter ihr liegt keine Liga mehr, wohl aber der Amateurpokal. Wie viele
                // sie verlassen, steht erst fest, wenn das Sechzehntelfinale gespielt ist - vorher
                // ist noch niemand aufgestiegen, den sie ersetzen müsste. Ohne diesen Zweig zeigte
                // eine Bodenliga gar keine Abstiegszone, obwohl dort jede Saison Vereine
                // herausfallen (gemeldet an Landesliga Mittelrhein Staffel 2).
                up = 1;
                dn = amateurZiele[l.id] || 0;
            }

            // Oberligen mit Aufstiegsrunde/Relegation: nur die direkten Plätze zählen fest. Muss auch der Meister in die Runde (Nord), rechnet seine
            // Liga wie bei den Aufstiegsspielen mit seinem Abgang; nach der Runde zählen die echten Aufsteiger
            const am = this._aufModus(l.id), rd = am && this._RUNDEN[am.k] ? this._rundeHolen(am.k) : null;
            const gr = am && am.grp && this._GRP[am.k].auf ? this._grpAuf(am.k) : null;
            if (am) up = am.direkt;
            // wie die Ausführung: gesperrte Reserven überspringen, der Nächste rückt nach
            const kand = up || am ? ts.filter(t => this._darfAufsteigen(t, l.level - 1)) : [];
            if (rd && rd.auf) rd.auf.forEach(id => { const t = ts.find(x => x.id === id); if (t) planned.push({ t, type: 'up_rele', oldId: l.id, fromLvl: l.level }); });
            else if (gr) gr.forEach(x => { const t = x.l === l.id && ts.find(y => y.id === x.id); if (t) planned.push({ t, type: 'up_rele', oldId: l.id, fromLvl: l.level }); });
            else if (am && !am.direkt && kand[0]) planned.push({ t: kand[0], type: 'up_var', oldId: l.id, fromLvl: l.level });
            // Aufstiegsspiele zur 3. Liga schon entschieden: der Verlierer bleibt, seine Liga hat einen Platz weniger frei (Relegation Bayern danach)
            const rlD = l.level === 4 && this._rundenAn() && this.relegation && this.relegation.y === this.getFormattedSeason() && this.relegation.d.rl;
            if (rlD && rlD.winnerId && (rlD.lH === l.id || rlD.lT === l.id) && this.teams[rlD.winnerId].leagueId !== l.id) up = 0;
            for (let i = 0; i < up; i++) if (kand[i]) planned.push({ t:kand[i], type:'up', oldId:l.id, fromLvl:l.level });
            for (let i = 0; i < dn; i++) { const t = ts[ts.length-1-i]; if (t) planned.push({ t, type:'down', oldId:l.id, fromLvl:l.level }); }
        }
        // Aufstiegsspiele: zwei Regionalligen, aber nur EIN Aufsteiger. Beide gezählt, stand in der 3. Liga jede Saison der
        // Fünftletzte als Absteiger, obwohl immer nur vier absteigen (Nutzer 26.12.2026, tools/dritte_liga_zonen_check.cjs).
        let playoffAuf = 0;
        if (this._grpAn()) for (const g in this._GRP) { const G = this._GRP[g]; if (G.auf && lStats[G.ziel] && !this._grpAuf(g)) lStats[G.ziel].pending_incoming += G.auf; }
        if (this._rundenAn()) this._rundenK().forEach(k => { const R = this._RUNDEN[k], d = this._rundeHolen(k); if (!(d && d.auf) && lStats[R.ziel]) lStats[R.ziel].pending_incoming += R.auf; });
        planned.forEach(m => {
            if (m.type === 'up_var') return;   // Runde noch offen: ihre Plätze sind oben schon gezählt
            const tgtLvl = m.type.includes('up') ? m.fromLvl-1 : m.fromLvl+1;   // auch up_rele: sonst zählte der Sieger einer Runde eine Ebene tiefer
            const tgt = this.findTarget(m.t, tgtLvl, m.oldId);
            if (m.type === 'up' && m.fromLvl === 4 && promoInfo.playoff.includes(this.leagues[m.oldId].name) && playoffAuf++) return;
            if (tgt && lStats[tgt.id]) lStats[tgt.id].pending_incoming++;
        });

        // Phase 2: Variable Overflow
        let nofvOdd = false;
        for (const l of sorted) {
            const ts = (byL[l.id] || []).slice().sort((a,b) => (a.rank||99)-(b.rank||99));
            const st = lStats[l.id];
            const leavingUp  = planned.filter(m => m.oldId === l.id && m.type.includes('up')).length;
            const leavingDn  = planned.filter(m => m.oldId === l.id && m.type.includes('down')).length;
            const projected  = st.old - leavingUp - leavingDn + st.pending_incoming;
            let maxLim = l.max || (l.level <= 2 ? 18 : l.level === 3 ? 20 : (l.target||18)); // per-Liga-Band (game_data max)
            if (!this.DOWN_MAP[l.id] && l.level >= 5) maxLim = 999;
            let varDn = this.DOWN_MAP[l.id] ? Math.max(0, projected - maxLim) : 0;
            // NOFV-Oberligen: je Regionalliga-Absteiger einer mehr. Bei ungerader Zahl spielen zwei Vereine den letzten aus, wie in echt
            if (l.id === '5-8' || l.id === '5-9') { const ab = planned.filter(m => m.oldId === '4-3' && m.type.includes('down')).length;
                if (this._grpAn() && ab % 2 && ab >= 3) { nofvOdd = true; varDn = (ab - 3) / 2; } }
            for (let i = 0; i < varDn; i++) {
                const idx = ts.length - 1 - leavingDn - i;
                if (idx >= 0 && !planned.find(m => m.t.id === ts[idx].id)) {
                    planned.push({ t:ts[idx], type:'down_var', oldId:l.id, fromLvl:l.level });
                    const tgt = this.findTarget(ts[idx], l.level+1, l.id);
                    if (tgt && lStats[tgt.id]) lStats[tgt.id].pending_incoming++;
                }
            }
        }

        // Ergebnis: Zone-Counts pro Liga
        const zones = {};
        Object.keys(this.leagues).forEach(lid => {
            const lvl = this.leagues[lid].level;
            const fixUpRaw = planned.filter(m => m.oldId === lid && m.type === 'up').length;
            const fixDown  = planned.filter(m => m.oldId === lid && m.type === 'down').length;
            const varDown  = planned.filter(m => m.oldId === lid && m.type === 'down_var').length;
            const isPlayoff4 = lvl === 4 && promoInfo.playoff.includes(this.leagues[lid].name);   // genau: „Regionalliga Nordost“ enthält „Regionalliga Nord“ (Nutzer 28.12.2026)
            // Playoff-Liga: up=1 war nur für Overflow-Cascade; für Anzeige fixUp=0, varUp=1
            const fixUp = isPlayoff4 ? 0 : fixUpRaw;
            let varUp = 0, extraVarDown = 0;
            if      (lvl === 1) { extraVarDown = 1; }
            else if (lvl === 2) { varUp = 1; extraVarDown = 1; }
            else if (lvl === 3) { varUp = 1; }
            else if (isPlayoff4)  { varUp = 1; }
            else if (this._aufModus(lid)) { varUp = 1; }
            const releDown = this._releDownZahl(lid, nofvOdd);   // Verteidiger: Relegation gegen die Zweiten von unten, Abstiegsduell NOFV
            zones[lid] = { fixUp, varUp, fixDown, varDown: varDown + extraVarDown + releDown, releDown };
        });
        return zones;
    },

    // Wer spielt nächste Saison wo? Nach dem letzten Termin steht alles fest: Probelauf des echten Saisonwechsels auf Kopien, danach ist der
    // Stand unverändert (Nutzer 29.12.2026: calcZones kennt Zwangsabsteiger und Mindestgrößen nicht, auf Ebene 4/5 stand in 15 % der Ligen
    // ein Absteiger zu viel). Müsste der Wechsel noch etwas auslosen (Altstand ohne gespielte Relegation), ist nichts sicher → null, die
    // Anzeige rechnet dann weiter mit calcZones. → { ziel: {id: Liga|null}, strafen: [wie archive.strafen],
    // rele: [wie archive.relegation] }. Prüfung tools/saisonplan_check.cjs
    saisonPlan: function() {
        if (this._probe || !this.totalMatchdays || this.currentMatchday < this.totalMatchdays || !this._kalAktiv()) return null;
        let h = 0; for (const id in this.teams) { const t = this.teams[id]; h = (h * 31 + (t.rank || 0) * 7 + (t.leagueId ? t.leagueId.length + t.leagueId.charCodeAt(t.leagueId.length - 1) : 0)) | 0; }
        const key = [this.saveId, this.getFormattedSeason(), this.currentMatchday, h, Object.values((this.relegation || {}).d || {}).filter(d => d.winnerId || d.auf).length].join('|'), C = this._planCache;
        if (C && C.key === key && C.src === this.teams) return C.v;
        const kopie = x => x == null ? x : JSON.parse(JSON.stringify(x)), alt = Object.assign({}, this), src = this.teams, y = this.getFormattedSeason(), rnd = Math.random;
        let unsicher = false, v = null;
        try {
            Object.assign(this, { _probe: true, teams: kopie(this.teams), relegation: kopie(this.relegation), amateurpokal: kopie(this.amateurpokal), history: (this.history || []).slice(),
                debugLog: [], archive: Object.assign({}, this.archive, { strafen: Object.assign({}, (this.archive || {}).strafen) }), _zbCache: null, _smCache: {} });
            Math.random = () => { unsicher = true; return rnd(); };
            this.processSeasonTransition();
            if (!unsicher) { v = { ziel: {}, strafen: this.archive.strafen[y] || [], rele: this.relegationResults.slice() }; for (const id in this.teams) v.ziel[id] = this.teams[id].leagueId || null; }
        } catch (e) { v = null; }
        finally {
            Math.random = rnd;
            for (const k in this) if (!(k in alt)) delete this[k];
            Object.assign(this, alt);
        }
        this._planCache = { key, src, v };
        return v;
    },

    // --- TWO-PASS KASKADE (Vorausberechnung + Ausführung) ---
    processSeasonTransition: function() {
        this._vereinIdx = null;   // Verzeichnis für _hoehereMannschaften frisch aufbauen
        const preIssues = this.sanityCheck();
        if (preIssues.length) this.log('warn', `Transition-Start: ${preIssues.join(' | ')}`);
        // 1. History Snapshot (inkl. abgeschlossenem Pokal)
        const leanTeams = {}, saisonSt = this._saisonStaerke();
        // Ligalose bleiben aus dem Saison-Snapshot heraus (kein Ligabetrieb → keine Tabellenzeile); ihre
        // Saison steckt komplett im amateurpokal-Baum.
        Object.entries(this.teams).forEach(([id, t]) => { if (t.leagueId) leanTeams[id] = { id, leagueId: t.leagueId, rank: t.rank, stats: { ...t.stats }, strength: saisonSt[id] ?? t.strength, ...(t.krise ? { krise: 1 } : {}), name: t.name, thumb: t.thumb || null }; });
        this.history.push({ year: this.getFormattedSeason(), teams: leanTeams, pokal: this.pokal ? JSON.parse(JSON.stringify(this.pokal)) : null, amateurpokal: this.amateurpokal ? { ...JSON.parse(JSON.stringify(this.amateurpokal)), st: Object.fromEntries(this.ligalosTeams().filter(t => t.strength).map(t => [t.id, t.strength])) } : null, matchdayHistory: this.matchdayHistory.slice() });
        // In-Memory-Cap: nur letzte 50 Saisons behalten (= was saveGame persistiert) → kein unbegrenztes
        // Wachstum/GC-Druck bei Langzeit-MegaSim (Ursache für zunehmende ms/Saison).
        if (this.history.length > 50) this.history.splice(0, this.history.length - 50);

        this.migrations = [];
        this.relegationResults = [];
        this.leagueStats = {};
        const relegSurvivors = new Set();
        
        const nAlt = this._ligaGroessen();
        Object.keys(this.leagues).forEach(lid => {
            this.leagueStats[lid] = { 
                name: this.leagues[lid].name, target: this.leagues[lid].target, 
                old: nAlt[lid] || 0,
                pending_incoming: 0, moveIn: 0, moveOut: 0
            };
        });

        // 1b. Zwangsabstieg / Rückzug nach der Saison (Lizenzentzug, Insolvenz, Abmeldung) VOR Relegation und Planung bestimmen:
        // er spielt keine Relegation, steigt nicht auf (_darfAufsteigen) und zählt als einer der Absteiger seiner Liga – der sportliche
        // Absteiger davor bleibt drin, wie in echt. Ohne das verlor die Liga einen Platz, den niemand nachbesetzte (Drift-Messung
        // 08.11.2026: 2. BL, 3. Liga, NOFV-Oberligen zu klein). Fallhöhe wie gemessen meist 2 Ebenen, selten 3; liegt das Ziel unter
        // der Bodenliga der eigenen Pyramide: ligalos, also Amateurpokal (Nutzer 08.11.2026) – dort ersetzt er den Absteiger in den
        // Amateurpokal (_applyAmateurPromotions). Ausgeführt in 5a.
        const zwang = this._zwangBestimmen();   // id -> { t, lid, ziel (Liga oder null = ligalos), fall }
        this._zwangJetzt = zwang;
        // Nur, wer nicht ohnehin schon geplant geht: verliert der Zwangsabsteiger die Relegation (down_rele), zählte er sonst doppelt
        // und es stieg einer zu wenig ab (2. BL mit 19, Drift-Messung 08.11.2026). plannedMoves steht erst ab Phase 1 (Aufruf danach).
        const zwangIn = lid => { let n = 0; zwang.forEach(z => { if (z.lid === lid && !plannedMoves.some(m => m.t === z.t)) n++; }); return n; };

        // 2. Relegation & Playoffs simulieren
        const promoInfo = this.getPromotionInfo();
        let topReleResult = 'stay';
        let thirdReleResult = 'stay';
        let regioWinnerId = null;

        // A) 1. BL vs 2. BL
        const l1 = Object.values(this.leagues).find(l => l.level === 1);
        const l2 = Object.values(this.leagues).find(l => l.level === 2);
        if(l1 && l2) {
            const t1 = this.getTeamByRank(l1.id, 16);
            const t2 = this._aufstiegsKandidaten(l2.id, 1)[2];
            if(t1 && t2) {
                const { winner, rec } = this._releErgebnis('bl', t1, t2);   // Hin-/Rückspiel, in der Saison gespielt oder hier nachgespielt
                this.relegationResults.push(rec);
                topReleResult = (winner === t2) ? 'swap' : 'stay';
                if (topReleResult === 'stay') relegSurvivors.add(t1.id);
            }
        }

        // B) 2. BL vs 3. Liga
        const l3 = Object.values(this.leagues).find(l => l.level === 3);
        if(l2 && l3) {
            const t1 = this.getTeamByRank(l2.id, 16);
            const t2 = this._aufstiegsKandidaten(l3.id, 2)[2];
            if(t1 && t2) {
                const { winner, rec } = this._releErgebnis('zl', t1, t2);
                this.relegationResults.push(rec);
                thirdReleResult = (winner === t2) ? 'swap' : 'stay';
                if (thirdReleResult === 'stay') relegSurvivors.add(t1.id);
            }
        }

        // C) Regionalliga Playoffs
        const rlP = this._relePaarungRoh('rl');   // dieselbe Auswahl wie am Relegationstermin
        let regioWinner = null;
        if (rlP) {
            const { winner, rec } = this._releErgebnis('rl', this.teams[rlP.hoch], this.teams[rlP.tief]);
            this.relegationResults.push(rec);
            regioWinner = winner;
            regioWinnerId = winner.id === rlP.hoch ? rlP.lH : rlP.lT;
        }

        // D) Aufstieg in die Regionalliga: Relegation Bayern, Aufstiegsrunden Nord und Südwest. Wer direkt aufsteigt, stand beim ersten Spiel
        // der Runde fest und gilt hier unverändert – sonst könnte ein Direktaufsteiger seinen Platz nachträglich verlieren
        const rundeAuf = {}, rundeAb = {}, rundeDirekt = {}, rundeDabei = {};   // je Liga: Aufsteiger, Absteiger, Direktaufsteiger, Teilnehmer
        const grpHalt = new Set(), grpFrei = {}; let nofvDuell = false;   // Ligen mit Verteidigern, Nachrücker je Liga, Abstiegsduell gespielt
        if (this._rundenAn()) {
            const merk = (o, l, id) => { if (this.teams[id] && !zwang.has(id)) (o[l] = o[l] || []).push(this.teams[id]); };
            for (const k in this._RELE_BY) {
                const l = this._RELE_BY[k], g = this.relegation && this.relegation.y === this.getFormattedSeason() && this.relegation.d[k];
                const p = g && g.winnerId ? g : this._relePaarungRoh(k);
                if (!p) { const x = this._aufstiegsKandidaten(l, 4, this._rundeEbene(this.calcZones()))[0]; if (x) merk(rundeDirekt, l, x.id); continue; }
                const { winner, rec } = this._releErgebnis(k, this.teams[p.hoch], this.teams[p.tief]);
                this.relegationResults.push(rec);
                merk(rundeDirekt, l, p.direkt); merk(rundeDabei, l, p.tief);
                if (winner.id === p.tief) { merk(rundeAuf, l, p.tief); merk(rundeAb, '4-5', p.hoch); } else relegSurvivors.add(p.hoch);
            }
            for (const k of this._rundenK()) {
                const { d, rec } = this._rundeErgebnis(k);
                this.relegationResults.push(rec);
                d.feld.forEach(x => { merk(rundeDabei, x.l, x.id); if ((d.auf || []).includes(x.id)) merk(rundeAuf, x.l, x.id); });
                for (const l in d.direkt) if (d.direkt[l]) merk(rundeDirekt, l, d.direkt[l]);
            }
            // Oberliga und Ebene 6 (_GRP): fehlende Duelle nachspielen, Sieger und Verlierer wie gespielt übernehmen
            if (this._grpAn()) {
                if (!this.relegation || this.relegation.y !== this.getFormattedSeason()) this.relegation = { y: this.getFormattedSeason(), d: {} };
                const F = this.relegation.f = this.relegation.f || {};
                for (const g in this._GRP) {
                    const G = this._GRP[g], S = F[g] || (F[g] = this._grpFeld(g)), halt = this._grpHalt(g), verl = []; let rec = null;
                    for (const k in G.baum) {
                        const p = this._grpPaarung(k); if (!p) continue;
                        rec = this._releErgebnis(k, this.teams[p.hoch], this.teams[p.tief]).rec;
                        rec.k = k; rec.folge = this._releFolge(k, this.relegation.d[k]);
                        if (!this._grpFinal(k)) rec.zw = 2; else if (!(halt || G.auf)) rec.zw = 1;   // Sieg allein bringt noch nichts: 2 = eine Runde weiter, 1 = nur bei freiem Platz
                        this.relegationResults.push(rec);
                        const v = S.feld.find(x => x && x.id === (rec.winnerId === p.hoch ? p.tief : p.hoch));
                        if (v.h) merk(rundeAb, v.l, v.id); else verl.unshift(v);
                    }
                    const sieger = this._grpAuf(g) || [];
                    S.feld.forEach(x => { if (x && !x.h) merk(rundeDabei, x.l, x.id); });
                    sieger.forEach(x => { if (x.h) relegSurvivors.add(x.id); else if (halt || G.auf) merk(rundeAuf, x.l, x.id); });
                    for (const l in S.direkt) if (S.direkt[l]) merk(rundeDirekt, l, S.direkt[l]);
                    if (halt) S.feld.forEach(x => { if (x && x.h) grpHalt.add(x.l); });
                    if (G.frei) grpFrei[G.ziel] = { rec, wer: (G.auf ? [] : sieger).concat(verl) };
                    if (g === 'no' && sieger.length && S.feld.every(Boolean)) nofvDuell = true;
                }
            }
        }

        const sortedLeagues = Object.values(this.leagues).sort((a,b) => a.level - b.level);
        let plannedMoves = [];
        const strafen = [];   // Punktabzug, Verzicht, Zwangsabstieg dieser Saison -> archive.strafen[Saison]
        const zonenVorab = this.calcZones();   // dieselben Zonen, die die Tabelle zeigt (Reserve-Sperre)
        // Ebene nach dem geplanten Wechsel – über fromLvl, damit es egal ist, ob der Wechsel schon ausgeführt ist
        const ebeneGeplant = h => {
            const m = plannedMoves.find(x => x.t === h);
            return m ? (m.type.includes('up') ? m.fromLvl - 1 : m.fromLvl + 1) : null;
        };

        // 3. PHASE 1: PRE-FLIGHT (Alle Transfers planen & zählen)
        // Tempo: Phase 1 und 2 planen nur (verschoben wird erst in 5.), die Vereine je Liga stehen also für beide fest
        const byLv = this._teamsJeLiga();
        for (const l of sortedLeagues) {
            const teams = (byLv[l.id] || []).slice().sort((a,b)=>a.rank-b.rank);
            // Aufstiegsberechtigte in Tabellenreihenfolge – gesperrte Reserven fallen raus, die
            // Dahinterliegenden rücken auf. Sonst verfällt der Platz und die Liga schrumpft.
            // Ebenen höherer Mannschaften nach den schon geplanten Wechseln (Ligen laufen von oben nach unten,
            // Relegation ist gespielt); Überhang-Abstiege plant erst Phase 2 – dafür dieselbe Vorausschau wie die Anzeige
            const ebeneVon = h => (zwang.has(h.id) ? null : ebeneGeplant(h)) ?? this._ebeneNaechsteSaison(h, zonenVorab, byLv);
            const kand = this._aufstiegsKandidaten(l.id, l.level - 1, ebeneVon, byLv[l.id] || []);
            let upSlots = 0, baseDownSlots = 0;

            if (l.level === 1) {
                baseDownSlots = 2;
                if(topReleResult === 'swap') plannedMoves.push({t:teams[15], type:'down_rele', oldId:l.id, fromLvl:1});
            }
            else if (l.level === 2) {
                upSlots = 2; baseDownSlots = 2;
                if(topReleResult === 'swap' && kand[2]) plannedMoves.push({t:kand[2], type:'up_rele', oldId:l.id, fromLvl:2});
                if(thirdReleResult === 'swap') plannedMoves.push({t:teams[15], type:'down_rele', oldId:l.id, fromLvl:2});
            }
            else if (l.level === 3) {
                baseDownSlots = 4; upSlots = 2;
                if(thirdReleResult === 'swap' && kand[2]) plannedMoves.push({t:kand[2], type:'up_rele', oldId:l.id, fromLvl:3});
            }
            else if (l.level === 4) {
                const isDirect = promoInfo.direct.includes(l.name);
                const isWinner = (l.id === regioWinnerId);
                if (isWinner) plannedMoves.push({t:regioWinner, type:'up', oldId:l.id, fromLvl:4});   // der Sieger selbst, nicht der erste Berechtigte
                upSlots = isDirect && !isWinner ? 1 : 0;
                baseDownSlots = Math.min(3, this.DOWN_MAP[l.id].length);
                (rundeAb[l.id] || []).forEach(t => plannedMoves.push({ t, type: 'down_rele', oldId: l.id, fromLvl: 4 }));
            }
            else { upSlots = 1; baseDownSlots = this.DOWN_MAP[l.id] ? Math.min(3, this.DOWN_MAP[l.id].length) : 0;
                (rundeAb[l.id] || []).forEach(t => plannedMoves.push({ t, type: 'down_rele', oldId: l.id, fromLvl: l.level })); }
            if (this._aufModus(l.id)) {
                upSlots = 0;
                (rundeDirekt[l.id] || []).forEach(t => plannedMoves.push({ t, type: 'up', oldId: l.id, fromLvl: l.level }));
                (rundeAuf[l.id] || []).forEach(t => plannedMoves.push({ t, type: 'up_rele', oldId: l.id, fromLvl: l.level }));
            }

            // Fixe Transfers – aus kand statt aus teams, und nie denselben Verein zweimal
            // (der Relegationsplatz oben ist schon vergeben).
            let besetzt = 0;
            for(let i=0; i<kand.length && besetzt<upSlots; i++) {
                if(plannedMoves.find(m => m.t.id === kand[i].id)) continue;
                plannedMoves.push({t:kand[i], type:'up', oldId:l.id, fromLvl:l.level});
                besetzt++;
            }
            // Aufstiegsverzicht festhalten: wer vor dem letzten Aufsteiger stand und verzichtet hat (Markierung in Archiv und Bericht)
            const aufRang = plannedMoves.filter(m => m.oldId === l.id && m.type.includes('up')).map(m => m.t.rank).concat((rundeDabei[l.id] || []).map(t => t.rank));
            if (aufRang.length) { const bis = Math.max(...aufRang); teams.forEach(t => { if (t.rank >= bis) return;
                if (this._verzichtet(t)) strafen.push({ id: t.id, lid: l.id, art: 'verzicht' });
                // Aufstiegsverbot einer Reserve (Erste zu nah, II nie in die 2. BL): für die Saisonhistorie im Steckbrief (Fix-Liste 12.11.2026)
                else if (t.isReserve && !zwang.has(t.id) && !this._darfAufsteigen(t, l.level - 1)) strafen.push({ id: t.id, lid: l.id, art: 'sperre' }); }); }
            let abgestiegen = 0;
            baseDownSlots = Math.max(0, baseDownSlots - zwangIn(l.id));   // Zwangsabsteiger nimmt einen Abstiegsplatz ein (1b)
            for(let i=0; i<teams.length && abgestiegen<baseDownSlots; i++) {
                const team = teams[teams.length - 1 - i];
                if(zwang.has(team.id) || plannedMoves.find(m => m.t.id === team.id) || (l.level >= 5 && relegSurvivors.has(team.id))) continue;
                plannedMoves.push({t:team, type:'down', oldId:l.id, fromLvl:l.level});
                abgestiegen++;
            }
        }

        // Direktaufsteiger der Regionalliga ins Relegations-Log – aus dem Plan, damit dort steht, wer wirklich aufsteigt
        Object.values(this.leagues).forEach(l => {
            const m = promoInfo.direct.includes(l.name) && plannedMoves.find(x => x.oldId === l.id && x.type === 'up');
            if (m) this.relegationResults.push({ match: l.name, result: '▲ Direktaufstieg', winner: m.t.name, winnerId: m.t.id, color: '#4CAF50' });
        });

        // PRE-FLIGHT AUSWERTUNG
        // Alle geplanten Moves (auf & ab) in pending_incoming des Ziels eintragen,
        // damit PHASE 2 und SCHRUMPF-SCHUTZ korrekte Prognosen rechnen können.
        plannedMoves.forEach(m => {
            if (zwang.has(m.t.id)) return;   // Zwangsabsteiger (z. B. Relegation verloren) landet nicht eine Ebene tiefer, sondern in seinem Ziel (unten)
            const targetLvl = m.type.includes('up') ? m.fromLvl - 1 : m.fromLvl + 1;
            const target = this.findTarget(m.t, targetLvl, m.oldId);
            if(target && this.leagueStats[target.id]) {
                this.leagueStats[target.id].pending_incoming++;
            }
        });
        zwang.forEach(z => { if (z.ziel && this.leagueStats[z.ziel.id]) this.leagueStats[z.ziel.id].pending_incoming++; });

        // Größe der Liga nach allen bisher geplanten Wechseln; die NOFV-Oberligen zählen nach einem Abstiegsduell zusammen (beide 16,
        // der Staffelausgleich verteilt danach nach Heimat)
        const groesseNach = lid => this.leagueStats[lid].old - plannedMoves.filter(m => m.oldId === lid).length - zwangIn(lid) + this.leagueStats[lid].pending_incoming;
        const imDuell = lid => nofvDuell && (lid === '5-8' || lid === '5-9');

        // 4. PHASE 2: VARIABLE KASKADE BERECHNEN & AUSFÜHREN
        for (const l of sortedLeagues) {
            const stats = this.leagueStats[l.id];
            // Liga mit fester Größe (3. Liga, NOFV-Oberligen): steigt eine Erste in diese Ebene ab, muss ihre Zweite weichen (5b). Hier schon
            // eingeplant, zählt sie als Absteiger, und der Schrumpf-Schutz (4b) lässt dafür den bestplatzierten sportlichen Absteiger drin.
            // Vorher schob erst 5b sie hinaus und niemand rückte nach – die 3. Liga hatte 19 Vereine (Nutzer 26.12.2026).
            const weicht = new Set();
            if (l.min && l.min === l.max) (byLv[l.id] || []).forEach(t => {
                if (!t.isReserve || t.nachbarStaffel || zwang.has(t.id) || plannedMoves.some(m => m.t === t)) return;
                const h = this._hoehereMannschaften(t).find(x => !zwang.has(x.id) && ebeneGeplant(x) === l.level);
                const ziel = h && this.findTarget(t, l.level + 1, l.id);
                if (!ziel || ziel.level !== l.level + 1) return;
                plannedMoves.push({ t, type: 'down_reserve', oldId: l.id, fromLvl: l.level, fuer: h });
                if (this.leagueStats[ziel.id]) this.leagueStats[ziel.id].pending_incoming++;
                weicht.add(t);
            });
            const teams = (byLv[l.id] || []).filter(t => !weicht.has(t)).sort((a,b)=>a.rank-b.rank);

            // Bereits geplante Abgänge
            const leavingUp = plannedMoves.filter(m => m.oldId === l.id && m.type.includes('up')).length;
            const leavingDownFix = plannedMoves.filter(m => m.oldId === l.id && m.type.includes('down')).length - weicht.size;
            // Verlierer der Relegation Bayern stehen ÜBER den Abstiegsplätzen: sie verschieben nicht, wer von unten zusätzlich absteigt
            const releAb = (rundeAb[l.id] || []).length;
            
            // Zugänge von oben UND unten (beide in pending_incoming seit PRE-FLIGHT)
            const incoming = stats.pending_incoming;
            
            let projectedSize = stats.old - leavingUp - leavingDownFix - weicht.size - zwangIn(l.id) + incoming;
            
            // Freier Platz: Sieger bzw. Verlierer der Aufstiegsspiele rückt nach (Hamburg, Schleswig-Holstein)
            const fr = grpFrei[l.id];
            if (fr) for (const x of fr.wer) {
                const t = this.teams[x.id];
                if (projectedSize >= l.target) break;
                if (!t || zwang.has(x.id) || plannedMoves.some(m => m.t === t)) continue;
                plannedMoves.push({ t, type: 'up_rele', oldId: x.l, fromLvl: l.level + 1 }); stats.pending_incoming++; projectedSize++;
                if (!fr.rec) continue;
                if (fr.rec.winnerId === x.id) { delete fr.rec.zw; fr.rec.folge = 'steigt auf'; } else { fr.rec.auch = x.id; fr.rec.folge += `, ${t.name} rückt nach`; }
            }
            if (fr && fr.rec && fr.rec.zw) fr.rec.folge = 'bleibt unten, kein Platz frei';

            // HARTE LIMITS
            let maxLimit = l.max || (l.level === 3 ? 20 : 18); // per-Liga-Band (game_data max)
            if (!this.DOWN_MAP[l.id]) maxLimit = 999;

            let variableDownCount = Math.max(0, projectedSize - maxLimit);
            if (!this.DOWN_MAP[l.id]) variableDownCount = 0;
            if (imDuell(l.id)) { const zuViel = Math.max(0, groesseNach('5-8') + groesseNach('5-9') - 32); variableDownCount = l.id === '5-8' ? Math.ceil(zuViel / 2) : zuViel; }
            // Liga mit Verteidigern: wer die Relegation gewann, bleibt; der Nächste darüber muss gehen
            const frei5 = l.level >= 5 && grpHalt.has(l.id) ? teams.filter(t => !zwang.has(t.id) && !relegSurvivors.has(t.id) && !plannedMoves.some(m => m.t === t)) : null;

            // Variable Absteiger hinzufügen
            for(let i=0; i<variableDownCount; i++) {
                const idx = frei5 ? frei5.length - 1 - i : teams.length - 1 - (leavingDownFix - releAb) - i;
                if(idx >= 0) {
                    const team = (frei5 || teams)[idx];
                    if(!zwang.has(team.id) && !(l.level === 4 && relegSurvivors.has(team.id)) && !plannedMoves.find(m => m.t.id === team.id)) {   // wer die Relegation gewann, bleibt
                        const move = {t:team, type:'down_var', oldId:l.id, fromLvl:l.level};
                        plannedMoves.push(move);
                        
                        // Kaskade weitergeben!
                        const target = this.findTarget(team, l.level+1, l.id);
                        if(target && this.leagueStats[target.id]) this.leagueStats[target.id].pending_incoming++;
                    }
                }
            }
        }

        // 4b. SCHRUMPF-SCHUTZ: Fixe Abstiege kürzen wenn Liga unter Mindestgröße fällt
        for (const l of sortedLeagues) {
            // Band-min als Rückstellkraft nach unten (Abstiege canceln, wenn Liga unter min fiele).
            // Sicher gegen Balloon NUR weil das Überschuss-Ventil locker ist: varDn (=l.max) deckelt
            // oben, SCHRUMPF stützt unten → stabiles Band [min,max].
            const minSize = l.min || (l.level === 3 ? 20 : l.level === 4 ? 18 : 8);
            const stats = this.leagueStats[l.id];
            const leavingUp   = plannedMoves.filter(m => m.oldId === l.id && m.type.includes('up')).length;
            const leavingDown = plannedMoves.filter(m => m.oldId === l.id && m.type.includes('down')).length;
            // pending_incoming enthält jetzt alle Zu-/Abgänge aus PRE-FLIGHT (up & down)
            const realProjected = imDuell(l.id) ? minSize - Math.max(0, 32 - groesseNach('5-8') - groesseNach('5-9')) : stats.old - leavingUp - leavingDown - zwangIn(l.id) + stats.pending_incoming;
            if (realProjected < minSize) {
                const deficit = minSize - realProjected;
                // Feste und zusätzliche (down_var) Abstiege sind entfernbar, Relegations-Abstiege nicht. Der Bestplatzierte bleibt zuerst drin –
                // vorher nur feste: ein schlechter Platzierter blieb, der bessere zusätzliche Absteiger musste runter (28.12.2026)
                const removable = plannedMoves.filter(m => m.oldId === l.id && (m.type === 'down' || m.type === 'down_var')).sort((a, b) => a.t.rank - b.t.rank);
                const toRemove = removable.slice(0, deficit);
                // Bleibt eine Erste doch oben, muss ihre Zweite nicht weichen
                plannedMoves.filter(m => m.type === 'down_reserve' && toRemove.some(x => x.t === m.fuer)).forEach(m => toRemove.push(m));
                toRemove.forEach(move => {
                    plannedMoves.splice(plannedMoves.indexOf(move), 1);
                    this.log('info', `Schrumpf-Schutz: ${move.t.name} bleibt in ${l.name} (Mindestgröße ${minSize})`);
                    // Phantom-Fix: gestrichener Move → Zielliga-pending_incoming korrigieren
                    const tgt = this.findTarget(move.t, move.fromLvl + 1, move.oldId);
                    if (tgt && this.leagueStats[tgt.id]) {
                        this.leagueStats[tgt.id].pending_incoming = Math.max(0, this.leagueStats[tgt.id].pending_incoming - 1);
                    }
                });
                // Liga 1–3: kein sportlicher Absteiger mehr zu retten und trotzdem ein Platz frei (mehrere Lizenzentzüge, Nutzer 28.12.2026:
                // 2. Bundesliga mit 17) → erst bleibt der Verlierer der Relegation drin, dann rückt der Nächste von unten nach
                let frei = l.level <= 3 ? deficit - toRemove.filter(m => m.type !== 'down_reserve').length : 0;
                const rele = frei > 0 && plannedMoves.find(m => m.oldId === l.id && m.type === 'down_rele' && !zwang.has(m.t.id));
                if (rele) {
                    plannedMoves.splice(plannedMoves.indexOf(rele), 1); frei--;
                    const tgt = this.findTarget(rele.t, l.level + 1, l.id);
                    if (tgt && this.leagueStats[tgt.id]) this.leagueStats[tgt.id].pending_incoming = Math.max(0, this.leagueStats[tgt.id].pending_incoming - 1);
                    strafen.push({ id: rele.t.id, lid: l.id, art: 'nachrueck', bleibt: 1 });
                    this.log('info', `Nachrücker: ${rele.t.name} bleibt trotz verlorener Relegation in ${l.name}`);
                }
                if (frei > 0) this._nachruecker(l, zwang, plannedMoves, h => (zwang.has(h.id) ? null : ebeneGeplant(h)) ?? this._ebeneNaechsteSaison(h, zonenVorab, byLv), byLv).slice(0, frei).forEach(t => {
                    plannedMoves.push({ t, type: 'up', oldId: t.leagueId, fromLvl: l.level + 1 });
                    stats.pending_incoming++;
                    strafen.push({ id: t.id, lid: t.leagueId, art: 'nachrueck', nach: l.id });
                    this.log('info', `Nachrücker: ${t.name} rückt in ${l.name} nach`);
                });
            }
        }

        // 5. EXECUTE & SAFETY CHECK
        // Live-Zähler für Liga-Schutz und Überschuss-Stopp
        const runningCounts = {};
        Object.values(this.teams).forEach(t => { if (t.leagueId) runningCounts[t.leagueId] = (runningCounts[t.leagueId] || 0) + 1; });

        plannedMoves.forEach((m, mi) => {
            const targetLvl = m.type.includes('up') ? m.fromLvl - 1 : m.fromLvl + 1;

            // ANTI-TELEPORTATION: Kein Sprung über >1 Level
            if (Math.abs(targetLvl - m.fromLvl) !== 1) return;

            const target = this.findTarget(m.t, targetLvl, m.oldId);

            // SAFETY: Ziel-Level muss stimmen
            if (target && Math.abs(target.level - m.fromLvl) === 1 && target.id !== m.t.leagueId) {

                // RESERVE-SPERRE: II-Mannschaft nie in 2. Bundesliga oder höher; nicht auf gleichem/höherem Level als Elternverein
                if (m.t.isReserve && m.type.includes('up')) {
                    const tgtLvl = this.leagues[target.id]?.level || 99;
                    if (tgtLvl <= 2) {
                        this.log('info', `Reserve-Sperre (2BL): ${m.t.name} bleibt`);
                        return;
                    }
                    // Dieselbe Regel wie in der Planung (Erste, bei III auch die II; Sonderregel nachbarStaffel)
                    if (!this._darfAufsteigen(m.t, tgtLvl, h => zwang.has(h.id) ? (zwang.get(h.id).ziel?.level || 0) : ebeneGeplant(h) ?? (this.leagues[h.leagueId]?.level || 0))) {
                        this.log('info', `Reserve-Sperre: ${m.t.name} bleibt unter der höheren Mannschaft`);
                        return;
                    }
                }

                // LIGA-SCHUTZ: Quell-Liga nicht unter 8 Teams schrumpfen lassen (sonst Rumpf-Ligen mit 6 Teams).
                // Überschüssige Auf-/Abstiege werden ausgesetzt, bis die Liga wieder Zuwachs von oben bekommt.
                // Gezählt mit den Zugängen, die in diesem Durchgang noch kommen – sonst blieb der Meister oder der Sieger der Aufstiegsspiele einer
                // Achterstaffel unten, obwohl danach Absteiger dazukamen (29.12.2026, wie beim Überschuss-Stopp unten)
                // Geschwisterstaffeln gleicht der Staffelausgleich gleich danach aus: dort zählt der Schnitt der Gruppe. Wer den Aufstieg sicher
                // hat, steigt auch aus einer Achterliga ohne Zugang auf (ein Verein weniger für eine Saison)
                const grp = (this.SIBLING_GROUPS.find(g => (g.ids || g).includes(m.oldId)) || {}).ids || [m.oldId], mind = m.type.includes('up') ? 7 : 8;
                let bleiben = runningCounts[m.oldId] || 0;
                if (bleiben <= mind && grp.length > 1) bleiben = Math.max(bleiben, Math.floor(grp.reduce((n, g) => n + (runningCounts[g] || 0), 0) / grp.length));
                if (bleiben <= mind) plannedMoves.slice(mi + 1).forEach(x => { const zl = x.type.includes('up') ? x.fromLvl - 1 : x.fromLvl + 1;
                    if (zl === m.fromLvl && x.oldId !== m.oldId && (this.findTarget(x.t, zl, x.oldId) || {}).id === m.oldId) bleiben++; });
                if (bleiben <= mind) {
                    this.log('info', `Liga-Schutz: ${m.t.name} bleibt (${this.leagues[m.oldId]?.name}: ${runningCounts[m.oldId]})`);
                    return;
                }
                // ÜBERSCHUSS-STOPP: Nur Level 6+ (Landesligen abwärts); Level 1-5 haben feste Zielgrößen via Kaskade
                // Sicherheitsventil (kein Band-Enforcer!): locker halten, sonst Stau nach oben.
                // Band-max wird pro Liga via eigenes varDn (maxLimit) erzwungen; hier nur Extrem-Überfüllung der Bodenligen stoppen.
                if (!m.type.includes('up') && (this.leagues[target.id]?.level || 99) >= 6) {
                    const lgMax = this.leagues[target.id]?.max || 18;
                    const cap = Math.min(lgMax + 3, 20);
                    // Zählen, wie groß die Zielliga nach allen noch ausstehenden Wechseln ist: ihre eigenen Auf- und Absteiger gehen erst später
                    // (Nutzer 28.12.2026: Viktoria Berlin blieb als fester Absteiger oben; 101 von 110 Stopps waren nur scheinbar voll)
                    // Zwangsabsteiger gehen erst danach (5b): wer dort ausscheidet, macht Platz, wer dorthin muss, braucht einen. Und Geschwisterstaffeln
                    // gleicht der Staffelausgleich aus – wie beim Liga-Schutz zählt der Schnitt der Gruppe (29.12.2026)
                    const wird = lid => { let v = (runningCounts[lid] || 0) - zwangIn(lid); zwang.forEach(z => { if (z.ziel && z.ziel.id === lid) v++; });
                        plannedMoves.slice(mi + 1).forEach(x => {
                            if (x.oldId === lid) v--;
                            else if (x.type.includes('up') && x.fromLvl === targetLvl + 1 && (this.findTarget(x.t, targetLvl, x.oldId) || {}).id === lid) v++;
                        }); return v; };
                    let voll = runningCounts[target.id] || 0;
                    if (voll >= cap) voll = wird(target.id);
                    const zwill = voll >= cap && (this.SIBLING_GROUPS.find(g => (g.ids || g).includes(target.id)) || {}).ids;
                    if (zwill && zwill.length > 1) voll = Math.min(voll, Math.ceil(zwill.reduce((n, g) => n + wird(g), 0) / zwill.length));
                    if (voll >= cap) {
                        this.log('info', `Überschuss-Stopp: ${m.t.name} bleibt in ${this.leagues[m.oldId]?.name}`);
                        return;
                    }
                }

                runningCounts[m.oldId] = Math.max(0, (runningCounts[m.oldId] || 0) - 1);
                runningCounts[target.id] = (runningCounts[target.id] || 0) + 1;
                if(this.leagueStats[m.oldId]) this.leagueStats[m.oldId].moveOut++;
                if(this.leagueStats[target.id]) this.leagueStats[target.id].moveIn++;
                m.t.leagueId = target.id;
                this.logMigration(m.t, m.oldId, target.id, m.type);
                if (m.type === 'down_reserve') {   // kein sportlicher Abstieg: Stärke bleibt, wie bei 5b
                    const i = strafen.findIndex(x => x.id === m.t.id && x.art === 'sperre'); if (i >= 0) strafen.splice(i, 1);   // ein Hinweis je Verein
                    strafen.push({ id: m.t.id, lid: m.oldId, art: 'weicht', fuer: m.fuer.id });
                    this.log('info', `Zweite weicht: ${m.t.name} → ${target.name}, weil ${m.fuer.name} absteigt`);
                    return;
                }
                // Stärke beim Ligawechsel: STR_AUF_L / STR_AB_L je Ebene L (in die auf- bzw. aus der abgestiegen wird), sonst −8/+6
                // (Nutzer 15.11.2026: Bundesliga Favorit gegen die 2. Liga, Aufsteiger sollen aber nicht ständig untergehen – tools/ligaabstand_messung.cjs)
                const obenLvl = m.type.includes('up') ? targetLvl : m.fromLvl, auf = this['STR_AUF_' + obenLvl], ab = this['STR_AB_' + obenLvl];
                if (m.type.includes('up')) m.t.strength = Math.max(1, m.t.strength - (auf == null ? 8 : auf));
                else m.t.strength = Math.min(99, m.t.strength + (ab == null ? 6 : ab));
            } else this.log('info', `Kein Ziel: ${m.t.name} bleibt in ${this.leagues[m.oldId]?.name} (${m.type}, Ebene ${targetLvl}: ${target ? target.name : '–'})`);
        });

        // 5a. Zwangsabstieg / Rückzug ausführen (bestimmt in 1b). Vor 5b, damit die Reserven des Vereins mitrutschen.
        const zwangAus = {};   // Bodenliga -> Zahl der Zwangsabsteiger ins Ligalose (ersetzen dort den Absteiger in den Amateurpokal)
        const zwangWer = {};   // Bodenliga -> [{id, lid, art}] – Auslöser der Sonder-Relegation (art zwang | zg | platz)
        zwang.forEach(z => {
            const t = z.t, old = t.leagueId;
            // Ligalos: zählt bei der Bodenliga seiner Heimat – dort steigt einer weniger in den Amateurpokal ab. Sonst verliert die
            // Pyramide je Fall einen Verein (der Platz oben wird über die Abstiegskette nach unten durchgereicht) und die Bodenligen
            // schrumpfen (Drift-Messung 08.11.2026: Schleswig/Holstein/Sachsen-Anhalt 76 % zu klein)
            if (z.ziel) t.leagueId = z.ziel.id; else { const fl = this.homeFloorLeagueId(t) || z.lid; t.leagueId = null; t.rank = 0; zwangAus[fl] = (zwangAus[fl] || 0) + 1;
                (zwangWer[fl] = zwangWer[fl] || []).push({ id: t.id, lid: z.lid, art: z.platzFuer ? 'platz' : z.zg ? 'zg' : 'zwang' }); }
            if (z.platzFuer) {   // Reserve, deren Platz die Erste übernimmt
                if (t.leagueId !== old) this.logMigration(t, old, t.leagueId, 'down_platz_reserve');
                strafen.push({ id: t.id, lid: z.lid, art: 'platz', fuer: z.platzFuer.id });
                this.log('info', `Zweite wird zur Ersten: ${t.name} gibt den Platz in ${this.leagues[z.lid]?.name} an ${z.platzFuer.name} ab (ligalos)`);
                return;
            }
            if (t.leagueId !== old) this.logMigration(t, old, t.leagueId, z.tausch ? 'down_zwang_tausch' : z.ziel ? 'down_zwang' : 'down_zwang_amateur');
            // art 'zg' = während der Saison zurückgezogen (v: Wertungsart, k: nach dem k-ten Spiel), sonst Zwangsabstieg nach der Saison
            strafen.push(Object.assign({ id: t.id, lid: z.lid, art: z.zg ? 'zg' : 'zwang', nach: t.leagueId }, z.zg ? { v: z.zg.v, k: z.zg.k } : {}, z.g ? { g: z.g } : {}, z.tausch ? { tausch: z.tausch.id } : {}));
            this.log('info', `Zwangsabstieg/Rückzug: ${t.name} ${this.leagues[z.lid]?.name} → ${z.ziel ? z.ziel.name : 'ligalos (Amateurpokal)'}${z.tausch ? ' (Platz der ' + z.tausch.name + ')' : ''}`);
        });
        this._zwangJetzt = null;
        Object.values(this.teams).forEach(t => { delete t.zg; });   // Rückzug gilt nur für die abgelaufene Saison (steht in archive.strafen)
        Object.values(this.teams).forEach(t => { if (leanTeams[t.id] && t.stats && t.stats.abzug) strafen.push({ id: t.id, lid: leanTeams[t.id].leagueId, art: 'abzug', n: t.stats.abzug }); });
        if (!this.archive) this.archive = { ewige: {}, champions: {}, relegation: [], relStats: {} };
        if (!this.archive.strafen) this.archive.strafen = {};
        if (strafen.length) this.archive.strafen[this.getFormattedSeason()] = strafen; else delete this.archive.strafen[this.getFormattedSeason()];

        // 5b. Reserve-Cascade: Elternverein auf Reserve-Level abgestiegen → Reserve weiter runter.
        // GEO-BODEN: Eine Reserve darf nie unter den Boden ihrer Heimat-Pyramide rutschen. Nord/Ost-
        // Landesligen (Holstein/Hammonia/Berlin-Liga …) sind Bodenligen – Level 7/8 existieren nur im
        // Südwest/Berlin. Ohne Schutz schob 5b eine Nord-Reserve auf pLvl+1, das es im Norden nicht gibt;
        // findTarget kippte sie über den emptiest-Fallback in fremde Südwest-Bezirksligen (Geo-Check-Leck).
        // II vor III: steigt die II in die Liga der III ab, muss die III im selben Durchgang weichen.
        Object.values(this.teams).filter(t => t.isReserve).sort((a, b) => this._reserveStufe(a) - this._reserveStufe(b)).forEach(t => {
            if (!t.isReserve || !t.parentId || !t.leagueId) return;
            const par = this.teams[t.parentId];
            if (!par || !par.leagueId) return;
            const rLvl = this.leagues[t.leagueId]?.level;
            // Sperr-Ebene: tiefste höhere Mannschaft (Erste, bei III auch die II); die Sonderregel bleibt bei der Ersten
            const pLvl = t.nachbarStaffel ? this.leagues[par.leagueId]?.level
                : Math.max(...this._hoehereMannschaften(t).map(h => this.leagues[h.leagueId]?.level || 0));
            if (rLvl === undefined || pLvl === undefined) return;
            const floorId  = this.homeFloorLeagueId(t);
            const floorLvl = floorId && this.leagues[floorId] ? this.leagues[floorId].level : 99;
            // REPARATUR: Reserve steckt tiefer als ihr Heimat-Boden (= fremde Pyramide) → heim in den Boden.
            if (rLvl > floorLvl && floorId !== t.leagueId) {
                const old = t.leagueId;
                t.leagueId = floorId;
                this.log('info', `Geo-Reparatur Reserve: ${t.name} → ${this.leagues[floorId].name}`);
                this.logMigration(t, old, floorId, 'geo_fix');
                return;
            }
            if (rLvl > pLvl) return;
            if (t.nachbarStaffel) return;   // Sonderregel: erledigt _nachbarStaffelRegel nach den Staffel-Ausgleichen
            // Cascade nur, wenn die Heimat-Pyramide das Ziel-Level pLvl+1 überhaupt hat (kein Cross-Region-Dump).
            if ((pLvl + 1) > floorLvl) return;
            const newTgt = this.findTarget(t, pLvl + 1, t.leagueId);
            if (newTgt && newTgt.id !== t.leagueId) {
                this.log('info', `Reserve-Cascade: ${t.name} → ${newTgt.name}`);
                const old = t.leagueId;
                t.leagueId = newTgt.id;
                this.logMigration(t, old, newTgt.id, 'down_reserve');
            }
        });

        // 5b2. Amateurpokal-Austausch (1:1 je Bodenliga) – bewusst NACH der Kaskade und nach 5b.
        this._zwangLigalos = new Set([...zwang.values()].filter(z => !z.ziel).map(z => z.t.id));   // rücken nicht gleich wieder nach
        const amateurMoves = this._applyAmateurPromotions(zwangAus, zwangWer);
        this._zwangLigalos = null;

        // 5c. Vorsaison-Abzeichen setzen (vor resetSeason, damit rank noch stimmt)
        const _movedUp   = new Set(plannedMoves.filter(m => m.type.includes('up')).map(m => m.t.id));
        const _movedDown = new Set(plannedMoves.filter(m => m.type.includes('down')).map(m => m.t.id));
        amateurMoves.up.forEach(t => _movedUp.add(t.id));
        amateurMoves.down.forEach(t => _movedDown.add(t.id));
        const _pokalW    = this.pokal && this.pokal.winner;
        const _amateurW  = this.amateurpokal && this.amateurpokal.winner;
        Object.values(this.teams).forEach(t => {
            const b = [];
            if      (_movedUp.has(t.id))   b.push('N');
            else if (_movedDown.has(t.id)) b.push('A');
            else if (relegSurvivors.has(t.id)) b.push('R');
            else if (t.rank === 1)         b.push('M');
            else if (t.rank === 2)         b.push('V');
            if (_pokalW && t.id === _pokalW) b.push('P');
            if (_amateurW && t.id === _amateurW) b.push('AP');
            t.prevSeasonBadge = b.length ? b : null;
        });

        this._ersteVorZweite();
        this.balanceDynamicGroups();
        this.rebalanceBerlin();
        this._nachbarStaffelRegel();
        if (this._probe) return null;   // Probelauf für die Anzeige (saisonPlan): alle Vereine stehen in ihrer neuen Liga, mehr braucht es nicht
        const nNeu = this._ligaGroessen();
        Object.keys(this.leagues).forEach(lid => {
            this.leagueStats[lid].new = nNeu[lid] || 0;
        });

        const finalRelegation = this.relegationResults.slice();
        this.log('info', `Transition: ${this.migrations.length} Moves, Rele: ${finalRelegation.length}, geplant: ${plannedMoves.length}`);
        // Dauerhaftes Archiv fortschreiben (Snapshot = gerade gepushter history-Eintrag der fertigen Saison)
        this._archiveSeason(this.history[this.history.length - 1], finalRelegation);
        this.currentSeasonOffset++;
        this._umbenennungen();   // Namenswechsel zur neuen Saison (SGV Freiberg → SGV Heilbronn-Freiberg ab 2026/27)
        this.resetSeason(); // Sortiert neu!
        const postIssues = this.sanityCheck();
        this.calculateStrengths();
        this.ensureSeasonFriendlies(); // Pre-Testspiele der neuen Saison (Stärken stehen jetzt)
        this._pokaleAuslosen();        // DFB- und Amateurpokal der neuen Saison schon zum „Start“ (Feld aus der gerade beendeten Saison)
        if (postIssues.length) this.log('error', `Post-Transition: ${postIssues.join(' | ')}`);
        return { migrations: this.migrations, stats: this.leagueStats, relegation: finalRelegation };
    },

    // Beide Pokale der laufenden Saison auslosen. Gerufen am Ende des Saisonwechsels (Stärken, Kalender und Ligen der neuen
    // Saison stehen) und von loadGame für Spielstände, die zum Start noch die Auslosung der Vorsaison tragen.
    _pokaleAuslosen: function() {
        this.initPokal();
        this.initAmateurpokal();
    },

    // Akkumuliert die gerade beendete Saison ins dauerhafte Archiv (nie getrimmt).
    // snap = letzter history-Eintrag {year, teams} der FERTIGEN Saison; this.teams hält bereits
    // die NEUE Ligazuordnung (Migrationen sind durch) → Aufstiegserkennung per Level-Vergleich.
    _archiveSeason: function(snap, finalRelegation) {
        if (!this.archive) this.archive = { ewige: {}, champions: {}, relegation: [], relStats: {} };
        const A = this.archive;
        if (!A.relStats) A.relStats = {};
        const year  = (snap && snap.year) || this.getFormattedSeason();
        const teams = (snap && snap.teams) || {};
        Object.entries(teams).forEach(([id, t]) => {
            const lid = t.leagueId;
            if (!lid || !t.stats) return;
            if (!A.ewige[lid]) A.ewige[lid] = {};
            let e = A.ewige[lid][id];
            if (!e) e = A.ewige[lid][id] = { name: t.name, years: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, titles: 0, promotions: 0 };
            if (t.name) e.name = t.name;
            const s = t.stats;
            e.years++; e.p += s.p||0; e.w += s.w||0; e.d += s.d||0; e.l += s.l||0;
            e.gf += s.gf||0; e.ga += s.ga||0; e.pts += s.pts||0;
            if (t.rank === 1) {
                e.titles++;
                (A.champions[lid] = A.champions[lid] || []).push({ y: year, id });
                if (!this._idbPending) this._idbPending = { champs: [], rels: [], tables: [] };
                this._idbPending.champs.push({ lid, y: year, id });
            }
            // Aufstieg: neue Liga niedrigeres Level als die gerade gespielte
            const curLvl = (this.leagues[lid] || {}).level;
            const nt = this.teams[id];
            if (nt && curLvl) {
                const nLvl = (this.leagues[nt.leagueId] || {}).level;
                if (nLvl && nLvl < curLvl) e.promotions++;
            }
        });
        // Volle Abschlusstabellen je Liga → IndexedDB (Season-Archiv-Browser, beliebige Saison anzeigbar)
        if (typeof IDBStore !== 'undefined') {
            const byLeague = {};
            Object.entries(teams).forEach(([id, t]) => {
                if (!t.leagueId || !t.stats) return;
                const row = { id, rank: t.rank || 0, s: t.stats.w||0, u: t.stats.d||0, n: t.stats.l||0, gf: t.stats.gf||0, ga: t.stats.ga||0 };
                if (t.strength) row.st = t.strength;   // Stärke in dieser Saison (Stärkeverlauf im Steckbrief)
                if (t.krise) row.kr = 1;               // steckte in dieser Saison in einer Krise
                if (t.stats.abzug) row.ab = t.stats.abzug;   // Punktabzug – das Archiv rechnet Punkte aus S/U, ohne ab fehlte er
                (byLeague[t.leagueId] = byLeague[t.leagueId] || []).push(row);
            });
            if (!this._idbPending) this._idbPending = { champs: [], rels: [], tables: [] };
            if (!this._idbPending.tables) this._idbPending.tables = [];
            for (const lid in byLeague) {
                byLeague[lid].sort((a, b) => (a.rank||999) - (b.rank||999));
                this._idbPending.tables.push({ key: year + '|' + lid, y: year, lid, rows: byLeague[lid] });
            }
            const at = this._amaTabelle(snap, year); if (at) (this._idbPending.ama = this._idbPending.ama || []).push(at);   // eigene Liste: tables lesen auch Pyramide, Ewige Tabelle und Schlagzeilen
        }
        // Relegation pro Saison (mit Herkunfts-Liga der Teilnehmer, aus dem Saison-Snapshot)
        if (finalRelegation && finalRelegation.length) {
            const enriched = finalRelegation.map(r => ({
                ...r,
                lH: r.hId ? (teams[r.hId] && teams[r.hId].leagueId) || null : null,
                lA: r.aId ? (teams[r.aId] && teams[r.aId].leagueId) || null : null,
                lW: r.winnerId ? (teams[r.winnerId] && teams[r.winnerId].leagueId) || null : null
            }));
            A.relegation.push({ y: year, results: enriched });
            // Aufstiegsrunden-Sparte (archive.aufstieg, wie AUFSTIEG_SEED sie fuer die Historie fuellt):
            // Teilnahme je Saison EINMAL je Verein, Erfolg = Sieger des Duells. Direktaufstieg zaehlt NICHT,
            // dort musste niemand durch eine Runde – genau wie bei den historischen Daten.
            const aufA = A.aufstieg || (A.aufstieg = {});
            const dabei = new Map();
            enriched.forEach(e => { if (e.runde) e.runde.tab.forEach(x => dabei.set(x.id, e.runde.auf.includes(x.id)));
                if (!e.hId || !e.aId) return;   // Direktaufstieg hat kein aId
                [e.hId, e.aId].forEach(id => dabei.set(id, dabei.get(id) || (e.winnerId === id && !e.zw) || e.auch === id)); });   // zw: Sieg brachte noch keinen Platz
            dabei.forEach((erfolg, id) => { const st = aufA[id] || (aufA[id] = { t: 0, s: 0 }); st.t++; if (erfolg) st.s++; });
            if (!this._idbPending) this._idbPending = { champs: [], rels: [], tables: [] };
            this._idbPending.rels.push({ y: year, results: enriched });
            // Dauerhafte All-Time-Bilanz je Verein (nur echte Relegationsduelle mit Hin/Rück)
            const bump = (id, won) => {
                if (!id) return;
                const r = A.relStats[id] || (A.relStats[id] = { played: 0, won: 0, lost: 0 });
                r.played++; won ? r.won++ : r.lost++;
            };
            enriched.forEach(e => { if (e.hId && e.aId) { bump(e.hId, e.winnerId === e.hId); bump(e.aId, e.winnerId === e.aId); } });
        }
        this._cupSeason(A, snap, year);  // Pokale dauerhaft: Summen + Siegerchronik
        this._recordSeason(snap);   // Rekorde messen (einmal je Saison, s. REKORDE-Block)
        this._capArchiveChronik();
        this._archiveDirty = true; // Archiv verändert → beim nächsten saveGame in ba_arch_v66 schreiben
    },

    // GEGENSTUECK zu _archiveSeason: eine bereits archivierte Saison wieder herausrechnen.
    // Aufruf aus App.deleteCurrentSeason, und zwar BEVOR die Teams auf den Vorsaison-Stand
    // zurueckgesetzt werden - die Aufstiegserkennung vergleicht wie beim Archivieren die Liga aus
    // dem Snapshot mit der aktuellen Zuordnung in this.teams.
    //
    // Ohne diesen Rueckweg blieb die geloeschte Saison in der ewigen Tabelle, der Meisterchronik,
    // der Relegationsbilanz und den Pokalsummen stehen. Wer sie NEU spielte, bekam sie doppelt
    // gezaehlt - der champions-Store schreibt mit add, da entstuenden sogar zwei Meister fuer
    // dasselbe Jahr. Nicht ueber eine Merkliste "Jahr schon archiviert" loesen: dann wuerde die neu
    // gespielte Saison gar nicht mehr geschrieben und die ewige Tabelle zeigte fuer immer die Zahlen
    // des ersten Durchlaufs. Nichts stuerzt ab, alles ist falsch.
    //
    // NICHT umkehrbar sind die Rekorde: ein Maximum vergisst seine Vorgaenger. Sie behalten die
    // Saison, das Jahr wird in archive.delSeasons vermerkt und in den Rekordansichten angesagt.
    // Der Zaehler apUp (Aufstiege aus dem Amateurpokal) ist dagegen abziehbar und wird abgezogen.
    _unarchiveSeason: function(snap) {
        const A = this.archive;
        if (!A || !snap) return;
        const year = snap.year;
        if (A.strafen) delete A.strafen[year];   // Punktabzug/Verzicht/Zwangsabstieg der gelöschten Saison
        const teams = snap.teams || {};
        Object.entries(teams).forEach(([id, t]) => {
            const lid = t.leagueId, s = t.stats;
            if (!lid || !s || !A.ewige[lid] || !A.ewige[lid][id]) return;
            const e = A.ewige[lid][id];
            e.years--; e.p -= s.p||0; e.w -= s.w||0; e.d -= s.d||0; e.l -= s.l||0;
            e.gf -= s.gf||0; e.ga -= s.ga||0; e.pts -= s.pts||0;
            if (t.rank === 1 && e.titles > 0) e.titles--;
            const curLvl = (this.leagues[lid] || {}).level;
            const nt = this.teams[id];
            if (nt && curLvl) {
                const nLvl = (this.leagues[nt.leagueId] || {}).level;
                if (nLvl && nLvl < curLvl && e.promotions > 0) e.promotions--;
            }
            if (e.years <= 0) delete A.ewige[lid][id];   // war die einzige Saison dieses Vereins hier
        });
        if (A.champions) for (const lid in A.champions)
            A.champions[lid] = A.champions[lid].filter(c => c.y !== year);
        // Relegation: Bilanz zurueckdrehen, dann den Chronik-Eintrag entfernen
        (A.relegation || []).filter(r => r.y === year).forEach(r => {
            (r.results || []).forEach(e => {
                if (!e.hId || !e.aId) return;
                [e.hId, e.aId].forEach(id => {
                    const st = A.relStats && A.relStats[id];
                    if (!st) return;
                    st.played--; if (e.winnerId === id) st.won--; else st.lost--;
                });
            });
        });
        // Aufstiegsrunden-Sparte zurueckdrehen – gleiche Zaehlweise wie beim Archivieren, sonst bleibt eine
        // geloeschte Saison als Teilnahme stehen (dieselbe Falle wie frueher bei ewige/relStats)
        (A.relegation || []).filter(r => r.y === year).forEach(r => {
            const dabei = new Map();
            (r.results || []).forEach(e => { if (e.runde) e.runde.tab.forEach(x => dabei.set(x.id, e.runde.auf.includes(x.id)));
                if (!e.hId || !e.aId) return;
                [e.hId, e.aId].forEach(id => dabei.set(id, dabei.get(id) || (e.winnerId === id && !e.zw) || e.auch === id)); });   // zw: Sieg brachte noch keinen Platz
            dabei.forEach((erfolg, id) => { const st = A.aufstieg && A.aufstieg[id]; if (!st) return;
                st.t = Math.max(0, st.t - 1); if (erfolg) st.s = Math.max(0, st.s - 1);
                if (!st.t) delete A.aufstieg[id]; });
        });
        A.relegation = (A.relegation || []).filter(r => r.y !== year);
        // Pokalsummen mit umgekehrtem Vorzeichen - dafuer hat _cupTotals den sign-Parameter
        this._cupTotals(A, snap.pokal, 'p', -1);
        this._cupTotals(A, snap.amateurpokal, 'a', -1);
        if (A.cupChampions) for (const k in A.cupChampions)
            A.cupChampions[k] = A.cupChampions[k].filter(c => c.y !== year);
        // Aufstiegszaehler des Amateurpokals (einziger hochzaehlender Rekordwert)
        const R = A.records;
        if (R && R.t && snap.amateurpokal && (snap.amateurpokal.promoted || snap.amateurpokal.nachrueck)) {
            (snap.amateurpokal.promoted || []).concat(snap.amateurpokal.nachrueck || []).forEach(id => {
                const o = R.t[id];
                if (o && o.apUp && o.apUp[0] > 0) { o.apUp[0]--; if (!o.apUp[0]) delete o.apUp; }
            });
        }
        // Verbandspokalsiege sind wie apUp ein ZAEHLER und muessen zurueck. MUSS nach der
        // R-Deklaration stehen - davor lief es in die temporale Todeszone von const.
        if (R && R.t && snap.pokal && snap.pokal.entrants) {
            Object.entries(snap.pokal.entrants).forEach(([id, e]) => {
                if (!e || e.type !== 'VP') return;
                const o = R.t[id];
                if (o && o.vp && o.vp[0] > 0) { o.vp[0]--; if (!o.vp[0]) delete o.vp; }
            });
        }
        if (R && !R.bf && R.live0 === year) delete R.live0;   // gelöschte Saison war die erste live gezählte
        // Noch nicht geschriebene IDB-Zeilen dieser Saison verwerfen, den Rest aus der DB loeschen
        const P = this._idbPending;
        if (P) {
            if (P.champs) P.champs = P.champs.filter(c => c.y !== year);
            if (P.rels)   P.rels   = P.rels.filter(r => r.y !== year);
            if (P.tables) P.tables = P.tables.filter(t => t.y !== year);
        }
        if (typeof IDBStore !== 'undefined' && IDBStore.deleteSeason) IDBStore.deleteSeason(year);
        (A.delSeasons = A.delSeasons || []).push(year);
        if (A.delSeasons.length > 20) A.delSeasons.shift();
        this._archiveDirty = true;
        this.log('warn', `Saison ${year} aus dem Archiv herausgerechnet (Rekorde behalten sie)`);
    },

    // Chronik (champions je Liga + relegation) auf die letzten ARCHIVE_CHRONIK_CAP Saisons begrenzen.
    // Begrenzt Speicher + Lade-/Speicherzeit (riesige unsichtbare Alt-Chronik). Die SUMMEN
    // (ewige inkl. titles, relStats) bleiben dauerhaft – Titel/Bilanz gehen NICHT verloren.
    _capArchiveChronik: function() {
        const A = this.archive;
        if (!A) return false;
        const CAP = this.ARCHIVE_CHRONIK_CAP || 100;
        let trimmed = false;
        if (A.champions) for (const lid in A.champions) {
            const arr = A.champions[lid];
            if (arr && arr.length > CAP) { arr.splice(0, arr.length - CAP); trimmed = true; }
        }
        if (Array.isArray(A.relegation) && A.relegation.length > CAP) { A.relegation.splice(0, A.relegation.length - CAP); trimmed = true; }
        // Pokalsieger wie die Liga-Meister kappen - die volle Chronik steht in IndexedDB.
        if (A.cupChampions) for (const k in A.cupChampions) {
            const arr = A.cupChampions[k];
            if (arr && arr.length > CAP) { arr.splice(0, arr.length - CAP); trimmed = true; }
        }
        return trimmed;
    },

    // ======================= DAUERHAFTE POKAL-SUMMEN ========================================
    // Die Ligen haben mit archive.ewige eine Summe, die jede je gespielte Saison enthaelt. Die
    // Pokale hatten das NICHT: "Ewige Pokaltabelle" und Siegerliste rechneten aus Engine.history,
    // also aus den letzten 50 Saisons - bei 600 gespielten Saisons zeigten sie 8 % davon, ohne
    // dass es irgendwo stand. archive.cups schliesst diese Luecke ab v0.8.127.
    //
    // Zaehlweise 1:1 wie in den Renderern, damit sich die Zahlen nicht still verschieben:
    // Teilnahme = in Runde 1 gelost (Amateurpokal zusaetzlich Freilose), Spiele nur aus gespielten
    // Runden, Unentschieden = gleiche Tore (auch wenn Elfmeter entschieden haben).
    // year (nur beim Archivieren): letzte Teilnahme je Verein als Startjahr in zl (Spalte „Zuletzt“ der Ewigen Pokaltabelle)
    _cupTotals: function(A, pk, key, sign, year) {
        if (!pk || !pk.rounds) return;
        const C = A.cups || (A.cups = {});
        const T = C[key] || (C[key] = {});
        const s = sign || 1;
        const mk = id => T[id] || (T[id] = { wins: 0, seasons: 0, sp: 0, w: 0, d: 0, l: 0 });
        const part = new Set();
        ((pk.rounds[0] || {}).matches || []).forEach(m => { if (m.hId) part.add(m.hId); if (m.aId) part.add(m.aId); });
        // Freilose gibt es nur im Amateurpokal - und nur im vollen Objekt: _leanAmateur wirft sie
        // beim Speichern weg. Ab hier werden sie mitgezaehlt, weil die Summe VOR dem Kuerzen entsteht.
        (pk.byes || []).forEach(id => { if (id) part.add(id); });
        part.forEach(id => { mk(id).seasons += s; });
        const zj = s > 0 && parseInt(year);
        if (zj) part.forEach(id => { if (zj > (T[id].zl || 0)) T[id].zl = zj; });
        pk.rounds.forEach(rd => {
            if (!rd.played) return;
            (rd.matches || []).forEach(m => {
                if (!m.hId || !m.aId) return;
                const h = mk(m.hId), a = mk(m.aId);
                h.sp += s; a.sp += s;
                if (m.hGoals === m.aGoals)      { h.d += s; a.d += s; }
                else if (m.winnerId === m.hId)  { h.w += s; a.l += s; }
                else                            { a.w += s; h.l += s; }
            });
        });
        if (pk.winner) mk(pk.winner).wins += s;
    },

    // Beide Pokale einer fertigen Saison ins dauerhafte Archiv: Summen + Sieger. Die Sieger gehen
    // zusaetzlich in IndexedDB (Store 'champions' mit den Pseudo-Ligen __pokal__/__amateur__) -
    // dort steht die Chronik ungekappt, genau wie bei den Liga-Meistern.
    _cupSeason: function(A, snap, year) {
        [['p', snap && snap.pokal, '__pokal__'], ['a', snap && snap.amateurpokal, '__amateur__']].forEach(([key, pk, lid]) => {
            if (!pk) return;
            this._cupTotals(A, pk, key, 1, year);
            if (!pk.winner) return;
            const cc = A.cupChampions || (A.cupChampions = {});
            (cc[key] = cc[key] || []).push({ y: year, id: pk.winner });
            if (!this._idbPending) this._idbPending = { champs: [], rels: [], tables: [] };
            this._idbPending.champs.push({ lid: lid, y: year, id: pk.winner });
        });
    },

    // Einmaliger Nachlauf fuer bestehende Spielstaende: die Pokalsummen aus dem, was das
    // history-Fenster noch hergibt (bis zu 50 Saisons). Rein lokal, kein IndexedDB noetig - und
    // mit EIGENEM Guard (cups.bf), weil records.bf in Spielstaenden ab v0.8.125 laengst steht und
    // _recordBackfill dort gar nicht mehr laeuft. Alles davor ist unwiederbringlich weg: vor
    // v0.8.127 wurden Pokaldaten nirgends dauerhaft abgelegt.
    // Altstände (vor 13.11.2026): Nachrücker aus dem Ligalosen (_applyAmateurPromotions, zwangAus) standen nirgends und zählten
    // in apUp nicht. Erkennbar im history-Fenster: ligalos in Saison i (nicht im Snapshot, im Amateurpokal dabei), nicht in promoted,
    // in Saison i+1 (bzw. heute) in einer Liga. Älteres ist nicht rekonstruierbar. Eigener Guard (records.nrBf).
    // Doppelzähler (Nutzer 13.11.2026): Lief ein neues Spiel los, bevor der asynchrone _recordBackfill durch war, zählte
    // dieser beim nächsten Laden das history-Fenster ein zweites Mal in apUp und vp. (1) Stände ohne bf und ohne live0
    // (vor dem Fix gespeichert): alle history-Saisons sind live gezählt → live0 setzen, der Backfill überspringt sie.
    // (2) Heilung: Liegt die GANZE Spielgeschichte im Fenster (nichts weggekappt), lassen sich apUp und vp exakt aus dem
    // Fenster neu zählen. Ältere Stände (> 50 Saisons) sind nicht heilbar. Guard records.dh.
    _recDoppelHeilung: function() {
        const R = this.archive && this.archive.records, H = this.history || [];
        if (!R || !H.length) return;
        if (!R.bf && !R.live0) R.live0 = H[0].year;
        if (R.dh || !R.bf) return;
        R.dh = 1;
        if (H.length !== (this.currentSeasonOffset || 0)) return;   // Fenster unvollständig
        const ap = {}, vp = {};
        H.forEach(h => { const A = h.amateurpokal || {};
            (A.promoted || A.p || []).concat(A.nachrueck || A.n || []).forEach(id => { ap[id] = [((ap[id] || [0])[0]) + 1, h.year]; });
            Object.entries((h.pokal || {}).entrants || {}).forEach(([id, e]) => { if (e && e.type === 'VP') vp[id] = [((vp[id] || [0])[0]) + 1, h.year, e.verband || null]; }); });
        let n = 0;
        const T = R.t || (R.t = {});
        new Set([...Object.keys(T), ...Object.keys(ap), ...Object.keys(vp)]).forEach(id => {
            const o = T[id] || (T[id] = {});
            if (((o.apUp || [0])[0]) !== ((ap[id] || [0])[0])) { n++; if (ap[id]) o.apUp = ap[id]; else delete o.apUp; }
            if (((o.vp || [0])[0]) !== ((vp[id] || [0])[0])) { n++; if (vp[id]) o.vp = vp[id]; else delete o.vp; }
        });
        if (n) { this._archiveDirty = true; this.log('info', `Rekorde: ${n} doppelt gezählte Aufstiegs-/Verbandspokal-Zähler aus dem Saisonfenster neu gezählt`); }
    },

    _apNachrueckBackfill: function() {
        const A = this.archive, R = A && A.records;
        if (!R || R.nrBf) return;
        const H = this.history || [];
        let n = 0;
        H.forEach((h, i) => {
            const pk = h.amateurpokal; if (!pk || pk.nachrueck) return;
            const runden = pk.rounds || pk.r || [], prom = new Set(pk.promoted || pk.p || []), dabei = new Set();
            runden.forEach(rd => (rd.matches || rd[1] || []).forEach(m => { const a = Array.isArray(m) ? m[0] : m.hId, b = Array.isArray(m) ? m[1] : m.aId; if (a) dabei.add(a); if (b) dabei.add(b); }));
            const folge = H[i + 1] ? H[i + 1].teams : this.teams, nr = [];
            dabei.forEach(id => { if (prom.has(id) || (h.teams && h.teams[id])) return; const f = folge && folge[id]; if (f && f.leagueId) nr.push(id); });
            if (!nr.length) return;
            if (pk.r) pk.n = nr; else pk.nachrueck = nr;
            const T = R.t || (R.t = {});
            nr.forEach(id => { const o = T[id] || (T[id] = {}); o.apUp = [((o.apUp && o.apUp[0]) || 0) + 1, h.year]; n++; });
        });
        R.nrBf = 1;
        if (n) { this._archiveDirty = true; this.log('info', `Amateurpokal: ${n} Nachrücker aus dem Ligalosen als Aufstieg nachgezählt`); }
    },

    _cupBackfill: function() {
        const A = this.archive;
        if (!A) return;
        const C = A.cups || (A.cups = {});
        if (C.bf) return;
        (this.history || []).forEach(h => {
            this._cupTotals(A, h.pokal, 'p', 1, h.year);
            this._cupTotals(A, h.amateurpokal, 'a', 1, h.year);
            const cc = A.cupChampions || (A.cupChampions = {});
            if (h.pokal && h.pokal.winner) (cc.p = cc.p || []).push({ y: h.year, id: h.pokal.winner });
            if (h.amateurpokal && h.amateurpokal.winner) (cc.a = cc.a || []).push({ y: h.year, id: h.amateurpokal.winner });
        });
        this._capArchiveChronik();
        C.bf = 1;
        this._archiveDirty = true;
        this.log('info', `Pokalsummen aus ${(this.history || []).length} Saisons des History-Fensters uebernommen`);
    },

    // ======================= REKORDE ========================================================
    // Messstand-Prinzip: je Rekord genau EIN Slot [wert, ...beleg]. Der Speicher wächst NICHT mit
    // der Zahl der Saisons, nur mit der Zahl der Vereine (1262 × ~16 Slots ≈ 48 kB komprimiert).
    //
    // Gemessen wird ALLES genau einmal beim Saisonwechsel (_recordSeason aus _archiveSeason),
    // nie pro Spieltag. Grund: undoLastMatchday nimmt einen Spieltag zurück - einen bereits
    // gesetzten Rekord könnte es nicht zurücknehmen. Am Saisonende ist jeder Spieltag endgültig.
    // Serien laufen deshalb über einen Übertrag (_r) statt über einen Live-Zähler: _r hält die am
    // Saisonende OFFENE Serie, die in der Folgesaison weiterzählt.
    //
    // Punkte sind IMMER 3-Punkte-normalisiert (pts = 3*S+U, auch für die 2-Punkte-Ära, s.
    // _seedHistory) - deshalb steht bei jedem Punkterekord die Spielzahl im Beleg, und "Punkte je
    // Spiel" (ppg) ist der einzige über Ligagrößen und Epochen hinweg faire Vergleich.
    //
    // Slot-Layout (Wert immer an [0]):
    //   Verein  pts/ptsL [pts,y,lid,sp]   ppg [pkt/spiel,y,lid,sp]   gf/ga [tore,y,lid,sp]
    //           dif [diff,y,lid]          w [siege,y,lid,sp]         lvl [level,y,lid] (MINIMUM!)
    //           hs/hn [diff,gf,ga,y,opp]  mg [tore,gf,ga,y,opp]
    //           unb/win [n,y]             sameL [n,y,lid]            tit [n,y,lid]
    //           cup [rundenIdx,y]         (rundenIdx == rounds.length -> Pokalsieger)
    //   Liga    cPts/cPtsL [pts,y,id,sp]  lead [vorsprung,y,id]      gfS [ligatore,y]
    //           cRow [n,y,id]             hs [diff,hoch,tief,y,siegerId,verliererId]
    REC_VER: 1,

    _recMax: function(o, k, v, beleg) { if (v == null || !isFinite(v)) return; const c = o[k]; if (!c || v > c[0]) o[k] = [v].concat(beleg); },
    _recMin: function(o, k, v, beleg) { if (v == null || !isFinite(v)) return; const c = o[k]; if (!c || v < c[0]) o[k] = [v].concat(beleg); },
    // Maximum mit Stichentscheid: höchster Sieg = erst Differenz, bei Gleichstand mehr eigene Tore
    _recMax2: function(o, k, v, v2, beleg) { const c = o[k]; if (!c || v > c[0] || (v === c[0] && v2 > c[1])) o[k] = [v, v2].concat(beleg); },

    _recStore: function() {
        if (!this.archive) return null;
        const R = this.archive.records || (this.archive.records = { v: this.REC_VER, t: {}, l: {} });
        if (!R.t) R.t = {};
        if (!R.l) R.l = {};
        return R;
    },

    // Eine abgeschlossene Saison in die Rekorde falten. snap = history-Eintrag der FERTIGEN Saison
    // (enthält teams inkl. stats, matchdayHistory und pokal).
    _recordSeason: function(snap) {
        const R = this._recStore();
        if (!R) return;
        const year  = (snap && snap.year) || this.getFormattedSeason();
        // Erste live gezählte Saison, solange der einmalige Backfill noch nicht durch ist (er läuft asynchron nach dem
        // IDB-Seed). Ab live0 überspringt _recordBackfill alles – sonst zählt er apUp/vp dieser Saisons ein zweites Mal
        // (Nutzer 13.11.2026: neues Spiel sofort simuliert, nach dem Neuladen Aufstiege doppelt).
        if (!R.bf && !R.live0) R.live0 = year;
        const teams = (snap && snap.teams) || {};
        const T = id => R.t[id] || (R.t[id] = {});
        const L = id => R.l[id] || (R.l[id] = {});
        const byLeague = {};

        // (1) Aus der Abschlusstabelle: Saisonrekorde + Serien-Übertrag
        Object.entries(teams).forEach(([id, t]) => {
            const o = T(id), r = o._r || (o._r = {});
            const lid = t.leagueId, s = t.stats, sp = (s && s.p) || 0;
            if (!lid || !sp) { r.l = null; r.t = 0; r.u = 0; r.w = 0; return; } // ligalos: jede Serie reißt
            r.a = 0;                                        // in einer Liga -> Amateurpokal-Serie endet
            (byLeague[lid] = byLeague[lid] || []).push({ id: id, t: t, s: s });
            const pts = s.pts || 0, gf = s.gf || 0, ga = s.ga || 0;
            this._recMax(o, 'pts',  pts, [year, lid, sp]);
            this._recMin(o, 'ptsL', pts, [year, lid, sp]);
            this._recMax(o, 'ppg',  Math.round(pts / sp * 100) / 100, [year, lid, sp]);
            this._recMax(o, 'gf',   gf, [year, lid, sp]);
            this._recMin(o, 'ga',   ga, [year, lid, sp]);
            this._recMax(o, 'dif',  gf - ga, [year, lid]);
            this._recMax(o, 'w',    s.w || 0, [year, lid, sp]);
            const lvl = (this.leagues[lid] || {}).level;
            if (lvl) this._recMin(o, 'lvl', lvl, [year, lid]); // Minimum: kleinstes Level = höchste Ebene
            r.l = (r.l && r.l[0] === lid) ? [lid, r.l[1] + 1] : [lid, 1];
            this._recMax(o, 'sameL', r.l[1], [year, lid]);
            r.t = (t.rank === 1) ? (r.t || 0) + 1 : 0;
            if (r.t) this._recMax(o, 'tit', r.t, [year, lid]);
            this._recLigaSlots(o, lid, year, pts, sp, s.w || 0, gf, ga, t.rank);
        });

        // (2) Liga-Rekorde aus derselben Tabelle
        for (const lid in byLeague) {
            const rows = byLeague[lid].sort((a, b) => (a.t.rank || 99) - (b.t.rank || 99));
            const lo = L(lid), lr = lo._r || (lo._r = {});
            const ch = rows[0], vi = rows[1];
            this._recMax(lo, 'gfS', rows.reduce((n, x) => n + (x.s.gf || 0), 0), [year]);
            if (ch && ch.t.rank === 1) {
                const sp = ch.s.p || 0, cp = ch.s.pts || 0;
                this._recMax(lo, 'cPts',  cp, [year, ch.id, sp]);
                this._recMin(lo, 'cPtsL', cp, [year, ch.id, sp]);
                if (vi) this._recMax(lo, 'lead', cp - (vi.s.pts || 0), [year, ch.id]);
                lr.c = (lr.c && lr.c[0] === ch.id) ? [ch.id, lr.c[1] + 1] : [ch.id, 1];
                this._recMax(lo, 'cRow', lr.c[1], [year, ch.id]);
            }
        }

        // (3) Aus den Einzelspielen: Spielrekorde + Serien innerhalb der Saison.
        // ~16.600 Partien pro Saison, der Durchlauf kostet ~2 ms - danach ist das Material weg
        // (der Save hält Spieltage nur 5 Saisons und nur bis Level 4).
        //
        // QUELLE IST seasonResults, NICHT snap.matchdayHistory. Die matchdayHistory ist im
        // fastMode unvollständig: _applyResult legt dort nur Ligen bis Ebene 4 ab. fastMode
        // läuft aber bei "Restsaison simulieren" (App.simRest) und im MegaSim - also in genau
        // den Saisons, die man NICHT Spieltag für Spieltag klickt. Folge: ab der Oberliga
        // abwärts entstand nie ein Spielrekord ausser in durchgeklickten Saisons. Gemessen
        // (tools/rek_check.cjs, je 3 Saisons): fastMode → Ebene 5-8 kein einziger Eintrag,
        // dieselbe Rechnung langsam → alle acht Ebenen. Im Spielstand sah das aus wie
        // "der höchste Sieg stammt in den unteren Ligen immer aus dem ersten Jahr".
        // seasonResults füllt _applyResult dagegen in BEIDEN Modi ungefiltert, es wird je
        // Saison geleert, von undoLastMatchday mitgeschnitten und trägt IDs statt Namen.
        const seq = {};
        (this.seasonResults || []).forEach(m => {
            const hId = m.hId, aId = m.aId;
            const s1 = m.s1 | 0, s2 = m.s2 | 0;
            if (m.lid && s1 !== s2) {
                const hoch = Math.max(s1, s2), tief = Math.min(s1, s2);
                const sieger = s1 > s2 ? hId : aId, verl = s1 > s2 ? aId : hId;
                this._recMax2(L(m.lid), 'hs', hoch - tief, hoch, [tief, year, sieger, verl]);
            }
            const seite = (id, opp, gf, ga) => {
                if (!id) return;
                const o = T(id);
                if (gf > ga) this._recMax2(o, 'hs', gf - ga, gf, [ga, year, opp]);
                if (ga > gf) this._recMax2(o, 'hn', ga - gf, ga, [gf, year, opp]);
                this._recMax2(o, 'mg', gf + ga, gf, [ga, year, opp]);
                (seq[id] = seq[id] || []).push(gf > ga ? 2 : gf === ga ? 1 : 0);
            };
            seite(hId, aId, s1, s2);
            seite(aId, hId, s2, s1);
        });
        for (const id in seq) {
            const o = T(id), r = o._r || (o._r = {});
            let cu = r.u || 0, cw = r.w || 0, bu = 0, bw = 0;
            seq[id].forEach(v => {
                cu = v >= 1 ? cu + 1 : 0; if (cu > bu) bu = cu;
                cw = v === 2 ? cw + 1 : 0; if (cw > bw) bw = cw;
            });
            r.u = cu; r.w = cw;
            this._recMax(o, 'unb', bu, [year]);
            this._recMax(o, 'win', bw, [year]);
        }

        // (4) Pokale: Wettbewerbsrekorde + weiteste Runde je Verein. Der Amateurpokal laeuft
        // durch dieselbe Rechnung - er hat denselben Aufbau (rounds/matches/winner), nur kennt er
        // keine Ligaebenen, weshalb 'sens' und 'low' dort von selbst leer bleiben.
        this._recordPokalSeason(R, snap && snap.pokal, teams, year, 'p');
        this._recordPokalSeason(R, snap && snap.amateurpokal, teams, year, 'a');
        this._recordVerbandspokal(R, snap && snap.pokal, year);
    },

    // Verbandspokal: der Wettbewerb selbst wird nicht ausgespielt und gespeichert - nur SIEGER
    // entstehen (_simulateVerbandCup) und ziehen in den DFB-Pokal ein. Genau die stehen aber in
    // pokal.entrants als {type:'VP', verband}. Spielrekorde sind daraus nicht zu holen, Titel schon.
    //
    // Bisher zaehlte der Steckbrief-Chip sie aus dem 50-Saisons-Fenster - nach 600 Saisons also 8 %.
    // Hier werden sie dauerhaft gezaehlt: vp = [anzahl, letztes Jahr, verband], vpRow = laengste
    // Serie. Beides sind ZAEHLER, duerfen also nie zweimal ueber dieselbe Saison laufen (Guard
    // cups.bf im Backfill) und werden von _unarchiveSeason wieder abgezogen.
    //
    // Sollte der Verbandspokal je wirklich ausgespielt werden, braucht es hier nichts Neues:
    // _recordPokalSeason(R, pk, teams, year, 'v') funktioniert unveraendert, sobald es Runden gibt.
    _recordVerbandspokal: function(R, pk, year) {
        if (!pk || !pk.entrants) return;
        const T = id => R.t[id] || (R.t[id] = {});
        const sieger = new Set();
        Object.entries(pk.entrants).forEach(([id, e]) => {
            if (!e || e.type !== 'VP') return;
            sieger.add(id);
            const o = T(id), rr = o._r || (o._r = {});
            o.vp = [((o.vp && o.vp[0]) || 0) + 1, year, e.verband || (o.vp && o.vp[2]) || null];
            rr.v = (rr.v || 0) + 1;
            this._recMax(o, 'vpRow', rr.v, [year]);
        });
        // Wer diesmal NICHT gewonnen hat, dessen Serie reisst
        for (const id in R.t) if (!sieger.has(id) && R.t[id]._r) R.t[id]._r.v = 0;
    },

    // Pokal-Rekorde EINER Saison. Ausgelagert, weil der Backfill dieselbe Rechnung ueber
    // Engine.history[].pokal fahren kann: dort liegen bis zu 50 Saisons mit VOLLSTAENDIGEN
    // Pokalspielen - anders als die Ligaspieltage, die nur 5 Saisons und nur bis Level 4 ueberleben.
    // Slots in records.p: hs [diff,hoch,tief,y,sieger,verlierer] · mg [tore,hoch,tief,y,hId,aId]
    //   sens [levelDiff,y,sieger,verlierer,lvlS,lvlV] · low [level,y,id] (groesste Levelzahl im
    //   Endspiel = tiefstklassiger Finalist) · gfS [tore,y] · pen [n,y] · tRow [n,y,id]
    _recordPokalSeason: function(R, pk, teams, year, key) {
        if (!pk || !pk.rounds) return;
        const K = key || 'p';                      // 'p' = DFB-Pokal, 'a' = Amateurpokal
        const slot = K === 'a' ? 'acup' : 'cup';   // weiteste Runde je Verein, getrennt je Wettbewerb
        const P = R[K] || (R[K] = {});
        const pr = P._r || (P._r = {});
        const T = id => R.t[id] || (R.t[id] = {});
        const lvlOf = id => (this.leagues[((teams || {})[id] || {}).leagueId] || {}).level || null;
        const reached = {};
        let tore = 0, elfer = 0;
        pk.rounds.forEach((rd, i) => (rd.matches || []).forEach(m => {
            if (m.hId) reached[m.hId] = i;
            if (m.aId) reached[m.aId] = i;
            if (!rd.played || m.hGoals == null || m.aGoals == null) return;
            const h = m.hGoals | 0, a = m.aGoals | 0;
            const hoch = Math.max(h, a), tief = Math.min(h, a);
            tore += h + a;
            if (m.penalties) elfer++;
            const sieger = m.winnerId || (h > a ? m.hId : a > h ? m.aId : null);
            const verl = sieger ? (sieger === m.hId ? m.aId : m.hId) : null;
            // Spielrekorde je Verein AUS POKALPARTIEN - eigene Slots (chs/chn/cmg), damit sie sich
            // nicht mit den Ligarekorden mischen: ein 9:0 gegen einen Viertligisten ist etwas
            // anderes als ein 4:0 in der Liga. Der Wettbewerb steht als letztes Belegfeld dabei.
            // Fuer die 261 dauerhaft ligalosen Vereine sind das ueberhaupt die einzigen Ergebnisse.
            const seite = (id, opp, gf, ga) => {
                if (!id) return;
                const o = T(id);
                if (gf > ga) this._recMax2(o, 'chs', gf - ga, gf, [ga, year, opp, K]);
                if (ga > gf) this._recMax2(o, 'chn', ga - gf, ga, [gf, year, opp, K]);
                this._recMax2(o, 'cmg', gf + ga, gf, [ga, year, opp, K]);
            };
            seite(m.hId, m.aId, h, a);
            seite(m.aId, m.hId, a, h);
            if (h !== a && sieger) this._recMax2(P, 'hs', hoch - tief, hoch, [tief, year, sieger, verl]);
            // NICHT _recMax2: dort landet der groessere Wert auf [1], das Ergebnis stuende dann
            // verdreht zur Reihenfolge Heim/Auswaerts im Beleg (0:8 wurde als 8:0 angezeigt).
            const cm = P.mg;
            if (!cm || (h + a) > cm[0] || ((h + a) === cm[0] && hoch > Math.max(cm[1], cm[2])))
                P.mg = [h + a, h, a, year, m.hId, m.aId];
            // Ueberraschung: Sieger aus der TIEFEREN Ebene (groessere Levelzahl) wirft den Hoeherklassigen
            const ls = lvlOf(sieger), lv = lvlOf(verl);
            if (sieger && ls && lv && ls > lv) this._recMax(P, 'sens', ls - lv, [year, sieger, verl, ls, lv]);
        }));
        if (pk.winner) reached[pk.winner] = pk.rounds.length;
        for (const id in reached) this._recMax(T(id), slot, reached[id], [year]);
        if (K === 'a') {
            // Wer im Amateurpokal auftaucht, war diese Saison ligalos - die Teilnahme IST die
            // Durststrecke. Deshalb wird sie hier gezaehlt und nicht in (1): dort fehlen die
            // ligalosen Vereine im IDB-Backfill komplett (season_tables kennt nur Ligavereine).
            for (const id in reached) {
                const o = T(id), rr = o._r || (o._r = {});
                rr.a = (rr.a || 0) + 1;
                this._recMax(o, 'apRow', rr.a, [year]);
            }
            // apUp ist ein ZAEHLER, kein Max-Slot: [anzahl, letztes Jahr]. Er darf deshalb nie
            // zweimal ueber dieselbe Saison laufen - dafuer sorgt der bf-Guard in _recordBackfill.
            (pk.promoted || []).concat(pk.nachrueck || []).forEach(id => {
                const o = T(id), rr = o._r || (o._r = {});
                o.apUp = [((o.apUp && o.apUp[0]) || 0) + 1, year];
                rr.a = 0;                                   // Aufstieg beendet die Durststrecke
            });
        }
        if (tore) this._recMax(P, 'gfS', tore, [year]);
        if (elfer) this._recMax(P, 'pen', elfer, [year]);
        const fin = pk.rounds[pk.rounds.length - 1];
        if (fin && fin.played) (fin.matches || []).forEach(m => {
            [m.hId, m.aId].forEach(id => { const l = lvlOf(id); if (l) this._recMax(P, 'low', l, [year, id]); });
        });
        if (pk.winner) {
            pr.c = (pr.c && pr.c[0] === pk.winner) ? [pk.winner, pr.c[1] + 1] : [pk.winner, 1];
            this._recMax(P, 'tRow', pr.c[1], [year, pk.winner]);
        }
    },

    // Liga-Rekorde aus EINER archivierten Abschlusstabelle, JE STAFFEL. Die 2. Bundesliga 1974–81 und
    // 1991/92 liegt als eine Tabelle mit Staffel r.g vor: nach rank sortiert war tr[1] der Meister der
    // ANDEREN Staffel (Vorsprung Werder 1980/81: 19 Pkt "gegen" Süd-Meister Darmstadt), und die Tore
    // beider Staffeln liefen als eine Saison mit 40 Vereinen (2748). Liefert die Meister-IDs.
    _recLigaTabelle: function(lo, year, rows) {
        const grp = {};
        rows.forEach(r => (grp[r.g || ''] = grp[r.g || ''] || []).push(r));
        const meister = [];
        for (const g in grp) {
            const tr = grp[g].slice().sort((a, b) => (a.rank || 99) - (b.rank || 99));
            const tore = tr.reduce((n, r) => n + ((r.s || 0) + (r.u || 0) + (r.n || 0) ? (r.gf || 0) : 0), 0);
            this._recMax(lo, 'gfS', tore, g ? [year, g] : [year]);
            const ch = tr[0], vi = tr[1];
            if (!ch || ch.rank !== 1) continue;
            const sp = (ch.s || 0) + (ch.u || 0) + (ch.n || 0), cp = 3 * (ch.s || 0) + (ch.u || 0);
            this._recMax(lo, 'cPts',  cp, [year, ch.id, sp]);
            this._recMin(lo, 'cPtsL', cp, [year, ch.id, sp]);
            if (vi) this._recMax(lo, 'lead', cp - (3 * (vi.s || 0) + (vi.u || 0)), [year, ch.id]);
            meister.push(ch.id);
        }
        return meister;
    },

    // Reparatur für Spielstände, deren Rekord-Backfill VOR der Staffelwertung lief (R.bf gesetzt, R.bfg
    // fehlt). Nur die vier Liga-Rekorde, die zweigleisige Saisons verfälscht haben, und nur in Ligen mit
    // solchen Saisons. Neu gewertet über das Saisonarchiv; ein bestehender Rekord aus einer EINGLEISIGEN
    // Saison bleibt Kandidat – er war schon richtig und kann aus einer inzwischen gelöschten Saison
    // stammen ("Rekorde behalten sie"). Gleichstand: das frühere Jahr, wie _recMax/_recMin.
    _recordStaffelRepair: function() {
        const R = this._recStore();
        if (!R || !R.bf || R.bfg || this._recBfRunning) return;
        if (typeof IDBStore === 'undefined' || !IDBStore.scanSeasonTables || typeof HISTORY_SEED === 'undefined') return;
        const gruppiert = {};
        (HISTORY_SEED.seasons || []).forEach(s => { if ((s.table || []).some(r => r.g)) (gruppiert[s.lid] = gruppiert[s.lid] || {})[s.y] = 1; });
        const neu = {};
        Object.keys(gruppiert).forEach(lid => { neu[lid] = {}; });
        if (!Object.keys(neu).length) { R.bfg = 1; return; }
        this._recBfRunning = true;
        IDBStore.scanSeasonTables(tab => { if (neu[tab.lid]) this._recLigaTabelle(neu[tab.lid], tab.y, tab.rows || []); }).then(() => {
            const yr = s => parseInt(s) || 0;
            for (const lid in neu) {
                const lo = R.l[lid] || (R.l[lid] = {});
                [['cPts', 1], ['cPtsL', -1], ['lead', 1], ['gfS', 1]].forEach(([k, dir]) => {
                    const alt = lo[k] && !gruppiert[lid][lo[k][1]] ? lo[k] : null, n = neu[lid][k];
                    const best = !alt ? n : !n ? alt
                        : ((n[0] - alt[0]) * dir > 0 || (n[0] === alt[0] && yr(n[1]) < yr(alt[1]))) ? n : alt;
                    if (best) lo[k] = best; else delete lo[k];
                });
            }
            R.bfg = 1;
            this._recBfRunning = false;
            this._archiveDirty = true;
            this.log('info', `Rekorde: Liga-Rekorde zweigleisiger Saisons je Staffel neu gewertet (Liga ${Object.keys(neu).join(', ')})`);
        }, () => { this._recBfRunning = false; });
    },

    // Saisonrekorde JE LIGA (records.t[id].L[lid]) – "meiste Punkte in der 2. Bundesliga" statt nur "in irgendeiner
    // Saison". Slots: pts/ppg/w/gf/ga [wert,y,sp] · rk [platz,y] (Minimum = beste Platzierung, je Staffel gezählt).
    // Nur Höchst-/Tiefstwerte, keine Zähler: idempotent, deshalb darf _recordLigaBackfill über schon gemessene
    // Saisons laufen. Gleichstand: das FRÜHERE Jahr – der Nachlauf sieht die Saisons nicht chronologisch.
    _recLigaSlots: function(o, lid, year, pts, sp, w, gf, ga, rank) {
        if (!lid || !sp) return;
        const L = o.L || (o.L = {}), x = L[lid] || (L[lid] = {});
        const yr = s => parseInt(s) || 0;
        const set = (k, v, dir, beleg) => {
            if (v == null || !isFinite(v)) return;
            const c = x[k];
            if (!c || (v - c[0]) * dir > 0 || (v === c[0] && yr(year) < yr(c[1]))) x[k] = [v, year].concat(beleg);
        };
        set('pts', pts, 1, [sp]);
        set('ppg', Math.round(pts / sp * 100) / 100, 1, [sp]);
        set('w', w, 1, [sp]);
        set('gf', gf, 1, [sp]);
        set('ga', ga, -1, [sp]);
        if (rank > 0) set('rk', rank, -1, []);
    },

    // Nachlauf für Stände, deren Backfill VOR den Rekorden je Liga lief (R.bf gesetzt, R.bfL fehlt): Saisonarchiv
    // plus history-Fenster (die jüngsten Saisons können noch in _idbPending stehen, nicht in der Datenbank).
    // Spielrekorde (hs/hn/mg je Verein, hs je Liga) aus historischen Einzelspielen VOR dem Sim-Start einmischen.
    // Vorgerechnet von tools/einzelspiele_einbau.cjs (app/einzelspiele_data.js) – die App sieht keine Einzelspiele.
    // Nur Höchstwerte: idempotent, ein höherer gespielter Rekord bleibt stehen. Bei GLEICHEM Wert gewinnt das frühere
    // Jahr – die historischen Spiele liegen vor jedem gespielten, waren aber nie gemessen. Guard R.ezs = Datenversion;
    // eine neue Version mischt erneut (einen schon gesetzten falschen Höchstwert nimmt sie nicht zurück).
    _recordEinzelspiele: function() {
        const R = this._recStore();
        if (!R || typeof EINZELSPIELE_SEED === 'undefined' || R.ezs === EINZELSPIELE_SEED.v) return false;
        const yr = s => parseInt(s) || 0;
        const misch = (o, k, s) => {
            const c = o[k];
            if (!c || s[0] > c[0] || (s[0] === c[0] && (s[1] > c[1] || (s[1] === c[1] && yr(s[3]) < yr(c[3]))))) o[k] = s.slice();
        };
        const E = EINZELSPIELE_SEED;
        for (const id in E.t) { const o = R.t[id] || (R.t[id] = {}); for (const k in E.t[id]) misch(o, k, E.t[id][k]); }
        for (const lid in E.l) { const o = R.l[lid] || (R.l[lid] = {}); for (const k in E.l[lid]) misch(o, k, E.l[lid][k]); }
        R.ezs = E.v;
        this._archiveDirty = true;
        this.log('info', `Rekorde: Spielrekorde aus historischen Einzelspielen eingemischt (${Object.keys(E.t).length} Vereine)`);
        return true;
    },

    _recordLigaBackfill: function() {
        const R = this._recStore();
        if (!R || !R.bf || R.bfL || this._recBfRunning) return;
        if (typeof IDBStore === 'undefined' || !IDBStore.scanSeasonTables) return;
        this._recBfRunning = true;
        const T = id => R.t[id] || (R.t[id] = {});
        let n = 0;
        IDBStore.scanSeasonTables(tab => {
            if (tab.fe) return;   // frühere Ebene: eigener Speicher R.fe (_recordHistExtNachlauf)
            n++;
            (tab.rows || []).forEach(row => {
                const sp = (row.s || 0) + (row.u || 0) + (row.n || 0);
                if (sp) this._recLigaSlots(T(row.id), tab.lid, tab.y, 3 * (row.s || 0) + (row.u || 0), sp, row.s || 0, row.gf || 0, row.ga || 0, row.rank);
            });
        }).then(() => {
            (this.history || []).forEach(h => Object.entries(h.teams || {}).forEach(([id, t]) => {
                const s = t.stats;
                if (t.leagueId && s && s.p) this._recLigaSlots(T(id), t.leagueId, h.year, s.pts || 0, s.p, s.w || 0, s.gf || 0, s.ga || 0, t.rank);
            }));
            R.bfL = 1;
            this._recBfRunning = false;
            this._archiveDirty = true;
            this.log('info', `Rekorde je Liga: ${n} archivierte Tabellen rückwirkend ausgewertet`);
            this._recordHistExtNachlauf();
        }, () => { this._recBfRunning = false; });
    },

    // Historische Tabellen der Spiel-Ligen (HistExt) bei JEDER neuen Datenversion nachziehen (Guard R.bfH = Version): ein bestehender
    // Stand hat bf/bfx/bfL längst gesetzt und sähe neue Saisons (fussball.de Ebene 5–8, v0.8.192) sonst nie. Nur Höchst-/Tiefstwerte,
    // keine Serien – idempotent, darf über schon gemessene Saisons laufen. Saisons auf FRÜHERER Ebene (tab.fe) gehen in den eigenen
    // Speicher R.fe = {l: {lid: Liga-Slots}, t: {id: {L: …}}}, der je Version neu entsteht; die Anzeige mischt ihn nur ein, wenn der
    // Schalter „frühere Ebenen dazuzählen“ an ist (App._feZaehlen, Standard an).
    // UNVOLLSTÄNDIGE Saisons (abgebrochen 2019/20, annulliert 2020/21, Doppelsaison Bayern 2019–21) verfälschen jeden Zählrekord –
    // „wenigste Punkte eines Meisters: 19 aus 7 Spielen“ (Nutzer 10.10.2026: „mini-rekorde tilgen“). Sie zählen dort nicht mehr; ihr
    // Bestwert steht je Spiel gerechnet als Alternative daneben (Slot q, Art a/n/d am Ende). Schon gesetzte Werte aus solchen Saisons
    // werden vorher entfernt und aus ALLEN übrigen Tabellen (Datenbank + HistExt) neu gemessen – ein Höchstwert lässt sich sonst nicht
    // zurücknehmen. Platzierung (rk) und Meisterserien bleiben: die Wertung nach Quotient war amtlich.
    // Regelstand: erhöhen, wenn sich ändert, WELCHE Saisons zählen – bestehende Stände werten dann neu (24.12.2026: geteilte Saisons,
    // „wenigste Punkte eines Meisters: Oldenburg 39 aus 18 Spielen“)
    _REC_REGEL: 1,
    _REC_ZAEHL_T: ['pts', 'ptsL', 'ppg', 'w', 'gf', 'ga', 'dif'],
    _REC_ZAEHL_L: ['pts', 'ppg', 'w', 'gf', 'ga'],
    _REC_ZAEHL_LIGA: ['cPts', 'cPtsL', 'lead', 'gfS'],
    _recordHistExtNachlauf: function() {
        const R = this._recStore();
        if (!R || !R.bf || this._recBfRunning || typeof HistExt === 'undefined' || !HistExt.available()) return;
        const ver = HistExt.version();
        if (R.bfH === ver && R.bfR === this._REC_REGEL) return;
        this._recBfRunning = true;
        const tabs = [];
        const scan = typeof IDBStore !== 'undefined' && IDBStore.scanSeasonTables ? IDBStore.scanSeasonTables(t => tabs.push(t)) : Promise.resolve();
        Promise.all([HistExt.load(), scan]).then(([x]) => {
            this._recBfRunning = false;
            if (!x || this._recStore() !== R) return;
            const G = GAME_DATA.leagues, FE = R.fe = { l: {}, t: {} };
            const T = (S, id) => S[id] || (S[id] = {});
            const yr = s => parseInt(s) || 0;
            const art = {};   // 'y|lid' -> a (abgebrochen) / n (annulliert) / d (Doppelsaison) / m (geteilte Saison, nur Platzierungsrunde)
            for (const k in x.byKey) { const t = x.byKey[k]; if (t.an) art[k] = 'n'; else if (t.doppel) art[k] = 'd'; else if (t.abbruch) art[k] = 'a';
                else if (t.vr && Math.max(...t.rows.map(r => (r.s || 0) + (r.u || 0) + (r.n || 0))) < 26) art[k] = 'm'; }   // Tabelle enthält nur die Meister-/Abstiegsrunde
            // 1. Werte aus unvollständigen Saisons entfernen
            let weg = 0;
            const raus = (o, k, key) => { if (o[k] && art[key]) { delete o[k]; weg++; } };
            for (const id in R.t) {
                const o = R.t[id];
                this._REC_ZAEHL_T.forEach(k => raus(o, k, o[k] && o[k][1] + '|' + o[k][2]));
                for (const lid in (o.L || {})) this._REC_ZAEHL_L.forEach(k => raus(o.L[lid], k, o.L[lid][k] && o.L[lid][k][1] + '|' + lid));
                delete o.q; for (const lid in (o.L || {})) delete o.L[lid].q;
            }
            for (const lid in R.l) { this._REC_ZAEHL_LIGA.forEach(k => raus(R.l[lid], k, R.l[lid][k] && R.l[lid][k][1] + '|' + lid)); delete R.l[lid].q; }
            // Alternative je Spiel: [Wert, y, Beleg…, Art]; dir +1 Höchst-, -1 Tiefstwert, Gleichstand früheres Jahr
            const alt = (o, k, v, dir, beleg) => {
                const q = o.q || (o.q = {}), c = q[k];
                if (!c || (v - c[0]) * dir > 0 || (v === c[0] && yr(beleg[0]) < yr(c[1]))) q[k] = [v].concat(beleg);
            };
            const je = (a, sp) => Math.round(a / sp * 100) / 100;
            // 2. alle Tabellen neu messen: Datenbank (gespielte Saisons) und HistExt der Spiel-Ligen
            let n = 0, nFe = 0, nUv = 0;
            for (const tab of tabs) {
                if (!G[tab.lid]) continue;
                const uv = art[tab.y + '|' + tab.lid], fe = !!tab.fe, lvl = (this.leagues[tab.lid] || {}).level;
                if (fe) nFe++; else if (uv) nUv++; else n++;
                (tab.rows || []).forEach(row => {
                    const s = row.s || 0, sp = s + (row.u || 0) + (row.n || 0);
                    if (!sp) return;
                    const pts = 3 * s + (row.u || 0), gf = row.gf || 0, ga = row.ga || 0;
                    const o = T(fe ? FE.t : R.t, row.id);
                    if (uv) {
                        const tmp = {};   // nur die Platzierung zählt; Zählwerte als Alternative je Spiel
                        this._recLigaSlots(tmp, tab.lid, tab.y, pts, sp, s, gf, ga, row.rank);
                        const L = o.L || (o.L = {}), x2 = L[tab.lid] || (L[tab.lid] = {}), rk = tmp.L[tab.lid].rk;
                        if (rk && (!x2.rk || rk[0] < x2.rk[0] || (rk[0] === x2.rk[0] && yr(rk[1]) < yr(x2.rk[1])))) x2.rk = rk;
                        alt(o, 'pts', je(pts, sp), 1, [tab.y, tab.lid, sp, uv]);
                        alt(o, 'ptsL', je(pts, sp), -1, [tab.y, tab.lid, sp, uv]);
                        alt(o, 'w', je(s, sp), 1, [tab.y, tab.lid, sp, uv]);
                        alt(o, 'gf', je(gf, sp), 1, [tab.y, tab.lid, sp, uv]);
                        alt(o, 'ga', je(ga, sp), -1, [tab.y, tab.lid, sp, uv]);
                        alt(x2, 'pts', je(pts, sp), 1, [tab.y, sp, uv]);
                        alt(x2, 'w', je(s, sp), 1, [tab.y, sp, uv]);
                        alt(x2, 'gf', je(gf, sp), 1, [tab.y, sp, uv]);
                        alt(x2, 'ga', je(ga, sp), -1, [tab.y, sp, uv]);
                        return;
                    }
                    if (!fe) {
                        this._recMax(o, 'pts', pts, [tab.y, tab.lid, sp]);
                        this._recMin(o, 'ptsL', pts, [tab.y, tab.lid, sp]);
                        this._recMax(o, 'ppg', je(pts, sp), [tab.y, tab.lid, sp]);
                        this._recMax(o, 'gf', gf, [tab.y, tab.lid, sp]);
                        this._recMin(o, 'ga', ga, [tab.y, tab.lid, sp]);
                        this._recMax(o, 'dif', gf - ga, [tab.y, tab.lid]);
                        this._recMax(o, 'w', s, [tab.y, tab.lid, sp]);
                        if (lvl) this._recMin(o, 'lvl', lvl, [tab.y, tab.lid]);
                    }
                    this._recLigaSlots(o, tab.lid, tab.y, pts, sp, s, gf, ga, row.rank);
                });
                const lo = T(fe ? FE.l : R.l, tab.lid);
                if (uv) {
                    const tmp = {};
                    this._recLigaTabelle(tmp, tab.y, tab.rows || []);
                    // Meisterpunkte je Spiel (bei zwei Staffeln: der beste bzw. schlechteste Meister)
                    if (tmp.cPts) alt(lo, 'cPts', je(tmp.cPts[0], tmp.cPts[3]), 1, [tab.y, tmp.cPts[2], tmp.cPts[3], uv]);
                    if (tmp.cPtsL) alt(lo, 'cPtsL', je(tmp.cPtsL[0], tmp.cPtsL[3]), -1, [tab.y, tmp.cPtsL[2], tmp.cPtsL[3], uv]);
                } else this._recLigaTabelle(lo, tab.y, tab.rows || []);
            }
            R.bfH = ver; R.bfR = this._REC_REGEL;
            this._archiveDirty = true;
            this.log('info', `Rekorde: ${n} Tabellen nachgezogen, ${nFe} auf früherer Ebene getrennt, ${nUv} unvollständige Saisons nur je Spiel (${weg} Werte daraus entfernt)`);
        }, () => { this._recBfRunning = false; });
    },

    // Einmaliger Nachlauf für bestehende Spielstände: alle Rekorde, die sich aus einer
    // ABSCHLUSSTABELLE ergeben, rückwirkend aus dem IndexedDB-Saisonarchiv (season_tables) füllen.
    // NICHT nachholbar sind die Spielrekorde (hs/hn/mg/unb/win): Einzelergebnisse alter Saisons
    // existieren nirgends mehr. Reicht zurück bis v0.8.27 (seitdem werden Tabellen archiviert).
    // Max/Min über dieselben Daten ist idempotent; der Guard R.bf schützt die Serien-Überträge (_r),
    // die als einzige hochzählen und daher kein zweites Mal laufen dürfen.
    // bfx: zweiter Durchgang fuer bestehende Staende. Bis v0.8.170 sah der Backfill die historischen Tabellen
    // der Spiel-Ligen nicht (sie stehen nur in HistExt, nicht in IndexedDB) – 3. Liga, Regionalligen und
    // Oberligen meldeten deshalb "noch keine Rekorde erfasst". Wer bf schon gesetzt hat, laeuft einmal nach.
    _recordBackfill: function() {
        const R = this._recStore();
        if (!R || (R.bf && R.bfx) || this._recBfRunning) return;
        if (typeof IDBStore === 'undefined' || !IDBStore.scanSeasonTables) return;
        this._recBfRunning = true;
        const T = id => R.t[id] || (R.t[id] = {});
        const L = id => R.l[id] || (R.l[id] = {});
        const rows = [];
        IDBStore.scanSeasonTables(r => { if (!r.fe) rows.push(r); }).then(() => {   // frühere Ebene: R.fe (_recordHistExtNachlauf)
            // Saisons ab live0 hat _recordSeason schon gezählt (Spiel lief, bevor dieser Backfill fertig war): überspringen und
            // die laufenden Serien-Überträge (_r) danach wiederherstellen – der Rückblick endet vor live0. Erst HIER lesen:
            // während des Scans kann weitergespielt worden sein. Ab hier läuft alles synchron bis R.bf.
            const cut = R.live0 || null, spaet = y => !!cut && y >= cut;
            const keepR = {};
            if (cut) {
                const cp = o => o && o._r ? JSON.parse(JSON.stringify(o._r)) : null;
                for (const id in R.t) { const c = cp(R.t[id]); if (c) keepR['t|' + id] = c; }
                for (const id in R.l) { const c = cp(R.l[id]); if (c) keepR['l|' + id] = c; }
                ['p', 'a'].forEach(k => { const c = cp(R[k]); if (c) keepR[k] = c; });
            }
            const byYear = {};
            rows.forEach(r => { if (!spaet(r.y)) (byYear[r.y] = byYear[r.y] || []).push(r); });
            const years = Object.keys(byYear).sort(); // 'YYYY/YY' sortiert lexikografisch = chronologisch
            const cVor = {}; // Meister der Vorsaison je Liga {id: Serie} – bei zwei Staffeln zwei
            years.forEach(year => {
                const aktiv = {};
                byYear[year].forEach(tab => {
                    const lid = tab.lid, lvl = (this.leagues[lid] || {}).level;
                    const tr = (tab.rows || []).slice().sort((a, b) => (a.rank || 99) - (b.rank || 99));
                    const lo = L(lid), lr = lo._r || (lo._r = {});
                    tr.forEach(row => {
                        const sp = (row.s || 0) + (row.u || 0) + (row.n || 0);
                        if (!sp) return;
                        const pts = 3 * (row.s || 0) + (row.u || 0); // 3-Punkte-Normalisierung wie _seedHistory
                        const gf = row.gf || 0, ga = row.ga || 0;
                        const o = T(row.id), rr = o._r || (o._r = {});
                        aktiv[row.id] = 1;
                        this._recMax(o, 'pts',  pts, [year, lid, sp]);
                        this._recMin(o, 'ptsL', pts, [year, lid, sp]);
                        this._recMax(o, 'ppg',  Math.round(pts / sp * 100) / 100, [year, lid, sp]);
                        this._recMax(o, 'gf',   gf, [year, lid, sp]);
                        this._recMin(o, 'ga',   ga, [year, lid, sp]);
                        this._recMax(o, 'dif',  gf - ga, [year, lid]);
                        this._recMax(o, 'w',    row.s || 0, [year, lid, sp]);
                        if (lvl) this._recMin(o, 'lvl', lvl, [year, lid]);
                        rr.l = (rr.l && rr.l[0] === lid) ? [lid, rr.l[1] + 1] : [lid, 1];
                        this._recMax(o, 'sameL', rr.l[1], [year, lid]);
                        rr.t = (row.rank === 1) ? (rr.t || 0) + 1 : 0;
                        if (rr.t) this._recMax(o, 'tit', rr.t, [year, lid]);
                        this._recLigaSlots(o, lid, year, pts, sp, row.s || 0, gf, ga, row.rank);
                    });
                    const meister = this._recLigaTabelle(lo, year, tab.rows || []);
                    if (meister.length) {
                        // Serie: weiter zählt, wer schon in der Vorsaison Meister war (bei zwei Staffeln beide).
                        // lr.c bleibt EIN Meister – das Format, mit dem _recordSeason live weiterzählt.
                        const vor = cVor[lid] || {}, jetzt = {};
                        meister.forEach(id => { jetzt[id] = (vor[id] || 0) + 1; this._recMax(lo, 'cRow', jetzt[id], [year, id]); });
                        const best = meister.reduce((a, id) => jetzt[id] > jetzt[a] ? id : a);
                        cVor[lid] = jetzt;
                        lr.c = [best, jetzt[best]];
                    }
                });
                // Wer in dieser Saison in keiner Tabelle stand, dessen Ligaserie reißt
                for (const id in R.t) if (!aktiv[id] && R.t[id]._r) { R.t[id]._r.l = null; R.t[id]._r.t = 0; }
            });
            // Pokal rueckwirkend: erst die historischen Sieger (POKAL_SEED 1935-2024/25, nur
            // Titel in Folge - Spieldaten gibt es dafuer nicht), dann das history-Fenster mit
            // vollstaendigen Pokalspielen. Reihenfolge = Chronologie, sonst stimmen die Serien nicht.
            const P = R.p || (R.p = {}), pr = P._r || (P._r = {});
            if (typeof POKAL_SEED !== 'undefined' && POKAL_SEED) {
                Object.keys(POKAL_SEED).sort().forEach(y => {
                    const id = POKAL_SEED[y];
                    if (!id) return;
                    pr.c = (pr.c && pr.c[0] === id) ? [id, pr.c[1] + 1] : [id, 1];
                    this._recMax(P, 'tRow', pr.c[1], [y, id]);
                });
            }
            (this.history || []).forEach(h => {
                if (spaet(h.year)) return;
                this._recordPokalSeason(R, h.pokal, h.teams || {}, h.year, 'p');
                this._recordPokalSeason(R, h.amateurpokal, h.teams || {}, h.year, 'a');
                this._recordVerbandspokal(R, h.pokal, h.year);
            });
            if (cut) {
                for (const k in keepR) {
                    const i = k.indexOf('|'), o = i < 0 ? R[k] : (k[0] === 't' ? R.t : R.l)[k.slice(i + 1)];
                    if (o) o._r = keepR[k];
                }
                delete R.live0;
            }
            R.bf = 1;
            R.bfx = 1; // lief mit den historischen Tabellen der Spiel-Ligen
            R.bfg = 1; // lief schon mit Staffelwertung – _recordStaffelRepair entfällt
            R.bfL = 1; // lief schon mit Rekorden je Liga – _recordLigaBackfill entfällt
            this._recBfRunning = false;
            this._archiveDirty = true;
            this.log('info', `Rekorde: ${years.length} archivierte Saisons rückwirkend ausgewertet`);
            this._recordHistExtNachlauf();   // baut R.fe (frühere Ebene) und setzt R.bfH
        }, () => { this._recBfRunning = false; });
    },

    // Historische Abschlusstabellen (HISTORY_SEED) einmalig in die dauerhaften Summen falten.
    // Idempotent über archive.seededSeasons["y|lid"]. Original-Tabellen sind 2-Punkte-Ära →
    // wir speichern NICHT die Original-Punkte, sondern S/U/N (regel-unabhängig) und rechnen
    // pts = 3*S+U (3-Punkte-Normalisierung). Historischer rank/Meister bleibt Fakt (titles).
    // Volle Meister-Chronik → IndexedDB (historische Saisons sind alt → fallen sonst aus dem 100er-Cap).
    _seedHistory: function() {
        if (typeof HISTORY_SEED === 'undefined' || !HISTORY_SEED || !this.archive) return;
        const A = this.archive;
        if (!A.seededSeasons) A.seededSeasons = {};
        if (!A.ewige) A.ewige = {};
        const SEED_VER = HISTORY_SEED.version || 1;
        // (0) DDR-Vereine, die inzwischen beim heutigen Nachfolger stehen (HIST_EXT.remap): alte Summen umhängen,
        // bevor irgendetwas gefaltet wird. Guard = die Liste selbst, eine neue Umhängung läuft also genau einmal.
        const RM = typeof HistExt !== 'undefined' ? HistExt.remap() : {};
        const rmKey = Object.keys(RM).sort().join(',');
        let remapped = false;
        if (rmKey && A.histRemap !== rmKey) { this._remapArchiveIds(A, RM); A.histRemap = rmKey; remapped = true; }
        const idbChamps = [];
        const idbTables = [];
        let folded = 0;
        // Zeile ohne Spiele = ein Jahr ohne Zahlen (Wikipedia: RWE 1993/94 zählt als Jahr, 0 Spiele). Vor v0.8.228.75 fiel die Zeile
        // ganz weg – in schon gefalteten Saisons holt das der Guard seedNullJahr genau einmal nach.
        const nullJahr = (lid, r) => {
            if (!A.ewige[lid]) A.ewige[lid] = {};
            let e = A.ewige[lid][r.id];
            if (!e) { const dn = (GAME_DATA.teams[r.id] || {}).name || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[r.id]) || r.id;
                e = A.ewige[lid][r.id] = { name: dn, years: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, titles: 0, promotions: 0 }; }
            e.years++;
        };
        const nullNachholen = !A.seedNullJahr;
        // (1) FOLD in die Summen (genau einmal je Saison, Guard seededSeasons)
        (HISTORY_SEED.seasons || []).forEach(seas => {
            const key = seas.y + '|' + seas.lid;
            if (A.seededSeasons[key]) {
                if (nullNachholen) (seas.table || []).forEach(r => { if (!(r.s + r.u + r.n)) { nullJahr(seas.lid, r); folded++; } });
                return;
            }
            const lid = seas.lid;
            if (!A.ewige[lid]) A.ewige[lid] = {};
            (seas.table || []).forEach(r => {
                const sp = r.s + r.u + r.n, pts = 3 * r.s + r.u; // 3-Punkte-Normalisierung
                if (sp === 0) { nullJahr(lid, r); return; } // ohne Wertung (RW Essen 1993/94): Jahr ja, Zahlen und Titel nein
                let e = A.ewige[lid][r.id];
                if (!e) { const dn = (GAME_DATA.teams[r.id] || {}).name || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[r.id]) || r.id;
                    e = A.ewige[lid][r.id] = { name: dn, years: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, titles: 0, promotions: 0 }; }
                e.years++; e.p += sp; e.w += r.s; e.d += r.u; e.l += r.n; e.gf += r.gf; e.ga += r.ga; e.pts += pts;
                if (r.rank === 1) { e.titles++; idbChamps.push({ lid, y: seas.y, id: r.id }); } // Meister NUR bei Erst-Fold (kein Dup)
            });
            A.seededSeasons[key] = true;
            folded++;
        });
        A.seedNullJahr = 1;
        // (2) IDB-Tabellen-PUSH – ENTKOPPELT vom Fold-Guard, eigener Versions-Flag. Greift auch bei
        // Saves, die schon gefaltet wurden (v0.8.26-Migration: Tabellen gab es da noch nicht) oder nach
        // reset(). put ist idempotent (key "y|lid"). Champions kommen aus Schritt (1) (nur Erst-Fold).
        const tablesStale = A.histTablesSeeded !== SEED_VER;
        if (tablesStale && typeof IDBStore !== 'undefined') {
            (HISTORY_SEED.seasons || []).forEach(seas => {
                idbTables.push({ key: seas.y + '|' + seas.lid, y: seas.y, lid: seas.lid, rows: (seas.table || []).map(r => { const o = { id: r.id, rank: r.rank, s: r.s, u: r.u, n: r.n, gf: r.gf, ga: r.ga }; if (r.g) o.g = r.g; return o; }) });
            });
            A.histTablesSeeded = SEED_VER;
        }
        // (2b) Echte Relegations-Playoffs (RELEGATION_SEED) → archive.relegation + relStats. Fold-once je Saison
        // (relSeededSeasons) für die additive Bilanz; IDB-Push idempotent (put, keyPath y) entkoppelt via
        // histRelSeeded. Herkunftsligen fix: Erstligist lH='1', Zweitligist lA='2', Sieger landet in der BL lW='1'
        // → erscheint in _renderRelegation/_leagueHasRelegation für die Ligen '1' und '2'.
        const idbRels = [];
        if (typeof RELEGATION_SEED !== 'undefined' && RELEGATION_SEED) {
            if (!A.relegation) A.relegation = [];
            if (!A.relStats) A.relStats = {};
            if (!A.relSeededSeasons) A.relSeededSeasons = {};
            const relStale = A.histRelSeeded !== (RELEGATION_SEED.version || 1);
            const bump = (id, won) => { if (!id) return; const s = A.relStats[id] || (A.relStats[id] = { played: 0, won: 0, lost: 0 }); s.played++; won ? s.won++ : s.lost++; };
            Object.entries(RELEGATION_SEED.seasons || {}).forEach(([y, v]) => {
                if (!v.h || !v.a) return;
                const results = [{ match: '1.BL/2.BL', result: v.result, winnerId: v.winnerId, hId: v.h, aId: v.a, color: 'gold', lH: '1', lA: '2', lW: '1' }];
                if (!A.relSeededSeasons[y]) {
                    A.relegation.push({ y, results });
                    bump(v.h, v.winnerId === v.h); bump(v.a, v.winnerId === v.a);
                    A.relSeededSeasons[y] = true; folded++;
                }
                if (relStale) idbRels.push({ y, results });
            });
            if (relStale) A.histRelSeeded = (RELEGATION_SEED.version || 1);
        }
        // (2c) Aufstiegsrunden (AUFSTIEG_SEED, app/aufstieg_data.js) – eigener Datentyp neben dem Pokal.
        // NIE in eine Ewige Tabelle: dort stuenden Ligafremde, und wer in der Gruppe scheiterte, bekaeme fuer sein
        // Scheitern einen Eintrag. Stattdessen eine eigene Sparte je Verein: archive.aufstieg[id] = {t, s}
        // (Teilnahmen / Erfolge). Nur die K.-o.-DUELLE laufen zusaetzlich in die Relegations-Chronik; Gruppenspiele
        // (gs) tun das NICHT, sonst staende ein Teilnehmer von 1965 mit sechs "Relegationen" neben einem heutigen
        // mit einer. Duelle mit rs=1 stehen schon im RELEGATION_SEED und werden hier uebersprungen.
        if (typeof AUFSTIEG_SEED !== 'undefined' && AUFSTIEG_SEED) {
            const aufVer = AUFSTIEG_SEED.version || 1;
            if (A.aufSeeded !== aufVer) {
                // Neue Datenversion: nur den SEED-Anteil neu aufbauen. Die gespielten Saisons stehen ebenfalls in
                // A.aufstieg (aus _archiveSeason) und duerfen dabei nicht verschwinden – deshalb wird der alte
                // Seed-Anteil abgezogen statt die ganze Sparte zu leeren.
                const altAnteil = A.aufSeedAnteil || {};
                Object.entries(altAnteil).forEach(([id, v]) => { const st = A.aufstieg && A.aufstieg[id]; if (!st) return;
                    st.t = Math.max(0, st.t - v.t); st.s = Math.max(0, st.s - v.s); if (!st.t) delete A.aufstieg[id]; });
                if (!A.aufstieg) A.aufstieg = {};
                A.aufSeedAnteil = {};
                const eigene = new Set();
                (A.relegation || []).forEach(r => (r.results || []).forEach(x => { if (x.aufstieg) eigene.add(r.y + '|' + x.hId + '|' + x.aId); }));
                if (eigene.size) {
                    A.relegation = (A.relegation || []).map(r => {
                        const rest = (r.results || []).filter(x => !x.aufstieg);
                        return rest.length ? { y: r.y, results: rest } : null;
                    }).filter(Boolean);
                    // Bilanz der zurueckgezogenen Duelle ebenfalls abziehen – sonst waechst sie bei jeder Datenversion
                    (A.aufRelBilanz || []).forEach(e => { const st = A.relStats && A.relStats[e.id]; if (!st) return;
                        st.played = Math.max(0, st.played - 1); if (e.won) st.won = Math.max(0, st.won - 1); else st.lost = Math.max(0, st.lost - 1); });
                }
                A.aufRelBilanz = [];
                const jahr = y => (y === 1999 ? '1999/2000' : y + '/' + String(y + 1).slice(-2));
                const teil = (id, erfolg, wo) => { if (!id) return; wo.add(id + '|' + (erfolg ? '1' : '0')); };
                (AUFSTIEG_SEED.runden || []).forEach(r => {
                    // Je RUNDE zaehlt ein Verein einmal, auch wenn er Gruppe und Entscheidungsspiel bestritt
                    const wo = new Set();
                    (r.gr || []).forEach(g => g.forEach(z => teil(z.i, z.a, wo)));
                    (r.du || []).forEach(d => { teil(d.h, d.w, wo); teil(d.a, !d.w, wo); });
                    (r.sp || []).forEach(d => { teil(d.h, d.w, wo); teil(d.a, !d.w, wo); });
                    const gesehen = {};
                    wo.forEach(k => { const i = k.lastIndexOf('|'), id = k.slice(0, i), erf = k.slice(i + 1) === '1';
                        gesehen[id] = gesehen[id] || erf; });
                    Object.entries(gesehen).forEach(([id, erf]) => {
                        const st = A.aufstieg[id] || (A.aufstieg[id] = { t: 0, s: 0 });
                        st.t++; if (erf) st.s++;
                        const an = A.aufSeedAnteil[id] || (A.aufSeedAnteil[id] = { t: 0, s: 0 });
                        an.t++; if (erf) an.s++;
                    });
                    // K.-o.-Duelle in die Duell-Chronik (Nutzerwunsch 20.09.2026)
                    const neu = (r.du || []).filter(d => !d.rs).map(d => ({
                        match: 'Aufstieg ' + (r.ziel === '1' ? '1.BL' : r.ziel === '2' ? '2.BL' : '3.L'),
                        result: d.g || [d.hi, d.re].filter(Boolean).join(', '),
                        winnerId: d.w ? d.h : d.a, hId: d.h, aId: d.a, color: '#cd7f32', aufstieg: 1,
                        // Herkunftsligen: ohne sie sieht die abgebende Liga ihr eigenes Aufstiegsduell nicht
                        // (_renderRelegation/_leagueHasRelegation filtern auf lH/lA/lW)
                        lH: d.lh || r.ziel, lA: d.la || r.ziel, lW: r.ziel,
                    }));
                    if (neu.length) {
                        const y = jahr(r.y);
                        const da = (A.relegation || []).find(x => x.y === y);
                        if (da) da.results.push(...neu); else (A.relegation = A.relegation || []).push({ y, results: neu });
                        neu.forEach(d => { [d.hId, d.aId].forEach(id => { if (!id) return;
                            const st = A.relStats[id] || (A.relStats[id] = { played: 0, won: 0, lost: 0 });
                            const won = d.winnerId === id; st.played++; won ? st.won++ : st.lost++;
                            A.aufRelBilanz.push({ id, won }); }); });
                    }
                });
                (A.relegation || []).sort((a, b) => parseInt(a.y) - parseInt(b.y));
                A.aufSeeded = aufVer;
                folded++;
            }
            // Die Chronik-ANSICHT liest IndexedDB (_fillRelegationChronik -> IDBStore.getRelegation), nicht
            // archive.relegation. Ohne diesen Push sah ein gewachsener Spielstand nur die gespielten Saisons –
            // die Bilanz rechts war gefuellt (die kommt aus relStats), die Liste links zeigte "1 Saison".
            // In einem frischen Stand faellt das nicht auf: dort ist die Datenbank leer und der Fallback greift.
            // Geschrieben wird je Saison der GESAMTE Stand aus A.relegation – der Schluessel ist die Saison,
            // ein put mit nur den Aufstiegsduellen wuerde die Relegation aus dem RELEGATION_SEED verdraengen.
            if (A.aufIdb !== aufVer) {
                const jahre = new Set();
                (A.relegation || []).forEach(r => { if ((r.results || []).some(e => e.aufstieg)) jahre.add(r.y); });
                (A.relegation || []).forEach(r => {
                    if (!jahre.has(r.y)) return;
                    const i = idbRels.findIndex(x => x.y === r.y);
                    const rec = { y: r.y, results: r.results };
                    if (i >= 0) idbRels[i] = rec; else idbRels.push(rec);
                });
                A.aufIdb = aufVer;
                if (jahre.size) folded++;
            }
        }
        if (this._recordEinzelspiele()) folded++;   // Spielrekorde aus historischen Einzelspielen (Guard R.ezs)
        if (typeof IDBStore !== 'undefined') {
            if (idbChamps.length || idbRels.length) IDBStore.appendSeason(idbChamps, idbRels);
            const wr = idbTables.length ? IDBStore.putSeasonTables(idbTables) : null;
            // Rekord-Backfill erst NACH dem Schreiben der Seed-Tabellen anstossen: sonst stuenden die
            // historischen Abschlusstabellen noch nicht im Archiv, waeren aus den Rekorden fuer immer
            // raus (der bf-Guard laesst den Backfill nur ein einziges Mal laufen).
            const go = () => { this._recordBackfill(); this._recordStaffelRepair(); this._recordLigaBackfill(); this._recordHistExtNachlauf(); };
            if (wr && wr.then) wr.then(go, go); else go();
        }
        if (folded || tablesStale || idbRels.length || remapped) {
            this._archiveDirty = true; // ewige-Summen/Guards verändert → Archiv-Key neu schreiben
            this.saveGame(); // Guards + Summen persistieren → kein Doppel-Fold / kein Re-Push beim nächsten Laden
        }
        this._seedHistoryExt();
        this._seedIdbPruefen();
    },

    // Stehen die Seed-Zeilen unter DIESER Kennung wirklich in der Datenbank? Die Merker (histTablesSeeded, histRelSeeded, aufIdb)
    // reisen im Archiv mit, die Datenbank nicht: nach dem Import eines Stands aus einem anderen Browser/einer anderen Adresse – oder
    // wenn ein zweiter Spielstand dieselben Schlüssel "y|lid" überschrieben hat – fehlten BL, 2. BL und DDR-Oberliga vor dem
    // Sim-Start in jedem Steckbrief (Nutzerbefund 22.12.2026). Einmal je Laden; schreibt nur, wenn etwas fehlt.
    _seedIdbPruefen: function() {
        const A = this.archive, sid = this.saveId;
        if (this._seedIdbFuer === A || typeof IDBStore === 'undefined' || !IDBStore._listSeasonKeysIdb) return Promise.resolve(false);
        this._seedIdbFuer = A;
        const S = HISTORY_SEED.seasons || [], lids = [...new Set(S.map(s => s.lid))];
        const relJahre = typeof RELEGATION_SEED !== 'undefined' && RELEGATION_SEED ? Object.entries(RELEGATION_SEED.seasons || {}).filter(([, v]) => v.h && v.a).map(([y]) => y) : [];
        return IDBStore.available().then(ok => ok && Promise.all([
            Promise.all(lids.map(l => IDBStore._listSeasonKeysIdb(l))),
            Promise.all(lids.map(l => IDBStore._getChampionsIdb(l))),
            IDBStore.getRelegation(),
        ])).then(erg => {
            if (!erg || this.archive !== A || this.saveId !== sid) return false;   // blockiert oder inzwischen anderer Stand
            const [tab, ch, rel] = erg, hatT = {}, hatC = {}, hatR = new Set(rel.map(r => r.y));
            lids.forEach((l, i) => { hatT[l] = new Set(tab[i]); hatC[l] = new Set(ch[i].map(c => c.y)); });
            const tabFehlt = S.some(s => !hatT[s.lid].has(s.y)), relFehlt = relJahre.some(y => !hatR.has(y));
            const champs = [];
            S.forEach(s => { if (!hatC[s.lid].has(s.y)) (s.table || []).forEach(r => { if (r.rank === 1 && r.s + r.u + r.n) champs.push({ lid: s.lid, y: s.y, id: r.id }); }); });
            if (champs.length) IDBStore.appendSeason(champs, []);
            if (tabFehlt) A.histTablesSeeded = null;
            if (relFehlt) { A.histRelSeeded = null; A.aufIdb = null; }
            if (tabFehlt || relFehlt) this._seedHistory();   // Summen sind über seededSeasons geschützt, nur die Datenbank wird neu beschrieben
            return tabFehlt || relFehlt || champs.length > 0;
        });
    },

    // Summen eines Vereins unter eine andere ID legen (DDR-Vorgänger → heutiger Nachfolger). Liegt dort schon ein
    // Eintrag, wird addiert. Betrifft Ewige Tabellen, die gekappte Meisterliste und die Relegationsbilanz.
    _remapArchiveIds: function(A, RM) {
        const F = ['years', 'p', 'w', 'd', 'l', 'gf', 'ga', 'pts', 'titles', 'promotions'];
        for (const lid in (A.ewige || {})) {
            const E = A.ewige[lid];
            for (const alt in RM) {
                if (!E[alt]) continue;
                const neu = RM[alt];
                const z = E[neu] || (E[neu] = { name: (GAME_DATA.teams[neu] || {}).name || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[neu]) || neu, years: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, titles: 0, promotions: 0 });
                F.forEach(f => { z[f] = (z[f] || 0) + (E[alt][f] || 0); });
                delete E[alt];
            }
        }
        for (const lid in (A.champions || {})) (A.champions[lid] || []).forEach(c => { if (RM[c.id]) c.id = RM[c.id]; });
        for (const alt in RM) {
            const r = A.relStats && A.relStats[alt]; if (!r) continue;
            const z = A.relStats[RM[alt]] || (A.relStats[RM[alt]] = { played: 0, won: 0, lost: 0 });
            z.played += r.played; z.won += r.won; z.lost += r.lost; delete A.relStats[alt];
        }
    },

    // Historische Ligen Ebene 2–3 (app/hist_ext.js) in die Ewigen Tabellen falten – ASYNCHRON, weil die Tabellen erst
    // entpackt werden. Guard: archive.histExtSeeded = Datenversion. Ändern sich die Daten (neue Version), wird neu
    // gefaltet: reine Erweiterungsligen (h*) komplett, geteilte Ligen (3. Liga vor dem Sim-Start) über den gemerkten
    // Anteil archive.histExtSum, der erst abgezogen und dann neu addiert wird – gespielte Saisons bleiben unberührt.
    _seedHistoryExt: function() {
        if (typeof HistExt === 'undefined' || !HistExt.available() || !this.archive) return Promise.resolve(false);
        const A = this.archive, ver = HistExt.version();
        // histAufVer: historische Aufstiege (v0.8.228.19) – ältere Stände falten einmal neu, auch ohne neue Datenversion
        if (A.histExtSeeded === ver && A.histAufVer === this.HIST_AUF_VER) return Promise.resolve(false);
        if (this._histExtLauf && this._histExtLauf.A === A) return this._histExtLauf.p;
        const p = HistExt.load().then(x => {
            this._histExtLauf = null;
            // inzwischen neues Spiel/geladen → dieses Archiv nicht mehr anfassen (das neue startet seinen eigenen Lauf)
            if (!x || this.archive !== A || (A.histExtSeeded === ver && A.histAufVer === this.HIST_AUF_VER)) return false;
            this._foldHistExt(A, x);
            A.histExtSeeded = ver; A.histAufVer = this.HIST_AUF_VER;
            this._archiveDirty = true;
            this.saveGame();
            return true;
        }, () => { this._histExtLauf = null; return false; });
        this._histExtLauf = { A, p };
        return p;
    },
    // Heutiger Name eines Vereins: Spielverein, sonst Name seiner letzten erfassten Saison (HIST_EXT.letzter, tools/historie_einbau.mjs),
    // sonst Grundname. Nicht für Saisonansichten – dort gilt der damalige Name (App._archClubName). Nutzer 14.11.2026: die Ewige
    // Tabelle der Verbandsliga MV zeigte „Verkehrsbetriebe Waren“, die Saison „SV Waren 09“.
    _histHeuteName: function(id) {
        return (GAME_DATA.teams[id] || {}).name || (typeof HIST_EXT !== 'undefined' && HIST_EXT.letzter && HIST_EXT.letzter[id])
            || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[id]) || id;
    },
    _foldHistExt: function(A, x) {
        const L = (typeof HIST_EXT !== 'undefined' && HIST_EXT.ligen) || {};
        const F = ['years', 'p', 'w', 'd', 'l', 'gf', 'ga', 'pts', 'titles', 'promotions'];
        if (!A.ewige) A.ewige = {};
        for (const lid in L) delete A.ewige[lid];
        // Historische Aufstiege (_histAufstiege). Die Seed-Ligen (Bundesliga, 2. Bundesliga, DDR-Oberliga) faltet _seedHistory
        // nur einmal – ihr Aufstiegs-Anteil steht deshalb gesondert in archive.histAufSeed und wird hier abgezogen und neu gesetzt.
        const auf = this._histAufstiege(x), RM = typeof HistExt !== 'undefined' ? HistExt.remap() : {};
        const altS = A.histAufSeed || {}, neuS = {};
        for (const lid in altS) for (const id in altS[lid]) { const e = A.ewige[lid] && A.ewige[lid][id]; if (e) e.promotions = Math.max(0, (e.promotions || 0) - altS[lid][id]); }
        if (typeof HISTORY_SEED !== 'undefined' && HISTORY_SEED) (HISTORY_SEED.seasons || []).forEach(s => {
            const m = auf[parseInt(s.y) + '|' + s.lid]; if (!m) return;
            for (const id in m) { const e = A.ewige[s.lid] && A.ewige[s.lid][id]; if (!e) continue;
                e.promotions = (e.promotions || 0) + 1; (neuS[s.lid] = neuS[s.lid] || {})[id] = (neuS[s.lid][id] || 0) + 1; }
        });
        A.histAufSeed = neuS;
        const alt = A.histExtSum || {};
        for (const lid in alt) for (const id in alt[lid]) {
            const e = A.ewige[lid] && A.ewige[lid][id]; if (!e) continue;
            F.forEach(f => { e[f] = (e[f] || 0) - (alt[lid][id][f] || 0); });
            if (e.years <= 0) delete A.ewige[lid][id];
        }
        const neu = {}, feAnteil = {};
        // Anteil der Saisons auf FRÜHERER Ebene je Spiel-Liga (A.histExtFe): fussball.de-Saisons mit fe (Verbandsliga vor 2008 = Ebene 5)
        // und Vorgänger mit anderer Ebene (Oberliga Westfalen 1978–2008 = Ebene 4 unter 5-10). Der Schalter „frühere Ebenen“ der
        // Ewigen Tabelle zieht ihn ab (App._feZaehlen) – die Summen in A.ewige enthalten ihn, wie bisher.
        const GL = GAME_DATA.leagues || {};
        // Heutige Liga als Nachfolger (HIST_EXT.ligaNachfolger, z. B. Oberliga Westfalen 1978–2008 -> 5-10): die Saison zählt
        // ZUSÄTZLICH in deren Ewiger Tabelle, wie bei Wikipedia. Der Nachfolger ist eine geteilte Liga -> Anteil über histExtSum.
        const NF = (typeof HIST_EXT !== 'undefined' && HIST_EXT.ligaNachfolger) || {};
        for (const lid in x.byLid) {
          for (const ziel of NF[lid] ? [lid, NF[lid]] : [lid]) {
            const geteilt = !L[ziel];
            if (!A.ewige[ziel]) A.ewige[ziel] = {};
            const vorgEbene = ziel !== lid && GL[ziel] && L[lid] && L[lid].level !== GL[ziel].level;
            for (const rec of x.byLid[lid]) {
              const alsFe = GL[ziel] && (vorgEbene || (ziel === lid && rec.fe));
              // Covid-Modus: Vorrunde dazuzaehlen, sofern die Endrunde sie nicht schon enthaelt (kumS: S/U/N, kumT: Tore)
              const vr = {};
              (rec.vr || []).forEach(v => v.rows.forEach(q => { vr[q.id] = q; }));
              for (const r of rec.rows) {
                const q = vr[r.id], s = r.s + (q && !rec.kumS ? q.s : 0), u = r.u + (q && !rec.kumS ? q.u : 0), n = r.n + (q && !rec.kumS ? q.n : 0);
                // Zeile ohne Spiele (Rückzug während der Saison, annulliert; Tabelle ohne Zahlen): zählt als Jahr, sonst nichts –
                // wie Wikipedia und _seedHistory. Kein Titel: eine Tabelle ohne Zahlen hat nur eine Listenreihenfolge (Südwest 1966/67).
                const sp = s + u + n;
                const d = { years: 1, p: sp, w: s, d: u, l: n, gf: r.gf + (q && !rec.kumT ? q.gf : 0), ga: r.ga + (q && !rec.kumT ? q.ga : 0), pts: 3 * s + u, titles: r.rank === 1 && sp ? 1 : 0,
                    promotions: (auf[parseInt(rec.y) + '|' + lid] || {})[RM[r.id] || r.id] ? 1 : 0 };
                let e = A.ewige[ziel][r.id];
                if (!e) e = A.ewige[ziel][r.id] = { name: this._histHeuteName(r.id), years: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, titles: 0, promotions: 0 };
                // Verein außerhalb des Spiels: heutigen Namen bei jeder Faltung neu setzen (Nutzer 14.11.2026) – geteilte Ligen behalten
                // ihren Eintrag, dort stünde sonst in alten Spielständen weiter der Grundname („Verkehrsbetriebe Waren“)
                else if (!GAME_DATA.teams[r.id]) e.name = this._histHeuteName(r.id);
                F.forEach(f => { e[f] += d[f]; });
                if (geteilt) { const z = ((neu[ziel] = neu[ziel] || {})[r.id] = neu[ziel][r.id] || {}); F.forEach(f => { z[f] = (z[f] || 0) + d[f]; }); }
                if (alsFe) { const z = ((feAnteil[ziel] = feAnteil[ziel] || {})[r.id] = feAnteil[ziel][r.id] || {}); F.forEach(f => { z[f] = (z[f] || 0) + d[f]; }); }
              }
            }
          }
        }
        A.histExtSum = neu;
        A.histExtFe = feAnteil;
    },

    // Historische Aufstiege (Nutzer 25.10.2026): aufgestiegen ist, wer in der Folgesaison eine höhere Ebene spielt – wie das ▲
    // der Abschlusstabelle (App._archLevelOf: heutige Ebene der Liga, DDR-Oberliga 1). Fehlt der Verein in der Folgesaison ganz
    // (Datenlücke), steht aber in der übernächsten höher, zählt der Aufstieg geschätzt mit. Die letzte Saison vor dem Sim-Start
    // vergleicht mit der Startaufstellung (GAME_DATA). Liefert {"startjahr|lid": {id: 1}}, Ids nach HIST_EXT.remap.
    HIST_AUF_VER: 1,
    _histAufstiege: function(x) {
        if (this._histAufC && this._histAufC.x === x) return this._histAufC.m;
        const HL = (typeof HIST_EXT !== 'undefined' && HIST_EXT.ligen) || {}, GL = GAME_DATA.leagues || {};
        const RM = typeof HistExt !== 'undefined' ? HistExt.remap() : {}, S = this.startYear;
        const lvl = lid => lid === 'ddr1' ? 1 : (GL[lid] && GL[lid].level) || (HL[lid] && HL[lid].level) || 0;
        const recs = [];
        if (typeof HISTORY_SEED !== 'undefined' && HISTORY_SEED) (HISTORY_SEED.seasons || []).forEach(s => recs.push({ y: parseInt(s.y), lid: s.lid, rows: s.table || [] }));
        if (x) for (const k in x.byKey) { const r = x.byKey[k]; recs.push({ y: parseInt(r.y), lid: r.lid, rows: r.rows }); }
        const wo = {}, setz = (id, y, l) => { const k = (RM[id] || id) + '|' + y; if (l && (!wo[k] || l < wo[k])) wo[k] = l; };
        recs.forEach(r => { const l = lvl(r.lid); r.rows.forEach(z => setz(z.id, r.y, l)); });
        for (const id in GAME_DATA.teams) { const t = GAME_DATA.teams[id]; if (t.leagueId) setz(id, S, lvl(t.leagueId)); }
        const m = {};
        recs.forEach(r => {
            const l = lvl(r.lid); if (!l || r.y >= S) return;
            r.rows.forEach(z => {
                const id = RM[z.id] || z.id, n1 = wo[id + '|' + (r.y + 1)], n2 = r.y + 2 <= S ? wo[id + '|' + (r.y + 2)] : 0;
                if (n1 ? n1 < l : n2 && n2 < l) (m[r.y + '|' + r.lid] = m[r.y + '|' + r.lid] || {})[id] = 1;
            });
        });
        this._histAufC = { x, m };
        return m;
    },

    // Altsave ohne Archiv: einmalig aus der (≤50) noch vorhandenen history seeden.
    // Bereits verworfene Saisons sind verloren; ab hier wird nichts mehr getrimmt.
    _rebuildArchiveFromHistory: function() {
        const A = { ewige: {}, champions: {}, relegation: [], relStats: {} };
        const hist = this.history || [];
        for (let i = 0; i < hist.length; i++) {
            const snap = hist[i];
            const nextTeams = i + 1 < hist.length ? hist[i + 1].teams : this.teams;
            Object.entries(snap.teams || {}).forEach(([id, t]) => {
                const lid = t.leagueId;
                if (!lid || !t.stats) return;
                if (!A.ewige[lid]) A.ewige[lid] = {};
                let e = A.ewige[lid][id];
                if (!e) e = A.ewige[lid][id] = { name: t.name, years: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, titles: 0, promotions: 0 };
                if (t.name) e.name = t.name;
                const s = t.stats;
                e.years++; e.p += s.p||0; e.w += s.w||0; e.d += s.d||0; e.l += s.l||0;
                e.gf += s.gf||0; e.ga += s.ga||0; e.pts += s.pts||0;
                if (t.rank === 1) { e.titles++; (A.champions[lid] = A.champions[lid] || []).push({ y: snap.year, id }); }
                const curLvl = (this.leagues[lid] || {}).level;
                const nt = nextTeams && nextTeams[id];
                if (nt && curLvl) {
                    const nLvl = (this.leagues[nt.leagueId] || {}).level;
                    if (nLvl && nLvl < curLvl) e.promotions++;
                }
            });
        }
        return A;
    },

    getTeamByRank: function(lid, rank) {
        return Object.values(this.teams).filter(t => t.leagueId === lid).sort((a,b)=>a.rank-b.rank)[rank-1];
    },

    // Landesligen Bayern: Nord (6-31/6-32) und Süd (6-33–6-35) gleichen nur je für sich aus. Wer aus dem Norden aufsteigt, wird oft durch einen
    // Absteiger ersetzt, der nach Mitte gehört – der Norden blutete aus (Schnitt 9,0 → 7,7 nach 60 Saisons, Messung 29.12.2026). Der Verband
    // teilt die Staffeln in echt jedes Jahr neu ein; hier wechselt nur der Grenzverein Mitte → Nordost, wenn der Norden je Staffel um mehr
    // als zwei Vereine zurückliegt (Soll 10/11 gegen 12), umgekehrt, wenn er größer wird
    _bayernGrenze: function() {
        const N = ['6-31', '6-32'], S = ['6-33', '6-34', '6-35']; if (!N.concat(S).every(l => this.leagues[l])) return;
        const in_ = l => Object.values(this.teams).filter(t => t.leagueId === l), schnitt = L => L.reduce((n, l) => n + in_(l).length, 0) / L.length;
        const mitte = l => { const a = in_(l).filter(t => t.lat && t.lon); return a.length ? { lat: a.reduce((n, t) => n + t.lat, 0) / a.length, lon: a.reduce((n, t) => n + t.lon, 0) / a.length } : null; };
        for (let i = 0; i < 4; i++) {
            const d = schnitt(S) - schnitt(N), [von, nach] = d > 2 ? ['6-33', '6-32'] : d < 0 ? ['6-32', '6-33'] : [];
            const a = von && mitte(von), b = von && mitte(nach); if (!a || !b) return;
            const t = in_(von).filter(t => t.lat && t.lon).sort((x, y) => (this.dist2D(x, b) - this.dist2D(x, a)) - (this.dist2D(y, b) - this.dist2D(y, a)) || (x.id < y.id ? -1 : 1))[0];
            if (!t) return;
            if (this.leagueStats[von]) this.leagueStats[von].moveOut++;
            if (this.leagueStats[nach]) this.leagueStats[nach].moveIn++;
            t.leagueId = t.homeStaffel = nach; t.heimatSeit = 0; t.fremdSeit = 0;
            this.logMigration(t, von, nach, 'heimat_leihe');
        }
    },
    balanceDynamicGroups: function() {
        this._bayernGrenze();
        this._dynGruppen().forEach(([ids, axis]) => this.balanceGroup(ids, axis));
    },
    // Staffelgruppen, zwischen denen der Ausgleich Vereine verschiebt (dieselbe Liste nutzt die Sonder-Relegation: was die Ligen
    // untereinander dürfen, dürfen auch die Nachrücker – Nutzer 14.11.2026). → [[ids, axis], …], nur Gruppen mit ≥ 2 Ligen
    _dynGruppen: function() {
        const out = [];
        const siblingCovered = new Set();
        this.SIBLING_GROUPS.forEach(g => (g.ids||g).forEach(id => siblingCovered.add(id)));
        const groups = {};
        Object.values(this.leagues).forEach(l => {
            if (this.isGeoBlocked(l.name)) return;
            if (siblingCovered.has(l.id)) return;
            if (l.level >= 4) {
                const regionKey = l.region || 'misc';
                const nameKey = this.getKeywords(l.name).join('_');
                const key = `${l.level}_${regionKey}_${nameKey}`;
                if (!groups[key]) groups[key] = [];
                groups[key].push(l.id);
            }
        });
        Object.values(groups).forEach(ids => { if (ids.length > 1) out.push([ids, undefined]); });
        this.SIBLING_GROUPS.forEach(g => { const ids = g.ids||g; if (ids.length > 1) out.push([ids, g.axis]); });
        return out;
    },

    // Berlin-Staffeln (7-8/7-9): keine Geografie → persistente Heimatstaffel (findTarget) hält die ewige
    // Tabelle sauber, driftet aber langsam. Diese SELTENE Korrektur greift nur bei großem Größen-Drift
    // (>MAXDIFF) und verschiebt minimal viele Vereine dauerhaft in die dünnere Staffel (neue Heimat).
    rebalanceBerlin: function() {
        const A = '7-8', B = '7-9', MAXDIFF = 2;
        if (!this.leagues[A] || !this.leagues[B]) return;
        const inLeague = id => Object.values(this.teams).filter(t => t.leagueId === id);
        let guard = 0;
        while (guard++ < 20) {
            const a = inLeague(A), b = inLeague(B);
            if (Math.abs(a.length - b.length) <= MAXDIFF) break;
            const big = a.length > b.length ? A : B;
            const small = big === A ? B : A;
            // table-letzten der vollen Staffel umtopfen (geringste Bindung) → neue Heimatstaffel
            const pool = inLeague(big).sort((x, y) => (x.rank || 0) - (y.rank || 0));
            const t = pool[pool.length - 1];
            if (!t) break;
            t.leagueId = small;
            t.berlinHome = small;
            this.log('info', `Berlin-Korrektur: ${t.name} → ${this.leagues[small].name} (neue Heimatstaffel)`);
            this.logMigration(t, big, small, 'berlin_fix');
        }
    },

    isGeoBlocked: function(name) { return this.GEO_BLOCKED.some(k => name.includes(k)); },

    dist2D: function(team, center) {
        const dlat = (team.lat || 0) - center.lat;
        const dlon = ((team.lon || 0) - center.lon) * 0.7;
        return Math.sqrt(dlat * dlat + dlon * dlon);
    },

    // ── Heimatstaffel: Standard ist BLEIBEN, korrigiert wird nur so viel wie nötig ───────────
    // Ersetzt die frühere Neuverteilung, die jede Saison die ganze Gruppe neu zusammenwarf und
    // damit keinen Begriff davon hatte, wo ein Verein hingehört (Inseln 4 → 28 über 12 Saisons).
    //
    // Sollgröße nach der Regel des Nutzers: bei m Vereinen und n Staffeln sind alle EXAKT m/n
    // groß; geht es nicht auf, tragen genau (m mod n) Staffeln einen mehr – und WELCHE das sind,
    // rotiert über die Saisons, damit nicht immer dieselbe den Rest schleppt.
    //
    // Zwei bewusste Vereinfachungen gegenüber dem Entwurf:
    //  * Gemessen wird gegen die ECHTEN Schwerpunkte der aktuellen Besetzung, nicht gegen
    //    LEAGUE_CENTERS. Die liegen teils >100 km daneben (Bayern Nordost 121 km) und waren
    //    genau die Ursache der Drift; so hängt die Balancierung nicht mehr an gepflegten Werten.
    //  * Ein dauerhafter Heimatwechsel braucht KEINEN Bilanzzähler je Staffelpaar. Er ist ohnehin
    //    nur erlaubt, wenn der Verein dem neuen Schwerpunkt näher liegt als seinem alten – die
    //    Grenze kann sich also nur dorthin bewegen, wo die Geografie es trägt, nicht beliebig.
    HEIMAT_FREMD_MAX: 3,   // so viele Fremdsaisons in Folge, dann zieht die Heimat nach

    _heimatBalance: function(ids) {
        const alle = [];
        ids.forEach(lid => Object.values(this.teams).forEach(t => { if (t.leagueId === lid) alle.push(t); }));
        if (!alle.length) return;
        const beweglich = t => t.lat && t.lon && t.lat !== 0 && t.lon !== 0;

        // Schwerpunkt einer Staffel aus ihrer JETZIGEN Besetzung
        const schwerpunkt = lid => {
            const a = alle.filter(t => t.leagueId === lid && beweglich(t));
            if (!a.length) return null;   // leere Staffel -> preis() liefert Infinity, nichts wird verschoben
            return { lat: a.reduce((s, t) => s + t.lat, 0) / a.length, lon: a.reduce((s, t) => s + t.lon, 0) / a.length };
        };
        // Heimat vergeben, wo sie fehlt. ZUERST die regions-Kette des Vereins fragen – sie ist
        // seine erklärte Heimat. Vorher erbte er einfach die Staffel, in der er gerade stand:
        // hatte ein Abstieg oder der Amateurpokal ihn falsch einsortiert, wurde dieser Zufall
        // dauerhaft und der Verein blieb für immer eine Insel (gemessen: 14 Vereine nach 40
        // Saisons, 1. FC Herzogenaurach 68 km vom Schwerpunkt statt 9 km).
        alle.forEach(t => {
            if (t.homeStaffel && ids.indexOf(t.homeStaffel) >= 0) return;
            const erklaert = this.resolveHomeLeagueId(t);
            t.homeStaffel = (erklaert && ids.indexOf(erklaert) >= 0) ? erklaert : t.leagueId;
        });

        // 1. Alle nach Hause – das ist der Normalfall, nicht die Ausnahme
        alle.forEach(t => { if (t.leagueId !== t.homeStaffel) t.leagueId = t.homeStaffel; });

        // 2. Sollgrößen: exakt m/n, Rest rotiert
        const m = alle.length, n = ids.length;
        const basis = Math.floor(m / n), rest = m % n;
        const versatz = ((this.currentSeasonOffset || 0) % n + n) % n;
        const soll = {};
        ids.forEach((lid, i) => { soll[lid] = basis + ((((i - versatz) % n + n) % n) < rest ? 1 : 0); });

        // 3. Ausgleich: so wenige Verschiebungen wie möglich, jeweils die billigste
        const zentren = {}; ids.forEach(lid => zentren[lid] = schwerpunkt(lid));
        const preis = (t, ziel, heim) => {
            const cz = zentren[ziel], ch = zentren[heim];
            if (!cz || !ch || !beweglich(t)) return Infinity;   // ohne Koordinate nicht verschieben
            return this.dist2D(t, cz) - this.dist2D(t, ch);
        };
        let schutz = 0;
        while (schutz++ < 200) {
            const groesse = {}; ids.forEach(l => groesse[l] = 0);
            alle.forEach(t => groesse[t.leagueId]++);
            const zuviel = ids.filter(l => groesse[l] > soll[l]).sort((a, b) => (groesse[b] - soll[b]) - (groesse[a] - soll[a]));
            const zuwenig = ids.filter(l => groesse[l] < soll[l]).sort((a, b) => (soll[a] - groesse[a]) - (soll[b] - groesse[b]));
            if (!zuviel.length || !zuwenig.length) break;
            const von = zuviel[0], nach = zuwenig[0];
            const kand = alle.filter(t => t.leagueId === von && beweglich(t));
            if (!kand.length) break;
            // Rangfolge – nie der Zufall: geografischer Preis, dann Reserve vor Elternverein,
            // dann wer kürzer daheim ist, zuletzt die ID (damit zwei Läufe dasselbe liefern).
            kand.sort((a, b) =>
                (preis(a, nach, von) - preis(b, nach, von)) ||
                ((b.isReserve ? 1 : 0) - (a.isReserve ? 1 : 0)) ||
                ((a.heimatSeit || 0) - (b.heimatSeit || 0)) ||
                (a.id < b.id ? -1 : 1));
            const t = kand[0];
            if (this.leagueStats[von]) this.leagueStats[von].moveOut++;
            if (this.leagueStats[nach]) this.leagueStats[nach].moveIn++;
            t.leagueId = nach;
            this.logMigration(t, von, nach, 'heimat_leihe');
        }

        // 4. Zähler fortschreiben und Heimat nachziehen, wo jemand dauerhaft fremd ist
        alle.forEach(t => {
            if (t.leagueId === t.homeStaffel) { t.fremdSeit = 0; t.heimatSeit = (t.heimatSeit || 0) + 1; return; }
            t.fremdSeit = (t.fremdSeit || 0) + 1;
            if (t.fremdSeit < this.HEIMAT_FREMD_MAX) return;
            // KEINE zusätzliche geografische Bedingung: der Ausgleich verleiht ohnehin immer den
            // billigsten Verein, dessen Preis ist also klein, aber positiv. Verlangte man hier
            // preis < 0, könnte der Wechsel nie eintreten – gemessen: 0 Wechsel in 40 Saisons,
            // während Lindenthal 8 Saisons in Folge fremd spielte. Die wiederholte Verschiebung
            // IST der Beleg, dass die alte Heimat nicht mehr passt. Gegen Grenzdrift wirkt statt
            // dessen, dass immer der geografisch billigste verliehen wird – die Grenze bewegt
            // sich damit nur dorthin, wo sie ohnehin am wenigsten kostet.
            this.log('info', `Heimatwechsel: ${t.name} → ${this.leagues[t.leagueId].name} (${t.fremdSeit} Saisons fremd)`);
            t.homeStaffel = t.leagueId;
            t.fremdSeit = 0; t.heimatSeit = 0;
        });
    },

    balanceGroup: function(ids, axis) {
        if (axis === 'geo') return this._heimatBalance(ids);
        // Einfache lat/lon-Sortierung (axis: 'lat' oder undefined)
        let fixedTeams = [], mobileTeams = [];
        ids.forEach(lid => {
            Object.values(this.teams).filter(t => t.leagueId === lid).forEach(t => {
                if (t.lat && t.lat !== 0) mobileTeams.push(t); else fixedTeams.push(t);
            });
        });
        if (mobileTeams.length === 0) return;
        mobileTeams.sort((a, b) => b.lat - a.lat);
        const totalTeamsLat = mobileTeams.length + fixedTeams.length;
        const fallbackPerLeague = Math.ceil(totalTeamsLat / ids.length);
        const GROWTH_CAP = 3;  // sanfte Korrektur: max. +3/Saison Richtung Ziel
        const oldSizeLat = {}; ids.forEach(lid => { oldSizeLat[lid] = [...mobileTeams, ...fixedTeams].filter(t => t.leagueId === lid).length; });
        let mobileIdx = 0;
        ids.forEach(lid => {
            const tgtRaw = (this.leagues[lid] && this.leagues[lid].target) || fallbackPerLeague;
            const tgt = Math.min(tgtRaw, oldSizeLat[lid] + GROWTH_CAP);
            const slots = Math.max(0, tgt - fixedTeams.filter(t => t.leagueId === lid).length);
            mobileTeams.slice(mobileIdx, mobileIdx + slots).forEach(t => {
                if (t.leagueId !== lid) {
                    if (this.leagueStats[t.leagueId]) this.leagueStats[t.leagueId].moveOut++;
                    if (this.leagueStats[lid]) this.leagueStats[lid].moveIn++;
                    t.leagueId = lid;
                    this.logMigration(t, lid, lid, 'geo');
                }
            });
            mobileIdx += slots;
        });
    },

    resolveHomeLeagueId: function(team) {
        const regions = team.regions || [];
        for (let i = regions.length - 1; i >= 0; i--) {
            const id = this.REGION_TO_LEAGUE_ID[regions[i]];
            if (id && this.leagues[id]) return id;
        }
        return null;
    },

    // Tiefste Liga (Boden) der Heimat-Pyramide eines Teams: homeLeagueId via regions, dann DOWN_MAP
    // abwärts bis kein Kind mehr. Nord/Ost-Landesligen sind Bodenligen (Level 7/8 nur Südwest/Berlin),
    // ihr Boden = Level 6. Dient als Sperre gegen Cross-Region-Abstieg in fremde Tiefpyramiden.
    homeFloorLeagueId: function(team) {
        let id = this.resolveHomeLeagueId(team);
        if (!id || !this.leagues[id]) return null;
        let guard = 0;
        while (this.DOWN_MAP[id] && this.DOWN_MAP[id].length && guard++ < 12) id = this.DOWN_MAP[id][0];
        return id;
    },

    findTarget: function(team, targetLevel, currentLeagueId) {
        const candidates = Object.values(this.leagues).filter(l => l.level === targetLevel);
        if (candidates.length === 0) return null;
        if (candidates.length === 1) return candidates[0];

        // 1. ID-ROUTING (Prio A): homeLeagueId via REGION_TO_LEAGUE_ID + UP_MAP
        const homeId = this.resolveHomeLeagueId(team);
        if (homeId && this.leagues[homeId]) {
            const homeLevel = this.leagues[homeId].level;
            if (homeLevel === targetLevel) return this.leagues[homeId];
            if (homeLevel > targetLevel) {
                let id = homeId;
                while (id && this.leagues[id] && this.leagues[id].level > targetLevel) {
                    id = this.UP_MAP[id];
                }
                if (id && this.leagues[id] && this.leagues[id].level === targetLevel) return this.leagues[id];
            }
        }

        // 2. ROUTER FALLBACK (Prio B)
        let searchRegions = [...(team.regions || [])];
        if (searchRegions.length === 0 && team.leagueId && this.leagues[team.leagueId]) {
            searchRegions = this.getKeywords(this.leagues[team.leagueId].name);
        }
        // Ein Verein ohne name/regions (aus game_data entfernt, s. loadGame) stand hier als
        // [undefined] in searchRegions und riss über r.includes(k) den GESAMTEN calcZones-Lauf
        // mit – und damit jede Ligatabelle. Name ersatzweise aus der id, Rest auf Strings filtern.
        const tName = typeof team.name === 'string' ? team.name : (team.id || '');
        searchRegions.push(tName);
        searchRegions = searchRegions.filter(r => typeof r === 'string');

        for (const route of this.ROUTING_RULES) {
            const matchesKey = searchRegions.some(r => route.keys.some(k => r.includes(k)));
            const matchesNot = route.not ? !searchRegions.some(r => route.not.some(n => r.includes(n))) : true;
            if (matchesKey && matchesNot) {
                const target = candidates.find(c => c.name.includes(route.target));
                if (target) return target;
            }
        }

        // 3. REGION MAPPING (Prio C)
        for (const candidate of candidates) {
            for (const [mapKey, mapValues] of Object.entries(this.REGION_MAPPING)) {
                if (candidate.name.includes(mapKey)) {
                    if (searchRegions.some(r => mapValues.some(v => r.includes(v)))) return candidate;
                }
            }
        }

        // 4. NAME MATCH (Prio D)
        const matches = candidates.filter(l => searchRegions.some(r => {
            if (r.includes("Rheinland-Pfalz") && l.name.includes("Rheinland")) return l.name.includes("Rheinland-Pfalz");
            return l.name.includes(r);
        }));
        if (matches.length > 0) {
            if (matches.length === 1) return matches[0];
            // Berlin-Staffeln: keine Regionalisierung → PERSISTENTE Heimatstaffel. Einmal vergeben (in die
            // dünnere), danach klebt sie (saubere ewige Tabelle); nur die seltene rebalanceBerlin-Korrektur
            // ändert sie. Bestandsvereine kehren nach Auf/Abstieg immer in ihre Heimatstaffel zurück.
            if (matches.length === 2 && matches.every(l => l.name.includes("Landesliga Berlin"))) {
                if (team.berlinHome && this.leagues[team.berlinHome] && matches.some(m => m.id === team.berlinHome)) {
                    return this.leagues[team.berlinHome];
                }
                const nB = this._ligaGroessen();
                const target = matches.sort((a, b) => (nB[a.id] || 0) - (nB[b.id] || 0))[0];
                team.berlinHome = target.id;
                return target;
            }
            // Nur Regionalliga Südwest als Südwest-Priorität – Verbandsliga Südwest soll nicht zu breit matchen
            if (searchRegions.some(r => r.includes("Südwest"))) {
                const rlMatch = matches.find(l => l.name === "Regionalliga Südwest");
                if (rlMatch) return rlMatch;
                const specific = matches.find(l => !l.name.includes("Südwest"));
                if (specific) return specific;
            }
            const hash = tName.split("").reduce((a,b)=>a+b.charCodeAt(0),0);
            return matches[hash % matches.length];
        }

        const currentLiga = this.leagues[team.leagueId];
        if (currentLiga) {
            const keywords = this.getKeywords(currentLiga.name);
            const nameMatch = candidates.find(l => keywords.some(k => l.name.includes(k)));
            if (nameMatch) return nameMatch;
        }
        const nL = this._ligaGroessen();
        return candidates.sort((a, b) => (nL[a.id] || 0) - (nL[b.id] || 0))[0] || null;
    },

    // Vereine je Liga in EINEM Durchlauf (Tempo 28.10.2026: die Sortierung zählte vorher je Vergleich alle Vereine neu).
    // Immer frisch – während des Saisonwechsels ändern sich die leagueIds laufend.
    _teamsJeLiga: function() {
        const g = {};
        for (const t of Object.values(this.teams)) if (t.leagueId) (g[t.leagueId] = g[t.leagueId] || []).push(t);
        return g;
    },
    _ligaGroessen: function() {
        const n = {};
        for (const t of Object.values(this.teams)) if (t.leagueId) n[t.leagueId] = (n[t.leagueId] || 0) + 1;
        return n;
    },

    logMigration: function(t, f_id, to_id, typ) { 
        if (f_id === to_id) return; 
        const fromName = this.leagues[f_id] ? this.leagues[f_id].name : "Unbekannt";
        const toName   = this.leagues[to_id] ? this.leagues[to_id].name : "Unbekannt";
        this.migrations.push({ team: t.name, id: t.id, from: fromName, to: toName, toId: to_id, type: typ, sortId: f_id });
    },

    // Save-Format: 'LZ1'+UTF16-komprimiert. Fallback Klartext, falls LZString fehlt.
    _encodeSave: function(jsonStr) {
        try { if (typeof LZString !== 'undefined') return 'LZ1' + LZString.compressToUTF16(jsonStr); } catch(e) {}
        return jsonStr;
    },
    // Erkennt Format: 'LZ1'→dekomprimieren, sonst Klartext (alte Saves/Backups laden weiter).
    _decodeSave: function(stored) {
        if (stored == null) return stored;
        if (stored.slice(0, 3) === 'LZ1') {
            try { return LZString.decompressFromUTF16(stored.slice(3)); } catch(e) { return null; }
        }
        return stored;
    },

    // Gepufferte volle Chronik (_idbPending) nach IndexedDB spülen – LEICHT (nur IDB, kein localStorage/
    // Komprimieren). Während Multi-Sim periodisch aufrufbar, um RAM zu deckeln, ohne das Tempo zu kosten.
    _flushIdbPending: function() {
        if (this._idbPending && (this._idbPending.champs.length || this._idbPending.rels.length || (this._idbPending.tables && this._idbPending.tables.length)) && typeof IDBStore !== 'undefined') {
            const pend = this._idbPending; this._idbPending = { champs: [], rels: [], tables: [] };
            // resolve-sicher: bei blockiertem/​fehlendem IndexedDB no-op → gekappte localStorage-Chronik bleibt Fallback
            IDBStore.appendSeason(pend.champs, pend.rels);
            const tab = (pend.tables || []).concat(pend.ama || []); if (tab.length) IDBStore.putSeasonTables(tab);
        }
    },

    // Zweiter Tab hat die Sperre (App.initTabLock): NICHTS schreiben. localStorage UND IndexedDB
    // sind fuer alle Tabs derselben Seite dieselben - zwei laufende Engines wuerden sich sonst
    // gegenseitig ueberschreiben, und keine Spielstand-Kennung koennte das verhindern, weil beide
    // Tabs denselben Stand geladen haben.
    writeBlocked: false,

    saveGame: function() {
        if (this.writeBlocked) return;
        if (this._saveAufschub) { this._saveOffen = true; return; }   // App.nextStep: erst zeichnen, dann saveNachBild
        // Spieltag-Save und Archiv gehören zusammen (Nutzer 24.12.2026: „2025/26 fehlt, 2026/27 zählt doppelt“): das Archiv wird bis ~2 s
        // im Worker komprimiert. Stand der Spieltag-Save schon in der neuen Saison und die Seite wurde in dieser Zeit neu geladen, fehlte
        // die Saison für immer. Deshalb: nach einem Saisonwechsel schreibt _archivFertig BEIDE im selben Takt; bis dahin bleibt der alte,
        // in sich stimmige Stand liegen. Die Chronik (IndexedDB) folgt danach, _chronikHeilen gleicht sie beim Laden ab.
        if (this._archiveDirty && !this._archivLaeuft) this._saveArchive();
        else if (this._archivLaeuft) { if (!this._archiveDirty) this._archivLaeuft.haupt = this._hauptBauen(); }   // dirty = schon der nächste Saisonwechsel: _archivFertig speichert ihn danach
        else { this._hauptSchreiben(this._hauptBauen()); this._flushIdbPending(); }
    },

    // Spieltag-Save als fertige Texte {res, haupt} – schreibt nichts
    _hauptBauen: function(mitErgebnissen) {
        const leanTeams = {};
        // Nur dynamische Felder speichern – sanitizeTeam lädt statische (name/lat/lon/regions/...) aus GAME_DATA
        // Ligalose müssen mitgespeichert werden: ihre individuelle Stärke ist die Währung des Amateurpokals
        // (frisch Abgestiegene bleiben Favoriten) und ginge sonst bei jedem Reload auf die Basis zurück.
        Object.values(this.teams).forEach(t => {
            if (t.leagueId) leanTeams[t.id] = { id: t.id, leagueId: t.leagueId, rank: t.rank || 0, stats: t.stats, strength: t.strength, prevSeasonBadge: t.prevSeasonBadge || null, startRank: t.startRank };
            else leanTeams[t.id] = { id: t.id, leagueId: null, strength: t.strength, prevSeasonBadge: t.prevSeasonBadge || null };
            // berlinHome ist die PERSISTENTE Heimatstaffel der Berlin-Staffeln (findTarget/rebalanceBerlin).
            // Sie steht nicht in GAME_DATA, sondern entsteht erst im Spiel – ohne sie hier vergisst der
            // Verein bei jedem Neuladen, wo er hingehört, und findTarget vergibt sie beim nächsten
            // Auf-/Abstieg neu an die dünnere Staffel. Genau das, was sie verhindern soll.
            // sanitizeTeam überschreibt sie nicht: es kopiert nur Felder, die es in GAME_DATA gibt.
            if (t.krise) leanTeams[t.id].krise = 1;
            if (t.berlinHome) leanTeams[t.id].berlinHome = t.berlinHome;
            // Heimatstaffel + Zähler entstehen ebenfalls erst im Spiel (_heimatBalance) und stehen
            // nicht in GAME_DATA – ohne sie hier verlöre jeder Verein beim Neuladen seine Heimat.
            if (t.homeStaffel) {
                leanTeams[t.id].homeStaffel = t.homeStaffel;
                if (t.fremdSeit)  leanTeams[t.id].fremdSeit  = t.fremdSeit;
                if (t.heimatSeit) leanTeams[t.id].heimatSeit = t.heimatSeit;
            }
        });
        // leanMdH (laufende Saison, Top-4) – ändert sich pro Spieltag, bleibt im schlanken Save
        const leanMdH = this.matchdayHistory.map(mh => ({ md: mh.md, ...(mh.k ? { k: 1, d: mh.a } : {}), r: mh.results.filter(x => parseInt((x.leagueId||'99').split('-')[0]) <= 4).map(x => ({ l: x.leagueId, h: x.home, a: x.away, s1: x.score1, s2: x.score2, ...(x.md ? { m: x.md } : {}), ...(x.nh ? { n: 1 } : {}) })) })).filter(mh => mh.r.length);
        // SCHLANKER Spieltag-Save: NUR die laufende Saison (Teams, Pokal, dh, actionState). OHNE history[] UND
        // OHNE Archiv – beide ändern sich nur beim SAISONWECHSEL → eigener Key ba_arch_v66, nur bei _archiveDirty.
        // → Spieltag-Save bleibt klein & konstant schnell, egal wie viele Saisons simuliert wurden (behebt "Woche"-Lag).
        // Ergebnisse der Saison in eigenem Key ba_res_v66, nur die NEUEN werden komprimiert (_resBauen, Tempo Stufe 2);
        // im Spieltag-Save steht dann nur ihre Anzahl (rc). Klappt das Schreiben nicht, stehen sie wie früher als r drin.
        const res = mitErgebnissen ? { n: null, str: null } : this._resBauen(), rc = res.n;
        const leanStr = this._encodeSave(JSON.stringify({sid: this.saveId, lg: this.idbLegacy ? 1 : 0, y: this.currentSeasonOffset, s:this.currentSeason, m:this.currentMatchday, t:leanTeams, ...(rc === null ? { r: this.seasonResults } : { rc }), p:this.pokal, ap:this.amateurpokal, rl:this.relegation, dh:leanMdH, f:this.friendlies, as:this.actionState, sd:this.seasonSeed, kv:this.kalV}));
        return { res: res.str, haupt: leanStr };
    },
    _hauptSchreiben: function(B) {
        if (B.res) {
            let gut = true;
            try { localStorage.setItem('ba_res_v66', B.res); }
            catch (e) { try { localStorage.removeItem('ba_res_v66'); localStorage.setItem('ba_res_v66', B.res); } catch (e2) { gut = false; } }
            if (gut) { if (this._resC) this._resC.neu = false; }
            else { this._resC = null; B = this._hauptBauen(true); }   // kein Platz für die Blöcke → Ergebnisse als r in den Spieltag-Save
        }
        try { localStorage.setItem('ba_save_v66', B.haupt); }
        catch(e) { try { localStorage.removeItem('ba_save_v66'); localStorage.setItem('ba_save_v66', B.haupt); } catch(e2) { console.error("Save limit (Spielstand)"); } }
    },
    // Seite wird verlassen / Stand wird gleich gelesen (Export, Auto-Save): ein noch laufendes Archiv sofort synchron fertigschreiben
    saveAbschluss: function() {
        this.saveSofort();
        for (let L, i = 0; (L = this._archivLaeuft) && i < 3; i++) this._archivFertig(L, this._encodeSave(L.json));
    },

    // ERGEBNISSE DER LAUFENDEN SAISON IN BLÖCKEN (Tempo Stufe 2, Nutzer 28.10.2026): der Spieltag-Save komprimierte jedes Mal
    // ALLE Saisonergebnisse neu (am Saisonende 16.800 Partien, ~260 ms LZ je Klick). Jetzt liegt in ba_res_v66 eine Kette
    // komprimierter Blöcke; ein Save hängt nur die neuen Ergebnisse als Block an. Gestempelt mit Spielstand-Kennung (sid) und
    // Saison (y). Der Spieltag-Save nennt nur die Anzahl (rc) – beim Laden wird GENAU so viel genommen, so passt auch ein älterer
    // Auto-Save zu neueren Blöcken (Ergebnisse werden nur angehängt). Neu aufgebaut wird, wenn das Array ein anderes ist
    // (neue Saison, Rückgängig), es kürzer wurde, Kennung/Saison wechseln oder es mehr als 120 Blöcke sind.
    // Rückgabe {n: Anzahl der Ergebnisse, str: neuer Inhalt von ba_res_v66 oder null, wenn unverändert}; geschrieben wird in _hauptSchreiben.
    _resBauen: function() {
        const R = this.seasonResults || [];
        let C = this._resC;
        if (!C || C.arr !== R || C.sid !== this.saveId || C.y !== this.currentSeasonOffset || C.n > R.length || C.c.length > 120)
            C = this._resC = { arr: R, sid: this.saveId, y: this.currentSeasonOffset, n: 0, c: [], neu: true };
        if (R.length > C.n) { C.c.push(this._encodeSave(JSON.stringify(R.slice(C.n)))); C.n = R.length; C.neu = true; }
        return { n: C.n, str: C.neu ? JSON.stringify({ v: 1, sid: C.sid, y: C.y, n: C.n, c: C.c }) : null };
    },
    // Gegenstück beim Laden: nur aus Blöcken DESSELBEN Spielstands und DERSELBEN Saison, die erste s.rc Ergebnisse.
    // Passt etwas nicht, null (der Aufrufer nimmt [] und das Debug-Log nennt den Grund) – nie fremde Ergebnisse.
    // nurLesen (Export): weder Blockzustand (_resC) noch Debug-Log anfassen
    _resLesen: function(s, nurLesen) {
        if (s.rc == null) return null;
        if (!s.rc) { if (!nurLesen) this._resC = null; return []; }
        let B = null;
        try { B = JSON.parse(localStorage.getItem('ba_res_v66') || 'null'); } catch (e) { B = null; }
        const grund = !B ? 'fehlt' : B.sid !== s.sid ? 'anderer Spielstand' : B.y !== (s.y || 0) ? 'andere Saison' : B.n < s.rc ? `nur ${B.n} von ${s.rc}` : '';
        if (grund) { if (!nurLesen) { this.log('error', `Saisonergebnisse (ba_res_v66) ${grund} – ${s.rc} Ergebnisse fehlen`); this._resC = null; } return null; }
        let R = [];
        for (const blk of B.c) R = R.concat(JSON.parse(this._decodeSave(blk)));
        if (nurLesen) return R.slice(0, s.rc);
        if (R.length > s.rc) { R = R.slice(0, s.rc); this._resC = null; }   // älterer Spieltag-Save: Blöcke beim nächsten Save neu
        else this._resC = { arr: R, sid: B.sid, y: B.y, n: B.n, c: B.c.slice(), neu: false };
        return R;
    },

    // Speichern NACH dem Neuzeichnen (Nutzer 28.10.2026, Tempo Stufe 1): der Spieltag-Save kostet bis ~470 ms (am
    // Saisonende), die Spielrechnung nur wenige ms. Ein Klick zeigt deshalb erst die Tabelle, gespeichert wird im
    // nächsten Takt nach dem Bild (requestAnimationFrame + setTimeout). Mehrere Klicks in einem Bild = EIN Save mit dem
    // neuesten Stand. Schutz: Spielstand gewechselt (Reset/Import/Neues Spiel -> andere saveId) -> kein Save;
    // pagehide schreibt einen offenen Save sofort (saveSofort). Ohne Browser (Node) wird sofort gespeichert.
    saveNachBild: function(danach) {
        if (typeof requestAnimationFrame !== 'function') { this.saveGame(); if (danach) danach(); return; }
        const B = this._saveBild;
        if (B && B.sid === this.saveId) { B.danach = danach || B.danach; return; }
        const auftrag = this._saveBild = { sid: this.saveId, danach };
        requestAnimationFrame(() => setTimeout(() => { if (this._saveBild === auftrag) this.saveSofort(); }, 0));
    },
    saveSofort: function() {
        const B = this._saveBild;
        if (!B) return;
        this._saveBild = null;
        if (B.sid !== this.saveId) return;
        this.saveGame();
        if (B.danach) try { B.danach(); } catch (e) {}
    },

    // Archiv-Form des Amateurpokals: 260 Partien je Saison → kompakte Arrays statt benannter Felder (gleiche
    // Technik wie die Kompakt-Teams [leagueId,rank,w,d,l,gf,ga]). n.V./Elfmeterschießen gehen dabei verloren –
    // Sieger, Aufsteiger und die ewige Tabelle bleiben exakt rekonstruierbar.
    // Teilnehmer in fester Reihenfolge (erstes Auftreten in den Runden): spart im Archiv die Vereinskennungen bei den Stärken
    _amaReihe: function(runden) {
        const s = new Set(); runden.forEach(ms => ms.forEach(([h, a]) => { if (h) s.add(h); if (a) s.add(a); })); return [...s];
    },
    _leanAmateur: function(A) {
        const reihe = A.st && this._amaReihe((A.rounds || []).map(rd => (rd.matches || []).map(m => [m.hId, m.aId]))), alle = reihe && new Set(reihe);
        return {
            t: !A.st ? undefined : Object.keys(A.st).every(id => alle.has(id)) ? reihe.map(id => A.st[id] || 0) : A.st,   // Stärke je Teilnehmer; Objekt nur bei unvollständigem Baum
            w: A.winner || null,
            f: A.field || 0,
            p: A.promoted || [],
            n: A.nachrueck || undefined,
            s: A.sonder || undefined,   // Sonder-Relegationen (klein, unverändert)
            r:(A.rounds || []).map(rd => [rd.played ? 1 : 0, (rd.matches || []).map(m => [m.hId, m.aId, m.hGoals, m.aGoals, m.winnerId])])
        };
    },
    _fatAmateur: function(L) {
        if (!L || !L.r) return L || null;            // schon im vollen Format
        const st = Array.isArray(L.t) ? Object.fromEntries(this._amaReihe(L.r.map(rd => rd[1] || [])).map((id, i) => [id, L.t[i]]).filter(x => x[1])) : L.t;
        return {
            ...(st ? { st } : {}),
            winner: L.w || null, field: L.f || 0, promoted: L.p || [], nachrueck: L.n || undefined, sonder: L.s || undefined, byes: [], hasNewResults: false,
            rounds: L.r.map((rd, i) => ({
                name:     (this.AMATEUR_ROUNDS[i] || {}).name || `Runde ${i + 1}`,
                matchday: (this.AMATEUR_ROUNDS[i] || {}).matchday || 0,
                played:   !!rd[0],
                matches:  (rd[1] || []).map(m => ({ hId: m[0], aId: m[1], hGoals: m[2], aGoals: m[3], winnerId: m[4], nv: false, penalties: false }))
            }))
        };
    },

    // history[] (50 Saisons) + Archiv in eigenen Key ba_arch_v66 – nur bei Änderung (Saisonwechsel/Seed).
    // Quota-sicher: Chronik (champions/relegation) ältest-zuerst kürzen, Summen (ewige/relStats) bleiben.
    _archivJson: function() {
        const leanMdHof = mh => (mh || []).map(x => ({ md: x.md, ...(x.k ? { k: 1, d: x.a } : {}), r: x.results.filter(g => parseInt((g.leagueId||'99').split('-')[0]) <= 4).map(g => ({ l: g.leagueId, h: g.home, a: g.away, s1: g.score1, s2: g.score2, ...(g.md ? { m: g.md } : {}), ...(g.nh ? { n: 1 } : {}) })) })).filter(x => x.r.length);
        const recent = this.history.slice(-50);
        const leanHistory = recent.map((h, i, arr) => {
            const e = {
                year: h.year,
                teams: Object.fromEntries(Object.entries(h.teams).map(([id, t]) => [id, [
                    t.leagueId, t.rank||1, t.stats.w||0, t.stats.d||0, t.stats.l||0, t.stats.gf||0, t.stats.ga||0, ...(t.strength && !t.strSch ? [t.strength, ...(t.krise ? [1] : [])] : [])
                ]])),
                pokal: h.pokal || null,
                amateurpokal: h.amateurpokal ? this._leanAmateur(h.amateurpokal) : null
            };
            // Spieltage (schlank, Level ≤4) nur für die letzten 5 Saisons mitspeichern – ältere: nur Tabelle+Pokal
            if (i >= arr.length - 5 && h.matchdayHistory && h.matchdayHistory.length) {
                const m = leanMdHof(h.matchdayHistory);
                if (m.length) e.mdH = m;
            }
            return e;
        });
        return JSON.stringify({ h: leanHistory, ar: this.archive || {} });
    },
    _saveArchive: function() {
        // Komprimierung im Web Worker (off-thread) → KEIN Hauptthread-Freeze beim Saisonwechsel.
        // JSON-Snapshot synchron (~130ms), Komprimieren (~2s) im Worker; Hauptthread schreibt nur das Ergebnis.
        // Fallback (kein Worker) → _compressAsync komprimiert synchron via _encodeSave.
        // Der Spieltag-Save desselben Augenblicks (haupt) wartet mit; ein späterer saveGame ersetzt ihn durch den neueren.
        const json = this._archivJson(), L = this._archivLaeuft = { sid: this.saveId, json, haupt: this._hauptBauen() };
        this._archiveDirty = false; // optimistisch; bei endgültigem Fehler (_archivFertig) wieder true
        const compress = (typeof this._compressAsync === 'function') ? this._compressAsync(json) : Promise.resolve(this._encodeSave(json));
        // _archivSchreibt: erledigt, sobald ba_arch_v66 geschrieben ist – App._megaSicherung wartet darauf, bevor sie den Stand kopiert
        this._archivSchreibt = compress.then(lz => this._archivFertig(L, lz));
        return this._archivSchreibt;
    },
    // Archiv + Spieltag-Save im selben Takt schreiben. L ist überholt, wenn saveAbschluss es schon geschrieben hat oder inzwischen ein
    // anderer Stand geladen wurde (loadGame/init leeren _archivLaeuft) – dann nichts mehr anfassen.
    _archivFertig: function(L, lz) {
        if (this._archivLaeuft !== L) return;
        this._archivLaeuft = null;
        if (this.writeBlocked || L.sid !== this.saveId) return;
        const writeLZ = (s) => { try { localStorage.setItem('ba_arch_v66', s); return true; } catch(e) { return false; } };
        let gut = writeLZ(lz);
        if (!gut) {
            // Quota: Chronik (champions/relegation) ältest-zuerst kürzen + synchron neu schreiben (selten)
            const buildSync = () => this._encodeSave(this._archivJson());
            for (let i = 0; !gut && i < 15 && this._trimOldestArchive(); i++) gut = writeLZ(buildSync());
            if (!gut) {
                if (this.archive) { this.archive.champions = {}; this.archive.relegation = []; }
                gut = writeLZ(buildSync());
            }
            L.haupt = this._hauptBauen();
        }
        this._hauptSchreiben(L.haupt);
        if (!gut) { this._archiveDirty = true; console.error("Save limit – Archiv konnte nicht gespeichert werden"); return; }
        this._flushIdbPending();
        // inzwischen noch ein Saisonwechsel: gleich weiter; im Multi-Sim-Lauf erst an dessen Ende (App.megaSim → saveNachBild)
        if (this._archiveDirty && !this.fastMode) return this._saveArchive();
    },

    // ---- Chronik und Archiv nach dem Laden abgleichen (Nutzer 24.12.2026) ----------------------------------------------------
    // Drei Speicher (history/archive, IndexedDB) können in älteren Spielständen auseinandergelaufen sein. Jede gespielte Saison muss
    // genau einmal vorkommen. Rekorde und Aufstiegszähler doppelter Saisons bleiben: ein Höchstwert kennt seinen Vorgänger nicht.

    // Saison steht doppelt im Archiv (alter Auto-Save geladen, Saison neu gespielt): den verworfenen ersten Durchlauf herausrechnen
    _archivDoppelt: function() {
        const A = this.archive, H = this.history || [], weg = [];
        if (!A) return weg;
        for (let i = H.length - 2; i >= 0; i--) {
            const y = H[i].year, j = H.findIndex((h, k) => k > i && h.year === y);
            if (j < 0) continue;
            const alt = H[i], neu = H[j], teams = this.teams, st = A.strafen && A.strafen[y], del = (A.delSeasons || []).slice();
            const rel = (A.relegation || []).filter(r => r.y === y), letzte = rel.length > 1 ? rel[rel.length - 1] : null;
            if (letzte) A.relegation.splice(A.relegation.lastIndexOf(letzte), 1);
            H.splice(i, 1);
            this.teams = {};   // Ligen nach dem verworfenen Durchlauf sind unbekannt → Aufstiege nicht abziehen
            try { this._unarchiveSeason(alt); } finally { this.teams = teams; }
            A.delSeasons = del; if (st) A.strafen[y] = st;
            if (letzte) A.relegation.push(letzte);
            Object.entries(neu.teams).forEach(([id, t]) => { if (t.rank === 1 && t.leagueId) (A.champions[t.leagueId] = A.champions[t.leagueId] || []).push({ y, id }); });
            [['p', neu.pokal], ['a', neu.amateurpokal]].forEach(([k, pk]) => { if (pk && pk.winner && A.cupChampions && A.cupChampions[k]) A.cupChampions[k].push({ y, id: pk.winner }); });
            this._chronikSortieren(); weg.push(y);
        }
        return weg;
    },
    _chronikSortieren: function() {
        const A = this.archive, nachJahr = (a, b) => (parseInt(a.y) || 0) - (parseInt(b.y) || 0);
        if (A.relegation) A.relegation.sort(nachJahr);
        for (const l in (A.champions || {})) A.champions[l].sort(nachJahr);
        for (const k in (A.cupChampions || {})) A.cupChampions[k].sort(nachJahr);
    },
    // Älteren Stand laden (Auto-Save): Saisons ab Offset off aus dem Archiv herausrechnen, jüngste zuerst – wie App.deleteCurrentSeason.
    // false, wenn das history-Fenster nicht so weit zurückreicht. Muss VOR loadGame laufen (braucht die Ligen des jetzigen Stands).
    _archivZurueckAuf: function(off) {
        const H = this.history || [], n = (this.currentSeasonOffset || 0) - off;
        if (n <= 0) return true;
        if (H.length < n) return false;
        for (let i = 0; i < n; i++) {
            const h = H.pop(); this._unarchiveSeason(h);
            Object.values(this.teams).forEach(t => { const x = h.teams[t.id]; t.leagueId = x ? x.leagueId : null; });
        }
        return true;
    },
    // Stärken der Ligalosen einer Saison für die Datenbank (Stärkeverlauf über das 50-Saisons-Fenster hinaus). Keine Tabelle: nur
    // IDBStore.getTeamVerlauf(id, ['__amateur__']) liest sie, getSeasonAll und scanSeasonTables lassen sie aus
    _amaTabelle: function(h, y) {
        const st = h && h.amateurpokal && h.amateurpokal.st;
        return st && Object.keys(st).length ? { key: y + '|__amateur__', y, lid: '__amateur__', rows: Object.keys(st).map(id => ({ id, st: st[id] })) } : null;
    },
    // Das Kompaktformat der history kennt keinen Punktabzug – nach jedem Laden standen vergangene Saisons mit zu vielen Punkten da
    // (gefunden 31.12.2026). Quelle ist archive.strafen; heilt damit auch alte Spielstände. Idempotent über stats.abzug
    _histAbzuege: function() {
        const S = (this.archive && this.archive.strafen) || {};
        (this.history || []).forEach(h => (S[h.year] || []).forEach(x => {
            const t = x.art === 'abzug' && h.teams[x.id], st = t && t.stats;
            if (st && !st.abzug && x.n) { st.abzug = x.n; st.pts -= x.n; }
        }));
    },
    // Fehlende Saison aus den Abschlusstabellen der Datenbank nachtragen: Ewige Tabelle, Meister, Relegation, history-Eintrag (ohne Pokal)
    _archivNachtragen: function(y, tab, results) {
        const teams = {}, off = parseInt(y) - this.startYear;
        for (const lid in tab) if (this.leagues[lid]) tab[lid].rows.forEach(r => {
            const t = this.teams[r.id] || GAME_DATA.teams[r.id] || {};
            teams[r.id] = { id: r.id, leagueId: lid, rank: r.rank, ...(r.st ? { strength: r.st } : {}), ...(r.kr ? { krise: 1 } : {}), name: t.name || r.id, thumb: t.thumb || null,
                stats: { p: r.s + r.u + r.n, w: r.s, d: r.u, l: r.n, gf: r.gf, ga: r.ga, pts: 3 * r.s + r.u - (r.ab || 0), ...(r.ab ? { abzug: r.ab } : {}) } };
        });
        if (Object.keys(teams).length < 100) return false;
        const snap = { year: y, teams, pokal: null, amateurpokal: null }, danach = this.history.find(h => h.year === this.getFormattedSeason(off + 1));
        const jetzt = this.teams, rek = this._recordSeason, pend = this._idbPending;
        this.teams = danach ? danach.teams : off + 1 === this.currentSeasonOffset ? jetzt : {};
        this._recordSeason = () => {}; this._idbPending = null;   // Rekorde: Serien vertragen keine nachgereichte Saison; Datenbank hat sie schon
        try { this._archiveSeason(snap, results || []); } finally { this.teams = jetzt; this._recordSeason = rek; this._idbPending = pend; }
        this.history.push(snap); this.history.sort((a, b) => parseInt(a.year) - parseInt(b.year));
        this._chronikSortieren();
        return true;
    },
    // Datenbank gegen Archiv, in beide Richtungen. Läuft nach dem Laden im Hintergrund; schreibt nur bei Befund.
    _chronikHeilen: function() {
        const doppelt = this._archivDoppelt();
        if (typeof IDBStore === 'undefined' || !IDBStore.chronikStand || !this.archive) return Promise.resolve(null);
        const sid = this.saveId, S = this.startYear, off = this.currentSeasonOffset || 0, gilt = () => this.saveId === sid && this.currentSeasonOffset === off && !this.fastMode && !this.writeBlocked;
        const jahre = Array.from({ length: off }, (_, i) => this.getFormattedSeason(i));
        return IDBStore.chronikStand(S, jahre).then(async D => {
            if (!D || !gilt()) return null;
            const A = this.archive, B = { doppelt, ergaenzt: [], archiv: [], verloren: [] };
            if (D.ch.some(c => parseInt(c.y) >= S + off)) await IDBStore.deleteAb(this.getFormattedSeason());   // Saisons, die dieser Stand noch nicht gespielt hat
            for (const y of jahre.slice(-50)) {
                if (this.history.some(h => h.year === y) || (A.champions['1'] || []).some(c => c.y === y)) continue;
                const tab = D.tab[y] ? await IDBStore.getSeasonAll(y) : null;
                if (!gilt()) return null;
                (tab && this._archivNachtragen(y, tab, D.rel[y] && D.rel[y].results) ? B.archiv : B.verloren).push(y);
            }
            // Datenbank: je Liga und Saison genau ein Meister, Relegation und Tabellen vorhanden
            const da = {}, loesch = [], soll = {}, champs = [], rels = [], tables = [], setz = (lid, c) => { if (jahre.includes(c.y)) soll[lid + '|' + c.y] = c.id; };
            for (const lid in A.champions) if (this.leagues[lid]) A.champions[lid].forEach(c => setz(lid, c));
            [['p', '__pokal__'], ['a', '__amateur__']].forEach(([k, lid]) => ((A.cupChampions || {})[k] || []).forEach(c => setz(lid, c)));
            D.ch.filter(c => jahre.includes(c.y)).sort((a, b) => a.k - b.k).forEach(c => (da[c.lid + '|' + c.y] = da[c.lid + '|' + c.y] || []).push(c));
            for (const k in da) if (da[k].length > 1) { const bleibt = da[k].filter(c => c.id === soll[k]).pop() || da[k][da[k].length - 1]; da[k].forEach(c => { if (c !== bleibt) loesch.push(c.k); }); }
            const jahrNeu = new Set(loesch.length ? D.ch.filter(c => loesch.includes(c.k)).map(c => c.y) : []);
            for (const k in soll) if (!da[k]) { const i = k.lastIndexOf('|'); champs.push({ lid: k.slice(0, i), y: k.slice(i + 1), id: soll[k] }); jahrNeu.add(k.slice(i + 1)); }
            jahre.forEach(y => {
                const r = !D.rel[y] && (A.relegation || []).find(x => x.y === y); if (r) { rels.push({ y, results: r.results }); jahrNeu.add(y); }
                const h = !D.tab[y] && this.history.find(x => x.year === y);
                if (h) { const je = {}; Object.entries(h.teams).forEach(([id, t]) => { const s = t.stats, z = { id, rank: t.rank || 0, s: s.w || 0, u: s.d || 0, n: s.l || 0, gf: s.gf || 0, ga: s.ga || 0 };
                    if (s.abzug) z.ab = s.abzug; if (t.strength && !t.strSch) z.st = t.strength; if (t.krise) z.kr = 1; (je[t.leagueId] = je[t.leagueId] || []).push(z); });
                    for (const lid in je) tables.push({ key: y + '|' + lid, y, lid, rows: je[lid].sort((a, b) => a.rank - b.rank) }); const at = this._amaTabelle(h, y); if (at) tables.push(at); jahrNeu.add(y); }
            });
            B.ergaenzt = [...jahrNeu].sort();
            if (loesch.length) await IDBStore.deleteChampions(loesch);
            if (champs.length || rels.length) await IDBStore.appendSeason(champs, rels);
            if (tables.length) await IDBStore.putSeasonTables(tables);
            if (!gilt()) return B;
            const verlorenNeu = B.verloren.filter(y => !(A.verloren || []).includes(y));
            if (verlorenNeu.length) A.verloren = (A.verloren || []).concat(verlorenNeu);
            if (doppelt.length || B.archiv.length || verlorenNeu.length) { this._archiveDirty = true; this.saveGame(); }
            if (doppelt.length || B.archiv.length || B.ergaenzt.length || verlorenNeu.length) {
                this.log('warn', `Chronik abgeglichen: doppelt gezählt ${doppelt.join(', ') || '–'} · ins Archiv nachgetragen ${B.archiv.join(', ') || '–'} · Datenbank ergänzt ${B.ergaenzt.join(', ') || '–'} · nicht wiederherstellbar ${verlorenNeu.join(', ') || '–'}`);
                if (typeof App !== 'undefined' && App._chronikGeheilt) App._chronikGeheilt(B, verlorenNeu);
            }
            return B;
        }).catch(e => { this.log('error', 'Chronik-Abgleich: ' + e.message); return null; });
    },

    // Kürzt die ältesten Archiv-Chronik-Einträge (champions je Liga + relegation) um ~15 % je Aufruf.
    // Summen (ewige/relStats) bleiben unberührt. Gibt true zurück, solange noch gekürzt werden konnte.
    _trimOldestArchive: function() {
        const A = this.archive;
        if (!A) return false;
        let trimmed = false;
        if (Array.isArray(A.relegation) && A.relegation.length > 0) {
            A.relegation.splice(0, Math.max(1, Math.floor(A.relegation.length * 0.15)));
            trimmed = true;
        }
        if (A.champions) {
            for (const lid in A.champions) {
                const arr = A.champions[lid];
                if (arr && arr.length > 0) { arr.splice(0, Math.max(1, Math.floor(arr.length * 0.15))); trimmed = true; }
            }
        }
        return trimmed;
    },
    
    sanitizeTeam: function(t, ref) {
        if (!ref) return;
        const KEEP = new Set(['leagueId', 'id']);
        Object.keys(ref).forEach(f => { if (!KEEP.has(f)) t[f] = ref[f]; });
    },

    // Namenswechsel mit Termin (game_data team.umbenannt = [{ab:'2026/27', name, thumb?}]): Name (feld='thumb': Wappen) in der
    // Saison mit Startjahr sy. Ohne Eintrag der game_data-Wert; name0/thumb0 = Startwert, den _umbenennungen beim ersten Lauf sichert.
    _nameZurSaison: function(id, sy, feld) {
        feld = feld || 'name';
        const ref = GAME_DATA.teams[id]; if (!ref) return null;
        let n = ref[feld + '0'] || ref[feld];
        for (const u of ref.umbenannt || []) if (u[feld] && sy >= (parseInt(u.ab) || Infinity)) n = u[feld];
        return n;
    },

    // Wendet die Namenswechsel auf die laufende Saison an – auf Engine.teams UND GAME_DATA (die Anzeige liest
    // den Namen an rund 30 Stellen direkt aus GAME_DATA). Der alte Name steht für die Saisons davor als
    // damaliger Name in HISTORIC_NAMES (Archiv, Steckbrief, Suche); eigene Einträge tragen sim:1 und werden
    // je Lauf neu gesetzt, damit ein neues Spiel im selben Tab nicht den Stand des alten erbt.
    _umbenennungen: function() {
        const sy = this.startYear + (this.currentSeasonOffset || 0);
        for (const [id, ref] of Object.entries(GAME_DATA.teams)) {
            if (!ref.umbenannt) continue;
            if (!ref.name0) ref.name0 = ref.name;
            if (!ref.thumb0) ref.thumb0 = ref.thumb;
            ref.name = this._nameZurSaison(id, sy);
            ref.thumb = this._nameZurSaison(id, sy, 'thumb');   // neues Wappen mit dem neuen Namen (Freiberg ab 2026/27)
            if (this.teams[id]) { this.teams[id].name = ref.name; this.teams[id].thumb = ref.thumb; }
            if (typeof HISTORIC_NAMES === 'undefined') continue;
            const L = (HISTORIC_NAMES[id] || []).filter(e => !e.sim);
            let alt = ref.name0, von = null;
            for (const u of ref.umbenannt) {
                const ab = parseInt(u.ab) || Infinity;
                if (sy >= ab) L.push({ ...(von ? { from: von } : {}), to: (ab - 1) + '/' + String(ab % 100).padStart(2, '0'), name: alt, sim: 1 });
                alt = u.name; von = u.ab;
            }
            HISTORIC_NAMES[id] = L;
        }
    },

    loadGame: function() {
        this._archivLaeuft = null; this._saveBild = null; this._resC = null;   // offene Schreibvorgänge gehören zum vorher geladenen Stand
        const d = localStorage.getItem('ba_save_v66');
        if(!d) return false;
        try {
            const s = JSON.parse(this._decodeSave(d));
            // Kennung uebernehmen. Ein Save ohne sid ist von vor v0.8.131 - er bekommt eine frische
            // Kennung und beansprucht dabei EINMALIG die vorhandenen Zeilen ohne Kennung (idbLegacy),
            // denn es gab bis dahin nur einen Spielstand. Ab dem naechsten Speichern steht beides drin.
            this.saveId = s.sid || this._newSaveId();
            this.idbLegacy = s.sid ? !!s.lg : true;
            this._applyIdbScope();
            this.currentSeasonOffset = s.y || 0; this.currentMatchday = s.m || 0; this.teams = s.t; this.seasonResults = s.r || this._resLesen(s) || []; this.pokal = s.p || null; this.amateurpokal = s.ap || null; this.relegation = s.rl || null; this.friendlies = s.f || []; this.kalV = s.kv || 0;
            // history[] + Archiv aus eigenem Key ba_arch_v66 ({h, ar}). Migration: Altsave hatte h/ar im Haupt-Save
            // → dann _archiveDirty → wandert beim nächsten Speichern in ba_arch_v66. Backfill erst NACH leagues-Aufbau.
            this._archiveDirty = false;
            let arc = null;
            const ad = localStorage.getItem('ba_arch_v66');
            if (ad != null) { try { arc = JSON.parse(this._decodeSave(ad)) || null; } catch(eA) { arc = null; } }
            if (arc) { this.history = arc.h || []; this.archive = arc.ar || null; }
            else { // Migration aus altem Single-Key-Format (h/ar lagen im Haupt-Save)
                this.history = s.h || [];
                this.archive = s.ar || null;
                if (s.h || s.ar) this._archiveDirty = true;
            }
            this.seasonSeed = s.sd != null ? s.sd : null; // fester Spielplan-Seed (Altsave: null → einmal neu erzeugt)
            // Transiente Saison-/Transitionsdaten zurücksetzen (für Import ohne Reload sauber)
            this.migrations = []; this.relegationResults = []; this.matchdayResults = []; this.leagueStats = {};
            // Action-Modus: laufenden Spieltag fortsetzen; matchdayResults aus den bereits gespielten Tagen rekonstruieren
            this.actionState = s.as || null;
            this.actionLive = null;
            if (this.actionState && this.actionState.days) {
                this.matchdayResults = [].concat(...this.actionState.days.filter(d => d.played).map(d => d.results || []));
                this.actionState.days.forEach(d => { if (d.conf && !d.played) { delete d.live; d.conf = true; } });   // nicht mit „Fertig“ beendete Konferenz zählt nicht
                const hz = this.actionState.days.find(d => d.phase === 'HZ'); // depth 3: laufende Halbzeit wiederherstellen
                if (hz) this.actionLive = hz.ko ? { koTag: true, stage: hz.stage, live: hz.live } : hz.pokalRound != null
                    ? { pokal:true, round: hz.pokalRound, stage: hz.stage, live: hz.plive }
                    : (hz.live || null);
            }
            const fromLean = arr => (arr||[]).map(mh => ({ md: mh.md, ...(mh.k ? { k: 1, a: mh.d } : {}), results: mh.r.map(x => ({ leagueId: x.l, home: x.h, away: x.a, score1: x.s1, score2: x.s2, ...(x.m ? { md: x.m } : {}), ...(x.n ? { nh: 1 } : {}) })) }));
            this.matchdayHistory = fromLean(s.dh);
            // BACKFILL Altsave (vor v0.8.71): ligalose Vereine waren gar nicht Teil des Saves, weil sie nicht
            // im State existierten. Fehlende GAME_DATA-Vereine nachziehen – ligalos bleibt ligalos, ein sonst
            // fehlender Ligaverein landet zurück in seiner Startliga (wie die Orphan-Auto-Heilung).
            Object.entries(GAME_DATA.teams).forEach(([id, ref]) => {
                if (this.teams[id]) return;
                this.teams[id] = { id: id, leagueId: ref.leagueId || null };
            });
            // Gegenstück zum Backfill: Vereine, die es in GAME_DATA nicht mehr gibt, aus dem Save
            // werfen. sanitizeTeam steigt bei fehlendem ref sofort aus – der Verein behielte nur,
            // was im Save stand (leagueId, rank, stats), also KEINEN Namen und KEINE regions.
            // Anlass war das Pinneberg-Dublett (ligalos), dann die Rot-Weiss-Darmstadt-Dublette
            // (v0.8.120, MIT Liga 5-3): dort baut findTarget searchRegions = [...regions, name]
            // zu [undefined] und wirft – und weil calcZones die ganze Pyramide durchrechnet, riss
            // dieser eine Verein JEDE Ligatabelle und den Saisonwechsel mit.
            // Beide Fälle waren Dublettenauflösungen, kein Datenverlust – aber nicht mehr still:
            // ein Verein mit Liga wird geloggt, damit die Streichung im Debug-Log nachlesbar ist.
            Object.keys(this.teams).forEach(id => {
                if (GAME_DATA.teams[id]) return;
                const ghostLid = this.teams[id].leagueId;
                delete this.teams[id];
                if (ghostLid) this.log('warn', `Verein ${id} steht nicht mehr in game_data (war ${ghostLid}) – aus dem Spielstand entfernt`);
            });
            Object.values(this.teams).forEach(t => this.sanitizeTeam(t, GAME_DATA.teams[t.id]));
            this._umbenennungen();    // Namenswechsel bis zur geladenen Saison (auch für Spielstände von vor dem Eintrag)
            this._vereinIdx = null;   // Vereine nachgetragen/entfernt: Verzeichnis für _hoehereMannschaften verwerfen
            this.leagues = JSON.parse(JSON.stringify(GAME_DATA.leagues));
            Object.values(this.teams).forEach(t => this._seedStrength(t));   // Nachzügler aus dem Backfill
            this.history.forEach(h => {
                Object.entries(h.teams).forEach(([id, tv]) => {
                    let t;
                    if (Array.isArray(tv)) {
                        // Kompaktformat: [leagueId, rank, w, d, l, gf, ga, Stärke (ab v0.8.251), 1 = Krise (ab v0.8.262)]
                        t = { leagueId: tv[0], rank: tv[1], stats: { p: tv[2]+tv[3]+tv[4], w: tv[2], d: tv[3], l: tv[4], gf: tv[5], ga: tv[6], pts: tv[2]*3+tv[3], awayGf: 0 } };
                        if (tv[7]) t.strength = tv[7];
                        if (tv[8]) t.krise = 1;
                        h.teams[id] = t;
                    } else { t = tv; }
                    t.id = id;
                    t.prevSeasonBadge = t.psb || null; delete t.psb;
                    const ref = GAME_DATA.teams[id];
                    if (ref) {
                        const hy = parseInt(h.year) || 0;
                        t.name  = ref.umbenannt ? this._nameZurSaison(id, hy) : ref.name;
                        t.thumb = ref.umbenannt ? this._nameZurSaison(id, hy, 'thumb') : ref.thumb;
                    }
                    if (t.strength == null && t.leagueId && this.leagues[t.leagueId]) {
                        t.strength = Math.min(99, Math.round(109 - (this.leagues[t.leagueId].level * 10)));
                        t.strSch = 1;   // nur geschätzt: nie speichern, nicht in den Stärkeverlauf
                    }
                });
                if (h.mdH && !h.matchdayHistory) h.matchdayHistory = fromLean(h.mdH);
                if (h.amateurpokal) h.amateurpokal = this._fatAmateur(h.amateurpokal);
            });
            // Altsave ohne Archiv → einmalig aus (rehydrierter) history seeden (leagues stehen jetzt)
            if (!this.archive) { this.archive = this._rebuildArchiveFromHistory(); this._archiveDirty = true; }
            this._histAbzuege();
            if (this._capArchiveChronik()) this._archiveDirty = true; // Riesen-Chronik begrenzen → ggf. neu schreiben
            this.loadVerbandspokalPlan();
            // auch hier, nicht nur in init: der Import (App.importGameState) ruft nur loadGame – Guard records.nrBf verhindert Doppelzählung
            this._apNachrueckBackfill();
            this._recDoppelHeilung();
            return true;
        } catch(e) { return false; }
    }
};