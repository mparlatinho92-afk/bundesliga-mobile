Object.assign(App, {
showPokal: function() {
    if (this.activeLeague !== '__pokal__' || this.viewHistoryOffset !== null) this.pokalHistY = null;   // historische Saison nur innerhalb des Pokals
    if (this.activeLeague !== '__pokal__') this._pokalStandAn = false;   // „Stand zeigen“ bei jedem Öffnen wieder aus (kein Spoiler)
    this.activeLeague = '__pokal__';
    this.viewArchivedSeason = null; // Pokal hat keine archivierten Liga-Tabellen
    localStorage.setItem('ba_lastLeague', '__pokal__');
    // Aus History lesen wenn Archiv-Modus, sonst aktuellen Pokal
    const histEntry = this.viewHistoryOffset !== null ? Engine.history[this.viewHistoryOffset] : null;
    const pokal = (histEntry?.pokal) || Engine.pokal;
    // auch beim Blättern in einer früheren Saison – sonst ging „NEU“ dort nie weg (Nutzer 26.12.2026)
    if (Engine.pokal && (this.viewHistoryOffset === null || Engine.pokal.hasNewResults)) { Engine.pokal.hasNewResults = false; Engine.saveGame(); }
    this.renderSidebar();
    document.getElementById('league-title').innerHTML = `<img src="${pokalLogo(this.pokalHistY)}"><span class="lt-name">DFB-Pokal</span>`;
    // Reiter wie bei den Ligen (Nutzer 31.10.2026): oben Saison | Ewige Tabelle | Sieger | Rekorde, die Runden nur unter „Saison“
    const OBEN = [[-2, 'Ewige Tabelle'], [-3, '🏆 Sieger'], [-5, 'Rekorde']];
    const reiter = runden => this._cupReiter('App.switchPokalTab', this.pokalTab, OBEN, runden, this._swNavBtn(this._viewedSeason()));
    const rundenAkt = p => p ? [[-1, 'Teilnehmerfeld'], [-4, 'Lostöpfe'], [-6, 'Stand']].concat(p.rounds.map((r, i) => [i, r.name, !r.played && !r.matches.length])) : [];
    // Historische Saison (app/pokal_hist.js): dieselben Reiter, unter „Saison“ die Runden von damals, nur lesend
    const hs = this.pokalHistY && this._pokalHistSaison(this.pokalHistY);
    if (hs) {
        if (this.pokalTab >= hs.r.length || this.pokalTab === -1 || this.pokalTab === -4 || this.pokalTab === -6) this.pokalTab = hs.r.length - 1;
        const inhalt = this.pokalTab === -2 ? this._renderEwigePokalTabelle() : this.pokalTab === -3 ? this._renderPokalSiegerliste()
            : this.pokalTab === -5 ? this._renderPokalRecords() : this._pokalHistRunde(this.pokalTab);
        document.getElementById('content').innerHTML = this._pokalHistLeiste() + reiter(hs.r.map((r, i) => [i, r.n])) + inhalt;
        this._applyScroll(); return;
    }
    if (this.pokalTab === -2) {
        document.getElementById('content').innerHTML = reiter(rundenAkt(pokal)) + this._renderEwigePokalTabelle();
        this._applyScroll(); return;
    }
    if (this.pokalTab === -5) {
        document.getElementById('content').innerHTML = reiter(rundenAkt(pokal)) + this._renderPokalRecords();
        this._applyScroll(); return;
    }
    if (this.pokalTab === -3) {
        document.getElementById('content').innerHTML = reiter(rundenAkt(pokal)) + this._renderPokalSiegerliste();
        this._applyScroll(); return;
    }
    if (!pokal) {
        document.getElementById('content').innerHTML = reiter([]) + `<div style="padding:20px;opacity:0.5;">Kein Pokal aktiv. Starte eine neue Saison via Reset.</div>`;
        return;
    }
    const pThumb = t => t?.thumb || GAME_DATA.teams[t?.id]?.thumb || '';
    const pImg = (t, size) => { const s = pThumb(t); return s ? `<img src="${s}" width="${size}" height="${size}" loading="lazy" style="object-fit:contain;vertical-align:middle;margin-right:4px;flex-shrink:0;">` : ''; };
    const pLiga = t => Engine.leagues[t?.leagueId]?.name || '';
    const tabsHtml = reiter(rundenAkt(pokal));
    let matchHtml = '';
    if (this.pokalTab === -1) {
        // Teilnehmerfeld: nach Qualifikationsgrund gruppiert (Bundesliga / 2.BL / 3.Liga / Vertreter der Landesverbände je Verband)
        // → Liga (aktuelle Saison) steht seitlich am Verein, der Verband ist die Überschrift
        const allIds = [];
        (pokal.rounds[0]?.matches || []).forEach(m => { allIds.push(m.hId, m.aId); });
        const entOf = id => (pokal.entrants && pokal.entrants[id]) || {};
        const teamObj = id => Engine.teams[id] || GAME_DATA.teams[id];
        const prevHistIdx = this.viewHistoryOffset !== null ? this.viewHistoryOffset - 1 : Engine.history.length - 1;
        const prevTeams = Engine.history[prevHistIdx]?.teams || {};
        const prevRank = id => prevTeams[id]?.rank ?? 999;
        const lvlOf = id => Engine.leagues[teamObj(id)?.leagueId]?.level ?? 99;
        const topfBadge = id => {
            const e = entOf(id);
            if (!e.topf) return '';
            const col = e.topf === 1 ? '#7a1a1a' : '#1a3a7a';
            return `<span title="Lostopf" style="flex-shrink:0;font-size:9px;font-weight:bold;padding:1px 5px;border-radius:3px;background:${col};color:#fff;margin-left:2px;white-space:nowrap">T${e.topf}</span>`;
        };
        // Verein-Zeile: Wappen · Name(schrumpfbar) · Liga(seitlich) · Stärke · Topf – nowrap, kein Überlauf auf Mobile
        // Häkchen „Stand zeigen“: Rundenmarke statt Liga-Text, Ausgeschiedene blass
        const standAn = !!this._pokalStandAn;
        const teamRow = id => {
            const t = teamObj(id);
            // heutige Liga nur, wenn sie von der Vorsaison abweicht (Auf-/Absteiger) – kurz, sonst bleibt zweispaltig kein Platz für den Namen
            const vl = entOf(id).vl || prevTeams[id]?.leagueId, jetzt = t?.leagueId;
            const lv = x => Engine.leagues[x]?.level ?? 99, istVP = entOf(id).type === 'VP' || entOf(id).type === 'fill', wechsel = !istVP && vl && jetzt && vl !== jetzt && !standAn;
            const pfeil = wechsel ? `<span title="${lv(jetzt) < lv(vl) ? 'Aufsteiger' : 'Absteiger'}, jetzt ${Engine.leagues[jetzt]?.name || ''}" style="flex-shrink:0;font-size:10px;font-weight:bold;color:${lv(jetzt) < lv(vl) ? 'var(--c-var-up)' : 'var(--c-var-down)'}">${lv(jetzt) < lv(vl) ? '▲' : '▼'}</span>` : '';
            const liga = standAn || !jetzt || (vl && !istVP) ? '' : (Engine.leagues[jetzt] ? this._nameKurz(jetzt) : '');
            const sAus = standAn && (this._cupStand(pokal, id) || {}).aus;
            return `<div style="display:flex;align-items:center;gap:6px;padding:4px 0;font-size:13px;min-width:0${sAus ? ';opacity:0.5' : ''}"><span title="Platz in der Vorsaison" style="flex:0 0 18px;text-align:right;font-size:11px;opacity:0.45">${vorRang(id) < 999 ? vorRang(id) + '.' : ''}</span>${pImg(t, 18)}<span onclick="App.showSteckbrief('${id}')" style="cursor:pointer;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${t?.name || id}</span>${pfeil}<span style="flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;opacity:0.5">${liga}</span><span style="flex-shrink:0;font-size:11px;opacity:0.35;">${t?.strength != null ? `(${t.strength})` : ''}</span>${topfBadge(id)}${standAn ? this._cupStandPill(pokal, id) : ''}</div>`;
        };
        // Sortierung nach Vorsaison-Platzierung (startRank: Absteiger oben, Aufsteiger ans Ende); Fallback ohne startRank
        // Reihenfolge = Abschlusstabelle der Qualifizierungs-Saison (Nutzer 05.11.2026): Ebene, dann Platz der Vorsaison.
        // Seit v0.8.228.70 kommt das Feld selbst aus der Vorsaison (entrants.vl/vr); ältere Auslosungen gruppieren nach
        // der heutigen Liga, dort stehen Absteiger aus der höheren Liga vorn, Aufsteiger hinten.
        const vorLvl = id => { const v = entOf(id).vl || prevTeams[id]?.leagueId; return v ? (Engine.leagues[v]?.level ?? 99) : 99; };
        const vorRang = id => entOf(id).vr ?? prevRank(id);
        const sortKey = id => vorLvl(id) * 1000 + vorRang(id);
        const nachVorsaison = allIds.some(id => entOf(id).vl);
        const vorJahr = pokal.vj || Engine.history[prevHistIdx]?.year || '';   // die Auslosung kennt ihre Qualifizierungs-Saison
        const group = (heading, ids, sub) => {
            if (!ids.length) return '';
            const ordered = ids.slice().sort((a, b) => sortKey(a) - sortKey(b));
            const hStyle = sub
                ? 'font-size:12px;font-weight:bold;padding:6px 0 2px;'
                : 'font-size:11px;font-weight:bold;opacity:0.5;letter-spacing:1px;padding:8px 0 6px;border-bottom:1px solid var(--border);margin-bottom:4px;';
            return `<div class="pokal-teiln-liga"><div style="${hStyle}">${heading} <span style="opacity:0.5;font-weight:normal">(${ids.length})</span></div>${ordered.map(teamRow).join('')}</div>`;
        };
        const byType = ty => allIds.filter(id => entOf(id).type === ty);
        matchHtml = this._cupStandHaken('dfb', standAn) + `<div class="pokal-teiln${standAn ? ' mit-stand' : ''}">`;
        matchHtml += group('Bundesliga' + (nachVorsaison ? ' ' + vorJahr : ''), byType('BL'));
        matchHtml += group('2. Bundesliga' + (nachVorsaison ? ' ' + vorJahr : ''), byType('2BL'));
        matchHtml += group('3. Liga' + (nachVorsaison ? ' ' + vorJahr : '') + ' (Top 4)', byType('3L'));
        // Vertreter der Landesverbände → je Verband eine Untergruppe (alphabetisch)
        const vpIds = byType('VP');
        if (vpIds.length) {
            const byVb = {};
            vpIds.forEach(id => { const vb = entOf(id).verband || 'Sonstige'; (byVb[vb] = byVb[vb] || []).push(id); });
            matchHtml += `<div style="font-size:11px;font-weight:bold;opacity:0.5;letter-spacing:1px;padding:10px 0 4px;border-bottom:1px solid var(--border);margin-bottom:2px;">VERTRETER DER LANDESVERBÄNDE <span style="opacity:0.7;">(${vpIds.length})</span></div>`;
            Object.keys(byVb).sort((a, b) => a.localeCompare(b, 'de')).forEach(vb => { matchHtml += group(vb, byVb[vb], true); });
        }
        // Auffüller (Sim-Artefakt, falls < 64 sportlich qualifiziert)
        const fillIds = allIds.filter(id => { const ty = entOf(id).type; return ty !== 'BL' && ty !== '2BL' && ty !== '3L' && ty !== 'VP'; });
        matchHtml += group('Weitere Qualifikanten', fillIds);
        matchHtml += '</div>';
    } else if (this.pokalTab === -4) {
        matchHtml = this._renderLostoepfe(pokal);
    } else if (this.pokalTab === -6) {
        const ids = []; (pokal.rounds[0]?.matches || []).forEach(m => ids.push(m.hId, m.aId));
        matchHtml = this._cupStandAnsicht(pokal, ids, id => { const t = Engine.teams[id]; return t && t.leagueId ? this._nameKurz(t.leagueId) : ''; });
    } else {
        const round = pokal.rounds[this.pokalTab];
        if (!round || (!round.played && !round.matches.length)) {
            matchHtml = '<div style="padding:20px;opacity:0.5;">Diese Runde wurde noch nicht gespielt.</div>';
        } else {
            // Termin je Spiel (Tag, Datum aus dem Saisonkalender, Anstoß) – auch ohne Action-Modus; nur laufende Saison.
            // Partien nach Termin sortiert, davor Blöcke je Tag und Anstoßzeit (Nutzerbefund 27.10.2026: Freitagsspiel stand ganz unten)
            const ans = round.matches.map((m, mi) => this.viewHistoryOffset === null ? Engine.pokalAnstoss(this.pokalTab, mi) : null);
            const reihe = round.matches.map((m, mi) => mi);
            const altZeit = this._cupReihe(round, 'pokalAnstoss', this.pokalTab, ans, reihe);
            let blockTag = '', blockZeit = '';
            // Halbzeit-Modus: laufende gestaffelte Zwischenstände dieser Runde (1.HZ→Endstand→Verl.→Elfm.)
            let liveOf = null, liveStage = 0;
            const al = Engine.actionLive;
            if (al && al.pokal && al.round === this.pokalTab && this.viewHistoryOffset === null) {
                liveOf = {}; liveStage = al.stage; (al.live || []).forEach(en => liveOf[en.i] = en);
            }
            // Auffälligste Partie der Runde (Klassensprung/Krimi) → eine Schlagzeile.
            // Spoiler-Sperre: Partien, deren Endstand noch gestaffelt enthüllt wird, sind ausgenommen.
            const spoil = new Set();
            if (liveOf) Object.keys(liveOf).forEach(i => { if (liveStage < liveOf[i].parts.length) spoil.add(+i); });
            const pFeat = this._pokalFeat(round, spoil);
            matchHtml = '<div class="pokal-matches"><div class="pm-header"><span class="pm-home">Heim</span><span class="pm-score"></span><span class="pm-away">Auswärts</span></div>';
            reihe.forEach(e => {
                const abs = e < 0, mi = abs ? -1 - e : e;   // negativ = abgesagte Partie an ihrem alten Termin
                const m = round.matches[mi], h = Engine.teams[m.hId], a = Engine.teams[m.aId];
                const at = abs ? altZeit[mi] : ans[mi];
                if (at && ans.every(Boolean)) {
                    const tag = (Engine._DAY_LABEL[at.d] || at.d) + (at.datum ? ', ' + this._pokalTerminText(at, true).slice(3) : '');
                    if (tag !== blockTag) { matchHtml += `<div class="pm-tag">${tag}</div>`; blockTag = tag; blockZeit = ''; }
                    if (at.t !== blockZeit) { matchHtml += `<div class="pm-zeit">${at.t} Uhr</div>`; blockZeit = at.t; }
                }
                if (abs) { matchHtml += this._cupAbsageZeile(m, h, a); return; }
                let hCls = '', aCls = '', score = '– : –', noteHtml = '';
                const en = liveOf && liveOf[mi];
                if (en) {
                    const parts = en.parts, part = parts[Math.min(liveStage, parts.length) - 1], decided = liveStage >= parts.length;
                    hCls = decided ? (en.winner === 'h' ? 'winner' : 'loser') : '';
                    aCls = decided ? (en.winner === 'a' ? 'winner' : 'loser') : '';
                    score = `${part.h} : ${part.a}`;
                    const lbl = part.label + (decided && en.decided === 'pen' ? ' · i.E.' : '');
                    noteHtml = `<div style="font-size:9px;font-weight:normal;color:var(--c-var-up);">${lbl}</div>`;
                } else {
                    const played = m.hGoals != null;          // pro Spiel enthüllen (Di-Ergebnisse sofort sichtbar)
                    hCls = played ? (m.winnerId === m.hId ? 'winner' : 'loser') : '';
                    aCls = played ? (m.winnerId === m.aId ? 'winner' : 'loser') : '';
                    score = played ? `${m.hGoals} : ${m.aGoals}` : '– : –';
                    const decid = played ? (m.nv ? 'n.V.' : m.penalties ? (m.pso ? `${m.pso} i.E.` : 'i.E.') : '') : '';
                    if (decid) noteHtml = `<div style="font-size:9px;font-weight:normal;color:var(--muted);">${decid}</div>`;
                }
                const hl = (pFeat && pFeat.i === mi) ? this._pokalHeadline(m, h, a, pFeat.k) : '';
                const row = `<div class="pokal-match${hl ? ' pm-nb' : ''}">
                    <div class="pm-team pm-home ${hCls}">${pImg(h,18)}<span onclick="App.showSteckbrief('${m.hId}')" style="cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${h?.name || m.hId}</span><span style="font-size:11px;opacity:0.45;">${h?.strength != null ? ` (${h.strength})` : ''}</span><span class="pm-liga">${pLiga(h)}</span></div>
                    <div class="pm-score">${score}${noteHtml}</div>
                    <div class="pm-team pm-away ${aCls}">${pImg(a,18)}<span onclick="App.showSteckbrief('${m.aId}')" style="cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${a?.name || m.aId}</span><span style="font-size:11px;opacity:0.45;">${a?.strength != null ? ` (${a.strength})` : ''}</span><span class="pm-liga">${pLiga(a)}</span></div>
                </div>`;
                const zus = this._cupZusatz(m, this.viewHistoryOffset === null ? Engine.pokalOrt(this.pokalTab, m) : m.ort);
                matchHtml += hl
                    ? `<div class="pm-wrap">${row}${zus}<div class="pm-line">🏆 <b>${this._pokalFeatLabel(pFeat.k)}</b> · ${hl}</div></div>`
                    : zus ? `<div class="pm-mit">${row}${zus}</div>` : row;
            });
            matchHtml += '</div>';
        }
    }
    const winnerHtml = pokal.winner ? (() => {
        const wt = Engine.teams[pokal.winner];
        return `<div style="margin:16px;padding:16px;background:var(--win-box-bg);border:2px solid var(--c-gold);border-radius:8px;font-size:18px;font-weight:bold;text-align:center;">🏆 Pokalsieger: <span onclick="App.showSteckbrief('${pokal.winner}')" style="cursor:pointer;text-decoration:underline">${wt?.name || pokal.winner}</span>${wt?.strength != null ? `<span style="font-size:14px;opacity:0.5;"> (${wt.strength})</span>` : ''}</div>`;
    })() : '';
    const roundStatus = (() => {
        if (this.pokalTab < 0) return '';
        const r = pokal.rounds[this.pokalTab];
        if (!r || (!r.played && !r.matches.length)) return '';
        const statusStr = r.played ? '✓ Abgeschlossen' : 'Ausstehend';
        // Zeitraum der Runde aus den Anstoßterminen ("Fr 15.08. – Mo 18.08.")
        const ts = this.viewHistoryOffset === null ? r.matches.map((m, i) => Engine.pokalAnstoss(this.pokalTab, i)).filter(a => a && a.datum).sort((a, b) => a.datum - b.datum) : [];
        const tag = a => this._pokalTerminText(a, true);
        const spanne = ts.length ? ' · ' + (tag(ts[0]) === tag(ts[ts.length - 1]) ? tag(ts[0]) : `${tag(ts[0])} – ${tag(ts[ts.length - 1])}`) : '';
        return `<div class="pm-status">${r.name} · ${r.matches.length} Partien${spanne} · ${statusStr}</div>`;
    })();
    const matchSection = this.pokalTab < 0
        ? `<div style="padding:16px;">${matchHtml}</div>`
        : `<div class="pm-toggle" onclick="App.togglePokalMatches()">
            <span>Ergebnisse (${pokal.rounds[this.pokalTab]?.matches.length || 0} Partien)</span>
            <span class="pm-toggle-arrow ${this.pokalMatchesOpen ? 'open' : ''}">▼</span>
           </div>
           ${this.pokalMatchesOpen ? `<div style="padding:0 16px 16px;">${matchHtml}</div>` : ''}`;
    document.getElementById('content').innerHTML = `
        ${tabsHtml}
        ${roundStatus}
        ${matchSection}
        ${winnerHtml}
        <div style="border-top:1px solid var(--border);padding:16px;">
            <div style="font-size:12px;opacity:0.5;margin-bottom:10px;letter-spacing:1px;">BRACKET</div>
            ${this.renderPokalBracket(pokal)}
        </div>`;
    this._applyScroll();
},

switchPokalTab: function(i) { this.pokalTab = i; this.pokalMatchesOpen = true; this.showPokal(); },

// Reiter beider Pokale (Nutzer 31.10.2026 „am besten die reiter dort wie die ligen“): Zeile 1 = Knöpfe wie Abschlusstabelle |
// Ewige Tabelle | Meister der Ligen, „Saison“ davor. Zeile 2 nur unter „Saison“: Teilnehmerfeld … Finale, wischbar (Handy) bzw.
// mit ‹ › und dünnem Scrollbalken (Desktop – im kleinen Fenster waren die letzten Runden sonst unerreichbar).
// fn = 'App.switchPokalTab' | 'App.switchAmateurTab', oben = [[idx, Text]], runden = [[idx, Text, gesperrt]]
_cupReiter: function(fn, aktiv, oben, runden, extra) {   // extra: Knopf rechts außen (🔁 Wechsel)
    const inSaison = runden.some(r => r[0] === aktiv);
    // „Saison“ springt in die jüngste Runde mit Spielen, sonst auf den ersten Reiter (Teilnehmerfeld)
    const ziel = (runden.filter(r => r[0] >= 0 && !r[2]).pop() || runden[0] || [])[0];
    const knopf = (onclick, text, an) => `<button onclick="${onclick}" class="btn" style="padding:4px 12px;font-size:12px;background:${an ? 'var(--border)' : 'var(--panel-3)'};color:var(--text);white-space:nowrap">${text}</button>`;
    let h = `<div class="pk-oben">` + (runden.length ? knopf(`${fn}(${inSaison ? aktiv : ziel})`, 'Saison', inSaison) : '')
        + oben.map(([i, t]) => knopf(`${fn}(${i})`, t, aktiv === i)).join('') + (extra ? `<span style="margin-left:auto;display:flex">${extra}</span>` : '') + `</div>`;
    if (inSaison) {
        h += `<div class="pk-runden"><button class="pk-pfeil" onclick="App._cupRundenBlaettern(this,-1)" title="zurück">‹</button><div class="pokal-tabs">`
            + runden.map(([i, t, gesperrt]) => `<button onclick="${fn}(${i})" class="pokal-tab-btn${aktiv === i ? ' active' : ''}"${gesperrt ? ' disabled' : ''}>${t}</button>`).join('')
            + `</div><button class="pk-pfeil" onclick="App._cupRundenBlaettern(this,1)" title="weiter">›</button></div>`;
        setTimeout(() => this._cupRundenInsBild(), 0);   // erst nach dem Einsetzen messbar
    }
    return h;
},
// Gewählte Runde ganz ins Bild schieben (mit etwas Luft für den Rand-Verlauf bzw. ›)
_cupRundenInsBild: function() {
    document.querySelectorAll('.pk-runden .pokal-tabs').forEach(l => {
        const a = l.querySelector('.active'); if (!a) return;
        if (a.offsetLeft + a.offsetWidth > l.scrollLeft + l.clientWidth - 30) l.scrollLeft = a.offsetLeft + a.offsetWidth - l.clientWidth + 30;
        else if (a.offsetLeft < l.scrollLeft) l.scrollLeft = Math.max(0, a.offsetLeft - 30);
    });
},
_cupRundenBlaettern: function(btn, dir) {
    const l = btn.parentElement.querySelector('.pokal-tabs'); if (l) l.scrollBy({ left: dir * l.clientWidth * 0.7, behavior: 'smooth' });
},

// ── Stand im Pokal (Nutzer 05.11.2026): Teilnehmerfeld bleibt nüchtern, der Stand kommt nur über das Häkchen
// „Stand zeigen“ (bei jedem Öffnen des Pokals wieder aus, kein Spoiler) oder den eigenen Reiter „Stand“.
_CUP_KURZ: { 'Qualifikation': 'Quali', '1. Runde': '1.R', '2. Runde': '2.R', '3. Runde': '3.R', 'Sechzehntelfinale': 'S16', 'Achtelfinale': 'AF', 'Viertelfinale': 'VF', 'Halbfinale': 'HF', 'Finale': 'Finale' },
// Letzte Partie eines Vereins in P → {r, name, gespielt, aus, sieg, gegner} oder null (noch kein Spiel, z. B. Freilos)
_cupStand: function(P, id) {
    if (!P || !P.rounds) return null;
    let s = null;
    P.rounds.forEach((r, i) => (r.matches || []).forEach(m => {
        if (m.hId !== id && m.aId !== id) return;
        const gesp = m.hGoals != null && m.winnerId != null;
        s = { r: i, name: r.name, gespielt: gesp, aus: gesp && m.winnerId !== id, gegner: m.hId === id ? m.aId : m.hId };
    }));
    if (s && P.winner === id) s.sieg = true;
    return s;
},
// Runde, die als nächste ansteht (für Gruppierung/Trichter): gewonnen → die folgende, sonst die eigene; Freilos → 1. Runde
_cupNaechste: function(P, s) { return !s ? 1 : s.gespielt && !s.aus ? s.r + 1 : s.r; },
_cupStandPill: function(P, id) {
    const s = this._cupStand(P, id), st = 'flex-shrink:0;font-size:10px;font-weight:bold;padding:1px 6px;border-radius:9px;white-space:nowrap;';
    if (s && s.sieg) return `<span style="${st}background:var(--c-gold);color:#000">Sieger</span>`;
    if (s && s.aus) return `<span style="${st}border:1px solid var(--border);color:var(--muted)">Aus ${this._CUP_KURZ[s.name] || s.name}</span>`;
    const k = this._cupNaechste(P, s), r = P.rounds[k];
    return `<span style="${st}background:var(--c-win);color:#fff">● ${r ? (this._CUP_KURZ[r.name] || r.name) : 'dabei'}</span>`;
},
// Häkchen über dem Teilnehmerfeld; cup = 'dfb' | 'ama'
_cupStandHaken: function(cup, an) {
    return `<label style="display:flex;align-items:center;gap:8px;padding:0 0 8px;font-size:13px;cursor:pointer;white-space:nowrap"><input type="checkbox" ${an ? 'checked' : ''} onchange="App._cupStandSchalten('${cup}', this.checked)" style="width:18px;height:18px;margin:0;flex-shrink:0;accent-color:var(--c-win)">Stand zeigen<span style="font-size:11px;color:var(--muted);white-space:normal">wer noch dabei ist · beim nächsten Öffnen wieder aus</span></label>`;
},
_cupStandSchalten: function(cup, an) {
    if (cup === 'dfb') { this._pokalStandAn = an; this.showPokal(); }
    else { this._amaStandAn = an; this.showAmateurpokal(); }
},
// Reiter „Stand“: oben der Trichter (Vereine je Runde), darunter die Vereine nach erreichter Runde.
// ids = Teilnehmer, info(id) = rechte Spalte (Liga bzw. Landesverband)
_cupStandAnsicht: function(P, ids, info) {
    if (!P || !P.rounds) return '<div style="padding:20px;opacity:0.5;">Kein Wettbewerb aktiv.</div>';
    const st = {}; ids.forEach(id => st[id] = this._cupStand(P, id));
    const n = P.rounds.map(r => { const s = new Set(); (r.matches || []).forEach(m => { s.add(m.hId); s.add(m.aId); }); return s.size; });
    const max = Math.max(1, ...n);
    let h = `<div style="font-size:11px;font-weight:bold;opacity:0.5;letter-spacing:1px;margin-bottom:4px">WER KOMMT WIE WEIT</div>`;
    P.rounds.forEach((r, i) => {
        const offen = !r.played && !(r.matches || []).length;
        h += `<div style="display:flex;align-items:center;gap:8px;font-size:12px;padding:2px 0;${offen ? 'opacity:0.35' : ''}"><span style="flex:0 0 112px;white-space:nowrap">${r.name}</span><span style="flex:1 1 auto;height:10px;background:var(--panel-3);border-radius:5px;overflow:hidden"><span style="display:block;height:100%;width:${offen ? 0 : n[i] / max * 100}%;background:${r.played ? 'var(--c-win)' : 'var(--c-gold)'}"></span></span><span style="flex:0 0 34px;text-align:right">${offen ? '–' : n[i]}</span></div>`;
    });
    const tm = id => Engine.teams[id] || GAME_DATA.teams[id];
    const kopf = (t, k) => `<div style="font-size:11px;font-weight:bold;opacity:0.55;letter-spacing:1px;padding:12px 0 6px;border-bottom:1px solid var(--border);margin-bottom:4px">${t} <span style="opacity:0.7;font-weight:normal">(${k})</span></div>`;
    const zeile = (id, blass) => {
        const t = tm(id), s = t?.thumb || GAME_DATA.teams[id]?.thumb;
        return `<div style="display:flex;align-items:center;gap:6px;padding:4px 0;font-size:13px;min-width:0;${blass ? 'opacity:0.6' : ''}">${s ? `<img src="${s}" width="18" height="18" loading="lazy" style="object-fit:contain;flex-shrink:0">` : '<span style="width:18px;flex-shrink:0"></span>'}<span onclick="App.showSteckbrief('${id}')" style="cursor:pointer;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t?.name || id}</span><span style="flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;opacity:0.5">${info(id) || ''}</span><span style="flex-shrink:0;font-size:11px;opacity:0.35">${t?.strength != null ? `(${t.strength})` : ''}</span></div>`;
    };
    const sv = id => (P.st ? P.st[id] : tm(id)?.strength) || 0, srt = a => a.sort((x, y) => sv(y) - sv(x));
    const sieger = ids.filter(id => st[id] && st[id].sieg);
    if (sieger.length) h += kopf('POKALSIEGER', 1) + sieger.map(id => zeile(id)).join('');
    for (let k = P.rounds.length - 1; k >= 0; k--) {
        const drin = srt(ids.filter(id => !(st[id] && (st[id].aus || st[id].sieg)) && this._cupNaechste(P, st[id]) === k));
        if (drin.length) h += kopf(`NOCH DABEI · ${P.rounds[k].name.toUpperCase()}`, drin.length) + drin.map(id => zeile(id)).join('');
    }
    for (let k = P.rounds.length - 1; k >= 0; k--) {
        const aus = srt(ids.filter(id => st[id] && st[id].aus && st[id].r === k));
        if (aus.length) h += kopf(`AUS · ${P.rounds[k].name.toUpperCase()}`, aus.length) + aus.map(id => zeile(id, true)).join('');
    }
    return h;
},

// Lostöpfe-Übersicht: 2 Töpfe nach Stärke (kein Nord/Süd – das kennt der DFB-Pokal national nicht)
_renderLostoepfe: function(pokal) {
    if (!pokal || !pokal.entrants) return '<div style="padding:20px;opacity:0.5;">Keine Auslosung vorhanden.</div>';
    const ids = Object.keys(pokal.entrants).filter(id => pokal.entrants[id].topf);
    if (!ids.length) return '<div style="padding:20px;opacity:0.5;">Für diese Saison sind keine Lostöpfe gespeichert (älterer Spielstand).</div>';
    const lvlOf = t => parseInt((t?.leagueId || '99').split('-')[0]) || 99;
    const pThumb = t => t?.thumb || GAME_DATA.teams[t?.id]?.thumb || '';
    const renderTopf = (n, title, desc) => {
        const list = ids.filter(id => pokal.entrants[id].topf === n)
            .map(id => Engine.teams[id] || GAME_DATA.teams[id])
            .filter(Boolean)
            .sort((a, b) => lvlOf(a) - lvlOf(b) || (b.strength || 0) - (a.strength || 0));
        let h = `<div style="flex:1;min-width:240px"><div style="font-weight:bold;font-size:13px;margin-bottom:2px">${title} <span style="opacity:0.5;font-size:11px">(${list.length})</span></div><div style="font-size:11px;opacity:0.5;margin-bottom:8px">${desc}</div>`;
        list.forEach(t => {
            const s = pThumb(t);
            h += `<div style="display:flex;align-items:center;gap:6px;padding:3px 0;font-size:13px">${s ? `<img src="${s}" width="18" height="18" style="object-fit:contain;vertical-align:middle;flex-shrink:0">` : ''}<span onclick="App.showSteckbrief('${t.id}')" style="cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${t.name}</span><span style="font-size:10px;opacity:0.4">${Engine.leagues[t.leagueId]?.name || ''}</span></div>`;
        });
        return h + '</div>';
    };
    return `<div style="padding:12px">
        <div style="font-size:11px;opacity:0.6;margin-bottom:12px;line-height:1.5">Auslosung 1. Runde: jedes <b>Topf-2</b>-Team (Heimrecht) wird gegen ein zufälliges <b>Topf-1</b>-Team gezogen. Kein Nord/Süd – das gibt es im DFB-Pokal national nicht.</div>
        <div style="display:flex;flex-wrap:wrap;gap:28px">
            ${renderTopf(1, '🟥 Topf 1 – Setzlager', 'Stärkste Hälfte: Bundesliga + beste 2.&nbsp;Bundesliga')}
            ${renderTopf(2, '🟦 Topf 2 – Heimrecht', 'Schwächere Hälfte: schwache 2.BL/3.&nbsp;Liga, Verbandspokalsieger, Amateure')}
        </div></div>`;
},
togglePokalMatches: function() { this.pokalMatchesOpen = !this.pokalMatchesOpen; this.showPokal(); },

_pokalSortBy: function(col) {
    if (!this._pokalSort) this._pokalSort = { col: 'wins', dir: 1 };
    if (this._pokalSort.col === col) this._pokalSort.dir *= -1;
    else { this._pokalSort.col = col; this._pokalSort.dir = 1; }
    this.showPokal();
},

// Spalte „Zuletzt“ der Ewigen Pokaltabelle (Sheet 28.10.2026): letzte Teilnahme je Verein bis zum gezeigten Stand.
// Schlüssel = Startjahr, Saisons mit „/“ + 0,5 (sonst kollidieren „1963“ und „1963/64“). Quellen: historischer Pokal,
// archive.cups.p[id].zl (ab v0.8.228.35 beim Archivieren), history-Fenster, laufender Wettbewerb. histY = nur Historie bis
// dahin, idx = Saison-Stepper (Archivwert nur, wenn er nicht jünger ist). Liefert { von(id) -> Schlüssel, text(Schlüssel) }.
_pokalZuletzt: function(histY, idx) {
    const k = y => (parseInt(y) || 0) + (String(y).indexOf('/') >= 0 ? 0.5 : 0);
    const Z = {}, lbl = {}, setz = (id, n) => { if (id && n > (Z[id] || 0)) Z[id] = n; };
    const hist = this._pokalHistDa() ? POKAL_HIST.saisons : [];
    const cap = histY ? k(histY) : idx === null ? Infinity : k((Engine.history[idx] || {}).year);
    hist.forEach(s => { lbl[k(s.y)] = s.y; if (k(s.y) <= cap) (this._pokalHistFeld(s.y) || []).forEach(id => setz(id, k(s.y))); });
    if (!histY) {
        const teil = (p, n) => ((p && p.rounds && p.rounds[0] || {}).matches || []).forEach(m => { setz(m.hId, n); setz(m.aId, n); });
        const perm = (Engine.archive && Engine.archive.cups && Engine.archive.cups.p) || {};
        for (const id in perm) if (perm[id].zl && perm[id].zl + 0.5 <= cap) setz(id, perm[id].zl + 0.5);
        (Engine.history || []).forEach((h, i) => { if (idx === null || i <= idx) teil(h.pokal, k(h.year)); });
        if (idx === null) teil(Engine.pokal, Engine.startYear + Engine.currentSeasonOffset + 0.5);
    }
    return { von: id => Z[id] || 0, text: n => !n ? '—' : lbl[n] || this._seasonStrOf(Math.floor(n)) };
},

// Anstoß eines Pokalspiels als Text: 'Sa 16.08.<br>15:30' (ohne Kalender 'Sa 15:30'); nurTag = 'Sa 16.08.'
// Reihenfolge einer Pokalrunde nach Tag und Anstoß; Abgesagtes steht zusätzlich an seinem alten Termin (Eintrag -1 - Index), wie in der
// Liga (Nutzer 28.12.2026, Variante A). Rückgabe: { Index: alter Anstoß }
_cupReihe: function(round, fn, ri, ans, reihe) {
    const alt = {};
    if (!ans.length || !ans.every(Boolean)) return alt;
    round.matches.forEach((m, i) => { if (m.vl) { alt[i] = Engine[fn](ri, i, true); reihe.push(-1 - i); } });
    const at = e => e < 0 ? alt[-1 - e] : ans[e], kal = e => e >= 0 && round.matches[e].vl ? Engine._cupTermin(round, round.matches[e]) : 0;
    reihe.sort((x, y) => kal(x) - kal(y) || Engine._slotSort(at(x).d, at(x).t) - Engine._slotSort(at(y).d, at(y).t) || x - y);
    return alt;
},
_cupTag: function(iso) { const d = new Date(iso + 'T12:00:00'); return `${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()]} ${iso.slice(8)}.${iso.slice(5, 7)}.`; },
// Abgesagte Partie an ihrem ursprünglichen Termin: grau, „abges.“/„verl.“ statt Ergebnis, darunter Grund und neuer Termin
_cupAbsageZeile: function(m, h, a) {
    const v = m.vl[0], img = t => { const s = (t && t.thumb) || ''; return s ? `<img src="${s}" width="18" height="18" loading="lazy" style="object-fit:contain;flex-shrink:0;margin-right:4px">` : ''; };
    const seite = (t, id, c) => `<div class="pm-team ${c}">${img(t)}<span onclick="App.showSteckbrief('${id}')" style="cursor:pointer">${(t && t.name) || id}</span></div>`;
    return `<div class="pm-mit pm-abs"><div class="pokal-match pm-nb">${seite(h, m.hId, 'pm-home')}<div class="pm-score">${v.g === 'wetter' ? 'abges.' : 'verl.'}</div>${seite(a, m.aId, 'pm-away')}</div>`
        + `<div class="res-nh">${v.g === 'wetter' ? '☔ Platz unbespielbar' : '🗓 Spiel verlegt'} · neu: ${this._cupTag(v.b)}</div></div>`;
},
// Zeile unter einer Partie: Ausweichstadion und Nachholspiel (auch erneut abgesagt)
_cupZusatz: function(m, ort) {
    const t = [];
    if (ort) t.push(`🏟 in ${ort.ort && !String(ort.stad).includes(ort.ort) ? ort.ort + ', ' : ''}${ort.stad}`);
    if (m.vl) t.push(`Nachholspiel vom ${this._cupTag(m.vl[0].a)}${m.vl.length > 1 ? `, am ${this._cupTag(m.vl[1].a)} erneut abgesagt` : ''}`);
    return t.length ? `<div class="res-nh">${t.join(' · ')}</div>` : '';
},
_pokalTerminText: function(a, nurTag) {
    if (!a) return '';
    if (!a.datum) return nurTag ? a.d : `${a.d} ${a.t}`;
    const tag = `${a.d} ${String(a.datum.getDate()).padStart(2, '0')}.${String(a.datum.getMonth() + 1).padStart(2, '0')}.`;
    return nurTag ? tag : `${tag}<br>${a.t}`;
},

_renderEwigePokalTabelle: function() {
    const history = Engine.history || [];
    const seasonSync = this.viewHistoryOffset !== null;
    const idx = seasonSync ? this.viewHistoryOffset : this.ewigeSeasonIdx;
    const sort = this._pokalSort || { col: 'wins', dir: 1 };
    // Historischer Pokal 1935–2024/25 (app/pokal_hist.js): immer die Basis. In einer historischen Saison (App.pokalHistY)
    // zeigt die Tabelle den Stand nach DIESER Saison – nur Historie, keine Sim-Saisons.
    const histY = this.pokalHistY && this._pokalHistSaison(this.pokalHistY) ? this.pokalHistY : null;
    const histJahre = this._pokalHistDa() ? POKAL_HIST.saisons.map(s => s.y) : [];

    const computeTable = (upToIdx, histBis) => {
        const et = {};
        const mk = id => { if (!et[id]) et[id] = { wins: 0, seasons: 0, sp: 0, w: 0, d: 0, l: 0 }; };
        const hb = histBis !== undefined ? (histBis ? this._pokalHistSumme(histBis) : {}) : this._pokalHistSumme(null);
        for (const id in hb) { mk(id); const q = hb[id]; ['wins','seasons','sp','w','d','l'].forEach(k => et[id][k] += q[k]); }
        const addPokal = (p, sg) => {
            if (!p) return;
            const s = sg || 1;
            const part = new Set();
            (p.rounds[0]?.matches || []).forEach(m => { part.add(m.hId); part.add(m.aId); });
            part.forEach(id => { mk(id); et[id].seasons += s; });
            p.rounds.forEach(round => {
                if (!round.played) return;
                round.matches.forEach(m => {
                    mk(m.hId); mk(m.aId);
                    const draw = m.hGoals === m.aGoals;
                    const hWon = m.winnerId === m.hId;
                    et[m.hId].sp += s; et[m.aId].sp += s;
                    if (draw)      { et[m.hId].d += s; et[m.aId].d += s; }
                    else if (hWon) { et[m.hId].w += s; et[m.aId].l += s; }
                    else           { et[m.aId].w += s; et[m.hId].l += s; }
                });
            });
            if (p.winner) { mk(p.winner); et[p.winner].wins += s; }
        };
        // Basis sind die DAUERHAFTEN Summen (Engine.archive.cups.p, jede je archivierte Saison).
        // Bis v0.8.126 wurde hier nur das 50er-history-Fenster aufaddiert - die "ewige" Tabelle war
        // damit ein rollendes Fenster. Der Saison-Stepper zieht jetzt die juengeren Fenster-Saisons
        // wieder ab, statt die aelteren gar nicht erst zu kennen.
        const perm = histBis !== undefined ? {} : (Engine.archive && Engine.archive.cups && Engine.archive.cups.p) || {};
        for (const id in perm) { mk(id); const q = perm[id]; ['wins','seasons','sp','w','d','l'].forEach(k => et[id][k] += (q[k] || 0)); }
        if (histBis !== undefined) { /* nur Historie */ }
        else if (upToIdx === null) addPokal(Engine.pokal, 1);
        else for (let i = history.length - 1; i > upToIdx; i--) addPokal(history[i].pokal, -1);
        const rows = Object.entries(et).filter(([, e]) => e.seasons > 0 || e.sp > 0).map(([id, e]) => {
            const pts = e.w * 3 + e.d;
            return { id, name: this._pokalHistDa() ? this._pokalHistName(id) : ((Engine.teams[id] || GAME_DATA.teams[id] || {}).name || id), ...e, pts, pps: e.sp > 0 ? pts / e.sp : 0 };
        });
        rows.sort((a, b) => b.wins - a.wins || b.pts - a.pts);
        const ranks = {};
        rows.forEach((e, i) => ranks[e.id] = i + 1);
        return { rows, ranks };
    };

    const { rows, ranks } = histY ? computeTable(null, histY) : computeTable(idx);
    const zl = this._pokalZuletzt(histY, idx);
    rows.forEach(e => e.zl = zl.von(e.id));
    // Hervorhebung: Feld der Saison, deren Stand gezeigt wird (Aktuell = laufendes Feld, historische Saison = Feld von damals)
    const teil = histY ? this._pokalHistFeld(histY) : this._teilnehmerCup('p', idx);
    let prevRanks = null;
    if (histY) { const hi = histJahre.indexOf(histY); prevRanks = hi > 0 ? computeTable(null, histJahre[hi - 1]).ranks : null; }
    else {
        const prevIdx = idx === null ? (history.length > 0 ? history.length - 1 : null) : idx - 1;
        prevRanks = prevIdx !== null && prevIdx >= 0 ? computeTable(prevIdx).ranks : null;
    }

    // Anwenden der Nutzersortierung
    const fns = {
        wins:    (a,b) => b.wins - a.wins || b.pts - a.pts,
        pts:     (a,b) => b.pts - a.pts,
        pps:     (a,b) => b.pps - a.pps,
        w:       (a,b) => b.w - a.w,
        d:       (a,b) => b.d - a.d,
        l:       (a,b) => b.l - a.l,
        sp:      (a,b) => b.sp - a.sp,
        seasons: (a,b) => b.seasons - a.seasons,
        zl:      (a,b) => b.zl - a.zl || b.wins - a.wins || b.pts - a.pts,
        name:    (a,b) => a.name.localeCompare(b.name),
    };
    rows.sort((a, b) => sort.dir * (fns[sort.col] || fns.wins)(a, b));

    const seasonLabel = i => i === null ? 'Aktuell' : (history[i] ? history[i].year : `Saison ${i + 1}`);
    // Alle Spalten auch auf dem Handy, Reihenfolge wie die Ewige Tabelle der Ligen – die Seite wischt seitlich wie dort
    // (Nutzer 31.10.2026 „spalten mit angehen“; vorher blendeten pc-md/pc-lg S/U/N, Pkt./Sp., Sp. und Sais. unter 500/720 px aus)
    let out = '';

    if (histY) {
        out += `<div style="padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;text-align:center;">
            <span style="opacity:0.85;font-weight:bold;">Stand nach Saison ${histY}</span> ${teil ? this._aktLegende(histY) : ''}
        </div>`;
    } else if (seasonSync) {
        out += `<div style="padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);font-size:13px;text-align:center;">
            <span style="opacity:0.85;font-weight:bold;">Stand nach Saison ${seasonLabel(idx)}</span>
            <span style="opacity:0.4;font-size:11px;margin-left:8px;">(folgt Saisonansicht)</span>
            ${teil ? this._aktLegende(history[idx]?.year) : ''}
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
        if (teil) out += `<div style="padding:4px 15px;border-bottom:1px solid var(--border);">${this._aktLegende(idx === null ? null : history[idx]?.year)}</div>`;
    }

    if (!rows.length) return out + '<div style="padding:20px;opacity:0.5;text-align:center;">Noch keine Pokaldaten vorhanden.</div>';

    const th = (col, label, tip) => {
        const active = sort.col === col;
        const arrow = active ? (sort.dir === 1 ? ' ▼' : ' ▲') : '';
        return `<th onclick="App._pokalSortBy('${col}')"${tip ? ` title="${tip}"` : ''} style="cursor:pointer;white-space:nowrap;${active?'color:var(--c-link);':''}">${label}${arrow}</th>`;
    };
    out += `<table class="ptbl"><thead><tr>
        <th>Pl.</th><th style="width:28px;"></th><th></th>
        ${th('name','Mannschaft')}
        ${th('seasons','Jahre','Teilnahmen')}
        ${th('wins','Titel','Pokalsiege')}
        ${th('sp','Sp.')}
        ${th('w','G.')}
        ${th('d','U.')}
        ${th('l','V.')}
        ${th('pts','Pkt.')}
        ${th('pps','Pkt/Sp')}
        ${th('zl','Zuletzt','Letzte Teilnahme')}
    </tr></thead><tbody>`;

    rows.forEach((e, i) => {
        const t = Engine.teams[e.id] || GAME_DATA.teams[e.id];
        const thumb = t?.thumb || null;
        let arrow = '';
        if (prevRanks) {
            const rk = ranks[e.id];
            const pr = prevRanks[e.id];
            if (pr != null) {
                const diff = pr - rk;
                if      (diff > 0) arrow = `<span style="color:#4caf50;font-size:11px;font-weight:bold;">▲${diff}</span>`;
                else if (diff < 0) arrow = `<span style="color:#f44336;font-size:11px;font-weight:bold;">▼${Math.abs(diff)}</span>`;
                else               arrow = `<span style="opacity:0.25;font-size:11px;">—</span>`;
            } else {
                arrow = `<span style="color:var(--c-gold);font-size:10px;font-weight:bold;">NEU</span>`;
            }
        }
        const winsHtml = e.wins > 0 ? `<span style="color:var(--c-gold);font-weight:bold;">${e.wins}</span>` : `<span style="opacity:0.3;">—</span>`;
        out += `<tr${teil && teil.has(e.id) ? ' class="akt"' : ''}>
            <td style="text-align:center;font-weight:bold;">${i + 1}.</td>
            <td style="text-align:center;">${arrow}</td>
            <td class="wpc">${thumb ? `<img src="${thumb}" class="wp" loading="lazy">` : ''}</td>
            <td class="tm">${!this._pokalHistDa() || this._pokalHistKlick(e.id) ? `<span onclick="App.showSteckbrief('${e.id}')" style="cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${e.name}</span>` : `<span>${e.name}</span>`}</td>
            <td style="text-align:center;">${e.seasons}</td>
            <td style="text-align:center;">${winsHtml}</td>
            <td>${e.sp}</td>
            <td>${e.w}</td>
            <td>${e.d}</td>
            <td>${e.l}</td>
            <td><b>${e.pts}</b></td>
            <td style="opacity:0.7;">${e.sp > 0 ? e.pps.toFixed(2) : '—'}</td>
            <td class="pk-zl" style="font-size:11px;white-space:nowrap;text-align:center;${e.zl ? '' : 'color:var(--muted);'}">${zl.text(e.zl)}</td>
        </tr>`;
    });
    return out + '</tbody></table>';
},

// Volle Siegerchronik EINES Pokals aus IndexedDB nachladen (Pseudo-Ligen __pokal__/__amateur__).
// Die localStorage-Chronik ist auf ARCHIVE_CHRONIK_CAP Saisons gekappt - erst hiermit wird die
// Siegerliste wirklich unbegrenzt. Ergebnis wird gecacht, das Nachladen rendert die Ansicht neu
// (der Cache verhindert die Endlosschleife).
_fillCupChronik: function(key) {
    this._cupChronik = this._cupChronik || {};
    if (this._cupChronik[key] || typeof IDBStore === 'undefined') return;
    IDBStore.getChampions(key === 'a' ? '__amateur__' : '__pokal__').then(rows => {
        this._cupChronik[key] = rows || [];
        if (rows && rows.length) { key === 'a' ? this.showAmateurpokal() : this.showPokal(); }
    }, () => { this._cupChronik[key] = []; });
},

_renderPokalSiegerliste: function() {
    const sort = this._siegerSort || 'desc';
    const entries = [];
    const seen = new Set();   // Saisons des laufenden Spielstands haben Vorrang vor dem hist. Seed

    // Dauerhafte Siegerchronik (archive.cupChampions.p, auf ARCHIVE_CHRONIK_CAP gekappt) UND das
    // history-Fenster - die Vereinigung ueber das Saisonjahr, damit weder Alt- noch Neustand fehlt.
    // Die vollstaendige Chronik liegt in IndexedDB und wird von _fillCupChronik nachgeladen.
    const addWin = (year, id) => {
        if (!id || seen.has(year)) return;
        const t = Engine.teams[id] || GAME_DATA.teams[id];
        entries.push({ season: year, id, name: t?.name || id, thumb: t?.thumb || null });
        seen.add(year);
    };
    this._fillCupChronik('p');
    ((this._cupChronik && this._cupChronik.p) || []).forEach(c => addWin(c.y, c.id));
    ((Engine.archive?.cupChampions?.p) || []).forEach(c => addWin(c.y, c.id));
    Engine.history.forEach(snap => addWin(snap.year, snap.pokal?.winner));
    if (Engine.pokal?.winner) {
        const id = Engine.pokal.winner;
        const t = Engine.teams[id] || GAME_DATA.teams[id];
        entries.push({ season: Engine.getFormattedSeason(), id, name: t?.name || id, thumb: t?.thumb || null });
        seen.add(Engine.getFormattedSeason());
    }
    // Rückwirkend: historische DFB-Pokal-Sieger (Saisons, die der Spielstand nicht selbst hat).
    // Seed-Wert = teamId (klickbar, mit Wappen) oder Klartextname (alte/ausländische Klubs, nur Anzeige).
    if (typeof POKAL_SEED !== 'undefined') {
        // Seed-Wert = teamId (klickbar, mit Wappen), hist_-Klub (klickbar via HISTORIC_CLUBS) oder Klartext (nur Anzeige)
        const hc = v => (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[v]) || null;
        Object.keys(POKAL_SEED).forEach(season => {
            if (seen.has(season)) return;
            const v = POKAL_SEED[season], t = GAME_DATA.teams[v], h = hc(v);
            entries.push({ season, id: (t || h) ? v : null, name: t ? t.name : (h || v), thumb: t?.thumb || null });
        });
    }

    const yr = s => parseInt((s || '').split('/')[0]) || 0;
    entries.sort((a, b) => sort === 'desc' ? yr(b.season) - yr(a.season) : yr(a.season) - yr(b.season));

    const counts = {};
    entries.forEach(e => { const k = e.id || e.name; if (!counts[k]) counts[k] = { id: e.id, count: 0, name: e.name, thumb: e.thumb }; counts[k].count++; });
    const top = Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 7);

    const sortBtn = `<button onclick="App._toggleSiegerSort()" class="btn" style="padding:3px 10px;font-size:12px;">${sort === 'desc' ? '▼ Neueste zuerst' : '▲ Älteste zuerst'}</button>`;
    // Hervorhebung: Feld der angezeigten Saison (Saisonauswahl = history-Fenster, sonst laufend)
    const hIdx = this.viewHistoryOffset, histY = this.pokalHistY || null;
    const teil = (histY ? this._pokalHistFeld(histY) : this._teilnehmerCup('p', hIdx)) || new Set();
    const header = `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 15px;background:var(--panel-2);border-bottom:1px solid var(--border);"><span style="opacity:0.5;font-size:12px;">${entries.length} Einträge</span>${teil.size ? this._aktLegende(histY || (hIdx == null ? null : Engine.history[hIdx]?.year)) : ''}<div style="flex:1;"></div>${sortBtn}</div>`;

    if (!entries.length) return header + '<div style="padding:20px;opacity:0.5;">Noch kein Pokalsieger vorhanden.</div>';

    // Saison anklickbar, wenn der Spielstand ihre Runden kennt (laufend oder history-Fenster); historische folgen mit Paket 3
    const hatRunden = y => y === Engine.getFormattedSeason() ? !!Engine.pokal : Engine.history.some(h => h.year === y && h.pokal && h.pokal.rounds) || !!this._pokalHistSaison(y);
    const rowsHtml = entries.map(e => `<tr${e.id && teil.has(e.id) ? ' class="akt"' : ''}>
        ${hatRunden(e.season) ? `<td class="sg-saison" onclick="App._pokalSaisonGo('${e.season}')" title="DFB-Pokal ${e.season}">${e.season}</td>` : `<td style="opacity:0.6;white-space:nowrap;">${e.season}</td>`}
        <td style="display:flex;align-items:center;gap:8px;">${e.thumb?`<img src="${e.thumb}" class="wp-s" loading="lazy">`:''}${e.id?`<span onclick="App.showSteckbrief('${e.id}')" style="cursor:pointer" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${e.name}</span>`:`<span style="opacity:0.7">${e.name}</span>`}</td>
    </tr>`).join('');

    const rankHtml = top.map((v, i) => `<div class="${v.id && teil.has(v.id) ? 'akt-row' : ''}" style="display:flex;align-items:center;gap:6px;padding:3px 0;font-size:12px;">
        <span style="opacity:0.4;width:14px;text-align:right;flex-shrink:0;">${i+1}.</span>
        ${v.thumb?`<img src="${v.thumb}" width="16" height="16" style="object-fit:contain;flex-shrink:0;">`:''}
        <span ${v.id?`onclick="App.showSteckbrief('${v.id}')" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer"`:`style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"`} onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration=''">${v.name}</span>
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

// Klick auf eine Saison der Pokal-Siegerliste: diese Saison (laufend oder history-Fenster), Reiter = letzte ausgeloste Runde
_pokalSaisonGo: function(y) {
    const i = Engine.history.findIndex(h => h.year === y);
    if (i < 0 && y !== Engine.getFormattedSeason() && this._pokalHistSaison(y)) { this._pokalHistGo(y); return; }   // 1935–2024/25
    this.pokalHistY = null;
    this.viewHistoryOffset = y === Engine.getFormattedSeason() || i < 0 ? null : i;
    this.viewArchivedSeason = null; this.matchdayViewIdx = null;
    const P = this.viewHistoryOffset === null ? Engine.pokal : Engine.history[i].pokal;
    const r = P ? P.rounds.map((x, k) => x.matches.length ? k : -1).filter(k => k >= 0) : [];
    this.pokalTab = r.length ? r[r.length - 1] : 0;
    this.showPokal();
    if (this.updateStatus) this.updateStatus();
},

renderPokalBracket: function(pokal) {
    const MATCH_H = 62, R1 = 32;
    const CONTAINER_H = R1 * (MATCH_H + 6);
    const bThumb = t => t?.thumb || GAME_DATA.teams[t?.id]?.thumb || '';
    const bImg = t => { const s = bThumb(t); return s ? `<img src="${s}" width="13" height="13" style="object-fit:contain;vertical-align:middle;margin-right:2px;flex-shrink:0;">` : ''; };
    const lShort = lid => (Engine.leagues[lid]?.name || '').replace('1. Bundesliga','1.BL').replace('2. Bundesliga','2.BL').replace('3. Liga','3.Liga').replace('Regionalliga','RL').replace('Oberliga','OL').replace('liga','L.').replace('Liga','L.');
    let html = `<div style="display:flex;gap:6px;overflow-x:auto;height:${CONTAINER_H}px;padding-bottom:8px;">`;
    pokal.rounds.forEach((round, ri) => {
        const n = Math.pow(2, 5 - ri);
        const spacing = CONTAINER_H / n;
        html += `<div style="flex:0 0 230px;position:relative;height:${CONTAINER_H}px;">`;
        html += `<div style="position:absolute;top:0;left:0;right:0;text-align:center;font-size:10px;opacity:0.45;padding:2px 0;">${round.name}</div>`;
        for (let i = 0; i < n; i++) {
            const top = Math.round(i * spacing + (spacing - MATCH_H) / 2);
            const m = round.matches[i];
            const h = m ? Engine.teams[m.hId] : null;
            const a = m ? Engine.teams[m.aId] : null;
            const played = round.played;
            const hWon = played && m?.winnerId === m?.hId;
            const aWon = played && m?.winnerId === m?.aId;
            const borderCol = played ? 'var(--c-win)' : (m ? 'var(--bracket-bd)' : 'var(--bracket-bd-empty)');
            const decid = played ? (m?.nv ? 'n.V.' : m?.penalties ? 'n.E.' : '') : '';
            const teamRow = (t, id, won, goals) => {
                const nameStyle = won ? 'font-weight:bold;color:var(--c-win);' : played ? 'color:var(--muted);' : '';
                const score = played && goals !== null ? ` <b>${goals}</b>` : '';
                const neMark = won && decid ? ` <span style="font-size:8px;color:var(--muted);font-weight:normal;">${decid}</span>` : '';
                const league = t ? lShort(t.leagueId) : '';
                const sv = pokal.st ? pokal.st[id] : t?.strength, str = sv != null ? `<span style="font-size:9px;color:var(--muted);"> (${sv})</span>` : '';   // st: Stärken von damals (Amateurpokal)
                return `<div style="display:flex;align-items:center;gap:2px;white-space:nowrap;overflow:hidden;">
                    ${bImg(t)}<span onclick="App.showSteckbrief('${id}')" style="font-size:10px;overflow:hidden;text-overflow:ellipsis;cursor:pointer;${nameStyle}">${t?.name || (m ? '?' : '')}${score}${neMark}</span>${str}
                </div>
                <div style="font-size:9px;color:var(--muted);padding-left:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${league}</div>`;
            };
            html += `<div style="position:absolute;top:${top}px;left:2px;right:2px;height:${MATCH_H}px;background:var(--bracket-bg);border-radius:3px;border-left:2px solid ${borderCol};padding:4px 5px;box-sizing:border-box;overflow:hidden;">`;
            html += teamRow(h, m?.hId, hWon, m?.hGoals ?? null);
            html += `<div style="height:4px;"></div>`;
            html += teamRow(a, m?.aId, aWon, m?.aGoals ?? null);
            html += '</div>';
        }
        html += '</div>';
    });
    html += '</div>';
    return html;
},

