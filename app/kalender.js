// Saisonkalender: Datumsfeld in der Kopfzeile (#kal-chip) + Wochenraster darunter (#kal-panel).
// Konzept docs/kalender-konzept/. Daten: Engine.kalender {y, slots[ISO], liga{lid:[Termin 1..]}, pokal[6], ama[9], winter}.
// Ein Termin ist NICHT der Liga-Spieltag (App._kalInfo). Nur laufende Saison – Archiv und Altstand: Chip aus.
Object.assign(App, {
    _kalOffen: false,
    _kalEbeneAuf: null,   // Set der aufgeklappten Ebenen (ba_kal_auf), Standard: alle zu

    _kalD: function(a) { return new Date(a + 'T12:00:00'); },
    _kalKurz: function(a) { const d = this._kalD(a); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.`; },
    _kalWt: function(a) { return ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][this._kalD(a).getDay()]; },

    // Laenderspielpausen: Samstage zwischen erstem und letztem BL-Termin, an denen die BL frei hat
    // (ohne Pokal und Jahreswechsel). Die Engine kennt die Fenster nur in der Regel, nicht im Plan.
    _kalLsp: function() {
        const K = Engine.kalender;
        if (this._kalLspC && this._kalLspC.k === K) return this._kalLspC.s;
        const bl = K.liga['1'] || [], s = new Set();
        K.slots.forEach((a, i) => {
            const t = i + 1;
            if (this._kalD(a).getDay() !== 6 || !bl.length || t < bl[0] || t > bl[bl.length - 1]) return;
            if (bl.includes(t) || K.pokal.includes(t) || /-12-2|-12-3|-01-0/.test(a)) return;
            s.add(t);
        });
        this._kalLspC = { k: K, s };
        return s;
    },
    // Angesetzte und gespielte Nachholspiele eines Pokals der laufenden Saison: { Termin: [Partien] }
    _cupNachTermine: function(dfb) {
        const P = dfb ? Engine.pokal : Engine.amateurpokal, out = {};
        ((P && P.rounds) || []).forEach(r => (r.matches || []).forEach(m => { if (m.vl && m.vl.length) { const n = Engine._cupTermin(r, m); (out[n] = out[n] || []).push(m); } }));
        return out;
    },
    // Warum spielt Liga lid an Termin t nicht?
    _kalGrund: function(lid, t) {
        const K = Engine.kalender, L = K.liga[lid] || [], lv = (Engine.leagues[lid] || {}).level || 9;
        if (!L.length) return 'kein Spielplan';
        if (t < L[0]) return 'Saison beginnt erst';
        if (t > L[L.length - 1]) {   // danach können noch Relegation/Aufstiegsrunde dieser Liga kommen (Nutzer 28.12.2026: „saison ist einfach rum“)
            const ko = this._kalKo(lid), T = Object.keys(ko).map(Number).filter(x => !ko[x].sonder && x >= t).sort((a, b) => a - b);
            if (!T.length) return 'Saison beendet';
            return T[0] === t ? ko[t].kurz : `${ko[T[0]].kurz} ${this._kalWt(K.slots[T[0] - 1])} ${this._kalKurz(K.slots[T[0] - 1])}`;
        }
        if (K.pokal.includes(t) && lv <= 3) return 'DFB-Pokal';
        if (this._kalLsp().has(t)) return 'Länderspielpause';
        const a = K.slots[t - 1], m = +a.slice(5, 7);
        if ((m === 12 && +a.slice(8) >= 15) || m === 1 || (m === 2 && lv >= 4)) return 'Winterpause';
        return 'spielfrei';
    },

    // Relegation/Aufstiegsspiele und Sonder-Relegation einer Liga: { Termin: { z: Zeichen, txt } } (Nutzer 26.12.2026: „Teil des
    // Kalenders der betroffenen Ligen“). Sonder-Relegation erst, wenn die Felder ausgelost sind (amateurpokal.sonder).
    _kalKo: function(lid) {
        const K = Engine.kalender, out = {};
        // Regionalliga Nord: Aufstiegsspiel und Aufstiegsrunde können am selben Tag liegen, Bayern hat zwei Duelle → beides nennen (kurz = Auswahl, Datumsfeld)
        const add = (t, z, txt, kurz) => { const o = out[t]; if (!o) out[t] = { z, txt, kurz }; else { if (!o.txt.includes(txt)) o.txt += ' + ' + txt; if (!o.kurz.includes(kurz)) o.kurz += ' + ' + kurz; } };
        (K.rele || []).forEach(r => { if (r.l.includes(lid)) r.t.forEach((t, i) => { const g = Engine._grpVon(r.k), leg = r.t.length === 1 ? (g === 'he' ? 'Endspiel' : 'ein Spiel') : i ? 'Rückspiel' : 'Hinspiel';
            add(t, r.t.length === 1 ? 'E' : i ? 'R' : 'H', `${Engine._RELE[r.k].name.replace(/, \d\. Duell$|, Endspiel$| \d$/, '')}, ${leg}`, `${g && !Engine._grpHalt(g) ? 'Aufstiegsspiele' : 'Relegation'}, ${leg}`); }); });
        (K.runden || []).forEach(r => { if (r.l.includes(lid)) r.t.forEach((t, i) => add(t, 'A' + (i + 1), `${Engine._RUNDEN[r.k].name}, ${i + 1}. Spieltag`, `Aufstiegsrunde, ${i + 1}. Spieltag`)); });
        const sr = K.sonder && ((Engine.amateurpokal || {}).sonder || []).find(x => x.lid === lid);
        if (sr) K.sonder.forEach((t, i) => { if (i ? sr.frei === 1 || sr.spiele.some(m => m.r === 'Finale') : sr.spiele.some(m => m.r === 'Halbfinale'))
            out[t] = { z: i ? 'F' : 'HF', txt: `Sonder-Relegation, ${i ? 'Finale' : 'Halbfinale'}`, sonder: 1 }; });
        return out;
    },

    // Termin der aktuellen Ansicht (laufend oder per Spieltag-Auswahl) – null, wenn kein Kalender gilt
    _kalTermin: function() {
        if (this.viewHistoryOffset !== null || this.viewArchivedSeason || this._pokalHistAktiv() || !Engine._kalAktiv()) return null;
        if (this.matchdayViewIdx === null) return Engine.currentMatchday;
        const e = Engine.matchdayHistory[this.matchdayViewIdx];
        return e && e.k ? e.md : null;
    },

    // Chip in der Kopfzeile; von updateStatus bei jedem Zustandswechsel gerufen
    _kalChip: function() {
        const c = document.getElementById('kal-chip');
        if (!c) return;
        const t = this._kalTermin();
        if (t === null) { c.style.display = 'none'; this._kalZu(); return; }
        const K = Engine.kalender, lid = this.activeLeague, L = K.liga[lid];
        let haupt, neben = '', aus = false;
        if (t === 0) {
            haupt = 'Saisonstart';
            const a1 = L ? K.slots[L[0] - 1] : K.slots[0];
            neben = `${L ? 'erster Spieltag' : 'erster Termin'} ${this._kalWt(a1)} ${this._kalKurz(a1)}`;
        } else {
            const a = K.slots[t - 1];
            haupt = `${this._kalWt(a)} ${this._kalKurz(a)}`;
            if (L && !L.includes(t) && Engine.ligaNachTermine(lid, t).includes(t)) neben = 'Nachholspiele';
            else if (L && !L.includes(t)) {
                aus = true;
                const nx = Engine.ligaNaechsterTermin(lid, t);
                neben = this._kalGrund(lid, t) + (nx ? ` · weiter ${this._kalWt(K.slots[nx - 1])} ${this._kalKurz(K.slots[nx - 1])}` : '');
            } else if (this._kalD(a).getDay() === 3) neben = 'englische Woche';
        }
        c.className = aus ? 'kal-aus' : '';
        c.classList.toggle('kal-auf', this._kalOffen);
        c.title = 'Saisonkalender' + (neben ? ` – ${haupt} · ${neben}` : '');
        c.innerHTML = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="12" rx="2"/><path d="M1.5 6h13M5 1v3M11 1v3"/></svg><b>${haupt}</b>${neben ? `<small class="kal-lang">${neben}</small>` : ''}${aus ? '<small class="kal-kurz">frei</small>' : ''}`;   // Handy: nur "frei"
        c.style.display = '';
        if (this._kalOffen) this._kalRender();
        this._kopfFit();
    },

    // Handy-Kopfzeile (Nutzer 05.11.2026, Entwurf A): das Datum im Chip bleibt immer ganz. Wird es eng, fällt zuerst
    // „frei“ weg (.kal-eng), dann kürzt der Liganame voll → mittel → kurz (dieselben Namen wie die Navigation,
    // App._nameMittel/_nameKurz), zuletzt schneidet die CSS mit „…“. Gerufen nach jedem Titel- und Chip-Wechsel.
    _kopfFit: function() {
        const sp = document.querySelector('#league-title .lt-name'), c = document.getElementById('kal-chip');
        if (!sp) return;
        if (!this._kopfFitResize) { this._kopfFitResize = true; window.addEventListener('resize', () => { clearTimeout(this._kopfFitT); this._kopfFitT = setTimeout(() => App._kopfFit(), 120); }); }
        if (sp.dataset.voll == null) sp.dataset.voll = sp.textContent;   // neuer Titel = neues <span>
        const voll = sp.dataset.voll, lid = this.activeLeague, l = (Engine.leagues && Engine.leagues[lid]) || this._histLeague(lid);
        const stufen = [voll];
        if (l && l.name === voll) stufen.push(this._nameMittel(lid), this._nameKurz(lid));
        if (c) c.classList.remove('kal-eng');
        sp.textContent = voll; sp.title = voll;
        const eng = () => sp.scrollWidth > sp.clientWidth + 1;
        if (!eng()) return;
        if (c && c.style.display !== 'none' && c.querySelector('small')) { c.classList.add('kal-eng'); if (!eng()) return; }
        for (let i = 1; i < stufen.length; i++) { if (!stufen[i] || stufen[i] === sp.textContent) continue; sp.textContent = stufen[i]; if (!eng()) return; }
    },

    kalToggle: function(evt) {
        if (evt) evt.stopPropagation();
        this._kalOffen = !this._kalOffen;
        const p = document.getElementById('kal-panel');
        if (p) p.style.display = this._kalOffen ? 'block' : 'none';
        if (this._kalOffen) { this._kalRender(); this._kalZumTermin(); }
        const c = document.getElementById('kal-chip'); if (c) c.classList.toggle('kal-auf', this._kalOffen);
    },
    _kalZu: function() {
        this._kalOffen = false;
        const p = document.getElementById('kal-panel'); if (p) p.style.display = 'none';
    },
    // aktuellen Termin ins Bild scrollen (Raster ist breiter als der Bildschirm)
    _kalZumTermin: function() {
        const box = document.getElementById('kal-box'), th = box && box.querySelector('th.kal-cur');
        if (!box || !th) return;
        const name = box.querySelector('thead th.kal-name');
        box.scrollLeft = Math.max(0, th.offsetLeft - (name ? name.offsetWidth : 0) - box.clientWidth * 0.3);
    },

    _kalAufSet: function() {
        if (!this._kalEbeneAuf) {
            let a = [];
            try { a = JSON.parse(localStorage.getItem('ba_kal_auf') || '[]'); } catch (e) {}
            this._kalEbeneAuf = new Set(a);
        }
        return this._kalEbeneAuf;
    },
    kalEbene: function(lv) {
        const s = this._kalAufSet();
        s.has(lv) ? s.delete(lv) : s.add(lv);
        try { localStorage.setItem('ba_kal_auf', JSON.stringify([...s])); } catch (e) {}
        this._kalRender();
    },

    _kalRender: function() {
        const p = document.getElementById('kal-panel');
        const t0 = this._kalTermin();
        if (!p || t0 === null) return;
        const box0 = document.getElementById('kal-box'), sl = box0 ? box0.scrollLeft : null;
        const K = Engine.kalender, S = K.slots.length, cur = Engine.currentMatchday, sel = this.activeLeague;
        const lsp = this._kalLsp();
        const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
        // Winterpause als schmale Lueckenspalte: Abstand > 14 Tage zwischen zwei Terminen
        const gapNach = new Set();
        for (let i = 1; i < S; i++) if (this._kalD(K.slots[i]) - this._kalD(K.slots[i - 1]) > 14 * 864e5) gapNach.add(i);
        const colCls = t => (this._kalD(K.slots[t - 1]).getDay() === 3 ? ' kal-mw' : '') + (lsp.has(t) ? ' kal-lsp' : '') + (t === t0 ? ' kal-cur' : '');
        const gap = '<td class="kal-gap"></td>';
        const zellen = f => { let h = ''; for (let t = 1; t <= S; t++) { h += f(t); if (gapNach.has(t)) h += gap; } return h; };
        // Kopf: Monate + Tage
        const mh = []; let last = -1;
        for (let t = 1; t <= S; t++) {
            const m = this._kalD(K.slots[t - 1]).getMonth();
            if (m !== last) { mh.push([MON[m], 0]); last = m; }
            mh[mh.length - 1][1] += 1 + (gapNach.has(t) ? 1 : 0);
        }
        const tage = zellen(t => { const a = K.slots[t - 1];
            return `<th class="${colCls(t)}" title="${this._kalWt(a)} ${this._kalKurz(a)}${lsp.has(t) ? ' · Länderspielpause' : ''}">${+a.slice(8)}<small>${this._kalD(a).getDay() === 3 ? 'Mi' : ''}</small></th>`; })
            .replace(/<td class="kal-gap"><\/td>/g, '<th class="kal-gap" title="Winterpause"></th>');
        // Liga-Zeile: Zahl = Liga-Spieltag, gespielt / naechster / geplant
        const ligaZeile = (lid, cls) => {
            const L = K.liga[lid] || [], nx = L.find(x => x > cur), ko = this._kalKo(lid), nh = new Set(Engine.ligaNachTermine(lid));   // N = Nachholspiele, soweit schon angesetzt
            const z = zellen(t => {
                const k = L.indexOf(t) + 1;
                let c = 'kal-c' + colCls(t);
                if (k) c += t <= cur ? ' kal-gesp' : t === nx ? ' kal-next' : ' kal-plan';
                else if (ko[t]) c += ' kal-cup' + (t <= cur ? ' kal-gesp' : '');
                else if (nh.has(t)) c += ' kal-nh' + (t <= cur ? ' kal-gesp' : ' kal-plan');
                return `<td class="${c}" data-t="${t}"${!k && ko[t] ? ` title="${ko[t].txt}"` : !k && nh.has(t) ? ' title="Nachholspiele"' : ''}><span>${k || (ko[t] ? ko[t].z : nh.has(t) ? 'N' : '')}</span></td>`;
            });
            return `<tr class="${cls}${lid === sel ? ' kal-sel' : ''}" data-l="${lid}"><td class="kal-name" title="${this._attr(this._leagueName(lid))}">${this._leagueName(lid)}</td>${z}</tr>`;
        };
        const pokalZeile = (name, T, K2, key, cls) => {
            const nx = T.find(x => x > cur), nh = this._cupNachTermine(key === 'dfb');
            const z = zellen(t => { const k = T.indexOf(t); let c = 'kal-c' + colCls(t);
                if (k < 0 && nh[t]) return `<td class="${c} kal-nh${t <= cur ? ' kal-gesp' : ' kal-plan'}" data-t="${t}" title="Nachholspiele"><span>N</span></td>`;
                if (k >= 0) c += ' kal-cup' + (t <= cur ? ' kal-gesp' : t === nx ? ' kal-next' : '');
                return `<td class="${c}" data-t="${t}"><span>${k >= 0 ? K2[k] || (k + 1) : ''}</span></td>`; });
            return `<tr class="${cls}" data-c="${key}"><td class="kal-name">${name}</td>${z}</tr>`;
        };
        const ebenen = {};
        Object.keys(K.liga).forEach(lid => { const lv = (Engine.leagues[lid] || {}).level; if (lv) (ebenen[lv] = ebenen[lv] || []).push(lid); });
        const top = ['1', '2', '3'].filter(l => K.liga[l]);
        // Text in eigenem Sticky-Span: die Zelle selbst spannt die ganze Breite und scrollt sonst mit weg
        const grp = txt => `<tr class="kal-grp"><th colspan="${S + gapNach.size + 1}"><span>${txt}</span></th></tr>`;
        let body = grp('Im Blick');
        top.forEach(l => body += ligaZeile(l, 'kal-top'));
        body += pokalZeile('DFB-Pokal', K.pokal, ['1', '2', 'AF', 'VF', 'HF', 'F'], 'dfb', 'kal-top kal-pokal');
        // Relegation (Hin H / Rück R) nach dem letzten Spieltag; die Paarung zeigt der Klick nur, wenn die gewählte Liga beteiligt ist
        if ((K.rele || []).length || K.sonder) {
            const T = {}; (K.rele || []).forEach(r => { if (r.t.length === 1) { T[r.t[0]] = T[r.t[0]] || 'E'; return; } T[r.t[0]] = 'H'; T[r.t[1]] = T[r.t[1]] || 'R'; });
            (K.runden || []).forEach(r => r.t.forEach((t, i) => { T[t] = T[t] || 'A' + (i + 1); }));   // Aufstiegsrunden zur Regionalliga
            (K.sonder || []).forEach((t, i) => { T[t] = i ? 'F' : 'HF'; });   // Sonder-Relegation: Halbfinale, Finale
            const z = zellen(t => `<td class="kal-c${colCls(t)}${T[t] ? ' kal-cup' + (t <= cur ? ' kal-gesp' : '') : ''}" data-t="${t}"><span>${T[t] || ''}</span></td>`);
            body += `<tr class="kal-top kal-pokal" data-c="rele"><td class="kal-name" title="Relegation und Aufstiegsspiele (Hin-/Rückspiel), Aufstiegsrunden (A1–A3), Endspiel (E), Sonder-Relegation (Halbfinale/Finale)">Relegation</td>${z}</tr>`;
        }
        if (K.liga[sel] && !top.includes(sel)) body += ligaZeile(sel, '');
        body += grp('Weitere Wettbewerbe');
        body += pokalZeile('Amateurpokal', K.ama || [], [], 'ama', 'kal-pokal');
        // Sonder-Abstiege (Rückzug, Zwangsabstieg): Zahl der Meldungen je Termin über alle Ligen, nur was schon feststeht
        const mel = this._kalMeldungen();
        if (mel.length) {
            const z = zellen(t => { const n = mel.filter(m => m.t === t).length;
                return `<td class="kal-c${colCls(t)}${n ? ' kal-meld kal-gesp' : ''}" data-t="${t}"${n ? ` title="${n} Sonder-Abstieg${n > 1 ? 'e' : ''}"` : ''}><span>${n ? '🚨' : ''}</span></td>`; });
            body += `<tr class="kal-pokal" data-c="sonder"><td class="kal-name" title="Rückzüge und Zwangsabstiege, die feststehen">Sonder-Abstiege <small>${mel.length}</small></td>${z}</tr>`;
        }
        const auf = this._kalAufSet();
        Object.keys(ebenen).map(Number).filter(lv => lv >= 4).sort((a, b) => a - b).forEach(lv => {
            const ids = ebenen[lv], offen = auf.has(lv);
            // Sammelzeile: wie viele Ligen der Ebene an diesem Termin spielen
            const z = zellen(t => { const n = ids.filter(l => K.liga[l].includes(t)).length;
                return `<td class="kal-c kal-sum${colCls(t)}${n ? (t <= cur ? ' kal-gesp' : ' kal-plan') : ''}" data-t="${t}" title="${n} von ${ids.length} Ligen"><span>${n || ''}</span></td>`; });
            body += `<tr class="kal-ebene" data-e="${lv}"><td class="kal-name" onclick="App.kalEbene(${lv})">${offen ? '▾' : '▸'} Ebene ${lv} <small>${ids.length} Ligen</small></td>${z}</tr>`;
            if (offen) ids.forEach(l => body += ligaZeile(l, 'kal-sub'));
        });
        // Kopfzeile des Panels: Termin + Lage der gewaehlten Liga
        let wann;
        if (t0 === 0) wann = `Saisonstart <small>erster Termin ${this._kalWt(K.slots[0])} ${this._kalKurz(K.slots[0])}</small>`;
        else {
            const a = K.slots[t0 - 1], L = K.liga[sel], k = L ? L.indexOf(t0) + 1 : 0, nx = L && Engine.ligaNaechsterTermin(sel, t0);
            wann = `${this._kalWt(a)} ${this._kalKurz(a)} <small>${L ? `${this._leagueName(sel)}: ${k ? k + '. Spieltag' : Engine.ligaNachTermine(sel, t0).includes(t0) ? 'Nachholspiele' : this._kalGrund(sel, t0) + (nx ? ` · weiter ${this._kalWt(K.slots[nx - 1])} ${this._kalKurz(K.slots[nx - 1])}` : '')}` : `Termin ${t0} von ${S}`}</small>`;
        }
        p.innerHTML = `<div class="kal-hd"><span class="kal-wann">${wann}</span><span class="kal-titel">Kalender ${Engine.getFormattedSeason()}</span><button class="kal-x" onclick="App.kalToggle(event)" title="Schließen">✕</button></div>
            <div class="kal-box" id="kal-box"><table class="kal"><thead><tr class="kal-m"><th class="kal-name"></th>${mh.map(([m, n]) => `<th colspan="${n}">${m}</th>`).join('')}</tr><tr class="kal-d"><th class="kal-name"></th>${tage}</tr></thead><tbody>${body}</tbody></table></div>
            <div class="kal-info" id="kal-info">Feld antippen: Spieltag öffnen · Liganame: Liga wählen</div>
            <div class="kal-leg"><span><i class="kal-sw kal-sw-g"></i>gespielt</span><span><i class="kal-sw kal-sw-n"></i>nächster Spieltag</span><span><i class="kal-sw kal-sw-p"></i>geplant</span><span><i class="kal-sw kal-sw-c"></i>Pokalrunde</span><span><i class="kal-sw kal-sw-l"></i>Länderspielpause</span><span><i class="kal-sw kal-sw-m"></i>Mittwoch</span></div>`;
        const box = document.getElementById('kal-box');
        box.onclick = e => this._kalKlick(e);
        if (sl !== null) box.scrollLeft = sl;
    },

    // Alle feststehenden Sonder-Abstiege der laufenden Saison mit Kalendertermin (Engine.sonderMeldungen je Liga)
    _kalMeldungen: function() {
        const K = Engine.kalender;
        if (!K || typeof Engine.sonderMeldungen !== 'function') return [];
        return Object.keys(K.liga).flatMap(lid => Engine.sonderMeldungen(lid).filter(m => m.t).map(m => Object.assign({ lid }, m)));
    },

    // Klick ins Raster: Liganame waehlt die Liga, gespieltes Feld oeffnet den Spieltag, Pokal den Pokal
    _kalKlick: function(e) {
        const tr = e.target.closest('tr'), td = e.target.closest('td');
        if (!tr || !td) return;
        const K = Engine.kalender, info = document.getElementById('kal-info');
        if (td.classList.contains('kal-name')) {
            if (tr.dataset.l) { this.matchdayViewIdx = null; this.tsView = null; this.loadLeague(tr.dataset.l); this.updateStatus(); }
            else if (tr.dataset.c === 'dfb') { this.showPokal(); this.updateStatus(); }
            else if (tr.dataset.c === 'ama') { this.showAmateurpokal(); this.updateStatus(); }
            return;
        }
        const t = +td.dataset.t;
        if (!t) return;
        const a = K.slots[t - 1], wann = `${this._kalWt(a)} ${this._kalKurz(a)}${this._kalD(a).getDay() === 3 ? ' (englische Woche)' : ''}`;
        const idx = Engine.matchdayHistory.findIndex(x => x && x.k && x.md === t);
        if (tr.dataset.l) {
            const lid = tr.dataset.l, k = (K.liga[lid] || []).indexOf(t) + 1, nh = !k && Engine.ligaNachTermine(lid).includes(t);
            if ((k || nh) && t <= Engine.currentMatchday && idx >= 0) {
                this.tsView = null; this.zonesCache = null;
                if (this.activeLeague !== lid) this.loadLeague(lid);
                this._selectMatchday(idx);
                return;
            }
            const ko = !k && this._kalKo(lid)[t];
            if (ko) {   // Sonder-Relegation → Reiter im Amateurpokal, Relegation → Spiel-Feed der Liga
                if (ko.sonder) { this.amateurTab = -8; this.showAmateurpokal(); this.updateStatus(); return; }
                if (this.activeLeague !== lid || this.matchdayViewIdx !== null) { this.matchdayViewIdx = null; this.tsView = null; this.loadLeague(lid); this.updateStatus(); }
                const i2 = document.getElementById('kal-info'); if (i2) i2.innerHTML = `<b>${this._leagueName(lid)}</b> · ${ko.txt} · ${wann}`;
                return;
            }
            if (info) info.innerHTML = `<b>${this._leagueName(lid)}</b> · ${k || nh ? `${k ? k + '. Spieltag' : 'Nachholspiele'} · ${wann} · ${t <= Engine.currentMatchday ? 'gespielt' : 'geplant'}` : `${wann} · ${this._kalGrund(lid, t)}`}`;
            return;
        }
        if (tr.dataset.c === 'rele' && (K.sonder || []).includes(t)) {
            if (t <= Engine.currentMatchday || (Engine.amateurpokal || {}).sonderPlan) { this.amateurTab = -8; this.showAmateurpokal(); this.updateStatus(); return; }
            if (info) info.innerHTML = `<b>Sonder-Relegation</b> · ${wann} · ${t === K.sonder[0] ? 'Halbfinale' : 'Finale'} · geplant`;
            return;
        }
        if (tr.dataset.c === 'rele') {
            const nm = id => (Engine.teams[id] || GAME_DATA.teams[id] || {}).name || id;
            const R = Engine.relegation && Engine.relegation.y === Engine.getFormattedSeason() ? Engine.relegation.d : {};
            const ms = (K.rele || []).filter(r => r.t.includes(t)).map(r => {
                const ez = r.t.length === 1, leg = ez ? 'ein Spiel' : r.t[0] === t ? 'Hinspiel' : 'Rückspiel', d = R[r.k], info = Engine._RELE[r.k];
                if (!r.l.includes(this.activeLeague)) return `<br>${info.name.replace(/, \d\. Duell$/, '')} · ${leg}`;
                const p = d || Engine._relePaarung(r.k), s = d && d[r.t[0] === t && !ez ? 'hin' : 'rueck'];
                return `<br>${info.name} · ${leg}: ${p ? `${nm(p.hoch)} – ${nm(p.tief)}${s ? ` ${s.s1}:${s.s2}${s.pen ? ' i.E.' : s.nv ? ' n.V.' : ''}` : d ? '' : ' (Stand jetzt)'}` : 'Paarung offen'}`;
            });
            (K.runden || []).filter(r => r.t.includes(t)).forEach(r => {
                const i = r.t.indexOf(t), d = Engine._rundeHolen(r.k) || (r.l.includes(this.activeLeague) ? Object.assign({ k: r.k, sp: [] }, Engine._rundeFeld(r.k)) : null);
                const P = d && r.l.includes(this.activeLeague) ? Engine._rundePaare(d, i) : [];
                ms.push(`<br>${Engine._RUNDEN[r.k].name} · ${i + 1}. Spieltag${P.length ? ': ' + P.map(p => { const s = d.sp.find(x => x.r === i && x.h === p.h); return `${nm(p.h)} – ${nm(p.a)}${s ? ` ${s.s1}:${s.s2}` : ''}`; }).join(', ') + (d.sp.length ? '' : ' (Stand jetzt)') : ''}`);
            });
            if (info) info.innerHTML = `<b>Relegation</b> · ${wann}${[...new Set(ms)].join('') || ' · kein Spiel'}`;
            return;
        }
        if (tr.dataset.c === 'sonder') {
            const ms = this._kalMeldungen().filter(m => m.t === t);
            const nm = id => (Engine.teams[id] || GAME_DATA.teams[id] || {}).name || id;
            const art = m => m.art === 'zg' ? 'zieht zurück' : (this._ZA_TEXT[m.art] || 'Zwangsabstieg').split(' – ')[0];
            if (info) info.innerHTML = `<b>Sonder-Abstiege</b> · ${wann}` + (ms.length ? ms.map(m => `<br><span onclick="App.showSteckbrief('${m.id}')" style="cursor:pointer;text-decoration:underline">${nm(m.id)}</span> (${this._leagueName(m.lid)}): ${art(m)}`).join('') : ' · keine Meldung');
            return;
        }
        if (tr.dataset.c) {
            const dfb = tr.dataset.c === 'dfb', T = dfb ? K.pokal : (K.ama || []), k = T.indexOf(t);
            const R = dfb ? (Engine.pokal && Engine.pokal.rounds) : (Engine.amateurpokal && Engine.amateurpokal.rounds);
            const nach = k < 0 && this._cupNachTermine(dfb)[t];
            if (nach) {
                const nm = id => (Engine.teams[id] || GAME_DATA.teams[id] || {}).name || id;
                if (info) info.innerHTML = `<b>${dfb ? 'DFB-Pokal' : 'Amateurpokal'}</b> · ${wann} · Nachholspiel${nach.length > 1 ? 'e' : ''}: ${nach.map(m => `${nm(m.hId)} – ${nm(m.aId)}`).join(', ')}`;
                return;
            }
            if (k >= 0 && t <= Engine.currentMatchday) { dfb ? this.showPokal() : this.showAmateurpokal(); this.updateStatus(); return; }
            if (info) info.innerHTML = `<b>${dfb ? 'DFB-Pokal' : 'Amateurpokal'}</b> · ${wann} · ${k >= 0 ? `${(R && R[k] && R[k].name) || (k + 1) + '. Runde'} · geplant` : 'keine Runde'}`;
            return;
        }
        if (tr.dataset.e) {
            const ids = Object.keys(K.liga).filter(l => (Engine.leagues[l] || {}).level === +tr.dataset.e);
            const n = ids.filter(l => K.liga[l].includes(t)).length;
            if (info) info.innerHTML = `<b>Ebene ${tr.dataset.e}</b> · ${wann} · ${n} von ${ids.length} Ligen spielen`;
        }
    },
});
