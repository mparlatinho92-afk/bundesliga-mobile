# Ligabetrieb prüfen: Stärke, Titel, Serien, Durchlässigkeit, Rekorde

> Ausgelagert aus CLAUDE.md am 11.11.2026 (wörtlich).

Neben dem Tormodell (`docs/TORMODELL_PRUEFUNG.md`) gibt es zwei Werkzeuge für alles andere:

| Skript | Was es misst |
|---|---|
| `tools/liga_realismus.cjs` | Meisterpunkte, Titelverteilung, **Drift** und **Durchlässigkeit der Pyramide** – mit `KEY=VALUE` für alle `STR_*` |
| `tools/serien_check.mjs` | Sieg- und Sieglos-Serien gegen echte Bundesligaspiele (openfootball) |

**Zwei harte Nebenbedingungen des Nutzers**, beide gemessen, nicht geschätzt:
- *„nie 0 %. alles ist möglich."* – `sensation_check.cjs`
- *„dass nach 100, 200 Jahren ein Oberligist auf einmal in der Bundesliga spielt, dieser Reiz
  sollte weiterhin seine aktuelle Häufigkeit behalten"* – die Drift-Referenzwerte in
  `liga_realismus.cjs` stammen aus einem **echten Spielstand mit 214 Saisons**. Wer an `STR_*`
  dreht, läuft ihn mit 214 Saisons nach; kürzere Läufe driften weniger und sind nicht vergleichbar.

**Der echte Spielstand des Nutzers ist die beste Messlatte.** Er hat in einem Zug zwei Dinge
entschieden, die sonst falsch gebaut worden wären: die Datenfalle der 55 geteilten Stadien (das
Fritz-Walter-Stadion hängt an vier Vereinen bis hinunter zu einem Achtligisten) und die richtige
Reichweite der Vereinsgröße (nur Liga 1+2, sonst schnürt sie den Aufstiegsweg zu).

## Spiellogik-Kalibrierung
`docs/SPIELLOGIK_KALIBRIERUNG.md` hält das Teilprojekt v0.8.144–v0.8.151 fest: jeden Schritt mit
Befund und Beleg, **die zehn verworfenen Ansätze mit Zahlen**, die harten Nebenbedingungen des
Nutzers, die drei benannten Modellgrenzen und die offenen Schritte. Vor jeder Arbeit am Tormodell
oder an den Stärken dort nachsehen — ohne die Liste probiert man die verworfenen Wege erneut.

## Rekorde: gemessen wird aus `seasonResults`
Wer Spielrekorde aus `matchdayHistory` liest, misst im `fastMode` nur die Ebenen 1–4 –
`_applyResult` filtert dort. `fastMode` läuft bei „Restsaison simulieren“ und im MegaSim, also in
genau den Saisons, die niemand durchklickt. `Engine.seasonResults` ist in beiden Modi vollständig.
Gegenprobe: `node tools/rek_check.cjs fast 3` gegen `node tools/rek_check.cjs slow 3` – beide
müssen alle acht Ebenen melden.

## „Steht fest“ – Meister, Aufstieg, Europapokal, Relegation, Abstieg (v0.8.233, Nutzer 14.11.2026)

