# Punktabzug, Aufstiegsverzicht, Zwangsabstieg, Rückzug (v0.8.228.77/78)

Nutzerwunsch (Fix-Liste): Lizenzentzüge, Rückzüge, Punktabzüge und Aufstiegsverzicht nach **echten Häufigkeiten**, je Ebene und
Region, mit Markierung in der Tabelle. „nie 0 %“ gilt auch hier.

## Messung (Grundlage aller Werte in game_engine.js)

| Skript | Was | Ergebnis |
|---|---|---|
| `tools/rueckzug_messung.cjs` → `docs/rueckzug_messung/bericht.txt` | fussball.de 2001–2025 (Rückzug, Punktabzug) + Vereinsfolgen 1995–2025 (Sturz ≥ 2 Ebenen, Meister ohne Aufstieg) | Ost 2–6× höher, Rheinland **nicht** (Nutzervermutung nur für Ost bestätigt) |
| `tools/rueckzug_zeitpunkt.cjs` → `docs/rueckzug_saison/zeitpunkt.txt` | 790 Rückzüge während der Saison: wie gewertet | OL/VL/LL 59 % annulliert · 9 % nur Hinrunde · 8 % bis Rückzug · 24 % alles gewertet; Bezirk 65/5/15/14 |
| `tools/nullzeilen_fbde.cjs` | Zeilen mit 0 Spielen | `-` in fussball.de-Spielen = Spielplan, kein Ergebnis |

Unter 3 Fällen ist eine Zahl keine Aussage – dort Nachbarwert bzw. kleiner Rest.

## Regeln im Spiel

- **Entscheidung fest je Spielstand + Verein + Saison** (`_strafeZahl`, FNV-Hash mit saveId): Anzeige, „Spieltag rückgängig“ und
  Saisonwechsel sehen dasselbe; jeder Spielstand hat eigene Ereignisse.
- **Punktabzug** (`STRAFE_ABZUG`, Median `STRAFE_ABZUG_MED`, 5 % Vielfaches): wirkt ab festem Anteil der eigenen Spiele, steht in
  `stats.abzug`, sortTables setzt ihn nach (auch nach Rückgängig). Archivzeile trägt `ab`.
- **Aufstiegsverzicht** (`STRAFE_VERZICHT`): über `_darfAufsteigen` wie die Reserve-Sperre, der Nächste rückt nach; Anzeige erst ab 75 %.
- **Zwangsabstieg / Rückzug nach der Saison** (`STRAFE_ZWANG`): VOR Relegation und Planung bestimmt (1b), zählt als einer der
  Absteiger seiner Liga (sonst Drift: 2. BL/3. Liga/NOFV zu klein), 2 selten 3 Ebenen, unter der Bodenliga ligalos (Nutzer). Ligalose
  ersetzen den Amateurpokal-Absteiger ihrer Heimat-Bodenliga; kommt dorthin kein Pokalaufsteiger, entscheidet die Sonder-Relegation (unten).
- **„Die Zweite wird zur Ersten“** (Nutzer): fiele die Erste auf/unter die Ebene ihrer höchsten Reserve, übernimmt sie deren Platz, die
  Reserve wird ligalos – so benannt in Archiv und Bericht.
- **Rückzug während der Saison** (`STRAFE_RUECKZUG`, `RUECKZUG_ART`; Nutzer: „nach der echten Häufigkeit alle Varianten“): Ebene 1–4
  immer annulliert; darunter A annulliert / C Hinrunde zählt / D bis Rückzug zählt / B Restspiele 2:0. Annullierte Spiele bleiben in
  `seasonResults` (`r.an`, für Rekorde), zählen in keiner Tabelle und nicht in der Ewigen Tabelle; die Saison zählt als Jahr. Der Verein
  steht am Ende und fällt im Saisonwechsel wie ein Zwangsabsteiger.
- **Sonder-Relegation** (Nutzer 14.11.2026, `_sonderRelegation`): bis dahin rückte der stärkste Ligalose nach – Stärke sieht niemand.
  Gemessen 40 Saisons: 242 Abgänge ins Ligalose, 70 über einen Pokalaufsteiger gedeckt, 172 Lücken (gut 4 je Saison). Feld: bis zu 4
  Ligalose derselben Heimat-Bodenliga nach erreichter Pokalrunde, Gleichstand Ausscheidungsspiel (i.E. vor knapp vor hoch), dann Los;
  Reserve-Sperre (`_darfAufsteigen`) gilt; Heimat fest: nur wessen Heimatliga die freie Liga oder darüber ist – Hannover nie zu Lüneburg (Nutzer), ausgeloste Staffeln (Berlin 1/2) teilen sich das Feld. Ein Platz: Halbfinale + Finale; mehrere: nur so
  viele Spiele wie nötig. Gespielt am Saisonende (s. nächster Punkt), Daten in `amateurpokal.sonder` (lean `s`), Sieger zählen über `nachrueck` als
  Aufstieg. Keine Ewige Tabelle, keine Rekorde. Reiter „Sonder-Relegation“ nach dem Finale. Bewusst verworfen: den Platz eine Saison
  frei lassen (Liga schrumpft, Drift wie vor dem 08.11.2026).
