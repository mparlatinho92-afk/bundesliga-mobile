# Liga- und Verbandswappen je Saison

Tabelle `LEAGUE_LOGOS_ZEIT` (`app/core.js`): je Liga `[letzte Saison als Startjahr, Datei]`, danach gilt `LEAGUE_LOGOS`. Vorgänger-IDs (`h4-…`) über
`_LZ_VOR`. DFB-Pokal: `pokalLogo`. Kopfzeile = gezeigte Saison, Seitenleiste und Suche = laufende Saison.
Regionen-Tags (Steckbrief, Karte, Vereinsliste je Region): `App._rvLogo`, Landesverbände über `_LV_LIGA` → `leagueLogo`, Staffeln ohne Wappen;
Prüfung `verbandslogo_check.mjs`.
Prüfung: `node .claude/skills/run/ligawappen_check.mjs` (Server auf 3334).

| Wappen | Zeitraum | Quelle |
|---|---|---|
| DFB | bis 1995, 1995–2003, 2003–2008, 2008–2016 | Wikipedia „Deutscher Fußball-Bund“ |
| Bundesliga | 1996–2002, 2002–2010, 2010–2017, Sonderlogo 2012/13 | Wikipedia-Saisonartikel, Bilder 1000logos.net; bundesliga.com nennt 2003 statt 2002 |
| 3. Liga | 2008–2014, 2014–2019 (Schriftzug), 2017/18 „10 Jahre“ | Wikipedia „3. Fußball-Liga“ |
| Regionalliga | 2003–2012 (Wikipedia: ab 1994, enthält aber das DFB-Emblem von 2003), Südwest bis 2022/23 | Wikipedia |
| NRW-Liga 2008–2012, Oberliga BW ab 2017/18, Berlin-Liga (Jahr des Logos nicht belegt, ab 2008/09 = Name der Liga) | | Wikipedia |
| DFV der DDR | 1958–1990 (frühere Fassungen nicht gefunden) | Wikimedia Commons |
| Württemberg 1951–2005, 2005–2026, ab 2026 · Südbaden bis 2017 · Berlin bis 2023 | | Wikipedia-Verbandsartikel |

**Annahmen:** Wechsel jeweils zum Saisonbeginn; beim alten Südbaden- und Berlin-Wappen ist der Beginn nicht belegt. DFB-Pokal zeigt das Pokal-Logo ab 2016/17.

**Offen:** 2. Bundesliga 2001–2017 (zeigt das heutige); Sachsen-Anhalt und Thüringen haben ein altes Wappen ohne Wechseljahr (FSA: das neue steht im
CD-Handbuch von Dezember 2014); übrige Verbände ohne älteren Fund – deren Vorgänger-Ligen zeigen kein Wappen. Saarland 1948–1956 liegt vor dem ersten
Spieljahr (1963).

**Einbettung (v0.8.252):** `manage-v` setzt alle PNG dieses Ordners als WebP in `LOGO_DATEN` (`app/core.js`) ein, im Template bleibt es leer. Im Code immer `logoUrl(datei)` nutzen, nie `LOGO_PFAD + datei` – sonst fehlt das Wappen offline.