`Engine.stehtFest(lid, bisMd)`: je Verein beste und schlechteste mögliche Endplatzierung aus Punkten (Abzug erst ab seinem Spiel,
`_abzugPlan`) und Restspielen **laut Spielplan** (`this.schedule`); Gleichstand gilt als verloren (lieber einen Spieltag später). Nur feste
Zonen: Meister, Aufstieg (`fixUp`, nur sicher Berechtigte – keine Reserve, kein Verzicht), Europapokal nach Wettbewerb (Live-Regel 1–4 CL blau, 5 EL orange, 6 ECL grün – gezeigt wird, was MINDESTENS sicher ist; Nutzer: „aufgliedern“), Relegation
oben (`varUp`) und unten (Liga 1/2 Platz 16), Abstieg nur so viele Plätze, wie **sicher** absteigen (`_abstiegSicher`):
- Schrumpf-Schutz (Saisonwechsel 4b) streicht feste Abstiege, wenn die Liga unter `min` fiele – gerechnet mit höchstens möglichen
  Abgängen und nur sicheren Zugängen; Überschuss-Stopp (Zielliga ab Ebene 6 voll: `min(max+3, 20)`) – die vollste Zielliga zählt.
  **28.12.2026:** drei Ursachen, warum ein „fester“ Absteiger doch blieb (Viktoria Berlin): der Überschuss-Stopp zählte die Zielliga mitten im
  Umzug (101 von 110 Stopps nur scheinbar voll → jetzt Größe nach allen Wechseln); der Schrumpf-Schutz strich nur feste, nie zusätzliche Abstiege
  (→ der Bestplatzierte bleibt); Aufsteiger aus gemischten Staffeln (NOFV Nord/Süd) galten als sicherer Zugang (→ `_aufstiegNur`).
  Prüfung `node tools/absteiger_check.cjs 60 [alte Engine]`: vorher 62 Befunde in 60 Saisons, danach 0 in 480.
  Beides gemessen: ohne das standen 3. Liga Platz 17, Sachsenliga, Berlin, Landesliga Südwest Ost „fest“ und blieben drin.
- Meister-Pokal mit Zusatz (Nutzer 15.11.2026, „ein Meister steigt nicht automatisch auf“; Varianten-Bilder docs/steht-fest/meisterpokal_*.png):
  ✓ meister_auf (sicherer direkter Platz, berechtigt, Liga > 8 – sonst Liga-Schutz), ↕ meister_rele (Liga ohne Direktaufstieg →
  Aufstiegsspiel), ✗ meister_nein (Zwangsabsteiger, Verzicht ab letztem Saisonviertel), ohne Zeichen = Bundesliga oder offen (Reserve:
  Recht hängt an der Ersten). „Kein Aufstieg“ wahlweise als ausgegrauter Pokal: ··· → ⚙️ Einstellungen (`ba_meister_stil`, Nutzer).
  Abgeschlossene Saisons (Liga-Fenster UND `_renderArchivedSeason`): tatsächlicher Ausgang – ✓ höher, ✗ gleiche/tiefere Ebene
  (`_archMeisterArt`). Prüfung `.claude/skills/run/meister_pokal_check.mjs`, Ausgang gegen Engine in `tools/steht_fest_check.cjs`.
- **Erkenntnisse aus dem Nutzerbefund 15.11.2026** („Meister – Aufstieg sicher“ mit offenen Spielen; Waldhof U21 ohne Haken):
  1. **39 Ligen auf Ebene 6–8 spielen eine Drei-/Vierfachrunde** (z. B. Verbandsliga Baden 14 Vereine/273 Spiele) – dieselbe Paarung
     kommt 2–4-mal vor. Gezählt wurde nach Paarungen: ein gespieltes Duell machte alle weiteren „gespielt“, Restspiele fehlten.
     Jetzt gehört das k-te Ergebnis einer Paarung zu ihrem k-ten Auftritt im Spielplan.
  2. **Die Prüfung sah den Fehler nicht**, weil sie nur vergangene Spieltage nachrechnete – dort ordnete der Fehler auch die Punkte
     falsch zu und es glich sich aus. Sie rechnet jetzt unabhängig gegen (Punkte aus `matchdayHistory`, Restspiele je Spielplan-
     Eintrag) und zusätzlich den Stand „jetzt“ bei 60/80/95 % der Saison. Gegen v0.8.235: 118 Befunde, danach 0.
  3. Ligen mit Rückzug (annullierte Spiele) nimmt die Gegenrechnung aus – `matchdayHistory` kennt das Annullieren nicht.
  4. **Reserve als Meister:** ✓, sobald ALLE höheren Mannschaften des Vereins (Erste, bei einer III auch die II) nicht mehr absteigen
     können (`_ersteSicher`, Spieltag über den Kalendertermin umgerechnet). Werder Bremen III zeigte ✓, obwohl die II noch fallen konnte.
  5. Auch das Aufstiegsspiel (↕) braucht das Aufstiegsrecht (`_darfAufsteigen`) – Hansa II zeigte ↕, die Erste spielte schon 3. Liga.
  6. Steckbrief → Region (`showRegionClubs`): `Engine-Liga || Startliga` verschluckte null – im Spiel ins Ligalose Abgestiegene standen
     unter ihrer Startliga (Baden 3 statt 8 Ligalose). Prüfung `.claude/skills/run/region_ligalos_check.mjs`.