- **Termine der Sonder-Relegation** (Nutzer 26.12.2026, vorher erst im Saisonwechsel): `kalender.sonder` = Halbfinale und Finale an den zwei
  Samstagen nach allem anderen, immer die letzten beiden Termine (auch im Altstand verschiebt sich kein früherer). Ausgelost wird EINEN
  Termin vorher (`_sonderTag`, beim Laden eines Altstands `_nachStart`), damit die Ansetzungen vorab stehen. `_sonderPlanen` lost mit
  derselben Rechnung wie der Saisonwechsel (`_zwangBestimmen`, `A.sonderPlan`), `_applyAmateurPromotions` übernimmt das Ergebnis; ohne Plan
  (Altstand, vorzeitig beendet) wird dort nachgespielt. Fallen: beide Runden laufen überall gleichzeitig → jeder Verein nur in EINEM Feld
  (sonst gewinnt er zwei Finals und die Pyramide schrumpft); Reserve-Sperre rechnet mit der vorausgesagten Ebene der Ersten, daher fehlt
  selten eine Reserve im Feld. Der Action-Modus rief bis dahin keine Relegationstermine auf (`_finalizeActionMatchday`). Prüfung:
  `tools/sonder_saison_check.cjs`, `tools/sonder_relegation_check.cjs`, `.claude/skills/run/sonder_saisonende_check.mjs`.
- **Nachrücker** (Nutzer 28.12.2026, Saisonwechsel 4b, `_nachruecker`): fehlt Liga 1–3 nach mehreren Lizenzentzügen ein Verein und ist kein sportlicher
  Absteiger mehr zu retten, bleibt erst der Verlierer der Relegation drin, dann rückt der Nächste von unten nach (Verlierer des Aufstiegsspiels,
  Tabellenplatz, bei der Regionalliga Punkte je Spiel). Vorher spielte die 2. Bundesliga etwa 1 × in 2.000 Saisons mit 17 und wuchs nicht sicher nach.
  Vermerk `nachrueck` in `archive.strafen` (`nach` bzw. `bleibt`), Anzeige ⤴ in Tabelle und Saisonhistorie. Prüfung `tools/absteiger_check.cjs 60 --lizenz`
  (alter Stand: 111 Befunde), `.claude/skills/run/nachruecker_ui_check.mjs`.
  Nach einer Relegation können so BEIDE in derselben Liga spielen (gewollt). `relegation_saison_check.cjs 10 --lizenz` rechnet jeden Fall nach: 142 von 142
  mit Lizenzentzug in derselben Liga oder in der darüber (31.12.2026).
- **Zweite weicht der Ersten** (Nutzer 26.12.2026): steigt eine Erste in eine Liga fester Größe ab (min = max: 3. Liga, NOFV-Oberligen), in der ihre
  Zweite spielt, plant Phase 2 die Zweite als `down_reserve` ein (Strafe `weicht`, `fuer`). Der Schrumpf-Schutz lässt dafür den bestplatzierten
  sportlichen Absteiger drin. Sonst bleibt es bei 5b (Reserve-Cascade), das Band gleicht aus. Prüfung: `tools/reserve_weicht_check.cjs`.
- **Zwangsabsteiger auf einem Aufstiegsplatz** (Nutzer 27.12.2026, `_zwangBekannt`): ab der Meldung ▼ mit seinem Ziel statt ▲, der Nächste
  bekommt das ▲. `_ebeneNaechsteSaison` rechnet Zwangsabsteiger auf ihrer Zielebene, daher ist auch ihre Zweite rechtzeitig gesperrt
  – in Anzeige UND Saisonwechsel; vorher stieg sie auf, wurde zurückgestuft und der Platz verfiel. Falsche ▲ an Zweiten: 33 in 548
  Saisons → 3 in 352. Dazu zählt eine ligalose Erste, die über den Amateurpokal zurückkehrt, auf ihrer neuen Ebene (`_pokalLiga`,
  Internationale 1980: gleiche Ebene in der Nachbarstaffel bleibt erlaubt). Rest: Liga-Schutz (≤ 8 Vereine, betrifft alle) und Überhang-Absteiger, beide vorab nicht sicher. Prüfung
  `.claude/skills/run/zwang_pfeil_check.mjs`.
  Nachmessung 29.12.2026 (785 Saisons): 12 falsche ▲, nie verfiel ein Platz. 1× verlorene Relegation der Ersten (1860 München) → behoben,
  `_releVerloren`, `tools/rele_verlierer_ebene_check.cjs`. 10×: Zweite gilt als gesperrt und steigt doch auf, weil `calcZones` die Erste als
  Absteiger sieht. `calcZones` kennt Zwangsabsteiger, Schrumpf-Schutz (4b) und Überschuss-Stopp nicht: am Saisonende auf Ebene 4/5 in 14–17 %
  der Ligen mindestens ein Absteiger zu viel (142 Saisons). Behoben: nach dem letzten Termin gilt
  `Engine.saisonPlan` = Probelauf des echten Saisonwechsels auf Kopien (rund 0,1 s, zwischengespeichert). Tabelle (`folgeInfo`/`ausgang` wie im
  Rückblick), Pyramide und Verlauf lesen daraus; vorher und bei Altständen ohne gespielte Relegation weiter `calcZones`. Neue Zufallszahlen im
  Wechsel VOR der Rückgabe des Probelaufs machen den Plan ungültig (null). `tools/saisonplan_check.cjs`, `.claude/skills/run/saisonplan_ui_check.mjs`.
