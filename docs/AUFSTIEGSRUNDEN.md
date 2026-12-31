# Aufstiegsrunden sind KEINE Liga-Saison

> Ausgelagert aus CLAUDE.md am 21.10.2026 (wörtlich). Im Kern steht nur noch die Kurzregel mit Verweis hierher.

Aufstiegsrunden, Entscheidungsspiele und Relegation stehen in `app/aufstieg_data.js` und bekommen einen
**eigenen Einstieg** neben den Pokalen (`App.showAufstieg`, `activeLeague '__aufstieg__'`).

> **Nutzerentscheidung 20.09.2026: nichts davon fliesst in eine Ewige Tabelle.** In den Gruppen stehen Vereine
> aus verschiedenen Ligen nebeneinander, und wer dort scheiterte, bekaeme fuer sein Scheitern einen Tabelleneintrag.
> Stattdessen eine eigene Sparte je Verein (`archive.aufstieg[id] = {t, s}`, Teilnahmen/Erfolge), sichtbar im
> Steckbrief und im Bilanz-Reiter. Wer das je aendert, wiederholt genau den Fehler.

**Gruppenspiel ist kein Duell.** 269 Spiele einer Gruppenphase stehen 72 K.-o.-Duellen gegenueber. Nur die Duelle
laufen in die Relegations-Chronik und in `relStats` – sonst staende ein Teilnehmer von 1965 mit sechs
„Relegationen“ neben einem heutigen mit einer. Die Trennung steckt im Datenformat (`du` gegen `gs`), nicht erst
in der Anzeige; `tools/aufstieg_test.cjs --selbsttest` hebelt sie aus und muss durchfallen.

```bash
node tools/wiki_aufstiegsrunden.mjs      # drei Wikipedia-Sammelartikel -> tools/wiki_aufstiegsrunden.json
node tools/wiki_aufstieg_zuordnung.mjs   # Vereins-IDs -> tools/wiki_aufstiegsrunden_ids.json  (--offen zeigt Ungeloeste)
node tools/aufstieg_einbau.mjs           # -> app/aufstieg_data.js
node tools/aufstieg_test.cjs             # Pruefung, Exit 1 bei Befund (--selbsttest muss durchfallen)
```

**Die Zuordnung hat einen Beleg, den die anderen Wiki-Werkzeuge nicht haben:** wer in einer Aufstiegsrunde steht,
stand in derselben Saison in seiner Liga oben – und diese Tabellen liegen vor. 1260 von 1395 Nennungen sind so
belegt. Zwei Aehnlichkeitstreffer waren dadurch nachweislich falsch („SC Union 06 Berlin“ ist nicht der 1. FC Union
Berlin, der spielte zeitgleich in der DDR-Liga). Entscheidungen mit Beleg: `tools/wiki_aufstieg_korrektur.json`.

**Die laufende Simulation speist dieselbe Ansicht.** `processSeasonTransition` spielt drei Entscheidungen
(1.BL/2.BL, 2.BL/3.Liga, Aufstieg zur 3. Liga); `_archiveSeason` schreibt sie in `archive.aufstieg`, also in
dieselbe Sparte wie die Historie, und `_unarchiveSeason` dreht sie beim Loeschen einer Saison zurueck.
In der Chronik stehen gespielte Saisons vor den historischen, mit gruener Kennzeichnung.

> **Die Neufaltung des Seeds darf die gespielten Teilnahmen nicht loeschen.** Deshalb merkt sich
> `archive.aufSeedAnteil`, wie viel aus dem Seed kam; bei neuer Datenversion wird nur dieser Anteil abgezogen.
> Die erste Fassung leerte die ganze Sparte – das haette einen 200-Saison-Stand entkernt.