- Bodenligen: kein Abstiegs-Kennzeichen (Amateurpokal und Zwangsabsteiger der ganzen Pyramide entscheiden erst im Saisonwechsel).
- Ein Lizenzentzug ANDERER am letzten Spieltag kann einen „feststehenden“ Absteiger retten – gewollt (Havelse 2026), gezählt.
Anzeige: gefülltes Kästchen an der **Platzzahl** (🏆 ⬆ ★ ↕ ⬇) – Vorjahres-Kürzel stehen als „(M, N ↑)“ hinter dem Namen (Nutzer:
„unterscheiden können“); Zeile unter den Spieltagsergebnissen an dem Spieltag, an dem es feststand; nicht im Kalender (Nutzer).
Prüfung `node tools/steht_fest_check.cjs 25` (jeder Spieltag nachgerechnet gegen den echten Ausgang, `--kaputt` versteckt die
Restspiele → muss durchfallen), Browser `.claude/skills/run/steht_fest_ui_check.mjs` (`--selbsttest` gegen index.html).

## Abstand 1. ↔ 2. Liga (v0.8.235, Nutzer 15.11.2026)

„Ziel ist, dass die erste Liga gegenüber der zweiten Favorit ist, aber ohne dass 2.-Liga-Aufsteiger in der Liga ständig untergehen.“
Gemessen mit `node tools/ligaabstand_messung.cjs 100 [KEY=WERT]` – echt aus `POKAL_HIST` + `HISTORY_SEED` ab 1981/82:

| Kennzahl | echt | alt (0/−8/+6) | neu (+3/−4/0) |
|---|---|---|---|
| Pokal: Bundesligist kommt gegen Zweitligisten weiter | 70,8 % (568) | 64,6 % | 68,5 % |
| Aufsteiger steigen sofort wieder ab | 37,7 % (106), Ø Platz 13,5 | 38,2 % | 38,5 %, Ø 14,3 |
| Absteiger steigen sofort wieder auf | 34,0 % (106) | 43,4 % | 32,6 % |

Je 4 Läufe à 100 Saisons gemittelt. **Falle:** Einzelläufe streuen um ±8 Punkte (Dynastien wirken über Jahre) – ein einzelner Lauf
zeigte den Altstand mit 55 % Wiederaufstiegen und führte zu einem verworfenen Kandidaten (+3/−2/+3: Aufsteiger zu stark, 27,7 %).
Hebel (alle nur für den Wechsel 1. ↔ 2. Liga bzw. die Grundstärke der Bundesliga): `STR_BL_PLUS` (+3 Grundstärke Ebene 1),
`STR_AUF_1` (Abschlag beim Aufstieg, 8 → 4), `STR_AB_1` (Zuschlag beim Abstieg, 6 → 0 – ein Absteiger kam vorher STÄRKER in die
2. Liga). Kopplung: mehr Grundstärke hebt den Pokalwert, macht aber auch Absteiger in der 2. Liga stärker; der Aufsteiger-Abschlag
steuert, ob Aufsteiger mithalten (+4/−4/0: Pokal 70 %, aber 42 % Aufsteiger sofort ab – wegen des Nutzerwunschs verworfen).
`GOAL_TOP` wandert mit `STR_BL_PLUS` (sonst Bundesliga 3,20 statt 3,09 Tore). Nebenbedingungen: `liga_realismus 214` (Drift,
Durchlässigkeit im Rahmen), `dynastie_check 186` (näher an echt: 12 verschiedene Meister, Top-3 67 %), `tor_pruefung 14` OK,
`sensation_check` OK, `serien_check 40` wie vorher. Relegation (`RELE_KLASSE`) danach unverändert im Ziel (bl 73 %, zl 35 %).

