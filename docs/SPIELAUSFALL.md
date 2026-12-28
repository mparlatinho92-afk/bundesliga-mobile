# Spielausfälle, Verlegungen, Abbrüche – Messung (27.12.2026)

Quelle: FuPa, 105.700 Spiele, Ebenen 1–8, 2022/23–2025/26 (`tools/spielausfall_fupa.mjs` → `tools/spielausfall_auswertung.py`).
Ausfall = Spiel lag ≥ 5 Tage nach dem üblichen Termin seines Spieltags oder fand nie statt. Grund (Wetter, Absprache) steht nicht dabei;
August–Oktober (2–4 %) ist deshalb der Sockel aus Absprachen, was darüber liegt vor allem Wetter.

| Ebene | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Ausfall % | 0,4 | 0,0 | 0,7 | 6,1 | 5,0 | 4,7 | 4,7 | 5,8 |

Grenze liegt zwischen Ebene 3 und 4 (Rasenheizung), darunter kaum Unterschied.

| Ebene 5–8, % je Monat | Aug | Sep | Okt | Nov | Dez | Feb | Mrz | Apr | Mai | Saison |
|---|---|---|---|---|---|---|---|---|---|---|
| Nord | 4,3 | 3,6 | 8,2 | 17,6 | 21,9 | 31,0 | 12,3 | 5,2 | 1,1 | 8,6 |
| Ost | 2,9 | 3,4 | 2,8 | 8,0 | 19,7 | 24,1 | 5,8 | 3,3 | 1,4 | 5,6 |
| Hessen/RLP/Saar | 5,2 | 3,8 | 3,7 | 9,8 | 20,4 | 19,9 | 4,4 | 3,4 | 0,8 | 4,8 |
| Bayern | 4,2 | 2,2 | 3,2 | 13,2 | 18,8 | 19,8 | 5,4 | 2,5 | 0,3 | 4,2 |
| West | 1,7 | 1,2 | 2,0 | 4,4 | 10,7 | 6,9 | 2,9 | 1,2 | 0,7 | 2,8 |
| Baden-Württemberg | 3,5 | 1,3 | 1,2 | 4,6 | 7,5 | 16,1 | 1,3 | 1,8 | 1,0 | 2,2 |

- **Wellen:** 33 % aller Ausfälle fallen in Region-Wochen mit ≥ 20 % Ausfall (61 von 863; zufällig gemischt 0). Spitzen: Ost KW 7/2025 96 %,
  Nord KW 10/2023 84 %, Nord KW 47/2025 78 %. 78 % der Liga-Spieltage haben keinen Ausfall, 13,5 % genau einen, 1 % sechs und mehr.
- **Jahre schwanken:** November 6–15 %, Dezember 7–26 %, Februar 15–24 %. KW 43 im Norden: 24 / 2 / 12 / 0 %.
- **Nachholen:** Median 51 Tage später (Hälfte 25–115), 78 % Montag bis Freitag, am häufigsten Mittwoch. Nie gespielt 0,12 %.
- **Vorgezogen** (≥ 4 Tage früher) 0,6–1,1 % ab Ebene 4. **Sportgericht** (FuPa „verdict“) 0,6 %.
- **Abbrüche:** FuPa kennzeichnet sie kaum. DFB-Lagebild: 963 / 909 / 829 Abbrüche wegen Gewalt oder Diskriminierung (2022/23–2024/25), letzte
  genannte Quote 0,075 % (2021/22); Wetter und Verletzungen sind nicht enthalten und nicht beziffert.
- Hessen und Rheinland-Pfalz/Saar getrennt: 6,2 % gegen 3,0 % (Februar 30 gegen 4,5 %) – im Spiel deshalb sieben Wetterregionen.
- Lücken: 14 Ligen (vor allem Hannover, Weser-Ems, Lüneburg) antworten nicht; Ost und Nord im Januar kaum Spiele angesetzt.

## Im Spiel (27.12.2026, `kalV` 3 – gilt ab der nächsten neuen Saison)

- `Engine._ausfaellePlanen` läuft beim Bau des Spielplans und würfelt alles aus `seasonSeed`: nichts zu speichern, Neuladen und ↩ liefern
  dieselben Absagen. Die Oberfläche verrät eine Absage erst am Termin (`ligaAusfaelle`, `ligaNachTermine`); die Vorschau zeigt sie vorher normal.
- Anteil je Region und Monat = Messung (`_AUSFALL_PROZENT`), aufgeteilt in Sockel (Vereine verlegen, einzeln) und Wetter (`_wetterLage`:
  bundesweiter Anteil, Nachwirkung, Härte des Winters). Ebene 1–3 trifft Wetter zu 3–8 %, Verlegungen gibt es dort nicht.
- Nachholtermin: Frist nach den gemessenen Zehnteln, erster freier Termin beider Vereine, vor dem letzten Spieltag, nicht in der Winterpause. Kein
  Termin frei = es wird gespielt. Im Frühjahr kommen dafür rund vier Mittwoche in den Kalender. Ein Nachholspiel kann erneut ausfallen (~8 %).
- **Falle:** Liga-Spieltag ≠ Reihenfolge. Nachholspiele tragen ihren alten Spieltag (`md`, `nh`); alles „Stand nach …“ rechnet mit `_standMd`
  (20,004 = vier Termine nach dem 20. Spieltag), der Verlauf mit `g.st`, `_platzVorher` mit den Paarungen des letzten Termins.