// Pokal-Verlauf eines Vereins für den Steckbrief (Nutzer 05.11.2026, Entwurf B): DFB- UND Amateurpokal als Liste wie die
// Saison-Historie – eine Zeile je Saison und Wettbewerb, Punkte je Runde, „Aus 1.R“ / „Sieger“, Seiten zu je 12 (1 2 3 …).
// Kein Pokal-Symbol je Zeile (sah aus wie lauter Titel), nur ein grauer Text „DFB“ / „Amateur“. Antippen zeigt die Spiele.
_teamPokalVerlauf: function(teamId) {
    const rows = [];
    const akt = Engine.getFormattedSeason ? Engine.getFormattedSeason() : null;
    const add = (P, year, cup) => {
        if (!P || !P.rounds) return;
        const s = this._cupStand(P, teamId);
        const bye = !s && (P.byes || []).includes(teamId);
        if (!s && !bye) return;
        rows.push({ P, year, cup, s, aktuell: year === akt });
    };
    (Engine.history || []).forEach(h => { if (h.year === akt) return; add(h.pokal, h.year, 'dfb'); add(h.amateurpokal, h.year, 'ama'); });
    add(Engine.pokal, akt, 'dfb'); add(Engine.amateurpokal, akt, 'ama');
    if (!rows.length) return '';
    rows.reverse();
    this._sbPokal = { rows, per: 12, team: teamId };
    const seiten = Math.ceil(rows.length / 12);
    const nav = seiten > 1 ? `<div id="sb-pokal-nav" style="display:flex;flex-wrap:wrap;gap:3px;margin-bottom:5px">${Array.from({ length: seiten }, (_, p) => `<button onclick="App._sbPokalGoto(${p})" style="background:none;border:1px solid var(--border);border-radius:3px;font-size:10px;padding:1px 7px;cursor:pointer;color:${p === 0 ? 'var(--c-link)' : 'var(--muted)'};font-weight:${p === 0 ? 'bold' : 'normal'}">${p + 1}</button>`).join('')}</div>` : '';
    return `<div style="border-top:1px solid var(--border);padding-top:6px;margin-top:6px"><div style="display:flex;justify-content:space-between;gap:8px;font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px"><span style="white-space:nowrap">POKAL-VERLAUF <span style="font-weight:normal;opacity:0.6">(${rows.length})</span></span><span style="font-size:9px;font-weight:normal;text-align:right"><span style="color:var(--c-win)">●</span> weiter <span style="color:var(--c-fix-down)">●</span> aus <span style="color:var(--c-gold)">●</span> steht an · ▸ Spiele</span></div>${nav}<div id="sb-pokal-list">${this._sbPokalPageHtml(0)}</div></div>`;
},
_sbPokalPageHtml: function(p) {
    const st = this._sbPokal; if (!st) return '';
    const teamId = st.team, K = this._CUP_KURZ;
    return st.rows.slice(p * st.per, (p + 1) * st.per).map(({ P, year, cup, s, aktuell }) => {
        const nx = this._cupNaechste(P, s);
        const dots = P.rounds.map((r, j) => {
            const c = s && s.sieg ? 'var(--c-win)' : s && s.aus && j === s.r ? 'var(--c-fix-down)' : j < nx ? 'var(--c-win)' : j === nx && !(s && s.aus) ? 'var(--c-gold)' : '';
            return `<span title="${r.name}" style="width:8px;height:8px;border-radius:50%;flex-shrink:0;border:1.5px solid ${c || 'var(--border)'};background:${c || 'transparent'}"></span>`;
        }).join('');
        const ziel = P.rounds[nx];
        const erg = s && s.sieg ? '<b style="color:var(--c-gold)">Sieger</b>'
            : s && s.aus ? (s.name === 'Finale' ? 'Finalist' : `Aus ${K[s.name] || s.name}`)
            : `${ziel ? K[ziel.name] || ziel.name : ''} läuft`;
        const lauf = aktuell && !(s && (s.aus || s.sieg));
        // Spiele der Saison (aufklappbar)
        let spiele = '';
        P.rounds.forEach(r => (r.matches || []).forEach(m => {
            if (m.hId !== teamId && m.aId !== teamId) return;
            const isH = m.hId === teamId, oppId = isH ? m.aId : m.hId;
            const opp = Engine.teams[oppId] || GAME_DATA.teams[oppId];
            const gesp = m.hGoals != null;
            const res = gesp ? `${isH ? m.hGoals : m.aGoals}:${isH ? m.aGoals : m.hGoals}${m.nv ? ' n.V.' : m.penalties ? ' i.E.' : ''}` : '–:–';
            const col = !gesp ? 'var(--muted)' : m.winnerId === teamId ? 'var(--c-win)' : 'var(--c-fix-down)';
            spiele += `<div style="display:flex;gap:6px;font-size:10px;padding:1px 0 1px 8px;color:var(--muted)"><span style="flex:0 0 40px">${K[r.name] || r.name}</span><span style="flex:0 0 52px;color:${col};font-weight:bold">${res}</span><span style="flex:0 0 12px;opacity:0.6">${isH ? 'H' : 'A'}</span><span onclick="event.stopPropagation();App.showSteckbrief('${oppId}')" style="flex:1;min-width:0;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text)">${opp?.name || oppId}</span></div>`;
        }));
        if (!spiele) spiele = `<div style="font-size:10px;padding:1px 0 1px 8px;color:var(--muted)">Freilos – noch kein Spiel</div>`;
        return `<div onclick="const d=this.nextElementSibling;d.style.display=d.style.display==='none'?'':'none';this.lastElementChild.textContent=d.style.display==='none'?'▸':'▾'" style="display:flex;align-items:center;gap:8px;font-size:11px;padding:2px 4px;cursor:pointer;${lauf ? 'background:rgba(76,175,80,0.12);border-radius:3px' : ''}"><span style="flex:0 0 50px;color:var(--muted);${aktuell ? 'font-weight:bold;color:var(--text)' : ''}">${aktuell ? 'Aktuell' : year}</span><span style="flex:0 0 46px;font-size:10px;color:var(--muted)">${cup === 'ama' ? 'Amateur' : 'DFB'}</span><span style="display:flex;gap:3px;flex:1 1 auto;min-width:0;overflow:hidden">${dots}</span><span style="flex:0 0 58px;text-align:right;white-space:nowrap">${erg}</span><span style="flex:0 0 8px;color:var(--muted);font-size:10px">▸</span></div><div style="display:none;margin-bottom:3px">${spiele}</div>`;
    }).join('');
},
_sbPokalGoto: function(p) {
    const list = document.getElementById('sb-pokal-list'); if (!list || !this._sbPokal) return;
    list.innerHTML = this._sbPokalPageHtml(p);
    const nav = document.getElementById('sb-pokal-nav');
    if (nav) [...nav.querySelectorAll('button')].forEach((b, i) => { b.style.fontWeight = i === p ? 'bold' : 'normal'; b.style.color = i === p ? 'var(--c-link)' : 'var(--muted)'; });
}

});