## Verweildauer der Aufsteiger, Ebene 2–8 (Nutzer 01.12.2026)

„Wie lange Aufsteiger überleben, bevor sie wieder absteigen – zu unrealistisch. Aber nicht zu viel Chaos und nicht zu früh kleine
Teams oben.“ Gemessen mit `node tools/aufsteiger_verweildauer.cjs 120 --ab=20 [KEY=WERT]` (je Ebene: Anteil der Aufsteiger, die
k Saisons bleiben; Größe der Neulinge; Durchmarsch = direkt weiter aufgestiegen). Echt: Ebene 1/2 aus `HISTORY_SEED`, Ebene 3 ab
2009/10, Ebene 4–8 ab 2013/14 aus `HIST_EXT` (dieselben Ligen wie im Spiel). Je 4 Läufe gemittelt:

| 2. Saison noch da / Durchmarsch | E2 | E3 | E4 | E5 |
|---|---|---|---|---|
| echt | 69 % / 5 % | 78 % / 12 % | 64 % / 1 % | 77 % / 3 % |
| alt (−8/+6 überall unter Ebene 1) | 55 % / 0 % | 39 % / 0 % | 44 % / 0 % | 47 % / 0 % |
| neu (`STR_AUF_L`/`STR_AB_L`) | 69 % / 1 % | 80 % / 13 % | 63 % / 1 % | 73 % / 2 % |

- **Ursache:** pauschal −8 beim Aufstieg, +6 beim Abstieg, ZUSÄTZLICH zum Grundabstand von 10 je Ebene, und die Stärke zieht nur
  zu 30 % je Saison nach. Ein Meister kam ~18 Punkte unter dem neuen Ligaschnitt an, der Absteiger war eine Ebene tiefer gleich Favorit.
- **Neu:** `STR_AUF_L`/`STR_AB_L` je Ebene L (in die auf- bzw. aus der abgestiegen wird), fehlt L → −8/+6. Ebene 2: 0/0, Ebene 3:
  **−8 (= Bonus)**/0, Ebene 4: 0/0, Ebene 5: −3 (Bonus)/0. Die 3. Liga braucht den Bonus, weil dort die Vereinsgröße schon nicht
  mehr wirkt (`STR_IDENT_LVL` 1) – ohne ihn blieben auch bei 0/0 nur 56 %.
- **Verworfen:** ein Wert für alle Ebenen (0/0: E3 56 %, E5 65 %; −3/0: E4 72 % zu viel). Absteiger schwächen statt Aufsteiger
  stärken (`STR_AB_2` −6, `STR_AUF_3` 0: E3 nur 62 %, E2 52 %) – trifft die Kurve schlechter und senkt den Durchmarsch unter echt.
- **Durchlässigkeit** (`liga_realismus 214`): Start Ebene 4–6 → je Ebene ≤ 2 etwa doppelt so oft (alt ~40, neu ~85 von 775). Der
  alte Stand hatte 0 % Durchmärsche (echt 12 % in der 3. Liga) – der Vergleichswert „echter Spielstand“ stammt aus diesem alten Modell.
  Ebene 1 aus Ebene 4–6 unverändert selten (2–6 in 214 Saisons).
- **Nebenwirkung:** Pokal Bundesligist gegen Zweitligist 68,6 → 66 % (echt 70,8), weil die 2. Liga ausgeglichener ist.
  Bundesliga-Aufsteiger sofort ab 40 → 36 % (echt 37,7), Absteiger sofort rauf 35 → 30 % (echt 34). `tor_pruefung 14`,
  `sensation_check`, `relegation_quote_check 120` grün, `dynastie_check 186` im Rauschen.