- Abweichung: Ebene 7 liegt bei 3,5 % (echt 4,7), Ebene 8 bei 4,0 % (echt 5,8), weil diese
  Ligen im Spiel in Rheinland-Pfalz/Saar liegen (Ebene 8 ganz, Ebene 7 zu 74 %), wo auch echt wenig ausfällt. Nicht die Winterpause: 12 Wochen wie in echt
  (nachgemessen 28.12.2026).
- **Wellen (`kalV` 4, 28.12.2026):** Mitte November bis Mitte Dezember treffen Wellen ab 20 % rund 25 % der Region-Termine (echt 33, `kalV` 3 rund
  13–16), über die Saison 4,0 % (echt 5,2, vorher 3,4). Zwei Ursachen: `streu` 1,55 gab Totalausfälle statt mittlerer Wellen (jetzt 1,0; 0,85 und 0,7
  bringen nichts mehr), und ein fester Monatswert verwischte den November (bis 13. 4,4 %, danach 17 %) und Februar → `_AUSFALL_HALB`. März bewusst
  ohne: 2022/23 lief umgekehrt. Vergleiche nur über gemeinsame Kalenderwochen – KW 3–8 spielt im Spiel niemand.
- Saisons mit `kalV` 3 (begonnen mit v0.8.254) behalten ihre Verteilung (`_wetterWerte`), sonst änderte sich ihr Plan beim Laden.
- Anzeige (Nutzer 28.12.2026, Variante A): graue Zeile an der ursprünglichen Uhrzeit, „abges.“/„verl.“ statt Ergebnis, Grund und neuer Termin
  darunter (`App._ausfallZeilen`). `ligaAnstoss` muss auch erneut abgesagte Nachholspiele enthalten, sonst fehlen dem Termin alle Uhrzeiten.
- Prüfungen: `node tools/spielausfall_check.cjs 80 2` (Gegenproben `5 1 --kaputt`, `80 0 --alt`), `.claude/skills/run/spielausfall_ui_check.mjs` (`--selbsttest`).
## Pokale (Nutzer 28.12.2026)

Regel des Nutzers: Es zählt der Platz, auf dem gespielt wird. Ligalose im Amateurpokal vertreten die Ebene unter ihrer Heimat-Bodenliga (im Spiel 7 oder 8).

- **Ebene zählt doch:** in derselben Region und Woche liegt Ebene 5 bei 0,83, 6 bei 0,84, 7 bei 1,03 und 8 bei 1,32 des Schnitts (95.516 Spiele).
  Getrennt: ruhige Wochen (Absprachen) 0,77 / 0,73 / 1,03 / 1,40, Wellen ab 20 % (Wetter) 0,91 / 0,92 / 1,05 / 1,21 – ein gemeinsamer Faktor drückte die
  Wellen vor der Winterpause von 25 auf 21 %.
  Gilt im Amateurpokal und ab `kalV` 5 auch in den Ligen (`_AUSFALL_EBENE`, Nutzer 28.12.2026).
- **DFB-Pokal echt** (Wikipedia, 16 Saisons 2010/11–2025/26, 986 Spiele): vier Wetterabsagen, alle im Achtel-/Viertelfinale bei Drittligisten auf eigenem
  Platz (Offenbach, Koblenz 2010, Lotte 2017, Saarbrücken 2024), nachgeholt nach 14–35 Tagen. August, Oktober, April: 0. Bundesliga-Stadien: 0 von 157.
- **Umzüge** (1./2. Runde): Ebene 3 3 %, Ebene 4 13 %, Ebene 5 45 %, Ebene 6 83 % (10 von 12, dünn; vor 2010/11 nennt Wikipedia keine Ebenen). Im Spiel an den Gastgebern messen,
  nicht an allen Vereinen der Ebene (Ebene 6: 58 statt 67 %, deshalb eigene Zeile). Treiber ist die Stadiongröße (Ebene 5/6 unter 4.000 Plätzen 25 von
  30) → `_POKAL_UMZUG`. Ziel: in 31 von 51 Fällen eines der drei nächsten Stadien ab 10.000 Plätzen mit Verein bis Ebene 5, Median 16 km (`pokalOrt`).
- Kleine Plätze tragen 45 % des Amateurwetters: mit 100 % kämen 9,9 Absagen in 16 Saisons heraus, so 4,9 (echt 4).
- Gleiches Wetter wie die Liga (`kalender.wetter`, `_ausfallAnteil`). Entschieden wird am Termin (`_cupAbsagen`), gespeichert als `m.vl`. Solange ein
  Nachholspiel offen ist, bleibt die Runde offen und die nächste wird nicht ausgelost; Runde suchen immer mit `_cupRunde`, nie über `matchday`.
- **Falle:** Zwischen Achtel- und Viertelfinale gab es keinen freien Mittwoch (100 % ohne Termin) → `kalV` 5 mit Januar-Mittwochen, ab der nächsten neuen
  Saison. Laufende Saisons spielen ein solches Achtelfinale einfach.
- Prüfungen: `node tools/pokal_ausfall_check.cjs 8 60` (`--kaputt`, `--liga <alte Engine>`), `.claude/skills/run/pokal_ausfall_ui_check.mjs` (`--selbsttest`).

- Offen (Nutzer: „erst später“): Spielabbrüche und Wertungen am Grünen Tisch.