- **Die Erste nie tiefer als die Zweite** (Nutzer 27.12.2026, `_ersteVorZweite`, alle Vereine): auch nach sportlichem Abstieg in den
  Amateurpokal übernimmt die höhere Mannschaft den Platz der höchsten tieferen (I→II, II→III), die wird ligalos (steht
  die höhere in einer tieferen Liga, tauschen beide: Werder II/III); ein Reserveteam kommt
  nicht vor ihr zurück. Gleiche Ebene in der Bodenliga bleibt möglich. Prüfung `tools/nachbarstaffel_test.cjs`, `reserve_rueckhalt_check.cjs`.
  Auch in der Sonder-Relegation (29.12.2026): fällt die Erste ins Ligalose, tritt ihre Zweite dort nicht an – sonst nahm ihr der Tausch den
  gewonnenen Platz wieder ab. Prüfung `tools/sonder_zweite_check.cjs`.
- **Platztausch sichtbar** (Nutzer 27.12.2026): beide Seiten in `archive.strafen` – `platz` (gibt ab, `fuer`, `nach`) und `erste` (übernimmt,
  `tausch`, `nach`; bei Zwangsabstieg/Rückzug stattdessen `tausch`/`nach` am vorhandenen Eintrag). Zeile über der Ligatabelle der Saison
  (`_tauschZeilen`, beide Ligen, beide Archivansichten), Zeichen am Namen, Saisonhistorie, Saisonwechsel-Bericht. Prüfung `platztausch_check.mjs`.
- **Ewige Tabelle**: Fußzeile „Anmerkungen“ mit Punktabzügen und Rückzügen (wie echte Ewige Tabellen).
- **Wann ein Sonder-Abstieg feststeht** (Nutzer 14.11.2026: „realistisch machen“; gezählt, nicht geschätzt: `docs/rueckzug_messung/zwangsabstieg_gruende.md`,
  92 Wikipedia-Saisonartikel 3. Liga/RL 2008–2026, `tools/zwangsabstieg_gruende.cjs`): `ZWANG_ART` – Ebene 3 Insolvenz 15 % (bei 25–85 % der
  eigenen Spiele), Rest Lizenz verweigert; Ebene 4 Insolvenz 30 %, kein Lizenzantrag 35 % (70–85 %), Rest Lizenz; Ebene 1–2 Lizenz, ab 5
  Abmeldung – beides am letzten Spieltag der Liga (nicht nach k Spielen: Spiele gegen Rückzieher fallen weg). Häufigkeit bleibt
  `STRAFE_ZWANG`, `_zwangPlan` trifft dieselbe Entscheidung wie 1b, `archive.strafen` trägt den Grund `g`. Anzeige über
  `Engine.sonderMeldungen(lid)`: „ZA“ in der Tabelle (wie „zg.“), 🚨-Zeile unter den Ergebnissen des Spieltags (auch Rückzüge), Kalenderzeile
  „Sonder-Abstiege“ (antippen = Vereine), Reiter „Sonder-Relegation“ der laufenden Saison „Platz frei in …“ (`_zwangZiel` wie 1b). „Spieltag
  rückgängig“ nimmt Meldungen mit zurück (aus Ergebnissen und Termin berechnet, nichts gespeichert).

## Prüfungen

`node tools/strafen_check.cjs 30` (Häufigkeiten gegen Soll, Rückgängig für Abzug und Rückzug, Relegationsplatz-Sonderfall, Zweite wird
zur Ersten, Invarianten; `--selbsttest` muss durchfallen) · Browser `.claude/skills/run/strafen_check.mjs` (Desktop + Handy) ·
`node tools/saisonwechsel_check.cjs` · `node tools/sonder_relegation_check.cjs 40` (Gegenproben `--kaputt`, `--kaputt-reserve`) ·
Browser `.claude/skills/run/sonder_relegation_ui_check.mjs` · `node tools/sonder_meldung_check.cjs 40` (Gegenprobe `--kaputt`) + Browser
`.claude/skills/run/sonder_meldung_ui_check.mjs` (`--selbsttest` gegen index.html) · Drift `node tools/sim_headless.cjs drift 60 4` vor/nach vergleichen.
Entwurfsbilder der Wertungsvarianten: `.claude/skills/run/rueckzug_varianten.mjs` → `docs/rueckzug_saison/`.