- **Nachkorrektur (02.12.2026, Nutzer „ja noch korrigieren“):** `STR_BL_PLUS` 3 → 5, `STR_AUF_1` 4 → 2 (je 4 × 100 Saisons):
  Pokal 69,6 % (echt 70,8), BL-Aufsteiger sofort ab 36,9 % (37,7), Relegation Erstligist bleibt 79,5 % (78), Absteiger sofort rauf
  35,3 % (34). Verworfen: `STR_BL_PLUS` 4 (Pokal 67,2 %), 5 allein (Pokal 69,7 %, aber Aufsteiger 40,9 % sofort ab).
  `tor_pruefung 14` grün (BL 3,12–3,14 Tore; ein Lauf meldete Ebene-8-0:0 mit 3,3 Sigma, zwei Wiederholungen grün),
  `sensation_check`, `relegation_quote_check` (bl 75 %) grün, `dynastie_check 186` Top 24–25, 11 verschiedene Meister (Rauschen).
- **Ebene 6–8 (Bodenligen) – GEWOLLT (Nutzer 01.12.2026: „dass Bodenligen selten nach unten abgeben, ist gewollt“):** Aufsteiger bleiben viel zu lange (nach 10 Saisons noch 46 % statt 11 %, Ebene 8 70 % statt
  14 %). Struktur, nicht Stärke: Eine Bodenliga verliert nur ihren Letzten und nur, wenn ein Amateurpokal-Sieger nachrückt
  (16 je Saison auf ~50 Bodenligen ≈ 0,3 Absteiger je Liga), echt steigen 2–3 je Landesliga ab.

## Doppelabstiege und Aufsteiger ab Ebene 6 (Nutzer 30.12.2026)

Frage: Wie kommt es sportlich (ohne Rückzug/Lizenz) zu Doppel- und Mehrfachabstiegen – Komet oder großer Verein in der Krise? Echt: Ebene 1–4
Tabellen 1981–2024, ab Ebene 5 fussball.de 2012–2025, ohne Reserven, Corona- und Reformjahre. Spiel 6 × 60 Saisons, alter Stand.

| Absteiger steigt gleich wieder ab, Abstieg aus | E1 | E2 | E3 | E4 | E5 | E6 | E7 | E8 | E9 |
|---|---|---|---|---|---|---|---|---|---|
| echt | 7 % (5) | 11 % (10) | 5 % (6) | 5 % (10) | 17 % (30) | 14 % (59) | 12 % (42) | 9 % (33) | 3 % (12) |
| Spiel | 0,6 % | 11 % | 0,7 % | 4 % | **0,5 %** | **0,4 %** | 0,3 % | – | – |

- **„Je tiefer, desto wilder“ gilt bis Ebene 5/6**, danach ruhiger: weniger Abstiegsplätze (E6 2,8 je Liga, E9 1,5).
- **Typen** (60 echte Fälle ab Ebene 5): 7 Kometen, 19 Etablierte, 34 Mischtypen. Von 16 Etablierten mit bekanntem Vorlauf standen 14 schon zwei
  Jahre vorher in der unteren Hälfte – die Krise trifft Durchschnittsvereine, nicht Spitzenteams.
- **Behoben: Aufsteiger** (`STR_AUF_6`/`STR_AUF_7` 8 → −3, wie Ebene 5). Sofort wieder ab, nur Ligen mit eigener Liga darunter (Südwest, Rheinland,
  Saarland, Berlin): E6 53 → 26 % (echt 29), E7 52 → 23 % (echt 21, nur 48 Fälle). Verworfen: 0 (37/34 %), −6 (17/16 %, Durchmarsch 12 %).
- **Falle:** `aufsteiger_verweildauer.cjs` mittelt über Ligen mit und ohne Unterbau. Die untersten Ligen haben im Spiel nur 0,2–0,4 Absteiger je
  Saison, das verdeckte den Fehler (Schnitt 30 %, echt 24 %). Deshalb getrennt messen: `mehrfachabstieg_unterbau.cjs`.
