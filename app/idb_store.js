// IndexedDB-Speicher für die VOLLE Langzeit-Chronik (champions/relegation) – Gegenstück zur
// gekappten localStorage-Chronik in Engine.archive. Append-only, asynchron, geräte-lokal.
//
// ROBUSTHEIT: Ist IndexedDB blockiert/nicht verfügbar (z.B. Firefox-Privatmodus, strenger
// Tracking-Schutz) ODER hängt das Öffnen, lösen ALLE Methoden mit sicheren Leerwerten auf
// (statt zu werfen/hängen). Die UI fällt dann automatisch auf die gekappte localStorage-Chronik
// (Engine.archive) zurück – nichts bricht, nichts hängt.
var IDBStore = (function () {
    var DB_NAME = 'ba_archive_v1';
    var _dbPromise = null;
    var _blockiert = false, _blockWartende = [];   // Upgrade wartet auf einen alten Tab (open → onblocked)
    // open(), aber bei blockiertem Upgrade sofort mit Fehler statt endlos – für Aufrufe, bei denen der Nutzer wartet
    function openOderBlockiert() {
        if (_blockiert) return Promise.reject(new Error('idb blockiert'));
        return new Promise(function (resolve, reject) {
            var w = function () { reject(new Error('idb blockiert')); };
            var weg = function () { var i = _blockWartende.indexOf(w); if (i >= 0) _blockWartende.splice(i, 1); };
            _blockWartende.push(w);
            open().then(function (db) { weg(); resolve(db); }, function (e) { weg(); reject(e); });
        });
    }

    // GELTUNGSBEREICH: welchem Spielstand gehoert eine Zeile? Die Schluessel der Stores sind reine
    // Fachgroessen ("y|lid", y) - zwei Spielstaende schreiben also in denselben Schluesselraum. Ohne
    // Filter serviert die Anzeige eines neuen Spiels die Chronik des alten (Ewige Tabellen,
    // Siegerlisten, Saison-Archiv, Rekord-Backfill). Deshalb traegt jede geschriebene Zeile ab
    // v0.8.131 die Kennung ihres Spielstands, und gelesen wird nur, was zum aktuellen gehoert.
    //
    // _legacy = Zeilen OHNE Kennung (von vor dieser Aenderung) mitlesen. Das darf genau der
    // Spielstand, der beim Update schon existierte - ein NEU begonnenes Spiel sieht sie nie.
    var _scope = { sid: null, legacy: true };
    function _mine(row) {
        if (!row) return false;
        if (row.sid == null) return !!_scope.legacy;
        return row.sid === _scope.sid;
    }

    // Kein Wall-Clock-Timeout: ein überfälliger Timer würde nach langer synchroner Simulation
    // VOR dem IDB-onsuccess feuern (False-Negative). Blockiertes IDB (Firefox-Privat etc.) feuert
    // onerror oder wirft synchron → beides hier behandelt → reject → UI-Fallback auf localStorage-Cap.
    function open() {
        if (_dbPromise) return _dbPromise;
        _dbPromise = new Promise(function (resolve, reject) {
            if (typeof indexedDB === 'undefined' || !indexedDB) { reject(new Error('no indexedDB')); return; }
            var req;
            try { req = indexedDB.open(DB_NAME, 3); } catch (e) { reject(e); return; }
            req.onupgradeneeded = function (e) {
                var db = e.target.result;
                if (!db.objectStoreNames.contains('champions')) {
                    var cs = db.createObjectStore('champions', { keyPath: 'k', autoIncrement: true });
                    cs.createIndex('lid', 'lid', { unique: false });
                }
                if (!db.objectStoreNames.contains('relegation')) db.createObjectStore('relegation', { keyPath: 'y' });
                if (!db.objectStoreNames.contains('season_tables')) {
                    var st = db.createObjectStore('season_tables', { keyPath: 'key' }); // key = "y|lid"
                    st.createIndex('lid', 'lid', { unique: false });
                }
                // v3: EIN Sicherungsplatz vor der Multi-Sim (App.megaSim / App.megaSimRueckgaengig), jede neue überschreibt ihn
                if (!db.objectStoreNames.contains('sicherung')) db.createObjectStore('sicherung', { keyPath: 'k' });
            };
            // Versionswechsel (v2 → v3, Sicherungsplatz) in einem anderen Tab: Verbindung freigeben, sonst hängt dessen Upgrade
            req.onsuccess = function (e) { _blockiert = false; var db = e.target.result; db.onversionchange = function () { db.close(); _dbPromise = null; }; resolve(db); };
            // Umgekehrt: ein Tab mit ALTER Version (vor v0.8.236) hält die Verbindung und gibt sie nicht frei – das Upgrade wartet, bis er
            // zu ist (idb_upgrade_check.mjs, 23.11.2026). Nicht abbrechen (danach soll alles normal laufen), aber Bescheid geben und
            // Wartende, die nicht ewig warten dürfen (Sicherung vor der Multi-Sim), sofort freilassen.
            req.onblocked = function () {
                _blockiert = true;
                _blockWartende.splice(0).forEach(function (f) { try { f(); } catch (err) {} });
                try { if (typeof App !== 'undefined' && App.updateSaveStatus) App.updateSaveStatus('⚠ Datenbank-Update wartet – bitte ältere Tabs dieser Seite schließen'); } catch (err) {}
            };
            req.onerror = function () { reject(req.error || new Error('idb open failed')); };
        });
        return _dbPromise;
    }

    // Historische Ligen vor dem Sim-Start (app/hist_ext.js) liegen NICHT in der Datenbank, sondern gepackt im Monolithen.
    // Die Lesefunktionen mischen sie dazu; was die Datenbank selbst hat, hat Vorrang. Auch scanSeasonTables
    // mischt sie – aber nur fuer SPIEL-Ligen (3. Liga, Regionalligen, Oberligen): deren Vor-Sim-Start-Saisons
    // stehen ausschliesslich in HistExt und fehlten dem Rekord-Backfill ganz. Rein historische Ligen (h2-*,
    // h3d-* …) bleiben draussen – sie haben keine Rekord-Ansicht, wuerden den Spielstand aber vergroessern.
    function mitExt(p, f) {
        var x = typeof HistExt !== 'undefined' ? HistExt.load() : Promise.resolve(null);
        return Promise.all([p, x.catch(function () { return null; })]).then(function (a) { return a[1] ? f(a[0], a[1]) : a[0]; });
    }
    var jahr = function (y) { return parseInt(String(y)) || 0; };

    function writeTx(db, storeNames, fn) {
        if (typeof window !== 'undefined' && window.STIL_VORSCHAU) return Promise.resolve();   // Stil-Vorschau: nur lesen
        return new Promise(function (resolve, reject) {
            var t = db.transaction(storeNames, 'readwrite');
            fn(t);
            t.oncomplete = function () { resolve(); };
            t.onerror = function () { reject(t.error); };
            t.onabort = function () { reject(t.error || new Error('tx abort')); };
        });
    }

    return {
        // Setzt der Engine nach jedem Laden / Neustart (Engine._applyIdbScope).
        setScope: function (sid, legacy) { _scope = { sid: sid || null, legacy: !!legacy }; },
        getScope: function () { return { sid: _scope.sid, legacy: _scope.legacy }; },

        // true/false ob IndexedDB nutzbar ist (gecacht über open())
        available: function () { return open().then(function () { return true; }, function () { return false; }); },

        // champRecords: [{lid,y,id}], relRecords: [{y,results}] – no-op bei blockiertem IDB
        appendSeason: function (champRecords, relRecords) {
            return open().then(function (db) {
                return writeTx(db, ['champions', 'relegation'], function (t) {
                    var cs = t.objectStore('champions');
                    (champRecords || []).forEach(function (r) { cs.add({ lid: r.lid, y: r.y, id: r.id, sid: _scope.sid }); });
                    var rs = t.objectStore('relegation');
                    // Der Schluessel bleibt die Saison (put = idempotent), die Kennung kommt als FELD
                    // dazu: zwei Spielstaende ueberschreiben sich damit zwar, aber keiner SIEHT den anderen.
                    (relRecords || []).forEach(function (r) { r.sid = _scope.sid; rs.put(r); });
                });
            }).catch(function () { /* blockiert/Fehler → localStorage-Cap bleibt Fallback */ });
        },

        // Alle Meister einer Liga (chronologisch): [{y,id}] – [] bei blockiertem IDB
        getChampions: function (lid) {
            return mitExt(IDBStore._getChampionsIdb(lid), function (rows, x) {
                var extra = x.champs[lid]; if (!extra) return rows;
                var hat = {}; rows.forEach(function (r) { hat[r.y] = 1; });
                return extra.filter(function (c) { return !hat[c.y]; }).concat(rows)
                    .map(function (r, i) { return { r: r, i: i }; })
                    .sort(function (a, b) { return jahr(a.r.y) - jahr(b.r.y) || a.i - b.i; }).map(function (o) { return o.r; });
            });
        },
        _getChampionsIdb: function (lid) {
            return open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var out = [];
                    var idx = db.transaction('champions', 'readonly').objectStore('champions').index('lid');
                    var req = idx.openCursor(IDBKeyRange.only(lid));
                    req.onsuccess = function (e) { var c = e.target.result; if (c) { if (_mine(c.value)) out.push({ y: c.value.y, id: c.value.id }); c.continue(); } else resolve(out); };
                    req.onerror = function () { reject(req.error); };
                });
            }).catch(function () { return []; });
        },

        // Alle Relegations-Saisons [{y,results}] – [] bei blockiertem IDB
        getRelegation: function () {
            return open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var req = db.transaction('relegation', 'readonly').objectStore('relegation').getAll();
                    req.onsuccess = function () { resolve((req.result || []).filter(_mine)); };
                    req.onerror = function () { reject(req.error); };
                });
            }).catch(function () { return []; });
        },

        // Volle Abschlusstabellen je Saison/Liga (Season-Archiv-Browser).
        // records: [{key:"y|lid", y, lid, rows:[{id,rank,s,u,n,gf,ga}]}] – put = idempotent
        putSeasonTables: function (records) {
            return open().then(function (db) {
                return writeTx(db, ['season_tables'], function (t) {
                    var s = t.objectStore('season_tables');
                    (records || []).forEach(function (r) { r.sid = _scope.sid; s.put(r); });
                });
            }).catch(function () {});
        },
        getSeasonTable: function (y, lid) {
            return mitExt(IDBStore._getSeasonTableIdb(y, lid), function (rec, x) { return rec || x.byKey[y + '|' + lid] || null; });
        },
        _getSeasonTableIdb: function (y, lid) {
            return open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var req = db.transaction('season_tables', 'readonly').objectStore('season_tables').get(y + '|' + lid);
                    req.onsuccess = function () { resolve(_mine(req.result) ? req.result : null); };
                    req.onerror = function () { reject(req.error); };
                });
            }).catch(function () { return null; });
        },
        // ALLE Ligatabellen EINER Saison in einem Rutsch – Grundlage fuer Auf-/Abstiegs-Markierungen
        // im Archiv: erst wenn man jede Liga der Folgesaison kennt, weiss man, WOHIN ein Verein ging.
        // Der keyPath ist "y|lid", also holt eine Prefix-Range genau die Saison (ein Cursor statt 70 gets).
        // Liefert {lid: record} – {} bei blockiertem IDB.
        getSeasonAll: function (y) {
            if (!y) return Promise.resolve({});
            return mitExt(IDBStore._getSeasonAllIdb(y), function (out, x) {
                var e = x.bySeason[y]; if (e) for (var l in e) if (!out[l]) out[l] = e[l];
                return out;
            });
        },
        _getSeasonAllIdb: function (y) {
            return open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var out = {};
                    var range = IDBKeyRange.bound(y + '|', y + '|￿');
                    var req = db.transaction('season_tables', 'readonly').objectStore('season_tables').openCursor(range);
                    req.onsuccess = function (e) { var c = e.target.result; if (c) { if (_mine(c.value) && c.value.lid !== '__amateur__') out[c.value.lid] = c.value; c.continue(); } else resolve(out); };
                    req.onerror = function () { reject(req.error); };
                });
            }).catch(function () { return {}; });
        },
        // Volle Saison-für-Saison-Historie EINES Vereins (für Steckbrief). leagueIds = Ligen, in denen
        // der Verein je spielte (aus archive.ewige) → begrenzt den Scan auf relevante Ligen.
        // Liefert [{y, lid, rank}] über alle archivierten Saisons.
        getTeamSeasons: function (teamId, leagueIds) {
            return mitExt(IDBStore._getTeamSeasonsIdb(teamId, leagueIds), function (arr, x) {
                var hat = {}; arr.forEach(function (s) { hat[s.y + '|' + s.lid] = 1; });
                (leagueIds || []).forEach(function (lid) {
                    (x.byLid[lid] || []).forEach(function (rec) {
                        if (hat[rec.key]) return;
                        var row = rec.rows.find(function (r) { return r.id === teamId; });
                        if (row) arr.push({ y: rec.y, lid: lid, rank: row.rank, gr: row.gr, g: row.g });
                    });
                });
                return arr;
            });
        },
        _getTeamSeasonsIdb: function (teamId, leagueIds) {
            return open().then(function (db) {
                return Promise.all((leagueIds || []).map(function (lid) {
                    return new Promise(function (resolve, reject) {
                        var out = [];
                        var idx = db.transaction('season_tables', 'readonly').objectStore('season_tables').index('lid');
                        var req = idx.openCursor(IDBKeyRange.only(lid));
                        req.onsuccess = function (e) {
                            var c = e.target.result;
                            if (c) { var row = _mine(c.value) ? (c.value.rows || []).find(function (r) { return r.id === teamId; }) : null; if (row) out.push({ y: c.value.y, lid: lid, rank: row.rank }); c.continue(); }
                            else resolve(out);
                        };
                        req.onerror = function () { reject(req.error); };
                    });
                })).then(function (arrs) { return [].concat.apply([], arrs); });
            }).catch(function () { return []; });
        },
        // Ligaverlauf (Steckbrief-Grafik): eigene Platzierungen UND Staffelgroessen der Ligen auf dem
        // Aufstiegsweg aus denselben Abschlusstabellen. Groesse = Zeilen der EIGENEN Staffel (r.g): die
        // 2. Liga 1974-81 und 1991/92 liegt als eine Tabelle mit 40-42 bzw. 24 Zeilen vor, rank zaehlt
        // aber je Staffel. Fuer fremde Ligen gilt die groesste Staffel.
        // Liefert {mine:{y:{lid,rank,n}}, sizes:{lid:{y:n}}}.
        getTeamVerlauf: function (teamId, leagueIds) {
            return mitExt(IDBStore._getTeamVerlaufIdb(teamId, leagueIds), function (res, x) {
                (leagueIds || []).forEach(function (lid) {
                    (x.byLid[lid] || []).forEach(function (v) {
                        if (res.sizes[lid] && res.sizes[lid][v.y] != null) return; // Datenbank hat die Saison selbst
                        var grp = {}, me = null, mx = 0;
                        // durchnummerierte Platzierungsrunden (gr) zählen als EINE Tabelle
                        var durch = v.rows.some(function (r) { return r.gr != null; });
                        v.rows.forEach(function (r) { var k = durch ? '' : (r.g || ''); grp[k] = (grp[k] || 0) + 1; if (r.id === teamId) me = r; });
                        Object.keys(grp).forEach(function (k) { if (grp[k] > mx) mx = grp[k]; });
                        (res.sizes[lid] = res.sizes[lid] || {})[v.y] = mx;
                        if (me && !res.mine[v.y]) res.mine[v.y] = { lid: lid, rank: me.rank, gr: me.gr, n: grp[durch ? '' : (me.g || '')] };
                    });
                });
                return res;
            });
        },
        _getTeamVerlaufIdb: function (teamId, leagueIds) {
            return open().then(function (db) {
                var mine = {}, sizes = {};
                return Promise.all((leagueIds || []).map(function (lid) {
                    return new Promise(function (resolve, reject) {
                        var idx = db.transaction('season_tables', 'readonly').objectStore('season_tables').index('lid');
                        var req = idx.openCursor(IDBKeyRange.only(lid));
                        req.onsuccess = function (e) {
                            var c = e.target.result;
                            if (!c) return resolve();
                            var v = c.value;
                            if (_mine(v) && v.rows && v.rows.length) {
                                var grp = {}, me = null, mx = 0;
                                v.rows.forEach(function (r) { var k = r.g || ''; grp[k] = (grp[k] || 0) + 1; if (r.id === teamId) me = r; });
                                Object.keys(grp).forEach(function (k) { if (grp[k] > mx) mx = grp[k]; });
                                (sizes[lid] = sizes[lid] || {})[v.y] = mx;
                                if (me) {
                                    mine[v.y] = { lid: lid, rank: me.rank, n: grp[me.g || ''] };
                                    // Stärke der Saison und Schnitt der Staffel (ab v0.8.251 gespeichert)
                                    if (me.st) { var ms = v.rows.filter(function (r) { return r.st; }); mine[v.y].st = me.st; if (me.kr) mine[v.y].kr = 1; mine[v.y].sl = ms.reduce(function (a, r) { return a + r.st; }, 0) / ms.length; }
                                }
                            }
                            c.continue();
                        };
                        req.onerror = function () { reject(req.error); };
                    });
                })).then(function () { return { mine: mine, sizes: sizes }; });
            }).catch(function () { return { mine: {}, sizes: {} }; });
        },

        // Spalte „Zuletzt“ der Ewigen Tabelle: je Verein die Saisons in diesen Ligen, {id: [[startjahr, fe], …]}.
        // fe = 1: die Liga spielte damals auf einer anderen Ebene (Schalter „frühere Ebenen“ entscheidet die Anzeige)
        getLigaSaisons: function (leagueIds) {
            return mitExt(IDBStore._getLigaSaisonsIdb(leagueIds), function (res, x) {
                (leagueIds || []).forEach(function (lid) {
                    (x.byLid[lid] || []).forEach(function (v) {
                        v.rows.forEach(function (r) { (res[r.id] = res[r.id] || []).push([jahr(v.y), v.fe ? 1 : 0]); });
                    });
                });
                return res;
            });
        },
        _getLigaSaisonsIdb: function (leagueIds) {
            return open().then(function (db) {
                var res = {};
                return Promise.all((leagueIds || []).map(function (lid) {
                    return new Promise(function (resolve, reject) {
                        var req = db.transaction('season_tables', 'readonly').objectStore('season_tables').index('lid').openCursor(IDBKeyRange.only(lid));
                        req.onsuccess = function (e) {
                            var c = e.target.result;
                            if (!c) return resolve();
                            if (_mine(c.value)) (c.value.rows || []).forEach(function (r) { (res[r.id] = res[r.id] || []).push([jahr(c.value.y), 0]); });
                            c.continue();
                        };
                        req.onerror = function () { reject(req.error); };
                    });
                })).then(function () { return res; });
            }).catch(function () { return {}; });
        },

        // Jahre, für die diese Liga eine archivierte Tabelle hat (für den Picker)
        listSeasonKeys: function (lid) {
            return mitExt(IDBStore._listSeasonKeysIdb(lid), function (out, x) {
                var hat = {}; out.forEach(function (y) { hat[y] = 1; });
                (x.byLid[lid] || []).forEach(function (rec) { if (!hat[rec.y]) out.push(rec.y); });
                return out;
            });
        },
        _listSeasonKeysIdb: function (lid) {
            return open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var out = [];
                    var idx = db.transaction('season_tables', 'readonly').objectStore('season_tables').index('lid');
                    var req = idx.openCursor(IDBKeyRange.only(lid));
                    req.onsuccess = function (e) { var c = e.target.result; if (c) { if (_mine(c.value)) out.push(c.value.y); c.continue(); } else resolve(out); };
                    req.onerror = function () { reject(req.error); };
                });
            }).catch(function () { return []; });
        },

        // ALLE archivierten Abschlusstabellen streamen (Cursor über den ganzen Store, keine
        // Zwischenliste in der DB-Transaktion). Basis für den einmaligen Rekord-Backfill
        // (Engine._recordBackfill) - der Aufrufer entscheidet, was er sich merkt.
        // alleLigen: auch die rein historischen Ligen (h2-*, h4-*), sonst nur Spiel-Ligen (Historie-Signale, App._histIndex)
        scanSeasonTables: function (onRow, alleLigen) {
            var gesehen = {};
            var ausDb = open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var req = db.transaction('season_tables', 'readonly').objectStore('season_tables').openCursor();
                    req.onsuccess = function (e) {
                        var c = e.target.result;
                        if (c) {
                            if (_mine(c.value) && c.value.lid !== '__amateur__') { gesehen[c.value.y + '|' + c.value.lid] = 1; try { onRow(c.value); } catch (err) {} }
                            c.continue();
                        } else resolve();
                    };
                    req.onerror = function () { reject(req.error); };
                });
            }).catch(function () { return null; });
            // danach die historischen Tabellen der Spiel-Ligen; was die Datenbank schon hatte, bleibt aussen vor
            return mitExt(ausDb, function (_, x) {
                var G = (typeof GAME_DATA !== 'undefined' && GAME_DATA.leagues) || {};
                Object.keys(x.byKey || {}).forEach(function (k) {
                    var r = x.byKey[k];
                    if ((!alleLigen && !G[r.lid]) || gesehen[k]) return;
                    try { onRow(r); } catch (err) {}
                });
                return null;
            });
        },

        // Alle Zeilen EINER Saison entfernen (Gegenstueck zum Archivieren, s. Engine._unarchiveSeason).
        // Nur eigene Zeilen: _mine haelt fremde Spielstaende raus, ein Loeschlauf darf nicht ueber
        // den Tellerrand des aktuellen Stands hinausgreifen.
        deleteSeason: function (y) {
            if (!y) return Promise.resolve(0);
            return open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var t = db.transaction(['champions', 'season_tables', 'relegation'], 'readwrite');
                    var weg = 0;
                    var cur = function (store, pruef) {
                        var req = t.objectStore(store).openCursor();
                        req.onsuccess = function (e) {
                            var c = e.target.result;
                            if (!c) return;
                            if (_mine(c.value) && pruef(c.value)) { c.delete(); weg++; }
                            c.continue();
                        };
                    };
                    cur('champions',    function (r) { return r.y === y; });
                    cur('season_tables', function (r) { return r.y === y; });
                    cur('relegation',   function (r) { return r.y === y; });
                    t.oncomplete = function () { resolve(weg); };
                    t.onerror = function () { reject(t.error); };
                    t.onabort = function () { reject(t.error); };
                });
            }).catch(function () { return 0; });
        },

        // Bestand für Engine._chronikHeilen: eigene Meister ab Startjahr (mit Schlüssel k), Relegation {y: Zeile}, Tabellen {y: 1} (eine
        // Saison wird in EINER Transaktion geschrieben, die Bundesliga-Tabelle steht für alle)
        chronikStand: function (abJahr, jahre) {
            return open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var t = db.transaction(['champions', 'season_tables', 'relegation'], 'readonly'), D = { ch: [], rel: {}, tab: {} };
                    t.objectStore('champions').getAll().onsuccess = function (e) { D.ch = e.target.result.filter(function (r) { return _mine(r) && jahr(r.y) >= abJahr; }); };
                    t.objectStore('relegation').getAll().onsuccess = function (e) { e.target.result.forEach(function (r) { if (_mine(r) && jahr(r.y) >= abJahr) D.rel[r.y] = r; }); };
                    (jahre || []).forEach(function (y) { t.objectStore('season_tables').get(y + '|1').onsuccess = function (e) { if (_mine(e.target.result)) D.tab[y] = 1; }; });
                    t.oncomplete = function () { resolve(D); };
                    t.onerror = t.onabort = function () { reject(t.error); };
                });
            }).catch(function () { return null; });
        },
        deleteChampions: function (keys) {
            return open().then(function (db) {
                return writeTx(db, ['champions'], function (t) { var s = t.objectStore('champions'); keys.forEach(function (k) { s.delete(k); }); });
            }).catch(function () {});
        },

        // Alle eigenen Zeilen AB Saison y (einschließlich) entfernen – ein Cursor je Store statt deleteSeason je Saison.
        // Für Import/Auto-Save (Chronik auf den geladenen Stand zurückschneiden) und „Multi-Sim rückgängig“.
        // Liefert die Zahl gelöschter Zeilen, 0 bei blockiertem IDB.
        deleteAb: function (y) {
            var ab = jahr(y);
            if (!ab) return Promise.resolve(0);
            return open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var t = db.transaction(['champions', 'season_tables', 'relegation'], 'readwrite');
                    var weg = 0;
                    ['champions', 'season_tables', 'relegation'].forEach(function (store) {
                        var req = t.objectStore(store).openCursor();
                        req.onsuccess = function (e) {
                            var c = e.target.result;
                            if (!c) return;
                            if (_mine(c.value) && jahr(c.value.y) >= ab) { c.delete(); weg++; }
                            c.continue();
                        };
                    });
                    t.oncomplete = function () { resolve(weg); };
                    t.onerror = function () { reject(t.error); };
                    t.onabort = function () { reject(t.error); };
                });
            }).catch(function () { return 0; });
        },

        // Ältere Chronik für die Exportdatei (Feld chr, 31.12.2026): eigene Zeilen ab Startjahr, die NICHT im Spielstand stehen
        // (ohne = {Saison: 1}, das 50-Saisons-Fenster) – vorher fehlten sie nach einem Import auf einem anderen Gerät.
        // {v, ids:[Verein], f:[Feld], t:[[y, lid, [[idNr, Werte je Feld …]], Zusatzfelder?]], c:[[lid, y, idNr]], r:[Relegationszeile]},
        // null = nichts Älteres, Fehler = Datenbank nicht lesbar
        exportChronik: function (abJahr, ohne) {
            return openOderBlockiert().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var C = { v: 1, ids: [], f: [], t: [], c: [], r: [] }, nr = {}, fnr = {};
                    var id = function (i) { if (nr[i] === undefined) { nr[i] = C.ids.length; C.ids.push(i); } return nr[i]; };
                    var gilt = function (r) { return _mine(r) && jahr(r.y) >= abJahr && !ohne[r.y]; };
                    var t = db.transaction(['champions', 'season_tables', 'relegation'], 'readonly');
                    t.objectStore('season_tables').openCursor(IDBKeyRange.lowerBound(String(abJahr))).onsuccess = function (e) {
                        var c = e.target.result; if (!c) return;
                        var r = c.value;
                        if (gilt(r)) {
                            var satz = [r.y, r.lid, (r.rows || []).map(function (z) {
                                var a = [id(z.id)];
                                Object.keys(z).forEach(function (k) { if (k === 'id' || z[k] === undefined) return; if (fnr[k] === undefined) { fnr[k] = C.f.length + 1; C.f.push(k); } a[fnr[k]] = z[k]; });
                                for (var i = 0; i < a.length; i++) if (a[i] === undefined) a[i] = null;
                                return a;
                            })], x = {};
                            Object.keys(r).forEach(function (k) { if (['key', 'y', 'lid', 'rows', 'sid'].indexOf(k) < 0) x[k] = r[k]; });
                            if (Object.keys(x).length) satz.push(x);
                            C.t.push(satz);
                        }
                        c.continue();
                    };
                    t.objectStore('champions').getAll().onsuccess = function (e) { e.target.result.forEach(function (r) { if (gilt(r)) C.c.push([r.lid, r.y, id(r.id)]); }); };
                    t.objectStore('relegation').getAll().onsuccess = function (e) { e.target.result.forEach(function (r) { if (gilt(r)) { var k = Object.assign({}, r); delete k.sid; C.r.push(k); } }); };
                    t.oncomplete = function () { resolve(C.t.length || C.c.length || C.r.length ? C : null); };
                    t.onerror = t.onabort = function () { reject(t.error); };
                });
            });
        },
        // Gegenstück: Chronik aus der Datei unter der Kennung sid ablegen, nur Saisons vor bisJahr. EINE Transaktion – ganz oder gar nicht.
        // Tabellen und Relegation ersetzen Vorhandenes (die Datei ist der geladene Stand), Meister nur, wo die Saison noch keinen hat.
        // → Zahl der Saisons; Fehler, wenn die Datenbank nicht schreibbar ist
        importChronik: function (C, sid, bisJahr) {
            if (!C || C.v !== 1 || !sid) return Promise.resolve(0);
            return openOderBlockiert().then(function (db) {
                var jahre = {};
                return writeTx(db, ['champions', 'season_tables', 'relegation'], function (t) {
                    var tab = t.objectStore('season_tables'), ch = t.objectStore('champions'), rel = t.objectStore('relegation');
                    (C.t || []).forEach(function (s) {
                        if (!(jahr(s[0]) < bisJahr)) return;
                        jahre[s[0]] = 1;
                        tab.put(Object.assign({}, s[3] || {}, { key: s[0] + '|' + s[1], y: s[0], lid: s[1], sid: sid, rows: s[2].map(function (a) {
                            var z = { id: C.ids[a[0]] }; for (var i = 1; i < a.length; i++) if (a[i] !== null) z[C.f[i - 1]] = a[i]; return z;
                        }) }));
                    });
                    (C.r || []).forEach(function (r) { if (jahr(r.y) < bisJahr) rel.put(Object.assign({}, r, { sid: sid })); });
                    ch.getAll().onsuccess = function (e) {
                        var da = {}; e.target.result.forEach(function (r) { if (r.sid === sid) da[r.lid + '|' + r.y] = 1; });
                        (C.c || []).forEach(function (c) { if (jahr(c[1]) < bisJahr && !da[c[0] + '|' + c[1]]) ch.add({ lid: c[0], y: c[1], id: C.ids[c[2]], sid: sid }); });
                    };
                }).then(function () { return Object.keys(jahre).length; });
            });
        },

        // Sicherungsplatz (ein Eintrag, k = 'mega'): put überschreibt, get liefert null wenn leer/blockiert
        blockiert: function () { return _blockiert; },
        putSicherung: function (obj) {
            return openOderBlockiert().then(function (db) {
                return writeTx(db, ['sicherung'], function (t) { t.objectStore('sicherung').put(Object.assign({ k: 'mega' }, obj)); });
            }).then(function () { return true; }, function () { return false; });
        },
        getSicherung: function () {
            return openOderBlockiert().then(function (db) {
                return new Promise(function (resolve) {
                    var req = db.transaction('sicherung', 'readonly').objectStore('sicherung').get('mega');
                    req.onsuccess = function () { resolve(req.result || null); };
                    req.onerror = function () { resolve(null); };
                });
            }).catch(function () { return null; });
        },
        clearSicherung: function () {
            return open().then(function (db) {
                return writeTx(db, ['sicherung'], function (t) { t.objectStore('sicherung').clear(); });
            }).catch(function () {});
        },

        clear: function () {
            return open().then(function (db) {
                return writeTx(db, ['champions', 'relegation', 'season_tables', 'sicherung'], function (t) {
                    t.objectStore('champions').clear();
                    t.objectStore('relegation').clear();
                    t.objectStore('season_tables').clear();
                    t.objectStore('sicherung').clear();
                });
            }).catch(function () {});
        }
    };
})();