**Aufstiegsplan der Regionalligen** (`_renderAufstiegPlan`, Reiter „3. Liga"): wer direkt aufsteigt und wer
Relegation spielt, drei Saisons zurueck bis fuenf voraus. Gerechnet wird mit `Engine.getPromotionInfo(offset)` –
**derselben Funktion, die die Simulation benutzt**. Die Regel ein zweites Mal aufzuschreiben, waere der sichere
Weg, dass Plan und Spiel irgendwann Verschiedenes sagen.

**Rekorde der Ligen vor dem Sim-Start** (Nutzerbefund 20.09.2026: „3. Liga / Regionalliga: noch keine Rekorde
erfasst"). Ursache war nicht der Backfill, sondern seine Quelle: `IDBStore.scanSeasonTables` las nur IndexedDB,
und die Vor-Sim-Start-Tabellen der Spiel-Ligen stehen ausschliesslich in HistExt. Gemessen: der Scan lieferte
155 Tabellen aus 3 Ligen, HistExt hielt **289 weitere Liga-Saisons in 20 Spiel-Ligen** bereit. Jetzt mischt
`scanSeasonTables` sie dazu – aber **nur fuer Spiel-Ligen**: rein historische Ligen (h2-*, h3d-*) haben keine
Rekord-Ansicht und wuerden den Spielstand nur vergroessern. Ergebnis: 3 → **23 Ligen mit Rekorden**.

> Bestehende Staende haben den Guard `records.bf` laengst gesetzt und wuerden nie nachziehen – deshalb der
> zweite Guard **`bfx`**, genau wie damals `bfg` fuer die Staffelwertung.

**Was wurde aus dem Meister?** Die Siegerliste zeigt jetzt „▲ aufgestiegen", „▲ ueber die Relegation" oder
„✖ kein Aufstieg" (`_aufstiegAusgang`). Der letzte Fall braucht eine **Begruendung**, sonst steht dort eine
unerklaerte Luecke: die Wikipedia-Artikel tragen sie als Fussnote (`{{FNZ|…}}`), und die werden mitgeerntet –
5 Meister der erfassten Ligen sind nie in ihrer Aufstiegsrunde angetreten (Verzicht, fehlende Lizenz, Reserve).

> **Die Fussnote nennt ihren Verein als SUBJEKT hinter der Rolle** („Der Meister X …", „Die Amateure des X …").
> Den laengsten vorkommenden Namen zu nehmen griff daneben: in „Die Amateure des VfB Stuttgart waren nicht
> aufstiegsberechtigt, dafuer stieg der 1. FC Schweinfurt 05 auf" gewann Schweinfurt. Und „FC Bayern Muenchen"
> ist ein Teilstring von „FC Bayern Muenchen II" – eine Regel „genau ein Treffer" verwirft dann beide.

**Die abgebende Liga muss ihr eigenes Duell sehen.** Nutzerbefund: „die relegation der 3. liga und den
regionalligen zaehlt bloss ab 25/26“. Ursache: die gefalteten Duelle trugen nur die ZIEL-Liga (`lW`), und
`_renderRelegation` / `_leagueHasRelegation` filtern auf `lH`/`lA`/`lW` – also erschien ein Aufstiegsduell nur
bei der Liga darueber, nie bei der Regionalliga, aus der die beiden kamen. Gemessen: 3. Liga 25 Eintraege,
Regionalligen **0**. Die Herkunft steht nicht in der Quelle, laesst sich aber aus den Abschlusstabellen
derselben Saison bestimmen (`herkunft()` in `tools/aufstieg_einbau.mjs`, 335 von 341 vollstaendig) – derselbe
Beleg, der schon die Vereinszuordnung trug. Danach: Suedwest 12, Nord 11, Nordost 10, West 7, Bayern 9.
Nebeneffekt: die Chronik zeigt jetzt das Herkunftskuerzel („Lok Leipzig `RL Nordost` vs SC Verl `RL West`“).

**Die Chronik liest IndexedDB, die Bilanz das localStorage-Archiv.** Das ist der zweite Teil desselben
Nutzerbefunds – und die Falle, in die meine Pruefung lief. `_fillRelegationChronik` holt die Liste ueber
`IDBStore.getRelegation()`; die gefalteten Aufstiegsduelle standen aber nur in `archive.relegation`. Folge in
einem GEWACHSENEN Stand: die Bilanz rechts war voll (sie kommt aus `relStats`), die Liste links zeigte
„1 Saison mit Relegation“. **In einem frischen Stand faellt das nicht auf** – dort ist die Datenbank leer,
der Fallback aufs Archiv greift, und alles sieht richtig aus. Genau deshalb prueft `hist_check.mjs` diese
Stelle jetzt ueber `IDBStore.getRelegation()`, nicht ueber das Archiv.

> Beim Push gilt: je Saison den GESAMTEN Stand aus `archive.relegation` schreiben. Der Schluessel des Stores
> ist die Saison – ein `put` mit nur den Aufstiegsduellen wuerde die Relegation aus dem `RELEGATION_SEED`
> verdraengen. Eigener Guard `archive.aufIdb`, sonst zieht kein bestehender Stand nach.

**Zwei Fallen, beide gemessen:**
- Die Quelle enthaelt die **laufende Saison** (2025/26). Der Einbau laesst alles ab dem Jahr nach der letzten
  `HISTORY_SEED`-Saison weg – sonst staende beim Spielstart schon das echte Relegationsergebnis dieser Saison da.
- Die 27 Saisons des `RELEGATION_SEED` stehen in beiden Quellen. Gegenprobe: **27 von 27 identisch**, keine
  Abweichung. Sie tragen `rs:1` und werden beim Falten uebersprungen, sonst zaehlt die Bilanz sie doppelt.

## Relegation als Teil der Saison (v0.8.233, Nutzer 15.11.2026)

„Relegationsspiele müssten generell schon Teil der Simulation der Saison sein und im Kalender erscheinen … der Relegation fehlt
übrigens das Rückspiel.“ Vorher: EIN Spiel im Saisonwechsel, Unentschieden = Höherklassiger bleibt.
- **Termine** (Kalender v2, `kalV = 2`, `_releTermine`): nach dem späteren Ende der beiden Ligen, Wochentage wie in echt – Bundesliga
  Do/Mo, 2./3. Liga Fr/Di, Regionalliga-Aufstiegsspiele Mi/So. Laufende Altstände (v1) spielen ohne Termine zu Ende; ihr Saisonwechsel
  spielt Hin und Rück nach (`_releErgebnis`).
- **Spiele** (`_releTag`, aus `playNextMatchday`): Paarung beim Hinspiel – dann sind alle Ligen fertig; Zwangsabsteiger/Rückzieher
  (`sonderMeldungen`) sind ausgeschlossen wie im Saisonwechsel (`_zwangJetzt`), sonst spielte die Saison ein anderes Duell (gemessen).
  Heimrecht im Hinspiel: Erstligist (bl), Drittligist (zl), gelost (rl). Gleichstand nach beiden Spielen → Verlängerung + Elfmeter im
  Rückspiel, keine Auswärtstorregel. Archiv wie `RELEGATION_SEED`: „Gesamt (Hin, Rück)[ n.V.| i.E. x:y]“.
- **Anzeige**: Block im Spiel-Feed nur der beteiligten Ligen (ab den letzten drei Spieltagen, vorher „Stand jetzt“), Kalenderzeile
  „Relegation“ (H/R) – die Paarung zeigt der Klick nur, wenn die gewählte Liga beteiligt ist (Nutzer).
- **Rückgängig**: `rollbackReleToMatchday`; dabei behoben: an einem Termin ohne Ligaspiele löschte „Spieltag rückgängig“ die Ergebnisse
  des Spieltags davor.
- **Siegquoten (v0.8.235, Nutzer: „Mischung aus Statistik und Plausibilität“):** echt BL-Relegation Erstligist bleibt 21/27 = 78 %
  (`RELEGATION_SEED`), 2./3. Liga Zweitligist bleibt 6/18 = 33 % (de.wikipedia „Aufstieg zur 2. Fußball-Bundesliga“ 2009–2026); im Spiel
  ohne Zuschlag 55 % / 45 % (der BL-16. ist im Spiel sogar schwächer als der 2.-Liga-Dritte, Ø −2,2). Ziel = echte Quote zur Teamstärke
  gezogen, Gewicht n/(n+10): **72 % / 37 %**, Aufstiegsspiel (gleichklassig, keine Daten) 50 %. Umsetzung `RELE_KLASSE`: Stärkezuschlag nur
  in Relegationsspielen (bl Erstligist, zl Drittligist), geeicht IN der Saison. Falle: Wiederholen am Saisonende unterschätzt die Wirkung.
- **zl nachgeeicht (31.12.2026):** Zweitligist blieb zu 41 % statt 37 % → `plus` 6 → 9 (36 %, 856 gespielte Duelle). Je Duell am Spieltag 20-mal nachgespielt
  (`krise_eichung.cjs`): dieselbe Form, viel kleinere Streuung. Einzelläufe mit 120 Duellen streuen von 29 bis 49 % und taugen nicht zum Eichen.
- **Kein Fehler:** Nach „Rückgängig“ kann byn/bys eine andere Paarung haben, wenn das Aufstiegsspiel (rl) anders ausgeht – der Bayern-Meister steigt dann auf oder
  nicht. Bei gleichem rl-Sieger 0 Abweichungen in 5040 Nachspielungen; `relegation_saison_check` meldete das bis 31.12.2026 fälschlich.
Prüfung `node tools/relegation_saison_check.cjs 25` (`--kaputt`), Quoten `node tools/relegation_quote_check.cjs 150` (`--kaputt` ohne Zuschlag), Browser `.claude/skills/run/relegation_ui_check.mjs` (`--selbsttest`).

**Bilanz der Relegations-Ansicht (24.12.2026):** aus derselben Chronik wie die Liste (`_relBilanzHtml`), ein Verein zählt nur für die Liga, in der er in der Saison spielte (`lH`/`lA`). `relStats` gilt ligaübergreifend und gehört nur in den Steckbrief – dort herausgelesen standen Gegner mit fremden Duellen in der Bilanz („Regionalliga Nord: 6× 1860 München“). Nach Vereins-Zusammenführungen alte IDs in `ERSATZ` (`tools/aufstieg_einbau.mjs`) nachtragen. Prüfung `relegation_bilanz_check.mjs` (`--selbsttest`).

**Ligaverlauf im Steckbrief (25.12.2026):** kleine Punkte auf der Linie für Relegation und Aufstiegsrunde – grün Aufstieg, orange Klassenerhalt (Farben der ⇄-Zonen), gefüllt geschafft, hohl gescheitert (`_sbReleLaden`, `_sbReleAusgang`). Steht in einer Saison auch eine Runde, zählt sie, nicht das Duell (Saarbrücken 1965). Prüfung `.claude/skills/run/verlauf_relegation_check.mjs` (`--selbsttest`). Saison-Historie: dieselben Duelle als R✓/R✗ vor N↑/A↓ (`_sbBadges`); vorher war R geraten (Platz 16 und dringeblieben).

## Aufstiegsspiele zur 3. Liga: Reserven (26.12.2026)

`_relePaarungRoh('rl')` beurteilt eine Zweite nach der Ebene ihrer Ersten in der NÄCHSTEN Saison (`_ebeneNaechsteSaison`), genau wie der
Saisonwechsel, und der Saisonwechsel nimmt den Sieger selbst (`regioWinner`), nicht den ersten Berechtigten. Vorher blieb der Sieger selten
unten (1860 München II, Blau-Weiß Lohne). Ist die Erste 16. der 2. Bundesliga, spielt die Zweite nicht mit. Prüfung mit gestellten Lagen:
`tools/aufstiegsspiele_reserve_check.cjs`.

`calcZones` zählt aus den beiden Aufstiegsspiel-Ligen nur EINEN Zugang für die 3. Liga. Bis v0.8.247 zählten beide, deshalb stand dort
jede Saison der 16. als Absteiger, obwohl immer 17–20 absteigen (Nutzer 26.12.2026). Prüfung: `tools/dritte_liga_zonen_check.cjs`.

## Action-Modus am Saisonende (26.12.2026)

Relegation, Aufstiegsspiele und Sonder-Relegation sind eigene Tage im Action-Modus (`_koTage` → `day.ko`), in allen vier Tiefen.
- **Auswahl**: Relegation/Aufstiegsspiele, sobald EINE der beiden Ligen in `cfg.leagues` steht; Sonder-Relegation mit `cfg.ama`. Nicht
  Gewähltes spielt `_finalizeActionMatchday` wie bisher (`_releTag`, `_sonderTag` überspringen Gespieltes).
- **Rechnen und Eintragen getrennt**: `_koRechnen` (Zwischenstände, `day.live`, übersteht Neuladen) → `_koBuchen` erst am Ende. Ohne
  Action-Modus zieht der Code dieselben Zufallszahlen wie vorher (25 Saisons mit gleichem Startwert identisch).
- **Paarung zu Beginn des Termins**: erlaubt, weil Ebene 1–4 vor dem ersten Hinspiel fertig sind (6 Kalender geprüft).
- **Anstoß** `KO_ANSTOSS`: Relegation 20:30, Aufstiegsspiele Mi 19:00 / So 13:30 (dfb.de 2025/2026), Sonder-Relegation Sa 15:00.
- **Kalender**: H/R bzw. HF/F auch in der Zeile der beteiligten Ligen (`_kalKo`).
- **Amateurpokal-Runden** (`cfg.ama`, Eintrag `art: 'ama'`): Tage und Zeiten aus `amateurAnstoss` wie im Reiter der Runde; Halbzeit und Live-
  Konferenz erst ab dem Achtelfinale (`AMATEUR_LIVE_AB`), davor bis 128 Partien nur als Ergebnisse. Prüfung `tools/action_amateur_check.cjs`
  (`--kaputt`), Browser `.claude/skills/run/action_amateur_ui_check.mjs` (`--selbsttest`).
- **Live-Konferenz, alle Wettbewerbe:** „Abbrechen“ verwirft (`confVerwerfen`), erst „Fertig“ bucht und speichert (`confCommitDay`); auch
  Neuladen in der Konferenz zählt nicht. Danach wird neu ausgewürfelt. Prüfung `.claude/skills/run/konferenz_abbrechen_check.mjs`.
Prüfung `tools/action_ko_check.cjs` (`--kaputt`), Browser `.claude/skills/run/action_ko_ui_check.mjs` (`--selbsttest`).

## Aufstieg in die Regionalliga (28.12.2026, `kalV` 6)

Regeln wie in echt (de.wikipedia, Regionalliga-/Oberliga-Artikel je Saison 2022/23–2025/26). Laufende Altstände spielen ihre Saison nach alter Regel.
- **Nord** (`_RUNDEN.nord`): Meister Niedersachsen direkt; Meister Bremen, Hamburg, Schleswig-Holstein + Zweiter Niedersachsen, einfache Runde,
  **2 Aufsteiger**, dritter Spieltag neutral. **Südwest** (`sw`): drei Meister direkt, die drei Zweiten um **1 Platz**; wer das erste Spiel
  verliert (bei Remis der Gastgeber), muss gleich wieder ran. Mi/So/Mi nach dem Ende der beteiligten Ligen.
- **Bayern** (`_RELE` byn/bys, Hin- und Rückspiel wie die übrigen Duelle): die beiden über den Abstiegsplätzen gegen die Zweiten der Bayernligen,
  Zuordnung nach Heimat (`_releBayern`). Spielt Bayerns Meister um den Aufstieg in die 3. Liga, erst DANACH – sonst steht die Zahl der Absteiger nicht fest.
- **Nordost, West**: nur Meister, keine Runde gefunden.
- **Quote Bayern**: echt bleibt der Regionalligist 17/22 = 77 %, im Spiel ohne Zuschlag 56 % (200 Duelle) → Ziel 70 % (Gewicht n/(n+10)), `RELE_KLASSE` +5
  ergibt 71 % (227/320). Nord und Südwest rein nach Teamstärke; 3,7 Tore je Spiel.
- **Direktaufsteiger** werden beim ersten Spieltag mitgespeichert (`d.direkt`), der Saisonwechsel nimmt genau diese. Er rechnet nichts neu aus.
- **Archiv**: ein Eintrag je Runde ohne `hId`/`aId`, dafür `runde: {k, ziel, auf, tab, sp, direkt}`. **Wer Einträge ohne `aId` als „Direktaufstieg“ liest,
  muss `runde` ausnehmen.** Zählt in `archive.aufstieg`, nie in `relStats` und nie in einer Ewigen Tabelle.
- **Ligagrößen** (je 4 × 60 Saisons): Regionalliga Nord 19,0 → 17,8, **Südwest 17,9 → 19,0** (Obergrenze des Bandes; echt 18), sonst alle Ebenen 1–5 gleich.
- Falle: Der Sieger der Bayern-Relegation stieg anfangs in jedem 70. Duell doch ab (Reserve, deren Erste herunterkommt; Zahl der Absteiger nach dem
  Aufstiegsspiel). Behoben in `calcZones` und `_releBayern`.
Prüfung `node tools/regionalliga_runden_check.cjs 40` (`--kaputt`), Browser `.claude/skills/run/regionalliga_runden_ui_check.mjs` (`--selbsttest`).
Die zehn weiteren Runden darunter: nächster Abschnitt.

## Aufstieg in Oberliga und Ebene 6 (29.12.2026, `kalV` 7)

Maßstab: Saisonartikel der deutschen Wikipedia je Liga. Meister steigen direkt auf, dazu:

| Ziel | Kürzel | Regel im Spiel |
|---|---|---|
| Oberliga Baden-Württemberg | bw1, bw2 | Zweiter Baden – Südbaden, Sieger gegen Zweiten Württemberg, je Hin/Rück, 1 Platz |
| Hessenliga | he1–he3 | drei Zweite + Hessenligist über dem Strich, Halbfinale Hin/Rück, Endspiel neutral, 1 Platz |
| Oberliga Rheinland-Pfalz/Saar | rps | Dreierrunde der Zweiten, 1 Platz (`_RUNDEN`) |
| Bayernligen | bn1–2, bs1–3 | fünf Landesliga-Zweite gegen fünf Bayernligisten über dem Strich, Hin/Rück |
| Oberliga Schleswig-Holstein | sh1 | zwei Zweite, Sieger steigt auf, Verlierer rückt bei freiem Platz nach |
| Oberliga Hamburg | hh1 | zwei Zweite, Sieger rückt nur bei freiem Platz nach |
| NOFV-Oberligen | no1 | nur bei ungerader Zahl RL-Nordost-Absteiger (≥ 3): beide über dem Strich, Verlierer steigt ab |
| Rheinlandliga | rhl | Dreierrunde der Zweiten, 1 Platz (`_RUNDEN`) |
| Saarlandliga | sl1 | ein Spiel der beiden Zweiten |
| Verbandsliga Südwest | vs1 | Zweiter Ost – West, Hin/Rück |

- Bauplan `Engine._GRP`: `feld` = [Liga, Platz] oder [Liga, 'h'] = Verteidiger, `baum` = wer gegen wen (Kürzel = Sieger daraus), `nach` = worauf
  gewartet wird. Feld ab dem ersten Duell in `relegation.f[g]` gespeichert; Rückgängig löscht es mit.
- Archiv je Duell: `k`, `folge` (fertiger Text), `zw` 2 = nur eine Runde weiter, 1 = gewonnen ohne freien Platz, `auch` = Verlierer rückte nach.
  Wer Duelle zählt, muss `zw` 2 überspringen (der Verein zählt im nächsten Duell).
- Bayern: kein Stärkezuschlag, echte Quote 2024–2026 Landesligist : Bayernligist etwa 8 : 8.
- **Landesligen Bayern Nord bluteten dadurch aus** (Schnitt 9,0 → 7,7 nach 60 Saisons), weil Absteiger der Bayernliga Nord nach Mitte gehören.
  `_bayernGrenze` verschiebt Grenzvereine zwischen 6-33 und 6-32, etwa alle vier Saisons einen; danach 9,4–9,7.
- Liga-Schutz zählt kommende Zugänge und den Schnitt der Geschwisterstaffeln; sonst blieben Meister kleiner Staffeln unten.
- Der Überschuss-Stopp rechnet ausscheidende Zwangsabsteiger der Zielliga und den Schnitt ihrer Geschwisterstaffeln ein; vorher blieb etwa alle
  80 Saisons ein Absteiger zu Unrecht oben. NOFV-Oberligen: im Jahr des Abstiegsduells gilt ein fester Absteiger weniger als sicher.
- Das Spieljahr endet am 30.06.: läge das Finale der Sonder-Relegation im Juli, wird es am Mittwoch gespielt.
- Bänder: `4-1` max 19 → 18 (Schnitt 19,0 → 18,0), `6-1` max 17 → 16 (15,9). Gemessen 4 × 60 Saisons, 999 Vereine unverändert.
  Oberliga Baden-Württemberg liegt in 24 % der Saisons außerhalb des Bands (vorher 15 %), Schnitt 18,2 bei 17–18.
- Archiv wächst je Saison um 115.000 statt 106.000 Zeichen (unkomprimiert).
- Altstände spielen die laufende Saison nach alter Regel zu Ende.

Anzeige: Rundentabellen markieren während der Runde die Aufstiegsplätze (`rd-platz`), nach dem letzten Spieltag tragen die Aufsteiger ▲.
Vergangene gespielte Saisons zeigen Runden und Duelle über der Abschlusstabelle (`_releArchFeed`, Fenster und Archiv).

Prüfen: `node tools/oberliga_runden_check.cjs 24` (`--kaputt` muss durchfallen), `node .claude/skills/run/oberliga_runden_ui_check.mjs`.

## Relegation in der Liga-Ansicht sichtbar (28.12.2026)

Nutzerbefund: „saison ist einfach rum“. Spielfeed mit Wappen, Spieltag-Auswahl mit den Relegationsterminen (`_selectKo`), Datumsfeld nennt das nächste Spiel statt
„Saison beendet“ (`_kalGrund`), Tabelle zeigt nach der Entscheidung den Ausgang (`_releStand`).
**Falle:** `calcZones` verglich Liganamen mit `includes` – „Regionalliga Nordost“ enthält „Regionalliga Nord“. In jedem dritten Jahr stand der
Nordost-Meister als „(Relegation)“, obwohl er direkt aufsteigt; der Saisonwechsel rechnete immer richtig. Ligen nie über Teilnamen vergleichen.
Prüfung `.claude/skills/run/relegation_ansicht_check.mjs` (`--selbsttest`), alle drei Jahre der Rotation.