- **Krise (`Engine._krisen`, `KRISE_*`, zustandslos aus Historie + saveId):** beginnt je nach Lage (gerade abgestiegen 30 %, zwei Jahre untere Hälfte
  8 %, Mitte 3 %, oberes Drittel 1 %; Komet ×2) mal `KRISE_EBENE`, kostet 2–4 Jahre lang je 10 Punkte, auch über den Abstieg hinweg; der Rest der
  Ebene gleicht aus. Dazu `STR_AB_6/7` 6 → 0. Gleich weiter ab (3 × 40 Saisons, nur Ligen mit Unterbau), Abstieg in E2/E3/E4/E5/E6/E7:
  3/13/3/8/10/15 %, vorher 1/13/2/5/5/1, echt 7/11/5/5–10/13–17/12–14. Typen E5–6: Komet 14, Misch 44, Etabliert 41 % (echt 12/57/32).
- **Verworfen:** ohne `KRISE_BODEN` oder mit 19 fällt `tor_pruefung` durch (Ebene 7, Spiele mit 10+ Toren 0,59 % statt 0,37). `KRISE_EBENE[2]` 0,4:
  17–31 Vereine von Ebene 4–6 erreichen in 214 Saisons die Bundesliga (ohne Krise 0–3, jetzt 4 und 7) – **2. Liga nie hochdrehen**. Ein Faktor für
  alle Ebenen: 28–49 % der Absteiger in E5 fielen weiter.
- **Nachgeeicht (31.12.2026, `KRISE_AB`):** eigener Faktor nur für frische Absteiger in Ebene 2 (0,8) und 6 (0,85), höchstens **ein** Jahr. Trifft in der
  2. Liga 2–3 Vereine statt der ganzen Liga, der Weg nach oben bleibt zu (Messung unten). Verworfen: volle Dauer – in Ebene 2 wandert die Krise mit, 3. Liga gibt 16–22 %
  weiter (echt 11); in Ebene 6 fiel `tor_pruefung` 2 von 3 mal durch (Ebene 7, 10+ Tore).
- **Messen mit `node tools/krise_eichung.cjs <Saisons> <Läufe> <parallel> '{"name":{…}}'`** (alles aus denselben Saisons, `ENGINE=` für einen anderen Stand).
  Unter 4 × 214 Saisons streut Ebene 2 um ±2 Punkte.
- **Anzeige heißt „Talfahrt“, nicht „Krise“** (31.12.2026, `Engine._talfahrt`, `TALFAHRT_AB` 8): Abzug läuft UND mindestens 8 Punkte unter dem Schnitt der zehn Saisons davor UND 5 unter dem der jetzigen Liga (`TALFAHRT_LIGA`, ohne Reserven; sonst zählt jeder normale Absteiger: 399 → 170 einjährige). Rückfall auf das
  alte Niveau (Neukirchen b. Hl. Blut) zählt nicht. Aus Merker + Stärke abgeleitet, gilt also auch rückwirkend; `KRISE_*` und die Eichung bleiben unberührt. „Krise“ meint im Spiel nur die Form weniger Spiele.
- **Saisonwechsel-Bericht, Reiter „Talfahrt“** (31.12.2026): je Ebene wer in der Krise in die neue Saison geht (neu / n. Saison), darunter „Beendet“ (Knopf ↓ springt hin). Jährlich reicht, weil sich
  Krisen nur beim Saisonwechsel ändern. Erste Saison eines Spielstands immer 0 (Vorjahre fehlen), danach 27–80 Vereine, fast alle Ebene 6–8. Prüfung `saisonwechsel_krise_check.mjs`.
  Beide Berichte (`showSaisonwechsel`, `showSaisonabschluss`) stehen im ‹ ›-Verlauf mit Saison, Reiter, Scrollstelle; `showSeasonEnd` nie dort aufnehmen, es schließt die Saison ab. `saisonwechsel_zurueck_check.mjs`.
- **Steckbrief:** Merker `t.krise` (nur eine Zeile bei der Liga, nichts im Stärkeverlauf: „das Diagramm sagt es schon selbst“), je Saison gespeichert (Spielstand Feld 8, Datenbank `kr`), nicht nachgerechnet –
  sonst schriebe jede Änderung an `KRISE_*` die Vergangenheit um. Prüfung `.claude/skills/run/krise_ui_check.mjs` (`--selbsttest`).
