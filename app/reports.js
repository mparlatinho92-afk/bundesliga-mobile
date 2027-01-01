// app/reports.js – Spieltags-Schlagzeilen + "Spiel des Tages"-Auswahl.
// Textbausteine: data_reports.js (window.REPORTS). Läuft rein clientseitig, kein Modell zur Laufzeit.
// Aufgerufen aus app/league.js (dayResults-Render).
Object.assign(App, {

    // ------------------------------------------------------------------------
    // A) Schlagzeile pro Spiel
    // ------------------------------------------------------------------------

    // Ergebnis-Record {home,away,score1,score2} + byName(Name→Team) → Schlagzeilen-Kategorie.
    // Priorität: ueberraschung > spitzenspiel/kellerduell > kanter > deutlich > knapp > remis_*
    _reportCategory: function(r, byName) {
        const h = byName[r.home], a = byName[r.away];
        const s1 = r.score1, s2 = r.score2, diff = Math.abs(s1 - s2), draw = s1 === s2;
        const size = Object.keys(byName).length || 18;
        const hR = h && h.rank, aR = a && a.rank;
        const hS = (h && h.strength) || 0, aS = (a && a.strength) || 0;
        // Überraschung: klarer Favorit verliert (nur bei Sieger + bekannten Stärken)
        if (!draw && hS && aS) {
            const winS = s1 > s2 ? hS : aS, loseS = s1 > s2 ? aS : hS;
            if (loseS - winS >= 10) return 'ueberraschung';
        }
        // Tabellen-Kontext nur bei gesetzten Rängen (nach sortTables) – nicht an Spieltag 1: vor dem Spiel hatten
        // alle 0 Punkte, die Ränge wären nur die Startreihenfolge (Nutzer: „wenn alle 0 haben, ist das sinnlos")
        if (typeof hR === 'number' && typeof aR === 'number' && !(r.md <= 1)) {
            if (hR <= 3 && aR <= 3) return 'spitzenspiel';
            if (hR >= size - 2 && aR >= size - 2) return 'kellerduell';
        }
        if (draw) return s1 === 0 ? 'remis_torlos' : 'remis_torreich';
        if (diff >= 4) return 'kantersieg';
        if (diff >= 2) return 'deutlich';
        return 'knapp';
    },

    // Deterministischer Seed pro Spiel → Reload zeigt dieselbe Schlagzeile.
    _reportSeed: function(r) {
        const s = r.home + '|' + r.away + '|' + r.score1 + '|' + r.score2;
        let h = 0;
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
        return Math.abs(h);
    },

    // Ergebnis-Record → fertige Schlagzeile ('' wenn kein Corpus / keine passende Zeile).
    // reasonKey (optional, nur Spiel des Tages): bevorzugt die anlassbezogene Kontext-Bank
    // (Paket 2, window.REPORTS_CONTEXT[key].win|draw); leere Bank → Score-Schlagzeile (Paket 1).
    // Slot-Vertrag siehe data_reports.js: {score} bei Sieg aus Siegersicht, bei Remis Heimsicht.
    _matchHeadline: function(r, byName, reasonKey, slots) {
        const draw = r.score1 === r.score2;
        // Paket 9: Historien-Anlass mit eigenen Slots ({verein} = Team mit der Eigenschaft)
        if (reasonKey && window.REPORTS_HIST && window.REPORTS_HIST[reasonKey]) {
            const B = window.REPORTS_HIST[reasonKey], sieger = r.score1 > r.score2 ? r.home : r.away;
            slots = slots || {};
            const pool = draw ? B.draw : slots.verein ? (sieger === slots.verein ? B.win_v : B.win_g) : B.win;
            if (pool && pool.length) return this._histFill(this._fillSlots(pool[this._reportSeed(r) % pool.length], r), slots);
        }
        // Paket 2: Kontext-Schlagzeile bevorzugen, wenn Bank für diesen Anlass gefüllt ist
        if (reasonKey && window.REPORTS_CONTEXT && window.REPORTS_CONTEXT[reasonKey]) {
            const cpool = window.REPORTS_CONTEXT[reasonKey][draw ? 'draw' : 'win'] || [];
            if (cpool.length) return this._fillSlots(cpool[this._reportSeed(r) % cpool.length], r);
        }
        // Paket 1: score-basierte Schlagzeile
        if (!window.REPORTS) return '';
        const cat = this._reportCategory(r, byName);
        const winnerSlot = /\{sieger\}|\{verlierer\}/;
        let lines = window.REPORTS[cat] || [];
        // Remis/Spitzen-/Kellerduell mischen Sieger- und Remis-Zeilen → passend filtern:
        if (draw) lines = lines.filter(l => !winnerSlot.test(l));           // Remis: keine Sieger-Zeilen
        else if (cat === 'spitzenspiel' || cat === 'kellerduell')
            lines = lines.filter(l => winnerSlot.test(l));                  // Sieg: nur Sieger-Zeilen
        if (!lines.length) return '';
        return this._fillSlots(lines[this._reportSeed(r) % lines.length], r);
    },

    // ------------------------------------------------------------------------
    // B) Spiel des Tages: interessantestes Spiel eines Spieltags (pro Liga)
    //    Gewichteter Score aus 6 Signalen; höchster gewinnt. Gewichte zentral justierbar.
    // ------------------------------------------------------------------------
    _REPORT_W: {
        derbyTop: 38, derbyMid: 30, derbyLow: 22,   // liga-relativ skaliert (Level-abhängig gedeckelt)
        tradBoth: 42, tradOne: 14,                  // Traditionsduell (ewige Tabelle) – Gigantenduell soll oben stehen
        topBoth: 30, botBoth: 28, euBoth: 18,       // Einsatz-Zonen (Titel/Aufstieg · Abstieg · Europa/Verfolger)
        adjacent: 12, nearby: 6,                    // direktes Rangduell (10.↔11.)
        formHot: 8, formHotBoth: 6, formCold: 7,    // Form der letzten 5
        surpriseBig: 12, surpriseMid: 6,            // Über-/Unterperformer vs. Vorsaison (startRank)
        // Historie (Paket 9, _histSignals): nach Gefühl unter Gigantenduell/Derby, ein langes Wiedersehen kann ein
        // Mittelfeldspiel aber nach vorn holen. Min/Max = linear über die Jahre bzw. Saisons
        histWieder: 12, histWiederMax: 30,          // erstes Ligaduell nach >= 10 Jahren (bis 40 Jahre)
        histErst: 16,                               // erstes Ligaduell überhaupt (beide >= 15 erfasste Saisons)
        histDauer: 8, histDauerMax: 18,             // >= 25 gemeinsame Saisons (bis 50)
        histRueck: 10, histRueckMax: 24,            // Rückkehrer: erste Saison nach >= 10 Jahren in dieser Liga (bis 30)
        histExM: 16, histExMBig: 20,                // Ex-Meister einer Liga >= 2 (>= 3) Ebenen höher
        histRekord: 10,                             // Rekordmeister dieser Liga (>= 3 Titel, allein vorn)
        histRevanche: 9, histRevancheBig: 14,       // Hinspiel mit >= 3 (>= 5) Toren Unterschied verloren
        cupKlasse: 12, cupKlasseMax: 24,            // nur Pokal: Klassenunterschied ab zwei Ebenen
        cupTitel: 16, cupBl: 18                     // nur Pokal: Titelverteidiger, zwei Bundesligisten
    },

    // Derby = reine Luftlinie, Maßstab ist die eigene Liga (Nutzer 31.12.2026): höchstens ein Viertel des mittleren Abstands
    // zweier Vereine der Liga (Bundesliga rund 75 km, Ebene 6 rund 11 km), in Stadtligen mindestens 3 km. → Nähe 0..1 oder null
    _DERBY_ANTEIL: 0.25, _DERBY_MIN_KM: 3,
    _derbyNaehe: function(h, a, geoMed) {
        if (!(geoMed > 0)) return null;
        const d = Engine._distKm(h, a), max = Math.max(geoMed * this._DERBY_ANTEIL, this._DERBY_MIN_KM);
        return isFinite(d) && d <= max ? 1 - d / max : null;
    },

    // Median-Paarabstand aller Vereine der Liga (km) → Maßstab fürs liga-relative Derby.
    // In dichten Amateurligen ist der Median klein → nur echte Ortsderbys stechen heraus.
    _leagueGeoMedian: function(teams) {
        const pts = teams.filter(t => t.lat != null && t.lon != null && !(t.lat === 0 && t.lon === 0));
        const ds = [];
        for (let i = 0; i < pts.length; i++)
            for (let j = i + 1; j < pts.length; j++) {
                const d = Engine._distKm(pts[i], pts[j]);
                if (isFinite(d)) ds.push(d);
            }
        if (!ds.length) return 0;
        ds.sort((a, b) => a - b);
        return ds[Math.floor(ds.length / 2)] || 0;
    },

    // Form (letzte 5, aktueller Spieltag ausgeklammert) je Team aus seasonResults der Liga.
    _reportFormMap: function(lid, teams) {
        const acc = {}; teams.forEach(t => acc[t.id] = []);
        const res = (gf, ga) => gf > ga ? 'W' : gf < ga ? 'L' : 'D';
        (Engine.seasonResults || []).forEach(r => {
            if (r.lid !== lid) return;
            if (acc[r.hId]) acc[r.hId].push(res(r.s1, r.s2));
            if (acc[r.aId]) acc[r.aId].push(res(r.s2, r.s1));
        });
        const m = {}; teams.forEach(t => m[t.id] = acc[t.id].slice(0, -1).slice(-5));
        return m;
    },

    // Scoring-Kontext einer Liga (einmal bauen, für alle Spiele des Spieltags).
    // leer = die Tabelle VOR dem Spiel war leer (Vorschau Spieltag 1, Ergebnisse Spieltag 1): dann keine Tabellen-Signale
    _sdtCtx: function(teams, lid, leer) {
        const ewige = (Engine.archive && Engine.archive.ewige && Engine.archive.ewige[lid]) || {};
        return {
            leer: !!leer,
            size: teams.length,
            level: (Engine.leagues[lid] || {}).level || 99,
            zones: (this.zonesCache || (this.zonesCache = Engine.calcZones()))[lid] || {},
            geoMed: this._leagueGeoMedian(teams),
            tradTop: new Set(Object.entries(ewige).sort((a, b) => (b[1].pts || 0) - (a[1].pts || 0)).slice(0, 5).map(e => e[0])),
            form: this._reportFormMap(lid, teams),
            lid, hist: this._histIndex(), curY: (Engine.startYear || 2025) + (Engine.currentSeasonOffset || 0)
        };
    },

    // Interessantheit zweier Teams → {score, reason}. reason = stärkstes Einzelsignal (offenbart die Auswahl).
    // Nutzt nur Vor-Spiel-Daten (Rang/Stärke/Koord/Form/Tradition) → funktioniert auch für die Vorschau.
    _matchInterest: function(h, a, ctx) {
        if (!h || !a) return { score: 0, reason: '' };
        const W = this._REPORT_W, z = ctx.zones || {}, size = ctx.size, lvl = ctx.level;
        const rH = h.rank, rA = a.rank;
        const parts = []; // {pts, label, key} – key = stabile Bank-ID (Paket 2/3), label = Anzeige
        // 1. Derby (liga-relativ): nur ungewöhnlich nah für DIESE Liga zählt
        const nah = this._derbyNaehe(h, a, ctx.geoMed);
        if (nah !== null) {
            const d = Engine._distKm(h, a), wMax = lvl >= 6 ? W.derbyLow : lvl >= 4 ? W.derbyMid : W.derbyTop;
            parts.push({ pts: wMax * (0.6 + 0.4 * nah), key: 'derby', label: d < 15 ? 'Stadtderby' : d < 40 ? 'Derby' : 'Regionalduell' });
        }
        // 2. Traditionsduell (ewige Tabelle)
        const tH = ctx.tradTop.has(h.id), tA = ctx.tradTop.has(a.id);
        if (tH && tA) parts.push({ pts: W.tradBoth, key: 'tradition', label: 'Traditionsduell' });
        else if (tH || tA) parts.push({ pts: W.tradOne, key: 'tradition', label: 'Traditionsklub' });
        // 3. Einsatz-Duell (Zonen + Rangnähe) – nicht bei leerer Tabelle (Ränge = Startreihenfolge)
        if (!ctx.leer && typeof rH === 'number' && typeof rA === 'number') {
            const revH = size - rH + 1, revA = size - rA + 1;
            let topH, topA, euH, euA;
            if (lvl === 1) {
                topH = rH <= 4; topA = rA <= 4;                        // CL-Ränge (Titelrennen)
                euH = rH >= 4 && rH <= 7; euA = rA >= 4 && rA <= 7;    // Kampf um Europa (Plätze 4–6/7)
            } else {
                const up = Math.max((z.fixUp || 0) + (z.varUp || 0), 2);
                topH = rH <= up; topA = rA <= up;                      // Aufstiegs-/Titelrennen
                euH = rH > up && rH <= up + 3; euA = rA > up && rA <= up + 3; // Aufstiegsverfolger
            }
            const down = Math.max((z.fixDown || 0) + (z.varDown || 0), 2);
            const botH = revH <= down, botA = revA <= down;
            if (topH && topA) parts.push({ pts: W.topBoth, key: 'topduell', label: lvl === 1 ? 'Spitzenspiel' : 'Aufstiegsduell' });
            else if (botH && botA) parts.push({ pts: W.botBoth, key: 'abstiegskrimi', label: 'Abstiegskrimi' });
            else if (euH && euA) parts.push({ pts: W.euBoth, key: 'europa', label: lvl === 1 ? 'Kampf um Europa' : 'Aufstiegsrennen' });
            const gap = Math.abs(rH - rA);
            if (gap <= 1) parts.push({ pts: W.adjacent, key: 'rangduell', label: `Duell um Platz ${Math.min(rH, rA)}` });
            else if (gap <= 3) parts.push({ pts: W.nearby, key: 'rangduell', label: 'Tabellennachbarn' });
        }
        // 4. Form (letzte 5)
        const fH = ctx.form[h.id] || [], fA = ctx.form[a.id] || [];
        const cnt = (f, x) => f.reduce((n, v) => n + (v === x), 0);
        const hotH = cnt(fH, 'W') >= 4, hotA = cnt(fA, 'W') >= 4;
        if (hotH && hotA) parts.push({ pts: W.formHot * 2 + W.formHotBoth, key: 'formstark', label: 'Topform-Duell' });
        else if (hotH || hotA) parts.push({ pts: W.formHot, key: 'formstark', label: 'Team in Topform' });
        if (cnt(fH, 'L') >= 4 || cnt(fA, 'L') >= 4) parts.push({ pts: W.formCold, key: 'formkrise', label: 'Team in der Krise' });
        // 5. Vorsaison-Überraschung (Rang vs. startRank; deckt Auf-/Absteiger mit ab)
        const surp = t => {
            if (ctx.leer || t.startRank == null || t.rank == null) return 0;
            const d = Math.abs(t.startRank - t.rank);
            return d >= 6 ? W.surpriseBig : d >= 4 ? W.surpriseMid : 0;
        };
        const spH = surp(h), spA = surp(a);
        if (spH) parts.push({ pts: spH, key: 'ueberraschung', label: 'Überraschungsteam' });
        if (spA) parts.push({ pts: spA, key: 'ueberraschung', label: 'Überraschungsteam' });
        // 6. Historie (Paket 9): gemeinsame Ligasaisons, Rückkehr, Ex-Meister, Rekordmeister, Hinspiel
        //    Wiedersehen und erstes Ligaduell nur, wenn die Partie ein Derby ist – sonst belanglos (Nutzer, Fix-Liste)
        this._histSignals(h, a, ctx).forEach(p => { if (nah !== null || (p.key !== 'wiedersehen' && p.key !== 'erstduell')) parts.push(p); });

        const score = parts.reduce((s, p) => s + p.pts, 0);
        const top = parts.length ? parts.slice().sort((x, y) => y.pts - x.pts)[0] : null;
        return { score, reason: top ? top.label : 'Topspiel', reasonKey: top ? top.key : '', slots: (top && top.slots) || null };
    },

    // Aus Paaren [{key,h,a}] das interessanteste wählen → {key, reason, reasonKey}. Tiebreak: Gesamtstärke.
    _sdtPick: function(pairs, ctx) {
        let best = null, bestStr = -1;
        pairs.forEach(p => {
            if (!p.h || !p.a) return;
            const r = this._matchInterest(p.h, p.a, ctx);
            const str = (p.h.strength || 0) + (p.a.strength || 0);
            if (!best || r.score > best.score || (r.score === best.score && str > bestStr)) { best = { key: p.key, reason: r.reason, reasonKey: r.reasonKey, score: r.score, slots: r.slots }; bestStr = str; }
        });
        return best ? { key: best.key, reason: best.reason, reasonKey: best.reasonKey, slots: best.slots }
                    : { key: (pairs[0] && pairs[0].key) || '', reason: '', reasonKey: '' };
    },

    // Spiel des Tages der gespielten Ergebnisse → {key:'home|away', reason, reasonKey}.
    // md = Spieltag der Liga (optional); an Spieltag 1 war die Tabelle vor dem Spiel leer
    _spielDesTages: function(dayResults, byName, lid, md) {
        if (!dayResults || !dayResults.length) return { key: '', reason: '', reasonKey: '' };
        const ctx = this._sdtCtx(Object.values(byName), lid, md <= 1);
        return this._sdtPick(dayResults.map(r => ({ key: r.home + '|' + r.away, h: byName[r.home], a: byName[r.away] })), ctx);
    },

    // Spiel des Tages der Vorschau (noch nicht gespielt) → {key:'hId|aId', reason, reasonKey}. Teams via byId, Matches mit hId/aId.
    _spielDesTagesPrev: function(matches, byId, lid) {
        if (!matches || !matches.length) return { key: '', reason: '', reasonKey: '' };
        // Vorschau: Tabelle leer, solange in der Liga noch niemand gespielt hat
        const ctx = this._sdtCtx(Object.values(byId), lid, Object.values(byId).every(t => !(t.stats && t.stats.p)));
        return this._sdtPick(matches.map(m => ({ key: m.hId + '|' + m.aId, h: byId[m.hId], a: byId[m.aId] })), ctx);
    },

    // ------------------------------------------------------------------------
    // C) Kontext-Schlagzeilen (Paket 2) + Vorschau-Anrisse (Paket 3)
    //    Beide über reasonKey; leere Bank → Fallback (Score-Schlagzeile bzw. reason-Label).
    // ------------------------------------------------------------------------

    // Slots {heim}{gast}{sieger}{verlierer}{score} füllen ({score}/Sieger aus Siegersicht).
    _fillSlots: function(line, r) {
        const homeWin = r.score1 > r.score2;
        const sieger = homeWin ? r.home : r.away;
        const verlierer = homeWin ? r.away : r.home;
        const score = homeWin ? (r.score1 + ':' + r.score2) : (r.score2 + ':' + r.score1);
        return line.replace(/\{heim\}/g, r.home).replace(/\{gast\}/g, r.away)
                   .replace(/\{sieger\}/g, sieger).replace(/\{verlierer\}/g, verlierer)
                   .replace(/\{score\}/g, score);
    },

    // Vorschau-Anriss (Paket 3): ein Fable-Satz zum Anlass. Nur {heim}/{gast} (kein Ergebnis).
    // seedStr stabilisiert die Wahl vor dem Spiel. '' → Aufrufer zeigt Fallback ("Spiel des Tages · {reason}").
    _previewTeaser: function(reasonKey, heim, gast, seedStr, slots) {
        const hp = window.REPORTS_HIST_PREVIEW && window.REPORTS_HIST_PREVIEW[reasonKey];
        if (hp && hp.length) slots = slots || {};
        const pool = (hp && hp.length ? hp : (window.REPORTS_PREVIEW && window.REPORTS_PREVIEW[reasonKey])) || [];
        if (!pool.length) return '';
        let s = seedStr || (heim + '|' + gast), hash = 0;
        for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) | 0;
        const line = pool[Math.abs(hash) % pool.length].replace(/\{heim\}/g, heim).replace(/\{gast\}/g, gast);
        return slots ? this._histFill(line, slots) : line;
    },

    // ------------------------------------------------------------------------
    // C2) Historie-Signale (Paket 9, Texte: Erstbefüllung durch Opus, nicht Fable)
    //     Quelle: ALLE Abschlusstabellen – echte Historie (HistExt) + gespielte Saisons (IndexedDB +
    //     noch nicht geschriebene _idbPending). Eine direkte Bilanz gibt es bewusst nicht (Nutzer:
    //     Paar-Bilanzen wüchsen über 500 Saisons auf mehrere MB); gezählt wird, wer wann in DERSELBEN
    //     Liga (und Staffel) stand.
    // ------------------------------------------------------------------------

    // Saisonjahr (Startjahr) → "1987/88", Jahrtausendsaison "1999/2000" wie im ganzen Spiel
    _histSaison: function(y) { return y + '/' + (y === 1999 ? '2000' : String((y + 1) % 100).padStart(2, '0')); },

    // Liga-Familie: historische Liga → heutige Liga (eindeutiger Nachfolger), sonst sie selbst
    _histFam: function(lid) { return (typeof HistExt !== 'undefined' && HistExt.ligaNachfolger(lid)) || lid; },
    _histLiga: function(lid) {
        const L = (typeof HIST_EXT !== 'undefined' && HIST_EXT.ligen && HIST_EXT.ligen[lid]) || null;
        if (L) return { name: L.name, level: L.level };
        const G = (Engine.leagues && Engine.leagues[lid]) || {};
        return { name: (this._leagueName ? this._leagueName(lid) : G.name) || lid, level: G.level || 99 };
    },

    // Index (synchron lesbar, asynchron gebaut). Gültig je Spielstand + Saison + HistExt-Version; während eines
    // Neubaus nach Saisonwechsel bleibt der alte Index desselben Spielstands in Gebrauch (eine Saison fehlt dann kurz).
    _histIdx: null, _histIdxBusy: false,
    _histIndex: function() {
        const sid = String(Engine.saveId || ''), stamp = sid + '|' + (Engine.currentSeasonOffset || 0) + '|' + ((typeof HistExt !== 'undefined' && HistExt.version()) || '') + '|' + (this._histV || 0);   // _histV: nach einem Import neu bauen
        const alt = this._histIdx && this._histIdx.sid === sid ? this._histIdx : null;
        if (alt && alt.stamp === stamp) return alt;
        if (this._histIdxBusy || typeof IDBStore === 'undefined' || !IDBStore.scanSeasonTables) return alt;
        this._histIdxBusy = true;
        const tabs = [], seen = {}, RM = typeof HistExt !== 'undefined' ? HistExt.remap() : {};
        const add = t => { if (!t || !t.rows || !t.lid || seen[t.y + '|' + t.lid]) return; seen[t.y + '|' + t.lid] = 1; tabs.push(t); };
        IDBStore.scanSeasonTables(add, true).then(() => {
            ((Engine._idbPending && Engine._idbPending.tables) || []).forEach(add);
            // Nach einem Import fehlen der Datenbank die gespielten Saisons – die letzten 50 stehen im Spielstand selbst
            (Engine.history || []).forEach(h => {
                const L = {};
                Object.entries(h.teams || {}).forEach(([id, t]) => { const a = Array.isArray(t), l = a ? t[0] : t.leagueId; if (l) (L[l] = L[l] || []).push({ id, rank: a ? t[1] : t.rank }); });
                Object.keys(L).forEach(l => add({ y: h.year, lid: l, rows: L[l] }));
            });
            this._histIdx = this._histIndexBuild(tabs, RM, sid, stamp);
        }).catch(() => {}).then(() => { this._histIdxBusy = false; });
        return alt;
    },

    // tabs → { ty[i] Startjahr, tl[i] lid, team: {id: [i*16+staffel]} sortiert, champ: {fam: {id: [y]}}, titel: {id: [{lid,y}]} }
    _histIndexBuild: function(tabs, RM, sid, stamp) {
        const ty = [], tl = [], team = {}, champ = {}, titel = {};
        tabs.forEach(t => {
            const y = parseInt(t.y); if (!y) return;
            const i = ty.length, fam = this._histFam(t.lid), gi = {};
            ty.push(y); tl.push(t.lid);
            t.rows.forEach(r => {
                if (!r || !r.id || r.zg) return;
                const id = RM[r.id] || r.id, g = r.g != null ? String(r.g) : '';
                if (gi[g] == null) gi[g] = Math.min(Object.keys(gi).length, 15);
                (team[id] = team[id] || []).push(i * 16 + gi[g]);
                if (r.rank === 1 && !t.vr) {
                    ((champ[fam] = champ[fam] || {})[id] = champ[fam][id] || []).push(y);
                    (titel[id] = titel[id] || []).push({ lid: t.lid, y });
                }
            });
        });
        Object.values(team).forEach(a => a.sort((x, y) => x - y));
        // luecke = jüngstes Jahr ganz ohne Tabelle (Import: ältere gespielte Saisons fehlen) – was davor war, belegt kein „seit“
        const da = new Set(ty), bis = Math.max(0, ...da), ab = Math.min(...da);
        let luecke = 0;
        for (let y = bis; y > ab; y--) if (!da.has(y)) { luecke = y; break; }
        return { sid, stamp, ty, tl, team, champ, titel, luecke };
    },

    // Ex-Meister einer Liga der Ebenen 1–2, mindestens zwei Ebenen höher als lvl (die höchste, davon der jüngste Titel vor curY)
    _histExMeister: function(id, lvl, curY, X) {
        let best = null;
        (X.titel[id] || []).forEach(c => {
            const L = this._histLiga(c.lid);
            if (c.y < curY && L.level <= 2 && lvl - L.level >= 2 && (!best || L.level < best.level || (L.level === best.level && c.y > best.y))) best = { level: L.level, name: L.name, y: c.y };
        });
        return best;
    },

    // Gemeinsame Ligasaisons zweier Vereine (gleiche Tabelle + Staffel) vor curY → { n, last, belegt }. belegt = „zuletzt {last}“ ist
    // nachweisbar: keine Datenlücke danach und beide Vereine in den echten Jahren dazwischen zu mindestens 80 % mit Tabelle
    // (untere Ligen vor 2001 lückenhaft). Über 100 Jahre sind möglich, solange die gespielten Saisons vorliegen
    _histGemeinsam: function(id1, id2, curY, X) {
        const A1 = X.team[id1] || [], A2 = X.team[id2] || [];
        let n = 0, last = 0;
        for (let i = 0, j = 0; i < A1.length && j < A2.length;) {
            if (A1[i] === A2[j]) { const y = X.ty[A1[i] >> 4]; if (y < curY) { n++; if (y > last) last = y; } i++; j++; }
            else if (A1[i] < A2[j]) i++; else j++;
        }
        const echt = Math.min(Engine.startYear || 2025, curY) - 1 - last;
        const deckt = A => echt <= 0 || new Set(A.map(k => X.ty[k >> 4]).filter(y => y > last && y <= last + echt)).size >= echt * 0.8;
        return { n, last, belegt: n > 0 && last > (X.luecke || 0) && deckt(A1) && deckt(A2) };
    },

    // Signale für eine Paarung → [{pts, key, label, slots}] (leer ohne Index)
    _histSignals: function(h, a, ctx) {
        const X = ctx.hist, W = this._REPORT_W, out = [];
        if (!X || !h || !a || !ctx.lid) return out;
        const curY = ctx.curY, fam = this._histFam(ctx.lid);
        const nm = t => t.name || (GAME_DATA.teams[t.id] || {}).name || t.id;
        const A1 = X.team[h.id] || [], A2 = X.team[a.id] || [];
        const lin = (v, lo, hi, a0, a1) => a0 + (a1 - a0) * Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
        const lk = X.luecke || 0, { n, last, belegt } = this._histGemeinsam(h.id, a.id, curY, X);
        if (n && belegt && curY - last >= 10) {
            const g = curY - last;
            out.push({ pts: lin(g, 10, 40, W.histWieder, W.histWiederMax), key: 'wiedersehen', label: `Wiedersehen nach ${g} Jahren`, slots: { jahre: g, seit: this._histSaison(last) } });
        } else if (!n && !lk && A1.length >= 15 && A2.length >= 15) {
            // erstes Jahr, für das BEIDE Tabellen haben – davor (vor 1963, unter Ebene 4 vor 2001) weiß der Index nichts
            const erst = A => A.reduce((m, k) => Math.min(m, X.ty[k >> 4]), 9999), von = Math.max(erst(A1), erst(A2));
            out.push({ pts: W.histErst, key: 'erstduell', label: 'Erstes Ligaduell seit ' + von, slots: { von: this._histSaison(von) } });
        }
        if (n + 1 >= 25 && !lk) out.push({ pts: lin(n + 1, 25, 50, W.histDauer, W.histDauerMax), key: 'dauerduell', label: `${n + 1}. gemeinsame Saison`, slots: { n: n + 1 } });
        // Eigenschaften EINES Vereins: {verein} = er, {gegner} = der andere
        const lvl = this._histLiga(ctx.lid).level;
        const champHier = X.champ[fam] || {};
        let rekId = null, rekN = 0, zweit = 0;
        Object.entries(champHier).forEach(([id, ys]) => { if (ys.length > rekN) { zweit = rekN; rekN = ys.length; rekId = id; } else if (ys.length > zweit) zweit = ys.length; });
        [[h, a], [a, h]].forEach(([t, o]) => {
            const base = { verein: nm(t), gegner: nm(o) };
            // Rückkehr: letzte Saison in dieser Liga(-Familie) >= 10 Jahre her
            let lastIn = 0;
            (X.team[t.id] || []).forEach(k => { const y = X.ty[k >> 4]; if (y < curY && y > lastIn && this._histFam(X.tl[k >> 4]) === fam) lastIn = y; });
            if (lastIn > lk && curY - lastIn >= 10) {
                const g = curY - lastIn;
                out.push({ pts: lin(g, 10, 30, W.histRueck, W.histRueckMax), key: 'rueckkehr', label: 'Rückkehrer', slots: Object.assign({ jahre: g, seit: this._histSaison(lastIn) }, base) });
            }
            const best = this._histExMeister(t.id, lvl, curY, X);
            if (best) out.push({ pts: lvl - best.level >= 3 ? W.histExMBig : W.histExM, key: 'exmeister', label: 'Ex-Meister', slots: Object.assign({ liga: best.name, jahr: this._histSaison(best.y) }, base) });
            // Rekordmeister dieser Liga
            if (!lk && t.id === rekId && rekN >= 3 && rekN > zweit) out.push({ pts: W.histRekord, key: 'rekordmeister', label: 'Rekordmeister', slots: Object.assign({ n: rekN }, base) });
        });
        // Revanche: Hinspiel dieser Saison (früher als die Partie selbst) mit >= 3 Toren verloren
        const R = Engine.seasonResults || [];
        const iCur = R.findIndex(r => r.lid === ctx.lid && r.hId === h.id && r.aId === a.id);
        const iRev = R.findIndex(r => r.lid === ctx.lid && r.hId === a.id && r.aId === h.id);
        if (iRev >= 0 && (iCur < 0 || iRev < iCur)) {
            const r = R[iRev], d = r.s1 - r.s2;   // Sicht des damaligen Heimteams (= heute Gast a)
            if (Math.abs(d) >= 3) {
                const [ver, sie, gv, gs] = d > 0 ? [h, a, r.s2, r.s1] : [a, h, r.s1, r.s2];
                out.push({ pts: Math.abs(d) >= 5 ? W.histRevancheBig : W.histRevanche, key: 'revanche', label: 'Revanche', slots: { verein: nm(ver), gegner: nm(sie), hinspiel: gv + ':' + gs } });
            }
        }
        return out;
    },

    // Historien-Slots füllen: {verein}{gegner}{jahre}{seit}{von}{n}{liga}{jahr}{hinspiel}
    _histFill: function(line, s) {
        return line.replace(/\{(verein|gegner|jahre|seit|von|n|liga|jahr|hinspiel)\}/g, (m, k) => s[k] != null ? s[k] : m);
    },

    // ------------------------------------------------------------------------
    // D) Saison-Rückblick (Paket 5): 1–2 Sätze über der Abschlusstabelle einer
    //    vergangenen Saison (History-Fenster + IDB-Archiv). Bank: data_reports.js
    //    (window.REPORTS_SEASON, Ära-Register e63/e71/e83/e95/e10 – Grundregel 3).
    // ------------------------------------------------------------------------

    // Saisonjahr → Ära-Register. Jahre vor 1963 (DDR-Track 1949+) fallen auf e63.
    _seasonEra: function(y) {
        const sy = parseInt(y) || 9999;
        return sy < 1971 ? 'e63' : sy < 1983 ? 'e71' : sy < 1995 ? 'e83' : sy < 2010 ? 'e95' : 'e10';
    },

    // Punktabstand als fertige Dativ-Phrase ("einem Punkt"/"drei Punkten") – nur nach "mit/vor" (Grundregel 5).
    _vspPhrase: function(n) {
        if (n === 1) return 'einem Punkt';
        const w = ['null', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'];
        return (w[n] || n) + ' Punkten';
    },

    // ctx {y,lid,liga,meister,vize,punkte,vsp,absteiger[]} → Rückblick-Text ('' wenn Bank leer).
    // Meister-Kategorie: dominanz (Vorsprung ≥8; 2-Punkte-Ära vor 1995 ≥5) / fotofinish (≤2 bzw. ≤1)
    // / standard. Kategorie-Pool leer → standard derselben Ära (NIE Ära wechseln). Vorsprung 0
    // (Tordifferenz entscheidet) → {vspPhrase}-Zeilen ausgefiltert. Seed aus y|lid → deterministisch.
    _seasonReview: function(ctx) {
        const B = window.REPORTS_SEASON;
        if (!B || !ctx || !ctx.meister) return '';
        const era = this._seasonEra(ctx.y);
        const twoPt = (parseInt(ctx.y) || 9999) < 1995;
        const cat = ctx.vsp >= (twoPt ? 5 : 8) ? 'dominanz' : ctx.vsp <= (twoPt ? 1 : 2) ? 'fotofinish' : 'standard';
        let s = ctx.y + '|' + ctx.lid, h = 0;
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
        const seed = Math.abs(h);
        const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1] : (a[0] || '');
        const fill = l => l.replace(/\{meister\}/g, ctx.meister).replace(/\{vize\}/g, ctx.vize || '')
            .replace(/\{liga\}/g, ctx.liga || 'Liga').replace(/\{saison\}/g, ctx.y)
            .replace(/\{punkte\}/g, ctx.punkte).replace(/\{vspPhrase\}/g, this._vspPhrase(ctx.vsp))
            .replace(/\{absteiger\}/g, list(ctx.absteiger || []));
        const usable = p => (p || []).filter(l => (ctx.vsp !== 0 || !l.includes('{vspPhrase}')) && (ctx.vize || !l.includes('{vize}')));
        let mp = usable(((B.meister && B.meister[cat]) || {})[era]);
        if (!mp.length) mp = usable(((B.meister && B.meister.standard) || {})[era]);
        const parts = [];
        if (mp.length) parts.push(fill(mp[seed % mp.length]));
        // Aufgelöste Liga: keine Abstiegsfloskel („Punktausbeute genügt nicht“), sondern wohin die Vereine gingen
        if (ctx.aufloesung) { parts.push(ctx.aufloesung); return parts.join(' '); }
        const ap = (ctx.absteiger && ctx.absteiger.length) ? ((B.abstieg || {})[era] || []) : [];
        if (ap.length) parts.push(fill(ap[(seed + 7) % ap.length]));
        return parts.join(' ');
    },

    // ------------------------------------------------------------------------
    // E) Pressestimmen (Paket 4): zwei Trainer-Zitate unter dem Spiel des Tages.
    //    Bank: data_reports.js (window.REPORTS_PRESS). Kein Ära-Register (nur Live-Spieltage).
    // ------------------------------------------------------------------------

    // Ergebnis-Record → [{speaker, text}] (0–2 Zitate; leere Pools entfallen ersatzlos).
    // Kategorie score-basiert (Tabellen-Kategorien spitzenspiel/kellerduell → Tordifferenz
    // zurückgemappt). Zitate in Ich-Form, Slot {gegner}; Sieger-/Verlierer-Zitat versetzt
    // geseedet, Remis: Heim+Gast aus 'beide' mit garantiert verschiedenen Zeilen.
    _pressVoices: function(r, byName) {
        const B = window.REPORTS_PRESS;
        if (!B) return [];
        const draw = r.score1 === r.score2, diff = Math.abs(r.score1 - r.score2);
        let cat = this._reportCategory(r, byName);
        if (cat === 'spitzenspiel' || cat === 'kellerduell')
            cat = draw ? (r.score1 === 0 ? 'remis_torlos' : 'remis_torreich')
                       : diff >= 4 ? 'kantersieg' : diff >= 2 ? 'deutlich' : 'knapp';
        const P = B[cat] || {};
        const seed = this._reportSeed(r), out = [];
        const push = (pool, who, opp, idx) => {
            if (pool && pool.length) out.push({ speaker: who, text: pool[idx % pool.length].replace(/\{gegner\}/g, opp) });
        };
        if (draw) {
            const n = (P.beide || []).length;
            let i2 = seed + 13;
            if (n > 1 && (seed % n) === (i2 % n)) i2++;      // nie zweimal dieselbe Zeile (Pool-Länge 13)
            push(P.beide, r.home, r.away, seed);
            push(P.beide, r.away, r.home, i2);
        } else {
            const homeWin = r.score1 > r.score2;
            push(P.sieger, homeWin ? r.home : r.away, homeWin ? r.away : r.home, seed);
            push(P.verlierer, homeWin ? r.away : r.home, homeWin ? r.home : r.away, seed + 13);
        }
        return out;
    },

    // ------------------------------------------------------------------------
    // F) Serien-Texte (Paket 6): bis zu 2 Zeilen (📈 Lauf / 📉 Krise) unter den
    //    Spieltags-Ergebnissen der Live-Ansicht. Bank: data_reports.js
    //    (window.REPORTS_STREAK). Serien zählen nur in der laufenden Saison.
    // ------------------------------------------------------------------------

    // 0..12 als Kardinalzahl-Wort, darüber Ziffer – nur für kasus-invariante Konstruktionen.
    _zahlWort: function(n) {
        const w = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'];
        return w[n] != null ? w[n] : String(n);
    },

    // Laufende Serien einer Liga aus Engine.seasonResults → max. 2 Kandidaten [{type,team,n}].
    // Schwellen: sieg/niederlage ≥4 (Prio n*3), ungeschlagen/sieglos ≥6 (Prio n; nur wenn
    // kein stärkerer Treffer derselben Richtung fürs Team) – Doppelmeldungen ausgeschlossen.
    _streakData: function(lid, teams) {
        const seq = {}; teams.forEach(t => seq[t.id] = []);
        (Engine.seasonResults || []).forEach(r => {
            if (r.lid !== lid) return;
            if (seq[r.hId]) seq[r.hId].push(r.s1 > r.s2 ? 'W' : r.s1 < r.s2 ? 'L' : 'D');
            if (seq[r.aId]) seq[r.aId].push(r.s2 > r.s1 ? 'W' : r.s2 < r.s1 ? 'L' : 'D');
        });
        const out = [];
        teams.forEach(t => {
            const s = seq[t.id]; if (!s || !s.length) return;
            const run = ok => { let n = 0; for (let i = s.length - 1; i >= 0 && ok(s[i]); i--) n++; return n; };
            const win = run(x => x === 'W'), loss = run(x => x === 'L');
            const unb = run(x => x !== 'L'), nowin = run(x => x !== 'W');
            if (win >= 4) out.push({ type: 'sieg', team: t, n: win, prio: win * 3 });
            else if (unb >= 6) out.push({ type: 'ungeschlagen', team: t, n: unb, prio: unb });
            if (loss >= 4) out.push({ type: 'niederlage', team: t, n: loss, prio: loss * 3 });
            else if (nowin >= 6) out.push({ type: 'sieglos', team: t, n: nowin, prio: nowin });
        });
        return out.sort((a, b) => b.prio - a.prio).slice(0, 2);
    },

    // Serien als Render-Zeilen [{text, up}] (up: Lauf/Krise-Icon); leere Bank/Pools → [].
    // Seed teamId|typ|n → Reload-stabil; wächst die Serie, wechselt die Zeile mit.
    _streakLines: function(lid, teams) {
        const B = window.REPORTS_STREAK;
        if (!B) return [];
        return this._streakData(lid, teams).map(c => {
            const pool = B[c.type] || [];
            if (!pool.length) return null;
            let s = c.team.id + '|' + c.type + '|' + c.n, h = 0;
            for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
            return { up: c.type === 'sieg' || c.type === 'ungeschlagen',
                     text: pool[Math.abs(h) % pool.length].replace(/\{team\}/g, c.team.name).replace(/\{n\}/g, this._zahlWort(c.n)) };
        }).filter(Boolean);
    },

    // ------------------------------------------------------------------------
    // G) Vereins-Chronik (Paket 7): erzählter Spielstand im Steckbrief.
    //    NICHTS erfunden – jeder Satz folgt aus einem Archiv-/History-Fakt.
    //    Bank: data_reports.js (window.REPORTS_CHRONIK). Einbau: modal.js.
    // ------------------------------------------------------------------------

    // Emergenter Rivale: Team mit den meisten gemeinsamen Liga-Saisons (History-Fenster
    // + laufend), das näher als 50 km liegt und ≥5 gemeinsame Saisons hat. Score = n × Nähe.
    _chronikRivale: function(teamId) {
        if (typeof Engine === 'undefined' || !Engine.teams) return null;
        const t = Engine.teams[teamId] || GAME_DATA.teams[teamId];
        if (!t || t.lat == null) return null;
        const co = {};
        const scan = tm => {
            const me = tm[teamId];
            if (!me || !me.leagueId) return;
            Object.entries(tm).forEach(([id, o]) => { if (id !== teamId && o.leagueId === me.leagueId) co[id] = (co[id] || 0) + 1; });
        };
        (Engine.history || []).forEach(h => scan(h.teams || {}));
        scan(Engine.teams);
        let best = null;
        Object.entries(co).forEach(([id, n]) => {
            if (n < 5) return;
            const o = Engine.teams[id] || GAME_DATA.teams[id];
            if (!o || o.lat == null || (o.lat === 0 && o.lon === 0)) return;
            const d = Engine._distKm(t, o);
            if (!isFinite(d) || d > 50) return;
            const score = n * (1 - d / 60);
            if (!best || score > best.score) best = { id, name: o.name, n, d, score };
        });
        return best;
    },

    // o {teamId, rows(aufsteigend, mit badges), leagueId, meister, aufstiege, dfbSiege, relS}
    // → Chronik-Text ('' wenn Bank leer/keine Fakten). Aufbau: Status-Satz + max. 2 Erfolgs-
    // Sätze (titel > pokal > aufstiege > relegation) + Rivalen-Satz. Seed aus Fakten-Signatur
    // → gleicher Text bei gleichem Spielstand, wechselt mit neuen Fakten (Regel 8).
    // Amateurpokal-Fakten eines Vereins: Titel + Aufstiege über den Wettbewerb (= Achtelfinal-Einzüge).
    // Quelle sind die Saison-Snapshots; die laufende Saison zählt mit, sobald das S16 gespielt ist.
    _amateurFacts: function(teamId) {
        let siege = 0, aufstiege = 0;
        const count = A => {
            if (!A) return;
            if (A.winner === teamId) siege++;
            if ((A.promoted || []).concat(A.nachrueck || []).indexOf(teamId) !== -1) aufstiege++;   // Nachrücker zählen mit (13.11.2026)
        };
        ((typeof Engine !== 'undefined' && Engine.history) || []).forEach(h => count(h.amateurpokal));
        if (typeof Engine !== 'undefined') count(Engine.amateurpokal);
        return { siege, aufstiege };
    },

    _teamChronik: function(o) {
        const B = window.REPORTS_CHRONIK;
        if (!B || !o || !o.rows || !o.rows.length) return '';
        const rows = o.rows, lvlOf = lid => (GAME_DATA.leagues[lid] || {}).level;
        let streak = 0;
        for (let i = rows.length - 1; i >= 0 && rows[i].leagueId === o.leagueId; i--) streak++;
        const prior = rows[rows.length - 1 - streak];
        const liga = this._leagueName(o.leagueId);
        const riv = this._chronikRivale(o.teamId);
        let s = o.teamId + '|' + streak + '|' + (o.meister || 0) + '|' + (o.aufstiege || 0) + '|' + rows.length + '|' + (riv ? riv.id : ''), h = 0;
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
        const seed = Math.abs(h), zw = n => this._zahlWort(n), parts = [];
        // Satzanfang groß (Zahlwort-Slots am Zeilenanfang: "drei Saisons…" → "Drei Saisons…")
        const pick = (pool, off, fill) => { if (pool && pool.length) { const x = fill(pool[(seed + off) % pool.length]); parts.push(x.charAt(0).toUpperCase() + x.slice(1)); } };
        // 1. Status (nur wenn eindeutig belegt)
        const fillL = l => l.replace(/\{liga\}/g, liga).replace(/\{n\}/g, zw(streak));
        if (streak === rows.length) { if (rows.length >= 10) pick(B.status_urgestein, 0, fillL); }
        else if (streak === 1 && prior) {
            const pl = lvlOf(prior.leagueId), cl = lvlOf(o.leagueId);
            if (pl != null && cl != null && pl !== cl) pick(pl > cl ? B.status_neu_auf : B.status_neu_ab, 0, fillL);
        } else if (streak >= 2) pick(B.status_etabliert, 0, fillL);
        // 2. Erfolge (max. 2, Priorität fest; {letzte}-Zeilen nur wenn Titel-Saison im Fenster belegt)
        const letzteM = rows.filter(r => r.badges && r.badges.includes('M')).map(r => r.year).pop() || '';
        const erf = [];
        if (o.meister >= 1) erf.push([(B.titel || []).filter(l => letzteM || !l.includes('{letzte}')), 3,
            l => l.replace(/\{n\}/g, zw(o.meister)).replace(/\{letzte\}/g, letzteM)]);
        if (o.dfbSiege >= 1) erf.push([B.pokal, 5, l => l.replace(/\{n\}/g, zw(o.dfbSiege))]);
        // Amateurpokal zählt wie Meisterschaft/Pokal/Relegation als Auszeichnung – und steht vor den
        // reinen Aufstiegszahlen, weil er der seltenere und erzählbarere Weg ist.
        const am = this._amateurFacts(o.teamId);
        if (am.siege >= 1)     erf.push([B.amateurpokal,    13, l => l.replace(/\{n\}/g, zw(am.siege))]);
        if (am.aufstiege >= 1) erf.push([B.amateur_aufstieg, 19, l => l.replace(/\{n\}/g, zw(am.aufstiege))]);
        if (o.aufstiege >= 2) erf.push([B.aufstiege, 7, l => l.replace(/\{n\}/g, zw(o.aufstiege))]);
        if (o.relS && o.relS.played >= 1) erf.push([B.relegation, 11,
            l => l.replace(/\{p\}/g, zw(o.relS.played)).replace(/\{relB\}/g, (o.relS.won || 0) + ':' + (o.relS.lost || 0))]);
        erf.slice(0, 2).forEach(e => pick(e[0], e[1], e[2]));
        // 3. Rivale (emergent, keine erfundene Vorgeschichte)
        if (riv) pick(B.rivale, 17, l => l.replace(/\{rivale\}/g, riv.name).replace(/\{n\}/g, zw(riv.n)));
        return parts.join(' ');
    },

    // Rückblick als fertiger Panel-Block ('' wenn kein Text) – Einbau in league.js (History + Archiv).
    _seasonReviewBox: function(ctx) {
        const t = this._seasonReview(ctx);
        return t ? `<div style="padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;line-height:1.5;">📰 ${t}</div>` : '';
    },

    // ctx aus einem Engine.history-Snapshot (50er-Fenster): Meister/Vize/Punkte + Absteiger
    // (= Team liegt in der FOLGE-Saison – nächster Snapshot bzw. live – auf tieferem Level).
    _seasonReviewCtxHist: function(lid, off) {
        const snap = Engine.history[off];
        if (!snap) return null;
        const rows = Object.entries(snap.teams).map(([id, t]) => t.id ? t : { ...t, id })
            .filter(t => t.leagueId === lid).sort((a, b) => (a.rank || 99) - (b.rank || 99));
        if (rows.length < 2) return null;
        const nextT = (off + 1 < Engine.history.length) ? Engine.history[off + 1].teams : Engine.teams;
        const lvlOf = lg => (Engine.leagues[lg] || {}).level;
        const lvl = lvlOf(lid);
        const abst = rows.filter(t => { const n = nextT[t.id], nl = n && lvlOf(n.leagueId); return lvl != null && nl != null && nl > lvl; }).map(t => t.name);
        const pts = t => (t.stats && t.stats.pts) || 0;
        return { y: snap.year, lid, liga: (Engine.leagues[lid] || {}).name || '', meister: rows[0].name, vize: rows[1].name,
                 punkte: pts(rows[0]), vsp: Math.max(0, pts(rows[0]) - pts(rows[1])), absteiger: abst };
    },

    // ------------------------------------------------------------------------
    // F) Pokal: Schlagzeile für die auffälligste Partie einer K.o.-Runde.
    //    Andere Dramaturgie als die Liga – es zählt der KLASSENUNTERSCHIED
    //    (Amateur wirft Profi raus) und die Entscheidungsart (n.V./i.E.),
    //    nicht der Tabellenstand. Bank: window.REPORTS_POKAL (optional, Fable)
    //    → Fallback auf window.REPORTS (Paket 1), damit es ohne neuen Corpus läuft.
    // ------------------------------------------------------------------------

    // Liga-Vokabular, das im Pokal falsch klingt ("Punkte", "Spieltag", "Liga",
    // "Tabelle") – aus den generischen Fallback-Pools herausfiltern.
    _POKAL_TABU: /Punkt|Spieltag|\bLiga\b|Tabelle/,

    // Gespielte Pokal-Partie → {key, score, ...}. null wenn noch nicht gespielt.
    // sprung = Ligastufen, die der Sieger nach OBEN geschlagen hat (level: 1=BL, größer=tiefer).
    _pokalKind: function(m, h, a) {
        if (!m || m.hGoals == null || !m.winnerId) return null;
        const lvl = t => (Engine.leagues[t && t.leagueId] || {}).level ?? 99;
        const homeWon = m.winnerId === m.hId;
        const wT = homeWon ? h : a, lT = homeWon ? a : h;
        const sprung = Math.max(0, lvl(wT) - lvl(lT));
        const sDiff = Math.max(0, ((lT && lT.strength) || 0) - ((wT && wT.strength) || 0));
        const diff = Math.abs(m.hGoals - m.aGoals);
        let key;
        if (sprung >= 2) key = 'pokalsensation';
        else if (sprung === 1 || sDiff >= 10) key = 'ueberraschung';
        else if (m.penalties) key = 'elfmeterkrimi';
        else if (m.nv) key = 'verlaengerung';
        else if (diff >= 4) key = 'kantersieg';
        else if (diff >= 2) key = 'deutlich';
        else key = 'knapp';
        // Wucht: Klassensprung dominiert alles, dann Stärkeabstand, dann Drama/Deutlichkeit
        const score = sprung * 100 + sDiff * 3 + (m.penalties ? 22 : m.nv ? 14 : 0) + diff * 4;
        return { key, score, sprung, homeWon, wT, lT };
    },

    // --- Spiel der Runde: dieselbe Mechanik wie das Spiel des Tages der Liga (Nutzer 31.12.2026: beide synchron halten) ---
    // Gleich: Derby (_derbyNaehe), Traditionsduell, Spitzenspiel, Form, Ex-Meister, Wiedersehen nur beim Derby, Gewichte _REPORT_W.
    // Nur im Pokal: Klassenunterschied, Titelverteidiger, Bundesliga-Duell; nach dem Spiel geht eine Überraschung über alles.
    // Nur in der Liga: Abstieg, Rangnähe, Revanche, Rückkehrer, Dauerduell, Rekordmeister, Vorsaison.

    // Verein mit Liga, Rang und Stärke der gezeigten Saison (Archiv: von damals)
    _cupVerein: function(id, art) {
        const t = Engine.teams[id] || GAME_DATA.teams[id]; if (!t) return null;
        const H = this.viewHistoryOffset !== null ? Engine.history[this.viewHistoryOffset] : null;
        if (!H) return t;
        if (art === 'a') return Object.assign({}, this._amaVerein(id), { leagueId: null });
        const d = (H.teams || {})[id];
        return d ? Object.assign({}, t, { leagueId: d.leagueId, rank: d.rank, strength: d.strength != null ? d.strength : t.strength }) : t;
    },

    // art: 'p' DFB-Pokal, 'a' Amateurpokal
    _cupCtx: function(art) {
        const hi = this.viewHistoryOffset, H = hi !== null ? Engine.history[hi] : null;
        const curY = H ? parseInt(H.year) : (Engine.startYear || 2025) + (Engine.currentSeasonOffset || 0);
        // Derby-Maß je Ebene: mittlerer Vereinsabstand der Ligen dieser Ebene (Median); ligalos = unterste Ebene
        const geoKey = Engine.saveId + '|' + (Engine.currentSeasonOffset || 0);
        if (!this._cupGeo || this._cupGeo.key !== geoKey) {
            const L = {}, M = {}, med = {};
            Object.values(Engine.teams).forEach(t => { if (t.leagueId) (L[t.leagueId] = L[t.leagueId] || []).push(t); });
            Object.keys(L).forEach(l => { const e = (Engine.leagues[l] || {}).level, m = this._leagueGeoMedian(L[l]); if (e && m > 0) (M[e] = M[e] || []).push(m); });
            Object.keys(M).forEach(e => { M[e].sort((x, y) => x - y); med[e] = M[e][Math.floor(M[e].length / 2)]; });
            this._cupGeo = { key: geoKey, med, tief: Math.max(1, ...Object.keys(med).map(Number)) };
        }
        // Tradition: die fünf Besten der Ewigen Pokaltabelle (mindestens 20 Spiele)
        const ew = {}, add = o => { for (const id in o || {}) { const e = ew[id] = ew[id] || { sp: 0, pts: 0 }; e.sp += o[id].sp || 0; e.pts += (o[id].w || 0) * 3 + (o[id].d || 0); } };
        if (art === 'p') add(this._pokalHistSumme(null));
        add(((Engine.archive || {}).cups || {})[art]);
        // Titelverteidiger = Sieger der Vorsaison
        const vj = curY - 1, V = (Engine.history || []).find(h => parseInt(h.year) === vj), vp = V && (art === 'a' ? V.amateurpokal : V.pokal);
        let titel = vp ? vp.winner || vp.w || null : null;
        if (!titel && art === 'p' && this._pokalHistDa()) {
            const s = POKAL_HIST.saisons.find(x => parseInt(x.y) === vj), f = s && s.r.find(x => x.n === 'Finale'), m = f && f.s[f.s.length - 1];
            if (m && !(m[4] & 64)) titel = POKAL_HIST.ids[m[4] & 32 ? m[1] : m[0]];
        }
        // Form: letzte fünf Ligaspiele, nur laufende Saison
        const form = {};
        if (!H) (Engine.seasonResults || []).forEach(x => {
            const z = (id, g, k) => { const f = form[id] = form[id] || []; f.push(g > k ? 'W' : g < k ? 'L' : 'D'); if (f.length > 5) f.shift(); };
            if (x.hId && x.aId) { z(x.hId, x.s1, x.s2); z(x.aId, x.s2, x.s1); }
        });
        return { art, curY, geo: this._cupGeo, tradTop: new Set(Object.keys(ew).filter(id => ew[id].sp >= 20).sort((x, y) => ew[y].pts - ew[x].pts).slice(0, 5)), titel, form, hist: this._histIndex() };
    },

    // Interesse an einer Pokalpaarung aus Daten VOR dem Spiel → {score, pts, key, label, slots}; key '' = kein besonderer Anlass
    _cupInterest: function(h, a, ctx) {
        const W = this._REPORT_W, parts = [], nm = t => t.name || (GAME_DATA.teams[t.id] || {}).name || t.id;
        if (!h || !a) return { score: 0, pts: 0, key: '', label: '', slots: null };
        const G = ctx.geo, lvl = t => (Engine.leagues[t.leagueId] || {}).level || G.tief + 1, lH = lvl(h), lA = lvl(a);
        // 1. Derby: Maß ist das Mittel aus den Ebenen beider Vereine
        const med = l => G.med[Math.min(l, G.tief)] || 0, nah = this._derbyNaehe(h, a, (med(lH) + med(lA)) / 2);
        if (nah !== null) {
            const d = Engine._distKm(h, a), l = Math.min(lH, lA), wMax = l >= 6 ? W.derbyLow : l >= 4 ? W.derbyMid : W.derbyTop;
            parts.push({ pts: wMax * (0.6 + 0.4 * nah), key: 'derby', label: d < 15 ? 'Stadtderby' : d < 40 ? 'Derby' : 'Regionalduell' });
        }
        // 2. Tradition (Ewige Pokaltabelle)
        if (ctx.tradTop.has(h.id) && ctx.tradTop.has(a.id)) parts.push({ pts: W.tradBoth, key: 'tradition', label: 'Traditionsduell' });
        // 3. Spitzenspiel / Bundesliga-Duell bzw. Klassenunterschied
        const fH = ctx.form[h.id] || [], fA = ctx.form[a.id] || [];
        if (lH === 1 && lA === 1) parts.push(h.rank <= 4 && a.rank <= 4 && fH.length >= 5 && fA.length >= 5
            ? { pts: W.topBoth, key: 'topduell', label: 'Spitzenspiel' } : { pts: W.cupBl, key: 'erstligaduell', label: 'Bundesliga-Duell' });
        else if (Math.abs(lH - lA) >= 2) {
            const [t, o] = lH > lA ? [h, a] : [a, h];
            parts.push({ pts: Math.min(W.cupKlasseMax, W.cupKlasse + 3 * (Math.abs(lH - lA) - 2)), key: 'klasse', label: 'David gegen Goliath', slots: { verein: nm(t), gegner: nm(o), n: Math.abs(lH - lA) } });
        }
        // 4. Form
        const cnt = (f, x) => f.filter(v => v === x).length, hotH = cnt(fH, 'W') >= 4, hotA = cnt(fA, 'W') >= 4;
        if (hotH && hotA) parts.push({ pts: W.formHot * 2 + W.formHotBoth, key: 'formstark', label: 'Topform-Duell' });
        else if (hotH || hotA) parts.push({ pts: W.formHot, key: 'formstark', label: 'Team in Topform' });
        if (cnt(fH, 'L') >= 4 || cnt(fA, 'L') >= 4) parts.push({ pts: W.formCold, key: 'formkrise', label: 'Team in der Krise' });
        // 5. Historie: Wiedersehen (nur beim Derby), Titelverteidiger, Ex-Meister
        const X = ctx.hist;
        if (X && nah !== null) {
            const g = this._histGemeinsam(h.id, a.id, ctx.curY, X), j = ctx.curY - g.last;
            if (g.belegt && j >= 10) parts.push({ pts: W.histWieder + (W.histWiederMax - W.histWieder) * Math.min(1, (j - 10) / 30), key: 'wiedersehen', label: 'Alte Bekannte', slots: { jahre: j, seit: this._histSaison(g.last) } });
        }
        [[h, a, lH], [a, h, lA]].forEach(([t, o, l]) => {
            const base = { verein: nm(t), gegner: nm(o) };
            if (t.id === ctx.titel) parts.push({ pts: W.cupTitel, key: 'titelverteidiger', label: 'Titelverteidiger', slots: base });
            const best = X && this._histExMeister(t.id, l, ctx.curY, X);
            if (best) parts.push({ pts: l - best.level >= 3 ? W.histExMBig : W.histExM, key: 'exmeister', label: 'Ex-Meister', slots: Object.assign({ liga: best.name, jahr: this._histSaison(best.y) }, base) });
        });
        const top = parts.slice().sort((x, y) => y.pts - x.pts)[0];
        return { score: parts.reduce((s, p) => s + p.pts, 0), pts: top ? top.pts : 0, key: top ? top.key : '', label: top ? top.label : '', slots: (top && top.slots) || null };
    },

    // Spiel der Runde → { erg: {i, k, anl} | null, vor: {i, anl} | null } – erg unter den gespielten, vor unter den offenen Partien.
    // excl: Set von Indizes, deren Endstand noch gestaffelt enthüllt wird (Halbzeit-Modus) – weder Ergebnis noch Vorschau.
    _cupFeat: function(round, excl, art) {
        const out = { erg: null, vor: null, ende: !!(round && round.name === 'Finale') };
        if (!round || !round.matches || !round.matches.length) return out;
        const ctx = this._cupCtx(art);
        let bE = -1, bV = -1;
        round.matches.forEach((m, i) => {
            if (excl && excl.has(i)) return;
            const h = this._cupVerein(m.hId, art), a = this._cupVerein(m.aId, art), anl = this._cupInterest(h, a, ctx), k = this._pokalKind(m, h, a);
            if (k) { const s = k.score + anl.score; if (s > bE) { bE = s; out.erg = { i, k, anl }; } }
            else if (m.hGoals == null && !m.winnerId) {
                const s = anl.score + (((h && h.strength) || 0) + ((a && a.strength) || 0)) / 1000;   // Gleichstand: die stärkere Paarung
                if (s > bV) { bV = s; out.vor = { i, anl }; }
            }
        });
        // „stärkstes Duell der Runde“ stimmt nur, solange die ganze Runde offen ist (sonst: letztes Nachholspiel)
        if (out.vor && !out.vor.anl.key && !out.ende && round.matches.some(m => m.winnerId)) out.vor = null;
        return out;
    },

    // Zeile unter der Partie i ('' = nicht das Spiel der Runde). sym = 🏆/🏅
    _cupFeatZeile: function(F, i, m, h, a, sym) {
        const z = (label, t) => t ? `<div class="pm-line">${sym} <b>${label}</b> · ${t}</div>` : '';
        const hn = (h && h.name) || m.hId, an = (a && a.name) || m.aId;
        if (F && F.erg && F.erg.i === i) {
            const { k, anl } = F.erg;
            // Überraschung vor Anlass vor bloßem Ergebnis
            const t = !k.sprung && k.key !== 'ueberraschung' && anl.pts >= 12 && !(anl.key === 'klasse' && (m.nv || m.penalties)) ? this._cupText('erg', anl, m, hn, an, k) : '';
            return t ? z(anl.label, t) : z(F.ende ? this._pokalFeatLabel(k).replace('Spiel der Runde', 'Endspiel') : this._pokalFeatLabel(k), this._pokalHeadline(m, h, a, k));
        }
        if (F && F.vor && F.vor.i === i) {
            const { anl } = F.vor;   // ohne Anlass: im Finale Endspiel-Zeile, sonst die stärkste Paarung (so ist sie gewählt)
            return z((F.ende ? 'Endspiel' : 'Spiel der Runde') + (anl.label ? ' · ' + anl.label : ''), this._cupText('vor', anl.key ? anl : { key: F.ende ? 'endspiel' : 'staerkste' }, m, hn, an));
        }
        return '';
    },

    // Text zum Anlass: eigene Pokal-Bank (REPORTS_CUP), sonst die Liga-Bank ohne Liga-Vokabular
    _CUP_TABU: /Punkt|Spieltag|[Ll]iga|Tabelle|Saison|Zähler|Rang|Verfolg|Konkurren|Fernduell|zählt doppelt|vorn|neu rechnen/,
    _cupText: function(art, anl, m, hn, an, k) {
        const B = (window.REPORTS_CUP || {})[anl.key], s = anl.slots || {};
        let pool;
        if (art === 'vor') pool = B ? B.vor : ((window.REPORTS_PREVIEW || {})[anl.key] || []).filter(l => !this._CUP_TABU.test(l));
        else {
            const sieger = k.homeWon ? hn : an;
            pool = B ? (B.win || (sieger === s.verein ? B.win_v : B.win_g)) : (((window.REPORTS_CONTEXT || {})[anl.key] || {}).win || []).filter(l => !this._CUP_TABU.test(l));
        }
        if (!pool || !pool.length) return '';
        if (art === 'vor') return this._histFill(pool[this._reportSeed({ home: hn, away: an, score1: '', score2: '' }) % pool.length].replace(/\{heim\}/g, hn).replace(/\{gast\}/g, an), s);
        return this._histFill(this._cupFill(pool[this._reportSeed({ home: hn, away: an, score1: m.hGoals, score2: m.aGoals }) % pool.length], m, hn, an, k), s);
    },

    // Pokal-Partie + Anlass → fertige Schlagzeile ('' wenn kein Pool greift).
    // {score} zeigt die Entscheidungsart mit ("3:2 n.V.", "5:4 i.E."), immer aus Siegersicht.
    // {tore} = dasselbe Spiel OHNE Zusatz (bei i.E. also der 120-Minuten-Stand "2:2").
    _pokalHeadline: function(m, h, a, k) {
        const P = window.REPORTS_POKAL || {}, R = window.REPORTS || {};
        // Pokal-eigene Keys haben ohne Fable-Bank keine Entsprechung → generischer Ersatz
        const FB = { pokalsensation: 'ueberraschung', elfmeterkrimi: 'knapp', verlaengerung: 'knapp' };
        let pool = (P[k.key] && P[k.key].length) ? P[k.key] : (R[k.key] || R[FB[k.key]] || []);
        if (!(P[k.key] && P[k.key].length)) pool = pool.filter(l => !this._POKAL_TABU.test(l));
        if (!pool.length) return '';
        const hn = (h && h.name) || m.hId, an = (a && a.name) || m.aId;
        return this._cupFill(pool[this._reportSeed({ home: hn, away: an, score1: m.hGoals, score2: m.aGoals }) % pool.length], m, hn, an, k);
    },
    // Slots {heim}{gast}{sieger}{verlierer}{score}{tore} einer Pokal-Zeile
    _cupFill: function(line, m, hn, an, k) {
        const gs = k.homeWon ? m.hGoals + ':' + m.aGoals : m.aGoals + ':' + m.hGoals;
        let score = gs;
        if (m.penalties && m.pso) { const p = String(m.pso).split(':'); score = (k.homeWon ? p[0] + ':' + p[1] : p[1] + ':' + p[0]) + ' i.E.'; }
        else if (m.penalties) score = gs + ' i.E.';
        else if (m.nv) score = gs + ' n.V.';
        const sg = k.homeWon ? hn : an, vl = k.homeWon ? an : hn;
        return line.replace(/\{heim\}/g, hn).replace(/\{gast\}/g, an)
            .replace(/\{sieger\}/g, sg).replace(/\{verlierer\}/g, vl)
            .replace(/\{score\}/g, score).replace(/\{tore\}/g, gs);
    },

    // Label vor der Schlagzeile – benennt, WARUM diese Partie herausgehoben ist.
    _pokalFeatLabel: function(k) {
        if (k.sprung >= 2) return 'Sensation der Runde';
        if (k.sprung === 1) return 'Überraschung der Runde';
        if (k.key === 'elfmeterkrimi') return 'Krimi der Runde';
        if (k.key === 'verlaengerung') return 'Drama der Runde';
        return 'Spiel der Runde';
    }
});