- **Frühere Krisen + Amateurpokal-Stärken** (31.12.2026, v0.8.262.1): unter der Liga steht gedämpft „Frühere Talfahrt: …“ (aus den Merkern, letzte drei). Stärken der Ligalosen
  liegen je Saison in `amateurpokal.st` (Archiv-Form `t`) und in der Datenbank unter `y|__amateur__` – **keine Tabelle**, nie an Ligaauswertungen geben. Ältere Saisons sind nicht
  nachrechenbar (Zufallsschritt), dort bleibt die Lücke mit Hinweis. Prüfung `ligalos_staerke_check.mjs`.
- **Grenze:** In den untersten Ligen fehlen die Abstiegsplätze (0,2–0,4 je Saison), dort fällt weiter kaum jemand durch.
- Meister je 62 Saisons: Rekordmeister 33 Titel, 10,9 verschiedene (8 Läufe; ohne Krise 30–32 und 10–11 aus 26 Läufen, echt 33 und 13). Einzelne
  Läufe streuen von 17 bis 50 – unter 8 Läufen je Stand keine Aussage. Prüfung: `node tools/krise_check.cjs` (`--aus`, `--kaputt` fallen durch).
- Messen: `python tools/mehrfachabstieg_daten.py`, `mehrfachabstieg_sim.cjs` (mehrere Läufe), `mehrfachabstieg_messung.cjs`.

## Jede Saison genau einmal: Speichern und Chronik-Abgleich (Nutzer 24.12.2026)

Befund „2025/26 fehlt, 2026/27 zählt doppelt“ in Relegation und Siegerliste. Reproduziert wurden zwei Ursachen:

- **fehlt:** `ba_save_v66` stand sofort in der neuen Saison, `ba_arch_v66` folgte bis ~2 s später aus dem Worker. Neuladen dazwischen = Saison weg.
  Jetzt schreibt `_archivFertig` beide im selben Takt, danach erst IndexedDB; `saveAbschluss` (pagehide, Export, Auto-Save) wartet nicht auf den Worker.
- **doppelt:** Der Auto-Save enthält kein Archiv. Aus der Vorsaison geladen, wurde die Saison ein zweites Mal archiviert.
  Jetzt rechnet `_archivZurueckAuf` spätere Saisons vorher heraus.

Alte Stände: `_chronikHeilen` läuft nach dem Laden und gleicht history/archive und IndexedDB in beide Richtungen ab. Nicht heilbar sind Rekorde und
Aufstiegszähler doppelter Saisons, Pokal nachgetragener Saisons sowie Saisons, die in keinem Speicher mehr stehen (`archive.verloren`, Debug-Log).
Wer in einer Prüfung nach einem Saisonwechsel localStorage liest: vorher `Engine.saveAbschluss()`.
Prüfung: `node .claude/skills/run/chronik_wege_check.mjs [weg …]`, Selbsttest `--selbsttest heilArchiv heilDatenbank heilDoppelt autoSaveAlt`.

## Länderspielpausen je Ebene (30.12.2026, FuPa 2022/23–2025/26, 14 Pausen-Wochenenden)

Anteil der Ligen mit normalem Spieltag an der Pause: Ebene 1/2 0 %, 3 14 %, 4 67 %, 5–8 83–90 % (Nachbar-Wochenenden 87–94 %). **Ebene 5–8 braucht keine Pause.**
Regionalliga je Staffel (`_LSP_SPIELT`, ab `kalV` 8): Südwest, Nord, Bayern 14/14, West 5/14, Nordost 0/14. Wer durchspielt, pausiert im Winter länger und
startet teils früher (`_RL_RAHMEN`) – nur die Pause zu streichen machte Bayern schlechter (exakt 35 → 12 %). Mit Rahmen, vier Saisons, exakter Termin: Bayern 28 → 39 %,
Nord 44 → 59 %, Südwest 33 → 35 %. Laufende Saisons (`kalV` ≤ 7) behalten ihren Plan. Prüfung: `node tools/kalender_test.cjs`, Gegenprobe `--altepause`.
