Object.assign(App, {
showChangelog: function() {
    const html = `
        <div style="font-family:monospace; font-size:13px; line-height:1.8;">
        <!-- CHANGELOG -->
                    <div class="font-bold text-green-400">v0.8.262.3 (aktuell) - 01.01.2027</div>
                    <div>&#8226; NEU: Der Export enthält jetzt alle gespielten Saisons, nicht nur die letzten 50. Nach dem Import auf einem anderen Gerät sind Saison-Archiv und Wiedersehen wieder vollständig. Das automatische Backup vor einem Import ebenso</div>
                    <div>&#8226; NEU: Fehlen einem Browser ältere Saisons, sagt der Export das ausdrücklich</div>
                    <div>&#8226; FIX: Nach jedem Neuladen fehlten in den letzten 50 vergangenen Saisons die Punktabzüge, bestrafte Vereine standen beim Zurückblättern mit zu vielen Punkten da. Alte Spielstände werden beim Laden repariert</div>
                    <div class="font-bold text-slate-400">v0.8.262.2 - 31.12.2026</div>
                    <div>&#8226; NEU: DFB-Pokal und Amateurpokal zeigen schon vor dem Anpfiff ein Spiel der Runde, ausgewählt wie das Spiel des Tages in der Liga (Derby, Traditionsduell, Form, Ex-Meister, dazu David gegen Goliath, Titelverteidiger und Endspiel)</div>
                    <div>&#8226; ÄNDERUNG: Wiedersehen und erstes Ligaduell werden nur noch bei Derbys genannt. Was ein Derby ist, hängt von der Liga ab: höchstens ein Viertel des mittleren Abstands ihrer Vereine</div>
                    <div>&#8226; FIX: Wiedersehen nach so vielen Jahren steht nur noch da, wenn die Jahre dazwischen belegt sind (falsche 110 Jahre nach einem Import)</div>
                    <div>&#8226; FIX: Sensation der Runde richtet sich in vergangenen Saisons nach der damaligen Liga der Vereine</div>
                    <div class="font-bold text-slate-400">v0.8.262.1 - 31.12.2026</div>
                    <div>&#8226; NEU: Talfahrt statt Krise - ein Verein ist deutlich schwächer als in den zehn Saisons davor und auch für seine jetzige Liga zu schwach</div>
                    <div>&#8226; NEU: Steckbrief zeigt auch frühere Talfahrten</div>
                    <div>&#8226; NEU: Knopf Beendet springt im Saisonwechsel-Bericht zu den beendeten Talfahrten</div>
                    <div>&#8226; NEU: Stärken im Amateurpokal werden ab jetzt je Saison gespeichert, der Stärkeverlauf läuft dort durch</div>
                    <div>&#8226; NEU: Knopf Wechsel auch im DFB-Pokal und im Amateurpokal</div>
                    <div>&#8226; FIX: Frühere Amateurpokal-Saisons zeigen nicht mehr die heutigen Stärken</div>
                    <div>&#8226; FIX: Zurück führt aus Verein oder Liga wieder in den Saisonwechsel- und Abschlussbericht</div>
                    <div class="font-bold text-slate-400">v0.8.262 - 31.12.2026</div>
                    <div>&#8226; NEU: Saisonwechsel-Bericht hat einen Reiter Krisen - wer drinsteckt, seit wann und wer sie überstanden hat</div>
                    <div>&#8226; NEU: Steckbrief zeigt bei der Liga, wenn ein Verein in der Krise steckt und seit wann</div>
                    <div>&#8226; FIX: Absteiger aus der Bundesliga und in Ebene 6 fallen öfter gleich weiter, wie in echt</div>
                    <div>&#8226; FIX: Relegation 2./3. Liga - der Drittligist setzt sich etwas öfter durch</div>
                    <div class="font-bold text-slate-400">v0.8.261 - 31.12.2026</div>
                    <div>&#8226; NEU: Vereine können in mehrjährige Krisen geraten, Doppelabstiege kommen häufiger vor</div>
                    <div>&#8226; FIX: Aufsteiger in Ebene 6 und 7 steigen seltener sofort wieder ab</div>
                    <div class="font-bold text-slate-400">v0.8.260 - 30.12.2026</div>
                    <div>&#8226; NEU: Regionalligen Bayern, Nord und Südwest spielen an Länderspiel-Wochenenden durch, West gelegentlich, dafür längere Winterpause wie in echt (ab der nächsten Saison)</div>
                    <div>&#8226; NEU: 25 Vereine haben jetzt ein Stadion mit Platzzahl, darunter Hamborn 07, HEBC, Viktoria 1889 Berlin und Blau-Weiß 90</div>
                    <div>&#8226; FIX: Gleichnamige Stadien an verschiedenen Orten wurden für dasselbe gehalten, acht Vereine wie Dinklage und Nordhorn haben ihre Vereinsgröße zurück</div>
                    <div class="font-bold text-slate-400">v0.8.259.1 - 30.12.2026</div>
                    <div>&#8226; FIX: Ligatabellen funktionierten in v0.8.259 nicht – beim Zusammenbauen der Datei war der Tabellencode beschädigt worden</div>
                    <div class="font-bold text-slate-400">v0.8.259 - 30.12.2026</div>
                    <div>&#8226; HINWEIS: Diese Version ist kaputt (Ligatabellen funktionieren nicht) und wird übersprungen. Alle Punkte hier sind in v0.8.259.1 enthalten</div>
                    <div>&#8226; NEU: Nach dem letzten Spieltag zeigen Tabelle, Pyramide und Verlauf genau die Auf- und Absteiger, die der Saisonwechsel danach ausführt</div>
                    <div>&#8226; FIX: Verliert eine erste Mannschaft die Relegation, gilt sie für den Aufstieg ihrer zweiten Mannschaft sofort als Absteiger</div>
                    <div>&#8226; FIX: Handy – das Kürzel der Zielliga bricht nicht mehr am Bindestrich um und die Ligatabelle ragt nicht mehr über den Rand</div>
                    <div>&#8226; FIX: Schlagzeile zur sicheren Aufstiegsrelegation genauer formuliert</div>
                    <div class="font-bold text-slate-400">v0.8.258 - 29.12.2026</div>
                    <div>&#8226; NEU: Seitenleiste mit dünner Linie um Geschwisterligen (Ligen mit derselben Liga darüber), schwarz im hellen und grau im dunklen Design</div>
                    <div>&#8226; FIX: Sieger der Sonder-Relegation steht nicht mehr ohne Liga da – fällt die erste Mannschaft ganz aus den Ligen, tritt ihre Zweite dort nicht an</div>
                    <div class="font-bold text-slate-400">v0.8.257 - 29.12.2026</div>
                    <div>&#8226; NEU: Zehn weitere Aufstiegsrunden und Relegationen nach echtem Vorbild: Oberliga Baden-Württemberg, Hessenliga, Oberliga Rheinland-Pfalz/Saar, Bayernligen, Schleswig-Holstein, Hamburg, Abstiegsduell der NOFV-Oberligen, Rheinlandliga, Saarlandliga, Verbandsliga Südwest (ab der nächsten Saison)</div>
                    <div>&#8226; NEU: Aufstiegsrunden markieren nach jedem Spieltag die Aufstiegsplätze, nach dem letzten tragen die Aufsteiger ein ▲</div>
                    <div>&#8226; NEU: Aufstiegsrunden und Relegation vergangener Saisons beim Zurückblättern über der Abschlusstabelle, ein- und ausklappbar wie die Spieltage</div>
                    <div>&#8226; FIX: Regionalliga Südwest wieder mit rund 18 statt 19 Vereinen</div>
                    <div>&#8226; FIX: Absteiger bleiben nicht mehr oben, wenn die Liga darunter nur scheinbar voll ist</div>
                    <div>&#8226; FIX: Meister kleiner Staffeln steigen zuverlässig auf</div>
                    <div>&#8226; FIX: Endspiel der Sonder-Relegation immer vor dem 1. Juli</div>
                    <div class="font-bold text-slate-400">v0.8.256 - 28.12.2026</div>
                    <div>&#8226; NEU: Aufstiegsrunden zur Regionalliga Nord und Südwest mit Tabelle und drei Spieltagen (ab der nächsten Saison)</div>
                    <div>&#8226; NEU: Relegation Regionalliga Bayern gegen die Zweiten der Bayernligen mit Hin- und Rückspiel (ab der nächsten Saison)</div>
                    <div>&#8226; NEU: Relegationstermine in der Spieltag-Auswahl, das Datumsfeld nennt das nächste Relegationsspiel</div>
                    <div>&#8226; NEU: Tabelle zeigt nach der Relegation den Ausgang</div>
                    <div>&#8226; FIX: Wappen bei den Relegationsspielen im Spielfeed</div>
                    <div>&#8226; FIX: Meister der Regionalliga Nordost stand in Jahren mit Direktaufstieg als Relegationsteilnehmer</div>
                    <div class="font-bold text-slate-400">v0.8.255 - 28.12.2026</div>
                    <div>&#8226; NEU: Spielausfälle und Nachholspiele im DFB-Pokal und in den Amateurpokalen</div>
                    <div>&#8226; NEU: Kleine Vereine weichen im DFB-Pokal oft in ein größeres Stadion in der Nähe aus</div>
                    <div>&#8226; VERBESSERT: Ausfälle und Verlegungen in den Ligen hängen jetzt auch von der Ebene ab (ab der nächsten Saison)</div>
                    <div>&#8226; DATEN: Häufigkeit der Umzüge an echten Pokalspielen seit 2010/11 ausgerichtet</div>
                    <div class="font-bold text-slate-400">v0.8.254.1 - 28.12.2026</div>
                    <div>&#8226; NEU: Wetterwellen näher an der Wirklichkeit – ruhiger Novemberanfang, danach öfter eine ganze Region betroffen, seltener Totalausfälle (ab der nächsten neuen Saison)</div>
                    <div>&#8226; FIX: Wer als Absteiger feststeht, steigt auch ab – die Liga darunter galt mitten im Saisonwechsel fälschlich als voll</div>
                    <div>&#8226; FIX: Darf ein Absteiger wegen der Ligagröße bleiben, ist es immer der bestplatzierte</div>
                    <div>&#8226; NEU: Nachrücker – bleibt in den ersten drei Ligen nach mehreren Lizenzentzügen ein Platz frei, bleibt der Verlierer der Relegation drin oder der Nächste von unten rückt nach</div>
                    <div class="font-bold text-slate-400">v0.8.254 - 28.12.2026</div>
                    <div>&#8226; NEU: Spielausfälle und Verlegungen ab der nächsten neuen Saison – je nach Region, Monat und Ligaebene so häufig wie in echt gemessen, im Profifußball fast nie</div>
                    <div>&#8226; NEU: Abgesagte Spiele stehen grau an ihrer Uhrzeit in der Ergebnisliste, mit Grund und neuem Termin</div>
                    <div>&#8226; NEU: Nachholspiele mit Kennzeichnung in Ergebnissen, Vorschau und Kalender</div>
                    <div>&#8226; FIX: Rückgängig nach dem Neuladen nahm nur die Ergebnisse der Ebenen 1 bis 4 zurück, untere Ligen zählten den Spieltag danach doppelt</div>
                    <div class="font-bold text-slate-400">v0.8.253.1 - 27.12.2026</div>
                    <div>&#8226; NEU: Saisonhistorie im Steckbrief nutzt am Handy die Kurznamen der Ligen statt sie abzuschneiden, Staffeln derselben Liga werden gemeinsam gekürzt</div>
                    <div>&#8226; FIX: Spalte mit Abzeichen und Platz nur noch so breit wie nötig, mehr Raum für den Liganamen</div>
                    <div class="font-bold text-slate-400">v0.8.253 - 27.12.2026</div>
                    <div>&#8226; NEU: Zweite und dritte Mannschaften halten ihr Niveau besser, ihr Kader schwankt während der Saison</div>
                    <div>&#8226; NEU: Tabelle zeigt die aktuelle Stärke, der Stärkeverlauf den Saisonschnitt</div>
                    <div>&#8226; NEU: Die Erste steht nie mehr unter der Zweiten – fällt sie in den Amateurpokal, übernimmt sie deren Platz (auch Zweite und Dritte)</div>
                    <div>&#8226; NEU: Platztausch steht in der Ligatabelle, in der Saisonhistorie und im Saisonwechsel-Bericht</div>
                    <div>&#8226; FIX: Pfeile bei Zwangsabstieg und Rückkehr aus dem Amateurpokal</div>
                    <div>&#8226; FIX: Zwangsabstieg, Rückzug und Verzicht verdecken in der Saisonhistorie nicht mehr den Liganamen</div>
                    <div class="font-bold text-slate-400">v0.8.252 - 27.12.2026</div>
                    <div>&#8226; NEU: Alle Wappen verlustfrei als WebP, der Download sinkt von 34 auf rund 13 MB</div>
                    <div>&#8226; NEU: Liga-, Verbands- und Pokalwappen stecken in der Spieldatei und sind auch ohne Internet da</div>
                    <div>&#8226; FIX: Hinweistexte im Platzierungsdiagramm zeigten den Seitentitel statt Verein und Platz</div>
                    <div class="font-bold text-slate-400">v0.8.251 - 27.12.2026</div>
                    <div>&#8226; NEU: Stärkeverlauf im Vereins-Steckbrief mit Ligaschnitt, Höchst- und Tiefstwert (Aufzeichnung ab dieser Version)</div>
                    <div>&#8226; NEU: Wappen aller 21 Landesverbände in den Regionen-Tags</div>
                    <div class="font-bold text-slate-400">v0.8.250.1 - 27.12.2026</div>
                    <div>&#8226; FIX: DFB-Pokal – die Pfeile << und >> und die Saisonauswahl führen jetzt durchgehend bis 1935 zurück</div>
                    <div>&#8226; FIX: In einer alten Pokalsaison zeigt die Kopfzeile diese Saison statt der laufenden, Woche und Saison sind dort gesperrt, und die Zurück-Geste findet die Saison wieder</div>
                    <div class="font-bold text-slate-400">v0.8.250 - 27.12.2026</div>
                    <div>&#8226; NEU: Wappen je Saison – 1. und 2. Bundesliga, 3. Liga, Regionalligen, NRW-Liga, DDR-Ligen, DFB-Pokal und FDGB-Pokal zeigen in früheren Saisons das damalige Liga- oder Verbandswappen</div>
                    <div>&#8226; NEU: Verbandsliga Württemberg mit den Verbandswappen 1951–2005, 2005–2026 und ab 2026, ebenso Südbaden und Berlin samt früheren Ligen</div>
                    <div>&#8226; FIX: Berlin zeigt das aktuelle Verbandswappen, die Berlin-Liga ihr eigenes Logo</div>
                    <div>&#8226; FIX: Lange Namen früherer Ligen werden am Handy in der Kopfzeile gekürzt statt abgeschnitten</div>
                    <div class="font-bold text-slate-400">v0.8.249.1 - 26.12.2026</div>
                    <div>&#8226; FIX: VfR Heilbronn (bis 2003, dann FC Heilbronn) und die Neugründung VfR Heilbronn 96/18 sind getrennte Vereine - die Saison 2024/25 der Verbandsliga Württemberg gehört zum neuen</div>
                    <div>&#8226; NEU: Ligaverlauf nennt bei Neugründungen das Gründungsjahr statt einer nicht erfassten Liga</div>
                    <div class="font-bold text-slate-400">v0.8.249 - 26.12.2026</div>
                    <div>&#8226; NEU: Amateurpokal im Action-Modus - alle Runden nach Tag und Anstoßzeit, Halbzeit und Live-Konferenz ab dem Achtelfinale</div>
                    <div>&#8226; NEU: Gemeinsames Kästchen für Amateurpokal und Sonder-Relegation in den Einstellungen des Action-Modus</div>
                    <div>&#8226; FIX: Live-Konferenz abbrechen verwirft die Ergebnisse - gebucht und gespeichert wird erst mit Fertig, die Rückfrage entfällt</div>
                    <div class="font-bold text-slate-400">v0.8.248 - 26.12.2026</div>
                    <div>&#8226; NEU: Relegation und Aufstiegsspiele laufen im Action-Modus mit (Tag, Uhrzeit, Halbzeit, Live-Konferenz), sobald eine der beteiligten Ligen gewählt ist</div>
                    <div>&#8226; NEU: Sonder-Relegation im Action-Modus - eigenes Kästchen in den Einstellungen</div>
                    <div>&#8226; NEU: Relegation, Aufstiegsspiele und Sonder-Relegation stehen im Kalender auch bei den beteiligten Ligen, mit Anstoßzeiten</div>
                    <div>&#8226; FIX: Klick auf Saison oder Multi-Saison mitten im Action-Spieltag spielt ihn erst zu Ende - vorher fehlten danach Spiele</div>
                    <div class="font-bold text-slate-400">v0.8.247.1 - 26.12.2026</div>
                    <div>&#8226; FIX: 3. Liga markiert nur noch die vier echten Absteiger - der Fünftletzte stand jede Saison fälschlich als Absteiger da</div>
                    <div>&#8226; FIX: NEU am DFB-Pokal verschwindet beim Öffnen auch dann, wenn gerade eine frühere Saison angezeigt wird</div>
                    <div class="font-bold text-slate-400">v0.8.247 - 26.12.2026</div>
                    <div>&#8226; NEU: Abschlussbericht und Saisonwechsel zeigen den Weg der Finalisten der Sonder-Relegation</div>
                    <div>&#8226; FIX: Aufstiegsspiele zur 3. Liga – der Sieger steigt immer auf, auch wenn Zweite Mannschaften beteiligt sind</div>
                    <div>&#8226; FIX: 3. Liga behält 20 Vereine, wenn eine Zweite ihrer absteigenden Ersten weichen muss – dafür bleibt ein Absteiger drin</div>
                    <div class="font-bold text-slate-400">v0.8.246 - 26.12.2026</div>
                    <div>&#8226; NEU: Sonder-Relegation mit Ansetzungen, Halbfinale und Finale am Saisonende, im Kalender und im Amateurpokal</div>
                    <div>&#8226; NEU: Abschlussbericht und Saisonwechsel zeigen die Sonder-Relegation</div>
                    <div>&#8226; FIX: Action-Modus spielt die Relegation an ihren Terminen</div>
                    <div>&#8226; FIX: Relegationspaarungen nach Saison und Multi-Saison stimmen</div>
                    <div class="font-bold text-slate-400">v0.8.245 - 26.12.2026</div>
                    <div>&#8226; NEU: Saisons ohne Wertung – Hinweis mit Grund in Abschlusstabelle, Steckbrief, Saison-Historie und Ewiger Tabelle</div>
                    <div>&#8226; FIX: Ewige Tabelle Stand nach Saison – Saisons ohne Wertung zählen als Jahr, Punktabzüge sind abgezogen</div>
                    <div>&#8226; FIX: Vereinsnamen am Handy neben Hinweisen nicht mehr unnötig gekürzt</div>
                    <div class="font-bold text-slate-400">v0.8.244 - 26.12.2026</div>
                    <div>&#8226; NEU: Steckbrief – Ligazugehörigkeit umschaltbar zwischen beides, historisch und simuliert</div>
                    <div>&#8226; NEU: Ewige Tabelle jeder Liga – gleicher Filter, die Wahl wird gemerkt</div>
                    <div class="font-bold text-slate-400">v0.8.243.1 - 25.12.2026</div>
                    <div>&#8226; NEU: Seitenleiste – Ligen ab Ebene 4 zuklappbar, alle auf einmal oder je Ebene</div>
                    <div>&#8226; FIX: Seitenleiste bleibt am Handy beim Auf- und Zuklappen offen</div>
                    <div class="font-bold text-slate-400">v0.8.243 - 25.12.2026</div>
                    <div>&#8226; NEU: Saison-Historie zeigt gewonnene und verlorene Relegationen (R✓ R✗)</div>
                    <div>&#8226; NEU: Saison-Historie mit Auf- und Abstieg auch in früheren Ligen, Ligareformen zählen nicht</div>
                    <div>&#8226; NEU: Ligaverlauf mit Punkten für Relegation und Aufstiegsrunde</div>
                    <div class="font-bold text-slate-400">v0.8.242 - 25.12.2026</div>
                    <div>&#8226; FIX: Saison fehlte in Relegation und Siegerliste nach Neuladen kurz nach dem Saisonwechsel</div>
                    <div>&#8226; FIX: Saison zählte doppelt nach Laden eines Auto-Saves aus der Vorsaison</div>
                    <div>&#8226; NEU: Spielstände werden beim Laden abgeglichen und repariert</div>
                    <div class="font-bold text-slate-400">v0.8.241 - 24.12.2026</div>
                    <div>&#8226; FIX: Relegationsbilanz zählt nur noch Vereine, die in der jeweiligen Saison in dieser Liga spielten, und nur ihre Duelle für diese Liga</div>
                    <div>&#8226; NEU: Relegations-Ansicht und Siegerliste mit neuem Layout – Ergebnis zwischen den Vereinen, Bilanz und Rangliste als eigene Karte</div>
                    <div>&#8226; NEU: Saisonwechsel und Abschlussbericht ohne große Lücke – Ziel-Liga steht direkt neben dem Verein</div>
                    <div>&#8226; FIX: Lange Vereinsnamen im Abschlussbericht brechen am Handy nicht mehr mitten im Wort um</div>
                    <div>&#8226; FIX: Fünf Vereine in alten Aufstiegsrunden hatten keinen Namen (z. B. VfL Wolfsburg II, TuS Koblenz)</div>
                    <div>&#8226; FIX: Geteilte Saisons (nur Meister- oder Abstiegsrunde) stellen keine Punkterekorde mehr, der Wert je Spiel steht daneben</div>
                    <div class="font-bold text-slate-400">v0.8.240 - 24.12.2026</div>
                    <div>&#8226; FIX: Vergangene Saisons zeigen Relegationsplätze mit Farbe und Ausgang</div>
                    <div>&#8226; NEU: Relegation im Saisonabschlussbericht neu gestaltet</div>
                    <div>&#8226; NEU: Wechsel-Bericht zeigt die Relegation jeder gespielten Saison</div>
                    <div>&#8226; NEU: JSON-Export im Wechsel-Bericht für jede gespielte Saison</div>
                    <div>&#8226; FIX: JSON-Export nennt die abgeschlossene Saison und die richtigen Zielligen</div>
                    <div>&#8226; NEU: Saison und Reiter bleiben nach dem Neuladen erhalten</div>
                    <div>&#8226; FIX: Goldene Schrift im hellen Design lesbar</div>
                    <div>&#8226; FIX: Überschrift und Reiter im Saisonabschlussbericht auf dem Handy nicht mehr abgeschnitten</div>
                    <div class="font-bold text-slate-400">v0.8.239.1 - 24.12.2026</div>
                    <div>&#8226; NEU: Landesliga Bayern Süd 2008/09 komplett mit allen 306 Spielen</div>
                    <div>&#8226; FIX: Landesliga Bayern Nord 2008/09 mit letztem Spieltag und Punktabzug für Mönchröden</div>
                    <div class="font-bold text-slate-400">v0.8.239 - 23.12.2026</div>
                    <div>&#8226; NEU: Ligaverlauf nennt zu jeder Lücke den Grund (Liga nicht erfasst, Verein in keiner Tabelle, Doppelsaison)</div>
                    <div>&#8226; NEU: Saison-Historie zeigt nicht-sportliche Abgänge auch vor dem Sim-Start (Rückzug, verschwunden)</div>
                    <div>&#8226; NEU: Landesliga Bayern Nord und Süd 2004/05 bis 2011/12 (Süd ohne 2008/09)</div>
                    <div>&#8226; FIX: Historische Saisons fehlten nach dem Import eines Spielstands</div>
                    <div>&#8226; FIX: SV Memmelsdorf war auf zwei Vereine verteilt</div>
                    <div class="font-bold text-slate-400">v0.8.238.2 - 02.12.2026</div>
                    <div>&#8226; FIX: Saisonverlauf nutzt im Vollbild die ganze Breite und wird nach Fenster klein/groß nicht mehr riesig</div>
                    <div>&#8226; FIX: Handy: Vereinsliste im Saisonverlauf nutzt den Platz, wenn die Aktionen eingeklappt sind</div>
                    <div class="font-bold text-slate-400">v0.8.238.1 - 02.12.2026</div>
                    <div>&#8226; FIX: Bundesligisten setzen sich im Pokal wieder so oft gegen Zweitligisten durch wie in echt</div>
                    <div class="font-bold text-slate-400">v0.8.238 - 01.12.2026</div>
                    <div>&#8226; FIX: Aufsteiger in 2. Liga bis Oberliga steigen nicht mehr reihenweise sofort wieder ab</div>
                    <div class="font-bold text-slate-400">v0.8.237.1 - 01.12.2026</div>
                    <div>&#8226; NEU: Fieberkurve auf dem Handy - Kurve oben in voller Breite, Vereine zweispaltig in scrollbarer Liste</div>
                    <div>&#8226; FIX: Hinweis zur Staffeleinteilung ab 26/27 nur noch eine Zeile, Details auf Antippen</div>
                    <div class="font-bold text-slate-400">v0.8.237 - 29.11.2026</div>
                    <div>&#8226; NEU: Reiter Verlauf in der Ligaansicht – Tabellenplatz je Spieltag für bis zu 8 Vereine, mit Wappen, Zonenfarben und Hin-/Rückrunde (kleine Ligen: weitere Runden)</div>
                    <div>&#8226; NEU: Wappen und Namen in der Kurve führen zum Steckbrief</div>
                    <div>&#8226; NEU: Steckbrief zeigt aktuellen Tabellenplatz in der Liga-Zeile und den eigenen Saisonverlauf zum Aufklappen</div>
                    <div class="font-bold text-slate-400">v0.8.236.1 - 23.11.2026</div>
                    <div>&#8226; FIX: Ist beim Update noch ein Tab mit alter Version offen, hängt die Multi-Sim nicht mehr – Hinweis in der Statuszeile, Rückfrage statt Warten</div>
                    <div class="font-bold text-slate-400">v0.8.236 - 23.11.2026</div>
                    <div>&#8226; NEU: Multi-Sim rückgängig – Sicherung vor jedem Lauf, Knopf in der Zusammenfassung und ↩ bis zum nächsten Spieltag</div>
                    <div>&#8226; FIX: Import oder Auto-Save eines älteren Stands schneidet die Chronik zurück (keine doppelten Meister mehr)</div>
                    <div>&#8226; PERF: Multi-Sim zeigt das Ergebnis vor dem Speichern, ein Save statt zwei</div>
                    <div class="font-bold text-slate-400">v0.8.235.2 - 22.11.2026</div>
                    <div>&#8226; FIX: Nach Spielstand-Import oder Auto-Save lief die Simulation mit dem Spielplan des alten Stands (Abbruch am ersten Spieltag)</div>
                    <div>&#8226; FIX: Rückzüge samt annullierter Spiele gleich beim Laden wiederhergestellt – nach Import spielte der Rückzieher sonst den nächsten Spieltag mit</div>
                    <div class="font-bold text-slate-400">v0.8.235.1 - 16.11.2026</div>
                    <div>&#8226; FIX: Meister und andere Kennzeichen standen in kleinen Ligen mit Drei- oder Vierfachrunde zu frueh fest - gezaehlt wird jetzt jedes Spiel, nicht jede Paarung</div>
                    <div>&#8226; FIX: Reserve als Meister bekommt den Haken, sobald alle hoeheren Mannschaften des Vereins nicht mehr absteigen koennen</div>
                    <div>&#8226; FIX: Steckbrief-Filter nach Verband zeigt alle Ligalosen, auch die im Spiel abgestiegenen</div>
                    <div class="font-bold text-slate-400">v0.8.235 - 15.11.2026</div>
                    <div>&#8226; FIX: Bundesliga ist gegen die 2. Liga deutlicher Favorit - Pokal 69 statt 65 Prozent, echt 71 - Aufsteiger halten sich wie in echt</div>
                    <div>&#8226; FIX: Absteiger kommen nicht mehr staerker in die 2. Liga und steigen seltener sofort wieder auf - 33 statt 43 Prozent, echt 34</div>
                    <div>&#8226; FIX: Relegation trifft die echten Quoten - Erstligist bleibt in etwa 72 Prozent, Zweitligist gegen den Drittligisten in etwa 37 Prozent</div>
                    <div class="font-bold text-slate-400">v0.8.234 - 15.11.2026</div>
                    <div>&#8226; NEU: Meister-Pokal zeigt den Aufstieg - Haken sicher, Pfeil Aufstiegsspiel, rotes X kein Aufstieg - in vergangenen Saisons der tatsaechliche Ausgang</div>
                    <div>&#8226; NEU: Einstellungen im Menue - Meister ohne Aufstieg wahlweise als ausgegrauter Pokal</div>
                    <div class="font-bold text-slate-400">v0.8.233 - 15.11.2026</div>
                    <div>&#8226; NEU: Tabelle kennzeichnet an der Platzzahl, was rechnerisch feststeht - Meister, Aufstieg, Champions, Europa und Conference League, Relegation, Abstieg - mit Schlagzeile am Tag der Entscheidung</div>
                    <div>&#8226; NEU: Relegation und Aufstiegsspiele mit Hin- und Rueckspiel, Verlaengerung und Elfmeterschiessen als Teil der Saison - im Kalender und im Spiel-Feed der beteiligten Ligen</div>
                    <div>&#8226; FIX: Spieltag rueckgaengig an Tagen ohne Ligaspiele loescht nicht mehr den Spieltag davor</div>
                    <div>&#8226; FIX: Abstieg gilt nur als sicher, wenn ihn weder Schrumpf-Schutz noch volle Zielliga aufheben koennen</div>
                    <div class="font-bold text-slate-400">v0.8.232 - 14.11.2026</div>
                    <div>&#8226; NEU: Insolvenz und fehlender Lizenzantrag stehen waehrend der Saison fest - Lizenz und Abmeldung am letzten Spieltag - Anteile gezaehlt in 92 Saisons 3. Liga und Regionalliga</div>
                    <div>&#8226; NEU: Zwangsabsteiger mit ZA in der Tabelle - Meldezeile unter den Spieltagsergebnissen - Kalenderzeile Sonder-Abstiege - Reiter Sonder-Relegation zeigt freie Plaetze schon waehrend der Saison</div>
                    <div>&#8226; NEU: Rueckzuege waehrend der Saison bekommen ebenfalls eine Meldung</div>
                    <div class="font-bold text-slate-400">v0.8.231.1 - 14.11.2026</div>
                    <div>&#8226; NEU: Wappen fuer alle 46 neuen Vereine im Amateurpokal (FM-Logopaket, Wikipedia, Vereinsseiten, Transfermarkt, FuPa)</div>
                    <div class="font-bold text-slate-400">v0.8.231 - 14.11.2026</div>
                    <div>&#8226; NEU: 46 Vereine aus den Bodenliga-Tabellen der letzten Jahre im Amateurpokal - jede Region hat mindestens 8 Ligalose</div>
                    <div>&#8226; FIX: Seligenstadt, Eichenzell, Bronnzell, Kleinalmerode, Tuerkspor Bremen-Nord und Bad Harzburg mit ihrer Geschichte verbunden</div>
                    <div>&#8226; FIX: Ewige Tabelle, Steckbrief, Suche und Rekorde zeigen bei historischen Vereinen den Namen ihrer letzten Saison, fruehere Namen bleiben mit Zeitraum unter Vereinsnamen</div>
                    <div class="font-bold text-slate-400">v0.8.230.1 - 14.11.2026</div>
                    <div>&#8226; FIX: Sonder-Relegation nimmt nur Ligalose der eigenen Region - feste Regionen nie aus Nachbarligen, dynamische Staffeln wie Bayern, Rheinland oder Berlin gemeinsam</div>
                    <div class="font-bold text-slate-400">v0.8.230 - 14.11.2026</div>
                    <div>&#8226; NEU: Sonder-Relegation - freie Plaetze nach Zwangsabstieg oder Rueckzug spielen die im Amateurpokal am weitesten gekommenen Ligalosen aus, eigener Reiter nach dem Finale mit Stand-Umschalter Halbfinale/Finale/Endstand</div>
                    <div>&#8226; FIX: Reserve-Sperre gilt jetzt auch fuer Nachruecker aus dem Ligalosen</div>
                    <div class="font-bold text-slate-400">v0.8.229.1 - 13.11.2026</div>
                    <div>&#8226; FIX: Reiter Aufsteiger zeigt in vergangenen Saisons die damaligen Absteiger und Zielligen</div>
                    <div>&#8226; FIX: Teilnehmerfeld und Stand vergangener Saisons zeigen die damaligen Teilnehmer statt der heute ligalosen</div>
                    <div>&#8226; FIX: Amateurpokal-Zeile im Steckbrief schließt ihn und öffnet den Pokal dieser Saison</div>
                    <div class="font-bold text-slate-400">v0.8.229 - 13.11.2026</div>
                    <div>&#8226; FIX: Lupe bei ligalosen Vereinen</div>
                    <div>&#8226; NEU: Ewige Tabelle mobil mit Schieberegler (auch Amateurpokal)</div>
                    <div>&#8226; NEU: Vergangene Saisons zeigen echte Ab-/Aufstiege und ungleichen Tausch</div>
                    <div>&#8226; NEU: Spalte Aufstiege in der Ewigen Tabelle des Amateurpokals</div>
                    <div>&#8226; FIX: Nachrücker für Zwangsabsteiger zählen als Aufstieg und sind gekennzeichnet</div>
                    <div>&#8226; NEU: Strafen und Aufstiegsverbot in der Saisonhistorie des Steckbriefs</div>
                    <div>&#8226; FIX: Aufstiege und Verbandspokalsiege nach frühem Neuladen nicht mehr doppelt</div>
                    <div class="font-bold text-slate-400">v0.8.228.78 - 08.11.2026</div>
                    <div>&#8226; NEU: Rückzug während der Saison nach echter Häufigkeit - ab Ebene 5 annulliert, gewertet (Restspiele 2:0), bis zum Rückzug gewertet oder Hinrunde zählt, so verteilt wie bei den Verbänden, darüber immer annulliert, zg. mit Wertung in Tabelle und Archiv, der Verein steht am Ende und steigt ab</div>
                    <div>&#8226; NEU: Ewige Tabelle mit Fußzeile Anmerkungen - Punktabzüge und Rückzüge je Saison wie in echten Ewigen Tabellen</div>
                    <div class="font-bold text-slate-400">v0.8.228.77 - 08.11.2026</div>
                    <div>&#8226; NEU: Punktabzug während der Saison je Ebene und Region nach echten Daten, in Tabelle und Archiv als −n an der Punktzahl</div>
                    <div>&#8226; NEU: Aufstiegsverzicht - im letzten Saisonviertel markiert, der Nächstplatzierte steigt auf</div>
                    <div>&#8226; NEU: Zwangsabstieg / Rückzug nach der Saison - meist zwei, selten drei Ebenen tiefer, darunter in den Amateurpokal, im Archiv und im Saisonwechsel-Bericht markiert</div>
                    <div>&#8226; NEU: Fällt die Erste dabei auf oder unter ihre Zweite, wird die Zweite zur Ersten - die Erste übernimmt deren Platz, die Reserve wird ligalos, so benannt in Archiv und Bericht</div>
                    <div class="font-bold text-slate-400">v0.8.228.76 - 07.11.2026</div>
                    <div>&#8226; FIX: Archiv - eine heutige Liga in einer Saison ohne eigene Tabelle zeigt keine fremden Nachbarn mehr (Sachsenliga 1989/90 stand zwischen westdeutschen Landesligen), sondern wo ihr Gebiet damals spielte: Vorgängerligen, Verbandsliga Westfalen, im Osten bis 1990/91 die DDR-Bezirksligen des Landes</div>
                    <div class="font-bold text-slate-400">v0.8.228.75 - 07.11.2026</div>
                    <div>&#8226; FIX: Ewige Tabelle - eine Saison ohne Wertung (Lizenzentzug, Rückzug während der Saison, 0 Spiele) zählt wie bei Wikipedia als Jahr, Spiele und Punkte bleiben 0 (z. B. Rot-Weiss Essen 2. Bundesliga 16 Jahre, 562 Spiele)</div>
                    <div class="font-bold text-slate-400">v0.8.228.74 - 07.11.2026</div>
                    <div>&#8226; FIX: Steckbrief - Ligazugehörigkeit, Meister- und Aufstiegszahl und Vorgänger-Saisons zählten Saisons in historischen Ligen doppelt, wenn die Liga eine heutige Nachfolgerin hat (z. B. Preußen Münster 75 statt 62 Saisons)</div>
                    <div class="font-bold text-slate-400">v0.8.228.73 - 07.11.2026</div>
                    <div>&#8226; NEU: Reiter Ligagrößen im Saisonwechsel-Bericht und im Abschlussbericht: je Liga vorher und nachher, Zu- und Abfluss nach Richtung, Band mit Warnung, antippen zeigt die Vereine</div>
                    <div>&#8226; FIX: Karte: zum Hessischen Verband gehört nur die Gemarkung Alzenau, die übrigen Ortsteile (Wasserlos, Hörstein, Kälberau, Michelbach, Albstadt) zu Bayern</div>
                    <div>&#8226; FIX: Rapid Chemnitz heißt BSC Rapid Chemnitz, mit Vorgängern Altchemnitzer BSC (Fusion 2001) und Motor Ascota (Fusion 1997)</div>
                    <div class="font-bold text-slate-400">v0.8.228.72 - 07.11.2026</div>
                    <div>&#8226; NEU: Saisonwechsel-Bericht im ···-Menü und als Knopf in der Ligaleiste, mit Saisonwähler für jede Saison im Nachhinein (auch in alten Spielständen)</div>
                    <div>&#8226; NEU: Ligabewegungen nach Liga (darin nach Platz) oder nach Art sortiert, Zielliga verlinkt in die Folgesaison, jede Gruppe einklappbar, Alle zu / Alle auf mit einem Klick</div>
                    <div>&#8226; NEU: Reiter Meister (alle Ligameister je Ebene mit ihrem Weg) und Verbandspokal (alle DFB-Pokal-Qualifikanten je Regionalverband, 2. Startplatz für Bayern, Niedersachsen und Westfalen)</div>
                    <div>&#8226; FIX: Ligabewegungen zeigen die echte Folgeliga, vorher fehlten Staffelwechsel und Heimat-Leihen standen ohne Ligawechsel drin</div>
                    <div class="font-bold text-slate-400">v0.8.228.71 - 06.11.2026</div>
                    <div>&#8226; FIX: Regionalverband aus dem Landesverband - Sueddeutscher und Suedwestdeutscher Verband statt Regionalliga Suedwest, in Steckbrief, Karte und Amateurpokal</div>
                    <div>&#8226; NEU: Wappen der fuenf Regionalverbaende</div>
                    <div>&#8226; FIX: Karte - Verbandsauswahl nimmt nur die eigenen Flaechen</div>
                    <div>&#8226; FIX: Karten-Steckbrief im hellen Theme lesbar</div>
                    <div>&#8226; NEU: Handout P7 - Multi-Saison-Modul zum Uebertragen auf andere Spiele</div>
                    <div class="font-bold text-slate-400">v0.8.228.70 - 05.11.2026</div>
                    <div>&#8226; NEU: Haekchen Stand zeigen und Reiter Stand in beiden Pokalen, beim Oeffnen wieder aus</div>
                    <div>&#8226; NEU: Amateurpokal-Teilnehmerfeld mit Absteiger-Marke, Gruppe Regional-/Landesverband, Sortierung, Erklaerung der Qualifikation</div>
                    <div>&#8226; NEU: Steckbrief Pokal-Verlauf fuer DFB- und Amateurpokal als Liste mit Seiten</div>
                    <div>&#8226; NEU: Touch-Schieberegler fuer die Ligenliste am Handy</div>
                    <div>&#8226; FIX: DFB-Pokal - Teilnehmer und Lostoepfe aus der Vorsaison wie beim DFB, Teilnehmerfeld nach deren Abschlusstabelle</div>
                    <div>&#8226; FIX: Pokale werden schon beim Saisonwechsel ausgelost, zum Start stand sonst das Feld der Vorvorsaison</div>
                    <div>&#8226; FIX: Testspiele im Steckbrief kompakt</div>
                    <div>&#8226; FIX: Handy-Kopfzeile - Datum bleibt ganz</div>
                    <div>&#8226; FIX: Scrollbalken der Seitenleiste wieder greifbar</div>
                    <div class="font-bold text-slate-400">v0.8.228.69 - 03.11.2026</div>
                    <div>&#8226; FIX: DDR-Vereine 1989/90 mit ihrem Namen 1990/91 verbunden (u. a. Motor Eisenach, Nord Torgelow, Einheit Strasburg, Motor Köthen, HSV Wernigerode)</div>
                    <div>&#8226; FIX: BSC Süd 05 trägt jetzt die Saisons der BSG Motor Süd, Aufbau Brandenburg steht beim BSV Havel 90</div>
                    <div>&#8226; NEU: Fusionen SV Berliner VB 1949 und KWO Berlin zu Union Berlin 1990</div>
                    <div class="font-bold text-slate-400">v0.8.228.68 - 02.11.2026</div>
                    <div>&#8226; FIX: 12 neue Vereine fehlten in der Regionen-Zuordnung (u. a. Röchling Völklingen, Chlodwig Zülpich, Solingen 03)</div>
                    <div>&#8226; FIX: SV Zeilsheim und DJK Sportfreunde Bad Homburg zeigen im Steckbrief wieder die Region ihrer Liga (Stand vor v0.8.139/140 war hängen geblieben)</div>
                    <div>&#8226; FIX: Chlodwig Zülpich und Untermosel Kobern haben jetzt Stadion und Kapazität (europlan)</div>
                    <div class="font-bold text-slate-400">v0.8.228.67 - 01.11.2026</div>
                    <div>&#8226; FIX: Archiv – SG Post/Süd Regensburg (Meister Landesliga Mitte 2001/02) zeigt jetzt die Fusion in den SSV Jahn Regensburg II statt „tiefere Liga“ (Aufstiegsverzicht 2002, Wikipedia)</div>
                    <div class="font-bold text-slate-400">v0.8.228.66 - 01.11.2026</div>
                    <div>&#8226; FIX: Archiv – 15 Tabellenzeilen mit widersprüchlichen Quellen korrigiert, jeweils auf den Wert, der zu Spielen und Punkten passt (u. a. VfB Lübeck 1992/93, VfL Osnabrück 1999/2000, Meiendorfer SV 1987/88). Der alte Wert bleibt dokumentiert</div>
                    <div class="font-bold text-slate-400">v0.8.228.65 - 01.11.2026</div>
                    <div>&#8226; NEU: Datenpflege – widersprechen sich zwei Quellen bei einer Tabellenzeile, bleiben beide Werte dokumentiert (163 Zeilen), der Neuaufbau bricht ab, wenn einer davon verloren ginge</div>
                    <div class="font-bold text-slate-400">v0.8.228.64 - 01.11.2026</div>
                    <div>&#8226; FIX: DDR-Bezirksligen 1963–91 – 325 Tabellenzeilen haben jetzt echte Siege/Remis/Niederlagen aus fussball-ddr.de statt geschätzter (geschätzt noch 102 statt 426), nur wo Platz, Tore und Punkte exakt passen</div>
                    <div class="font-bold text-slate-400">v0.8.228.63 - 01.11.2026</div>
                    <div>&#8226; NEU: Archiv 1990/91 – Landesliga Sachsen und Thüringen, Verbandsliga Sachsen-Anhalt und Brandenburg (erste Saison, damals über den Bezirksligen) sowie Bezirksliga Cottbus und Dresden. Wer 1989/90 dorthin wechselte, zeigt „Qualifiziert für …“, 96 Vereine sind mit ihrer Zeile 1989/90 verbunden</div>
                    <div>&#8226; FIX: Archiv – wer in der Folgesaison in keiner Tabelle steht, zeigt „? Verbleib unbekannt“ (neutral) statt „Rückzug in tiefere Liga“</div>
                    <div class="font-bold text-slate-400">v0.8.228.62 - 01.11.2026</div>
                    <div>&#8226; FIX: Meister standen im Archiv als Rückzug, weil die höhere Liga sie anders schrieb – 110 Tabellenzeilen jetzt am richtigen Verein, der Aufstieg erscheint (u. a. Sportbund Rosenheim, Hessen Bad Hersfeld, Baumechanik Neubrandenburg, Vatan Bremen, Vorwärts-Wacker Billstedt)</div>
                    <div class="font-bold text-slate-400">v0.8.228.61 - 31.10.2026</div>
                    <div>&#8226; FIX: VFC Plauen – die Saisons 1976–88 als Motor WEMA/Aufbau hingen an einem eigenen Verein und erschienen als Rückzug. Jetzt eine Linie (Umbenennung 1976 laut Wikipedia), Aufbau Plauen mit Fusionshinweis auf den VFC</div>
                    <div class="font-bold text-slate-400">v0.8.228.60 - 31.10.2026</div>
                    <div>&#8226; FIX: 26 weitere Archivzeilen am richtigen Verein statt Rückzug (laut RSSF/Wikipedia u. a. Motor → Neptunwerft Rostock 1988, Stahl Nordwest → SV Nordwest Leipzig, Bau-Mechanik → Bau Neubrandenburg, Motor/WK Schmalkalden)</div>
                    <div class="font-bold text-slate-400">v0.8.228.59 - 31.10.2026</div>
                    <div>&#8226; FIX: 95 weitere Archivzeilen am richtigen Verein statt Rückzug (Schreibvarianten wie Ib/Amateure, DDR-Trägerwechsel wie Stahl/Mansfeldkombinat Helbra, Wende 1990 wie Lok/ESV Dessau, LFC Berlin II mit Fusionshinweis Viktoria 1889)</div>
                    <div class="font-bold text-slate-400">v0.8.228.58 - 31.10.2026</div>
                    <div>&#8226; FIX: Fünf Vereine standen im Archiv als Rückzug, gingen aber in einer Fusion auf (Rot-Weiß Lüdenscheid 1971, TSG Bergedorf, 1. FC Gladbeck, FC Eilenburg, FC Anhalt Dessau) – jetzt mit Fusionshinweis</div>
                    <div>&#8226; FIX: 68 weitere Tabellenzeilen am richtigen Verein (DDR-Trägerwechsel in Kleinstädten, SC/Energie Cottbus II, Meidericher SV → MSV Duisburg, Tippfehler wie Tiefbau Schwedt/Schwerin)</div>
                    <div class="font-bold text-slate-400">v0.8.228.57 - 31.10.2026</div>
                    <div>&#8226; FIX: Über 100 weitere falsche Rückzüge im Archiv behoben – 189 Tabellenzeilen hängen jetzt am richtigen Verein (DDR-Umbenennungen laut RSSF wie Schkeuditz, Geyer, Hildburghausen, Wende 1990 wie Lok → ESV Greifswald, Schreibvarianten und Tippfehler wie SC Buer-Hassel, Komet Kiel, TuRU Düsseldorf)</div>
                    <div class="font-bold text-slate-400">v0.8.228.56 - 31.10.2026</div>
                    <div>&#8226; NEU: DFB- und Amateurpokal haben Reiter wie die Ligen (Saison, Ewige Tabelle, Sieger, Rekorde), die Runden stehen in einer eigenen Leiste unter Saison, auch in historischen Saisons</div>
                    <div>&#8226; FIX: Im schmalen Desktop-Fenster waren die letzten Pokalrunden nicht erreichbar – jetzt mit Blätter-Pfeilen und Scrollbalken</div>
                    <div>&#8226; NEU: Ewige Pokaltabelle zeigt auch auf dem Handy alle Spalten (Jahre, Titel, Sp., G., U., V., Pkt., Pkt/Sp) wie die Ligen</div>
                    <div class="font-bold text-slate-400">v0.8.228.55 - 31.10.2026</div>
                    <div>&#8226; NEU: Steigt ein Verein auf oder ab und heißt danach anders, zeigt die Archivtabelle das als Fußnote unter der Tabelle und mit einem antippbaren ✎ neben dem Pfeil (Handy: Sprechblase)</div>
                    <div class="font-bold text-slate-400">v0.8.228.54 - 31.10.2026</div>
                    <div>&#8226; FIX: 54 Vereine standen im Archiv als Rückzug, spielten aber unter zweiter ID weiter (Raspo Elmshorn, Walzwerk Hettstedt, Lok Pirna, Robur Zittau, Motor Teltow, SV 1919 Irxleben u. a.) – jetzt verbunden</div>
                    <div>&#8226; NEU: Archivtabelle zeigt bei echten Umbenennungen „✎ umbenannt in …“, reine Schreibschwankungen bleiben ohne Hinweis</div>
                    <div class="font-bold text-slate-400">v0.8.228.53 - 31.10.2026</div>
                    <div>&#8226; FIX: DDR-Liga 1990/91 – Aktivist Schwarze Pumpe (FSV Hoyerswerda), Rotation Berlin (BSV Spindlersfeld, 1994 BSC Marzahn), Stahl Thale (SpVgg Thale 04) und TSG Meißen (FC Meißen, 1995 Meißner SV) mit ihren Nachfolgern verbunden</div>
                    <div>&#8226; NEU: Chemie Guben zeigt Rückzug trotz Qualifikation für die Oberliga Nordost</div>
                    <div>&#8226; NEU: Hinweis im Steckbrief für Sonderfälle – Dynamo Dresden II spielte 1989–91 als TSG Meißen</div>
                    <div class="font-bold text-slate-400">v0.8.228.52 - 30.10.2026</div>
                    <div>&#8226; FIX: Archivtabelle – wer in seiner Liga bleibt, während die Liga selbst eine Ebene wechselt (Oberliga 1993/94 u. a., 67 Liga-Saisons), steht nicht mehr als Abstieg oder Rückzug da</div>
                    <div>&#8226; NEU: Aufgelöste Ligen (Regionalliga Nord 1974) zeigen gelb, wer sich für die neue Liga qualifiziert hat – auch im Saisonrückblick</div>
                    <div>&#8226; FIX: DDR-Oberliga und DDR-Liga 1990/91 zeigen, wohin die Vereine gingen</div>
                    <div>&#8226; NEU: Relegationsplätze heißen „(Relegation)“, mobil „(Rel.)“</div>
                    <div class="font-bold text-slate-400">v0.8.228.51 - 30.10.2026</div>
                    <div>&#8226; FIX: Pyramiden historischer Saisons mit richtigem Unterbau (NRW-Liga, Verbandsliga Hamburg 2001/02, Nordost Nord/Süd)</div>
                    <div>&#8226; NEU: Spiel-Ligen tragen in alten Saisons ihren damaligen Namen (Niederrheinliga 2008–12, Verbandsliga Berlin bis 2007/08 u. a.)</div>
                    <div>&#8226; FIX: Archiv-Leiste hebt die gewählte Liga hervor wie die Live-Leiste</div>
                    <div class="font-bold text-slate-400">v0.8.228.50 - 29.10.2026</div>
                    <div>&#8226; NEU: Suche oben rechts findet alle 148 historischen Ligen - mit Kennzeichen Historisch, Zeitraum, Ebene und heutiger Liga, Klick öffnet die letzte Saison</div>
                    <div>&#8226; NEU: Ligatabelle zeigt die Veränderung zum letzten Spieltag - grüner Pfeil hoch, roter Pfeil runter, in Klammern der alte Platz</div>
                    <div class="font-bold text-slate-400">v0.8.228.49 - 29.10.2026</div>
                    <div>&#8226; FIX:
  Amateurligen spielen nach gemessenen Anstoßzeiten - ab Ebene 6 überwiegend sonntags 15:00, englische Wochen abends
  19-20 Uhr</div>
                    <div class="font-bold text-slate-400">v0.8.228.48 - 29.10.2026</div>
                    <div>&#8226; NEU: Amateurpokal mit Spieltagen und Anstoßzeiten - gemessen an 475 echten Amateur-Pokalspielen (So 15:00, unter der Woche Mi 19:00/19:30)</div>
                    <div>&#8226; NEU: Runden-Reiter des Amateurpokals nach Tag und Uhrzeit sortiert, mit Zeitraum der Runde</div>
                    <div>&#8226; NEU: Ligen zeigen Vorschau und Ergebnisse nach Tag und Uhrzeit - feste Anstoßzeiten, die auch der Action-Modus spielt</div>
                    <div class="font-bold text-slate-400">v0.8.228.47 - 29.10.2026</div>
                    <div>&#8226; NEU: Wappen für alle 11 neuen Vereine (FM-Logopaket, fupa, Reserven mit dem Wappen der ersten Mannschaft)</div>
                    <div>&#8226; NEU: SGV Heilbronn-Freiberg trägt ab 2026/27 das neue Logo</div>
                    <div>&#8226; FIX: Concordia Hamburg II trägt das Wappen des Wandsbeker TSV Concordia statt des alten SC-Concordia-Logos</div>
                    <div class="font-bold text-slate-400">v0.8.228.46 - 29.10.2026</div>
                    <div>&#8226; FIX: Globale Suche zeigte die 11 neuen Vereine doppelt (als ehemaligen Verein)</div>
                    <div>&#8226; NEU: Namenswechsel zu einem Termin - SGV Freiberg heißt ab 2026/27 SGV Heilbronn-Freiberg, auch in alten Spielständen</div>
                    <div>&#8226; FIX: SV Gräfrath und SpVgg Gräfrath sind ein Verein, 2006 in Solingen 03 aufgegangen</div>
                    <div>&#8226; FIX: Drei Schreibweisen des SV Untermosel Kobern-Gondorf zusammengelegt</div>
                    <div class="font-bold text-slate-400">v0.8.228.45 - 28.10.2026</div>
                    <div>&#8226; NEU: 11 Vereine aus den aktuellen Ligen über den Bodenligen fehlten im Spiel und starten jetzt im Amateurpokal (u. a. Röchling Völklingen, Solingen 03, Arminia Bielefeld II, VfL Bochum II, Young Boys Reutlingen) – mit ihrer bisherigen Geschichte</div>
                    <div>&#8226; FIX: Regionen im Steckbrief und Regionsfilter der Karte auch für Vereine ohne Eintrag in der Kartendatei</div>
                    <div class="font-bold text-slate-400">v0.8.228.44 - 28.10.2026</div>
                    <div>&#8226; NEU: Deutsche Amateurmeisterschaft als eigener Eintrag ganz unten – Sieger, Teilnahmen je Verein, Teilnehmer mit Teilnahmegrund, alle Runden 1951–1998</div>
                    <div>&#8226; FIX: Amateure, die im Artikel ohne Zusatz spielen, zählen bei der Reserve</div>
                    <div>&#8226; FIX: TuRa Bonn im DFB-Pokal 1937 eigener Verein (nicht Bonner SC)</div>
                    <div class="font-bold text-slate-400">v0.8.228.43 - 28.10.2026</div>
                    <div>&#8226; NEU: Deutsche Amateurmeisterschaft 1951–1998 ganz unten im Vereins-Steckbrief (Runde je Jahr, Finale mit Ergebnis und Gegner)</div>
                    <div>&#8226; FIX: Historischer DFB-Pokal – 9 Spiele von Reserven (z. B. Werder Bremen Am. 1991/92 und 1998/99) zählten bei der ersten Mannschaft</div>
                    <div>&#8226; FIX: 1. Traber FC Mariendorf unter einer ID</div>
                    <div class="font-bold text-slate-400">v0.8.228.42 - 28.10.2026</div>
                    <div>&#8226; FIX: 10 Vereine aus dem historischen DFB-Pokal stehen jetzt unter ihrer Liga-ID statt einer eigenen (z. B. VfR Aachen-Forst, TSV Taunusstein-Bleidenstadt, SV Yeşilyurt Berlin)</div>
                    <div class="font-bold text-slate-400">v0.8.228.41 - 28.10.2026</div>
                    <div>&#8226; FIX: 13 weitere Vereine und Spielgemeinschaften mit wechselnden Schreibweisen haben jetzt eine Linie (z. B. USC Paloma Hamburg, BSC Acosta, SG Daleiden/Arzfeld)</div>
                    <div class="font-bold text-slate-400">v0.8.228.40 - 28.10.2026</div>
                    <div>&#8226; FIX: 12 Vereine, die in der Quelle mal mit, mal ohne Namensteil standen, haben jetzt eine ID (z. B. TuS Mosella Schweich, Klub Kosova, Breesener SV Guben Nord)</div>
                    <div class="font-bold text-slate-400">v0.8.228.39 - 28.10.2026</div>
                    <div>&#8226; NEU: Ligen-Chronik im ···-Menü: alle Ligen nach erster Saison, Gründungsjahr laut Wikipedia und Vorlauf bis zum Datenbeginn</div>
                    <div>&#8226; NEU: Speichern in der Saison schneller, Ergebnisse werden nur noch angehängt (Save am Saisonende rund 80 statt 470 ms)</div>
                    <div>&#8226; FIX: FC Metternich und FC Germania Metternich sind ein Verein (eine ID, Linie ab 2001/02)</div>
                    <div class="font-bold text-slate-400">v0.8.228.38 - 28.10.2026</div>
                    <div>&#8226; NEU: Woche und Saison zeigen die Tabelle sofort, gespeichert wird direkt danach (Woche 22–47 statt 80–170 ms, Saison 65 statt rund 600 ms bis zur Tabelle)</div>
                    <div class="font-bold text-slate-400">v0.8.228.37 - 28.10.2026</div>
                    <div>&#8226; FIX: Multi-Saison mit Vorgabe 10 Saisons, höchstens 250, sichtbarer Zielsaison, Uhr mit Gesamtdauer und Knopf Stoppen bei jedem Lauf (vorher lief ein zweiter Lauf nach Schließen unsichtbar weiter)</div>
                    <div>&#8226; NEU: Saisonwechsel rund fünfmal schneller (Multi-Saison im Browser 94 statt 271 ms je Saison), Ergebnisse unverändert</div>
                    <div class="font-bold text-slate-400">v0.8.228.36 - 28.10.2026</div>
                    <div>&#8226; NEU: Pokalrekorde und Vereinsrekorde im Pokal enthalten alle DFB-Pokalspiele seit 1935 (höchster Sieg 17:0 1941, torreichste Saison, Elfmeterschießen, Titel in Folge)</div>
                    <div class="font-bold text-slate-400">v0.8.228.35 - 28.10.2026</div>
                    <div>&#8226; NEU: Ewige Tabelle des DFB-Pokals mit Spalte Zuletzt (letzte Teilnahme)</div>
                    <div>&#8226; FIX: Pkt./Sp. zeigt 0.00 statt Strich, wenn ein Verein gespielt, aber nie gepunktet hat</div>
                    <div class="font-bold text-slate-400">v0.8.228.34 - 28.10.2026</div>
                    <div>&#8226; NEU: DFB-Pokal mit allen Spielen seit 1935 (Tschammerpokal), Ewige Tabelle wie die offizielle</div>
                    <div>&#8226; NEU: Historische Pokalsaisons in der Siegerliste anklickbar, Runden von damals, Stand nach der Saison</div>
                    <div class="font-bold text-slate-400">v0.8.228.33 - 27.10.2026</div>
                    <div>&#8226; NEU: Ewige Tabellen und Siegerlisten heben die Teilnehmer der angezeigten Saison hervor (Gesamtstand heute = heutige)</div>
                    <div>&#8226; NEU: Saison in Siegerlisten anklickbar (Liga: Abschlusstabelle, Pokal: Runden der Saison)</div>
                    <div>&#8226; NEU: Reiter Meister auch in abgeschlossenen Saisons der Spiel-Ligen</div>
                    <div class="font-bold text-slate-400">v0.8.228.32 - 27.10.2026</div>
                    <div>&#8226; NEU: DFB-Pokal mit echten Terminen und Anstoßzeiten (1. Runde Fr–Mo, Di/Mi 18:00 + 20:45, Finale Sa 20:00), Partien nach Tag und Uhrzeit geblockt, auch im Action-Modus</div>
                    <div class="font-bold text-slate-400">v0.8.228.31 - 27.10.2026</div>
                    <div>&#8226; FIX: SF/DJK Freiburg, Glückauf Wattenbach und Dynamo Königs-Wusterhausen je eine ID</div>
                    <div class="font-bold text-slate-400">v0.8.228.30 - 26.10.2026</div>
                    <div>&#8226; FIX: SV Weingarten (Württemberg) und SV Weingarten (Pfalz) sind zwei Vereine mit eigener Historie</div>
                    <div>&#8226; FIX: SF Ricklingen und Sportfreunde Ricklingen sind ein Verein, eine Linie 1963-2009</div>
                    <div class="font-bold text-slate-400">v0.8.228.29 - 26.10.2026</div>
                    <div>&#8226; NEU: Bezirksligen Südwest ab 1978, Landesliga Südwest ab 1989, Landesliga Mittelrhein und Bremen ab 1978, Landesliga Hessen und Bayern Mitte ab 1994</div>
                    <div>&#8226; NEU: Lücken aus FuPa ergänzt, Verbandsliga Saar Süd-West 2020/21, Mittelrhein Staffel 2, Bayern Mitte 2002-04</div>
                    <div>&#8226; FIX: 23 doppelte Vereine zusammengeführt, u. a. SG Rot-Weiss Frankfurt, SC Willingen, SVA Bad Hersfeld</div>
                    <div class="font-bold text-slate-400">v0.8.228.28 - 26.10.2026</div>
                    <div>&#8226; FIX: Corona-Saison 2021/22 in zehn Ligen mit Vorrunde, Meister- und Abstiegsrunde statt zwei Gruppensiegern</div>
                    <div>&#8226; FIX: Verbandsliga Sachsen-Anhalt 2021/22 Meister SV 1890 Westerhausen statt Eintracht Elster</div>
                    <div class="font-bold text-slate-400">v0.8.228.27 - 26.10.2026</div>
                    <div>&#8226; FIX: Dossenheim, Gütersloh, Westerkappeln, Weende und sechs DDR-Meister mit ihren Vereinen verbunden</div>
                    <div>&#8226; FIX: Rückzüge von TSV Neuenkirchen, Vorwärts Delitzsch und Eintracht Elster als Verbleib</div>
                    <div>&#8226; FIX: Verbleib-Texte auf dem Handy nicht mehr abgeschnitten</div>
                    <div class="font-bold text-slate-400">v0.8.228.26 - 26.10.2026</div>
                    <div>&#8226; FIX: SG Dynamo Schwerin 1963-91 (ab 1990 Polizei SV) steht jetzt beim 1. FSV Schwerin in der Linie zum FC Mecklenburg Schwerin, die 2003 neu gegründete SG Dynamo behält nur ihre eigenen Saisons</div>
                    <div class="font-bold text-slate-400">v0.8.228.25 - 26.10.2026</div>
                    <div>&#8226; NEU: Verbandsliga Saar 2006-09, Mittelrheinliga 2008-12 und Verbandsliga Mecklenburg-Vorpommern 2008/09 in der Historie</div>
                    <div>&#8226; FIX: FSV Rot-Weiß Wolfhagen in der Verbandsliga Nord, Dublette FSV Wolfhagen entfernt</div>
                    <div>&#8226; NEU: SV Darmstadt 98 II in der Hessenliga</div>
                    <div class="font-bold text-slate-400">v0.8.228.24 - 26.10.2026</div>
                    <div>&#8226; FIX: SV St. Ingbert eine Linie statt zwei Schreibweisen</div>
                    <div>&#8226; FIX: Werder Bremen III, Sportfreunde Dorfmerkingen, PSI Yurdumspor Köln und Polizei SV Rostock mit ihren Meisterjahren verbunden</div>
                    <div>&#8226; FIX: VfB Süsterfeld 2010 Insolvenz als Verbleib</div>
                    <div class="font-bold text-slate-400">v0.8.228.23 - 25.10.2026</div>
                    <div>&#8226; NEU: Verbandsligen 1994 bis 2001 in 18 Verbänden, Verbandsliga Südwest, Oberliga Niederrhein und 13 weitere jetzt lückenlos</div>
                    <div>&#8226; FIX: Siege, Unentschieden und Niederlagen nach 3-Punkte-Regel geschätzt, wo die Quelle nur Punkte nennt</div>
                    <div class="font-bold text-slate-400">v0.8.228.22 - 25.10.2026</div>
                    <div>&#8226; FIX: Saarlandliga zählt Amateurliga Saarland und Verbandsliga Saar 1963–94 mit, Hessenliga die Amateurliga Hessen 1963–78</div>
                    <div class="font-bold text-slate-400">v0.8.228.21 - 25.10.2026</div>
                    <div>&#8226; FIX: Nikola Tesla Hamburg, Rantzau Barmstedt, SpVgg Geratal, Stern 1900 II, TSV Langenlonsheim und Grünewald Lüxem stehen mit ihren alten Saisons in der Ewigen Tabelle statt neu</div>
                    <div class="font-bold text-slate-400">v0.8.228.20 - 25.10.2026</div>
                    <div>&#8226; FIX: Archiv vor dem Sim-Start zeigt Rückzug (rot), Fusion oder tiefere Liga statt Amateurpokal</div>
                    <div>&#8226; FIX: 34 verschwundene Meister mit ihrem Verein verbunden, darunter FC An der Fahner Höhe, HSV III und VfB Chemnitz</div>
                    <div>&#8226; FIX: FC Gießen führt die Linie der Teutonia Watzenborn-Steinberg, der VfB Gießen ging 2018 darin auf</div>
                    <div class="font-bold text-slate-400">v0.8.228.19 - 25.10.2026</div>
                    <div>&#8226; NEU: Ewige Tabelle auch in abgeschlossenen Saisons als Stand nach dieser Saison mit Knopf Gesamtstand heute und zurück</div>
                    <div>&#8226; NEU: Aufstiege zählen auch in der Geschichte vor dem Sim-Start</div>
                    <div>&#8226; NEU: Spalte Zuletzt in der Ewigen Tabelle zeigt die letzte Saison in dieser Liga</div>
                    <div>&#8226; FIX: Verbleib mit ausgeschriebenen Ligennamen und linksbündigem Fragezeichen</div>
                    <div class="font-bold text-slate-400">v0.8.228.18 - 24.10.2026</div>
                    <div>&#8226; FIX: SG Holzbach/Riesweiler/Tiefenbach/Simmern ausgeschrieben</div>
                    <div>&#8226; FIX: Landesliga Berlin 1991/92 und Badenliga 1977/78 als Name je Saison, Verbandsliga Baden ab 1978/79</div>
                    <div>&#8226; FIX: Oberliga Nord 1994-2004 mit Staffeln Hamburg/Schleswig-Holstein und Niedersachsen/Bremen</div>
                    <div>&#8226; FIX: Chemie Leipzig als Traditionsnachfolger mit Vermerk, FC Sachsen Leipzig 1990-2011, SG Sachsen Leipzig 2013/14 bei Leutzsch</div>
                    <div>&#8226; FIX: Ligaverlauf mit Luft ueber Ebene 1, beschrifteter DDR-Liga und ohne ueberlange Namensschriftzuege</div>
                    <div class="font-bold text-slate-400">v0.8.228.17 - 24.10.2026</div>
                    <div>&#8226; FIX: BV Brambauer, SSV Mühlhausen-Uelzen und SC Roland Beckum je eine Linie</div>
                    <div>&#8226; FIX: SV Leiwen 2001/02 und 2008/09 bei SV Leiwen-Köwerich</div>
                    <div>&#8226; FIX: Verbleib in der Ewigen Tabelle zeigte bei 103 Fusionen die interne ID statt des Nachfolgernamens</div>
                    <div class="font-bold text-slate-400">v0.8.228.16 - 24.10.2026</div>
                    <div>&#8226; FIX: SV Dessau 05, Blau-Weiß Farnstädt, Arminia Ludwigshafen, FC Karbach und FC Bavaria 08 Ebernburg ohne Schreibweisen-Dubletten</div>
                    <div>&#8226; FIX: SpVgg Weisenau, SV Weisenau und SVW Mainz sind eine Linie beim SV Weisenau-Mainz</div>
                    <div>&#8226; FIX: Chemie Wolfen und FC Grün-Weiß Wolfen eine Linie (Ausgründung 1994)</div>
                    <div class="font-bold text-slate-400">v0.8.228.15 - 24.10.2026</div>
                    <div>&#8226; FIX: SE Freising, 1. FC M'gladbach, Mombach 03 und Türkgücü-Ataspor beim Spielverein, Amateure von RWO und RWE bei deren II, Altenessen vereinheitlicht</div>
                    <div>&#8226; FIX: BSC Rehberge, BSV Al-Dersimspor und drei historische Berliner Vereine ohne doppeltes Berlin</div>
                    <div class="font-bold text-slate-400">v0.8.228.14 - 23.10.2026</div>
                    <div>&#8226; NEU: Spielgemeinschaften in Hessen, Niedersachsen, Thüringen, Bayern, Mittelrhein und Brandenburg als eine Linie (u. a. Schwebenried, Landolfshausen, Eiterfeld, Korbach, Fortuna Sachsenross) – 58 Saisons</div>
                    <div>&#8226; FIX: SG Weinsheim 2003–05 ist die erste Mannschaft, kein II</div>
                    <div class="font-bold text-slate-400">v0.8.228.13 - 23.10.2026</div>
                    <div>&#8226; NEU: Spielgemeinschaften im Saarland als eine Linie mit Namen je Saison (u. a. Großrosseln, Rehlingen-Fremersdorf, Marpingen, Ottweiler-Steinbach) – Schmelz und Saarlouis mit Verbleib</div>
                    <div>&#8226; NEU: Spielgemeinschaften im Südwesten als eine Linie (155 Saisons, u. a. Hüffelsheim, Merxheim, Meisenheim, Guldental)</div>
                    <div>&#8226; FIX: SG Weinsheim trug Saisons des Weinsheim in der Eifel – abgetrennt</div>
                    <div class="font-bold text-slate-400">v0.8.228.12 - 22.10.2026</div>
                    <div>&#8226; FIX: Vereinsnamen in Großbuchstaben (fussball.de, v. a. Niederrhein) richtig geschrieben – 6 davon mit dem vorhandenen Verein verbunden</div>
                    <div>&#8226; NEU: Spielgemeinschaften im Rheinland als eine Linie mit Namen je Saison, wie gemeldet (299 Saisons, u. a. Malberg, Saartal, Neitersen, Zell, Prüm, Boppard)</div>
                    <div>&#8226; NEU: Historie-Diagramm fasst wechselnde SG-Namen (Spielort im Wechsel) zu einem Abschnitt zusammen</div>
                    <div>&#8226; FIX: Motor WEMA Plauen wieder richtig geschrieben</div>
                    <div class="font-bold text-slate-400">v0.8.228.11 - 22.10.2026</div>
                    <div>&#8226; FIX: Landesliga Süd Bayern 1963/64 Platz 13 TSV Kriegshaber Augsburg statt doppelter 1860-Zeile</div>
                    <div>&#8226; NEU: Verbleib für VfL Bochum, Wattenscheid, Stuttgarter Kickers und Arminia Hannover Amateure</div>
                    <div>&#8226; FIX: Neuaufbau der Historie verschob Schönebeck und Dresden auf falsche IDs – Ursache behoben, neue Vergleichsprüfung</div>
                    <div>&#8226; FIX: DDR-Bezirksligen mit echten statt geschätzten Bilanzen aus Wikipedia</div>
                    <div class="font-bold text-slate-400">v0.8.228.10 - 21.10.2026</div>
                    <div>&#8226; NEU: Ewige Tabelle mit einklappbarer Spalte Verbleib (heutige Liga als Link in die laufende Saison, Fusion, Nachfolger oder ? für unbekannt)</div>
                    <div>&#8226; FIX: Quellkorrektur Landesliga Süd Bayern 1963/64 – Platz 13 TSV Kriegshaber Augsburg statt doppelter 1860-Zeile (wirkt beim nächsten Neuaufbau der Historie)</div>
                    <div class="font-bold text-slate-400">v0.8.228.9 - 21.10.2026</div>
                    <div>&#8226; FIX: Tabelle zeigt bei gesperrten Reserven kein ▲ mehr, der Nächste rückt sichtbar nach</div>
                    <div>&#8226; FIX: III-Mannschaften steigen nie auf die Ebene der II</div>
                    <div>&#8226; NEU: Steigt die II in die Zielebene der III ab, rückt der Zweite nach statt den Platz verfallen zu lassen</div>
                    <div class="font-bold text-slate-400">v0.8.228.8 - 18.10.2026</div>
                    <div>&#8226; FIX: Güldenstern Stade – die Oberliga-Saisons 2008–11 gehören dem TuS Güldenstern, der VfL Stade ist der heutige VfL Güldenstern (Fusion 2016)</div>
                    <div>&#8226; FIX: Schönebeck in Motor/Schönebecker SV 1861 und Chemie/Schönebecker SC getrennt, beide 2016 zur Union 1861</div>
                    <div>&#8226; NEU: Lebach, Korbach (SV 09 → TSV 1850/09), Morbach (SV → FV Hunsrückhöhe 2020) und Vorwärts Rostock → Stralsund 1967 verbunden</div>
                    <div class="font-bold text-slate-400">v0.8.228.7 - 18.10.2026</div>
                    <div>&#8226; FIX: Schwedt eine Linie von Aufbau über Chemie PCK bis zum 1. FC Schwedt (1996 aufgelöst), FC Schwedt 02 ist ein eigener Verein</div>
                    <div>&#8226; FIX: Großräschen eine Linie (ab 1980/81 ISG), Rackwitz 1970/71 ist LW Rackwitz</div>
                    <div>&#8226; NEU: Schwerin: ISG Schwerin-Süd und Tiefbau 1988 zur SpG ISG-Tiefbau, 1991 mit Grün-Weiß, 1992 im Schweriner SC aufgegangen</div>
                    <div class="font-bold text-slate-400">v0.8.228.6 - 18.10.2026</div>
                    <div>&#8226; NEU: DDR-Vereine nach den Vermerken von fussball-ddr.de verbunden – 9 Fusionen (u. a. Dynamo Fürstenwalde 1971, MSV Eisleben 1990, WEMA/Aufbau Plauen 1976, Vorwärts → Motor Stralsund 1989) und 8 Umbenennungen (u. a. Sachsenwerk Dresden, OT Apolda, Rot-Weiß Trinwillershagen)</div>
                    <div>&#8226; NEU: Nachfolger außerhalb des Spiels: Vorwärts Dessau → SG Dessau 89, Schweriner Kabelwerk → Schweriner SC</div>
                    <div class="font-bold text-slate-400">v0.8.228.5 - 18.10.2026</div>
                    <div>&#8226; FIX: Lok Stendal 1988/89 in der Bezirksliga ist die Reserve</div>
                    <div>&#8226; FIX: TSG Oberschöneweide 1989/90 steht bei Union II (damaliger Name)</div>
                    <div>&#8226; FIX: Turbine Halle 1985/86 stand als Hallescher FC in der Bezirksliga</div>
                    <div class="font-bold text-slate-400">v0.8.228.4 - 18.10.2026</div>
                    <div>&#8226; NEU: Ausgründungen heißen im Steckbrief so (16 Vereine, u. a. die DDR-Fußballclubs 1965/66 und der 1. FC Heidenheim 2007)</div>
                    <div>&#8226; FIX: SC Einheit Dresden und FSV Lok Dresden sind eine Linie 1954–1990, die BSG Lok Dresden 1963–67 ist ein eigener Verein</div>
                    <div>&#8226; FIX: Steckbrief historischer Vereine zeigt nicht mehr Liga Amateurpokal</div>
                    <div class="font-bold text-slate-400">v0.8.228.3 - 18.10.2026</div>
                    <div>&#8226; NEU: Chemie Karl-Marx-Stadt 1954 und 1955 beim Chemnitzer FC, Vorwärts HVA Leipzig 1951/52 beim 1. FC Frankfurt (Oder), jeweils mit damaligem Namen</div>
                    <div>&#8226; NEU: SC Lokomotive Leipzig 1963 zum SC Leipzig (Lok Leipzig), SC Einheit Dresden über FSV Lok Dresden 1966 zum Dresdner SC 1990, Motor Suhl heute 1. Suhler SV 06</div>
                    <div>&#8226; FIX: Die späteren Leipziger Vorwärts-Saisons 1963 bis 1974 hängen nicht mehr am Vorwärts von 1951</div>
                    <div class="font-bold text-slate-400">v0.8.228.2 - 17.10.2026</div>
                    <div>&#8226; NEU: 13 Vereine der ersten DDR-Oberliga-Jahre stehen beim heutigen Verein, mit damaligem Namen je Saison, u. a. ZSG Union Halle beim Halleschen FC, SV Deutsche Volkspolizei Dresden bei Dynamo Dresden, Anker und Motor Wismar beim FC Anker Wismar, Gera-Süd und Motor Gera bei Wismut Gera</div>
                    <div>&#8226; NEU: Rotation Dresden 1954 zum SC Einheit Dresden, Chemie Böhlen 1990 zum FC Sachsen Leipzig, Stahl Thale heute SV Stahl Thale</div>
                    <div class="font-bold text-slate-400">v0.8.228.1 - 17.10.2026</div>
                    <div>&#8226; FIX: Flensburg 08 und SC Weiche Flensburg 08 getrennt: die Spiel-ID trug bis 2003 die Saisons von Flensburg 08, jetzt eigene Linie 1963 bis 2016 und Fusion 2017</div>
                    <div>&#8226; NEU: Vereinszuordnungen mit Beleg: TGM SV und TGS Jügesheim zu JSK/SKG Rodgau 2014, SC Castrop 02 = SG Castrop-Rauxel, SV Lintfort, Eintracht Cuxhaven zu FC Cuxhaven 2023, Sömmerda als eine Linie, SG Leipzig-Leutzsch</div>
                    <div class="font-bold text-slate-400">v0.8.228 - 17.10.2026</div>
                    <div>&#8226; NEU: Steckbrief zeigt bei mehreren Fusionen das Jahr je Vorgänger (Viktoria Köln mit SC Brück 1994 und FC Junkersdorf 2011, Greifswalder FC mit KKW 1990 und FC Pommern 2015)</div>
                    <div>&#8226; FIX: Remscheid als Kette: Marathon und BV 08 bilden 1971 den VfB Remscheid, dieser geht 1990 im FC Remscheid auf</div>
                    <div class="font-bold text-slate-400">v0.8.227 - 17.10.2026</div>
                    <div>&#8226; NEU: 15 offene Vereinszuordnungen mit Beleg geklärt, u. a. Lichterfelde/LFC → Viktoria 1889 Berlin, Spandauer BC → FC Spandau 06, 1. FC Idar und SpVgg Idar → SC Idar-Oberstein, ATSV Bremen 1860 → FC Union 60 Bremen</div>
                    <div>&#8226; NEU: Frühere Namen zugeordnet: Wacker Siemensstadt, SC Blieskastel, STV Eintracht Gelsenkirchen, FC Blau-Weiß St. Wendel und Sebaldsbrück stehen jetzt bei ihrem Verein</div>
                    <div class="font-bold text-slate-400">v0.8.226 - 17.10.2026</div>
                    <div>&#8226; NEU: Historische Vereine der Ebenen 5 bis 8 mit heutigen Spielvereinen und Nachfolgern verbunden: 12 Umbenennungen, 16 Schreibweisen, 13 Fusionen und 10 Nachfolger außerhalb des Spiels (z. B. TSV Lehnerz, TSV Steinbach, Teutonia Watzenborn-Steinberg)</div>
                    <div>&#8226; FIX: Fortuna Sachsenross und TGM SV Jügesheim stehen als Fusion statt als Nachfolger außerhalb des Spiels</div>
                    <div class="font-bold text-slate-400">v0.8.225 - 17.10.2026</div>
                    <div>&#8226; NEU: Historische Vereine der Ebene 4 mit ihren Nachfolgern verbunden (Wikipedia-Beleg je Fall): 65 Fusions-Vorgänger, 10 Umbenennungen, 19 Schreibweisen und 74 Nachfolger außerhalb des Spiels im Steckbrief</div>
                    <div>&#8226; FIX: Viktoria Frankfurt/Oder und 1. FC Frankfurt liegen jetzt in einer Linie mit dem 1. FC Frankfurt (Oder)</div>
                    <div class="font-bold text-slate-400">v0.8.224 - 17.10.2026</div>
                    <div>&#8226; FIX: Am 1. Spieltag kein Spitzenspiel, Kellerduell oder Tabellengrund beim Spiel des Tages mehr, da es noch keine Tabelle gibt</div>
                    <div>&#8226; NEU: Zeitgleiche Schlussspieltage im Live-Modus nach echten Anstoßzeiten (FuPa-Messung 2024/25 und 2025/26): 41 von 70 Ligen spielen am letzten Spieltag zeitgleich zur echten Uhrzeit, Regionalliga Südwest und Verbandsliga Württemberg auch am vorletzten, die übrigen bleiben verteilt wie in echt</div>
                    <div>&#8226; FIX: Build entfernt eine doppelte Versionsnummer in der Commit-Nachricht</div>
                    <div class="font-bold text-slate-400">v0.8.223 - 17.10.2026</div>
                    <div>&#8226; NEU: Spiel des Tages kennt die Vereinshistorie - Wiedersehen nach Jahren, erstes Ligaduell seit, Dauerduell, Rueckkehrer, Ex-Meister, Rekordmeister, Revanche fuers Hinspiel (Auswahl, Schlagzeile und Vorschau-Anriss, Texte diesmal von Opus, nicht Fable)</div>
                    <div>&#8226; FIX: Zeile des Spiels des Tages bricht mobil um statt abgeschnitten zu werden</div>
                    <div class="font-bold text-slate-400">v0.8.222 - 17.10.2026</div>
                    <div>&#8226; NEU: Vereinshistorie Ebene 3 - 39 Fusions-Vorgaenger, 34 fruehere Namen und 46 Nachfolger ausserhalb des Spiels im Steckbrief (u. a. SpVgg Hof, Vestenbergsgreuth, SV Schott Jena durchgehend ab 1974)</div>
                    <div>&#8226; FIX: Borussia Velbert 1963-76 stand unter dem SC Velbert (Fusion erst 2003), jetzt eigene ID als Vorgaenger</div>
                    <div>&#8226; FIX: Lueneburger SK ist Fusions-Vorgaenger des LSK Hansa (2008), FC Hansa Lueneburg 2008-11 beim LSK Hansa</div>
                    <div class="font-bold text-slate-400">v0.8.221 - 17.10.2026</div>
                    <div>&#8226; FIX: Preußen Berlin 1970–2008 gehört zum BFC Preussen</div>
                    <div>&#8226; FIX: Duisburger SV 1900 stand 2008–2020 unter Duisburg 48/99, 48/99 und Spielverein jetzt Vorgänger von Eintracht Duisburg (1964)</div>
                    <div>&#8226; NEU: Polizei SV Bremen – aufgegangen im ATSV Habenhausen (2025)</div>
                    <div>&#8226; FIX: fussball.de-Vereine mit gleichem Namenskern landeten bei der alphabetisch ersten ID (u. a. FC Bremerhaven, RSV Göttingen 05, DJK Flensburg)</div>
                    <div class="font-bold text-slate-400">v0.8.220 - 17.10.2026</div>
                    <div>&#8226; NEU: Nachfolger und Fusionen von 90 BRD-Vereinen der Ebene 1–2 aus Wikipedia (u. a. BC Augsburg -> FC Augsburg, TuS Neuendorf -> TuS Koblenz, SC Tegel -> Nordberliner SC)</div>
                    <div>&#8226; FIX: 1. FC Mülheim 1972–78 stand beim Mülheimer FC 97 (gegründet 1997), ESV Ingolstadt stand unter zwei IDs</div>
                    <div class="font-bold text-slate-400">v0.8.219 - 15.10.2026</div>
                    <div>&#8226; FIX: Stahl Hennigsdorf stand unter zwei IDs – f-archiv nennt 1990/91 in der Bezirksliga Potsdam Stahl statt Motor Hennigsdorf, jetzt per Einzelzeilen-Korrektur mit Beleg</div>
                    <div class="font-bold text-slate-400">v0.8.218 - 14.10.2026</div>
                    <div>&#8226; FIX: FV Olympia Ramstein - Saisons 2022-2025 (fussball.de als FV Ramstein) gehören jetzt zum Verein</div>
                    <div class="font-bold text-slate-400">v0.8.217 - 14.10.2026</div>
                    <div>&#8226; NEU: Steckbrief nennt Nachfolger historischer DDR-Vereine, die nicht im Spiel vorkommen (108 Vereine)</div>
                    <div>&#8226; FIX: Turbine/Fortuna Magdeburg verbunden, Fusionen FC Eisenach, SC Freital, 1. FC Neubrandenburg 04, Stahl Riesa</div>
                    <div class="font-bold text-slate-400">v0.8.216 - 14.10.2026</div>
                    <div>&#8226; FIX: DDR-Vereine zusammengeführt - Sonneberg, Weißensee, Merseburg, Müncheberg, Schöneiche, Doberan u. a.</div>
                    <div>&#8226; NEU: Fusionen Güstrower SC 09 (2010) und Pasewalker FV (1993)</div>
                    <div class="font-bold text-slate-400">v0.8.215 - 14.10.2026</div>
                    <div>&#8226; FIX: Chemie Glas Ilmenau und Chemie IW Ilmenau sind ein Verein (Umbenennung 1977)</div>
                    <div>&#8226; FIX: Steckbrief historischer Vereine zeigt keine undefined-Koordinaten mehr</div>
                    <div class="font-bold text-slate-400">v0.8.214 - 14.10.2026</div>
                    <div>&#8226; FIX: TSV 1860 München und die Reserve tragen wieder das Löwen-Wappen</div>
                    <div class="font-bold text-slate-400">v0.8.213 - 14.10.2026</div>
                    <div>&#8226; NEU: DDR-Vereine über Ewige Tabellen und fussball-ddr.de verbunden (101 Umbenennungen, 12 Fusionen)</div>
                    <div class="font-bold text-slate-400">v0.8.212 - 13.10.2026</div>
                    <div>&#8226; NEU: Steckbrief - jede Zeile der Saison-Historie springt in genau diese Saison (Archiv, DDR-/historische Ligen, laufende Saison)</div>
                    <div>&#8226; FIX: 11 Vereine mit zweiter fussball.de-ID zusammengelegt (u. a. HT 16, TBS-Pinneberg, VfR Kirn, SG Mendig/Bell, VfL Jüchen)</div>
                    <div class="font-bold text-slate-400">v0.8.211 - 13.10.2026</div>
                    <div>&#8226; FIX: TuS Steinbach/Donnersberg hatte drei IDs (Saar-Steinbach war mit eingemischt) - jetzt eine Historie 2003/04-2024/25</div>
                    <div>&#8226; NEU: Dubletten-Seite findet fussball.de-Namen mit Zusatzwort (SG Neitersen / SG Neitersen/Altenkirchen) - 191 neue Paare zum Entscheiden</div>
                    <div class="font-bold text-slate-400">v0.8.210 - 12.10.2026</div>
                    <div>&#8226; NEU: Historische Ligen Ebene 4 von 1963 bis 1994 (Landes- und Verbandsligen, 2. Amateurligen, neue Bundeslaender ab 1991)</div>
                    <div>&#8226; NEU: Heutige Ligen uebernehmen ihre Vorgaenger bis 1963, Hinweis ueber der Ewigen Tabelle</div>
                    <div>&#8226; FIX: 1.FC Rheinfelden und VfR Rheinfelden sind zwei Vereine</div>
                    <div class="font-bold text-slate-400">v0.8.209 - 12.10.2026</div>
                    <div>&#8226; NEU: Ein Meistertitel staerkt den Verein nachhaltig - Dynastien wie die echte Bayern-Serie werden moeglich (an 62 echten Bundesliga-Saisons gemessen)</div>
                    <div>&#8226; NEU: laengere Siegserien an der Spitze</div>
                    <div class="font-bold text-slate-400">v0.8.208 - 12.10.2026</div>
                    <div>&#8226; FIX: Mobil rutschte der blaue Dreipunkt-Button bei schmalen Handys oder langen Liganamen nach links - jetzt kuerzen erst Kalender-Knopf und Name</div>
                    <div>&#8226; FIX: Wappen Phoenix Schifferstadt mit transparentem Hintergrund</div>
                    <div class="font-bold text-slate-400">v0.8.207 - 12.10.2026</div>
                    <div>&#8226; FIX: Berliner Amateurvereine galten durch die Millionenstadt als gross und stiegen auf - eine Gemeinde zaehlt jetzt hoechstens 1 Mio. Einwohner</div>
                    <div>&#8226; NEU: Export-Dateiname enthaelt Saison, Version und Uhrzeit</div>
                    <div class="font-bold text-slate-400">v0.8.206 - 12.10.2026</div>
                    <div>&#8226; NEU: Einwohner je Verein der Gemeinde beeinflusst die Staerke - Dorfvereine haben es schwerer, Berliner Vereine teilen sich die Stadt (an echten Ligadaten gemessen)</div>
                    <div>&#8226; FIX: Hertha BSC war wegen des Olympiastadions auf Dauer so stark wie Bayern - grosse Stadien zaehlen jetzt gleich</div>
                    <div class="font-bold text-slate-400">v0.8.205 - 12.10.2026</div>
                    <div>&#8226; NEU: Steckbrief zeigt zu jedem Stadion Gemeinde und Einwohnerzahl (amtliche Daten, Stand 31.12.2024)</div>
                    <div>&#8226; FIX: SV Geinsheim, SC Birkenfeld und VfB Reichenbach hatten das Stadion eines gleichnamigen Ortes in einem anderen Bundesland</div>
                    <div class="font-bold text-slate-400">v0.8.204 - 12.10.2026</div>
                    <div>&#8226; FIX: Changelog v0.8.203 korrekt in zwei Punkte geteilt</div>
                    <div class="font-bold text-slate-400">v0.8.203 - 12.10.2026</div>
                    <div>&#8226; NEU: Verbandsliga Brandenburg 2001/02 aus fussball.de</div>
                    <div>&#8226; FIX: Scraper-Luecken geklaert - einzige verbleibende ist Verbandsliga Saarland Sued/West 2020/21, die fussball.de nicht fuehrt</div>
                    <div class="font-bold text-slate-400">v0.8.202 - 11.10.2026</div>
                    <div>&#8226; NEU: Spielrekorde auch aus Vorrunde und Auf-/Abstiegsrunden (Bayern Landesliga 2021/22 u. a.)</div>
                    <div>&#8226; FIX: Hertha BSC Amateure 1999/2000 einheitlich benannt</div>
                    <div>&#8226; FIX: annullierte Spiele zurückgezogener Mannschaften fallen aus der Gegenprobe (Oberliga Niederrhein 2023/24)</div>
                    <div>&#8226; FIX: 160 Dubletten-Verdachtsfälle entschieden, u. a. Fusionen SC Rheinbach, SC Lahr, MTV Eintracht Celle</div>
                    <div class="font-bold text-slate-400">v0.8.201 - 11.10.2026</div>
                    <div>&#8226; NEU: Staffeln ohne Region im Namen werden ueber das Gebiet zugeordnet (Vorderpfalz, Weser-Ems), dazu Landesliga Hannover 2001/02</div>
                    <div class="font-bold text-slate-400">v0.8.200 - 11.10.2026</div>
                    <div>&#8226; NEU: Landesliga Bayern Nordwest und Nordost 2021/22 im Rundenmodus (Vorrunde, Aufstiegs- und Qualifikationsrunde)</div>
                    <div>&#8226; NEU: Bezirksliga Vorderpfalz 2005-2009, Landesliga Weser-Ems ab 2001 und weitere Saisons ohne Staffelnamen erkannt</div>
                    <div>&#8226; FIX: Quellenzeile der historischen Tabellen nennt jetzt auch fussball.de</div>
                    <div class="font-bold text-slate-400">v0.8.199 - 11.10.2026</div>
                    <div>&#8226; NEU: Oberliga und Landesliga Niederrhein, Landesliga Bayern Mitte, Landesliga Berlin Staffel 1 und Thueringenliga 2009-2012 aus fussball.de (Ebene 5-8 jetzt 1003 Liga-Saisons)</div>
                    <div class="font-bold text-slate-400">v0.8.198 - 11.10.2026</div>
                    <div>&#8226; NEU: 72 weitere Liga-Saisons Ebene 5-8 aus fussball.de, Luecken 2009-2012 in Suedwest, Rheinland, Westfalen und Niedersachsen geschlossen</div>
                    <div>&#8226; FIX: B-W Hollage und BW Hollage sind ein Verein</div>
                    <div class="font-bold text-slate-400">v0.8.197 - 11.10.2026</div>
                    <div>&#8226; NEU: Reserve-Zusaetze A / Am. / Amat. heissen jetzt Amateure und stehen als damaliger Name, mobil zuerst zu Am. gekuerzt</div>
                    <div>&#8226; FIX: Niedersachsen-Dubletten zusammengelegt (SSV Jeddeloh II, HSC BW Tuendern, Hannoverscher SC, Hannover 96 Amateure, Arminia Hannover II)</div>
                    <div>&#8226; FIX: SSV Jeddeloh II ist die erste Mannschaft, Concordia Hamburg II haengt am Wandsbeker TSV Concordia</div>
                    <div>&#8226; NEU: FC Internationale 1980 II darf in der Nachbarstaffel der Ersten spielen, nie darueber und nie in derselben Staffel</div>
                    <div>&#8226; FIX: Archivtabellen kuerzen lange Vereinsnamen auf dem Handy wieder</div>
                    <div>&#8226; NEU: Warnung beim Historien-Einbau, wenn ein Korrektureintrag nichts mehr trifft</div>
                    <div class="font-bold text-slate-400">v0.8.196 - 11.10.2026</div>
                    <div>&#8226; FIX: SV Landsweiler-Leb. heisst jetzt SV Landsweiler-Lebach - abgekuerzte Namen ohne ausgeschriebenes Gegenstueck lassen sich ersetzen</div>
                    <div class="font-bold text-slate-400">v0.8.195 - 10.10.2026</div>
                    <div>&#8226; NEU: Spielrekorde der Bundesliga jetzt lueckenlos 1963-2024 (vorher fehlte 2003-2010), dazu 2. Bundesliga und 3. Liga ab 2001</div>
                    <div>&#8226; NEU: Saarlandliga ab 2009/10 statt erst ab 2012/13</div>
                    <div class="font-bold text-slate-400">v0.8.194 - 10.10.2026</div>
                    <div>&#8226; NEU: Abgekuerzte und verschriebene Vereinsnamen von fussball.de werden zusammengelegt und nie als damaliger Name gezeigt (z. B. Lu-hafen, Hohenstein-E.)</div>
                    <div>&#8226; FIX: VfL Neustadt war drei Vereine in einem - Bayern, Pfalz und Schwarz-Rot Neustadt (Dosse) jetzt getrennt</div>
                    <div>&#8226; NEU: Pruefseite fuer Dubletten mit Kommentarzeile je Paar und Handy-tauglichem Kopf</div>
                    <div>&#8226; FIX: Einzelspielrekorde 1963-2002 trotz doppelt gelieferter Spiele vollstaendig</div>
                    <div class="font-bold text-slate-400">v0.8.193 - 10.10.2026</div>
                    <div>&#8226; NEU: Ewige Tabelle mit Vereinssuche und Sortierung nach jeder Spalte (Platz bleibt der echte Rang)</div>
                    <div>&#8226; NEU: Saisons in Liga- und Vereinsrekorden sind anklickbar und öffnen die Abschlusstabelle dieser Saison</div>
                    <div class="font-bold text-slate-400">v0.8.192 - 10.10.2026</div>
                    <div>&#8226; NEU: Verbands-, Landes- und Bezirksligen haben jetzt Saisons vor dem Sim-Start (826 Liga-Saisons ab 2001 aus fussball.de)</div>
                    <div>&#8226; NEU: Schalter in Ewiger Tabelle und Rekorden - Saisons auf frueherer Ebene dazuzaehlen oder ausblenden</div>
                    <div>&#8226; NEU: Spielrekorde jetzt aus rund 400.000 historischen Spielen</div>
                    <div>&#8226; FIX: Abgebrochene und annullierte Saisons stellen keine Mini-Rekorde mehr - ihr Bestwert steht je Spiel daneben</div>
                    <div class="font-bold text-slate-400">v0.8.191 - 10.10.2026</div>
                    <div>&#8226; NEU: Rekorde - hoechster Sieg, hoechste Niederlage und torreichstes Spiel reichen jetzt bis 1963 zurueck (rund 200.000 historische Spiele, gegen die Abschlusstabellen geprueft)</div>
                    <div>&#8226; NEU: Rekordfenster nennt je Verein, welche Saisons mit Einzelspielen erfasst sind</div>
                    <div class="font-bold text-slate-400">v0.8.190 - 10.10.2026</div>
                    <div>&#8226; NEU: Steckbrief - Karriere heisst jetzt Ligazugehoerigkeit und zeigt Meistertitel und Vizemeisterschaften je Liga</div>
                    <div>&#8226; NEU: Rekordfenster - Saisonrekorde je Liga (Platzierung, Punkte, Siege, Tore, Gegentore), alte Spielstaende werden einmalig nachgefuellt</div>
                    <div>&#8226; FIX: Vizemeister-Chip zaehlt die volle Historie statt nur der letzten 50 Saisons</div>
                    <div class="font-bold text-slate-400">v0.8.189 - 04.10.2026</div>
                    <div>&#8226; NEU: Erfolgsgedaechtnis - die Groesse eines Vereins folgt seinem Erfolg der letzten Jahrzehnte (Start aus den echten Tabellen), das Stadion zaehlt nur noch zu 30 Prozent</div>
                    <div class="font-bold text-slate-400">v0.8.188 - 03.10.2026</div>
                    <div>&#8226; NEU: Aera - Vereine haben gute und schlechte Jahrzehnte, grosse Stadien sind kein Abstiegsschutz mehr</div>
                    <div>&#8226; FIX: Wappen mit freistehender dunkler Schrift (u.a. Gueldenstern Stade) im Dark-Theme lesbar</div>
                    <div class="font-bold text-slate-400">v0.8.187 - 03.10.2026</div>
                    <div>&#8226; NEU: Saisonkalender - jede Liga spielt an ihren eigenen Terminen (Länderspielpausen, englische Wochen, eigener Start und eigenes Ende), 2025/26 und 2026/27 mit echten Terminen</div>
                    <div>&#8226; NEU: Datumsfeld in der Kopfzeile mit Grund und nächstem Termin, wenn die Liga pausiert</div>
                    <div>&#8226; NEU: Wochenraster unter der Kopfzeile mit 1.-3. Liga, DFB-Pokal, gewählter Liga und Sammelzeilen je Ebene</div>
                    <div>&#8226; FIX: Kopfzeile, Spieltag-Auswahl, Formpunkte und Vorschau zeigen den Spieltag der Liga statt des Termins</div>
                    <div class="font-bold text-slate-400">v0.8.186 - 29.09.2026</div>
                    <div>&#8226; NEU: Vereinshistorie im Steckbrief mit damaligen Namen, Ära-Überschriften in der Saison-Historie und Namen im Ligaverlauf mit goldenen Namenswechsel-Linien</div>
                    <div>&#8226; NEU: 40 neue Pokal-Schlagzeilen je Anlass</div>
                    <div>&#8226; FIX: 31 historische Vereinsnamen zusammengelegt, 15 Fusionen und 12 Schreibweisen ergänzt</div>
                    <div>&#8226; FIX: 230 fälschlich zugeordnete Stadien entfernt und 8 Vereine mit echtem Stadion</div>
                    <div>&#8226; FIX: FSV Wolfhagen richtig geschrieben</div>
                    <div class="font-bold text-slate-400">v0.8.185 - 29.09.2026</div>
                    <div>&#8226; FIX: Formpunkte zeigen jetzt auch das zuletzt gespielte Spiel</div>
                    <div>&#8226; NEU: Hover auf einen Formpunkt zeigt Spieltag und Ergebnis (Handy: Tipp zeigt alle fünf)</div>
                    <div>&#8226; NEU: Reiter 📈 Form: Formtabelle nach den Punkten der letzten fünf Spiele</div>
                    <div class="font-bold text-slate-400">v0.8.184 - 28.09.2026</div>
                    <div>&#8226; NEU: ‹ › in Kopfzeile, Modals und Karte – springt zwischen Fenstern und angesehenen Saisons zurück und vor, bis zum Ausgangszustand</div>
                    <div>&#8226; NEU: Zurück-Geste (Android) schließt die App nicht mehr, sondern geht einen Schritt zurück</div>
                    <div class="font-bold text-slate-400">v0.8.183 - 28.09.2026</div>
                    <div>&#8226; FIX: 18 damalige Vereinsnamen wieder sichtbar (u. a. Meteor 06 Berlin, SB Rosenheim, SV Wehen II, SV Hasborn)</div>
                    <div class="font-bold text-slate-400">v0.8.182 - 28.09.2026</div>
                    <div>&#8226; FIX: Köpenicker FC mit Motor Köpenick und Köpenicker SC als früheren Namen</div>
                    <div>&#8226; FIX: SC Neubrandenburg und Post Neubrandenburg beim 1. FC Neubrandenburg 04</div>
                    <div>&#8226; FIX: Zwenkau, TU Karl-Marx-Stadt, SVG Göttingen und SVG Einbeck zusammengeführt</div>
                    <div>&#8226; NEU: TSG/Post Ludwigslust als Fusion</div>
                    <div class="font-bold text-slate-400">v0.8.181 - 27.09.2026</div>
                    <div>&#8226; FIX: Wappen von FSV Rot-Weiß Wolfhagen (bisher TV Kalkum-Wittlaer)</div>
                    <div>&#8226; NEU: Wappen von Hertha 03 Zehlendorf, SV Winterbach und Einheit Wernigerode in HD</div>
                    <div class="font-bold text-slate-400">v0.8.180 - 27.09.2026</div>
                    <div>&#8226; FIX: 164 doppelte historische Vereine zusammengelegt (Reserven, Abkürzungen, Tippfehler der Quelle)</div>
                    <div>&#8226; FIX: frühere Namen historischer Reserven bleiben sichtbar</div>
                    <div>&#8226; FIX: Suche zeigt umgehängte Vereine nicht mehr doppelt</div>
                    <div>&#8226; FIX: Wappen von Hertha 03 Zehlendorf, SV Winterbach und Einheit Wernigerode</div>
                    <div class="font-bold text-slate-400">v0.8.179 - 27.09.2026</div>
                    <div>&#8226; NEU: Liga-Navigation und Seitenleiste mit Mittelstufe zwischen vollem Namen und Kuerzel</div>
                    <div>&#8226; FIX: Kuerzung misst auf Bruchteile genau, kein Auslassungszeichen mehr, wo die naechste Stufe passt</div>
                    <div>&#8226; NEU: Stil-Modus im Template (Namen, Schrift, Punkte und Pfeile je Ligablock, Vorschau in frei ziehbarer Breite)</div>
                    <div class="font-bold text-slate-400">v0.8.178 - 26.09.2026</div>
                    <div>&#8226; NEU: 63 Liga-Kuerzel inklusive historischer Ligen</div>
                    <div>&#8226; NEU: Navigation mit einheitlicher Schrift, Desktop groesser, enge Reihen etwas kleiner</div>
                    <div>&#8226; NEU: Handy-Navigation und Seitenleiste naeher am Rand</div>
                    <div>&#8226; FIX: Seitenleiste kuerzt nur noch Ligen, die nicht passen</div>
                    <div class="font-bold text-slate-400">v0.8.177 - 26.09.2026</div>
                    <div>&#8226; NEU: Schwesterligen historischer Saisons nur noch direkte Aufstiegskonkurrenten laut Aufstiegsrunde</div>
                    <div>&#8226; NEU: Reihen ab 7 Ligen werden auf dem Handy auf zwei Zeilen verteilt</div>
                    <div class="font-bold text-slate-400">v0.8.176 - 26.09.2026</div>
                    <div>&#8226; NEU: Unterligen geteilter Ligen streng geografisch und gleich gross auf die Staffeln verteilt</div>
                    <div>&#8226; NEU: Archiv-Navigation zeigt eigene Liga darueber, Geschwister derselben Staffel und je Staffel eine Reihe Unterligen</div>
                    <div>&#8226; NEU: Kuerzel-Editor zeigt die Navigation jeder Liga wie im Spiel</div>
                    <div class="font-bold text-slate-400">v0.8.175 - 26.09.2026</div>
                    <div>&#8226; FIX: Saison- und Multi-Simulation brachen ab, wenn die Ligapyramide zuletzt offen war</div>
                    <div class="font-bold text-slate-400">v0.8.174 - 24.09.2026</div>
                    <div>&#8226; NEU: Ligapyramide ueber den Knopf in der Liga-Navigation, alle Ligen jeder Saison seit 1949/50</div>
                    <div class="font-bold text-slate-400">v0.8.173 - 24.09.2026</div>
                    <div>&#8226; NEU: Liga-Kuerzel fuer 48 Ligen in Navigation und engen Anzeigen</div>
                    <div>&#8226; NEU: Kuerzel-Editor kennt die 66 historischen Ligen, eigene Kuerzel gelten auch dort</div>
                    <div class="font-bold text-slate-400">v0.8.172 - 20.09.2026</div>
                    <div>&#8226; NEU: Auf- und Abstiegsziel ist ueberall anklickbar und fuehrt in die Zielliga der Folgesaison - im Archiv wie in der laufenden Saison</div>
                    <div>&#8226; NEU: Der Ligenbaum zeigt auch im Archiv die Nachbarstaffeln und bleibt stehen, wenn keine Tabelle vorliegt</div>
                    <div>&#8226; NEU: Gab es die Liga in einer Saison noch nicht, werden die Ligen derselben Ebene als Link vorgeschlagen</div>
                    <div>&#8226; NEU: Europapokal-Startplaetze in allen Archivsaisons ab 1963/64 - je Saison recherchiert statt nach heutiger Regel geschaetzt</div>
                    <div>&#8226; NEU: Wer als Meister an der Aufstiegsrunde scheiterte, ist in der Archivtabelle markiert</div>
                    <div>&#8226; FIX: Fuer eine Liga, die es damals nicht gab, werden keine fremden Ligen mehr als ihre unteren ausgegeben</div>
                    <div class="font-bold text-slate-400">v0.8.171 - 20.09.2026</div>
                    <div>&#8226; FIX: 3. Liga, Regionalligen und Oberligen zeigten keine Rekorde - der Backfill sah ihre Saisons vor dem Sim-Start nicht (3 statt 23 Ligen)</div>
                    <div>&#8226; FIX: Die Relegations-Chronik der 3. Liga und der Regionalligen begann erst 2025/26 - die historischen Aufstiegsduelle fehlten in der Datenbank und trugen keine Herkunftsliga</div>
                    <div>&#8226; NEU: Die Siegerliste zeigt, was aus dem Meister wurde - direkt aufgestiegen, ueber die Relegation oder kein Aufstieg</div>
                    <div>&#8226; NEU: Wer als Meister nicht aufstieg, traegt die Begruendung aus der Quelle (Verzicht, fehlende Lizenz, zweite Mannschaft)</div>
                    <div>&#8226; NEU: Aufstiegsduelle nennen die Herkunftsliga beider Teilnehmer</div>
                    <div class="font-bold text-slate-400">v0.8.170 - 20.09.2026</div>
                    <div>&#8226; NEU: Gespielte Relegationen und Aufstiegsduelle erscheinen in der Aufstiegsrunden-Ansicht und in der Bilanz, wie die historischen</div>
                    <div>&#8226; NEU: Aufstiegsplan der Regionalligen im Reiter 3. Liga - wer direkt aufsteigt und wer Relegation spielt, drei Saisons zurueck bis fuenf voraus</div>
                    <div>&#8226; FIX: Beim Loeschen einer Saison wird die Aufstiegsrunden-Bilanz wieder zurueckgedreht</div>
                    <div>&#8226; FIX: Ueberlappende Vereinsnamen in den Duell-Zeilen auf dem Handy</div>
                    <div class="font-bold text-slate-400">v0.8.169 - 20.09.2026</div>
                    <div>&#8226; NEU: Aufstiegsrunden, Entscheidungsspiele und Relegation zu Bundesliga, 2. Bundesliga und 3. Liga von 1963/64 bis 2024/25 als eigener Wettbewerb mit Reitern</div>
                    <div>&#8226; NEU: Gruppenrunden mit Tabelle, Entscheidungsspiele und Direktaufsteiger je Saison, Quelle Wikipedia</div>
                    <div>&#8226; NEU: Statistik-Sparte im Vereins-Steckbrief mit Teilnahmen und Erfolgen an Aufstiegsrunden</div>
                    <div>&#8226; NEU: Die Aufstiegsduelle erscheinen zusaetzlich in der Relegations-Chronik der Ziel-Liga</div>
                    <div>&#8226; WICHTIG: Aufstiegsrunden zaehlen bewusst in KEINE ewige Tabelle, weil dort Ligafremde stehen und Gescheiterte keinen Eintrag verdienen</div>
                    <div class="font-bold text-slate-400">v0.8.168 - 19.09.2026</div>
                    <div>&#8226; FIX: 20 unklare Fusionsfaelle historischer Vereine entschieden (4 Fusionen, sonst Umbenennung oder Schreibweise)</div>
                    <div class="font-bold text-slate-400">v0.8.167 - 19.09.2026</div>
                    <div>&#8226; NEU: 13 Fusionen historischer Vereine mit Wikipedia-Beleg (Steckbrief und Ligaverlauf zeigen die Vorgaenger)</div>
                    <div>&#8226; FIX: Fusions-Vorgaenger wurden ab 1991 in den Nachfolger gelegt</div>
                    <div class="font-bold text-slate-400">v0.8.166 - 19.09.2026</div>
                    <div>&#8226; FIX: 34 historische Vereinsnamen per Wikipedia-Beleg dem heutigen Verein zugeordnet (z. B. Motor Grimma, Turbine Markranstädt, TuS Heeslingen)</div>
                    <div class="font-bold text-slate-400">v0.8.165 - 19.09.2026</div>
                    <div>&#8226; FIX: Tippfehler der Quelle (Harsum, Hüls, Schönberg) und Umbenennungen historischer Vereine eingearbeitet</div>
                    <div>&#8226; NEU: Pruefseite zeigt schon getroffene Entscheidungen und Vorschlaege ueber den Ort</div>
                    <div class="font-bold text-slate-400">v0.8.164 - 19.09.2026</div>
                    <div>&#8226; NEU: Oberligen 1994/95-2007/08 (Ebene 4) mit Regionalliga darueber, Aufsteigern und Ligaverlauf</div>
                    <div>&#8226; NEU: Oberliga Westfalen, BW, Hessenliga und Rheinland-Pfalz/Saar zeigen ihre Saisons ab 1978 in der Saisonauswahl (E3/E4) mit Ewiger Tabelle und Meistern</div>
                    <div>&#8226; FIX: Aufstiegsrunden nicht mehr als zweite Staffel, fehlerhafte Tabellen aus Wikipedia ersetzt</div>
                    <div class="font-bold text-slate-400">v0.8.163 - 18.09.2026</div>
                    <div>&#8226; NEU: Fusionen im Steckbrief und Ligaverlauf, Vorgaenger mit eigenen Zahlen und eigener Linie (Ingolstadt, Schwenningen, Merseburg)</div>
                    <div>&#8226; NEU: Schreibvarianten ohne damaligen Namen, Reserven A/Amat./Amateure heissen II</div>
                    <div>&#8226; FIX: Merseburg, Celle, Biberach, Freiburger FC II und weitere Vereinszuordnungen korrigiert</div>
                    <div class="font-bold text-slate-400">v0.8.162 - 17.09.2026</div>
                    <div>&#8226; FIX: Vereine standen mehrfach in der Historie (BV Cloppenburg, Leher Turnerschaft und 182 weitere)</div>
                    <div>&#8226; FIX: Heidenheimer SB gehoert zum 1. FC Heidenheim 1846, der damalige Name steht in der Tabelle</div>
                    <div>&#8226; FIX: falsch zugeordnete Vereine getrennt (Preussen Hameln, FC Kronach)</div>
                    <div class="font-bold text-slate-400">v0.8.161 - 17.09.2026</div>
                    <div>&#8226; FIX: Wikipedia laesst Nullen weg - fehlende Zeilen in abgebrochenen Saisons ergaenzt, auch in der Historie Ebene 2-3</div>
                    <div>&#8226; FIX: 2020/21 mit zwei Gruppen (Regionalliga Nord, Rheinland-Pfalz/Saar, Schleswig-Holstein, Niedersachsen) jetzt vollstaendig</div>
                    <div>&#8226; FIX: Regionalliga Bayern 2019-21 zeigte die Tabelle der Unterbrechung statt der Endtabelle</div>
                    <div>&#8226; NEU: abgebrochene Saisons sind gekennzeichnet und zeigen die Punkte je Spiel, Doppelsaison 2019-21 mit Hinweis</div>
                    <div class="font-bold text-slate-400">v0.8.160 - 17.09.2026</div>
                    <div>&#8226; NEU: Covid-Saisons 2021/22 mit Vorrunde und Meister-/Abstiegsrunde, Platz durchgezählt mit Rundenplatz in Klammern</div>
                    <div>&#8226; FIX: sieben Oberliga-Saisons 2021/22 zeigten die erste Vorrundenstaffel statt der Abschlusstabelle</div>
                    <div>&#8226; NEU: Saison-Historie und Ligaverlauf nennen die Runde und den Platz darin</div>
                    <div class="font-bold text-slate-400">v0.8.159 - 17.09.2026</div>
                    <div>&#8226; NEU: Regionalligen und Oberligen zeigen ihre Saisons seit 2008/09 (Quelle Wikipedia)</div>
                    <div>&#8226; NEU: Regionalliga Süd, Bayernliga und NRW-Liga 2008-2012 als historische Ligen</div>
                    <div>&#8226; FIX: Archiv-Navigation vor dem Sim-Start zeigt keinen Amateurpokal mehr, Saisonrückblick nennt die Liga beim Namen</div>
                    <div class="font-bold text-slate-400">v0.8.158 - 16.09.2026</div>
                    <div>&#8226; NEU: Historische Ligen Ebene 2-3 (BRD 1963-2024, DDR 1963-1991) als aufklappbare Gruppe in der Seitenleiste nach Zeit, Ebene und Region</div>
                    <div>&#8226; NEU: Ewige Tabellen, Meister und Ligaverlauf mit diesen Ligen, geschätzte Siege/Remis/Niederlagen kursiv, Quellen f-archiv.de, ifosta.de und Wikipedia genannt</div>
                    <div>&#8226; NEU: 3. Liga zeigt die Saisons 2008/09 bis 2024/25</div>
                    <div>&#8226; NEU: DDR-Vereine stehen beim heutigen Nachfolger, der damalige Name erscheint je Saison</div>
                    <div class="font-bold text-slate-400">v0.8.157 - 14.09.2026</div>
                    <div>&#8226; INTERN: Wikipedia-Abgleich der DDR-Vorgaengernamen fuer die historischen Tabellen - noch nicht im Spiel eingebaut</div>
                    <div class="font-bold text-slate-400">v0.8.156 - 14.09.2026</div>
                    <div>&#8226; INTERN: Werkzeuge fuer historische Abschlusstabellen Ebene 2-3 seit 1963 - Ligen zu Ebenen, Vereine zu IDs, Wikipedia-Ergaenzung, Dry-Run gegen die Engine. Noch nicht im Spiel eingebaut</div>
                    <div>&#8226; INTERN: Berichte docs/HISTORIE_DRYRUN.md und docs/HISTORIE_SUN_PROTOKOLL.md</div>
                    <div class="font-bold text-slate-400">v0.8.155 - 13.09.2026</div>
                    <div>&#8226; FIX: Liga-Rekorde der 2. Bundesliga 1974-81 und 1991/92 je Staffel - groesster Vorsprung war gegen den anderen Staffelmeister gerechnet, torreichste Saison zaehlte beide Staffeln zusammen. Bestehende Spielstaende werden einmalig repariert</div>
                    <div class="font-bold text-slate-400">v0.8.154 - 13.09.2026</div>
                    <div>&#8226; NEU: 2. Bundesliga 1974-81 und 1991/92 nennt Nord/Sued in Siegerliste, Archiv-Abstiegsziel, Steckbrief-Historie, Ligaverlauf und Vereinsrekorden</div>
                    <div class="font-bold text-slate-400">v0.8.153 - 13.09.2026</div>
                    <div>&#8226; NEU: Ligaverlauf im Steckbrief - Platzierung je Saison als Linie durch die Pyramide, Bandhoehe = Staffelgroesse der Saison, DDR-Oberliga abgesetzt, Datenluecken als Luecke statt Absturz</div>
                    <div>&#8226; NEU: Haekchen ab 1963 oder ab Sim-Start</div>
                    <div class="font-bold text-slate-400">v0.8.152 - 06.09.2026</div>
                    <div>&#8226; NEU: Die Kalibrierung der Spiellogik ist vollstaendig dokumentiert - jeder Schritt von v0.8.144 bis v0.8.151 mit Begruendung und Beleg, dazu zehn verworfene Ansaetze mit Zahlen und die offenen Punkte</div>
                    <div>&#8226; FIX: Dokumentation im docs-Ordner wird beim Bauen mitversioniert - vorher waere sie unversioniert liegengeblieben</div>
                    <div class="font-bold text-slate-400">v0.8.151 - 06.09.2026</div>
                    <div>&#8226; FIX: Unentschieden werden nach unten hin seltener, wie in Wirklichkeit - real faellt die Remisquote von 24 Prozent in der Bundesliga auf 17 in der Bezirksliga, im Spiel blieb sie zu flach</div>
                    <div>&#8226; FIX: Torlose Spiele passen jetzt ebenfalls auf allen acht Ebenen - Anzahl und Art der Unentschieden brauchten zwei getrennte Stellschrauben</div>
                    <div>&#8226; NEU: Die Regionalliga ist als bekannte Modellgrenze dokumentiert - sie liegt genau auf der Grenze zwischen bezahltem und Amateurfussball und hat deshalb etwas mehr einseitige Spiele</div>
                    <div class="font-bold text-slate-400">v0.8.150 - 06.09.2026</div>
                    <div>&#8226; NEU: Mannschaften haben jetzt eine Form - einen Lauf oder eine Krise ueber rund fuenf bis acht Spiele. Jede Mannschaft hat immer einen Wert, neutral ist der Normalzustand</div>
                    <div>&#8226; NEU: Lange Siegserien gibt es endlich so oft wie in Wirklichkeit - Serien ab sechs Siegen stiegen von 8,3 auf 12,4 Prozent (real 12,5)</div>
                    <div>&#8226; FIX: Die Form kommt NICHT zur bisherigen Tagesform dazu, sondern wird aus ihr herausgeschnitten - Tabellen, Torzahlen und Pokal-Sensationen bleiben unveraendert</div>
                    <div>&#8226; NEU: Form gilt auch im DFB-Pokal, im Amateurpokal und in Testspielen - dieselbe Mannschaft, derselbe Lauf</div>
                    <div class="font-bold text-slate-400">v0.8.149 - 06.09.2026</div>
                    <div>&#8226; NEU: Vereine haben jetzt eine dauerhafte Groesse, abgeleitet aus der Stadionkapazitaet - vorher hatten zwei Klubs nach ein paar Saisons in derselben Liga exakt dieselbe Staerke</div>
                    <div>&#8226; FIX: Die Meisterschaft war eine Lotterie - 28 verschiedene Meister in 100 Saisons statt real 8 in 30. Jetzt gibt es Rekordmeister und echte Spitzenteams</div>
                    <div>&#8226; FIX: Die Tabelle war zu gestaucht - der Meister holt jetzt 68 statt 62 Punkte, der Letzte 24 statt 29, der Abstand 45 statt 33 (real rund 51)</div>
                    <div>&#8226; NEU: Der Reiz, dass ein Oberligist nach vielen Jahrzehnten in der Bundesliga steht, bleibt exakt erhalten - gemessen gegen einen echten Spielstand mit 214 Saisons</div>
                    <div class="font-bold text-slate-400">v0.8.148 - 06.09.2026</div>
                    <div>&#8226; FIX: Zu viele torlose Unentschieden - in der Bundesliga endeten 31 Prozent aller Remis 0:0, real sind es 23. Die Remis-Korrektur zieht jetzt oefter nach oben auf 1:1 statt nach unten auf 0:0</div>
                    <div>&#8226; FIX: Die Regionalliga liegt genau auf der Amateurgrenze und bekam den Torsprung je nach Paarung ganz oder gar nicht - der Sprung wird jetzt weich eingeblendet</div>
                    <div>&#8226; NEU: Das Tormodell wird nach jeder Aenderung automatisch gegen echte Ligadaten geprueft - Torschnitt, torlose Spiele, hohe Ergebnisse und Remis-/Heimsiegquote auf allen acht Ebenen</div>
                    <div>&#8226; NEU: Pruefung dass im Pokal kein Ergebnis gedeckelt ist - ein Deckel ist am Hoechstwert nicht zu erkennen, sondern nur daran dass sich Ergebnisse auf einer Zahl stapeln</div>
                    <div class="font-bold text-slate-400">v0.8.147 - 06.09.2026</div>
                    <div>&#8226; FIX: Der DFB-Pokal kam nie ueber 7 Tore hinaus - Bremse und Einbruch hingen am Durchschnitt beider Mannschaften, jetzt an der schwaecheren Seite. Tore fallen gegen eine Abwehr, nicht gegen einen Mittelwert</div>
                    <div>&#8226; FIX: Torschnitt trifft jetzt auf ALLEN acht Ebenen - die Kurve ist U-foermig statt flach, Bundesliga und Bezirksliga torreich, die 2. und 3. Liga sind der tiefste Punkt</div>
                    <div>&#8226; NEU: Staerkeunterschiede wirken sichtbar in Pokal und Testspielen - bei fuenf Ebenen Abstand steht es im Schnitt 3,0 zu 0,3</div>
                    <div>&#8226; NEU: Pruefung dass der Aussenseiter in JEDER Paarung gewinnen kann - selbst Bundesliga gegen Achtligist endet in 0,15 Prozent der Faelle mit einer Sensation</div>
                    <div class="font-bold text-slate-400">v0.8.146 - 06.09.2026</div>
                    <div>&#8226; FIX: Ergebnisse verteilen sich jetzt ebenenabhaengig - oben dominiert der Bessere proportional, unten sind normale Spiele enger und einzelne brechen ganz weg</div>
                    <div>&#8226; NEU: Einbruch-Wuerfel fuer Amateurligen - dort gibt es real ein 16:0 in der Verbandsliga und ein 21:0 in der Kreisliga B, das Modell konnte solche Ergebnisse bisher gar nicht erzeugen</div>
                    <div>&#8226; FIX: Heimsiegquote von 40 zurueck auf 44 Prozent und vier Prozentpunkte zu viele Remis entfernt - beides haengt an der Aufteilung und war mitgerutscht</div>
                    <div>&#8226; NEU: Remis- und Heimsiegquote je Ebene aus echten Spielen als Messlatte, tor_kalib prueft Torschnitt, Verteilung und Balance in einem Lauf</div>
                    <div class="font-bold text-slate-400">v0.8.145 - 06.09.2026</div>
                    <div>&#8226; FIX: Hohe Ergebnisse jetzt ebenenabhaengig - oben gebremst, ab der Verbandsliga nicht mehr. Ein 16:0 in der Verbandsliga gibt es wirklich, in der Bundesliga nicht</div>
                    <div>&#8226; FIX: Untere Ligen waren nach v0.8.144 um Faktor 25 zu brav - Spiele mit 10+ Toren einer Mannschaft lagen bei 0,02 statt 0,41 Prozent</div>
                    <div>&#8226; NEU: Echte Einzelergebnisse bis zur Kreisliga B als Messlatte (188 Ligen, 40.500 Spiele) - die Engine wird jetzt auf allen acht Ebenen gegen die Wirklichkeit geprueft</div>
                    <div class="font-bold text-slate-400">v0.8.144 - 06.09.2026</div>
                    <div>&#8226; FIX: Torschnitt je Ligaebene an echte Daten angepasst (195 Abschlusstabellen + 15.024 Einzelergebnisse) - die 3. Liga war 0,97 Tore zu hoch, die Bezirksliga 0,73</div>
                    <div>&#8226; FIX: Keine 16:0 mehr - jedes Tor ab dem fuenften faellt seltener, in Liga UND Pokal. Hoechstes Oberliga-Ergebnis sinkt von 16 auf 12 bei dreifacher Laufzeit</div>
                    <div>&#8226; FIX: Hoechster Sieg wird ab der Oberliga abwaerts endlich auch beim Schnellsimulieren gemessen - vorher blieben diese Rekorde auf dem ersten Spieljahr stehen</div>
                    <div>&#8226; NEU: Recherche-Werkzeuge fuer Torstatistik in tools/ (echte Ligadaten holen und der Engine gegenueberstellen)</div>
                    <div class="font-bold text-slate-400">v0.8.143 - 05.09.2026</div>
                    <div>&#8226; NEU: Mobil zeigt die Tabelle den Vereinsnamen ohne Vorsatz statt eines Kuerzels - Eintracht Trier statt Trier, Dynamo Dresden statt Dresden</div>
                    <div>&#8226; FIX: Sechs Berliner Vereine hiessen alle Berlin - jetzt unterscheidbar</div>
                    <div>&#8226; FIX: Kuerzel nutzt die Spaltenbreite aus - Grafschafter statt GSV</div>
                    <div class="font-bold text-slate-400">v0.8.142 - 05.09.2026</div>
                    <div>&#8226; FIX: Lange Ortsnamen werden mobil selbst gekuerzt - die Staerke in Klammern bleibt sichtbar</div>
                    <div>&#8226; FIX: Kuerzel ohne Gruendungsjahr - Berliner AK statt AK, Germania Ratingen statt 04/19</div>
                    <div class="font-bold text-slate-400">v0.8.141 - 05.09.2026</div>
                    <div>&#8226; FIX: Gezogene Spaltenbreiten gelten mobil nicht mehr - Pkt/Form/Info fielen am Handy rechts raus</div>
                    <div>&#8226; FIX: Spaltengriffe mobil aus - sie fingen die Wischgeste ab</div>
                    <div>&#8226; NEU: Wappen und Form-Ampel mobil kompakter, flachere Zeilen</div>
                    <div>&#8226; NEU: Ziel-Liga mobil als schwebendes Fenster statt Zellinhalt zu ersetzen</div>
                    <div class="font-bold text-slate-400">v0.8.140 - 05.09.2026</div>
                    <div>&#8226; NEU: Die Ebenen-Auswahl L filtert jetzt auch die Flaechen, nicht nur die Vereinspunkte - die gewaehlte Ebene liegt als Flaeche da, alles darueber nur noch als gestrichelter Rahmen, alles darunter gar nicht. Auf Bezirksliga-Ebene sieht man damit die Bezirksliga-Verteilung statt fuenf uebereinanderliegender Stufen</div>
                    <div>&#8226; FIX: SV Zeilsheim und TuS Hornau tauschen Liga und Heimatgebiet - Zeilsheim lag als einziger Verein der Verbandsliga Hessen Mitte mitten im Sueden und bildete auf der Karte eine Insel. Beide Ligen behalten ihre Vereinszahl</div>
                    <div>&#8226; WEG: Die blauen Bundesland-Linien und ihr Schalter Grenzen sind entfernt - 13 grobe Umrisse, die seit den amtlichen Verbandsgrenzen nichts mehr zeigten, was die Regionsflaechen nicht genauer zeigen. Spart 125 kB</div>
                    <div>&#8226; NEU: tools/inseln.cjs misst headless, welche Vereine keine Nachbarwabe derselben Staffel haben - im Sim-Start jetzt keiner mehr</div>
                    <div class="font-bold text-slate-400">v0.8.139 - 05.09.2026</div>
                    <div>&#8226; FIX: Weisse Keile entlang der Regionsgrenzen geschlossen - simplify() lief je Region einzeln, die gemeinsame Grenze wurde zweimal unterschiedlich vereinfacht. Jede Region bekommt vom Keil genau den Teil, den ihre amtliche Kreisflaeche deckt</div>
                    <div>&#8226;  echte Luecken wie Bremen bleiben offen</div>
                    <div>&#8226; FIX: Luecken zwischen Baden und Wuerttemberg beseitigt - die gezeichnete Wuerttemberg-Flaeche war nicht ganz ausgefuellt, alle 179 Streifen gehoeren jetzt Wuerttemberg</div>
                    <div>&#8226; FIX: Die Wabe des TuS Hornau stach als schmales Horn 14 km in den Taunus - bei 9 km gekappt, 19 km2 gehen an Niedernhausen und Bad Homburg</div>
                    <div>&#8226; FIX: TuS Hornau und DJK Sportfreunde Bad Homburg tauschen Liga und Heimatgebiet - Bad Homburg war der noerdlichste Verein der Verbandsliga Hessen Sued und zog deren Flaeche in den Taunus</div>
                    <div class="font-bold text-slate-400">v0.8.138 - 03.09.2026</div>
                    <div>&#8226; NEU: Kartenhintergrund mit Gelaendeschattierung statt schlichtem Grau - im Ueberblick mit Tiefe, beim Hineinzoomen weiterhin mit Strassen und Stadtstruktur</div>
                    <div>&#8226; NEU: Ortsnamen der Hintergrundkarte auf halbe Groesse - sie treten hinter die eigenen Regions- und Vereinsnamen zurueck</div>
                    <div class="font-bold text-slate-400">v0.8.137 - 02.09.2026</div>
                    <div>&#8226; FIX: Der Kartenhintergrund war quer ueber jede Kachel mit API KEY REQUIRED bestempelt - der bisherige Anbieter verlangt inzwischen einen Schluessel. Neue Quelle braucht weder Schluessel noch Referer</div>
                    <div>&#8226; NEU: Ortsnamen liegen wieder ueber den Regionsflaechen statt darunter, weil die neue Quelle die Beschriftung als eigene Ebene liefert</div>
                    <div class="font-bold text-slate-400">v0.8.136 - 02.09.2026</div>
                    <div>&#8226; NEU: Verbandspokalsiege werden dauerhaft gezaehlt statt nur ueber die letzten 50 Saisons - im Steckbrief-Chip und als Rekordzeile mit Verband und Titeln in Folge</div>
                    <div>&#8226; NEU: Ligafilter auf der Karte - nur die Vereine einer bestimmten Staffel anzeigen, nach Ebene gruppiert. Der Ebenen-Bereich war dafuer zu grob</div>
                    <div>&#8226; FIX: Beim Schmalziehen des Fensters passte sich nur die Reiterleiste an, die Namensspalte der Tabelle behielt die alte Entscheidung</div>
                    <div class="font-bold text-slate-400">v0.8.135 - 01.09.2026</div>
                    <div>&#8226; FIX: Eine geloeschte Saison blieb in ewiger Tabelle, Meisterchronik, Relegationsbilanz und Pokalsummen stehen - wer sie neu spielte, bekam sie doppelt gezaehlt. Sie wird jetzt sauber herausgerechnet</div>
                    <div>&#8226; FIX: Beim Loeschen behielten die 16 Amateurpokal-Aufsteiger ihre neue Liga statt ligalos zu werden, und der Amateurpokal wurde nicht aus dem Snapshot zurueckgeholt</div>
                    <div>&#8226; NEU: Rekorde behalten eine geloeschte Saison - ein Hoechstwert laesst sich nicht zuruecknehmen. Der Hinweis erscheint im Loeschdialog und in den Rekordansichten, aber nur wenn wirklich eine Saison geloescht wurde</div>
                    <div class="font-bold text-slate-400">v0.8.134 - 01.09.2026</div>
                    <div>&#8226; FIX: Die Tab-Sperre gehoerte dem zuerst geoeffneten Tab statt dem, in dem gespielt wird - dadurch schwieg der Auto-Save genau fuer das laufende Spiel. Jetzt uebernimmt der Tab die Sperre, sobald darin geklickt oder getippt wird</div>
                    <div>&#8226; NEU: Auto-Save traegt die Kennung seines Spielstands und wird nicht mehr in einen fremden Stand zurueckgeladen</div>
                    <div class="font-bold text-slate-400">v0.8.133 - 01.09.2026</div>
                    <div>&#8226; NEU: Speicher-Diagnose unter ... - zeigt, ob im Langzeit-Archiv Daten aus mehreren Spielstaenden liegen, mit widerspruechlichen Meistern als Beweis</div>
                    <div class="font-bold text-slate-400">v0.8.132 - 31.08.2026</div>
                    <div>&#8226; NEU: Jeder Spielstand bekommt eine eigene Kennung. Alles aus dem Langzeit-Archiv wird danach gefiltert, damit ein neues Spiel nie die Chronik eines alten anzeigt</div>
                    <div>&#8226; NEU: Tab-Sperre. Laeuft das Spiel schon in einem anderen Tab, geht der zweite in den Nur-Lese-Modus und bietet die Uebernahme an - vorher konnten sich zwei Tabs gegenseitig ueberschreiben</div>
                    <div>&#8226; FIX: Ein neu begonnenes Spiel sah bisher die Meisterlisten, Saisontabellen und Relegationen des vorherigen Spielstands</div>
                    <div>&#8226; NEU: manage-v bricht ab, wenn eine Versionsnummer schon vergeben ist</div>
                    <div class="font-bold text-slate-400">v0.8.131 - 30.08.2026</div>
                    <div>&#8226; NEU: Mehr Abwechslung im Saison-Rueckblick vergangener Jahrzehnte (1949-2009) - alle vier Aera-Register ausgebaut</div>
                    <div>&#8226; NEU (Nachtrag): Mehr Abwechslung im Saison-Rueckblick (moderne Aera) und in der Vereins-Chronik - 67 neue Textzeilen (bereits seit v0.8.130 enthalten)</div>
                    <div class="font-bold text-slate-400">v0.8.130 - 30.08.2026</div>
                    <div>&#8226; NEU: Gemeinsames Tor-Modell fuer Liga und alle Pokale - je tiefer die Spielklasse desto mehr Tore, weil die Defensive schlechter ist (1. Bundesliga 3,2 und Landesliga 4,5 Tore pro Spiel wie in der Realitaet)</div>
                    <div>&#8226; FIX: In der Liga war 4:0 das hoechstmoegliche Ergebnis ueberhaupt, die Torzahl wurde gleichverteilt aus 1 bis 4 gezogen. Jetzt entscheiden Klassenunterschied und Wahrscheinlichkeit gemeinsam</div>
                    <div>&#8226; NEU: Remis-Korrektur in der Liga, damit die Unentschieden-Quote trotz deutlich mehr Toren realistisch bleibt. Meisterpunkte und Heimsiegquote bleiben unveraendert</div>
                    <div>&#8226; NEU: Die letzten drei Versions-Snapshots bleiben jetzt im Projekt liegen statt nur einer</div>
                    <div class="font-bold text-slate-400">v0.8.129 - 30.08.2026</div>
                    <div>&#8226; NEU: Deutlich mehr Text-Abwechslung – Kontext-Schlagzeilen, Vorschau, Pressestimmen, Serien-Texte und Pokal-Schlagzeilen kraeftig ausgebaut (883 statt 564 Zeilen)</div>
                    <div class="font-bold text-slate-400">v0.8.128 - 30.08.2026</div>
                    <div>&#8226; NEU: Vereinsrekorde aus Pokalspielen - hoechster Sieg, hoechste Niederlage und torreichstes Spiel mit Saison und Wettbewerb. Fuer die ligalosen Vereine sind das ueberhaupt die einzigen Ergebnisse</div>
                    <div>&#8226; FIX: Pokalergebnisse waren bei 9 Toren hart gedeckelt, deshalb stand nach 500 Saisons ueberall 9:0 als Rekord. Der Deckel ist raus, die Wahrscheinlichkeit begrenzt von selbst - 13:0 in 120 Testsaisons</div>
                    <div class="font-bold text-slate-400">v0.8.127 - 30.08.2026</div>
                    <div>&#8226; NEU: Ewige Pokaltabelle und Siegerliste sind jetzt wirklich ewig - Summen und Sieger werden dauerhaft archiviert statt aus dem 50-Saisons-Fenster gerechnet</div>
                    <div>&#8226; NEU: Pokalsieger-Chronik ungekappt in IndexedDB, wie schon bei den Liga-Meistern</div>
                    <div>&#8226; NEU: Bestehende Spielstaende uebernehmen einmalig, was das History-Fenster noch hergibt - aeltere Pokalsaisons wurden nie gespeichert und fehlen dauerhaft</div>
                    <div class="font-bold text-slate-400">v0.8.126 - 30.08.2026</div>
                    <div>&#8226; NEU: Rekorde-Reiter im DFB-Pokal - hoechster Sieg, torreichstes Spiel, groesste Ueberraschung nach Ligaebenen, tiefstklassiger Finalist, Titel in Folge, torreichste Saison, meiste Elfmeterschiessen</div>
                    <div>&#8226; NEU: Rekorde-Reiter im Amateurpokal mit Rekordaufsteiger und laengster Durststrecke (Ebenen-Rekorde entfallen, dort sind alle Teilnehmer ligalos)</div>
                    <div>&#8226; NEU: Im Vereinsfenster weiteste Pokalrunde je Wettbewerb, Aufstiege aus dem Amateurpokal und laengste Durststrecke</div>
                    <div>&#8226; NEU: Pokalrekorde rueckwirkend - Spiele aus dem History-Fenster bis zu 50 Saisons, DFB-Titelserien aus der historischen Siegerliste ab 1935</div>
                    <div class="font-bold text-slate-400">v0.8.125 - 30.08.2026</div>
                    <div>&#8226; NEU: Vereinsrekorde als eigenes Fenster im Steckbrief - Saison, Einzelspiele, Serien, Pokal</div>
                    <div>&#8226; NEU: Liga-Reiter Rekorde - Meisterpunkte, groesster Vorsprung, laengste Meisterserie, torreichste Saison, hoechster Sieg</div>
                    <div>&#8226; NEU: Saisonrekorde werden einmalig rueckwirkend aus dem Saisonarchiv gefuellt, inklusive der historischen Abschlusstabellen</div>
                    <div class="font-bold text-slate-400">v0.8.124 - 29.08.2026</div>
                    <div>&#8226; FIX: Ligatabellen blieben leer - ein aus game_data geloeschter Verein (Rot-Weiss-Darmstadt-Dublette) riss ueber findTarget den kompletten calcZones-Lauf mit</div>
                    <div>&#8226; FIX: Altstaende heilen sich beim Laden selbst - Vereine ohne game_data-Eintrag werden entfernt und im Debug-Log vermerkt</div>
                    <div class="font-bold text-slate-400">v0.8.123 - 29.08.2026</div>
                    <div>&#8226; NEU: HD-Wappen fuer VfR Frankenthal, SG Lebach-Landsweiler und TSC Zweibruecken</div>
                    <div>&#8226; FIX: kein Wappen mehr unter 135px effektiver Aufloesung</div>
                    <div class="font-bold text-slate-400">v0.8.122 - 29.08.2026</div>
                    <div>&#8226; NEU: HD-Wappen fuer Trippstadt, Scherpenberg, Perl-Besch, SSV Sand, FC Coburg und Goeppinger SV</div>
                    <div>&#8226; FIX: kein Wappen mehr unter 90px effektiver Aufloesung</div>
                    <div class="font-bold text-slate-400">v0.8.121 - 28.08.2026</div>
                    <div>&#8226; FIX: VB Zweibruecken trug das Wappen des TSC Zweibruecken - jetzt das eigene</div>
                    <div>&#8226; NEU: DJK Sportfreunde Bad Homburg spielt in der Verbandsliga Hessen Sued</div>
                    <div>&#8226; FIX: Eintracht Wald-Michelbach ist ligalos - der Verein hat den Spielbetrieb eingestellt</div>
                    <div class="font-bold text-slate-400">v0.8.120 - 28.08.2026</div>
                    <div>&#8226; FIX: Rot-Weiss Darmstadt war doppelt angelegt (Hessenliga und Verbandsliga) - der falsche Hessenliga-Eintrag ist raus</div>
                    <div>&#8226; NEU: FSV Rot-Weiss Wolfhagen rueckt aus den Ligalosen in die Hessenliga nach</div>
                    <div>&#8226; FIX: Karte kennt die umbenannten Spielgemeinschaften wieder</div>
                    <div class="font-bold text-slate-400">v0.8.119 - 28.08.2026</div>
                    <div>&#8226; NEU: Rund 70 Wappen in HD aus eigener Sammlung, Wikipedia und Vereinsseiten - grobe Wappen von 57 auf 5</div>
                    <div>&#8226; NEU: Weisses Backing mit duenner Linie macht dunkle Wappen im Dunkelmodus lesbar (Alfbachtal, Ruebenach, BFC Preussen)</div>
                    <div>&#8226; FIX: Fuenf Spielgemeinschaften richtig benannt, mit Kurznamen fuer schmale Spalten</div>
                    <div>&#8226; FIX: Nieder-Olm aus einem Foto freigestellt, Boppard gerade gedreht</div>
                    <div class="font-bold text-slate-400">v0.8.118 - 26.08.2026</div>
                    <div>&#8226; NEU: SV Furpach in HD - 61 auf 482 px</div>
                    <div>&#8226; NEU: Wappen-Uebersicht sortiert die verbliebenen nach Qualitaet und findet Dubletten</div>
                    <div>&#8226; NEU: Suchmaske baut fertige Google-Bilder-Abfragen, Ernte-Werkzeug liest gesammelte Bilder und Links ein</div>
                    <div>&#8226; FIX: Pruefseite zeigt helle Wappen auf dunklem Grund und nimmt beliebige Quellen an</div>
                    <div class="font-bold text-slate-400">v0.8.117 - 25.08.2026</div>
                    <div>&#8226; NEU: Neun Wappen ueber Vereinsseiten und Wikidata gefunden - Knittelsheim, Zeilsheim, Bretzenheim, Queichhambach, Wiedbachtal, Kladow, Frankenthal</div>
                    <div>&#8226; FIX: FSG Schiffweiler heisst seit der Fusion 2020 FSG 08 Schiffweiler-Landsweiler</div>
                    <div>&#8226; FIX: Pruefseite stellt helle Wappen auf dunklen Grund - weisse Logos waren unsichtbar</div>
                    <div class="font-bold text-slate-400">v0.8.116 - 24.08.2026</div>
                    <div>&#8226; NEU: Wolfratshausen, Liria Berlin, Phoenix Bellheim, Mutterstadt und Geinsheim in HD</div>
                    <div>&#8226; FIX: Download-Cache der Wappensuche wird nicht mehr mitversioniert</div>
                    <div class="font-bold text-slate-400">v0.8.115 - 24.08.2026</div>
                    <div>&#8226; NEU: Wappen-Suche ueber die Wikipedia-API - Artikeltitel sind die vollen Vereinsnamen, 13 Treffer allein ueber den exakten Titel</div>
                    <div>&#8226; FIX: Ortsartikel liefern Gemeindewappen und Lagekarten statt Vereinswappen - werden am Dateinamen erkannt</div>
                    <div class="font-bold text-slate-400">v0.8.114 - 24.08.2026</div>
                    <div>&#8226; NEU: TSV 1860 Muenchen traegt das Wappen der Fussballabteilung von 2026</div>
                    <div>&#8226; NEU: VfL Wolfsburg, Wuppertaler SV, Wormatia Worms, Wuerzburger Kickers, Curslack-Neuengamme und Wiedenbrueck in HD - alle 146 Profivereine versorgt</div>
                    <div>&#8226; NEU: Pruefseite kann beliebige Quellen vorlegen, nicht nur das FM-Paket</div>
                    <div class="font-bold text-slate-400">v0.8.113 - 24.08.2026</div>
                    <div>&#8226; NEU: SC Wiedenbrueck in HD - FM fuehrt ihn nur als Reserve, Paar handgesetzt</div>
                    <div>&#8226; FIX: Nur noch 6 von 146 Profivereinen ohne HD-Wappen</div>
                    <div class="font-bold text-slate-400">v0.8.112 - 24.08.2026</div>
                    <div>&#8226; NEU: Lueneburger SK Hansa in HD - LSK Hansa nach vier Ablehnungen gefunden</div>
                    <div>&#8226; FIX: 17 weitere Fehlzuordnungen dokumentiert, Einkaufsliste auf 91 Vereine</div>
                    <div class="font-bold text-slate-400">v0.8.111 - 24.08.2026</div>
                    <div>&#8226; NEU: Wortanfang-Vergleich findet Wappen ohne gemeinsames Namenstoken - Buntentor, BFC Preussen, Verlautenheide, Inter Berlin</div>
                    <div>&#8226; FIX: Quantisierung uebersah weiche Kanten - 68 Wappen nachgezogen, Ordner knapp 1 MB kleiner</div>
                    <div class="font-bold text-slate-400">v0.8.110 - 24.08.2026</div>
                    <div>&#8226; FIX: TBS Pinneberg und Tuerk-Birlikspor Pinneberg waren derselbe Verein - Doppeleintrag entfernt</div>
                    <div>&#8226; FIX: Ligalose Geistervereine aus Altspielstaenden werden beim Laden entfernt</div>
                    <div class="font-bold text-slate-400">v0.8.109 - 23.08.2026</div>
                    <div>&#8226; NEU: Handgesetzte FM-Paare fuer Faelle, die keine Regel loesen kann</div>
                    <div>&#8226; FIX: Exakter Vereinsname schlaegt den nackten Ortsnamen - TBS Pinneberg statt Pinneberg</div>
                    <div class="font-bold text-slate-400">v0.8.108 - 23.08.2026</div>
                    <div>&#8226; NEU: Abgleich legt nach einer Ablehnung den naechsten FM-Kandidaten vor statt aufzugeben</div>
                    <div>&#8226; FIX: 15 weitere Fehlzuordnungen dokumentiert und gesperrt</div>
                    <div class="font-bold text-slate-400">v0.8.107 - 23.08.2026</div>
                    <div>&#8226; NEU: Karlsruher SC, Bonner SC, Hanauer FC, FSV Frankfurt und International Leipzig in HD</div>
                    <div>&#8226; FIX: Wortformen wie Karlsruher gegen Karlsruhe trafen sich im Abgleich nicht</div>
                    <div>&#8226; FIX: Qualitaetsmessung hielt flaechige Schriftzug-Logos faelschlich fuer hochskaliert</div>
                    <div class="font-bold text-slate-400">v0.8.106 - 23.08.2026</div>
                    <div>&#8226; NEU: Hamburger Turnerschaft, Gebenbach, Schwaebisch Hall und weitere Wappen in HD</div>
                    <div>&#8226; FIX: Nicht-Auswahl in der Wappenpruefung wird protokolliert und gesperrt</div>
                    <div class="font-bold text-slate-400">v0.8.105 - 23.08.2026</div>
                    <div>&#8226; NEU: Bayern, HSV, 1. FCK, Union, Darmstadt, Holstein Kiel und 38 weitere Wappen in HD</div>
                    <div>&#8226; FIX: FM-Zuordnung - Spitzenvereine stehen dort unter dem nackten Ortsnamen</div>
                    <div class="font-bold text-slate-400">v0.8.104 - 23.08.2026</div>
                    <div>&#8226; FIX: 98 abgetrennte Waben-Reste an den Nachbarn mit der laengsten gemeinsamen Grenze angeschlossen - Festland-Exklaven von 53 auf 21</div>
                    <div>&#8226; NEU: Inseln werden daran erkannt dass sie keinen Landnachbarn haben (Fehmarn, Sylt, Helgoland bleiben unangetastet)</div>
                    <div>&#8226; NEU: Exklaven ueber 25 km2 werden nur gemeldet - sie sind durch Wasser oder fremdes Gebiet getrennt und damit echt</div>
                    <div class="font-bold text-slate-400">v0.8.103 - 23.08.2026</div>
                    <div>&#8226; NEU: Brandenburg mit Gemeindegrenzen in fuenf Kreisen - Luebbener Suedkeil und die gerade Kante bei Cottbus sind weg</div>
                    <div>&#8226; NEU: Osthessen (Hersfeld-Rotenburg, Fulda) auf Gemeindegrenzen - Diagonalstrich zwischen Steinbach und Eiterfeld beseitigt</div>
                    <div>&#8226; NEU: Hamm wird nach seinen sieben Stadtbezirken geteilt statt nach dem Raster</div>
                    <div>&#8226; FIX: Soest gibt Lippetal an Ahlen und Moehnesee an Neheim ab, Bitterfeld-Wolfen den Osten an Dessau</div>
                    <div class="font-bold text-slate-400">v0.8.102 - 22.08.2026</div>
                    <div>&#8226; NEU: Wabengrenzen folgen in ausgewaehlten Kreisen echten Gemeindegrenzen statt der 1-km-Rasterkante (Westfalen, Sachsen-Anhalt, Hessen)</div>
                    <div>&#8226; FIX: Abgeschnuerte Insel der Dessauer Wabe bei Genthin beseitigt</div>
                    <div>&#8226; FIX: Oestlicher Hochsauerland-Riegel auf Neheim und Paderborn verteilt statt als langer Arm an Soest</div>
                    <div class="font-bold text-slate-400">v0.8.101 - 22.08.2026</div>
                    <div>&#8226; FIX: Archivierte Saisons unterhalb der 3. Liga zeigen wieder Auf-/Abstiegsmarkierungen mit echtem Zielstaffel-Namen</div>
                    <div>&#8226; FIX: Liga-Navleiste im Archiv nennt die echten Nachbarstaffeln (UP/DOWN) statt dreimal 'tiefere Liga'</div>
                    <div>&#8226; NEU: Bodenligen zeigen im Archiv den Amateurpokal als Weg nach unten</div>
                    <div class="font-bold text-slate-400">v0.8.100 - 15.08.2026</div>
                    <div>&#8226; NEU: 14 weitere Vereinswappen in hoher Aufloesung - insgesamt 944 von 1254 Vereinen</div>
                    <div>&#8226; Technik: Das FM-Logopaket ist damit vollstaendig ausgewertet - fuer die verbliebenen 150 Vereine liefert es entweder nichts oder das Wappen eines fremden Vereins</div>
                    <div class="font-bold text-slate-400">v0.8.99 - 15.08.2026</div>
                    <div>&#8226; NEU: 118 weitere Vereinswappen in hoher Aufloesung - insgesamt haben jetzt 931 von 1254 Vereinen ein scharfes Wappen</div>
                    <div>&#8226; NEU: Ein zweiter Abgleich fand 155 Vereine, die im FM-Paket nur unter ihrem Ortsnamen gefuehrt werden und deshalb zuvor unentdeckt blieben</div>
                    <div class="font-bold text-slate-400">v0.8.98 - 15.08.2026</div>
                    <div>&#8226; Technik: Alle Vereinswappen wurden auf eine 256-Farben-Palette gebracht - die Datei ist dadurch etwa 40 Prozent kleiner, ohne sichtbaren Unterschied</div>
                    <div class="font-bold text-slate-400">v0.8.97 - 14.08.2026</div>
                    <div>&#8226; NEU: 233 weitere Vereinswappen in hoher Aufloesung - insgesamt haben jetzt 824 statt 479 Vereine ein scharfes Wappen</div>
                    <div>&#8226; FIX: Reserve-Mannschaften tragen jetzt immer dasselbe Wappen wie ihre erste Mannschaft - das wich zuvor bei 35 von 80 Vereinen ab</div>
                    <div class="font-bold text-slate-400">v0.8.96 - 14.08.2026</div>
                    <div>&#8226; Technik: Alte Programmversionen werden nicht mehr im Projektordner aufbewahrt - die Versionsgeschichte auf GitHub haelt jede Fassung ohnehin vor</div>
                    <div class="font-bold text-slate-400">v0.8.95 - 14.08.2026</div>
                    <div>&#8226; NEU: Die Wappen von 28 Profivereinen liegen jetzt in hoher Aufloesung vor - darunter Borussia Dortmund, Bayer Leverkusen, Borussia Moenchengladbach und der VfB Stuttgart</div>
                    <div>&#8226; NEU: Von 52 Vereinen aus Liga 1 bis 3 haben jetzt 35 statt 7 ein scharfes Wappen</div>
                    <div class="font-bold text-slate-400">v0.8.94 - 13.08.2026</div>
                    <div>&#8226; NEU: 83 Vereinswappen wurden durch hochaufloesende Versionen ersetzt - darunter etliche, bei denen bisher das Wappen eines fremden Vereins hinterlegt war</div>
                    <div>&#8226; NEU: Die ersetzten Wappen haben jetzt im Schnitt 237 statt unter 90 Bildpunkten effektiver Aufloesung</div>
                    <div class="font-bold text-slate-400">v0.8.93 - 11.08.2026</div>
                    <div>&#8226; FIX: FC Ehekirchen, SV Schwandorf-Ettmannsdorf, SG Marpingen-Urexweiler und Klub Kosova spielen jetzt in der Staffel, in der sie auch liegen - Ehekirchen war 109 km von seiner Staffel entfernt</div>
                    <div>&#8226; FIX: VfB Linz und SV Ellingen gehoeren zum Bezirk Rheinland Mitte statt Ost - ihre Heimatangabe widersprach ihrer Liga und ihrer Lage</div>
                    <div class="font-bold text-slate-400">v0.8.92 - 10.08.2026</div>
                    <div>&#8226; FIX: Die Vereinspunkte auf der Karte zeigen jetzt wirklich den gewaehlten Stand - Farbe und Groesse blieben bisher in beiden Ansichten gleich</div>
                    <div>&#8226; FIX: Das Berliner Gebiet um Hohen Neuendorf umfasst nur noch die gleichnamige Ortschaft und nicht mehr Bergfelde, Borgsdorf und Stolpe</div>
                    <div class="font-bold text-slate-400">v0.8.91 - 10.08.2026</div>
                    <div>&#8226; FIX: Ein Verein ohne Heimatstaffel bekommt sie jetzt aus seiner eigenen Regionen-Kette statt aus der Liga, in der er zufaellig gelandet ist - dadurch entstehen deutlich weniger Insel-Staffeln</div>
                    <div>&#8226; FIX: Das bayerische Gebiet um Illertissen umfasst nur noch die Gemarkung des Ortes und nicht mehr die eingemeindeten Ortsteile</div>
                    <div class="font-bold text-slate-400">v0.8.90 - 10.08.2026</div>
                    <div>&#8226; FIX: SpVgg Lam, TuS Geretsried und FC Rastpfuhl spielen jetzt in der Staffel, in der sie auch geografisch liegen - Lam stand im Bayerischen Wald und spielte 250 km entfernt</div>
                    <div>&#8226; Technik: die veraltete Zentroid-Tabelle wurde entfernt, die Staffel-Balancierung misst seit v0.8.86 die echten Schwerpunkte</div>
                    <div class="font-bold text-slate-400">v0.8.89 - 10.08.2026</div>
                    <div>&#8226; FIX: Landesliga Bayern Mitte und Suedost haben jetzt dasselbe Band wie ihre Schwesterstaffel Suedwest - die drei Staffeln sind bauartbedingt immer gleich gross</div>
                    <div class="font-bold text-slate-400">v0.8.88 - 09.08.2026</div>
                    <div>&#8226; FIX: Sachsenliga hat jetzt das Band 10-15 statt 10-13 - sie lag in fast jeder Saison darueber</div>
                    <div>&#8226; FIX: Landesliga Bayern Suedwest hat jetzt das Band 8-13 und liegt damit gleichauf mit ihren Schwesterstaffeln Mitte und Suedost</div>
                    <div class="font-bold text-slate-400">v0.8.87 - 09.08.2026</div>
                    <div>&#8226; FIX: Ein gesperrter Reserve-Meister laesst seinen Aufstiegsplatz nicht mehr verfallen - der Naechstplatzierte rueckt nach</div>
                    <div>&#8226; FIX: 2. Bundesliga und 3. Liga behalten zuverlaessig ihre Groesse von 18 und 20 Vereinen</div>
                    <div class="font-bold text-slate-400">v0.8.86 - 09.08.2026</div>
                    <div>&#8226; NEU: Vereine behalten ihre Staffel ueber Jahre - bisher wurde jede Geschwistergruppe zu jedem Saisonwechsel komplett neu zusammengewuerfelt</div>
                    <div>&#8226; NEU: Ausgeglichen wird nur so viel wie noetig, alle Staffeln einer Gruppe sind exakt gleich gross - geht es nicht auf, wandert der Rest reihum</div>
                    <div>&#8226; NEU: Wer drei Saisons in Folge fremd spielt, bekommt dort seine neue Heimat und kehrt nach Jahren in anderen Ligen genau dorthin zurueck</div>
                    <div>&#8226; FIX: Loecher in den Staffelflaechen von 28 auf 5 gesunken, weil Vereine nicht mehr quer durch die Region geschoben werden</div>
                    <div class="font-bold text-slate-400">v0.8.85 - 09.08.2026</div>
                    <div>&#8226; FIX: Die beiden NOFV-Oberligen hatten je 18 Vereine statt der seit der Fuenftklassigkeit ueblichen 16 - vier Vereine standen dort, obwohl die Quelldatei sie ausserhalb der Pyramide fuehrt</div>
                    <div>&#8226; NEU: CFC Hertha 06, Doberaner FC, FSV Saxonia Tangermuende und SSV 80 Gardelegen spielen jetzt im Amateurpokal, dessen Feld damit auf 265 waechst</div>
                    <div class="font-bold text-slate-400">v0.8.84 - 09.08.2026</div>
                    <div>&#8226; FIX: Der Tausch von Lindenthal-Hohenlind war nur beim Heimatgebiet ausgeglichen, nicht bei der Liga - dadurch stand Mittelrhein 13 zu 11. Partner ist jetzt FC Pesch aus derselben Ligastufe, damit bleibt es bei 12 zu 12</div>
                    <div class="font-bold text-slate-400">v0.8.83 - 09.08.2026</div>
                    <div>&#8226; FIX: Die Heimatstaffel der Berliner Vereine ging bei jedem Neuladen verloren - danach wurden sie beim naechsten Auf- oder Abstieg neu auf die duennere Staffel verteilt, statt in ihre Staffel zurueckzukehren</div>
                    <div class="font-bold text-slate-400">v0.8.82 - 09.08.2026</div>
                    <div>&#8226; FIX: Vier Vereine lagen als Insel mitten im Gebiet einer fremden Staffel - Suederelbe tauscht mit Barmbek-Uhlenhorst, Wattenscheid mit Schalke, Lindenthal-Hohenlind mit Frechen</div>
                    <div>&#8226; FIX: Lindenthal-Hohenlind spielt als einziger davon IN einer Staffel und wechselt deshalb auch die Liga - die uebrigen spielen ueberregional, dort aendert sich nur das Heimatgebiet</div>
                    <div class="font-bold text-slate-400">v0.8.81 - 08.08.2026</div>
                    <div>&#8226; FIX: Die letzten Haarstriche in den Staffelflaechen sind weg - die Schwelle wird jetzt ueberall metrisch gemessen statt in Grad, sonst blieben je nach Ausrichtung Reste stehen</div>
                    <div class="font-bold text-slate-400">v0.8.80 - 08.08.2026</div>
                    <div>&#8226; FIX: Die Karte zeichnete Haarstriche mitten in die Staffelflaechen - 2409 Polygone waren es, 2165 davon schmaler als 166 Meter und damit reine Rechenspuren der Vereinfachung</div>
                    <div>&#8226; FIX: Filter greift jetzt an allen drei Stellen (Waben, statische Regionsflaechen, Laufzeit-Vereinigung) mit derselben Schwelle, sonst erzeugt eine wieder, was die andere verwirft</div>
                    <div>&#8226; NEU: Kartendaten dadurch 7 Prozent kleiner</div>
                    <div class="font-bold text-slate-400">v0.8.79 - 08.08.2026</div>
                    <div>&#8226; FIX: Ludwigsfelder FC und FSV 63 Luckenwalde waren vertauscht - Ludwigsfelde liegt noerdlicher, stand aber in der Sued-Staffel</div>
                    <div>&#8226; FIX: Rund um Pinneberg zeichnete die Karte Narben - 16 Ringe im Bestand umschlossen null Flaeche und hinterliessen Haarstriche</div>
                    <div>&#8226; FIX: Die Grenzen-Ebene fuehrte Schleswig-Holstein und Hamburg zu grob (17 Stuetzpunkte rund um Hamburg), dadurch schnitten Zacken quer durch das Stadtgebiet</div>
                    <div class="font-bold text-slate-400">v0.8.78 - 08.08.2026</div>
                    <div>&#8226; NEU: Karten-Haekchen 'Waben' legt die Voronoi-Zelle jedes Vereins offen - der Tooltip nennt Verein und Staffel, damit zeigt eine Insel sofort ihren Verursacher</div>
                    <div>&#8226; FIX: Die Karte fuehrte 15 Vereine in der falschen Region - u.a. Preussen Muenster, Paderborn, Verl und Roedinghausen als Suedwestfalen statt Muensterland/OWL, dazu die drei Kieler und Wegberg-Beeck</div>
                    <div>&#8226; FIX: Steinbach lag gleichzeitig in Hessen Nord, Mitte und Sued, die Hamburger Turnerschaft in beiden Hamburger Staffeln - solche Doppelzuordnungen kann es jetzt nicht mehr geben, weil die Karte ihre Regionen aus game_data statt aus einer alten Excel-Ableitung nimmt</div>
                    <div class="font-bold text-slate-400">v0.8.77 - 07.08.2026</div>
                    <div>&#8226; NEU: Ligen, deren Staffeleinteilung real ab 2026/27 abweicht, tragen einen Hinweis - Niederrhein teilt dann West/Ost statt Nord/Sued, im Suedwesten wechseln einzelne Vereine den Fussballkreis</div>
                    <div>&#8226; NEU: Der Steckbrief betroffener Vereine zeigt denselben Hinweis kurz hinter den Regionen. Grund ist beide Male die bessere Logistik - die Simulation bleibt bewusst beim Stand 2025/26</div>
                    <div class="font-bold text-slate-400">v0.8.76 - 07.08.2026</div>
                    <div>&#8226; NEU: Steckbrief zeigt Amateurpokal- und Ligasaisons in EINER chronologischen Historie - die Pokaljahre fuellen genau die Luecken, die der Ligabetrieb liess</div>
                    <div>&#8226; NEU: Der Weg aus der Pyramide in den Amateurpokal zaehlt als Abstieg, die Rueckkehr als Aufstieg</div>
                    <div>&#8226; FIX: Die laufende Saison rutschte in langen Karrieren ans Ende der Historie - dadurch waren auch die Auf- und Abstiegs-Badges an beiden Enden falsch berechnet</div>
                    <div class="font-bold text-slate-400">v0.8.75 - 06.08.2026</div>
                    <div>&#8226; FIX: Verbandsliga Wuerttemberg lag dauerhaft ueber ihrer Ligagroesse - Band auf 9-15 korrigiert (Ziel 14 statt 11, naeher an den realen 16 Vereinen)</div>
                    <div class="font-bold text-slate-400">v0.8.74 - 05.08.2026</div>
                    <div>&#8226; FIX: Landesliga Berlin Staffel 1+2 sprengten dauerhaft ihre Ligagröße - Band auf 11-16 korrigiert</div>
                    <div>&#8226; NEU: Gemeinsame ewige Tabelle beider Berlin-Staffeln</div>
                    <div class="font-bold text-slate-400">v0.8.73 - 05.08.2026</div>
                    <div>&#8226; FIX: Vereine stiegen aus der vorletzten statt aus der untersten Liga in den Amateurpokal ab - ein gerade durchgereichter Absteiger brachte seinen Rang aus der hoeheren Liga mit und flog im selben Sommer wieder raus (58 Prozent aller Abgaenge)</div>
                    <div>&#8226; FIX: Bodenligen zeigen jetzt ihre Abstiegszone - ab dem Sechzehntelfinale steht fest, wer den Amateurpokal-Aufsteiger ersetzt</div>
                    <div class="font-bold text-slate-400">v0.8.72 - 04.08.2026</div>
                    <div>&#8226; FIX: Steckbrief zeigte die Liga vom Sim-Start statt der laufenden - ligalose Vereine standen dort mit ihrer alten Liga statt im Amateurpokal</div>
                    <div>&#8226; FIX: Kartenpunkte ligaloser Vereine hatten die Farbe ihrer frueheren Liga statt einer neutralen</div>
                    <div class="font-bold text-slate-400">v0.8.71 - 03.08.2026</div>
                    <div>&#8226; NEU: Amateurpokal - bundesweiter K.o. aller 261 ligalosen Vereine (Qualifikation + 9 Runden, Bracket ab 64)</div>
                    <div>&#8226; NEU: Die 16 Sieger des Sechzehntelfinals steigen in die Bodenliga ihrer Region auf - je Aufsteiger verlaesst der Tabellenletzte derselben Liga die Pyramide (1:1, Ligagroessen bleiben gleich)</div>
                    <div>&#8226; NEU: Bodenligen haben damit erstmals Absteiger - Vereine koennen die Pyramide verlassen und sich zurueckkaempfen</div>
                    <div>&#8226; NEU: Ewige Amateurpokal-Tabelle, Siegerliste und Aufsteiger-Uebersicht - das Teilnehmerfeld ersetzt die Liste 'Ligalose Vereine'</div>
                    <div>&#8226; NEU: Ligalose Vereine haben eine eigene Staerke (Basis 30) und stehen im Spielstand - frisch Abgestiegene bleiben 2-4 Saisons Pokalfavorit</div>
                    <div>&#8226; NEU: Chronik-Saetze fuer Amateurpokal-Titel und Rueckkehr in den Ligabetrieb</div>
                    <div>&#8226; NEU: Karte mit zwei Saisonstaenden - Umschalter Sim-Start / Aktuell in der Kartenleiste</div>
                    <div>&#8226; NEU: Staffelflaechen folgen der laufenden Saison - die Geo-Balancierung verschiebt Grenzvereine, die Karte zeigt es jetzt (Vereinswaben werden zur Laufzeit neu gruppiert)</div>
                    <div>&#8226; FIX: Staffelinsel in der Kieler Foerde entfernt - TSV Klausdorf spielt jetzt Landesliga Holstein</div>
                    <div>&#8226; NEU: Stadien fuer 5 weitere Vereine - 1239 von 1264 haben eine Spielstaette</div>
                    <div class="font-bold text-slate-400">v0.8.70 - 02.08.2026</div>
                    <div>&#8226; NEU: 11 weitere Vereine mit Spielstaette - darunter 6 Spielgemeinschaften mit allen ihren Plaetzen</div>
                    <div>&#8226; FIX: nur noch 30 Vereine ohne Stadion, davon 11 ohne jeden europlan-Eintrag - zu Sessionbeginn waren es 517</div>
                    <div class="font-bold text-slate-400">v0.8.69 - 02.08.2026</div>
                    <div>&#8226; NEU: Die vier Bezirke des Suedwestdeutschen Fussballverbands folgen jetzt den Kreisgrenzen statt einer frei gezogenen Linie - jede Staffel ist eine zusammenhaengende Flaeche, die Ausfransungen sind weg</div>
                    <div>&#8226; NEU: Ortsausnahmen fuer Gemeinden, die im Nachbarbezirk spielen - Eisenberg zur Vorderpfalz, Stetten nach Rheinhessen</div>
                    <div>&#8226; FIX: TuS Ruessingen stand in Suedwest Ost, spielt aber in der Westpfalz - damit haengt Westpfalz nicht mehr unter beiden Staffeln</div>
                    <div class="font-bold text-slate-400">v0.8.68 - 02.08.2026</div>
                    <div>&#8226; NEU: Stadionsuche jetzt ueber alle 2036 europlan-Ligen statt 401 - 1222 von 1264 Vereinen haben eine Spielstaette, 179 davon mehrere</div>
                    <div>&#8226; FIX: fuenf falsch verortete Vereine korrigiert, u.a. TSG 1846 Bretzenheim, das auf Bretzenheim an der Nahe stand statt auf Mainz-Bretzenheim</div>
                    <div class="font-bold text-slate-400">v0.8.67 - 02.08.2026</div>
                    <div>&#8226; NEU: 38 weitere Vereine mit Stadion, Ort und Kapazitaet - jetzt 1184 von 1264</div>
                    <div>&#8226; FIX: nur noch 80 Vereine ohne Spielstaette, zu Saisonbeginn waren es 517</div>
                    <div class="font-bold text-slate-400">v0.8.66 - 02.08.2026</div>
                    <div>&#8226; NEU: Spielgemeinschaften zeigen alle ihre Sportstaetten - 29 Vereine mit 72 Plaetzen, weil sich bei einer SG nicht sauber trennen laesst, wer wo spielt</div>
                    <div>&#8226; FIX: 1146 statt 1117 Vereine mit Stadionangaben</div>
                    <div class="font-bold text-slate-400">v0.8.65 - 02.08.2026</div>
                    <div>&#8226; NEU: Steckbrief zeigt Stadionname, Ort und Kapazitaet - 1117 von 1264 Vereinen, 36 davon mit mehreren Plaetzen</div>
                    <div>&#8226; NEU: Stadiondaten aus europlan, Liga-Index vervollstaendigt (401 statt 247 Ligen - Bayern und Regionalliga West fehlten ganz)</div>
                    <div class="font-bold text-slate-400">v0.8.64 - 02.08.2026</div>
                    <div>&#8226; FIX: Karten-Schalter +Eltern/+Kinder/+Geschwister greifen wieder - die Tabellen zeigten noch auf die alten Huellen-IDs</div>
                    <div>&#8226; FIX: doppelte Region Suedwestdeutscher Fussballverband entfernt, Regionsfilter trifft dort jetzt seine Vereine</div>
                    <div class="font-bold text-slate-400">v0.8.63 - 02.08.2026</div>
                    <div>&#8226; NEU: Die Vereinskarte zeigt die Verbandsgebiete jetzt aus amtlichen Kreisgrenzen statt berechneter Huellen</div>
                    <div>&#8226; NEU: Staffelgebiete (Bayern Mitte, Hessen Sued, Hammonia) folgen der Vereinsverteilung - Niedersachsens Bezirke folgen den Kreisen der alten Regierungsbezirke</div>
                    <div>&#8226; NEU: Kreis- und Gemeindegrenzen als eigene Karten-Ebenen mit eigenem Filter</div>
                    <div>&#8226; NEU: Vereinsnamen erscheinen ab Zoomstufe 9, die Punkte wachsen beim Hineinzoomen</div>
                    <div>&#8226; NEU: Stadion-Angaben im Vereins-Steckbrief (Name, Ort, Kapazitaet) fuer 747 Vereine</div>
                    <div>&#8226; FIX: Zahlreiche Vereins-Zuordnungen und Koordinaten korrigiert - von 55 Fehlzuordnungen ist noch eine uebrig</div>
                    <div class="font-bold text-slate-400">v0.8.62 - 01.08.2026</div>
                    <div>&#8226; FIX: Die Kreisgrenzen auf der Karte bleiben im Dark-Theme sichtbar - sie folgen nicht mehr der App-Farbe, weil die Karte immer helle Kacheln hat</div>
                    <div class="font-bold text-slate-400">v0.8.61 - 01.08.2026</div>
                    <div>&#8226; NEU: Amtliche Kreisgrenzen als eigene Karten-Ebene mit eigenem Filter</div>
                    <div>&#8226; NEU: Gemeindegrenzen als eigene Ebene - in den Kreisen, die sich zwei Verbaende teilen, ab Zoomstufe 8</div>
                    <div>&#8226; FIX: Ueberfluessige Hilfspolygone entfernt (historische Laender in Baden-Wuerttemberg, Bocholt-Zipfel, die zwei Hamburg-Enklaven)</div>
                    <div>&#8226; FIX: Regionsebenen 4 und 5 nutzen dieselbe Farbe wie Ebene 3 - Rheinland-Pfalz war die einzige Gegend mit Violett und Dunkelrot</div>
                    <div class="font-bold text-slate-400">v0.8.60 - 01.08.2026</div>
                    <div>&#8226; NEU: Die Vereinskarte zeigt echte Verbandsgrenzen (amtliche Kreisgrenzen) statt berechneter Huellen um die Vereinspunkte</div>
                    <div>&#8226; NEU: Unterregionen ohne reale Grenze (Bayern Suedost, Hammonia, Westpfalz) werden aus der Vereinsverteilung gezeichnet</div>
                    <div>&#8226; FIX: Der Umschalter Saison/Gesamt/Voronoi entfaellt - es gibt nur noch eine Geometrie je Region</div>
                    <div class="font-bold text-slate-400">v0.8.59 - 30.07.2026</div>
                    <div>&#8226; NEU: Zeile des Torschuetzen leuchtet in der Konferenz-Live-Tabelle auf</div>
                    <div>&#8226; NEU: Mini-Wappen in der Live-Tabelle</div>
                    <div>&#8226; FIX: Score-Chip verschwindet mit dem Abpfiff - das Ergebnis zaehlt weiter zur Live-Tabelle, gilt aber nicht mehr als laufend</div>
                    <div class="font-bold text-slate-400">v0.8.58 - 30.07.2026</div>
                    <div>&#8226; NEU: Live-Tabelle im Halbzeit-Modus - Zwischenstaende werden provisorisch eingerechnet, mit Rang-Pfeilen</div>
                    <div>&#8226; NEU: Live-Tabelle als dritte Spalte in der Konferenz, aktualisiert sich mit jedem Tor</div>
                    <div>&#8226; NEU: Farbiges Score-Chip der laufenden Partie am Ende der Namensspalte (gruen fuehrt / gelb unentschieden / rot zurueck), Sp-Diff-Pkt rot solange gespielt wird</div>
                    <div class="font-bold text-slate-400">v0.8.57 - 30.07.2026</div>
                    <div>&#8226; NEU: 100 eigene Pokal-Schlagzeilen in 7 Kategorien (Sensation, Ueberraschung, Elfmeterkrimi, Verlaengerung, Kantersieg, deutlich, knapp)</div>
                    <div>&#8226; NEU: Elfmeter-Texte nennen jetzt auch den regulaeren Spielstand</div>
                    <div class="font-bold text-slate-400">v0.8.56 - 30.07.2026</div>
                    <div>&#8226; NEU: Schlagzeile zur auffaelligsten Partie jeder Pokalrunde - Klassensprung (Amateur wirft Profi raus), Elfmeterkrimi, Verlaengerung</div>
                    <div>&#8226; NEU: Spoiler-Sperre - keine Schlagzeile solange der Endstand noch gestaffelt enthuellt wird</div>
                    <div class="font-bold text-slate-400">v0.8.55 - 11.07.2026</div>
                    <div>&#8226; NEU: CHRONIK-Block im Vereins-Steckbrief - der Spielstand erzählt die Vereinsgeschichte (Status, Titel/Pokal/Aufstiege/Relegation, emergenter Rivale)</div>
                    <div>&#8226; NEU: 78 Sätze REPORTS_CHRONIK in 9 Fakten-Pools</div>
                    <div class="font-bold text-slate-400">v0.8.54 - 11.07.2026</div>
                    <div>&#8226; NEU: Serien-Zeilen unter den Spieltags-Ergebnissen (Siegesserie/ungeschlagen/Niederlagenserie/sieglos, max. 2 pro Liga)</div>
                    <div>&#8226; NEU: 48 Zeilen REPORTS_STREAK</div>
                    <div class="font-bold text-slate-400">v0.8.53 - 11.07.2026</div>
                    <div>&#8226; NEU: Stimmen zum Spiel - zwei Trainer-Zitate unter dem Spiel des Tages (Sieger/Verlierer bzw. beide Remis-Seiten)</div>
                    <div>&#8226; NEU: 120 Zitate REPORTS_PRESS in 10 Kategorien-Pools</div>
                    <div class="font-bold text-slate-400">v0.8.52 - 11.07.2026</div>
                    <div>&#8226; NEU: Saison-Rückblick über der Abschlusstabelle vergangener Saisons (Meister- + Absteiger-Satz)</div>
                    <div>&#8226; NEU: 138 Zeilen REPORTS_SEASON in 5 Ära-Registern (1963 bis heute, inkl. DDR-Archiv)</div>
                    <div class="font-bold text-slate-400">v0.8.51 - 10.07.2026</div>
                    <div>&#8226; NEU: Spiel des Tages mit anlassbezogener Schlagzeile (Derby/Topduell/Abstiegskrimi/Form/Ueberraschung)</div>
                    <div>&#8226; NEU: Vorschau-Anriss statt Begruendungs-Label beim Spiel des Tages</div>
                    <div class="font-bold text-slate-400">v0.8.50 - 10.07.2026</div>
                    <div>&#8226; NEU: Schlagzeilen-Corpus stark erweitert (52 je Kategorie, weniger Wiederholung ueber lange Saisons)</div>
                    <div class="font-bold text-slate-400">v0.8.49 - 10.07.2026</div>
                    <div>&#8226; NEU: Schlagzeile fuer das Spiel des Tages (gewichtete Auswahl: Derby/Tradition/Abstieg/Form/Vorsaison)</div>
                    <div>&#8226; NEU: Vorschau markiert das Spiel des Tages mit Begruendung</div>
                    <div>&#8226; NEU: am Ende des Live-Action-Modus Schlagzeilen zu allen Spielen</div>
                    <div class="font-bold text-slate-400">v0.8.48 - 02.07.2026</div>
                    <div>&#8226; NEU: Echte historische Relegationen 1.BL/2.BL (1981/82-1990/91 & 2008/09-2024/25) in Relegations-Chronik, Bilanz und Steckbrief</div>
                    <div>&#8226; FIX: R-Badge/Relegations-Zone im Archiv beginnt korrekt 1981/82</div>
                    <div class="font-bold text-slate-400">v0.8.47 - 02.07.2026</div>
                    <div>&#8226; NEU: Mobile Tabellen - Vereinsname wird bei enger Spalte automatisch gekuerzt (Stadt bzw. klassisches Kuerzel wie DSC/KSC), voll wenn Platz</div>
                    <div>&#8226;  auch beim manuellen Spalten-Ziehen</div>
                    <div>&#8226; NEU: Kuerzel-Schema - M'Gladbach/K'lautern/Wuppertal, Initialen fuer <Stadt>er SC/SV/FC, Reserve-Teams erben (Bayern II), generische Kuerzel (SV/SC/FC) nie allein</div>
                    <div class="font-bold text-slate-400">v0.8.46 - 02.07.2026</div>
                    <div>&#8226; FIX: Union Berlin zeigt 1951/52-1952/53 korrekt als BSG Motor Oberschoeneweide (statt SG Union)</div>
                    <div>&#8226; NEU: Historische Tschammerpokal-Sieger (Dresdner SC, SK Rapid Wien, First Vienna FC) als klickbare und suchbare Vereine in der DFB-Pokal-Siegerliste</div>
                    <div class="font-bold text-slate-400">v0.8.45 - 02.07.2026</div>
                    <div>&#8226; FIX: 1. FC Magdeburg zeigt in Saisons 1963/64-1964/65 den epochenechten Namen SC Aufbau Magdeburg</div>
                    <div>&#8226; FIX: FC Energie Cottbus als BSG Energie Cottbus (1973/74-1989/90)</div>
                    <div>&#8226; FIX: 1. FC Lok Stendal als BSG Lokomotive Stendal (1950/51-1967/68)</div>
                    <div class="font-bold text-slate-400">v0.8.44 - 02.07.2026</div>
                    <div>&#8226; FIX: In der Suche erscheint jetzt jede historische Namensform eines Vereins (z.B. sowohl BSG Empor Lauter als auch SC Empor Rostock), nicht nur die erste</div>
                    <div class="font-bold text-slate-400">v0.8.43 - 02.07.2026</div>
                    <div>&#8226; FIX: Verein aus der Suche oeffnet jetzt den Steckbrief (vorher passierte bei ligalosen/historischen Vereinen nichts)</div>
                    <div>&#8226; NEU: Historische Vereinsnamen suchbar (z.B. Empor Rostock, Meidericher SV) und Steckbrief fuer ehemalige Vereine</div>
                    <div>&#8226; NEU: FDGB-Pokal-Siegerliste im DDR-Archiv mit Rekordsiegern</div>
                    <div class="font-bold text-slate-400">v0.8.42 - 02.07.2026</div>
                    <div>&#8226; FIX: Fruehe FDGB-Pokalsieger (Waggonbau Dessau, EHW Thale) korrekt ihren Vereinen zugeordnet - P-Abzeichen erscheint jetzt auch fuer diese Saisons</div>
                    <div class="font-bold text-slate-400">v0.8.41 - 02.07.2026</div>
                    <div>&#8226; NEU: FDGB-Pokalsieger als P-Abzeichen im DDR-Archiv (amtierender Pokalsieger je Saison 1949-1991)</div>
                    <div>&#8226; FIX: Chemnitzer FC zeigt epochenechte Namen (SC Motor / FC Karl-Marx-Stadt) in alten DDR-Saisons</div>
                    <div class="font-bold text-slate-400">v0.8.40 - 02.07.2026</div>
                    <div>&#8226; FIX: DDR-Oberliga zeigt epochenechte Vereinsnamen in alten Saisons</div>
                    <div>&#8226;  Nachfolger (Hansa, Carl Zeiss Jena, Rot-Weiss Erfurt, Hallescher FC, FSV Zwickau, Union Berlin, Erzgebirge Aue) erben ihre Fruehhistorie</div>
                    <div>&#8226; FIX: Leipzig-Vereinsgeschichte nach offiziellem 1.-FC-Lok-Stammbaum (Einheit Ost/Rotation/SC Leipzig = Lok-Stamm, SC Lokomotive eingegliedert)</div>
                    <div class="font-bold text-slate-400">v0.8.39 - 01.07.2026</div>
                    <div>&#8226; NEU: DDR-Oberliga jetzt vollstaendig 1949/50-1990/91 (42 Saisons) - fruehe Aera mit historischen Vereinen und epochenechten Namen (SC Dynamo Berlin, FC Berlin, 1. FC Dynamo Dresden)</div>
                    <div>&#8226; NEU: Verbandspokal-Plan-Import (VP-Plan) - strukturierter Verbandspokal statt Zufalls-KO, ladbar als JSON</div>
                    <div>&#8226; FIX: Leipzig-Doppelung im DDR-Archiv (SC Rotation Leipzig war mit SC Lokomotive Leipzig verschmolzen)</div>
                    <div class="font-bold text-slate-400">v0.8.38 - 28.06.2026</div>
                    <div>&#8226; NEU: DDR-Oberliga im Archiv - eigener historischer Track, 30 Saisons (1961/62-1990/91), ewige Tabelle + Meisterliste</div>
                    <div>&#8226; FIX: FC Vorwaerts der Historie dem Nachfolger 1. FC Frankfurt (Oder) zugeordnet (epochenechte Namen Berlin/Frankfurt)</div>
                    <div class="font-bold text-slate-400">v0.8.37 - 27.06.2026</div>
                    <div>&#8226; NEU: Liga-Pyramiden-Navleiste im Saison-Archiv (hoehere/aktuelle/tiefere Liga) wie in der laufenden Ansicht, navigierbar zwischen 1. und 2. Bundesliga</div>
                    <div>&#8226; NEU: Epochenechte Liga-Namen in der Historie - vor 1974 Regionalliga statt 2. Bundesliga, tiefer Amateurliga/Oberliga/Regionalliga/3. Liga je nach Epoche, in Navleiste und Auf-/Abstiegsspalte</div>
                    <div class="font-bold text-slate-400">v0.8.36 - 27.06.2026</div>
                    <div>&#8226; NEU: Saison-Archiv zeigt die Ligapyramiden-Struktur wie die laufende Tabelle - Auf-/Abstieg mit Ziel-Liga (Aufstieg 1. Bundesliga / Abstieg 2. Bundesliga / Relegation), datengetrieben aus dem echten Auf-/Abstieg, auch fuer Nord/Sued-Staffeln</div>
                    <div class="font-bold text-slate-400">v0.8.35 - 27.06.2026</div>
                    <div>&#8226; NEU: DFB-Pokalsieger 1935-2024/25 rueckwirkend in Pokal-Siegerliste & Rekordsieger-Rangliste (Bayern 20x)</div>
                    <div>&#8226; NEU: Tabellen-Badges in der Historie zeigen jetzt den Vorsaison-Status (amtierender Meister/Vize/Auf-/Absteiger/Pokalsieger) wie die laufende Tabelle, statt des Ergebnisses der angezeigten Saison</div>
                    <div class="font-bold text-slate-400">v0.8.34 - 27.06.2026</div>
                    <div>&#8226; NEU: Saison-Archiv zeigt Tabellen-Badges M/V/N/A (Meister/Vize/Auf-/Absteiger) aus echtem Saisonvergleich + Auf-/Abstiegs-/Relegationsfarben statt nur Meisterstern</div>
                    <div>&#8226; NEU: Tote Vereine ihren Nachfolgern zugeordnet (TuS Schloss Neuhaus->SC Paderborn 07, BV 08 Luettringhausen->FC Remscheid, DJK Guetersloh->FC Guetersloh) - ewige Tabelle/Steckbrief erben die Historie, Originalname bleibt in der alten Saison</div>
                    <div class="font-bold text-slate-400">v0.8.33 - 27.06.2026</div>
                    <div>&#8226; FIX: Gegentore/Tordifferenz in allen historischen Saisons korrigiert (unsichtbare Wikipedia-Fuellzeichen hatten Werte verfaelscht)</div>
                    <div>&#8226; NEU: 2. Bundesliga Nord/Sued-Doppelstaffeln 1974/75-1980/81 + 1991/92 (zwei Tabellen, beide Gruppensieger)</div>
                    <div>&#8226; NEU: 2. Bundesliga jetzt komplett 1974/75-2024/25 (51 Saisons), zurueckgezogene Vereine korrekt dargestellt</div>
                    <div class="font-bold text-slate-400">v0.8.32 - 27.06.2026</div>
                    <div>&#8226; NEU: Historische Abschlusstabellen 1963/64-2024/25 fuer 1. & 2. Bundesliga (104 Saisons) in ewiger Tabelle, Titelzaehlung, Meister-Chronik & Saison-Archiv</div>
                    <div>&#8226; NEU: Originale Era-Vereinsnamen (Meidericher SV etc.) und aufgeloeste Altvereine (SG Union Solingen u.a.) je Saison</div>
                    <div class="font-bold text-slate-400">v0.8.31 - 27.06.2026</div>
                    <div>&#8226; NEU: Echte Bundesliga-Historie 1963/64 bis 1986/87 fliesst in ewige Tabelle, Titelzaehlung, Meister-Chronik und Archiv-Saisonansicht ein</div>
                    <div>&#8226; NEU: Historische Vereinsnamen je Saison in der Archiv-Ansicht (z.B. Meidericher SV statt MSV Duisburg, Bayer 05 Uerdingen, SC Tasmania 1900 Berlin)</div>
                    <div>&#8226; FIX: Historische Meistertitel werden in der ewigen Tabelle jetzt korrekt gezaehlt</div>
                    <div class="font-bold text-slate-400">v0.8.30 - 25.06.2026</div>
                    <div>&#8226; PERF: Auch der Saisonwechsel ruckelt nicht mehr - die (groesste) Komprimierung von Historie und Archiv laeuft jetzt im Hintergrund-Thread (Web Worker), der Hauptthread blockiert nur noch ~145ms statt ~2300ms</div>
                    <div>&#8226; TECH: Worker-Komprimierung bit-identisch zu LZString (round-trip-verifiziert), synchroner Fallback fuer Browser ohne Worker-Unterstuetzung</div>
                    <div class="font-bold text-slate-400">v0.8.29 - 25.06.2026</div>
                    <div>&#8226; PERF: Wochen-/Spieltag-Simulation laggt nach langen Multi-Sims nicht mehr - der Spielstand wird pro Spieltag nicht mehr komplett neu komprimiert (Historie + Archiv nur noch beim Saisonwechsel gespeichert). ~14x schneller und konstant, egal wie viele Saisons simuliert wurden</div>
                    <div>&#8226; TECH: getrennte Speicher-Keys fuer laufende Saison vs. Historie/Archiv</div>
                    <div>&#8226;  bestehende Spielstaende werden beim Laden automatisch und verlustfrei migriert</div>
                    <div>&#8226;  Export/Import bleibt eine Datei</div>
                    <div class="font-bold text-slate-400">v0.8.28 - 24.06.2026</div>
                    <div>&#8226; NEU: Multi-Simulation zeigt den Fortschritt Saison fuer Saison (mit aktueller Saison) statt in 5er-Bloecken</div>
                    <div>&#8226; PERF: Multi-Sim konstant schnell - Spielstand wird waehrend des Laufs nicht mehr jede Saison neu komprimiert (Slowdown bei Langzeit-Sims behoben, ~24x</div>
                    <div>&#8226;  582 Saisons in ~45s getestet)</div>
                    <div>&#8226; NEU: Ergebnis-Zusammenfassung am Ende - Saisons, Tempo und Meister der 1. und 2. Bundesliga im Zeitraum (anklickbar)</div>
                    <div class="font-bold text-slate-400">v0.8.27 - 24.06.2026</div>
                    <div>&#8226; NEU: Saison-Auswahl und Zurueckblaettern umfassen ALLE Saisons - historische (ab 1963/64) und alle simulierten, auch ueber 50 zurueck</div>
                    <div>&#8226; NEU: Archivierte Saison zeigt die Abschlusstabelle (Punkte epochenecht: 2-Punkte vor 1995/96), Klick auf Verein -> Steckbrief</div>
                    <div>&#8226; NEU: Saison-Historie im Vereins-Steckbrief vollstaendig statt auf 50 begrenzt - waechst dauerhaft mit</div>
                    <div>&#8226; TECH: volle Abschlusstabellen je Saison/Liga in IndexedDB (Fallback auf lokalen Speicher bei blockiertem IDB)</div>
                    <div class="font-bold text-slate-400">v0.8.26 - 23.06.2026</div>
                    <div>&#8226; NEU: Historische Abschlusstabellen fliessen in die ewige Tabelle und Titelzaehlung ein (Start: 1. Bundesliga 1963/64) - 3-Punkte-normalisiert, historischer Meister bleibt erhalten</div>
                    <div>&#8226;  volle Meister-Chronik in IndexedDB. Weitere Saisons folgen als Daten-Nachtraege</div>
                    <div class="font-bold text-slate-400">v0.8.25 - 23.06.2026</div>
                    <div>&#8226; FIX: Bei blockiertem IndexedDB (z.B. Firefox-Privatmodus) faellt die Chronik-Anzeige sauber auf den lokalen Speicher zurueck - kein Haenger, keine Fehler</div>
                    <div>&#8226; FIX: Langzeit-Simulationen markieren IndexedDB nicht mehr faelschlich als blockiert (Timeout-Race entfernt)</div>
                    <div class="font-bold text-slate-400">v0.8.24 - 23.06.2026</div>
                    <div>&#8226; NEU: Komplette Meister-/Relegations-Chronik in IndexedDB (praktisch unbegrenzt) - Sieger-/Relegations-Ansicht laden die volle Saison-fuer-Saison-Historie, Spielstand bleibt klein und schnell</div>
                    <div>&#8226; NEU: Saison-Historie im Vereins-Steckbrief ist jetzt kompakt seitenweise (12 pro Seite) - Pokal-Verlauf und Testspiele ruecken wieder direkt darunter</div>
                    <div class="font-bold text-slate-400">v0.8.23 - 22.06.2026</div>
                    <div>&#8226; FIX: Sehr lange Sims luden/speicherten langsam, weil die Meister-/Relegations-Chronik unbegrenzt wuchs - jetzt auf die letzten 100 Saisons begrenzt</div>
                    <div>&#8226; WICHTIG: Ewige Tabelle, Titelzahlen und Relegationsbilanz bleiben weiterhin vollstaendig und dauerhaft (nur die Saison-fuer-Saison-Detailliste ist auf 100 begrenzt)</div>
                    <div class="font-bold text-slate-400">v0.8.22 - 22.06.2026</div>
                    <div>&#8226; NEU: Spielstand wird komprimiert gespeichert (ca. 9x kleiner) - die komplette Meister-/Relegations-Chronik bleibt auch ueber viele Jahrhunderte erhalten, ohne den Speicher zu sprengen</div>
                    <div>&#8226; NEU: Alte Spielstaende und Backups laden weiterhin und migrieren automatisch</div>
                    <div>&#8226;  Export bleibt lesbares JSON</div>
                    <div class="font-bold text-slate-400">v0.8.21 - 22.06.2026</div>
                    <div>&#8226; FIX: Spielstand wird bei vollem Speicher nicht mehr geloescht - stattdessen wird die aelteste Archiv-Chronik gekuerzt, Summen (ewige Tabelle/Titel/Relegationsbilanz) bleiben dauerhaft (behebt 'Cache bei jedem Neuladen geleert' auf Mobil/PWA)</div>
                    <div>&#8226; NEU: Relegations-Ansicht zeigt auf dem Handy kurze Vereinsnamen (Stadt/Kurzform, z.B. Bayern, 1860, Union, Hertha)</div>
                    <div class="font-bold text-slate-400">v0.8.20 - 22.06.2026</div>
                    <div>&#8226; FIX: Relegations-Ansicht zeigt Herkunftsligen als kompakte Kuerzel (1. BL, 2. BL, RL ...) - mobil kein Quetschen mehr</div>
                    <div>&#8226; NEU: Vereinsnamen im Ergebnis-Feed (Live/Ergebnisse/Vorschau) anklickbar -> Vereins-Steckbrief</div>
                    <div class="font-bold text-slate-400">v0.8.19 - 22.06.2026</div>
                    <div>&#8226; FIX: Sieger- und Relegations-Ansicht auf dem Handy - Rangliste/Bilanz stapelt jetzt unter die Liste statt die Spalte zu zerquetschen (kein Ueberlappen von Name und Ergebnis mehr)</div>
                    <div class="font-bold text-slate-400">v0.8.18 - 22.06.2026</div>
                    <div>&#8226; NEU: Dauerhaftes Geschichts-Archiv - ewige Tabelle, Titel, Vereins-Karriere und Meister-Chronik bleiben ueber 50 Saisons hinaus vollstaendig erhalten (kein Vergessen bei Jahrhundert-Sims)</div>
                    <div>&#8226; NEU: Relegations-Uebersicht je Liga (Tab) mit Teilnehmern, Herkunftsliga, Siegern pro Saison und All-Time-Bilanz (Teilnahmen/gewonnen/verloren)</div>
                    <div>&#8226; NEU: Relegationsbilanz auch im Vereins-Steckbrief</div>
                    <div>&#8226; FIX: Altspielstaende erhalten ihr Archiv per Backfill aus den letzten 50 Saisons</div>
                    <div class="font-bold text-slate-400">v0.8.17 - 22.06.2026</div>
                    <div>&#8226; NEU: Vereinsliste pro Region - in der Karte ueber Button 'Liste', ausserhalb ueber Region-Chips im Vereins-Steckbrief, sortierbar nach Liga oder Staerke</div>
                    <div>&#8226; NEU: Region-Chips im Steckbrief sind verlinkt</div>
                    <div>&#8226; FIX: Sortierung 'Nach Liga' gruppiert gleichrangige Ligen jetzt korrekt statt sie zu vermischen</div>
                    <div class="font-bold text-slate-400">v0.8.16 - 21.06.2026</div>
                    <div>&#8226; NEU: Uebersicht 'Ligalose Vereine' (261 Vereine ohne Liga, nach Region gruppiert, Sortierung Region/Name) - Eintrag unten in der Liga-Seitenleiste</div>
                    <div class="font-bold text-slate-400">v0.8.15 - 21.06.2026</div>
                    <div>&#8226; NEU: FSG Bous in hochaufgeloester Version</div>
                    <div>&#8226;  SC Oberweikertshofen + SV Ruchheim in HD</div>
                    <div class="font-bold text-slate-400">v0.8.14 - 21.06.2026</div>
                    <div>&#8226; FIX: FSG Bous Wappen entrauscht und hochskaliert (kein HD-Original verfuegbar)</div>
                    <div class="font-bold text-slate-400">v0.8.13 - 21.06.2026</div>
                    <div>&#8226; NEU: 17 Vereinswappen in HD ersetzt (u.a. Inter Tuerkspor Kiel, FC Auggen, Ahrweiler BC, Kaltenkirchen, FV Schwalbach)</div>
                    <div class="font-bold text-slate-400">v0.8.12 - 21.06.2026</div>
                    <div>&#8226; FIX: 65 Vereine auf der Karte entstapelt - praezise Stadion-/Bezirkskoordinaten statt geteiltem Stadtzentrum (Berlin, Hannover, Kaiserslautern u.v.m.)</div>
                    <div class="font-bold text-slate-400">v0.8.11 - 21.06.2026</div>
                    <div>&#8226; FIX: Wappen-Dateien nach Landesverband sortiert (interne Struktur, eine Datei pro Verein)</div>
                    <div class="font-bold text-slate-400">v0.8.10 - 21.06.2026</div>
                    <div>&#8226; FIX: Transparenz/Passform vieler Wappen (Saar 05, Empor, Henstedt, Hoehr, Wissen, Biemenhorst u.a.)</div>
                    <div>&#8226; NEU: TSV Gruenwald offizielles Logo</div>
                    <div>&#8226; FIX: 1. FC 08 Hassloch echtes Wappen statt VfB</div>
                    <div class="font-bold text-slate-400">v0.8.9 - 21.06.2026</div>
                    <div>&#8226; NEU: 182 hochaufloesende Vereinswappen statt verpixelter ~50px-Logos</div>
                    <div>&#8226; FIX: Transparenz/Freistellung vieler Wappen (Box-Hintergrund, Loecher, Fetzen)</div>
                    <div class="font-bold text-slate-400">v0.8.8 - 20.06.2026</div>
                    <div>&#8226; FIX: VfB Merseburg Wappen ohne IMO</div>
                    <div>&#8226; FIX: TSV Berg korrektes Wappen (Wuerttemberg)</div>
                    <div>&#8226; FIX: HSC Hannover korrektes Wappen</div>
                    <div>&#8226; NEU: Wappen Idar-Oberstein/Neubrandenburg/Germania Metternich/Arminia Hannover (hochaufgeloest)</div>
                    <div>&#8226; FIX: Regionalliga Suedwest Logo transparent</div>
                    <div class="font-bold text-slate-400">v0.8.7 - 20.06.2026</div>
                    <div>&#8226; NEU: 5 weitere Vereine auf praezise europlan-Stadionkoordinaten (Trier-Tarforst, Biberach, Alemannia Aachen, Fortuna Duesseldorf I+II)</div>
                    <div class="font-bold text-slate-400">v0.8.6 - 20.06.2026</div>
                    <div>&#8226; FIX: Eintracht Wald-Michelbach auf eigene Koordinate zurueckgesetzt - SG Wald-Michelbach ist ein anderer Verein</div>
                    <div class="font-bold text-slate-400">v0.8.5 - 20.06.2026</div>
                    <div>&#8226; NEU: 39 weitere Vereine auf praezise europlan-Stadionkoordinaten (handkuratiert, Regions-Guard)</div>
                    <div>&#8226;  FIX: FC Bayern II auf FC Bayern Campus statt Allianz-Arena</div>
                    <div>&#8226;  FIX: Hamburger Turnerschaft Gruendungsjahr 1916->1816 + Legienstrasse</div>
                    <div>&#8226;  FIX: Dublette HT 16 Hamburg entfernt (1265->1264 Teams)</div>
                    <div>&#8226;  NEU: Tool apply_manual_coords.cjs</div>
                    <div class="font-bold text-slate-400">v0.8.4 - 19.06.2026</div>
                    <div>&#8226; NEU: 43 Vereine auf praezise europlan-Stadionkoordinaten gehoben (Distanz- + Regions-Guard)</div>
                    <div>&#8226; FIX: Vorderpfalz-Geisterzuordnung in Hilfsdaten (Bad Kreuznach II, Ruessingen, Langenlonsheim, Schopp, TSG Kaiserslautern)</div>
                    <div class="font-bold text-slate-400">v0.8.3 - 19.06.2026</div>
                    <div>&#8226; FIX: Suedwest-Bezirksligen strikt nach offiziellem Bezirk statt Geo-Mischung - jeder Verein in seiner richtigen Staffel</div>
                    <div>&#8226;  Soll-Groessen an Vereinszahl angepasst (Nahe naturgemaess klein, Vorderpfalz voll)</div>
                    <div>&#8226; FIX: Berlin-Landesligen mischen Vereine nicht mehr jede Saison zwischen den Staffeln (feste Heimatstaffel) - saubere ewige Tabelle, Staffeln bleiben dennoch ausgeglichen</div>
                    <div>&#8226; NEU: Tag-Report-Button - findet Vereine, deren Bezirks-Tag nicht zur Liga passt (faengt Nachbar-Region-Fehler die der km-Geo-Check uebersieht)</div>
                    <div>&#8226; FIX: 4 falsche Vereins-Regionen korrigiert (Kaiserslautern/Schopp -> Westpfalz, Langenlonsheim/Bad Kreuznach II -> Nahe)</div>
                    <div class="font-bold text-slate-400">v0.8.2 - 19.06.2026</div>
                    <div>&#8226; FIX: Geo-Routing - Nord/Ost-Reserveteams landen nicht mehr faelschlich in Suedwest-Bezirksligen (Reserve-Cascade Heimat-Boden-Sperre + Reparatur bereits fehlplatzierter)</div>
                    <div>&#8226; FIX: Liga-Logo+Name auf dem Handy nicht mehr verdeckt - Spieltag-Navigation in eigener Zeile (zweizeiliger Header)</div>
                    <div class="font-bold text-slate-400">v0.8.1 - 19.06.2026</div>
                    <div>&#8226; FIX: Liga-Logo im Header wird auf schmalen Screens nicht mehr verdeckt (Name kuerzt per Ellipsis)</div>
                    <div>&#8226; NEU: Geo-Check-Button in Save-Bar - findet fehlgeroutete Vereine (>250km vom Liga-Schwerpunkt) mit Heimat-Liga + JSON-Export</div>
                    <div class="font-bold text-slate-400">v0.8.0 - 19.06.2026</div>
                    <div>&#8226; NEU: Echter Saison-Kalender - Spieltage mit echten Daten (Fr-So-Spanne), Winterpause, gestaffelt ueber Aug-Mai</div>
                    <div>&#8226;  Anzeige in Header und Spieltag-Picker</div>
                    <div>&#8226; NEU: Liga-Groessen-Fenster mit JSON-Export (Clipboard + Textarea, handytauglich)</div>
                    <div>&#8226; FIX: Langzeit-Performance - History im Speicher auf 50 Saisons gekappt, ms/Saison bleibt konstant</div>
                    <div class="font-bold text-slate-400">v0.7.10 - 19.06.2026</div>
                    <div>&#8226; NEU: Jede Liga hat eigene Min/Max-Groesse (game_data, real verankert per Mehr-Saison-Recherche aller Ober-/Regionalligen)</div>
                    <div>&#8226; NEU: NOFV-Oberligen fix 16, Niedersachsen/Bez-Vorderpfalz Soll 16</div>
                    <div>&#8226; NEU: Liga-Groessen-Tabelle zeigt Band (Min-Max) und faerbt Ligen ausserhalb ihres Bands</div>
                    <div>&#8226; FIX: Stabiles Liga-Groessen-Band ueber 1750 Saisons verifiziert - Obergrenze via varDn, Untergrenze via Schrumpfschutz, keine Drift mehr</div>
                    <div>&#8226; FIX: Boden-Klammer - geo-duenne Staffeln fallen nie unter 8 Teams</div>
                    <div class="font-bold text-slate-400">v0.7.9 - 18.06.2026</div>
                    <div>&#8226; NEU: Rumpf-Ligen bekommen dynamisch mehr Runden (3-5 statt nur Hin/Rueck) -> ~30-38 Spieltage, kein fruehes Idlen mehr</div>
                    <div>&#8226;  jeder gegen jeden gleich oft, je Saison nach Teamzahl</div>
                    <div>&#8226; FIX: Ligen schrumpfen nie unter 8 Teams (vorher konnten 6er-Ligen entstehen) - ueberschuessige Auf-/Abstiege werden ausgesetzt</div>
                    <div class="font-bold text-slate-400">v0.7.8 - 18.06.2026</div>
                    <div>&#8226; NEU: DFB-Pokal laeuft jetzt auch als Live-Konferenz (Di/Mi, mit Verlaengerung + Elfmeterschiessen im Ticker)</div>
                    <div>&#8226; NEU: Auto-Skip ueberspringt Leerzeit (nur wenn kein Spiel laeuft) + Sofort-durchrechnen-Knopf</div>
                    <div>&#8226; NEU: Lieblingsverein (Stern) wird in jeder Konferenz oben angepinnt</div>
                    <div>&#8226;  jedes Spiel antippbar fuer Tor-Verlauf</div>
                    <div class="font-bold text-slate-400">v0.7.7 - 18.06.2026</div>
                    <div>&#8226; NEU: Action-Modus Tiefe 'Live' - Echtzeit-Konferenz im Vollbild: Spielminuten laufen in Sekunden (Speed 1x-10x + Sofort), echte Uhrzeit, Spiele versetzt parallel nach Anstosszeit (2.BL bei 80' waehrend 1.BL erst anpfeift), Tor-Ticker + Live-Staende</div>
                    <div>&#8226;  reload-fest</div>
                    <div class="font-bold text-slate-400">v0.7.6 - 18.06.2026</div>
                    <div>&#8226; NEU: Beim Spielen blitzen neue Ergebnisse dezent auf (im Action-Modus nur das gerade gespielte Slot) + Teams mit Platzwechsel kurz gruen/rot markiert</div>
                    <div>&#8226; FIX: Archiv-Saison zeigte falsche Abstiegs-Ziele (falsche Oberligen) - jetzt korrektes Routing</div>
                    <div>&#8226; FIX: Karten-Region-Dropdown im Light-Theme war schwarz auf schwarz - jetzt lesbar</div>
                    <div>&#8226; FIX: schmale Sidebar - Theme-/Karten-Button laufen nicht mehr ueber (Titel kuerzt sich)</div>
                    <div class="font-bold text-slate-400">v0.7.5 - 17.06.2026</div>
                    <div>&#8226; FIX: Wappen laden 'lazy' (nur was sichtbar ist) - verhindert Request-Ansturm beim lokalen Testen und beschleunigt die Mobil-Ansicht</div>
                    <div class="font-bold text-slate-400">v0.7.4 - 17.06.2026</div>
                    <div>&#8226; NEU: Action-Modus Tiefe 'Halbzeit' (Liga 2-teilig, DFB-Pokal 2-5 Teile mit Verlaengerung + Elfmeterschiessen, echter Schuetzen-Stand z.B. '4:2 i.E.')</div>
                    <div>&#8226; NEU: Undo-Pfeil (orange) im Kopf - letzten Spieltag rueckgaengig mit Bestaetigung, statt Reset-Center</div>
                    <div>&#8226; FIX: Button-Klicks springen nicht mehr nach oben (Scroll bleibt), Aenderung sofort in Liga und Pokal sichtbar</div>
                    <div class="font-bold text-slate-400">v0.7.3 - 17.06.2026</div>
                    <div>&#8226; NEU: Standings-Spaltenbreiten frei ziehbar (Mannschaft, Sp/G/U/V, Tore, Diff, Pkt, Form, Auf-/Abstiegs-Info) - global fuer alle Ligen, Doppeltipp auf den Griff setzt auf Standard</div>
                    <div>&#8226; FIX: Mannschaft mobil ueber das bisherige Breitenlimit hinaus skalierbar</div>
                    <div class="font-bold text-slate-400">v0.7.2 - 17.06.2026</div>
                    <div>&#8226; NEU: Action-Modus Tiefe umschaltbar (Tag ODER Uhrzeit) mit realen Anstosszeiten, gemeinsame Zeitachse ueber alle Ligen, Pokal Di/Mi 18:30+20:45</div>
                    <div>&#8226; NEU: Spiel-Feed oben (Ergebnisse+Vorschau) hoehenverstellbar per Drag - Mittelding zwischen eingeklappt und alles sichtbar (Doppelklick=alles)</div>
                    <div>&#8226; NEU: Liga-Liste im Action-Menue per Drag hoehenverstellbar</div>
                    <div class="font-bold text-slate-400">v0.7.1 - 17.06.2026</div>
                    <div>&#8226; FIX: Spielplan bleibt nach Browser-Reload fest (Saison-Seed) - kein Neuwuerfeln der Restpaarungen mehr</div>
                    <div>&#8226; FIX: jedes Vereinspaar spielt garantiert genau 2x pro Saison (vorher konnten nach Reload 3 Begegnungen entstehen)</div>
                    <div class="font-bold text-slate-400">v0.7.0 - 16.06.2026</div>
                    <div>&#8226; NEU: Action-Modus (...-Menue): Spieltage in Wochentage Fr/Sa/So, Scope frei pro Liga + DFB-Pokal (Dienstag/Mittwoch)</div>
                    <div>&#8226; NEU: Vorschau noch nicht gespielter Spiele je Liga, im Action-Modus nach Wochentag gruppiert</div>
                    <div>&#8226; FIX: DFB-Pokal zeigt Teilergebnisse pro Tag (nicht alles auf einmal) und aktualisiert sich sofort</div>
                    <div>&#8226; FIX: Action-Modus laeuft laufenden Spieltag sauber zu Ende, Scope-Wechsel wirkt ab naechstem Spieltag</div>
                    <div class="font-bold text-slate-400">v0.6.0 - 16.06.2026</div>
                    <div>&#8226; NEU: Form-Spalte (Ampel letzte 5 Spiele vor dem Spieltag) hinter den Punkten</div>
                    <div>&#8226; NEU: Spieltag-Ergebnisse oben als Liste untereinander mit Mini-Wappen</div>
                    <div>&#8226; NEU: Mobil alle Stat-Spalten + Form, Auf-/Abstiegs-Info kompakt (Pfeil+Liga-ID, tippen zeigt Liganame)</div>
                    <div>&#8226; NEU: Sidebar-Badge vereint Ligastufe + Liga-ID, eng geschnitten = mehr Platz fuer Namen</div>
                    <div>&#8226; FIX: Tabellenkopf enger, Statspalten zentriert</div>
                    <div class="font-bold text-slate-400">v0.5.19 - 16.06.2026</div>
                    <div>&#8226; NEU: Sidebar-Breite per Drag-Griff frei einstellbar (Maus+Touch, gemerkt)</div>
                    <div>&#8226; NEU: Sidebar kuerzt lange Liganamen 3-stufig & responsiv (voll -> Typ-Tag RL/LL/OL -> Region-Kuerzel), einheitlich pro Level, Region pro Verein so voll wie moeglich</div>
                    <div>&#8226; FIX: Liga-Namen brechen nicht mehr um (Ellipsis + Kuerzel statt Abschneiden)</div>
                    <div class="font-bold text-slate-400">v0.5.18 - 16.06.2026</div>
                    <div>&#8226; Mobil: auf breiten Touch-Viewports (z.B. Opera-PWA ~900px) wird der Inhalt zur zentrierten 600px-Spalte - kein auseinandergezogenes Desktop-Layout mehr</div>
                    <div>&#8226; Mobil: Tabelle voll responsiv - alle Spalten (G/U/V/Tore/Diff/Pkt) ab 360px Breite ohne Scrollen, unter 360px kompakt (Pl/Wappen/Team/Sp/Diff/Pkt)</div>
                    <div class="font-bold text-slate-400">v0.5.17 - 15.06.2026</div>
                    <div>&#8226; FIX Mobil: Pull-to-Refresh weniger empfindlich - hoehere Schwelle + kurz halten</div>
                    <div>&#8226; FIX Mobil: Touch-Geraete bekommen immer Mobil-Layout (kein versehentliches Desktop im PWA, auch Hochformat)</div>
                    <div>&#8226; FIX Mobil: Tabelle zeigt Pkt-Spalte wieder - kompakte Spalten (Pl/Wappen/Team/Sp/Diff/Pkt), Name gekuerzt</div>
                    <div>&#8226; FIX Mobil: Pokal-Teilnehmerfeld Topf-Label verrutscht nicht mehr</div>
                    <div>&#8226; NEU: Saisonstart-Tabelle und Teilnehmerfeld nach Vorsaison-Platzierung sortiert - Aufsteiger stehen unten (wie 16.)</div>
                    <div class="font-bold text-slate-400">v0.5.16 - 15.06.2026</div>
                    <div>&#8226; FIX: Sanitize beim Laden/Import vollstaendig - tsView und transiente Engine-Felder (migrations/relegationResults/matchdayResults/leagueStats) werden zurueckgesetzt, Import ohne Reload startet sauber</div>
                    <div>&#8226; FIX: alter Spielstand ohne neue Felder laedt mit sicheren Defaults</div>
                    <div class="font-bold text-slate-400">v0.5.15 - 15.06.2026</div>
                    <div>&#8226; NEU: Multi-Sim ohne 500er-Cap - leer/0 laeuft bis zum Abbruch (Exception, nicht heilbare Ligastruktur oder Abbruch-Button)</div>
                    <div>&#8226; NEU: Wappen-Harmonie ueberall - feste Box + object-fit:contain (Seitenleiste-Ligalogos, Pokal/Teilnehmerfeld, Testspiele, Steckbrief)</div>
                    <div>&#8226; FIX: Mittelrhein- und SHFV-Logo weisse Scheibe hinterlegt - aeusserer Textring jetzt auch im Dark-Theme sichtbar</div>
                    <div>&#8226; FIX: Wappen TuS Bersenbrueck (war faelschlich Erndtebrueck), HSV weisser Randstreifen entfernt, Arminia Hannover Loch im A transparent</div>
                    <div class="font-bold text-slate-400">v0.5.14 - 15.06.2026</div>
                    <div>&#8226; FIX: Meister/Vize/Relegation-Badge erst bei ausgespielter Saison (kein falsches M an Tag 0)</div>
                    <div>&#8226; NEU: Testspiele laufen automatisch (Saisonstart + nach Spieltag 17), Button entfernt</div>
                    <div>&#8226;  Nachbar-Cache haelt Multi-Sim schnell</div>
                    <div>&#8226; NEU: Letzte 5 Saisons komplett gespeichert - alle Spieltage UND Testspiele (normal wie Multi-Sim)</div>
                    <div>&#8226;  archivierte Saisons voll navigierbar inkl. Testspiel-Pseudo-Spieltage</div>
                    <div class="font-bold text-slate-400">v0.5.13 - 15.06.2026</div>
                    <div>&#8226; NEU: Testspiele gegen Koordinaten-Nachbarn (50km Umkreis) - nur 1.-3. Liga, 3 pro Verein, keine 2. Mannschaften</div>
                    <div>&#8226; NEU: Testspiel-Button (vor 1. Spieltag = Sommer, Tag 17 = Winter)</div>
                    <div>&#8226;  Pseudo-Spieltag im Spieltag-Picker mit Liga-Paarungen (Heim/Auswaerts)</div>
                    <div>&#8226; NEU: Steckbrief-Abschnitt TESTSPIELE mit Historie - Gegner aus jeder Liga inkl. ligalose Vereine (Staerke-Fallback)</div>
                    <div class="font-bold text-slate-400">v0.5.12 - 14.06.2026</div>
                    <div>&#8226; NEU: Steckbrief zeigt Erfolge-Chips (Meister/Vize/Aufstiege/DFB-Pokalsiege/Pokalfinals/Verbandspokalsiege)</div>
                    <div>&#8226; NEU: DFB-Pokal echte Lostoepfe - Topf 1/2 nach Staerke (kein Nord/Sued), eigener Lostoepfe-Tab + Topf-Badge</div>
                    <div>&#8226; NEU: Pokal-Teilnehmerfeld nach Qualifikationsgrund gruppiert (BL/2.BL/3.Liga/Landesverbaende je Verband), Liga seitlich am Verein</div>
                    <div class="font-bold text-slate-400">v0.5.11 - 14.06.2026</div>
                    <div>&#8226; NEU: Steckbrief kompakter - schmaleres Modal (440px), engerer Kopf und Zeilen</div>
                    <div>&#8226; NEU: Saison-Historie feste Spalten (Jahr|Liga|Platzierung) + Badges Meister/Aufstieg/Abstieg/Relegation/Pokal</div>
                    <div>&#8226; NEU: P-Badge fuer DFB-Pokalsieger pro Saison</div>
                    <div>&#8226; FIX: Pokal-Verlauf ohne Riesenluecke</div>
                    <div>&#8226; FIX: Wappen Sportfreunde Eisbachtal korrigiert</div>
                    <div class="font-bold text-slate-400">v0.5.10 - 14.06.2026</div>
                    <div>&#8226; FIX: Wappen in Tabellen einheitliche feste Box (40x32) - breite Wappen sprengen die Spalte nicht mehr, Namen bleiben buendig, keine dominanten Einzelwappen</div>
                    <div class="font-bold text-slate-400">v0.5.9 - 14.06.2026</div>
                    <div>&#8226; FIX: HT 16 Hamburg richtiges Wappen</div>
                    <div>&#8226;  FC Auggen Backing entfernt</div>
                    <div>&#8226;  Konstanz-Wollmatingen sauberer Kreis</div>
                    <div>&#8226; FIX: VfR Katschenreuth, SF Neitersen (Fussball-Weiss), SG Laufeld/Buchholz/Wallscheid hochaufloesend</div>
                    <div>&#8226;  FC Rastpfuhl Emblem+Text-Layout</div>
                    <div>&#8226; NEU: wappen_doctor circle-Strategie + aufloesungsskaliertes Kanten-Anti-Aliasing</div>
                    <div>&#8226; FIX: Tabelle - Wappen eigene Spalte direkt am Vereinsnamen, Mannschaft-Header ueber Namen, Abstaende gestrafft</div>
                    <div class="font-bold text-slate-400">v0.5.8 - 14.06.2026</div>
                    <div>&#8226; FIX: HT 16 Hamburg richtiges Wappen (Wikimedia)</div>
                    <div>&#8226; FIX: SG Laufeld/Buchholz/Wallscheid + SC Konstanz-Wollmatingen hochaufloesend, Hintergrund/Kasten entfernt</div>
                    <div>&#8226; FIX: 11 niedrig aufgeloeste Wappen hochaufloesend neu (fupa): Hoehr-Grenzhausen, Konz, Emmelshausen, Baumberg, Neubrandenburg, Biemenhorst, Melle, Charlottenburg, Hiltrup, Mondorf, Lupo Martini</div>
                    <div>&#8226; NEU: Backing-Kanten weichgezeichnet, 76 uebergrosse Wappen auf 240px geglaettet (~12 MB kleiner)</div>
                    <div>&#8226; FIX: Saar Saarbruecken Luftloch transparent, Gruenwald ohne Halo-Ring</div>
                    <div class="font-bold text-slate-400">v0.5.7 - 14.06.2026</div>
                    <div>&#8226; FIX: Weisse Kasten-Hintergruende entfernt (Mondorf, Hiltrup, Essingen) - geformtes Backing statt Quadrat</div>
                    <div>&#8226; NEU: wappen_doctor unbox-Strategie (Kasten -> konvexe Huelle)</div>
                    <div>&#8226; FIX: Wappen in Tabellen mittig im Slot statt rechtsbuendig</div>
                    <div class="font-bold text-slate-400">v0.5.6 - 14.06.2026</div>
                    <div>&#8226; NEU: Wappen-Doktor (tools/wappen_doctor.py) - Sticker-Backing behebt durchscheinende Transparenz im Dark-Theme</div>
                    <div>&#8226; FIX: ~97 Wappen korrigiert (Landsberg, Gruenwald, Henstedt, Wormatia u.a.)</div>
                    <div>&#8226; FIX: TuS Moerschied - neues sauberes Wappen statt gruenem Kasten</div>
                    <div>&#8226; NEU: Wappen seitenverhaeltnis-treu + rechtsbuendige Slot-Spalte - Vereinsnamen buendig, breite Wappen (Union) schrumpfen nicht mehr</div>
                    <div>&#8226; FIX: LL Bayern Suedost -> LL Bayern SO</div>
                    <div class="font-bold text-slate-400">v0.5.5 - 14.06.2026</div>
                    <div>&#8226; FIX: realistische Pokal-Ergebnisse - Poisson-Tor-Modell</div>
                    <div>&#8226;  Kantersiege (6:0, 7:1) bleiben bei klarem Favoriten moeglich, aber keine beidseitig-hohen Basketball-Ergebnisse mehr</div>
                    <div>&#8226;  bei Augenhoehe enge Spiele</div>
                    <div>&#8226; NEU: Verlaengerung - Remis nach 90 Min wird in Verlaengerung (n.V.) oder Elfmeterschiessen (n.E.) entschieden, sichtbar in Ergebnisliste, Bracket und Steckbrief</div>
                    <div class="font-bold text-slate-400">v0.5.5 - 14.06.2026</div>
                    <div>&#8226; FIX: realistische Pokal-Ergebnisse - Poisson-Tor-Modell (Ø ~3 Tore, meist 0-3 pro Team) statt bizarrer Kantersiege wie 1:8</div>
                    <div>&#8226; NEU: Verlaengerung - Remis nach 90 Min wird in der Verlaengerung (n.V.) oder im Elfmeterschiessen (n.E.) entschieden, sichtbar in Ergebnisliste, Bracket und Steckbrief</div>
                    <div class="font-bold text-slate-400">v0.5.4 - 14.06.2026</div>
                    <div>&#8226; NEU: Teilnehmerfeld zeigt Qualifikation als Badge (BL / 2.BL / Top-4 3.Liga / Verbandspokal je Verband)</div>
                    <div>&#8226; NEU: Heimrecht fuer den unterklassigen Verein in 1. und 2. Runde (echte Pokal-Regel)</div>
                    <div>&#8226; NEU: realistische Pokalsensationen - rundenabhaengige Upset-Wahrscheinlichkeit (frueh mehr, spaet Favoriten verlaesslich)</div>
                    <div>&#8226; NEU: Elfmeterschiessen sichtbar als n.E. in Ergebnisliste, Bracket und Steckbrief</div>
                    <div>&#8226; FIX: 1. Saison ohne History - Top-4 der 3. Liga via Staerke statt undefinierter Platzierung</div>
                    <div class="font-bold text-slate-400">v0.5.3 - 13.06.2026</div>
                    <div>&#8226; FIX: Light-Theme komplett farbenrein - restliche hartkodierte Neutralfarben (Liga-Ergebnisse, Such-/Karten-Filter, Tabellen, Debug-Log) auf CSS-Variablen umgestellt</div>
                    <div>&#8226; NEU: Theme-Color-Checker (tools/check_theme_colors.cjs) als manage-v-Gate verhindert kuenftig hartkodierte Neutralfarben in Inline-Styles</div>
                    <div class="font-bold text-slate-400">v0.5.2 - 13.06.2026</div>
                    <div>&#8226; FIX: Light-Theme - Liga-Ansicht (Pyramiden-Nav, Ergebnis-Header, Ewige Tabelle, Siegerliste) nicht mehr schwarz</div>
                    <div>&#8226; FIX: Light-Theme - Liga-Groessen-Modal Header lesbar</div>
                    <div>&#8226; FIX: Light-Theme - Karten-Sidebar (Regionen-Chips, Liga-Tabelle) entdunkelt</div>
                    <div class="font-bold text-slate-400">v0.5.1 - 13.06.2026</div>
                    <div>&#8226; FIX: Light-Theme - DFB-Pokal-Sieger-Liste und Rekordsieger-Box nicht mehr schwarz</div>
                    <div>&#8226; FIX: Light-Theme - ausgeschiedene Vereine in Pokal-Runden wieder lesbar</div>
                    <div>&#8226; FIX: Light-Theme - Steckbrief Regionen-Chips und gedaempfte Texte lesbar (semantische CSS-Variablen)</div>
                    <div class="font-bold text-slate-400">v0.5.0 - 13.06.2026</div>
                    <div>&#8226; NEU: DFB-Pokal mit realgetreuem 64er-Teilnehmerfeld - 21 simulierte Verbandspokalsieger, keine undefined-Freilose mehr</div>
                    <div>&#8226; NEU: DFB-Pokal-Verlauf im Verein-Steckbrief</div>
                    <div>&#8226; FIX: Pokal-Bracket und Ergebnisse im hellen Design lesbar (themefaehige Farben)</div>
                    <div>&#8226; FIX: DFB-Pokal wird bei Spieltag- und Saison-Ruecksetzung sauber mit zurueckgerollt</div>
                    <div class="font-bold text-slate-400">v0.4.4 - 13.06.2026</div>
                    <div>&#8226; FIX: Steckbrief-Link, Wappen und Badges in archivierten Saisons funktionieren wieder</div>
                    <div>&#8226; NEU: App heißt jetzt Bundesliga Mobile</div>
                    <div class="font-bold text-slate-400">v0.4.3 - 13.06.2026</div>
                    <div>&#8226; FIX: Pull-to-Refresh nutzt jetzt Kreis-Pfeil-Symbol (Neu-Laden) statt sich drehendem Richtungspfeil</div>
                    <div class="font-bold text-slate-400">v0.4.2 - 13.06.2026</div>
                    <div>&#8226; NEU: Pull-to-Refresh (am Seitenanfang nach unten ziehen laedt neu)</div>
                    <div>&#8226; NEU: Homescreen-Icon / PWA-Manifest (Bundesliga-Logo statt generischem Buchstabe)</div>
                    <div>&#8226; FIX: Offenburger FV aktuelles Vereinslogo</div>
                    <div class="font-bold text-slate-400">v0.4.1 - 13.06.2026</div>
                    <div>&#8226; FIX: Liga-Baum-Beschriftung - ohne manuelles Kuerzel wird der volle Liganame gezeigt statt Algorithmus-Abkuerzung (kein Hessliga/Sachliga mehr)</div>
                    <div class="font-bold text-slate-400">v0.4.0 - 12.06.2026</div>
                    <div>&#8226; NEU: Liga-Baum zeigt vollen Liga-Namen wenn Platz, sonst Kuerzel (responsiv)</div>
                    <div>&#8226; NEU: Gruppen-Tag fuer gleichnamige Bloecke - RL/LL links statt Wortwiederholung in jedem Button</div>
                    <div>&#8226; NEU: Liga-Kuerzel-Editor (tools/liga-kuerzel-editor.html) zum pixelgenauen Verfassen der Abkuerzungen</div>
                    <div>&#8226; FIX: Abgeschnittene Kuerzel (...) auf schmalen Handys behoben - Nav-Schrift 10px, Gruppen-Block-Raender erweitert</div>
                    <div class="font-bold text-slate-400">v0.3.99 - 12.06.2026</div>
                    <div>&#8226; NEU: Responsives Header-Redesign - Navigation mittig, Overflow-Menue als fester Anker, stufenlose clamp-Skalierung</div>
                    <div>&#8226; NEU: Globale Suche in der Action-Bar - am Desktop ausklappbar, mobil als Lupe</div>
                    <div>&#8226; NEU: Saison und Spieltag per Klick waehlbar (Dropdown-Picker)</div>
                    <div>&#8226; NEU: Spielergebnisse-Block einklappbar</div>
                    <div>&#8226; NEU: Saison-Komplettsimulation mit Warnhinweis</div>
                    <div>&#8226; FIX: Liganame und Buttons fuellen freien Platz statt abzuschneiden</div>
                    <div class="font-bold text-slate-400">v0.3.98 - 11.06.2026</div>
                    <div>&#8226; FIX: Mobil – alle Header-Buttons sichtbar (Suche kollabierbar)</div>
                    <div>&#8226; NEU: Save-Bar einklappbar (Aktionen ▴/▾, persistiert)</div>
                    <div>&#8226; NEU: Liga-Nav geometrisch symmetrisch (flex:1, kein Pfeil auf aktiver Liga)</div>
                    <div>&#8226; FIX: Weltkarte in Sidebar-Header verschoben</div>
                    <div>&#8226; FIX: Blaue Header-Buttons bei breitem Fenster nicht mehr abgeschnitten</div>
                    <div class="font-bold text-slate-400">v0.3.97 - 10.06.2026</div>
                    <div>&#8226; NEU: Action-Bar unter dem Header (Woche/Saison/Multi-Saison)</div>
                    <div>&#8226; NEU: Overflow-Menü (···) für Regeln/Log/Reset</div>
                    <div>&#8226; NEU: Saison-Button wird zu Abschluss am Saisonende</div>
                    <div>&#8226; NEU: Vereinskarte im Header neben Suche</div>
                    <div>&#8226; NEU: Theme-Toggle in Sidebar</div>
                    <div class="font-bold text-slate-400">v0.3.96 - 10.06.2026</div>
                    <div>&#8226; NEU: Globale Suche (Lupe) im Header – Liga und Verein mit Wappen</div>
                    <div>&#8226; NEU: App-Titel umbenannt zu Bundesliga Mobile</div>
                    <div class="font-bold text-slate-400">v0.3.95 - 09.06.2026</div>
                    <div>&#8226; FIX: Karte – BW geo-Regionen (Baden/Südbaden/Württemberg) entfernt, FV-Hüllen behalten</div>
                    <div>&#8226; FIX: Karte – Rheinland: nur blaues FVR-Polygon (rlp_fvr) behalten, orange+lila Hüllen entfernt</div>
                    <div class="font-bold text-slate-400">v0.3.94 - 09.06.2026</div>
                    <div>&#8226; NEU: Karte – Typ-Chips selektieren/deselektieren alle Polygone eines Typs</div>
                    <div>&#8226; NEU: Karte – Dropdown bleibt offen, schließt nur per Klick außerhalb</div>
                    <div>&#8226; NEU: Wappen FT Schweinfurt</div>
                    <div class="font-bold text-slate-400">v0.3.93 - 09.06.2026</div>
                    <div>&#8226; NEU: Karte – 4 Niedersachsen-Regierungsbezirke als hochauflösende OSM-Polygone (VW-Badge)</div>
                    <div>&#8226; NEU: Karte – Dropdown zeigt alle Polygone frei filterbar + Alle-abwählen</div>
                    <div>&#8226; FIX: Karte – Dropdown bleibt nach Polygonauswahl offen</div>
                    <div>&#8226; FIX: Karte – Niedersachsen-Kreismerger-Polygone entfernt</div>
                    <div class="font-bold text-slate-400">v0.3.92 - 07.06.2026</div>
                    <div>&#8226; NEU: Karte – Südwestdeutscher FV + FV Rheinland als Geo-Regionen (stufe=2) wie Mittelrhein/Niederrhein/Westfalen</div>
                    <div class="font-bold text-slate-400">v0.3.91 - 07.06.2026</div>
                    <div>&#8226; FIX: Karte – Koordinaten TuS Steinbach/Donnersberg + VfB Reichenbach 1921</div>
                    <div>&#8226; FIX: Karte – Logo SV 1965 Erlenbach + Tag TuS Rüssingen → Südwest West</div>
                    <div class="font-bold text-slate-400">v0.3.90 - 07.06.2026</div>
                    <div>&#8226; FIX: Karte – Koordinaten Geinsheim/Erlenbach/Birkenfeld (Nahe)</div>
                    <div>&#8226; FIX: Karte – Tags Langenlonsheim/TSG KL/Schopp/Bad Kreuznach II → Südwest West</div>
                    <div class="font-bold text-slate-400">v0.3.89 - 07.06.2026</div>
                    <div>&#8226; FIX: Voronoi-Seeds kontextsensitiv (Einzugsgebiete folgen echter Vereinsverteilung)</div>
                    <div>&#8226; FIX: 9 falsch-getaggte Teams via MANUAL_ALIASES behoben</div>
                    <div>&#8226; FIX: Bremerhaven realistisches Polygon</div>
                    <div>&#8226; PERF: Hüllen-Buffer 1.08</div>
                    <div class="font-bold text-slate-400">v0.4.10 - 07.06.2026</div>
                    <div>&#8226; NEU: Karte – Regionen/Hüllen/Grenzen durch Anklicken ein-/abwählbar (Multi-Select)</div>
                    <div>&#8226;  ausgewählte Polygone hervorgehoben, nicht ausgewählte abgedunkelt</div>
                    <div>&#8226; NEU: Karte – Level-Bereichsfilter statt Einzellevel (L 1–8 frei einstellbar in beide Richtungen)</div>
                    <div class="font-bold text-slate-400">v0.4.9 - 07.06.2026</div>
                    <div>&#8226; FIX: Karte – 55 Vereinsnamen in Excel hatten falsches Format (1.FC statt 1. FC), wodurch Regionen fehlerhaft zugewiesen wurden (z.B. 1. FC Bocholt in Westfalen statt Niederrhein)</div>
                    <div class="font-bold text-slate-400">v0.4.8 - 07.06.2026</div>
                    <div>&#8226; FIX: Karte – Reserven standardmäßig sichtbar (alle 1265 Teams)</div>
                    <div>&#8226; FIX: Karte – Velbert echte Stadion-Koordinaten (3 getrennte Standorte)</div>
                    <div>&#8226; NEU: Karte – Jitter für standortgleiche Teams</div>
                    <div>&#8226; FIX: Karte – Namenssuche zeigt Reserven auch bei ausgeblendetem Filter</div>
                    <div class="font-bold text-slate-400">v0.4.7 - 07.06.2026</div>
                    <div>&#8226; FIX: Karte – alle 1265 Vereine haben Regionen (PIP-Fallback)</div>
                    <div>&#8226; FIX: Karte – Westmünsterland-Polygon korrigiert (Gronau/Borken/Vreden)</div>
                    <div>&#8226; FIX: Karte – Bremerhaven als Teil von Bremen</div>
                    <div>&#8226; NEU: Karte – Sonderregion südlich Bremen</div>
                    <div>&#8226; FIX: Karte – Niedersachsen-Polygone blau statt grün</div>
                    <div class="font-bold text-slate-400">v0.4.6 - 07.06.2026</div>
                    <div>&#8226; NEU: Bracket-Teams anklickbar (Steckbrief-Modal)</div>
                    <div>&#8226; NEU: Stärkewerte in Teilnehmerfeld, Paarungen und Bracket</div>
                    <div class="font-bold text-slate-400">v0.4.5 - 07.06.2026</div>
                    <div>&#8226; NEU: Vereinsnamen überall anklickbar – Steckbrief mit Wappen, Liga, Historie, Häufigkeit als Modal</div>
                    <div class="font-bold text-slate-400">v0.4.4 - 07.06.2026</div>
                    <div>&#8226; FIX: Wappen Hamborn 07, TuRU Düsseldorf, SC Düsseldorf-West, 1. FC Mühlhausen, BSG Stahl Brandenburg</div>
                    <div>&#8226; FIX: Liga-Wappen 5-1 (Oberliga RLP/Saar) und 6-1 (Verbandsliga Südwest) getauscht</div>
                    <div class="font-bold text-slate-400">v0.4.3 - 07.06.2026</div>
                    <div>&#8226; FIX: Reserve-Sperre – II-Mannschaften maximal bis 3. Liga (nie 2. Bundesliga oder höher)</div>
                    <div class="font-bold text-slate-400">v0.4.2 - 07.06.2026</div>
                    <div>&#8226; FIX: Reserves in Pokal-Regionalliga-Restliste (restRl) jetzt korrekt ausgeschlossen</div>
                    <div class="font-bold text-slate-400">v0.4.1 - 07.06.2026</div>
                    <div>&#8226; NEU: Reserveteams vom DFB-Pokal ausgeschlossen</div>
                    <div>&#8226; NEU: Reserve-Sperre – II-Mannschaft nicht auf gleichem/höherem Level wie Elternverein</div>
                    <div>&#8226; NEU: Reserve-Cascade – Eltern abgestiegen pusht Reserve weiter runter</div>
                    <div>&#8226; FIX: parentId-Datenpflege (82/84 Reserves korrekt verknüpft)</div>
                    <div class="font-bold text-slate-400">v0.4.0 - 06.06.2026</div>
                    <div>&#8226; FIX: Landesliga Niederrhein Gruppe 1/2 je 14 Teams</div>
                    <div>&#8226; FIX: Verbandsliga Hessen Nord/Mitte/Sued targets auf Ist angepasst</div>
                    <div class="font-bold text-slate-400">v0.3.99 - 06.06.2026</div>
                    <div>&#8226; FIX: Landesliga Hamburg Hammonia/Hansa je 10 Teams</div>
                    <div class="font-bold text-slate-400">v0.3.98 - 06.06.2026</div>
                    <div>&#8226; FIX: Hessenliga (ex Oberliga Hessen) target 18 + korrekter Kader</div>
                    <div>&#8226; FIX: SKV Rot-Weiss Darmstadt neu angelegt</div>
                    <div>&#8226; FIX: Bezirksliga Rheinland 10-10-10</div>
                    <div class="font-bold text-slate-400">v0.3.97 - 06.06.2026</div>
                    <div>&#8226; FIX: Überschuss-Stopp adaptiv – cap min(target+4,20) mit Mindestpuffer target+3</div>
                    <div class="font-bold text-slate-400">v0.3.96 - 06.06.2026</div>
                    <div>&#8226; FIX: Überschuss-Stopp auf Level 6+ beschränkt – Bundesliga/Regionalligen/Oberligen behalten feste Zielgrößen</div>
                    <div class="font-bold text-slate-400">v0.3.95 - 06.06.2026</div>
                    <div>&#8226; FIX: Liga-Schutz – kein Move wenn Quell-Liga dadurch unter 6 Teams fiele</div>
                    <div>&#8226; FIX: Überschuss-Stopp – kein Abstieg in volle Bottom-Ligen (kein DOWN_MAP) über Soll hinaus</div>
                    <div class="font-bold text-slate-400">v0.3.94 - 06.06.2026</div>
                    <div>&#8226; FIX: MegaSim läuft durch Ligastruktur-Anomalien durch (sanityCheck nicht mehr fatal, Auto-Heal Orphans)</div>
                    <div>&#8226; FIX: Kein Liga-Schrumpf unter 6 Teams – universeller Mindestschutz für alle Ligen</div>
                    <div>&#8226; NEU: Liga-Größen-Button in Save-Bar – zeigt Teams/Soll/Diff mit Anomalie-Warnung</div>
                    <div class="font-bold text-slate-400">v0.3.93 - 06.06.2026</div>
                    <div>&#8226; PERF: History-Teams als 7-Element-Array gespeichert (~40 statt ~150 Bytes) – 100-Saisons-Spielstand erstmals exportierbar</div>
                    <div>&#8226; FIX: Backwards-Kompatibel – alte Spielstände werden automatisch konvertiert</div>
                    <div class="font-bold text-slate-400">v0.3.92 - 06.06.2026</div>
                    <div>&#8226; FIX: Kompletter Neustart setzt jetzt wirklich alles zurück (History/Saison/Pokal)</div>
                    <div>&#8226; FIX: Spielstand-Export nach Saison löschen immer verfügbar (saveGame Fallback korrigiert)</div>
                    <div class="font-bold text-slate-400">v0.3.91 - 06.06.2026</div>
                    <div>&#8226; FIX: Wappen in vergangenen Saisons-Ansichten nicht mehr verschwunden</div>
                    <div>&#8226; FIX: Reset-Center sofort statt 10-15s Ladezeit (kein Seiten-Reload mehr)</div>
                    <div class="font-bold text-slate-400">v0.3.90 - 06.06.2026</div>
                    <div>&#8226; NEU: manage-v liest aus template.html statt index.html – BuildOnly-Flag für schnellen Rebuild</div>
                    <div>&#8226; CLEANUP: Alte Flat-Module (app.*.js) entfernt – nur noch app/-Verzeichnis</div>
                    <div>&#8226; FIX: Schema vervollständigt – sanityCheck, generateSchedule, h2hTiebreak, _sos* eingetragen</div>
                    <div class="font-bold text-slate-400">v0.3.89 - 06.06.2026</div>
                    <div>&#8226; FIX: Import schlägt nie mehr fehl – Retry-Logik wenn localStorage voll</div>
                    <div>&#8226; FIX: loadGame-Fehler meldet sich mit Alert statt still zu versagen</div>
                    <div>&#8226; FIX: Backup-Download vor Import (DOM-kompatibel)</div>
                    <div>&#8226; PERF: Save-Größe 10x kleiner – nur dynamische Teamfelder, kein mdH in History, Top-4-Filter</div>
                    <div>&#8226; NEU: Autosave auf sessionStorage – kein localStorage-Konflikt mehr</div>
                    <div>&#8226; NEU: manage-v liest aus template.html + BuildOnly-Flag</div>
                    <div class="font-bold text-slate-400">v0.3.88 - 06.06.2026</div>
                    <div>&#8226; PERF: sanityCheck 60x schneller (O(n) statt O(n²))</div>
                    <div>&#8226; PERF: History-Snapshot nur noch notwendige Felder (kein homeStats/thumb/coord)</div>
                    <div class="font-bold text-slate-400">v0.3.87 - 06.06.2026</div>
                    <div>&#8226; PERF: Simulieren-Button nutzt jetzt fastMode (kein saveGame/sortTables pro Spieltag)</div>
                    <div class="font-bold text-slate-400">v0.3.86 - 06.06.2026</div>
                    <div>&#8226; PERF: MegaSim fastMode – kein saveGame/sortTables pro Spieltag</div>
                    <div>&#8226; NEU: Ø ms/Saison Anzeige im MegaSim-Overlay</div>
                    <div class="font-bold text-slate-400">v0.3.85 - 06.06.2026</div>
                    <div>&#8226; FIX: MegaSim läuft in 5er-Batches (5x schneller)</div>
                    <div>&#8226; FIX: Simulieren-Button friert UI nicht mehr ein</div>
                    <div class="font-bold text-slate-400">v0.3.84 - 05.06.2026</div>
                    <div>&#8226; NEU: Multi-Simulation mit Ladebalken + Abbrechen-Button</div>
                    <div>&#8226; NEU: Auto-Save nach MegaSim</div>
                    <div class="font-bold text-slate-400">v0.3.83 - 05.06.2026</div>
                    <div>&#8226; NEU: Vereinskarte öffnet sich nach Reload automatisch wieder</div>
                    <div>&#8226; NEU: Stärken schwanken organisch bis 99 (Basis BL: 99, war 90)</div>
                    <div>&#8226; FIX: calculateStrengths wird jetzt jede Saison aufgerufen</div>
                    <div class="font-bold text-slate-400">v0.3.82 - 05.06.2026</div>
                    <div>&#8226; NEU: Saison-Overlay mit Wappen/Sp/TD + Auf-/Abstieg-Markierung</div>
                    <div>&#8226; NEU: Overlay per ‹/› oder Pfeiltasten durch Vereins-Saisons blättern</div>
                    <div>&#8226; FIX: Saison-Historie im Steckbrief hat eigene Scrollbar</div>
                    <div>&#8226; FIX: History-Tiefe auf 50 Saisons erhöht (war 10)</div>
                    <div class="font-bold text-slate-400">v0.3.81 - 04.06.2026</div>
                    <div>&#8226; NEU: Saisonklick zeigt Tabellen-Overlay auf der Karte</div>
                    <div>&#8226; NEU: Liga-Häufigkeit mit Balken im Steckbrief</div>
                    <div>&#8226; FIX: Steckbrief vollständig scrollbar</div>
                    <div class="font-bold text-slate-400">v0.3.80 - 04.06.2026</div>
                    <div>&#8226; NEU: Vereinskarte – Klick öffnet Steckbrief mit Wappen, Liga, Regionen, Koordinaten + sortierbare Saison-Historie mit direktem Liga-Link</div>
                    <div class="font-bold text-slate-400">v0.3.79 - 04.06.2026</div>
                    <div>&#8226; NEU: Vereinskarte mit Region-Suche, Eltern/Kinder/Geschwister-Filter, Konvexhüllen und echten Grenzen</div>
                    <div class="font-bold text-slate-400">v0.3.78 - 04.06.2026</div>
                    <div>&#8226; NEU: Vereinskarte – alle 1264 Vereine auf interaktiver Karte (🗺-Button in Sidebar)</div>
                    <div class="font-bold text-slate-400">v0.3.77 - 04.06.2026</div>
                    <div>&#8226; FIX: 131 fehlende Koordinaten via Nominatim-Geocoding ergänzt (jetzt 1264/1264)</div>
                    <div class="font-bold text-slate-400">v0.3.76 - 04.06.2026</div>
                    <div>&#8226; FIX: Vereinsnamen in allen Dateien synchronisiert (SG Neitersen/Altenkirchen, SG Vordereifel/SV Laubach, SG Viertäler Oberwesel, FC Emmelshausen-Karbach)</div>
                    <div>&#8226; FIX: SG Vordereifel Wappen – Innenbereich weiß erhalten</div>
                    <div class="font-bold text-slate-400">v0.3.75 - 04.06.2026</div>
                    <div>&#8226; FIX: 20+ Vereinswappen korrigiert/ersetzt (Frankfurt, Auggen, Hohenecken, Mondorf u.v.m.)</div>
                    <div>&#8226; FIX: FC Emmelshausen-Karbach Fusion (game_data)</div>
                    <div>&#8226; FIX: SG Viertäler Oberwesel Umbenennung</div>
                    <div>&#8226; FIX: Bezirksliga Rheinland-Mitte Sollzahl -1</div>
                    <div class="font-bold text-slate-400">v0.3.74 - 03.06.2026</div>
                    <div>&#8226; NEU: Siegerliste-Tab bei allen Ligen (Sieger-Historie + Rangliste)</div>
                    <div>&#8226; NEU: DFB-Pokal Sieger-Tab mit Rekordsieger-Widget</div>
                    <div class="font-bold text-slate-400">v0.3.73 - 03.06.2026</div>
                    <div>&#8226; NEU: DFB-Pokal Ewige Tabelle – sortierbar, responsive, Season-Sync</div>
                    <div>&#8226; FIX: App-State-Sanitize nach Import – kein Crash bei Pokal-View</div>
                    <div class="font-bold text-slate-400">v0.3.72 - 03.06.2026</div>
                    <div>&#8226; FIX: Saison löschen stellt Vorsaison-Endstand wieder her statt resetSeason()</div>
                    <div class="font-bold text-slate-400">v0.3.71 - 03.06.2026</div>
                    <div>&#8226; NEU: Spielstand-Leiste unten (Export, Import, Quick-Save, Auto-Save, Reset-Center, Datensätze)</div>
                    <div>&#8226; NEU: Auto-Save nach jedem Spieltag automatisch</div>
                    <div>&#8226; NEU: Reset-Center mit Spieltag-Undo / Saison zurücksetzen / Saison löschen</div>
                    <div class="font-bold text-slate-400">v0.3.70 - 03.06.2026</div>
                    <div>&#8226; NEU: Liga-Pyramiden-Navigation (europlan-Stil, einklappbar)</div>
                    <div>&#8226; NEU: Kurznamen in Pyramide (LL, RL, NW, Rhld...)</div>
                    <div>&#8226; FIX: Ewige Tabelle synchronisiert mit Saisonansicht</div>
                    <div>&#8226; FIX: BL/2BL/3L Pyramide vollständig</div>
                    <div class="font-bold text-slate-400">v0.3.69 - 03.06.2026</div>
                    <div>&#8226; NEU: Ewige Tabelle pro Liga (Tab)</div>
                    <div>&#8226; NEU: Saisonweise Navigation in ewiger Tabelle</div>
                    <div>&#8226; NEU: Vergleichspfeile ▲▼ / NEU-Badge</div>
                    <div>&#8226; NEU: Titel- und Aufstiegs-Spalten</div>
                    <div class="font-bold text-slate-400">v0.3.68 - 03.06.2026</div>
                    <div>&#8226; NEU: calcZones() – hypothetische Auf-/Abstiegs-Kalkulation per Two-Pass live</div>
                    <div>&#8226; NEU: Zonen-Farben für alle Ligen (Level 1–8) inkl. variabler Abstieg orange</div>
                    <div>&#8226; NEU: Ziel-Liga pro Team in Tabelle (▼ Oberliga Westfalen statt Abstieg)</div>
                    <div>&#8226; NEU: Vorsaison-Badges M/V/N↑/A↓/P/R rückwirkend aus History</div>
                    <div>&#8226; FIX: Playoff-Ligen kein falsches Overflow-Orange</div>
                    <div>&#8226; FIX: Blatt-Ligen (z.B. Sachsenliga) zeigen Aufstiegszone</div>
                    <div class="font-bold text-slate-400">v0.3.67 - 02.06.2026</div>
                    <div>&#8226; NEU: Spieltag-Pfeile (innen=Spieltag, außen=Saison) mit Tabellen- und Ergebnisanzeige pro Spieltag</div>
                    <div>&#8226; NEU: Tabellenrekonstruktion aus Spielergebnissen (kein Snapshot-Speicher)</div>
                    <div>&#8226; NEU: Letzte Liga wird beim Reload wiederhergestellt</div>
                    <div>&#8226; FIX: DFB-Pokal NEU-Badge bleibt nach Öffnen korrekt weg</div>
                    <div>&#8226; NEU: Alle Ligen im Spieltag-Browsing (aktuelle Saison)</div>
                    <div>&#8226;  Level 1-4 auch in archivierten Saisons</div>
                    <div class="font-bold text-slate-400">v0.3.66 - 02.06.2026</div>
                    <div>&#8226; NEU: Alle 1265 Vereinswappen normalisiert – einheitliches 8% Padding + Quadrat</div>
                    <div>&#8226; NEU: Ligen-Wappen Seitenleiste normalisiert – 4% Padding, Hoehe 24px, Querformate korrekt</div>
                    <div>&#8226; FIX: Mittelrheinliga – weisser Hintergrund entfernt</div>
                    <div class="font-bold text-slate-400">v0.3.65 - 02.06.2026</div>
                    <div>&#8226; FIX: Tabellenlogos von 24px auf 32px vergrößert</div>
                    <div>&#8226; FIX: Wappen RB Leipzig, DSC Arminia Bielefeld – auf Inhalt gecroppt</div>
                    <div>&#8226; FIX: Korrekte TM-Logos für Stern Britz, Spandau 06, SC Birkenfeld</div>
                    <div>&#8226; FIX: FV Lebach → SG Lebach-Landsweiler umbenannt + korrektes Wappen</div>
                    <div class="font-bold text-slate-400">v0.3.64 - 02.06.2026</div>
                    <div>&#8226; NEU: Hell/Dunkel-Umschalter im Header (Einstellung gespeichert)</div>
                    <div>&#8226; FIX: SV Liebshausen → SG Liebshausen/Mörschbach/Argenthal – umbenannt + neues Wappen</div>
                    <div>&#8226; FIX: Wappen TuS Immendorf, SG Mendig/Bell, FV Rübenach – neue TM-Logos</div>
                    <div>&#8226; FIX: FV Rübenach – weißer Hintergrund für Sichtbarkeit auf dunklem Grund</div>
                    <div class="font-bold text-slate-400">v0.3.63 - 02.06.2026</div>
                    <div>&#8226; FIX: Wappen FC Fortuna Mombach + TuS Schaidt – Hintergrund transparent</div>
                    <div>&#8226; FIX: SV 1930 Rot-Weiss Seebach – korrektes Vereinswappen</div>
                    <div>&#8226; NEU: manage-v -BuildOnly fuer lokalen Test vor Commit</div>
                    <div class="font-bold text-slate-400">v0.3.62 - 02.06.2026</div>
                    <div>&#8226; FIX: 4 weitere Wappen-Hintergründe auf transparent gesetzt (SC Lahr, SV Oberzissen, TuS Ahrbach, TuS Montabaur)</div>
                    <div class="font-bold text-slate-400">v0.3.61 - 02.06.2026</div>
                    <div>&#8226; FIX: 18 Vereinswappen hatten weißen Hintergrund – per Flood-Fill auf transparent gesetzt</div>
                    <div class="font-bold text-slate-400">v0.3.60 - 02.06.2026</div>
                    <div>&#8226; NEU: Letzte 7 Vereinswappen manuell ergänzt (SV Vettelschoß, VfL Mannweiler, SV Niederwörresbach u.a.)</div>
                    <div>&#8226; INFO: 1265/1265 Vereine haben jetzt ein Wappen – 100% Abdeckung</div>
                    <div class="font-bold text-slate-400">v0.3.59 - 02.06.2026</div>
                    <div>&#8226; NEU: TB Uphusen und VfB Ottersleben Wappen ergänzt</div>
                    <div>&#8226; INFO: 7 Vereine ohne auffindbare Logos (Spielgemeinschaften ohne eigenes Wappen)</div>
                    <div class="font-bold text-slate-400">v0.3.58 - 02.06.2026</div>
                    <div>&#8226; NEU: 43 weitere Vereinswappen via FuPa.net (Bezirks- und Kreisligen)</div>
                    <div>&#8226; INFO: 1263 von 1265 Vereinen haben nun ein Wappen (2 unauffindbar)</div>
                    <div class="font-bold text-slate-400">v0.3.57 - 02.06.2026</div>
                    <div>&#8226; FIX: manage-v schreibt index.html/template.html/modal.js jetzt auch bei geöffnetem Browser zuverlässig</div>
                    <div class="font-bold text-slate-400">v0.3.56 - 02.06.2026</div>
                    <div>&#8226; FIX: index.html v0.3.56 korrekt gesetzt</div>
                    <div class="font-bold text-slate-400">v0.3.56 - 02.06.2026</div>
                    <div>&#8226; NEU: 328 fehlende Vereinswappen heruntergeladen (Transfermarkt-CDN)</div>
                    <div>&#8226; FIX: thumb-Felder in game_data.js für 318 Vereine ergänzt</div>
                    <div>&#8226; FIX: thumb-Felder in data_live.js für 324 Vereine gesetzt (inkl. Hertha BSC, Mainz 05, Köln, Freiburg u.a.)</div>
                    <div class="font-bold text-slate-400">v0.3.55 - 02.06.2026</div>
                    <div>&#8226; FIX: DSC Arminia Bielefeld – Präfix ergänzt</div>
                    <div>&#8226; FIX: SpVgg Ingelheim – Tippfehler (1ngelheim) korrigiert</div>
                    <div>&#8226; FIX: TSV Schwaben Augsburg – Präfix ergänzt</div>
                    <div>&#8226; FIX: FK 03 Pirmasens – Jahreszahl ergänzt</div>
                    <div>&#8226; FIX: SV Viktoria 01 Aschaffenburg – Jahreszahl ergänzt</div>
                    <div>&#8226; FIX: VfR Krefeld-Fischeln – Stadtname ergänzt</div>
                    <div class="font-bold text-slate-400">v0.3.54 - 02.06.2026</div>
                    <div>&#8226; FIX: Spielstand-Sanitizer – alle GAME_DATA-Felder (Name, Wappen, Regions …) werden beim Laden automatisch aktualisiert</div>
                    <div class="font-bold text-slate-400">v0.3.53 - 02.06.2026</div>
                    <div>&#8226; FIX: 54 Vereinsnamen in data_live.js korrigiert (1.FC → 1. FC) – betraf alle Ligen</div>
                    <div class="font-bold text-slate-400">v0.3.52 - 02.06.2026</div>
                    <div>&#8226; FIX: 54 Vereinsnamen korrigiert – 1.FC/1.FSV/1.SC → korrekte Schreibweise mit Leerzeichen</div>
                    <div class="font-bold text-slate-400">v0.3.51 - 02.06.2026</div>
                    <div>&#8226; FIX: Vereinswappen in Liga-Tabelle hatten keine Höhenbeschränkung – jetzt 24×24px mit object-fit</div>
                    <div class="font-bold text-slate-400">v0.3.50 - 02.06.2026</div>
                    <div>&#8226; FIX: GitHub Pages zeigte Wappen-Platzhalter – index.html ist jetzt der Monolith</div>
                    <div>&#8226; NEU: template.html als leichtgewichtige Quelldatei für manage-v</div>
                    <div class="font-bold text-slate-400">v0.3.49 - 02.06.2026</div>
                    <div>&#8226; FIX: Changelog zeigte nur bis v0.3.42 – manage-v patcht jetzt auch app/modal.js direkt</div>
                    <div class="font-bold text-slate-400">v0.3.48 - 02.06.2026</div>
                    <div>&#8226; FIX: Syntax-Fehler core.js und modal.js – App lädt jetzt korrekt</div>
                    <div class="font-bold text-slate-400">v0.3.47 - 01.06.2026</div>
                    <div>&#8226; FIX: App startete nie – App.init()-Aufruf fehlte seit v0.3.44</div>
                    <div>&#8226; FIX: Mobile Sidebar-Drawer und Touch-Swipe wiederhergestellt</div>
                    <div class="font-bold text-slate-400">v0.3.46 - 01.06.2026</div>
                    <div>&#8226; NEU: 885 Vereinswappen als Dateien – game_data.js 6,5 MB → 348 KB</div>
                    <div>&#8226; NEU: manage-v bettet Wappen automatisch als Base64 in Monolith ein</div>
                    <div class="font-bold text-slate-400">v0.3.45 - 01.06.2026</div>
                    <div>&#8226; REFACTOR: App-Module in app/ Unterordner verschoben</div>
                    <div class="font-bold text-slate-400">v0.3.44 - 01.06.2026</div>
                    <div>&#8226; REFACTOR: app.js in 5 Module aufgeteilt (core/pokal/league/modal/dfb_logo)</div>
                    <div class="font-bold text-slate-400">v0.3.43 - 01.06.2026</div>
                    <div>&#8226; REFACTOR: App-Logik in app.js ausgelagert – index.html 280 KB → 12 KB</div>
                    <div class="font-bold text-slate-400">v0.3.42 - 01.06.2026</div>
                    <div>&#8226; NEU: Abschluss – Vereinswappen in Transfers-Tab und Relegations-Tab</div>
                    <div>&#8226; NEU: Abschluss – Liga-Wappen im Ligagrößen-Tab</div>
                    <div class="font-bold text-slate-400">v0.3.41 - 01.06.2026</div>
                    <div>&#8226; NEU: DFB-Pokal Tabs horizontal scrollbar (Touch)</div>
                    <div>&#8226; NEU: Runden-Status-Anzeige (Partien/Abgeschlossen)</div>
                    <div>&#8226; NEU: Ergebnisse ein-/ausklappbar</div>
                    <div>&#8226; NEU: Teilnehmerfeld 2-spaltig auf Mobile</div>
                    <div class="font-bold text-slate-400">v0.3.40 - 01.06.2026</div>
                    <div>&#8226; FIX: Mobile – Tabelle vollständig sichtbar (100dvh, padding-bottom 60px)</div>
                    <div>&#8226; FIX: Mobile – Tabelle ohne horizontales Scrollen (Diff+Info ausgeblendet, font 11px)</div>
                    <div>&#8226; NEU: DFB-Pokal Paarungen als Kartenlayout (kein h-Scroll)</div>
                    <div class="font-bold text-slate-400">v0.3.39 - 01.06.2026</div>
                    <div>&#8226; NEU: Sidebar als Touch-Drawer auf Mobile (Wischgeste + Hamburger-Button)</div>
                    <div>&#8226; NEU: Header zweizeilig auf Mobile – alle Buttons erreichbar</div>
                    <div>&#8226; FIX: Tabelle horizontal scrollbar, linker/unterer Rand auf Mobile</div>
                    <div class="font-bold text-slate-400">v0.3.38 - 31.05.2026</div>
                    <div>&#8226; FIX: Falsch zugewiesene Vereinswappen korrigiert (Sandhausen, Walldorf, Hoffenheim)</div>
                    <div>&#8226; NEU: VfR Aalen und Waldhof U21 Wappen ergänzt</div>
                    <div>&#8226; FIX: DFB-Pokal-Logo jetzt als Base64 – funktioniert auf GitHub Pages</div>
                    <div class="font-bold text-slate-400">v0.3.37 - 31.05.2026</div>
                    <div>&#8226; NEU: Ligen- und Verbandswappen als Mini-Icon in Seitenleiste und Liga-Header</div>
                    <div>&#8226; NEU: DFB-Pokal-Logo in Sidebar und Header</div>
                    <div>&#8226; NEU: Echte Vereinswappen für SV Meppen, Viktoria Aschaffenburg, Borussia Neunkirchen, SSV Ulm, Waldhof Mannheim, SC Freiburg, VfR Aalen</div>
                    <div class="font-bold text-slate-400">v0.3.36 - 31.05.2026</div>
                    <div>&#8226; NEU: Ligen- und Verbandswappen als Mini-Icon in der Seitenleiste</div>
                    <div>&#8226; NEU: Liga-Logo im Header beim Öffnen einer Liga</div>
                    <div class="font-bold text-slate-400">v0.3.35 - 31.05.2026</div>
                    <div>&#8226; NEU: Teilnehmerfeld-Tab im DFB-Pokal – 64 Teams nach Liga gruppiert, Wappen, sortiert nach Vorsaison-Abschlusstabelle</div>
                    <div class="font-bold text-slate-400">v0.3.34 - 31.05.2026</div>
                    <div>&#8226; FIX: Jede Saison hat eigenen DFB-Pokal – History korrekt gespeichert</div>
                    <div>&#8226; FIX: Saisonnavigation (<>) funktioniert jetzt im DFB-Pokal-Tab</div>
                    <div>&#8226; FIX: DFB-Pokal wird in Multi-Saison-Simulation korrekt gespielt (Spieltag 1 initialisiert neuen Pokal)</div>
                    <div class="font-bold text-slate-400">v0.3.33 - 31.05.2026</div>
                    <div>&#8226; FIX: Pokal-Ergebnisse leistungsgerecht – Noise +-8 statt +-20, Tore skalieren mit Staerkeunterschied</div>
                    <div>&#8226; NEU: Wappen in Spielergebnisse und Bracket</div>
                    <div>&#8226; NEU: Volle Vereinsnamen + Liga in Klammern bei Ergebnissen und Bracket</div>
                    <div class="font-bold text-slate-400">v0.3.32 - 31.05.2026</div>
                    <div>&#8226; NEU: DFB-Pokal mit 64 Teams (L1+L2+L3+8xRL4), 6 Runden auf ST 2/8/14/20/27/34</div>
                    <div>&#8226; NEU: Pokal-Tab in Sidebar mit rotem NEU-Badge</div>
                    <div>&#8226; NEU: Bracket-Ansicht mit allen Runden</div>
                    <div class="font-bold text-slate-400">v0.3.31 - 31.05.2026</div>
                    <div>&#8226; FIX: Vereinswappen fehlten in Archiv-Saisons nach Seitenreload (id fehlte im lean-History-Format)</div>
                    <div>&#8226; FIX: History-Sanitize in loadGame: id/thumb/strength werden beim Laden automatisch ergänzt</div>
                    <div class="font-bold text-slate-400">v0.3.30 - 31.05.2026</div>
                    <div>&#8226; FIX: Stärkewerte in Archiv-Ansicht zeigen nun den damaligen Wert (nicht aktuellen)</div>
                    <div>&#8226; FIX: Alte Saves ohne strength-Daten: Schätzung aus historischer Ligastufe (Bundesliga ~90, 8.Liga ~20)</div>
                    <div class="font-bold text-slate-400">v0.3.29 - 31.05.2026</div>
                    <div>&#8226; FIX: Archiv-Saisons zeigten immer aktuelle Saison (viewHistoryOffset vs. history[]-Index-Mismatch nach Reload)</div>
                    <div>&#8226; FIX: Wappen und Stärkewerte in Archiv-Ansicht (strength in lean history gespeichert, thumb aus GAME_DATA als Fallback)</div>
                    <div class="font-bold text-slate-400">v0.3.28 - 31.05.2026</div>
                    <div>&#8226; FIX: Simulieren/Woche-Buttons wurden zu früh deaktiviert wenn aktive Liga kürzer als längste Liga (z.B. BL 34 vs 3.Liga 38 Spieltage)</div>
                    <div class="font-bold text-slate-400">v0.3.27 - 31.05.2026</div>
                    <div>&#8226; FIX: Abschluss-Button blieb nach Archiv-Ansicht dauerhaft deaktiviert</div>
                    <div>&#8226; NEU: Multi-Saison-Button simuliert N Saisons am Stück und stoppt bei erstem Fehler</div>
                    <div>&#8226; NEU: Debug-Log zeigt Engine-Events mit Sanity-Checks (orphane Teams, Liga-Größen, totalMatchdays)</div>
                    <div class="font-bold text-slate-400">v0.3.26 - 31.05.2026</div>
                    <div>&#8226; NEU: Ligastufen-Badges mit Farbverlauf (Gold→Cyan) in der Sidebar</div>
                    <div>&#8226; NEU: Liga-ID in Klammern je Eintrag</div>
                    <div>&#8226; NEU: Weiße Trennlinie zwischen Ligastufen</div>
                    <div>&#8226; NEU: Stärkewert in Klammern hinter Vereinsname</div>
                    <div class="font-bold text-slate-400">v0.3.25 - 31.05.2026</div>
                    <div>&#8226; FIX: k-Parität-Tiebreaker – 18 und 20 Teams: exakt 2H nach 4 Runden und 6H nach 12 Runden (100% aller Shuffles)</div>
                    <div>&#8226; FIX: Spielfrei-Ligen (ungerade Teams): bestmögliche Alternierung trotz Pausen</div>
                    <div class="font-bold text-slate-400">v0.3.24 - 31.05.2026</div>
                    <div>&#8226; FIX: Tag X/N zeigt liga-spezifische Spieltagzahl (BL=34, 3.Liga=38 etc.)</div>
                    <div>&#8226; FIX: Erste Spieltage gleichmäßig verteilt – max. 2 Heimspiele in 3 Runden, max. 2–3 konsekutiv statt 4</div>
                    <div class="font-bold text-slate-400">v0.3.23 - 30.05.2026</div>
                    <div>&#8226; FIX: Greedy H/A-Zuweisung – wer zuletzt auswärts war spielt heim, max. 3–4 konsekutiv statt bis zu 17</div>
                    <div>&#8226; FIX: Spielfrei (ungerade Teamzahl) korrekt behandelt – pausierte Teams behalten letzten Status</div>
                    <div class="font-bold text-slate-400">v0.3.22 - 30.05.2026</div>
                    <div>&#8226; FIX: Berger-Spielplan – kein Looping mehr, jede Liga exakt (n-1)×2 Runden, totalMatchdays dynamisch</div>
                    <div>&#8226; FIX: seasonResults wird gespeichert – homeStats/awayStats nach Reload aus Spielhistorie rekonstruierbar</div>
                    <div class="font-bold text-slate-400">v0.3.22 - 30.05.2026</div>
                    <div>&#8226; NEU: Berger-Algorithmus – fixer Spielplan, jedes Team 1x pro Spieltag, Hinrunde+Rückrunde mit getauschtem Heimrecht</div>
                    <div>&#8226; NEU: leichter Heimvorteil (+3 Performance) in simulateMatch</div>
                    <div class="font-bold text-slate-400">v0.3.21 - 30.05.2026</div>
                    <div>&#8226; FIX: Heim/Auswärts-Toggle funktioniert jetzt auch nach Laden alter Spielstände</div>
                    <div class="font-bold text-slate-400">v0.3.20 - 30.05.2026</div>
                    <div>&#8226; NEU: DFL-Tiebreaker vollständig – Direktvergleich (H2H-Pkt/GD/Tore/Auswärtstore) + alle Auswärtstore</div>
                    <div>&#8226; NEU: Heim- und Auswärtstabelle – Toggle Gesamt/Heim/Auswärts pro Liga</div>
                    <div>&#8226; NEU: Home/Away-Stats werden pro Spieltag separat erfasst</div>
                    <div class="font-bold text-slate-400">v0.3.19 - 30.05.2026</div>
                    <div>&#8226; FIX: Tiebreaker GF statt GA – entspricht DFL-Standard (Freiburg 3:1 vor Heidenheim 2:0 korrekt)</div>
                    <div>&#8226; NEU: Tabellenformat Pl./Mannschaft/Spiele/G./U./V. + geteilte Platzierungen</div>
                    <div>&#8226; FIX: Verlierer in Spieltagsleiste rot</div>
                    <div class="font-bold text-slate-400">v0.3.17 - 30.05.2026</div>
                    <div>&#8226; NEU: Spieltagsanzeige – Paarungen mit Ergebnis oberhalb der Ligatabelle sichtbar</div>
                    <div>&#8226; NEU: Torzahl skaliert mit Leistungsvorsprung (eng=max 2, mittel=max 3, gross=max 4)</div>
                    <div class="font-bold text-slate-400">v0.3.16 - 30.05.2026</div>
                    <div>&#8226; NEU: Spieltag-Simulation als echte 1v1-Duelle (kein Solo-Schwellenwert mehr)</div>
                    <div>&#8226; NEU: simulateMatch proportional — Staerkeunterschied bestimmt Wahrscheinlichkeit mit ±20 Rauschen</div>
                    <div>&#8226; FIX: tote entry()-Funktion aus showChangelog entfernt</div>
                    <div class="font-bold text-slate-400">v0.3.15 - 30.05.2026</div>
                    <div>&#8226; FIX: SyntaxError – showChangelog Template-Literal war nie geschlossen (Spiel lief nie ohne Cache-Save)</div>
                    <div>&#8226; FIX: exportSeasonReport als eigenstaendige Funktion wiederhergestellt</div>
                    <div class="font-bold text-slate-400">v0.3.14 - 30.05.2026</div>
                    <div>&#8226; FIX: Reset-Freeze v2 — direkter Spread-Copy ohne JSON-Overhead</div>
                    <div>&#8226; FIX: Init-Fehler jetzt sichtbar im UI statt stummer Lade...</div>
                    <div class="font-bold text-slate-400">v0.3.13 - 30.05.2026</div>
                    <div>&#8226; FIX: Reset-Freeze — base64-Thumbs werden beim Fresh-Init nicht mehr kopiert (JSON-Replacer)</div>
                    <div class="font-bold text-slate-400">v0.3.12 - 30.05.2026</div>
                    <div>&#8226; FIX: manage-v.ps1 patcht Changelog jetzt auch in index.html (bisher nur in versionierter HTML)</div>
                    <div>&#8226; NEU: CHANGELOG.md – alle 24 Versionen v0.1.2–v0.3.12 dauerhaft im Repo dokumentiert</div>
                    <div class="font-bold text-slate-400">v0.3.11</div>
                                                <div>&#8226; FIX: OL Hessen target 18→17 (neues Gleichgewicht nach Hessen-Swap)</div>
                                                <div>&#8226; FIX: Berlin-Liga 18 Teams lat=0 → 52.52/13.4 (Staffel-Balancing funktioniert jetzt für alle Berliner Teams)</div>
                    <div class="font-bold text-slate-400">v0.3.10</div>
                                                <div>&#8226; FIX: Berlin Landesliga – alle 26 Teams hatten lat=0 → balanceGroup brach ab → kein Ausgleich</div>
                                                <div>&#8226; FIX: lat-Axis nutzt jetzt l.target statt ceil(total/n) → respektiert Liga-Zielgröße bei Überschuss</div>
                    <div class="font-bold text-slate-400">v0.3.9</div>
                                                <div>&#8226; FIX: TuS Rüssingen Regions-Tag korrigiert (Vorderpfalz→Westpfalz) — behebt BL-Kaskade</div>
                                                <div>&#8226; FIX: Hessen-Swap: Griesheim+Darmstadt→VL Süd, Erlensee→VL Süd, Ederbergland+Kassel→OL Hessen</div>
                                                <div>&#8226; FIX: OL Hessen jetzt 6/6/6 Nord/Mitte/Süd → stabiler 1-zu-1-Fluss in alle VL</div>
                                                <div>&#8226; FIX: VL Hessen Targets: Nord=11 Mitte=10 Süd=15 (Gleichgewicht)</div>
                    <div class="font-bold text-slate-400">v0.3.8</div>
                                                <div>&#8226; FIX: 15 Liga-Targets auf Werkstatt TM2026 ausgerichtet (Bayern LL, Westfalenliga, NOFV, u.a.)</div>
                                                <div>&#8226; FIX: Überschuss-Teams genullt (Bayern Südwest -5, Westfalenliga -5, Sachsenliga -3, VL Württemberg -3, u.a.)</div>
                                                <div>&#8226; NEU: NOFV-Oberliga Nord/Süd je +2 Teams aus Null-Pool aufgefüllt</div>
                                                <div>&#8226; NEU: Liga-Zuordnungen.xlsx Soll-Werte + Vereine-Sheet aktualisiert (1003 Teams)</div>
                    <div class="font-bold text-slate-400">v0.3.7</div>
                                                <div>&#8226; FIX: SCHRUMPF-SCHUTZ – maxLimit war hartkodiert 20 statt l.target → OL Niedersachsen +2-Überschuss wird jetzt selbst korrigiert</div>
                                                <div>&#8226; FIX: Westfalenliga 1 (6-25) Zentroid 51.9 → 51.7 (persistenter +1 diff)</div>
                    <div class="font-bold text-slate-400">v0.3.6</div>
                                                <div>&#8226; FIX: LL Bayern Nordost (6-32) Zentroid 49.5/12.0 → 49.7/12.8 (Oberpfalz/Weiden-Achse, behebt -4 Teams über 3 Saisons)</div>
                    <div class="font-bold text-slate-400">v0.3.5</div>
                                                <div>&#8226; FIX: GEO_BLOCKED – Weser-Ems/Lüneburg/Hannover/Braunschweig formal geo_gesperrt</div>
                                                <div>&#8226; FIX: Südbaden-Bug – 'Baden'-Keyword traf 'Südbaden' nicht (case-mismatch), neues Keyword 'Südbaden'</div>
                                                <div>&#8226; FIX: functions.schema.json – Zeilennummern + exportSeasonReport eingetragen</div>
                    <div class="font-bold text-slate-400">v0.3.4</div>
                                                <div>&#8226; NEU: Liga-Zuordnungen.xlsx committed (Ligen-Sheet + Vereine-Sheet mit vollständigem Ligabaum-Pfad)</div>
                    <div class="font-bold text-slate-400">v0.3.3</div>
                                                <div>&#8226; FIX: LEAGUE_CENTERS – Einträge für fix-gesperrte Ligen entfernt (6-14..6-17, 7-1/7-2, 8-1..8-4)</div>
                    <div class="font-bold text-slate-400">v0.3.2</div>
                                                <div>&#8226; FIX: NOFV-Oberliga Nord/Süd als sibling (Grenzregionen SA/Brandenburg)</div>
                                                <div>&#8226; FIX: LL Südwest Ost/West fix gesperrt (war sibling)</div>
                                                <div>&#8226; FIX: LL Weser-Ems/Lüneburg/Hannover/Braunschweig fix gesperrt</div>
                                                <div>&#8226; FIX: BL Rheinhessen/Vorderpfalz/Nahe/Westpfalz fix + korrekte Eltern-Zuordnung</div>
                                                <div>&#8226; FIX: Liga-Zuordnungen.xlsx aktualisiert</div>
                    <div class="font-bold text-slate-400">v0.3.1</div>
                                                <div>&#8226; NEU: Liga-Zuordnungen.xlsx – alle Ligen nach Zuordnungstyp farbkodiert</div>
                                                <div>&#8226; NEU: schemas/league-balancing.schema.json – vollständige Geo-Balancierungs-Dokumentation</div>
                    <div class="font-bold text-slate-400">v0.3.0</div>
                                                <div>&#8226; NEU: axis:'geo' Zentroid-Balancierung fuer alle 13 Sibling-Gruppen</div>
                                                <div>&#8226; NEU: LEAGUE_CENTERS Konstante mit geografischen Schwerpunkten</div>
                                                <div>&#8226; NEU: schemas/league-balancing.schema.json – Ligakategorien + Zentroide dokumentiert</div>
                                                <div>&#8226; FIX: Bayern-Teams Gundelfingen/Ehekirchen/Oberweikertshofen Routing-Konsistenz</div>
                    <div class="font-bold text-slate-400">v0.2.3</div>
                                                <div>&#8226; REVERT: Oberweikertshofen/Gundelfingen leagueId-Änderung rückgängig – Bayern-Routing komplexer als erwartet</div>
                    <div class="font-bold text-slate-400">v0.2.2</div>
                                                <div>&#8226; FIX: Königsdorf/Merten (Mittelrhein-Staffeln), Düneberger SV (Hamburg), Oberweikertshofen/Gundelfingen (Bayern) – leagueId-Mismatches behoben</div>
                    <div class="font-bold text-slate-400">v0.2.1</div>
                                                <div>&#8226; FIX: Phantom-pending_incoming-Bug bei SCHRUMPF-SCHUTZ behoben</div>
                                                <div>&#8226; NEU: SIBLING_GROUPS Geo-Balancierung fuer Bayernligas</div>
                                                <div>&#8226; FIX: baseDownSlots auf Anzahl Feeder-Ligen begrenzt (Math.min)</div>
                    <div class="font-bold text-slate-400">v0.2.0</div>
                                                <div>&#8226; NEU: ID-basiertes Ligabaum-Routing via REGION_TO_LEAGUE_ID + UP_MAP</div>
                                                <div>&#8226; FIX: Terminal-Ligen ohne Abstiegsebene planen keine Fehlrouting-Abstiege mehr</div>
                                                <div>&#8226; FIX: Verbandsliga Südwest Overflow durch Südwest-Namenskollision</div>
                    <div class="font-bold text-slate-400">v0.1.9</div>
                                                <div>&#8226; FIX: REGION_TO_LEAGUE_ID + UP_MAP ersetzen String-Matching in findTarget</div>
                                                <div>&#8226; FIX: HARD_LINKS Level 5-6-7-8 vervollständigt</div>
                                                <div>&#8226; FIX: Südwest-Tie-Breaker eingegrenzt auf Regionalliga Südwest</div>
                    <div class="font-bold text-slate-400">v0.1.8</div>
                                                <div>&#8226; NEU: JSON-Export-Button im Ligagrößen-Tab – lädt vollständigen Saisonbericht als .json herunter</div>
                    <div class="font-bold text-slate-400">v0.1.7</div>
                                                <div>&#8226; FIX: PRE-FLIGHT zählt jetzt Auf- und Abstiege – 3.Liga bleibt exakt auf 20</div>
                                                <div>&#8226; FIX: SCHRUMPF-SCHUTZ nutzt liga-spezifische pending_incoming statt globalen Zähler</div>
                    <div class="font-bold text-slate-400">v0.1.6</div>
                                                <div>&#8226; FIX: Changelog aktuell-Tag dynamisch via VERSION-Konstante</div>
                                                <div>&#8226; FIX: Versionen v0.1.2–v0.1.5 rückwirkend nachgetragen</div>
                    <div class="font-bold text-slate-400">v0.1.5</div>
                                                <div>&#8226; FIX: Regionalliga-Aufstieg zur 3. Liga funktioniert korrekt</div>
                                                <div>&#8226; FIX: Nordost wurde in Jahr 0 fälschlich als Direktaufsteiger gewertet (Substring-Bug)</div>
                    <div class="font-bold text-slate-400">v0.1.4</div>
                                                <div>&#8226; FIX: localStorage voll nach vielen Saisons - History auf 10 Eintraege und Minimaldaten beschraenkt</div>
                    <div class="font-bold text-slate-400">v0.1.3</div>
                                                <div>&#8226; FIX: Level 4->3 Aufstiege funktionierten nie - findTarget gab null zurueck bei nationalen Ligen</div>
                                                <div>&#8226; FIX: Relegation-Tab zeigte immer leer - resetSeason loeschte Ergebnisse vor dem Return</div>
                    <div class="font-bold text-slate-400">v0.1.2</div>
                                                <div>&#8226; NEU: Mindestgroessen-Schutz (3.Liga>=20, Regionalliga>=16, Oberliga>=14) - Ligen schrumpfen nicht mehr unbegrenzt</div>
                                                <div>&#8226; NEU: Relegation-Modal zeigt alle 5 Regionalliga-Ergebnisse (Direktaufsteiger + Playoff)</div>
                                                <div>&#8226; FIX: Relegation-Tab war immer leer - Tab-Reihenfolge korrigiert</div>
                                                <div>&#8226; NEU: Ligatabellen: Direktaufstieg vs. Playoff korrekt beschriftet</div>
        </div>
    `;
    this.openModal('Changelog', html);
},

// y = Saison, ohne y die zuletzt abgeschlossene. Immer aus den Schnappschüssen (_swExport): die Umzugsliste der Engine kennt spätere
// Staffelausgleiche nicht und nannte bei einzelnen Vereinen die falsche Zielliga (24.12.2026).
// Saison = die ABGESCHLOSSENE (nach dem Wechsel liefert getFormattedSeason schon die neue – so hieß die Datei bis 12/2026 falsch)
exportSeasonReport: function(y) {
    const H = Engine.history || [], report = H.length ? this._swExport(y || H[H.length - 1].year) : null;
    if(!report) return;
    const season = report.season;
    const data = { season: season, migrations: report.migrations, stats: report.stats, relegation: report.relegation };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `saison-${season.replace('/', '-')}-bericht.json`;
    a.click();
},

showRules: function() {
    const info = Engine.getPromotionInfo();
    const html = `<h3>Aufstiegsregelung zur 3. Liga (Jahr ${info.year+1}/3)</h3>
        <p><b>Direkt:</b> ${info.direct.join(", ")}</p>
        <p><b>Relegation:</b> ${info.playoff.join(" vs ")}</p>
        <h3>Aufstieg in die Regionalliga${Engine._rundenAn() ? '' : ' (ab der nächsten Saison)'}</h3>
        <p><b>Nord:</b> Meister Niedersachsen direkt. Meister Bremen, Hamburg, Schleswig-Holstein und Zweiter Niedersachsen spielen um zwei Plätze.</p>
        <p><b>Südwest:</b> drei Meister direkt, die drei Zweiten spielen um einen Platz.</p>
        <p><b>Bayern:</b> zwei Meister direkt, die beiden Zweiten in der Relegation gegen die zwei Regionalligisten über den Abstiegsplätzen.</p>
        <p><b>Nordost, West:</b> nur die Meister.</p>
        <h3>Aufstieg in Oberliga und Ebene 6${Engine._grpAn() ? '' : ' (ab der nächsten Saison)'}</h3>
        <p>Die Meister steigen direkt auf. Dazu spielen die Zweiten:</p>
        <p><b>Baden-Württemberg:</b> Baden gegen Südbaden, der Sieger gegen Württemberg, ein Platz.</p>
        <p><b>Hessenliga:</b> die drei Zweiten und der Hessenligist über den Abstiegsplätzen, Halbfinale und Endspiel, ein Platz.</p>
        <p><b>Rheinland-Pfalz/Saar, Rheinlandliga:</b> Dreierrunde der Zweiten, ein Platz.</p>
        <p><b>Bayernligen:</b> die fünf Zweiten der Landesligen gegen die fünf Bayernligisten über den Abstiegsplätzen.</p>
        <p><b>Schleswig-Holstein, Verbandsliga Südwest, Saarlandliga:</b> die beiden Zweiten um einen Platz; in Schleswig-Holstein rückt auch der Verlierer nach, wenn noch ein Platz frei ist.</p>
        <p><b>Hamburg:</b> die beiden Zweiten; der Sieger steigt nur auf, wenn ein Platz frei ist.</p>
        <p><b>NOFV-Oberligen:</b> Bei ungerader Zahl von Absteigern spielen die beiden Vereine über den Abstiegsplätzen gegeneinander, der Verlierer steigt ab.</p>`;
    this.openModal("Regelwerk", html, false);
},

// Reiter „Relegation“ im Saisonabschlussbericht: je Duell Heim | Ergebnis | Gast in festen Spalten, Sieger fett, darunter die Folge;
// Direktaufsteiger gesammelt in einer Karte, in denselben Spalten (Verein | ▲ | Liga)
_releBericht: function(liste, flach) {   // flach = ohne zugeklappten Block (Liga-Ansicht vergangener Saisons)
    const T = id => Engine.teams[id] || GAME_DATA.teams[id] || {}, esc = s => String(s).replace(/</g, '&lt;');
    const wp = id => T(id).thumb ? `<img src="${T(id).thumb}" class="wp" loading="lazy">` : '';
    const ART = { '1.BL/2.BL': ['Relegation Bundesliga', 'bleibt in der Bundesliga', 'steigt in die Bundesliga auf'],
                  '2.BL/3.L': ['Relegation 2. Bundesliga', 'bleibt in der 2. Bundesliga', 'steigt in die 2. Bundesliga auf'],
                  'Aufstieg 3.L': ['Aufstiegsspiele zur 3. Liga', 'steigt in die 3. Liga auf', 'steigt in die 3. Liga auf'],
                  'RL Bayern/BYL Nord': ['Relegation Regionalliga Bayern · Bayernliga Nord', 'bleibt in der Regionalliga', 'steigt in die Regionalliga auf'],
                  'RL Bayern/BYL Süd': ['Relegation Regionalliga Bayern · Bayernliga Süd', 'bleibt in der Regionalliga', 'steigt in die Regionalliga auf'] };
    const unten = r => !flach && (!!r.k || (r.runde && !!(Engine._RUNDEN[r.runde.k] || {}).ab));   // Oberliga und Ebene 6: eigener, zugeklappter Block
    const duell = r => {
        const k = String(r.match).split(':')[0], a = ART[k] || [r.k ? Engine._RELE[r.k].name : k, '', ''], m = /^(\d+:\d+) \(([^,]+), ([^)]+)\)(.*)$/.exec(r.result || '');
        const seite = (id, c) => `<span class="rele-t ${c}${r.winnerId === id ? ' rele-w' : ''}" onclick="App.showSteckbrief('${id}')">${c === 'rele-h' ? '' : wp(id)}<span class="rele-n${App._langWort(esc(T(id).name || id))}">${esc(T(id).name || id)}</span>${c === 'rele-h' ? wp(id) : ''}</span>`;
        const folge = r.folge || (r.winnerId === r.hId ? a[1] : a[2]), ein = !m && /^(\d+:\d+)\s*(.*)$/.exec(r.result || '');   // ein Spiel auf neutralem Platz
        return `<div class="rele-k" style="border-left-color:${r.color || 'gold'}"><div class="rele-kopf">${esc(a[0])}</div>
            <div class="rele-p">${seite(r.hId, 'rele-h')}<b class="rele-e">${m ? m[1] : ein ? ein[1] : esc(r.result || '')}</b>${seite(r.aId, 'rele-a')}</div>
            <div class="rele-fuss">${m ? `${m[2]} · ${m[3]}${m[4]}` : ein && ein[2] ? esc(ein[2]) : ''}${folge ? `${m || (ein && ein[2]) ? ' – ' : ''}${esc(T(r.winnerId).name || r.winner)} ${folge}` : ''}</div></div>`;
    };
    const duelle = liste.filter(r => r.hId && r.aId && !unten(r)).map(duell).join('');
    const direkt = liste.filter(r => !(r.hId && r.aId) && !r.runde);
    const runde = r => `<div class="rele-k" style="border-left-color:${r.color}"><div class="rele-kopf">${esc(r.match)}</div>${this._rundeArchHtml(r.runde)}</div>`;
    const runden = liste.filter(r => r.runde && !unten(r)).map(runde).join(''), U = liste.filter(unten);
    const tiefer = U.length ? `<details class="rele-unten"><summary>Oberliga und Ebene 6 (${U.length})</summary>${U.map(r => r.runde ? runde(r) : duell(r)).join('')}</details>` : '';
    return duelle + runden + (direkt.length ? `<div class="rele-k" style="border-left-color:var(--c-fix-up)"><div class="rele-kopf">Direkt in die 3. Liga</div>`
        + direkt.map(r => `<div class="rele-d"><span class="rele-t rele-h rele-w" onclick="App.showSteckbrief('${r.winnerId}')"><span class="rele-n${App._langWort(esc(r.winner))}">${esc(r.winner)}</span>${wp(r.winnerId)}</span><span class="rele-auf">▲</span><span class="rele-l">${esc(r.match)}</span></div>`).join('') + '</div>' : '') + tiefer;
},

// Vereinsname mit sehr langem Wort (Großschwarzenlohe): am Handy kleiner, sonst bricht er im Relegationsbericht mitten im Wort um
_langWort: function(n) { return /[^\s\/-]{16,}/.test(n) ? ' rele-lang' : ''; },

// Sonder-Relegation im Abschlussbericht und unter Saisonwechsel → Relegation (Fix-Liste „im Off-Season-Fenster erwähnt“, 26.12.2026):
// je Bodenliga eine Karte wie bei den Duellen – entscheidendes Spiel, unter jedem Verein sein Weg dorthin (Amateurpokal, Halbfinale), Folge. A = Amateurpokal der Saison.
_sonderBericht: function(A) {
    const SR = (A && A.sonder) || [];
    if (!SR.length) return '';
    const T = id => Engine.teams[id] || GAME_DATA.teams[id] || {}, esc = s => String(s).replace(/</g, '&lt;');
    const nm = id => esc(T(id).name || id), ln = l => esc((Engine.leagues[l] || {}).name || l);
    const wp = id => T(id).thumb ? `<img src="${T(id).thumb}" class="wp" loading="lazy">` : '';
    const zus = m => m.penalties ? ' i.E.' : m.nv ? ' n.V.' : '';
    const spiel = m => { const s = (id, c) => `<span class="rele-t ${c}${m.winnerId === id ? ' rele-w' : ''}" onclick="App.showSteckbrief('${id}')">${c === 'rele-h' ? '' : wp(id)}<span class="rele-n${App._langWort(nm(id))}">${nm(id)}</span>${c === 'rele-h' ? wp(id) : ''}</span>`;
        return `<div class="rele-p">${s(m.hId, 'rele-h')}<b class="rele-e">${m.hGoals}:${m.aGoals}</b>${s(m.aId, 'rele-a')}</div>`; };
    return `<div class="rele-sonder">Sonder-Relegation – freie Plätze nach Zwangsabstieg oder Rückzug</div>` + SR.map(sr => {
        const gespielt = sr.spiele.filter(m => m.winnerId), ent = gespielt.filter(m => sr.frei > 1 || m.r === 'Finale'), hf = gespielt.filter(m => !ent.includes(m));
        // Weg eines Vereins: Ausscheiden im Amateurpokal (deshalb im Feld), dann sein Halbfinale – Ergebnisse aus seiner Sicht
        const pokal = id => { const c = sr.kand.find(x => x.id === id) || {};
            return c.r ? `Amateurpokal bis ${esc(c.r)}: ${c.e}${c.x === 'ie' ? ' i.E.' : c.x === 'nv' ? ' n.V.' : ''} gegen ${nm(c.g)}` : 'Ohne Spiel im Amateurpokal'; };
        const halb = id => { const m = hf.find(x => x.hId === id || x.aId === id), h = m && m.hId === id;
            return m ? `Halbfinale: ${h ? m.hGoals : m.aGoals}:${h ? m.aGoals : m.hGoals}${zus(m)} gegen ${nm(h ? m.aId : m.hId)}` : hf.length ? 'Halbfinale: Freilos' : ''; };
        const weg = m => `<div class="rele-p rele-weg">${[m.hId, m.aId].map(id => `<div>${[pokal(id), halb(id)].filter(Boolean).map(z => `<div>${z}</div>`).join('')}</div>`).join('<span class="rele-e"></span>')}</div>`;
        const direkt = sr.auf.filter(id => !sr.spiele.some(m => m.hId === id || m.aId === id));
        const folge = sr.auf.length ? `${sr.auf.map(nm).join(', ')} ${sr.auf.length > 1 ? 'steigen' : 'steigt'} auf` : 'Kein Aufsteiger';
        return `<div class="rele-k" style="border-left-color:var(--c-var-up)"><div class="rele-kopf">${ln(sr.lid)} · frei durch ${(sr.ausl || []).map(a => nm(a.id)).join(', ') || '–'}</div>
            ${ent.map(m => spiel(m) + weg(m)).join('')}${direkt.map(id => `<div class="rele-fuss" style="text-align:center">${nm(id)} direkt – ${pokal(id)}</div>`).join('')}<div class="rele-fuss" style="text-align:center">${ent.length === 1 && zus(ent[0]) ? zus(ent[0]).trim() + ' – ' : ''}${folge}</div></div>`;
    }).join('');
},

showSeasonEnd: function() {
    if(Engine.currentMatchday < Engine.totalMatchdays) {
        if(!confirm("Saison nicht beendet. Trotzdem abschließen?")) return;
    }
    Engine.processSeasonTransition();
    Engine.saveGame();
    this.showSaisonabschluss(Engine.history[Engine.history.length - 1].year);
    this.updateStatus();
    this.loadLeague(this.activeLeague);
},

// Fenster des Abschlussberichts, ohne die Saison abzuschließen – deshalb für ‹ › wiederholbar (app/nav_verlauf.js).
// y = gespielte Saison, tab = rele | log | stats, swY/sort = Stand im Reiter Ligabewegungen
showSaisonabschluss: function(y, tab, swY, sort) {
    if (sort) this._swOpt.sort = sort;
    const HE = Engine.history.find(h => h.year === y), R = ((Engine.archive && Engine.archive.relegation) || []).find(r => r.y === y);
    const releHtml = this._releBericht((R && R.results) || []) + this._sonderBericht(HE && HE.amateurpokal);
    // Ligabewegungen: dieselbe Ansicht wie ···-Menü → Saisonwechsel (app/saisonwechsel.js, sortiert, Saisonwähler)
    const logHtml = `<div id="sw-box" class="sw-box">${this._swHtml(swY || y)}</div>`;

    // Ligagrößen: vorher → nachher je Liga mit Zu-/Abfluss nach Richtung und Band (app/saisonwechsel.js, Reiter „Ligagrößen“)
    const statsHtml = "<div style='text-align:right;margin-bottom:8px;'><button class='btn btn-info' onclick='App.exportSeasonReport(\"" + y + "\")'>⬇ JSON Export</button></div>"
        + `<div class="sw-box" data-fest="gr">${this._swHtml(y, 'gr', true)}</div>`;

    document.getElementById('modal-tabs').style.display = 'flex';
    document.getElementById('modal-body').innerHTML = `
        <div id="view-rele">${releHtml}</div>
        <div id="view-log" style="display:none;">${logHtml}</div>
        <div id="view-stats" style="display:none;">${statsHtml}</div>
    `;
    this.openModal("Saison\u00ADabschluss\u00ADbericht", null, true);   // weiche Trennstellen fürs Handy
    this.switchTab(tab || 'rele');
},

switchTab: function(tab) {
    ['rele','log','stats'].forEach(t => document.getElementById('view-'+t).style.display = 'none');
    document.getElementById('view-'+tab).style.display = 'block';
    document.querySelectorAll('#modal-tabs .tab').forEach(t => t.classList.toggle('active', (t.getAttribute('onclick') || '').includes("'" + tab + "'")));
    const m = this._navModal; if (m && m.fn === 'showSaisonabschluss') m.args[1] = tab;   // ‹ › führt in diesen Reiter zurück
},

openModal: function(title, content, showTabs) {
    document.getElementById('modal-title').innerText = title;
    if(content) document.getElementById('modal-body').innerHTML = content;
    document.getElementById('modal-tabs').style.display = showTabs ? 'flex' : 'none';
    const mc = document.querySelector('.modal-content');
    if (mc) mc.style.maxWidth = '';
    document.getElementById('modal').style.display = 'flex';
},

setTableView: function(v) { this.tableView = v; this.loadLeague(this.activeLeague); },

showLeagueSizes: function() {
    const counts = {};
    Object.values(Engine.teams).forEach(t => { if (t.leagueId) counts[t.leagueId] = (counts[t.leagueId] || 0) + 1; });
    const sorted = Object.values(Engine.leagues).sort((a,b) => a.level - b.level || a.name.localeCompare(b.name));
    const rows = sorted.map(l => {
        const n = counts[l.id] || 0;
        const tgt = l.target || 18;
        const mn = l.min != null ? l.min : tgt;
        const mx = l.max != null ? l.max : tgt;
        const diff = n - tgt;
        const inBand = n >= mn && n <= mx;
        let col = n < 6 ? '#dc2626' : !inBand ? '#f59e0b' : '#10b981';
        return `<tr style="border-bottom:1px solid #1e293b">
            <td style="padding:2px 6px;color:#64748b;font-size:11px">${l.level}</td>
            <td style="padding:2px 6px;white-space:nowrap">${l.name}</td>
            <td style="padding:2px 6px;text-align:center;font-weight:bold;color:${col}">${n}</td>
            <td style="padding:2px 6px;text-align:center;color:#475569">${tgt}</td>
            <td style="padding:2px 6px;text-align:center;color:#475569;white-space:nowrap">${mn}-${mx}</td>
            <td style="padding:2px 6px;text-align:center;color:${diff > 5 ? '#f97316' : diff < -2 ? '#f59e0b' : '#475569'}">${diff > 0 ? '+' : ''}${diff}</td>
        </tr>`;
    }).join('');
    const anomalien = sorted.filter(l => { const n = counts[l.id]||0; const mn = l.min != null ? l.min : (l.target||18); const mx = l.max != null ? l.max : (l.target||18); return n < mn || n > mx; }).length;
    App.openModal(`⚖️ Liga-Größen${anomalien ? ' ⚠ '+anomalien+' Anomalien' : ''}`,
        `<div style="font-size:12px">
        <div style="text-align:right;margin-bottom:6px"><button class="btn btn-info" onclick="App.exportLeagueSizes()">📋 JSON-Export</button></div>
        <div style="max-height:64vh;overflow-y:auto;overflow-x:auto">
        <table style="width:100%;border-collapse:collapse">
            <thead><tr style="background:var(--panel-2);color:var(--muted);font-size:11px">
                <th style="padding:3px 6px;text-align:left">Lvl</th>
                <th style="padding:3px 6px;text-align:left">Liga</th>
                <th style="padding:3px 6px">Teams</th>
                <th style="padding:3px 6px">Soll</th>
                <th style="padding:3px 6px">Band</th>
                <th style="padding:3px 6px">Diff</th>
            </tr></thead>
            <tbody>${rows}</tbody>
        </table></div></div>`, false);
},

// JSON-Export der Liga-Größen (Clipboard + Textarea-Fallback fürs Handy)
exportLeagueSizes: function() {
    const counts = {};
    Object.values(Engine.teams).forEach(t => { if (t.leagueId) counts[t.leagueId] = (counts[t.leagueId] || 0) + 1; });
    const sorted = Object.values(Engine.leagues).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    const data = {
        season: (Engine.getFormattedSeason ? Engine.getFormattedSeason() : null),
        offset: Engine.currentSeasonOffset,
        anomalies: sorted.filter(l => { const n = counts[l.id] || 0; const mn = l.min != null ? l.min : (l.target || 18); const mx = l.max != null ? l.max : (l.target || 18); return n < mn || n > mx; }).length,
        leagues: sorted.map(l => {
            const n = counts[l.id] || 0;
            return { id: l.id, name: l.name, lvl: l.level, teams: n, soll: l.target, min: l.min, max: l.max, diff: n - (l.target || 18) };
        })
    };
    const json = JSON.stringify(data);
    let copied = false;
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(json); copied = true; } } catch (e) {}
    App.openModal(`📋 Liga-Größen JSON${copied ? ' ✓ kopiert' : ''}`,
        `<div style="font-size:12px">
            <div style="color:var(--muted);margin-bottom:6px">${copied ? 'In die Zwischenablage kopiert – direkt einfügen.' : 'Tippen zum Auswählen, dann kopieren.'}</div>
            <textarea readonly onclick="this.select()" style="width:100%;height:52vh;font-family:monospace;font-size:11px;background:var(--panel-2);color:var(--text);border:1px solid var(--panel-3);border-radius:6px;padding:8px;box-sizing:border-box">${json}</textarea>
        </div>`, false);
},

// Geo-Routing-Diagnose: Vereine, die in einer Unterliga (Level>=6) weit von ihrem Liga-Schwerpunkt
// weg spielen = wahrscheinlich fehlgeroutet. Direkter Distanz-Check auf den aktuellen Stand.
_geoCheckData: function(thresholdKm) {
    const th = thresholdKm || 250;
    const teams = Object.values(Engine.teams);
    const cent = {};
    for (const id in Engine.leagues) {
        const ms = teams.filter(t => t.leagueId === id && t.lat && t.lon);
        if (ms.length) cent[id] = { lat: ms.reduce((a, t) => a + t.lat, 0) / ms.length, lon: ms.reduce((a, t) => a + t.lon, 0) / ms.length };
    }
    const hav = (a, b) => {
        const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLon = (b.lon - a.lon) * Math.PI / 180;
        const la1 = a.lat * Math.PI / 180, la2 = b.lat * Math.PI / 180;
        const x = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
        return 2 * R * Math.asin(Math.sqrt(x));
    };
    const viol = [];
    teams.forEach(t => {
        const L = Engine.leagues[t.leagueId];
        if (!L || L.level < 6 || !t.lat || !t.lon || !cent[t.leagueId]) return;
        const d = Math.round(hav(t, cent[t.leagueId]));
        if (d > th) {
            const home = Engine.resolveHomeLeagueId ? Engine.resolveHomeLeagueId(t) : null;
            viol.push({ team: t.name, km: d, leagueId: t.leagueId, leagueName: L.name, isReserve: !!t.isReserve, regions: t.regions || [], homeLeague: home ? (Engine.leagues[home] && Engine.leagues[home].name || home) : null });
        }
    });
    viol.sort((a, b) => b.km - a.km);
    return { threshold: th, viol: viol };
},

showGeoCheck: function() {
    const d = App._geoCheckData();
    const rows = d.viol.map(v => `<tr style="border-bottom:1px solid #1e293b">
        <td style="padding:2px 6px;white-space:nowrap">${v.team}${v.isReserve ? ' <span style="color:#f59e0b">II</span>' : ''}</td>
        <td style="padding:2px 6px;text-align:right;font-weight:bold;color:#f97316">${v.km}</td>
        <td style="padding:2px 6px;white-space:nowrap">${v.leagueName}</td>
        <td style="padding:2px 6px;white-space:nowrap;color:var(--muted)">${v.homeLeague || (v.regions[0] || '?')}</td>
    </tr>`).join('');
    App.openModal(`🧭 Geo-Check${d.viol.length ? ' ⚠ ' + d.viol.length + ' Fehlrouting' + (d.viol.length > 1 ? 's' : '') : ' ✓ sauber'}`,
        `<div style="font-size:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span style="color:var(--muted)">Vereine >${d.threshold} km vom Liga-Schwerpunkt (Level ≥6)</span>
            ${d.viol.length ? `<button class="btn btn-info" onclick="App.exportGeoCheck()">📋 JSON</button>` : ''}
        </div>
        ${d.viol.length ? `<div style="max-height:64vh;overflow:auto"><table style="width:100%;border-collapse:collapse">
            <thead><tr style="background:var(--panel-2);color:var(--muted);font-size:11px">
                <th style="padding:3px 6px;text-align:left">Verein</th><th style="padding:3px 6px;text-align:right">km</th>
                <th style="padding:3px 6px;text-align:left">spielt in</th><th style="padding:3px 6px;text-align:left">Heimat</th>
            </tr></thead><tbody>${rows}</tbody></table></div>`
            : `<div style="padding:12px 0;color:var(--c-var-up,#10b981)">Keine offensichtlichen Fehlroutings gefunden.</div>`}
        </div>`, false);
},

exportGeoCheck: function() {
    const d = App._geoCheckData();
    const data = { season: (Engine.getFormattedSeason ? Engine.getFormattedSeason() : null), offset: Engine.currentSeasonOffset, threshold: d.threshold, count: d.viol.length, violations: d.viol };
    const json = JSON.stringify(data);
    let copied = false;
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(json); copied = true; } } catch (e) {}
    App.openModal(`📋 Geo-Check JSON${copied ? ' ✓ kopiert' : ''}`,
        `<div style="font-size:12px">
            <div style="color:var(--muted);margin-bottom:6px">${copied ? 'In die Zwischenablage kopiert – direkt einfügen.' : 'Tippen zum Auswählen, dann kopieren.'}</div>
            <textarea readonly onclick="this.select()" style="width:100%;height:52vh;font-family:monospace;font-size:11px;background:var(--panel-2);color:var(--text);border:1px solid var(--panel-3);border-radius:6px;padding:8px;box-sizing:border-box">${json}</textarea>
        </div>`, false);
},

// Tag-Report: exakter Wächter für tag-basierte (NICHT-Geschwister) Ligen. Findet Vereine, deren
// Regions-Tag auf ihrem aktuellen Level eine ANDERE Liga vorgibt als die, in der sie spielen. Fängt
// genau die km-Lücke des Geo-Checks (Nachbarregionen sind km-nah). Geschwisterligen (geo-balanciert)
// sind ausgenommen – dort ist eine Abweichung gewollt.
_tagCheckData: function() {
    const sib = new Set();
    (Engine.SIBLING_GROUPS || []).forEach(g => (g.ids || g).forEach(id => sib.add(id)));
    const up = Engine.UP_MAP || {};
    const list = [];
    Object.values(Engine.teams).forEach(t => {
        const cur = t.leagueId;
        if (!cur || !Engine.leagues[cur]) return;
        const lvl = Engine.leagues[cur].level;
        const home = Engine.resolveHomeLeagueId ? Engine.resolveHomeLeagueId(t) : null;
        if (!home || !Engine.leagues[home]) return;
        // vom Heimat-Boden hoch bis zum aktuellen Level klettern → tag-korrekte Liga auf diesem Level
        let id = home, guard = 0;
        while (Engine.leagues[id] && Engine.leagues[id].level > lvl && guard++ < 12) id = up[id];
        if (!id || !Engine.leagues[id] || Engine.leagues[id].level !== lvl) return;
        if (id === cur) return;                  // korrekt eingeordnet
        if (sib.has(cur) || sib.has(id)) return; // Geschwister = geo-balanciert, kein Tag-Fehler
        list.push({ team: t.name, leagueName: Engine.leagues[cur].name, correctName: Engine.leagues[id].name, isReserve: !!t.isReserve });
    });
    list.sort((a, b) => a.correctName.localeCompare(b.correctName));
    return { count: list.length, list: list };
},

showTagCheck: function() {
    const d = App._tagCheckData();
    const shorten = n => (n || '').replace(/^(Bezirksliga|Landesliga|Verbandsliga|Oberliga|Regionalliga) /, '');
    const rows = d.list.map(v => `<tr style="border-bottom:1px solid #1e293b">
        <td style="padding:2px 6px">${v.team}${v.isReserve ? ' <span style="color:#f59e0b">II</span>' : ''}</td>
        <td style="padding:2px 6px;white-space:nowrap">${shorten(v.leagueName)}</td>
        <td style="padding:2px 6px;white-space:nowrap;color:var(--muted)">${shorten(v.correctName)}</td>
    </tr>`).join('');
    App.openModal(`🏷️ Tag-Report${d.count ? ' ⚠ ' + d.count + ' Tag-Konflikt' + (d.count > 1 ? 'e' : '') : ' ✓ sauber'}`,
        `<div style="font-size:12px">
        <div style="color:var(--muted);margin-bottom:6px">Vereine, deren Regions-Tag eine andere Liga vorgibt (Geschwisterligen ausgenommen)</div>
        ${d.count ? `<div style="max-height:64vh;overflow:auto"><table style="width:100%;border-collapse:collapse">
            <thead><tr style="background:var(--panel-2);color:var(--muted);font-size:11px">
                <th style="padding:3px 6px;text-align:left">Verein</th><th style="padding:3px 6px;text-align:left">spielt in</th>
                <th style="padding:3px 6px;text-align:left">Tag sagt</th>
            </tr></thead><tbody>${rows}</tbody></table></div>`
            : `<div style="padding:12px 0;color:var(--c-var-up,#10b981)">Alle tag-basierten Ligen sauber – jeder Verein in seinem offiziellen Bezirk.</div>`}
        </div>`, false);
},

megaSim: function() {
    // Vorgabe 10, höchstens MEGA_MAX je Lauf (Nutzer 28.10.2026: der alte Standard „0 = bis zum Abbruch“ lief unbemerkt bis 3501).
    // Gezählt wird ab der laufenden Saison: 10 Saisons ab 2025/26 = bis 2034/35.
    const MEGA_MAX = 250, j0 = Engine.startYear + Engine.currentSeasonOffset;
    const bis = k => App._seasonStrOf(j0 + k - 1);
    const inp = prompt(`Wie viele Saisons simulieren? (1–${MEGA_MAX})\nAb ${App._seasonStrOf(j0)}: 10 Saisons = bis ${bis(10)}, ${MEGA_MAX} = bis ${bis(MEGA_MAX)}`, "10");
    if (inp === null) return;
    const n = Math.min(MEGA_MAX, parseInt(inp) || 0);
    if (n < 1) return;
    const ziel = bis(n);

    const overlay = document.getElementById('megasim-overlay');
    const bar = document.getElementById('megasim-bar');
    const counter = document.getElementById('megasim-counter');
    const seasonEl = document.getElementById('megasim-season');
    overlay.style.display = 'flex';
    document.getElementById('megasim-summary').style.display = 'none';
    const altU = document.getElementById('megasim-undo'); if (altU) altU.remove();   // Rückgängig-Knopf des letzten Laufs
    document.getElementById('megasim-progress').style.display = '';
    bar.style.width = '0%';
    counter.textContent = `0 / ${n} Saisons · bis ${ziel}`;
    seasonEl.textContent = '–';
    // Knopf bei JEDEM Start neu setzen: nach einem Lauf steht dort „Schließen“ – das schloss beim nächsten Lauf nur das Fenster,
    // die Simulation rechnete unsichtbar weiter. Stoppen hält nach der laufenden Saison an, alles bis dahin bleibt gespeichert.
    const btn = document.getElementById('megasim-btn');
    btn.textContent = '⏹ Stoppen';
    btn.title = 'Hält nach der laufenden Saison an – alles bis dahin bleibt gespeichert';
    btn.onclick = () => App._megaSimCancel();

    let done = 0, totalMs = 0;
    // Gesamtdauer (Nutzer 28.10.2026): echte Uhrzeit seit dem Start, inkl. Neuzeichnen zwischen den Saisons – läuft
    // sekündlich mit, am Ende steht sie in der Zusammenfassung (_megaSimSummary liest App._megaSimStart)
    const uhrEl = document.getElementById('megasim-uhr');
    App._megaSimStart = performance.now();
    const uhr = () => { if (uhrEl) uhrEl.textContent = '⏱ ' + App._megaSimDauer(performance.now() - App._megaSimStart); };
    uhr();
    clearInterval(App._megaSimUhr);
    App._megaSimUhr = setInterval(uhr, 500);
    App._megaSimCancelled = false;
    Engine.fastMode = true;
    App._megaSimCancel = function() { App._megaSimCancelled = true; };

    // Start-Snapshot für die Ergebnis-Zusammenfassung: kumulative Titel je Verein VOR dem Lauf
    // (aus archive.ewige.titles – cap-unabhängig). Diff am Ende = im Lauf gewonnene Titel.
    const startLabel = Engine.getFormattedSeason ? Engine.getFormattedSeason() : '';
    const titleSnap = lid => { const o = {}; const e = (Engine.archive && Engine.archive.ewige && Engine.archive.ewige[lid]) || {}; for (const id in e) o[id] = e[id].titles || 0; return o; };
    const startTitles = { '1': titleSnap('1'), '2': titleSnap('2') };

    const self = this;
    let gesichert = false;   // Sicherung vor dem Lauf gelungen (App._megaSicherung)
    const finish = (msg) => {
        clearInterval(App._megaSimUhr);
        App._megaSimEnde = performance.now();
        Engine.fastMode = false;
        Engine.ensureSeasonFriendlies();   // Testspiele der neuen Saison
        // Marke für „rückgängig“: gilt, solange der Stand genau hier steht (App._megaSichGueltig)
        if (gesichert && Engine.currentSeasonOffset !== startOff) App._megaSichSetzen({ sid: Engine.saveId, y0: startOff, y1: Engine.currentSeasonOffset, label: startLabel, n: done });
        bar.style.width = '100%';
        self._megaSimSummary(msg, startLabel, startTitles, done, totalMs);
        // Erst das Ergebnis zeigen, dann speichern (wie der Klick seit v0.8.228.38, Nutzer 23.11.2026): der Abschluss-Save kostet
        // ~0,4 s. Ein Save statt zwei (step speicherte vorher zusätzlich). Tab zu → pagehide schreibt ihn sofort (saveSofort);
        // flusht auch _idbPending komplett.
        Engine.saveNachBild();
    };

    // EINE Saison pro Schritt → Fortschritt saison-genau sichtbar (kein 5er-Block). Das setTimeout(0)
    // gibt dem Browser zwischen den Saisons Zeit zum Neuzeichnen; Overhead (~ms) ist ggü. der
    // Rechenzeit pro Saison vernachlässigbar.
    const step = () => {
        if (App._megaSimCancelled) {
            finish(`⏹ Gestoppt nach ${done} von ${n} Saison${n===1?'':'s'}`);
            return;
        }
        if (done >= n) {
            const avg = done ? Math.round(totalMs / done) : 0;
            finish(`✓ ${done} Saisons · Ø ${avg} ms/Saison`);
            return;
        }
        const seasonLabel = Engine.getFormattedSeason ? Engine.getFormattedSeason() : ''; // Saison, die JETZT berechnet wird
        const t0 = performance.now();
        try {
            Engine.simulateFullSeason();
            const pre = Engine.sanityCheck();
            if (pre.length) Engine.log('warn', `Pre-Transition S${done+1}: ${pre.join(' | ')}`);
            Engine.processSeasonTransition();
            const post = Engine.sanityCheck();
            if (post.length) {
                // Orphans = fatal; Ligen mit <2 Teams = Warnung, weiter simulieren
                const orphanIssue = post.find(s => s.includes('Teams ohne Liga'));
                if (orphanIssue) {
                    // Auto-Heal: Orphans aus GAME_DATA zurück in Startliga
                    Object.values(Engine.teams).forEach(t => {
                        if (!t.leagueId) return;   // ligalos = gültig (Amateurpokal), kein Orphan
                        if (!Engine.leagues[t.leagueId]) {
                            const ref = GAME_DATA.teams[t.id];
                            if (ref && ref.leagueId && Engine.leagues[ref.leagueId]) t.leagueId = ref.leagueId;
                            else Engine.log('error', `Orphan ohne Fallback: ${t.name}`);
                        }
                    });
                    Engine.log('warn', `Auto-Heal Orphans S${done+1}: ${orphanIssue}`);
                    // Bleiben Orphans unplatzierbar → Struktur kaputt, vorzeitig abbrechen
                    const stillOrphan = Engine.sanityCheck().find(s => s.includes('Teams ohne Liga'));
                    if (stillOrphan) { done++; finish(`⛔ Abbruch nach ${done} Saisons – Ligastruktur nicht heilbar`); return; }
                } else {
                    Engine.log('warn', `SanityCheck S${done+1}: ${post.join(' | ')}`);
                }
            }
            done++;
            // Alle 25 Saisons gepufferte Chronik leicht nach IndexedDB spülen (RAM deckeln, kein localStorage)
            if (done % 25 === 0 && typeof Engine._flushIdbPending === 'function') Engine._flushIdbPending();
        } catch(e) {
            Engine.log('error', `Exception S${done+1}: ${e.message}`);
            finish(`⚠ Exception nach ${done} Saisons`);
            return;
        }
        totalMs += performance.now() - t0;
        const avg = done ? Math.round(totalMs / done) : 0;
        bar.style.width = Math.round((done / n) * 100) + '%';
        counter.textContent = `${done} / ${n} Saisons · bis ${ziel}`;
        seasonEl.textContent = `${seasonLabel ? seasonLabel + ' · ' : ''}Ø ${avg} ms/Saison`;
        setTimeout(step, 0);
    };

    // Erst den Stand vor dem Lauf sichern (Nutzer 23.11.2026), dann rechnen. Misslingt die Sicherung, entscheidet der Nutzer.
    const startOff = Engine.currentSeasonOffset;
    counter.textContent = 'Sichere den Spielstand …';
    App._megaSicherung(startLabel).then(ok => {
        gesichert = ok;
        const warum = (typeof IDBStore !== 'undefined' && IDBStore.blockiert && IDBStore.blockiert()) ? '\n\n(Die Datenbank wartet auf ein Update – ältere Tabs dieser Seite schließen.)' : '';
        if (!ok && !confirm('Die Sicherung vor der Multi-Sim ist nicht gelungen – der Lauf ließe sich nicht rückgängig machen.' + warum + '\n\nTrotzdem simulieren?')) {
            finish('⏹ Nicht gestartet (keine Sicherung)'); return;
        }
        counter.textContent = `0 / ${n} Saisons · bis ${ziel}`;
        setTimeout(step, 0);
    });
},

// ---- Multi-Sim rückgängig (Nutzer 23.11.2026) ----
// EIN Sicherungsplatz in IndexedDB (IDBStore.putSicherung): vor jedem Lauf die drei localStorage-Stände (Spielstand, Archiv,
// Saisonergebnisse). Die Chronik selbst wird nicht kopiert – beim Rückgängigmachen fliegt sie ab der Startsaison raus
// (IDBStore.deleteAb). Die kleine Marke ba_megasich_v1 sagt, bis wann das gilt: nur solange der Stand noch genau am Ende des
// Laufs steht (gleiche Kennung, Saison, Spieltag 0). Ein Spieltag weiter oder die nächste Multi-Sim, und sie verfällt.
_MEGA_KEYS: ['ba_save_v66', 'ba_arch_v66', 'ba_res_v66'],
_megaSicherung: function(label) {
    try { localStorage.removeItem('ba_megasich_v1'); } catch (e) {}
    if (typeof IDBStore === 'undefined' || !IDBStore.putSicherung || Engine.writeBlocked) return Promise.resolve(false);
    if (Engine.saveSofort) Engine.saveSofort();   // offener „nach dem Bild“-Save zuerst
    Engine.saveGame();                            // Platte = Arbeitsspeicher, gepufferte Chronik gespült
    // das Archiv schreibt ein Web Worker nach (Engine._saveArchive) – erst danach steht der fertige Stand in localStorage
    return Promise.resolve(Engine._archivSchreibt).catch(() => {}).then(() => {
        const ls = {};
        try { this._MEGA_KEYS.forEach(k => { ls[k] = localStorage.getItem(k); }); } catch (e) { return false; }
        if (!ls.ba_save_v66) return false;
        return IDBStore.putSicherung({ sid: Engine.saveId, y0: Engine.currentSeasonOffset, label, at: new Date().toISOString(), ls });
    });
},
_megaSichSetzen: function(m) { try { localStorage.setItem('ba_megasich_v1', JSON.stringify(m)); } catch (e) {} },
_megaSichGueltig: function() {
    let m = null;
    try { m = JSON.parse(localStorage.getItem('ba_megasich_v1') || 'null'); } catch (e) { m = null; }
    if (!m || m.sid !== Engine.saveId || m.y1 !== Engine.currentSeasonOffset || Engine.currentMatchday !== 0 || Engine.actionState) return null;
    return m;
},
megaSimRueckgaengig: function() {
    const m = this._megaSichGueltig();
    if (!m) { alert('Keine Multi-Sim zum Rückgängigmachen (nach dem nächsten Spieltag oder Lauf verfällt die Sicherung).'); return; }
    IDBStore.getSicherung().then(s => {
        if (!s && IDBStore.blockiert && IDBStore.blockiert()) { alert('Die Datenbank wartet auf ein Update – bitte ältere Tabs dieser Seite schließen und es dann noch einmal versuchen.'); return; }
        if (!s || s.sid !== m.sid || s.y0 !== m.y0 || !s.ls || !s.ls.ba_save_v66) { alert('Die Sicherung vor der Multi-Sim fehlt oder passt nicht zu diesem Spielstand.'); return; }
        if (!confirm(`Multi-Sim rückgängig machen?\n\nZurück zu ${s.label} – die ${m.n} simulierten Saisons werden gelöscht.`)) return;
        // Ab hier darf nichts mehr den Stand nach dem Lauf schreiben (pagehide/saveSofort beim Neuladen)
        Engine._saveBild = null; Engine.writeBlocked = true;
        // ein noch laufender Archiv-Schreibvorgang (Web Worker) darf das Zurückgeschriebene nicht hinterher überschreiben
        return Promise.resolve(Engine._archivSchreibt).catch(() => {}).then(() => {
            try {
                this._MEGA_KEYS.forEach(k => { if (s.ls[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, s.ls[k]); });
            } catch (e) {
                Engine.writeBlocked = false; Engine._archiveDirty = true; Engine.saveGame();   // Stand nach dem Lauf wieder vollständig hinschreiben
                alert('Zurückschreiben fehlgeschlagen: ' + e.message + '\nDer Stand nach der Multi-Sim bleibt.'); return;
            }
            try { sessionStorage.removeItem(this._AUTOSAVE_KEY); localStorage.removeItem('ba_megasich_v1'); } catch (e) {}
            return IDBStore.deleteAb(s.label).then(() => IDBStore.clearSicherung()).then(() => location.reload());
        });
    });
},

// Ergebnis-Zusammenfassung nach Multi-Sim: Saison-Spanne, Tempo, im Lauf gewonnene Meistertitel (1./2. BL).
// Titel-Diff aus archive.ewige (cap-unabhängig). Bleibt offen bis der Nutzer schließt.
_megaSimSummary: function(headline, startLabel, startTitles, done, totalMs) {
    const counter = document.getElementById('megasim-counter');
    const seasonEl = document.getElementById('megasim-season');
    const sumEl = document.getElementById('megasim-summary');
    const btn = document.getElementById('megasim-btn');
    const prog = document.getElementById('megasim-progress');
    const avg = done ? Math.round(totalMs / done) : 0;
    const endLabel = (Engine.history && Engine.history.length) ? Engine.history[Engine.history.length - 1].year : (Engine.getFormattedSeason ? Engine.getFormattedSeason() : '');

    if (counter) counter.textContent = headline;
    if (seasonEl) seasonEl.textContent = (startLabel && endLabel ? `${startLabel} → ${endLabel} · ` : '') + `Ø ${avg} ms/Saison`;
    const uhrEl = document.getElementById('megasim-uhr');
    if (uhrEl && App._megaSimStart) uhrEl.textContent = '⏱ Gesamtdauer ' + App._megaSimDauer((App._megaSimEnde || performance.now()) - App._megaSimStart);
    if (prog) prog.style.display = 'none';

    // Im Lauf gewonnene Titel = aktuelle ewige.titles − Start-Snapshot
    const block = (lid, label) => {
        const e = (Engine.archive && Engine.archive.ewige && Engine.archive.ewige[lid]) || {};
        const snap = startTitles[lid] || {};
        const gained = [];
        for (const id in e) { const d = (e[id].titles || 0) - (snap[id] || 0); if (d > 0) gained.push({ id, n: d }); }
        if (!gained.length) return '';
        gained.sort((a, b) => b.n - a.n || ((GAME_DATA.teams[a.id]||{}).name||'').localeCompare((GAME_DATA.teams[b.id]||{}).name||''));
        const rows = gained.slice(0, 6).map(g => {
            const nm = (Engine.teams[g.id] || GAME_DATA.teams[g.id] || {}).name || g.id;
            const th = (Engine.teams[g.id] || GAME_DATA.teams[g.id] || {}).thumb;
            return `<div style="display:flex;align-items:center;gap:6px;padding:2px 0">${th?`<img src="${th}" width="15" height="15" style="object-fit:contain;flex-shrink:0">`:''}<span onclick="App._megaSimClose();App.showSteckbrief('${g.id}')" style="flex:1;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nm}</span><span style="color:#f0c040;font-weight:bold;flex-shrink:0">${g.n}×</span></div>`;
        }).join('');
        return `<div style="margin-top:8px"><div style="font-size:10px;letter-spacing:1px;opacity:0.45;margin-bottom:2px">MEISTER ${label}</div>${rows}</div>`;
    };
    const b1 = block('1', '1. BUNDESLIGA');
    const b2 = block('2', '2. BUNDESLIGA');
    if (sumEl) {
        sumEl.innerHTML = (b1 || b2) ? (b1 + b2) : '<div style="opacity:0.5;text-align:center;padding:6px">Keine abgeschlossenen Meisterschaften im Lauf.</div>';
        sumEl.style.display = 'block';
    }
    if (btn) { btn.textContent = 'Schließen'; btn.onclick = () => App._megaSimClose(); }
    // Rückgängig direkt aus der Zusammenfassung (sonst ↩ in der Kopfzeile, solange die Sicherung gilt)
    const alt = document.getElementById('megasim-undo'); if (alt) alt.remove();
    const m = App._megaSichGueltig();
    if (m && btn) {
        const u = document.createElement('button');
        u.id = 'megasim-undo';
        u.textContent = `↩ Rückgängig (zurück zu ${m.label})`;
        u.title = 'Den ganzen Lauf verwerfen – geht auch später über ↩ in der Kopfzeile, bis zum nächsten Spieltag oder Lauf';
        u.style.cssText = 'background:var(--panel-2);color:#ffb74d;border:1px solid var(--border);border-radius:6px;padding:8px;cursor:pointer;font-size:13px;';
        u.onclick = () => App.megaSimRueckgaengig();
        btn.parentNode.insertBefore(u, btn);
    }
},

// Dauer als m:ss bzw. h:mm:ss
_megaSimDauer: function(ms) {
    const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = n => String(n).padStart(2, '0');
    return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`;
},

_megaSimClose: function() {
    clearInterval(App._megaSimUhr);
    App._megaSimCancelled = true;   // Sicherung: ein geschlossenes Fenster darf nie einen Lauf im Hintergrund weiterrechnen lassen
    document.getElementById('megasim-overlay').style.display = 'none';
    this.renderSidebar();
    this.loadLeague(this.activeLeague);
    this.updateStatus();
},

_rclSort: 'liga',
showRegionClubs: function(regionStr, sort) {
    if (sort) this._rclSort = sort;
    if (!this._rclSort) this._rclSort = 'liga';
    const byLiga = this._rclSort === 'liga';
    const LC = {1:'#cc0000',2:'#cc4400',3:'#bb7700',4:'#446600',5:'#1a7a35',6:'#006688',7:'#1a4fa8',8:'#555',99:'#777'};
    const eng = typeof Engine !== 'undefined' ? Engine.teams : null;

    const teams = [];
    for (const t of Object.values(GAME_DATA.teams)) {
        const regs = this._teamRegionenAnzeige(t);   // dieselbe Kette wie die Chips im Steckbrief
        if (!regs.includes(regionStr)) continue;
        // Engine-Stand vor Stammdaten, null (ligalos) bleibt null – mit || landeten im Spiel Abgestiegene unter ihrer Startliga
        // (Nutzerbefund 15.11.2026: Baden 8 Amateurpokal-Teilnehmer, Liste nur 3 Ligalose)
        const lid = eng && eng[t.id] ? eng[t.id].leagueId : t.leagueId;
        const lg  = lid ? GAME_DATA.leagues[lid] : null;
        teams.push({ id: t.id, name: t.name, thumb: eng?.[t.id]?.thumb || t.thumb,
            leagueId: lid, ligaName: lg?.name || '– ohne Liga –',
            level: lg?.level || 99, strength: Engine.staerkeJetzt(eng?.[t.id]) || 0 });
    }
    teams.sort((a, b) => byLiga
        ? (a.level - b.level || a.ligaName.localeCompare(b.ligaName, 'de') || b.strength - a.strength || a.name.localeCompare(b.name, 'de'))
        : (b.strength - a.strength || a.level - b.level || a.name.localeCompare(b.name, 'de')));

    const safe = regionStr.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const sBtn = (mode, label) => {
        const on = this._rclSort === mode;
        return `<button onclick="App.showRegionClubs('${safe}','${mode}')" style="padding:4px 12px;font-size:12px;border:1px solid ${on?'#1a4fa8':'var(--border)'};border-radius:5px;cursor:pointer;background:${on?'#1a4fa8':'var(--panel-2)'};color:${on?'#fff':'var(--muted)'}">${label}</button>`;
    };
    let html = (this._rvLogo(regionStr) ? `<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;font-weight:bold">${this._rvLogo(regionStr, 32)}${regionStr}</div>` : '')
        + `<div style="display:flex;gap:6px;margin-bottom:8px">${sBtn('liga','Nach Liga')}${sBtn('strength','Nach Stärke')}</div>`;

    if (!teams.length) {
        html += '<div style="padding:24px;text-align:center;color:var(--muted)">Keine Vereine in dieser Region</div>';
    } else {
        let curLiga = null;
        for (const t of teams) {
            if (byLiga && t.leagueId !== curLiga) {
                curLiga = t.leagueId;
                html += `<div style="display:flex;align-items:center;gap:6px;padding:7px 4px 3px;font-size:11px;font-weight:bold;color:var(--muted)">
                    <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${LC[t.level]||'var(--panel-2)'};flex-shrink:0"></span>${t.ligaName}</div>`;
            }
            const wImg = t.thumb ? `<img src="${t.thumb}" loading="lazy" style="width:22px;height:22px;object-fit:contain;flex-shrink:0">` : '<span style="width:22px;flex-shrink:0"></span>';
            const dot  = `<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${LC[t.level]||'var(--panel-2)'};flex-shrink:0"></span>`;
            html += `<div onclick="App.showSteckbrief('${t.id}')" style="display:flex;align-items:center;gap:8px;padding:5px 4px;cursor:pointer;border-bottom:1px solid var(--border)">
                ${wImg}
                <div style="flex:1;min-width:0">
                    <div style="font-size:13px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.name}</div>
                    ${byLiga ? '' : `<div style="font-size:10px;color:var(--muted);display:flex;align-items:center;gap:4px">${dot}${t.ligaName}</div>`}
                </div>
                <div style="flex-shrink:0;text-align:right">
                    <div style="font-size:13px;font-weight:bold;color:var(--text)">${t.strength || '–'}</div>
                    <div style="font-size:9px;color:var(--muted)">Stärke</div>
                </div>
            </div>`;
        }
    }
    this.openModal(`Region: ${regionStr} (${teams.length})`, html, false);
},

// Regionen eines Vereins für Chips und Regionsfilter: die Kartendatei (MAP_TEAM_REGIONS, aus der Excel-Übersicht), sonst team.regions
// aus game_data. Vereine, die nach dem Kartenbau dazukamen (tools/kader_neu.json, SV Darmstadt 98 II), fehlen in der Kartendatei –
// gemessen 28.10.2026: bei 1259 von 1261 Vereinen in beiden Quellen tragen beide dieselben Labels.
_teamRegionen: function(t) {
    if (!t) return [];
    return (typeof MAP_TEAM_REGIONS !== 'undefined' && MAP_TEAM_REGIONS[t.name]) || t.regions || [];
},
// Regionalverband aus dem Landesverband (Nutzerbefund 06.11.2026): das erste Glied von regions ist das GEBIET einer
// Regionalliga („Regionalliga Südwest“ = BW + Hessen + RLP/Saar, „Bayern“), kein Verband. Die Karte braucht die Kette so,
// deshalb nur für die Anzeige abgeleitet. SFV und FRVS teilen sich das Südwest-Gebiet, Bayern gehört zum SFV.
_REGIONALVERBAND: {
    'Bayern': 'Süddeutscher Fußball-Verband', 'Baden': 'Süddeutscher Fußball-Verband', 'Südbaden': 'Süddeutscher Fußball-Verband',
    'Württemberg': 'Süddeutscher Fußball-Verband', 'Hessen': 'Süddeutscher Fußball-Verband',
    'Rheinland': 'Fußball-Regional-Verband Südwest', 'Saarland': 'Fußball-Regional-Verband Südwest', 'Südwest': 'Fußball-Regional-Verband Südwest',
    'Bremen': 'Norddeutscher Fußball-Verband', 'Hamburg': 'Norddeutscher Fußball-Verband', 'Niedersachsen': 'Norddeutscher Fußball-Verband',
    'Schleswig-Holstein': 'Norddeutscher Fußball-Verband',
    'Berlin': 'Nordostdeutscher Fußballverband', 'Brandenburg': 'Nordostdeutscher Fußballverband', 'Mecklenburg-Vorpommern': 'Nordostdeutscher Fußballverband',
    'Sachsen': 'Nordostdeutscher Fußballverband', 'Sachsen-Anhalt': 'Nordostdeutscher Fußballverband', 'Thüringen': 'Nordostdeutscher Fußballverband',
    'Mittelrhein': 'Westdeutscher Fußballverband', 'Niederrhein': 'Westdeutscher Fußballverband', 'Westfalen': 'Westdeutscher Fußballverband'
},
// Wappen der fünf Regionalverbände (Wappen/Ligen, Verbände und Pokale/); SFV-Logo von Wikimedia Commons, auf weißer
// Scheibe (das Original ist schwarz auf durchsichtig und verschwände im dunklen Theme)
_RV_LOGO: {
    'Süddeutscher Fußball-Verband': 'sueddeutscher_fussball_verband.png',
    'Fußball-Regional-Verband Südwest': 'oberliga_suedwest_fussball_regional_verband_suedwest.png',
    'Norddeutscher Fußball-Verband': 'norddeutscher_fussball_verbandsvg.png',
    'Nordostdeutscher Fußballverband': 'nofv_nordost.png',
    'Westdeutscher Fußballverband': 'westdeutscher_fussballverband.png'
},
// Landesverbände: Wappen über eine Liga des Verbands, damit es mit der laufenden Saison wechselt (LEAGUE_LOGOS_ZEIT, app/core.js).
// Staffeln und Gebiete („Bayern Süd“, „Baden-Württemberg“) sind keine Verbände und bleiben ohne Wappen.
_LV_LIGA: {
    'Bayern': '6-31', 'Baden': '6-4', 'Südbaden': '6-5', 'Württemberg': '6-6', 'Hessen': '6-7', 'Südwest': '6-1', 'Fußballverband Rheinland': '6-2',
    'Saarland': '7-6', 'Schleswig-Holstein': '6-10', 'Hamburg': '6-12', 'Niedersachsen': '6-14', 'Bremen': '6-18', 'Mecklenburg-Vorpommern': '6-19',
    'Brandenburg': '6-20', 'Berlin': '7-8', 'Sachsen-Anhalt': '6-22', 'Thüringen': '6-23', 'Sachsen': '6-24', 'Westfalen': '6-25', 'Niederrhein': '6-27', 'Mittelrhein': '6-29'
},
_rvLogo: function(name, px) {
    const f = this._RV_LOGO[name] ? logoUrl(this._RV_LOGO[name]) : this._LV_LIGA[name] ? leagueLogo(this._LV_LIGA[name]) : null;
    return f ? `<img src="${f}" alt="" width="${px || 13}" height="${px || 13}" style="object-fit:contain;vertical-align:-2px;margin-right:4px;flex-shrink:0">` : '';
},
_regionalverband: function(t) {
    const lv = t && typeof Engine !== 'undefined' && Engine._verbandOf ? Engine._verbandOf(t) : null;
    return (lv && this._REGIONALVERBAND[lv]) || null;
},
// Regionen-Kette für die Anzeige (Steckbrief-Chips, Vereinsliste je Region): vorn der echte Regionalverband,
// das Regionalliga-Gebiet „Regionalliga Südwest“ fällt weg (es ist kein Verband), der Rest der Kette bleibt.
_teamRegionenAnzeige: function(t) {
    const regs = this._teamRegionen(t), rv = this._regionalverband(t);
    if (!rv) return regs;
    return [rv].concat(regs.filter(r => r !== rv && r !== 'Regionalliga Südwest'));
},

showSteckbrief: function(teamId) {
    // Historische/aufgelöste Vereine (nur in HISTORIC_CLUBS, kein game_data-Eintrag) bekommen einen
    // Minimal-Steckbrief (Name + Archiv-Historie via _fillFullHistory/careerLeagues aus archive.ewige).
    const t = GAME_DATA.teams[teamId]
        || (this._histHeute(teamId) ? { id: teamId, name: this._histHeute(teamId) } : null);
    if (!t) return;
    const live = typeof Engine !== 'undefined' ? Engine.teams[teamId] : null;
    // Kennt die Engine den Verein, gilt IHR Stand – auch wenn er null ist. Sonst faellt ein
    // ligalos gewordener Verein auf seine Liga aus GAME_DATA (Sim-Start 2025/26) zurueck,
    // und der '🏅 Amateurpokal'-Fallback unten greift nie: SG Aumund-Vegesack stand nach
    // 44 Saisons als "Bremen-Liga" da, obwohl sie laengst aus der Pyramide sind.
    const leagueId = live ? (live.leagueId || null) : (t.leagueId || null);
    const liga = GAME_DATA.leagues[leagueId];
    const level = liga?.level || 99;
    const LC = {1:'#cc0000',2:'#cc4400',3:'#bb7700',4:'#446600',5:'#1a7a35',6:'#006688',7:'#1a4fa8',8:'#555',99:'#777'};
    const thumb = live?.thumb || t.thumb;

    const regs = this._teamRegionenAnzeige(GAME_DATA.teams[teamId] || t);   // vorn der echte Regionalverband
    const regsHtml = regs.length
        ? regs.map(r => {
            const rs = r.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            return `<span onclick="App.showRegionClubs('${rs}')" title="Vereine dieser Region anzeigen" style="display:inline-block;background:var(--chip-bg);color:var(--text);padding:1px 6px;border-radius:3px;margin:1px 2px 1px 0;font-size:11px;cursor:pointer" onmouseover="this.style.outline='1px solid var(--c-link,#4fc3f7)'" onmouseout="this.style.outline='none'">${App._rvLogo(r)}${r}</span>`;
          }).join('') + ((typeof this._staffelHinweisKurz === 'function') ? this._staffelHinweisKurz(leagueId) : '')
        : '<span style="color:var(--muted);font-size:11px">–</span>';

    const rows = [];
    const hist = (typeof Engine !== 'undefined' && Engine.history) ? Engine.history : [];
    // Ligalose Saisons sind keine Lücke: dort ersetzt der Amateurpokal den Ligabetrieb. Beides
    // gehört deshalb in EINE chronologische Historie – die Reihenfolge ergibt sich von selbst,
    // weil hier ohnehin über Engine.history von alt nach neu gelaufen wird.
    const amaRow = (A, year, isCurrent, h) => {
        const ap = (typeof this._amateurSeasonResult === 'function') ? this._amateurSeasonResult(A, teamId) : null;
        if (!ap) return null;
        return { year, leagueId: null, isAmateur: true, ligaName: '🏅 Amateurpokal', rank: ap.reached,
                 apWon: ap.won, isCurrent, pokalWin: h?.pokal?.winner || null, pokalObj: h?.pokal || null };
    };
    hist.forEach((h, idx) => {
        const ht = h.teams?.[teamId];
        const yr = h.year || `Saison ${idx+1}`;
        if (!ht?.leagueId) { const a = amaRow(h.amateurpokal, yr, false, h); if (a) rows.push(a); return; }
        rows.push({ year: yr, leagueId: ht.leagueId, ligaName: this._leagueName(ht.leagueId), rank: ht.rank || '–', isCurrent: false, pokalWin: h.pokal?.winner || null, pokalObj: h.pokal || null });
    });
    if (leagueId) rows.push({ year: (typeof Engine !== 'undefined' ? Engine.currentSeason : '–') || 'Aktuell', leagueId, ligaName: this._leagueName(leagueId), rank: live?.rank || '–', isCurrent: true, pokalWin: (typeof Engine !== 'undefined' && Engine.pokal) ? Engine.pokal.winner : null, pokalObj: (typeof Engine !== 'undefined') ? Engine.pokal : null });
    else if (typeof Engine !== 'undefined') {
        const a = amaRow(Engine.amateurpokal, Engine.currentSeason || 'Aktuell', true, { pokal: Engine.pokal });
        if (a) rows.push(a);
    }

    // Meister/Vize/Relegation erst werten, wenn die laufende Saison ausgespielt ist
    // (vor dem 1. Spieltag stehen alle nach Setzliste auf Platz 1 ff. → sonst falsches M-Badge)
    const seasonDone = (typeof Engine !== 'undefined') && Engine.totalMatchdays && Engine.currentMatchday >= Engine.totalMatchdays;

    // Saison-Badges (gleiche Semantik wie League-Tabelle): M=Meister, N↑=Aufstieg, A↓=Abstieg, R=Relegation (gehalten)
    this._sbBadges(rows, teamId, seasonDone);
    const sorted = rows.slice().reverse();

    // ERFOLGE aggregieren (Trophäen-Chips unter dem Namen) – nur Werte > 0
    const reachedFinal = po => {
        const fin = po?.rounds?.find(r => r.name === 'Finale');
        return !!(fin?.matches?.length && fin.matches.some(m => m.hId === teamId || m.aId === teamId));
    };
    // Karriere-Gesamtwerte DAUERHAFT aus dem Archiv (über das 50-Saison-Fenster hinaus)
    const careerLeagues = {};
    let careerTitles = 0, careerPromotions = 0;
    const arch = this._ewigeEigen((typeof Engine !== 'undefined' && Engine.archive && Engine.archive.ewige) || {}, teamId);
    for (const lid2 of Object.keys(arch)) {
        const a = arch[lid2];
        careerTitles += a.titles || 0; careerPromotions += a.promotions || 0;
        careerLeagues[lid2] = { lid: lid2, name: this._leagueName(lid2), years: a.years || 0, titles: a.titles || 0, level: GAME_DATA.leagues[lid2]?.level || this._histLeague(lid2)?.level || 99 };
    }
    // laufende, noch nicht ins Archiv übernommene Saison mitzählen
    if (leagueId) {
        if (!careerLeagues[leagueId]) careerLeagues[leagueId] = { lid: leagueId, name: this._leagueName(leagueId), years: 0, titles: 0, level: level };
        careerLeagues[leagueId].years += 1;
    }
    const relS = (typeof Engine !== 'undefined' && Engine.archive && Engine.archive.relStats && Engine.archive.relStats[teamId]) || null;
    const pendingTitle = (seasonDone && live && live.rank === 1) ? 1 : 0;
    if (pendingTitle) careerLeagues[leagueId].titles += 1;
    const meister   = careerTitles + pendingTitle;
    // Vize erst aus dem 50er-Fenster; _fillFullHistory zählt mit der vollen Historie nach (_sbVizeSetzen)
    const vizeL     = this._sbVizeJeLiga(rows, seasonDone);
    const vize      = Object.values(vizeL).reduce((s, n) => s + n, 0);
    const aufstiege = careerPromotions;
    const dfbSiege  = rows.filter(r => r.pokalWin === teamId).length;
    const finals    = rows.filter(r => reachedFinal(r.pokalObj)).length;
    // Dauerhafte Zaehlung bevorzugen (Engine._recordVerbandspokal). Das Fenster darunter deckt nur
    // 50 Saisons ab - bei einem alten Spielstand zeigte der Chip einen Bruchteil der echten Titel.
    const vpRec     = (typeof Engine !== 'undefined' && Engine.archive?.records?.t?.[teamId]?.vp) || null;
    const vpSiege   = vpRec ? vpRec[0] : rows.filter(r => r.pokalObj?.entrants?.[teamId]?.type === 'VP').length;
    const dfbImg = (typeof DFB_POKAL_BASE64 !== 'undefined') ? `<img src="${DFB_POKAL_BASE64}" width="11" height="11" style="vertical-align:-1px">` : '🏆';
    const erfChips = [
        meister   && { ic: '🏆', n: meister,   t: 'Meistertitel: ' + Object.values(careerLeagues).filter(l => l.titles).sort((a, b) => a.level - b.level).map(l => `${l.titles}× ${l.name}`).join(', ') },
        // immer im DOM (ggf. versteckt): die volle Historie kann Vizetitel liefern, die das Fenster nicht kennt
        { ic: '🥈', n: vize, t: 'Vizemeisterschaften', id: 'sb-vize-chip', hide: !vize },
        aufstiege && { ic: '<span style="color:#4caf50">↑</span>', n: aufstiege, t: 'Aufstiege' },
        dfbSiege  && { ic: dfbImg, n: dfbSiege, t: 'DFB-Pokalsiege' },
        finals    && { ic: '🏁', n: finals,    t: 'DFB-Pokalfinals erreicht' },
        vpSiege   && { ic: '🛡', n: vpSiege,   t: 'Verbandspokalsiege' },
        (relS && relS.played) && { ic: '⚔', n: relS.played, t: `Relegationsteilnahmen (${relS.won}× gewonnen / ${relS.lost}× verloren)` }
    ].filter(Boolean);
    const erfHtml = erfChips.length
        ? `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:6px">${erfChips.map(c => `<span title="${c.t}"${c.id ? ` id="${c.id}"` : ''} style="display:${c.hide ? 'none' : 'inline-flex'};align-items:center;gap:3px;background:var(--chip-bg);padding:1px 7px;border-radius:10px;font-size:11px;font-weight:bold">${c.ic} ${c.n}</span>`).join('')}</div>`
        : '';

    // LIGAZUGEHÖRIGKEIT: dauerhafte Saisons-je-Liga aus dem Archiv (komplette Historie, nicht nur letzte 50),
    // je Liga mit Titeln (Ewige Tabelle) und Vizemeisterschaften – ein Kreisliga-Titel steht so nicht neben
    // einem Bundesliga-Titel in derselben Summe.
    // Umschalter historisch/simuliert/beides (Nutzer 26.12.2026): _sbLzHtml
    this._sbLz = { team: teamId, LC, ligen: Object.values(careerLeagues), vize: vizeL, vizeH: this._sbVizeJeLiga(this._sbVorStart(rows), seasonDone) };
    const freqHtml = `<div id="sb-lz">${this._sbLzHtml()}</div>`;
    if (typeof HistExt !== 'undefined' && HistExt.available() && !HistExt.loaded()) HistExt.load().then(x => { if (x && this._sbLz && this._sbLz.team === teamId) { this._sbLzNeu(); const o = document.getElementById('sb-ow'); if (o) o.innerHTML = this._sbOwHtml(teamId); } });

    // AUFSTIEGSRUNDEN: eigene Sparte (Nutzerentscheidung 20.09.2026) – Teilnahmen und Erfolge an Aufstiegsrunden
    // und Entscheidungsspielen. Bewusst NICHT Teil der Ligazugehörigkeit oder einer Ewigen Tabelle: eine Aufstiegsrunde ist
    // keine Liga-Saison, und Scheitern darf keinen Tabelleneintrag einbringen.
    const aufSt = (Engine.archive && Engine.archive.aufstieg && Engine.archive.aufstieg[teamId]) || null;
    const aufHtml = aufSt && aufSt.t ? `<div style="border-top:1px solid var(--border);padding-top:6px;margin:6px 0 2px">`
        + `<div style="font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px">AUFSTIEGSRUNDEN</div>`
        + `<div style="display:flex;align-items:baseline;gap:10px;font-size:12px;cursor:pointer" onclick="App.showAufstieg()">`
        + `<span><b>${aufSt.t}</b> <span style="color:var(--muted);font-size:11px">Teilnahme${aufSt.t === 1 ? '' : 'n'}</span></span>`
        + `<span style="color:#4caf50"><b>${aufSt.s}</b> <span style="font-size:11px">erfolgreich</span></span>`
        + (aufSt.t - aufSt.s ? `<span style="color:#f44336;opacity:0.8"><b>${aufSt.t - aufSt.s}</b> <span style="font-size:11px">gescheitert</span></span>` : '')
        + `</div></div>` : '';

    const anyBadge = rows.some(r => r.badges.length);
    const legend = anyBadge ? `<span style="font-size:9px;font-weight:normal"><span style="color:var(--c-gold)">M</span> <span style="color:#4caf50">N↑</span> <span style="color:#f44336">A↓</span> <span style="color:#ff9800" title="Relegation oder Aufstiegsrunde: ✓ gewonnen, ✗ verloren">R✓ R✗</span> <span style="color:#9c6af7">P</span></span>` : '';
    // SAISON-HISTORIE kompakt paginiert (Seiten 1,2,3 …) statt alle Zeilen am Stück
    this._sbHist = { rows: sorted, page: 0, per: 12, team: teamId };
    const histPages = Math.max(1, Math.ceil(sorted.length / this._sbHist.per));
    let navBtns = '';
    if (histPages > 1) for (let p = 0; p < histPages; p++)
        navBtns += `<button onclick="App._sbHistGoto(${p})" style="background:none;border:1px solid var(--border);border-radius:3px;font-size:10px;padding:1px 7px;cursor:pointer;color:${p===0?'var(--c-link)':'var(--muted)'};font-weight:${p===0?'bold':'normal'}">${p+1}</button>`;
    const page0 = sorted.length ? this._sbHistPageHtml(0) : '<div style="font-size:11px;color:var(--muted)">Keine Daten</div>';
    const histHtml = `<div style="border-top:1px solid var(--border);padding-top:6px;margin-top:6px">
        <div style="display:flex;justify-content:space-between;align-items:baseline;font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px"><span>SAISON-HISTORIE <span id="sb-hist-count" style="font-weight:normal;opacity:0.6">${sorted.length>1?`(${sorted.length})`:''}</span></span>${legend}</div>
        ${histPages > 1 ? `<div id="sb-hist-nav" style="display:flex;flex-wrap:wrap;gap:3px;margin-bottom:5px">${navBtns}</div>` : ''}
        <div id="sb-hist-list">${page0}</div>
    </div>`;

    const pokalHtml = (typeof this._teamPokalVerlauf === 'function') ? this._teamPokalVerlauf(teamId) : '';
    const tsHtml = (typeof this._teamFriendlies === 'function') ? this._teamFriendlies(teamId) : '';

    // CHRONIK (Paket 7): erzählter Spielstand – nichts erfunden, reine Archiv-/History-Fakten
    const chronikTxt = (typeof this._teamChronik === 'function')
        ? this._teamChronik({ teamId, rows, leagueId, meister, aufstiege, dfbSiege, relS }) : '';
    const chronikHtml = chronikTxt
        ? `<div style="border-top:1px solid var(--border);padding-top:6px;margin-top:6px"><div style="font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px">CHRONIK</div><div style="font-size:12px;line-height:1.5">${chronikTxt}</div></div>`
        : '';

    const body = `<div style="text-align:center;padding:0 0 4px">${thumb ? `<img src="${thumb}" width="52" height="52" style="object-fit:contain;display:block;margin:0 auto 4px">` : ''}<div style="font-size:16px;font-weight:bold;margin-bottom:3px">${t.name}</div>${liga ? `<span style="font-size:11px;padding:2px 7px;border-radius:3px;background:${LC[level]};color:#fff">Level ${level}</span>` : ''}${erfHtml}<div onclick="App.showTeamRecords('${teamId}')" style="display:inline-block;margin-top:7px;cursor:pointer;font-size:11px;padding:3px 10px;border-radius:11px;border:1px solid var(--border);background:var(--chip-bg);color:var(--text)">📏 Rekorde</div></div>${GAME_DATA.teams[teamId] ? `<div style="margin-top:6px;font-size:11px;color:var(--muted)">LIGA</div><div style="font-size:13px;cursor:pointer;color:var(--c-link)" onclick="App.loadLeague('${leagueId || '__amateur__'}')">${liga?.name || '🏅 Amateurpokal'}${leagueId && live && live.rank ? ` <span style="color:var(--text);font-weight:bold">· Platz ${live.rank}</span><span style="color:var(--muted);font-size:11px"> ${live.stats && live.stats.p ? `nach ${live.stats.p} Spiel${live.stats.p === 1 ? '' : 'en'} · ${live.stats.pts} Pkt` : 'vor dem 1. Spieltag'}</span>` : ''}</div><div id="sb-krise" style="font-size:11px;color:var(--c-var-down);margin-top:2px"></div><div id="sb-krisen-alt" style="font-size:11px;color:var(--muted);margin-top:2px"></div>${typeof this._sbFieberHtml === 'function' ? this._sbFieberHtml(teamId, leagueId) : ''}<div style="margin-top:6px;font-size:11px;color:var(--muted)">REGIONEN</div><div style="margin-top:2px">${regsHtml}</div>` : ''}${this._stadionHtml(GAME_DATA.teams[teamId])}${t.lat != null && t.lon != null ? `<div style="margin-top:6px;font-size:11px;color:var(--muted)">KOORDINATEN <span style="color:var(--text)">${t.lat.toFixed(5)}, ${t.lon.toFixed(5)}</span></div>` : ''}${freqHtml}${aufHtml}${this._sbFusionHtml(teamId, LC)}${this._sbNamenHtml(teamId)}<div id="sb-ow">${this._sbOwHtml(teamId)}</div><div id="sb-verlauf" data-team="${teamId}"></div><div id="sb-staerke" data-team="${teamId}"></div>${chronikHtml}${histHtml}${pokalHtml}${tsHtml}${typeof this._sbAmateurDM === 'function' ? this._sbAmateurDM(teamId) : ''}`;
    this.openModal(t.name, body, false);
    const mc = document.querySelector('.modal-content');
    if (mc) mc.style.maxWidth = '440px';
    this._sbHistFit();
    // Volle Saison-Historie async aus IndexedDB nachladen (über das 50er-Fenster hinaus)
    this._fillFullHistory(teamId, seasonDone);
    this._sbVerlauf(teamId);
},

// Ewige-Tabellen-Einträge EINES Vereins je Liga, ohne Doppelzählung: _foldHistExt zählt eine Saison einer historischen
// Liga zusätzlich bei ihrer heutigen Nachfolgerin (HIST_EXT.ligaNachfolger, wie bei Wikipedia). Wer über alle Ligen summiert,
// zählte sie zweimal (07.11.2026: 1.911 Vereine, Preußen Münster 75 statt 62). Hier wird der Anteil bei der Nachfolgerin
// abgezogen; die Saison bleibt bei der historischen Liga, so heißt sie auch in der Saison-Historie. Prüfung tools/ligazugehoerigkeit_check.cjs
_ewigeEigen: function(ew, id) {
    const F = ['years', 'titles', 'promotions'], out = {};
    for (const l in ew) { const e = ew[l] && ew[l][id]; if (e) { out[l] = {}; F.forEach(f => { out[l][f] = e[f] || 0; }); } }
    const NF = (typeof HIST_EXT !== 'undefined' && HIST_EXT.ligaNachfolger) || {};
    for (const h in NF) { const z = out[NF[h]], v = out[h]; if (z && v) F.forEach(f => { z[f] = Math.max(0, z[f] - v[f]); }); }
    for (const l in out) if (out[l].years <= 0) delete out[l];
    return out;
},

// Fusionen (HIST_EXT.fusion): beim Nachfolger die Vorgänger mit ihren EIGENEN Zahlen – nicht aufaddiert, die Ewige
// Tabelle führt sie ebenfalls getrennt –, beim Vorgänger der Verweis auf den Nachfolger. Ohne Erweiterung leer.
_sbFusionHtml: function(teamId, LC) {
    if (typeof HistExt === 'undefined' || !HistExt.vorgaenger) return '';
    const ew = (typeof Engine !== 'undefined' && Engine.archive && Engine.archive.ewige) || {};
    const name = id => (GAME_DATA.teams[id] || {}).name || this._histHeute(id) || id;
    const link = id => `<span onclick="App.showSteckbrief('${id}')" style="cursor:pointer;color:var(--c-link);font-weight:bold;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${name(id)}</span>`;
    const kopf = t => `<div style="border-top:1px solid var(--border);padding-top:6px;margin:6px 0 2px"><div style="font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px">${t}</div>`;
    const vg = HistExt.vorgaenger(teamId), nf = HistExt.nachfolger(teamId);
    let h = '';
    if (vg) {
        // mehrere Fusionen (jahrJe): Jahr je Vorgänger in der Zeile statt im Kopf
        const jj = id => (vg.jahrJe && vg.jahrJe[id]) || vg.jahr, einJahr = new Set(vg.ids.map(jj)).size === 1;
        h += kopf(`VORGÄNGER · Fusion${einJahr && vg.jahr ? ' ' + jj(vg.ids[0]) : 'en'}`);
        vg.ids.forEach(id => {
            const eig = this._ewigeEigen(ew, id);
            const ligen = Object.keys(eig).map(l => ({ l, e: eig[l], lv: this._archLevelOf(l) || 99 }))
                .sort((a, b) => a.lv - b.lv || b.e.years - a.e.years);
            const jahre = ligen.reduce((a, x) => a + (x.e.years || 0), 0), titel = ligen.reduce((a, x) => a + (x.e.titles || 0), 0);
            const chips = ligen.map(x => `<span style="display:inline-block;background:var(--chip-bg);border-left:3px solid ${LC[x.lv] || 'var(--border)'};padding:0 5px;border-radius:3px;margin:1px 3px 1px 0;white-space:nowrap">${this._leagueName(x.l)} ${x.e.years}</span>`).join('');
            h += `<div style="margin-bottom:4px"><div style="display:flex;justify-content:space-between;gap:6px;font-size:12px">${link(id)}<span style="flex-shrink:0;font-size:10px;color:var(--muted)">${einJahr ? '' : jj(id) + ' · '}${jahre} Saison${jahre === 1 ? '' : 's'}${titel ? ` · 🏆 ${titel}` : ''}</span></div><div style="font-size:10px;color:var(--muted)">${chips || 'keine Tabellen im Archiv'}</div></div>`;
        });
        h += '</div>';
    }
    if (nf) h += kopf('AUFGEGANGEN IN') + `<div style="display:flex;gap:6px;font-size:12px">${link(nf.id)}<span style="flex-shrink:0;font-size:10px;color:var(--muted)">Fusion${nf.jahr ? ' ' + nf.jahr : ''}</span></div></div>`;
    return h;
},

// Stadion-Infos (europlan: Name, Ort, Kapazität; Gemeinde + Einwohner aus BKG VG250-EW,
// tools/stadion_gemeinden.py). Vereine mit mehreren Spielstätten
// (Spielgemeinschaften, getrennte Plätze für 1./2. Mannschaft) bekommen alle gelistet.
// dark=true → feste Farben für das dunkle Karten-Panel, sonst Theme-Variablen.
_stadionHtml: function(t, dark) {
    const vs = (t && t.venues) || [];
    if (!vs.length) return '';
    const cM = dark ? '#999' : 'var(--muted)'   /* #666 auf #111 = Kontrast 3,3 (06.11.2026) */, cT = dark ? '#ccc' : 'var(--text)';
    const norm = s => (s || '').toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
    const rows = vs.map(v => {
        // Nennt der Ort die Gemeinde schon ("Bochum-Hordel"), reicht die Einwohnerzahl; sonst Gemeinde dazu (Ortsteil)
        const g = v.gem ? norm(v.gem.split(',')[0].split(' (')[0]) : '';
        const gem = !v.gem ? '' : (norm(v.ort).startsWith(g) ? '' : `Gemeinde ${v.gem}, `) + (v.ew ? v.ew.toLocaleString('de-DE') + ' Einw.' : '');
        const sub = [v.ort, v.kapazitaet ? v.kapazitaet.toLocaleString('de-DE') + ' Plätze' : '', gem].filter(Boolean).join(' · ');
        return `<div style="margin-bottom:3px"><div style="font-size:12px;color:${cT}">${v.stadName}</div>${sub ? `<div style="font-size:10px;color:${cM}"${v.ags ? ` title="AGS ${v.ags} · Einwohner 31.12.2024"` : ''}>${sub}</div>` : ''}</div>`;
    }).join('');
    return `<div style="margin-top:6px"><div style="font-size:11px;color:${cM}">STADION${vs.length > 1 ? ` (${vs.length})` : ''}</div>${rows}</div>`;
},

// Saison-Badges (P/M/R✓/R✗/N↑/A↓) auf rowsAsc (aufsteigend nach Jahr) setzen. R = echtes Relegationsduell oder Aufstiegsrunde (rel aus
// _sbReleLaden), auch gescheitert; bis 25.12.2026 geraten („Platz 16 und dringeblieben“)
_sbBadges: function(rowsAsc, teamId, seasonDone, rel) {
    const R = rel || this._sbReleAus([teamId], [])[teamId], ebene = x => x.isAmateur ? 99 : this._archLevelOf(x.leagueId);
    rowsAsc.forEach((r, i) => {
        const curLvl = GAME_DATA.leagues[r.leagueId]?.level;
        const next = rowsAsc[i + 1];
        const decided = !r.isCurrent || seasonDone;
        const b = [];
        if (r.pokalWin && r.pokalWin === teamId) b.push('P');
        if (decided && r.rank === 1) b.push('M');
        const jahr = r.isCurrent ? 0 : parseInt(r.year), e = R[jahr];
        r.rele = null;
        if (e) {
            const a = this._sbReleAusgang(e, ebene(r), next && (next.isCurrent || parseInt(next.year) === jahr + 1) ? ebene(next) : 0);
            b.push(a.sieg ? 'R+' : 'R-'); r.rele = `${e.txt}: ${a.t}`;
        }
        const hw = r.isCurrent || r.isAmateur || !this._histWechsel ? null : this._histWechsel(teamId, r.leagueId, parseInt(r.year));
        if (hw != null) b.push(hw);   // vor dem Sim-Start: auch frühere Ligen, Ligareformen zählen nicht
        else if (next && next.leagueId !== r.leagueId) {
            const nxtLvl = GAME_DATA.leagues[next.leagueId]?.level;
            // Pyramide verlassen (Liga → Amateurpokal) zählt als Abstieg, die Rückkehr als Aufstieg.
            // Ohne diese beiden Fälle bliebe genau der auffälligste Wechsel der Historie unmarkiert,
            // seit Liga- und Pokalsaisons in derselben Liste stehen.
            if (r.isAmateur && nxtLvl != null)      b.push('N');
            else if (next.isAmateur && curLvl != null) b.push('A');
            else if (nxtLvl != null && curLvl != null) b.push(nxtLvl < curLvl ? 'N' : nxtLvl > curLvl ? 'A' : null);
        }
        r.badges = b.filter(Boolean);
        // Rückzug, Zwangsabstieg, Verzicht, Aufstiegsverbot (Reserve), Platz an die Erste (Fix-Liste 12.11.2026) aus archive.strafen
        // der Saison; laufende Saison: Rückzug steht bis zum Saisonwechsel am Verein (t.zg)
        const S = (typeof Engine !== 'undefined' && Engine.archive && Engine.archive.strafen) || {};
        const s = r.isCurrent ? (typeof Engine !== 'undefined' && Engine.teams[teamId] && Engine.teams[teamId].zg ? { art: 'zg' } : null)
            : (S[r.year] || []).filter(x => x.id === teamId && x.art !== 'abzug').pop()   // der letzte Vermerk zählt, wie in der Ligatabelle
                || (r.leagueId && this._histRaus ? this._histRaus(teamId, r.leagueId, parseInt(r.year)) : null);   // vor dem Sim-Start aus den Tabellen
        // Saison ohne Wertung (Nutzer 26.12.2026) geht vor „Rückzug“/„verschwunden“ aus den Tabellen: sie erklärt den Fall
        const ow = !r.isCurrent && this._owIdx && ((this._owIdx() || { byId: {} }).byId[teamId] || []).find(o => o.jahr === jahr && o.lid === r.leagueId);
        r.strafe = ow ? { art: 'ow', tip: this._owText(teamId, jahr) } : s;
    });
},
// Zeichen + Text einer Strafe in der Saisonhistorie (r.strafe aus _sbBadges)
// [Zeichen, Kurzwort, Langtext (title), Farbe]
_SB_STRAFE: { ow: ['⊘', 'o. W.', 'Saison ohne gewertete Spiele', 'var(--c-fix-down)'],
              raus: ['↘', 'Rückzug', 'kein sportlicher Abstieg', 'var(--c-fix-down)'],
              weg: ['?', 'verschwunden', 'danach in keiner Tabelle', 'var(--muted)'],
              zg: ['↘', 'Rückzug', 'Rückzug während der Saison', 'var(--c-fix-down)'],
              zwang: ['⛔', 'Zwangsabstieg', 'Zwangsabstieg / Rückzug nach der Saison', 'var(--c-fix-down)'],
              verzicht: ['✋', 'Verzicht', 'Aufstiegsverzicht (Geld, Stadion oder Lizenz)', 'var(--muted)'],
              sperre: ['🔒', 'Aufstiegsverbot', 'kein Aufstiegsrecht – Reserve darf nicht neben oder über die erste Mannschaft', 'var(--muted)'],
              weicht: ['↘', 'weicht der Ersten', 'musste absteigen, weil die erste Mannschaft in diese Liga kam', 'var(--c-fix-down)'],
              platz: ['⇄', 'Platz an Erste', 'Platz an die erste Mannschaft abgegeben (die Zweite wird zur Ersten)', 'var(--c-fix-down)'],
              nachrueck: ['⤴', 'Nachrücker', 'nach Lizenzentzügen war ein Platz frei: nachgerückt bzw. trotz verlorener Relegation dringeblieben', 'var(--c-win)'],
              erste: ['⇄', 'Platz der Zweiten', 'Platz der tieferen Mannschaft übernommen', 'var(--c-fix-down)'] },
_sbStrafeHtml: function(s) {
    const d = s && this._SB_STRAFE[s.art]; if (!d) return '';
    if (s.art === 'platz' || s.tausch) return '';   // eigene Zeile, s. _sbTauschHtml
    return `<span class="sb-strf" title="${s.tip ? this._attr(s.tip) : d[2]}" style="grid-row:2;grid-column:2/-1;font-size:10px;line-height:1.3;color:${d[3]};padding-left:11px">${d[0]} ${d[1]}</span>`;   // eigene Zeile: neben dem Liganamen schnitt der Vermerk ihn am Handy ab (Nutzer 27.12.2026)
},
// Platztausch im Verein (Nutzer 27.12.2026): eigene Zeile unter der Saison, bei beiden Mannschaften – am Handy fehlt neben dem
// Liganamen der Platz und es gibt keinen Tooltip. Auch bei Zwangsabstieg/Rückzug mit übernommenem Platz (tausch)
_sbTauschHtml: function(s) {
    if (!s || !(s.art === 'platz' || s.tausch)) return '';
    const liga = l => (Engine.leagues[l] || {}).name || l, an = s.art === 'platz';
    const txt = an ? `Platz an ${this._mWort(s.fuer)} abgegeben, danach ${s.nach ? liga(s.nach) : 'Amateurpokal'}` : `Platz der ${this._mWort(s.tausch)}n übernommen: ${liga(s.nach)}`;
    const tip = an ? `Platz in ${liga(s.lid)} an ${this._sbName(s.fuer)} abgegeben` : `Platz von ${this._sbName(s.tausch)} in ${liga(s.nach)} übernommen`;
    return `<span class="sb-tausch sb-strf" title="${this._attr(tip)}" style="grid-row:2;grid-column:2/-1;font-size:10px;line-height:1.3;color:var(--muted);padding-left:11px">${this._SB_STRAFE[s.art] && !an && s.art !== 'erste' ? `<span style="color:var(--c-fix-down)">${this._SB_STRAFE[s.art][0]} ${this._SB_STRAFE[s.art][1]}</span> · ` : ''}⇄ ${txt}</span>`;
},

// Vizemeisterschaften je Liga aus Saisonzeilen {leagueId, rank, isCurrent}. Rang zählt je Staffel (2. Liga Nord/Süd).
// Die laufende Saison erst, wenn sie ausgespielt ist – wie bei den Badges.
_sbVizeJeLiga: function(rows, seasonDone) {
    const v = {};
    rows.forEach(r => { if (r.leagueId && r.rank === 2 && (!r.isCurrent || seasonDone)) v[r.leagueId] = (v[r.leagueId] || 0) + 1; });
    return v;
},

// Vize-Zahlen nachträglich in Ligazugehörigkeit und 🥈-Chip schreiben (volle Historie aus _fillFullHistory); vizeH = Anteil vor dem Sim-Start
_sbVizeSetzen: function(vizeL, vizeH) {
    if (this._sbLz) { this._sbLz.vize = vizeL; this._sbLz.vizeH = vizeH; this._sbLzNeu(); }
    const chip = document.getElementById('sb-vize-chip'), sum = Object.values(vizeL).reduce((s, n) => s + n, 0);
    if (chip) { chip.innerHTML = `🥈 ${sum}`; chip.style.display = sum ? 'inline-flex' : 'none'; }
},

// Abschnitt SAISONS OHNE WERTUNG: historisch aus _owIdx, simuliert aus archive.strafen (Rückzug mit Annullierung, Art A)
_sbOwHtml: function(teamId) {
    const C = this._owIdx ? this._owIdx() : null, S = (Engine.archive && Engine.archive.strafen) || {};
    const L = ((C && C.byId[teamId]) || []).map(o => [o.y, o.lid, this._owText(teamId, o.jahr)]);
    Object.keys(S).sort().forEach(y => S[y].forEach(s => { if (s.id === teamId && s.art === 'zg' && s.v === 'A') L.push([y, s.lid, `Rückzug nach dem ${s.k}. Spiel – ohne Wertung`]); }));
    if (!L.length) return '';
    return `<div style="border-top:1px solid var(--border);padding-top:6px;margin-top:6px"><div style="font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px">SAISONS OHNE WERTUNG</div>`
        + L.map(([y, l, t]) => `<div style="font-size:11px;line-height:1.4;padding:1px 0;overflow-wrap:anywhere"><span style="color:var(--muted)">${y} · ${this._archLeagueName(l, parseInt(y))}</span> ${t}</div>`).join('') + '</div>';
},

// Saisonzeilen vor dem Sim-Start
_sbVorStart: function(rows) {
    return rows.filter(r => !r.isCurrent && parseInt(r.year) < Engine.startYear);
},

// Saisons und Titel eines Vereins je Liga VOR dem Sim-Start, aus denselben Daten, die _seedHistory und _foldHistExt in die Ewigen
// Tabellen falten. null, solange die historischen Ligen nicht entpackt sind.
_sbHistAnteil: function(id) {
    const x = typeof HistExt !== 'undefined' && HistExt.loaded(); if (!x) return null;
    const RM = HistExt.remap(), out = {};
    const add = (lid, r) => { const z = out[lid] = out[lid] || { years: 0, titles: 0 }; z.years++; if (r.rank === 1 && r.s + r.u + r.n) z.titles++; };
    ((typeof HISTORY_SEED !== 'undefined' && HISTORY_SEED && HISTORY_SEED.seasons) || []).forEach(s => (s.table || []).forEach(r => { if ((RM[r.id] || r.id) === id) add(s.lid, r); }));
    for (const lid in x.byLid) x.byLid[lid].forEach(rec => rec.rows.forEach(r => { if (r.id === id) add(lid, r); }));
    return out;
},

// Block LIGAZUGEHÖRIGKEIT aus this._sbLz. Modus b = beides (Standard), h = historisch, s = simuliert (localStorage ba_sb_lz).
// Der Umschalter erscheint nur, wenn der Verein beides hat; sonst steht immer alles da. Die Chips oben bleiben Gesamtwerte.
_sbLzHtml: function() {
    const D = this._sbLz;
    if (!D) return '';
    const H = this._sbHistAnteil(D.team) || {}, summe = L => L.reduce((s, l) => s + l.years, 0);
    const teil = { b: D.ligen.map(l => Object.assign({}, l, { vize: D.vize[l.lid] || 0 })) };
    const mitH = f => D.ligen.map(l => { const h = H[l.lid] || { years: 0, titles: 0 };
        return Object.assign({}, l, f(l, { years: Math.min(h.years, l.years), titles: Math.min(h.titles, l.titles), vize: Math.min(D.vizeH[l.lid] || 0, D.vize[l.lid] || 0) })); }).filter(l => l.years > 0);
    teil.h = mitH((l, h) => h);
    teil.s = mitH((l, h) => ({ years: l.years - h.years, titles: l.titles - h.titles, vize: (D.vize[l.lid] || 0) - h.vize }));
    if (!summe(teil.b)) return '';
    const wahl = teil.h.length > 0 && teil.s.length > 0;
    let modus = 'b';
    try { modus = localStorage.getItem('ba_sb_lz') || 'b'; } catch (e) {}
    if (!wahl || !teil[modus]) modus = 'b';
    const ligen = teil[modus].sort((a, b) => a.level - b.level || b.years - a.years), total = summe(ligen);
    const knopf = (m, t) => `<button class="sb-lz-b${m === modus ? ' an' : ''}" aria-pressed="${m === modus}" onclick="App._sbLzModus('${m}')">${t}</button>`;
    let h = `<div style="border-top:1px solid var(--border);padding-top:6px;margin:6px 0 2px"><div class="sb-lz-kopf"><div style="font-size:11px;font-weight:bold;color:var(--muted)">LIGAZUGEHÖRIGKEIT · ${total} Saison${total === 1 ? '' : 's'}</div>${wahl ? `<div class="sb-lz-wahl">${knopf('b', 'Beides')}${knopf('h', 'Historisch')}${knopf('s', 'Simuliert')}</div>` : ''}</div>`;
    ligen.forEach(l => {
        const bar = Math.round((l.years / total) * 140);
        h += `<div style="margin-bottom:2px"><div style="display:flex;justify-content:space-between;font-size:10px;color:var(--muted);margin-bottom:1px"><span style="min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l.name}</span><span style="flex-shrink:0;margin-left:4px;color:var(--muted)">${l.titles ? `<b style="color:var(--text)">🏆 ${l.titles}</b> · ` : ''}${l.vize ? `🥈 ${l.vize} · ` : ''}${l.years}×</span></div><div style="height:4px;border-radius:2px;background:var(--border)"><div style="height:100%;width:${bar}px;max-width:100%;border-radius:2px;background:${D.LC[l.level] || 'var(--panel-2)'}"></div></div></div>`;
    });
    return h + '</div>';
},
_sbLzNeu: function() {
    const el = document.getElementById('sb-lz');
    if (el) el.innerHTML = this._sbLzHtml();
},
_sbLzModus: function(m) {
    try { localStorage.setItem('ba_sb_lz', m); } catch (e) {}
    this._sbLzNeu();
},

// Steckbrief-Historie aus IndexedDB (season_tables) zur Voll-Historie erweitern (Union mit 50er-Fenster).
// Greift nur, wenn IDB mehr Saisons hat als das Fenster (sonst bleibt die sofort gerenderte Ansicht).
_fillFullHistory: function(teamId, seasonDone) {
    if (typeof IDBStore === 'undefined' || !(typeof Engine !== 'undefined' && Engine.archive && Engine.archive.ewige)) return;
    const yr = s => parseInt((s || '').split('/')[0]) || 0;
    const leagueIds = Object.keys(Engine.archive.ewige).filter(lid => Engine.archive.ewige[lid][teamId]);
    if (!leagueIds.length) return;
    Promise.all([IDBStore.getTeamSeasons(teamId, leagueIds), this._sbReleLaden([teamId])]).then(([idb, rel]) => {
        if (!idb || !idb.length) return;
        if (!this._sbHist || this._sbHist.team !== teamId) return; // anderer Steckbrief inzwischen offen
        // window-Rows (mit Pokaldaten) nach Jahr indizieren – haben Vorrang
        const win = this._sbHist.rows.slice();
        const byYear = {}; win.forEach(r => { byYear[r.year] = r; });
        idb.forEach(s => {
            if (byYear[s.y]) return; // Fenster-Saison hat Vorrang (Pokal/Badges genauer)
            byYear[s.y] = { year: s.y, leagueId: s.lid, ligaName: this._staffelName(s.lid, s.y, teamId), rank: s.rank || '–', rankIn: s.gr, isCurrent: false, pokalWin: null, pokalObj: null };
        });
        // Die laufende Saison heißt "Aktuell", nicht "2055/56" – yr() liefert dafür 0 und sie
        // rutschte ans ALTE Ende (nach reverse also ganz unten). Das verschob nicht nur die Zeile:
        // _sbBadges läuft gleich darunter über diese Liste und hielt die älteste Saison für ihren
        // Nachfolger. Laufende Saison deshalb hart als jüngste einsortieren.
        const ord = r => r.isCurrent ? Infinity : yr(r.year);
        const asc = Object.values(byYear).sort((a, b) => ord(a) - ord(b));
        if (asc.length <= win.length) return; // nichts dazugewonnen
        this._sbVizeSetzen(this._sbVizeJeLiga(asc, seasonDone), this._sbVizeJeLiga(this._sbVorStart(asc), seasonDone));
        this._sbBadges(asc, teamId, seasonDone, rel[teamId]);
        const sorted = asc.reverse();
        this._sbHist = { rows: sorted, page: 0, per: 12, team: teamId };
        // Liste, Pager-Buttons und Count neu aufbauen
        const list = document.getElementById('sb-hist-list');
        if (list) { list.innerHTML = this._sbHistPageHtml(0); this._sbHistFit(); }
        const cnt = document.getElementById('sb-hist-count'); if (cnt) cnt.textContent = `(${sorted.length})`;
        const pages = Math.ceil(sorted.length / 12);
        let nav = document.getElementById('sb-hist-nav');
        if (pages > 1) {
            const btns = Array.from({length: pages}, (_, p) => `<button onclick="App._sbHistGoto(${p})" style="background:none;border:1px solid var(--border);border-radius:3px;font-size:10px;padding:1px 7px;cursor:pointer;color:${p===0?'var(--c-link)':'var(--muted)'};font-weight:${p===0?'bold':'normal'}">${p+1}</button>`).join('');
            if (nav) nav.innerHTML = btns;
            else if (list) { nav = document.createElement('div'); nav.id = 'sb-hist-nav'; nav.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin-bottom:5px'; nav.innerHTML = btns; list.parentNode.insertBefore(nav, list); }
        }
    }).catch(() => {});
},

// LIGAVERLAUF: Platzierung je Saison als Linie durch die Pyramide (Vorbild: die "League Performance"-
// Grafiken auf Wikimedia). Drei Quellen, weil keine allein vollständig ist: IndexedDB (alle archivierten
// Saisons), das 50er-Fenster aus history (die jüngsten Saisons stehen bis zum nächsten Speichern nur in
// _idbPending, noch nicht in der DB) und die laufende Saison.
_sbVerlauf: function(teamId) {
    const box = document.getElementById('sb-verlauf');
    if (!box || typeof Engine === 'undefined') return;
    const yr = s => parseInt(String(s || '').split('/')[0]) || 0;
    const upOf = l => this._archUpOf(l);
    // Oberligen 1994–2008: die Regionalliga darüber wechselt 2000 – beide Zeiträume laden (Bandgrößen)
    const h94 = (typeof HIST_EXT !== 'undefined' && HIST_EXT.hoch1994) || {};
    const mitH94 = set => [...set].forEach(l => (h94[l] || []).forEach(e => set.add(e[2])));
    const ew = (Engine.archive && Engine.archive.ewige) || {};
    const lids = new Set(Object.keys(ew).filter(l => ew[l][teamId]));
    (Engine.history || []).forEach(h => { const t = h.teams && h.teams[teamId]; if (t && t.leagueId) lids.add(t.leagueId); });
    const live = Engine.teams[teamId];
    if (live && live.leagueId) lids.add(live.leagueId);
    // Aufstiegsweg dazu: die Bänder ÜBER der eigenen Staffel brauchen deren Größe aus derselben Saison
    mitH94(lids);
    [...lids].forEach(l => { let u = upOf(l), g = 0; while (u && g++ < 12) { lids.add(u); u = upOf(u); } });
    const D = { team: teamId, mine: {}, ama: {}, sizes: {}, known: {}, vor: [], simStart: Engine.startYear, cur: Engine.startYear + Engine.currentSeasonOffset };
    // Fenster und laufende Saison ERGÄNZEN nur, sie überschreiben die DB nicht. known = diese Saison ist
    // belegt; wer dort in keiner Tabelle steht, war ligalos – nicht "unbekannt".
    const put = (y, teams, withRank) => {
        const cnt = {}, stk = {}, wert = t => teams === Engine.teams ? Engine.staerkeJetzt(t) : t.strength;   // laufend: aktuelle Stärke, sonst Saisonschnitt
        Object.values(teams).forEach(t => { if (!t || !t.leagueId) return; cnt[t.leagueId] = (cnt[t.leagueId] || 0) + 1;
            if (t.strength && !t.strSch) { const k = stk[t.leagueId] = stk[t.leagueId] || [0, 0]; k[0] += wert(t); k[1]++; } });
        if (!Object.keys(cnt).length) return;
        for (const l in cnt) if (lids.has(l)) { const s = D.sizes[l] = D.sizes[l] || {}; if (!s[y]) s[y] = cnt[l]; }
        const t = teams[teamId];
        if (t && t.leagueId && !D.mine[y]) D.mine[y] = { lid: t.leagueId, rank: withRank ? t.rank : null, n: cnt[t.leagueId] };
        if (t && t.leagueId && t.strength && !t.strSch && !D.mine[y].st) { D.mine[y].st = wert(t); D.mine[y].sl = stk[t.leagueId][0] / stk[t.leagueId][1]; if (t.krise) D.mine[y].kr = 1; }
        D.known[y] = true;
    };
    // Saisons im Amateurpokal: eigene Ablage, damit der Ligaverlauf sie nicht für eine Liga hält (gespeichert ab v0.8.262.1)
    const putAma = (y, st) => { if (!st || !st[teamId]) return; const w = Object.values(st).filter(Boolean); D.ama[y] = { st: st[teamId], sl: w.reduce((a, v) => a + v, 0) / w.length }; };
    const fill = (idb, ama) => {
        if (!box.isConnected) return; // Steckbrief inzwischen zu oder ein anderer offen
        for (const y in idb.mine) D.mine[yr(y)] = idb.mine[y];
        for (const y in ama.mine) D.ama[yr(y)] = ama.mine[y];
        for (const l in idb.sizes) { const s = D.sizes[l] = D.sizes[l] || {}; for (const y in idb.sizes[l]) s[yr(y)] = idb.sizes[l][y]; }
        (Engine.history || []).forEach(h => { put(yr(h.year), h.teams || {}, true); putAma(yr(h.year), (h.amateurpokal || {}).st); });
        if (live && !live.leagueId) putAma(D.cur, Object.fromEntries(Engine.ligalosTeams().map(t => [t.id, t.strength])));
        put(D.cur, Engine.teams, Engine.currentMatchday > 0); // vor dem 1. Spieltag ist rank nur die Setzliste
        this._sbVLData = D;
        this._sbVerlaufRender();
        this._sbStaerkeRender();
    };
    const empty = { mine: {}, sizes: {} };
    const hol = (id, ls) => typeof IDBStore !== 'undefined' && IDBStore.getTeamVerlauf ? IDBStore.getTeamVerlauf(id, ls).catch(() => empty) : Promise.resolve(empty);
    // Fusion (HIST_EXT.fusion): jeder Vorgänger eine eigene Linie; seine Ligen samt Aufstiegsweg gehen in die Bandgrößen ein
    const vg = typeof HistExt !== 'undefined' && HistExt.vorgaenger ? HistExt.vorgaenger(teamId) : null;
    const vIds = vg ? vg.ids : [];
    const vLids = vIds.map(id => {
        const ls = new Set(Object.keys(ew).filter(l => ew[l][id]));
        mitH94(ls);
        [...ls].forEach(l => { let u = upOf(l), g = 0; while (u && g++ < 12) { ls.add(u); u = upOf(u); } });
        ls.forEach(l => lids.add(l));
        return [...ls];
    });
    Promise.all([this._sbReleLaden([teamId, ...vIds]), hol(teamId, [...lids]), hol(teamId, ['__amateur__']), ...vIds.map((id, j) => hol(id, vLids[j]))]).then(([rel, idb, ama, ...vr]) => {
        D.rel = rel;
        D.vor = vIds.map((id, j) => {
            const m = {};
            for (const y in vr[j].mine) m[yr(y)] = vr[j].mine[y];
            for (const l in vr[j].sizes) { const sz = D.sizes[l] = D.sizes[l] || {}; for (const y in vr[j].sizes[l]) if (!sz[yr(y)]) sz[yr(y)] = vr[j].sizes[l][y]; }
            return { id, mine: m };
        });
        fill(idb, ama);
    });
},

// Relegationen und Aufstiegsrunden der Vereine ids für den Ligaverlauf: {id: {jahr: {sieg, auf, eig, geg, sim, txt}}}. auf = 1 Aufstiegs-
// kandidat, null = klärt _sbReleAusgang. Duelle aus der Datenbank (alle Saisons) + archive (jüngste, noch nicht geschrieben); Gruppen aus AUFSTIEG_SEED.
_sbReleLaden: function(ids) {
    const holen = typeof IDBStore !== 'undefined' && IDBStore.getRelegation ? IDBStore.getRelegation().catch(() => []) : Promise.resolve([]);
    return holen.then(rows => this._sbReleAus(ids, rows));
},
// dasselbe ohne Warten: rows = Zeilen der Datenbank, [] = nur archive.relegation (die jüngsten Saisons)
_sbReleAus: function(ids, rows) {
    const out = {}, yr = s => parseInt(String(s || '').split('/')[0]) || 0;
    ids.forEach(id => { out[id] = {}; });
    const nm = (id, y) => this._histClubName(id, this._seasonStrOf(y)) || (Engine.teams[id] || {}).name || (typeof AUFSTIEG_SEED !== 'undefined' && (AUFSTIEG_SEED.vereine || {})[id]) || this._sbName(id);
    ((typeof AUFSTIEG_SEED !== 'undefined' && AUFSTIEG_SEED.runden) || []).forEach(r => (r.gr || []).forEach(g => g.forEach(z => {
        if (!out[z.i]) return;
        const alt = out[z.i][r.y];
        if (!alt || z.a) out[z.i][r.y] = { sieg: !!z.a, auf: 1, gr: 1, txt: `Aufstiegsrunde ${r.ziel === '1' ? 'zur Bundesliga' : r.ziel === '2' ? 'zur 2. Bundesliga' : 'zur 3. Liga'}, Platz ${z.r}` };
    })));
    const lv = l => l ? this._archLevelOf(l) : 99;
    const da = new Set(rows.map(r => r.y));
    rows.concat(((Engine.archive && Engine.archive.relegation) || []).filter(r => !da.has(r.y))).forEach(r => (r.results || []).forEach(e => {
        const y = yr(r.y);
        if (e.runde) e.runde.tab.forEach((x, i) => { if (out[x.id]) out[x.id][y] = { sieg: e.runde.auf.includes(x.id), auf: 1, gr: 1, eig: lv(x.l), geg: lv(e.runde.ziel), sim: true, txt: `${e.match}, Platz ${i + 1}` }; });
        if (!e.hId || !e.aId) return;
        [[e.hId, e.lH, e.lA], [e.aId, e.lA, e.lH]].forEach(([id, l, lg]) => {
            if (!out[id]) return;
            if (e.zw === 2 && e.winnerId === id) return;   // eine Runde weiter: das nächste Duell zählt
            if (out[id][y] && out[id][y].gr) return;   // Duell vor/nach einer Aufstiegsrunde: die Runde zählt (Saarbrücken 1965 gewann nur die Qualifikation)
            out[id][y] = { sieg: (e.winnerId === id && !e.zw) || e.auch === id, auf: e.aufstieg && l !== e.lW ? 1 : null, eig: lv(l), geg: lv(lg) + (e.k === 'no1' ? 1 : 0), sim: y >= Engine.startYear, naht: y === Engine.startYear - 1,
                txt: `Relegation ${nm(e.hId, y)} – ${nm(e.aId, y)} ${String(e.result || '').replace(/<[^>]*>/g, ' ')}`.trim() };
        });
    }));
    return out;
},
// Ausgang einer Relegation: {auf: Aufstiegskandidat oder Verteidiger, sieg, t}. Gespielte Saisons kennen die Ligen beider Vereine; bei
// historischen Duellen sind sie nur geschätzt, dort entscheidet die Ebene der Folgesaison (geblieben + verloren = Aufstieg verpasst).
_sbReleAusgang: function(e, L, danach) {
    L = L || 99;
    if (e.naht) danach = 0;   // die Startsaison hat eine eigene Ligaeinteilung, sie sagt nichts über den Ausgang davor
    let auf = e.auf;
    if (auf == null) {
        const ligen = e.eig >= e.geg;
        auf = e.sim || !danach ? ligen : e.sieg ? (danach < L || (danach > L && ligen)) : (danach === L || (danach < L && ligen));
    }
    // gewonnen und doch nicht oben: Zwangsabstieg oder Rückzug nach der Saison
    const doch = e.sim && e.sieg && danach && (auf ? danach >= L : danach > L);
    const t = doch ? (auf ? 'gewonnen, trotzdem nicht aufgestiegen' : 'gewonnen, trotzdem abgestiegen') : auf ? (e.sieg ? 'aufgestiegen' : danach && danach < L ? 'verloren, trotzdem aufgestiegen' : 'Aufstieg verpasst')
        : (e.sieg ? 'Klasse gehalten' : danach && danach <= L ? 'verloren, Klasse trotzdem gehalten' : 'abgestiegen');
    return { auf: !!auf, sieg: e.sieg, t };
},
// Punkt auf der Verlaufslinie: Farben wie ⇄ in den Tabellen (grün Aufstieg, orange Klassenerhalt), gefüllt = geschafft, hohl = gescheitert
_sbRelePunkt: function(x, y, a) {
    const c = a.auf ? 'var(--c-var-up)' : 'var(--c-var-down)';
    return `<circle class="sbvl-rele" cx="${x}" cy="${y}" r="2.1" style="fill:${a.sieg ? c : 'var(--panel)'};stroke:${c}" stroke-width="1.2"/>`;
},
_sbReleLegende: function(arten) {
    const T = [['11', 'Aufstieg geschafft'], ['10', 'Aufstieg verpasst'], ['01', 'Klasse gehalten'], ['00', 'abgestiegen']].filter(([k]) => arten.has(k));
    return T.length ? '<div id="sbvl-rele-leg" style="display:flex;flex-wrap:wrap;gap:1px 9px;font-size:10px;color:var(--muted);margin-top:3px"><span>Relegation:</span>'
        + T.map(([k, t]) => `<span style="display:inline-flex;align-items:center;gap:3px"><svg width="7" height="7" style="flex-shrink:0">${this._sbRelePunkt(3.5, 3.5, { auf: k[0] === '1', sieg: k[1] === '1' })}</svg>${t}</span>`).join('') + '</div>' : '';
},

// Zeichnet den Ligaverlauf aus _sbVLData. Ausschnitt: Ebene 1 bis zur tiefsten im Zeitraum gespielten
// Ebene, darunter eine Zone "ligalos". Jedes Band ist so hoch wie die Staffel in DIESER Saison war –
// die eigene, sonst die Liga auf dem Aufstiegsweg der zeitlich nächsten Saison auf dieser Ebene.
// Größe nur geschätzt (keine Tabelle für das Jahr) → schraffiert. Unbelegte Jahre sind eine Lücke,
// nie ein Absturz: 1963–2024 kennt das Archiv nur Liga 1, 2 und die DDR-Oberliga.
// Ligaverlauf: Namen je Saison -> Beschriftung je Saison. Wechselt eine Spielgemeinschaft (ab 2001/02) nur zwischen
// Varianten (SG Saartal Irsch/Schoden im Jahreswechsel, Mont Royal Reil -> Kroev -> Enkirch), ist das EIN Abschnitt mit einer
// Beschriftung – sonst stuende alle ein, zwei Jahre eine Grenzlinie (Nutzer 22.10.2026: "ueberfuellen das historie-diagramm").
// Zusammen gehoert, was schon im Abschnitt vorkam (hin und her) oder in den ersten zwei Woertern gleich ist.
_sbAeraFamilien: function(seq, heute) {
    const SG = /^(SG|FSG|JSG|SpG|SGM)\b|\//;
    const w = n => String(n || '').replace(/-/g, ' ').split(/\s+/).filter(Boolean);
    // null = Saison unter dem heutigen Namen: zaehlt fuer den Zusammenhang mit, ein Abschnitt NUR daraus bleibt unbeschriftet (null)
    const runs = [];
    // Jahre ohne Spielbetrieb UND ohne damaligen Namen zaehlen nicht (sonst verbaende "heute" vor 2003 die SG Malberg mit
    // SG Malberg/Rosenheim); innerhalb eines Abschnitts werden sie unten mit aufgefuellt
    seq.forEach((s, i) => { if (!s.n && s.sp === false) return;
        const n = s.n || heute || null, r = runs[runs.length - 1]; if (r && r.n === n) r.to = i; else runs.push({ n, y: s.y, from: i, to: i, heute: !s.n }); });
    const fam = [];
    runs.forEach((r, j) => {
        const f = fam[fam.length - 1], nach = runs[j + 1];
        // hin und her: der Name kam schon vor, oder der naechste kehrt zu einem schon bekannten zurueck (A B A)
        const passt = f && r.y >= 2001 && SG.test(r.n || '') && f.namen.every(n => SG.test(n || '')) && (f.namen.includes(r.n)
            || (nach && f.namen.includes(nach.n))
            || (w(r.n).length > 2 && w(f.namen[0]).slice(0, 2).join(' ') === w(r.n).slice(0, 2).join(' ')));
        if (passt) { f.to = r.to; if (!f.namen.includes(r.n)) f.namen.push(r.n); f.nurHeute = f.nurHeute && r.heute; }
        else fam.push({ namen: [r.n], from: r.from, to: r.to, nurHeute: r.heute });
    });
    const out = [];
    for (const f of fam) {
        if (f.nurHeute) { for (let i = f.from; i <= f.to; i++) out[i] = null; continue; }
        let label = f.namen[0];
        if (f.namen.length > 1) {
            const W = f.namen.map(w);
            let k = 0; while (W.every(x => x.length > k + 1 && x[k] === W[0][k])) k++;
            label = k >= 2 ? W[0].slice(0, k).join(' ') + ' ' + W.map(x => x.slice(k).join(' ')).join('/') : f.namen.join(' · ');
        }
        for (let i = f.from; i <= f.to; i++) out[i] = label;
    }
    return out;
},
_sbVerlaufRender: function() {
    const D = this._sbVLData, box = document.getElementById('sb-verlauf');
    if (!D || !box || box.dataset.team !== D.team) return;
    let hist = false; try { hist = localStorage.getItem('ba_sb_verlauf_hist') === '1'; } catch (e) {}
    const lvOf = l => { const v = this._archLevelOf(l); return v >= 1 && v < 99 ? v : 0; };
    const upOf = l => this._archUpOf(l);
    const historic = !GAME_DATA.teams[D.team];
    const pts = m => Object.keys(m).map(Number).map(y => ({ y, lid: m[y].lid, L: lvOf(m[y].lid) })).filter(p => p.L);
    const VOR = D.vor || [];
    // Vorgänger zählen für Zeitraum und Bandgrößen mit (refLid), gezeichnet werden sie als eigene Linien
    const all = pts(D.mine).concat(...VOR.map(v => pts(v.mine))).sort((a, b) => a.y - b.y);
    if (!all.length) { box.innerHTML = ''; return; }
    const frame = inner => `<div style="border-top:1px solid var(--border);padding-top:6px;margin-top:6px"><div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px"><span>LIGAVERLAUF</span>${historic ? '' : `<label style="display:flex;align-items:center;gap:4px;font-weight:normal;cursor:pointer"><input type="checkbox" ${hist ? 'checked' : ''} onchange="App._sbVerlaufToggle(this.checked)" style="margin:0">ab 1963</label>`}</div>${inner}</div>`;

    // Häkchen: Beginn 1963 – oder früher, wenn die Daten früher anfangen (DDR-Oberliga ab 1949).
    // Aufgelöste Vereine gibt es nach dem Sim-Start nicht, dort gilt immer die Historie.
    const y0 = (hist || historic) ? Math.min(1963, all[0].y) : D.simStart;
    const y1 = historic ? all[all.length - 1].y : D.cur;
    const st = [];
    for (let y = y0; y <= y1; y++) {
        const m = D.mine[y], L = m ? lvOf(m.lid) : 0;
        const vor = VOR.map(v => { const q = v.mine[y], QL = q ? lvOf(q.lid) : 0; return QL ? { lid: q.lid, L: QL, rank: q.rank, gr: q.gr, n: q.n } : null; });
        if (L) st.push({ y, lid: m.lid, L, rank: m.rank, gr: m.gr, n: m.n, vor });
        else if (vor.some(Boolean)) st.push({ y, vor });
        else if (!historic && y >= D.simStart && (D.known[y] || Object.values(D.sizes).some(s => s[y]))) st.push({ y, los: true, vor });
        else st.push({ y, unknown: true, vor });
    }
    // Jede Lücke bekommt ihren Grund (Nutzer: „entweder fehlt der verein oder die liga. und der grund“)
    if (this._histLuecke) st.forEach((s, i) => {
        if (!s.unknown || s.y >= D.simStart) return;
        const nah = d => { for (let j = i + d; j >= 0 && j < st.length; j += d) if (st[j].L && st[j].y < D.simStart) return st[j]; return null; };
        s.grund = this._histLuecke(D.team, s.y, nah(-1), nah(1));
    });
    const inR = st.filter(s => s.L || s.vor.some(Boolean));
    if (!inR.length) {
        box.innerHTML = frame(`<div style="font-size:11px;color:var(--muted)">Seit dem Sim-Start in keiner Liga${st.some(s => s.los) ? ' (Amateurpokal)' : ''} – „ab 1963“ zeigt die Zeit davor.</div>`);
        return;
    }
    const maxL = Math.max(...inR.flatMap(s => [s.L || 0, ...s.vor.map(v => v ? v.L : 0)])), hasLos = st.some(s => s.los), LZ = 6;
    const refLid = (y, L) => {
        let best = null, bd = 1e9;
        for (const p of all) { if (p.L < L) continue; const d = Math.abs(p.y - y); if (d < bd) { bd = d; best = p; } }
        let l = best && best.lid, g = 0;
        const h94 = (typeof HIST_EXT !== 'undefined' && HIST_EXT.hoch1994) || {};   // Oberliga 1994–2008: Regionalliga DIESES Jahres
        while (l && lvOf(l) > L && g++ < 12) l = h94[l] ? this._archUpOf(l, y) : upOf(l);
        return l && lvOf(l) === L ? l : null;
    };
    const near = {};
    const sizeAt = (l, y) => {
        const s = l && D.sizes[l];
        if (s && s[y]) return { n: s[y], ok: true };
        if (!s) return { n: 18, ok: false };
        if (!near[l]) near[l] = Object.keys(s).map(Number);
        let n = 18, bd = 1e9;
        for (const k of near[l]) { const d = Math.abs(k - y); if (d < bd) { bd = d; n = s[k]; } }
        return { n, ok: false };
    };
    const cells = st.map(s => {
        let top = 0; const c = [];
        for (let L = 1; L <= maxL; L++) {
            const e = s.L === L ? s : s.vor.find(v => v && v.L === L), l = e ? e.lid : refLid(s.y, L);
            const z = e && e.n ? { n: e.n, ok: true } : sizeAt(l, s.y);
            c.push({ top, n: z.n, ok: z.ok, ddr: !!l && this._histGebiet(l) === 'DDR' });
            top += z.n;
        }
        return { c, losTop: top, tot: top + (hasLos ? LZ : 0) };
    });

    const maxTot = Math.max(...cells.map(c => c.tot));
    const H = Math.round(Math.min(190, Math.max(90, maxTot * 4))), k = H / maxTot, AX = 13;
    const colW = Math.max(4, (box.clientWidth || 340) / st.length), W = Math.ceil(colW * st.length);
    const f = v => Math.round(v * 10) / 10;
    // DECKE: Luft über Ebene 1, sonst klebt ein Meister (Platz 1 = 0,5 Platzhöhen unter der Kante) am Rand und die Linie wirkt
    // „durch die Decke gegangen“ (Sheet 24.10.2026, Chemie Leipzig 1950/51 und 1963/64). Ebene 1 und die senkrechten Linien
    // reichen in die Luft hinauf – nur Luft über dem Band half nicht, der Meister klebte weiter an dessen Oberkante.
    const DECKE = 5, D0 = -DECKE;
    const runs = (keyOf, draw) => {
        let r = null;
        st.forEach((s, i) => {
            const key = keyOf(i);
            if (r && key === r.key) { r.to = i; return; }
            if (r && r.key != null) draw(r);
            r = { key, from: i, to: i };
        });
        if (r && r.key != null) draw(r);
    };
    const xw = r => [f(r.from * colW), f((r.to - r.from + 1) * colW)];
    let g = '';
    for (let L = 1; L <= maxL; L++) {
        runs(i => { const c = cells[i].c[L - 1]; return [f(c.top * k), f(c.n * k), c.ok ? 1 : 0, c.ddr ? 1 : 0].join('|'); }, r => {
            let [y, h, ok, ddr] = r.key.split('|').map(Number); const [x, w] = xw(r);
            if (L === 1) { y = D0; h += DECKE; }
            g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${ddr ? 'fill="#b0413e" fill-opacity=".3"' : `fill="currentColor" fill-opacity="${L % 2 ? .14 : .07}"`}/>`;
            if (!ok) g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sbvl-hatch)"/>`;
        });
    }
    if (hasLos) runs(i => String(f(cells[i].losTop * k)), r => {
        const [x, w] = xw(r);
        g += `<rect x="${x}" y="${r.key}" width="${w}" height="${f(LZ * k)}" fill="currentColor" fill-opacity=".03"/>`;
    });
    // DDR-Beschriftung mitten in ihren Zeitraum – auch die DDR-Liga darunter (Sheet 24.10.2026 Chemie Leipzig: ohne Namen
    // las sich das zweite rote Band wie eine „unbekannte Top-Liga“)
    [[0, 'DDR-Oberliga'], [1, 'DDR-Liga']].forEach(([L, txt]) => runs(i => { const c = cells[i].c[L]; return c && c.ddr ? 1 : null; }, r => {
        const [x, w] = xw(r), c = cells[r.from].c[L], h = c.n * k;
        if (w >= 70 && h >= 10) g += `<text x="${f(x + w / 2)}" y="${f(c.top * k + h / 2 + 3)}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity=".7">${txt}</text>`;
    }));
    // Unbelegte Jahre abdecken statt die Linie hindurchzuziehen
    runs(i => st[i].unknown ? (st[i].grund ? st[i].grund.t : 'keine Daten') : null, r => {
        const [x, w] = xw(r);
        g += `<rect x="${x}" y="${D0}" width="${w}" height="${H + DECKE}" style="fill:var(--panel)" fill-opacity=".55"/>`;
        const txt = [r.key, r.key.replace(/ \(.*| – .*/, ''), 'keine Daten'].find(t => w >= t.length * 5.3 + 8);
        if (txt) g += `<text x="${f(x + w / 2)}" y="${f(H / 2 + 3)}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity=".55">${txt}</text>`;
    });
    // Damaliger Vereinsname mitten in seinen Zeitraum, gesetzt wie "keine Daten" (Nutzerwunsch 29.09.2026).
    // Nur Jahre mit Liga des Vereins selbst. Eine Aera ist oft schmaler als ihr Name (65 Saisons auf ~340 px:
    // 9 Saisons = 45 px, "Motor Plauen" braucht 73) - der Name darf deshalb ueber den Zeitraum hinausragen und
    // weicht auf eine zweite/dritte Zeile aus, statt einen Nachbarn zu ueberdecken. Gestrichelte Linien an den
    // Aera-Grenzen zeigen, wofuer er gilt; der Rand in Panel-Farbe haelt den Text ueber der Linie lesbar.
    // Jeder Name nur EINMAL, an seinem laengsten Zeitraum (Nordhausen wechselte 1963-69 dreimal zwischen zwei Namen);
    // die Aera laeuft ueber Datenluecken hinweg, sonst stuende "Wacker Nordhausen" vor und nach 2001-2011 doppelt.
    const aera = [];
    const heuteName = (GAME_DATA.teams[D.team] || {}).name || (typeof HIST_EXT !== 'undefined' && HIST_EXT.vereine && HIST_EXT.vereine[D.team]) || null;
    const aeraName = this._sbAeraFamilien(st.map(s => ({ y: s.y, n: this._histClubName(D.team, String(s.y)), sp: !!s.L })), heuteName);
    runs(i => aeraName[i], r => { const [x, w] = xw(r); aera.push({ x, w, n: r.key }); });
    // Drei Linienarten, jede mit eigenem Aussehen (Nutzerbefund: "alle drei nicht unterscheidbar"): Jahrzehnte blass
    // durchgezogen, Namenswechsel GOLD gestrichelt (Orange ist die erste Fusions-Vorgaengerlinie), Zeiger in Vereinsfarbe.
    aera.forEach(a => [a.x, a.x + a.w].forEach(x => { if (x > 1 && x < W - 1) g += `<line x1="${f(x)}" x2="${f(x)}" y1="${D0}" y2="${H}" style="stroke:var(--c-gold)" stroke-opacity=".9" stroke-width="1.2" stroke-dasharray="4 3"/>`; }));
    const bahnen = [[], [], []], by = [H / 2 + 3, H / 2 + 15, H / 2 - 9];
    // Rueckfall bei Platzmangel (Nutzerwunsch): erst kleiner setzen, sonst weglassen - der Name steht dann noch im
    // Info-Text beim Zeigen/Tippen (_sbVerlaufPick), der auch mobil funktioniert.
    aera.filter(a => !aera.some(b => b !== a && b.n === a.n && (b.w > a.w || (b.w === a.w && b.x < a.x)))).sort((a, b) => b.w - a.w).forEach(a => {
        for (const fs of [10, 8]) {
            const tw = a.n.length * fs * 0.56, l = Math.max(0, Math.min(W - tw, a.x + a.w / 2 - tw / 2));
            // Überstand nur bis zur doppelten Breite des Zeitraums: „ZSG Industrie Leipzig“ (nur 1949/50) lag sonst über 1950–1968
            // und las sich wie der Name dieser Jahre (Nutzer 24.10.2026) – dann nur die Goldlinien + Info beim Zeigen/Tippen
            if (tw > Math.max(2 * a.w, 40)) continue;
            const b = bahnen.findIndex(s => s.every(o => l + tw + 6 <= o[0] || l >= o[1] + 6));
            if (b < 0) continue;
            bahnen[b].push([l, l + tw]);
            g += `<text x="${f(l + tw / 2)}" y="${f(by[b])}" text-anchor="middle" font-size="${fs}" fill="currentColor" fill-opacity=".55" stroke="var(--panel)" stroke-width="3" stroke-opacity=".8" paint-order="stroke">${a.n}</text>`;
            return;
        }
    });
    st.forEach((s, i) => {
        if (s.y % 10) return;
        const x = f(i * colW), anc = x < 12 ? 'start' : x > W - 12 ? 'end' : 'middle';
        g += `<line x1="${x}" x2="${x}" y1="${D0}" y2="${H}" stroke="currentColor" stroke-opacity=".15"/><text x="${x}" y="${H + 10}" text-anchor="${anc}" font-size="9" fill="currentColor" fill-opacity=".6">${s.y}</text>`;
    });
    // Ebenen-Namen rechts: dort startet die Ansicht (scrollLeft ans Ende)
    const last = cells[cells.length - 1];
    last.c.forEach((c, i) => { if (c.n * k >= 10) g += `<text x="${W - 3}" y="${f((c.top + c.n / 2) * k + 3)}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity=".5">Ebene ${i + 1}</text>`; });
    if (hasLos && LZ * k >= 9) g += `<text x="${W - 3}" y="${f((last.losTop + LZ / 2) * k + 3)}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity=".5">ligalos</text>`;

    const P = st.map((s, i) => s.L && s.rank ? [f((i + .5) * colW), f((cells[i].c[s.L - 1].top + s.rank - .5) * k)]
        : s.los ? [f((i + .5) * colW), f((cells[i].losTop + LZ / 2) * k)] : null);
    let d = '', dots = '';
    P.forEach((p, i) => {
        if (!p) return;
        d += (P[i - 1] ? 'L' : 'M') + p[0] + ' ' + p[1];
        if (!P[i - 1] && !P[i + 1]) dots += `<circle cx="${p[0]}" cy="${p[1]}" r="1.6" style="fill:var(--c-link)"/>`;
    });
    let dv = '';
    VOR.forEach((v, j) => {
        const Q = st.map((s, i) => { const e = s.vor[j]; return e && e.rank ? [f((i + .5) * colW), f((cells[i].c[e.L - 1].top + e.rank - .5) * k)] : null; });
        let pd = '';
        Q.forEach((p, i) => { if (!p) return; pd += (Q[i - 1] ? 'L' : 'M') + p[0] + ' ' + p[1];
            if (!Q[i - 1] && !Q[i + 1]) dv += `<circle cx="${p[0]}" cy="${p[1]}" r="1.6" fill="${this._SBVL_VOR[j % 3]}"/>`; });
        if (pd) dv += `<path d="${pd}" fill="none" stroke="${this._SBVL_VOR[j % 3]}" stroke-width="1.4" stroke-dasharray="3 2" stroke-linejoin="round"/>`;
    });
    // Relegation und Aufstiegsrunde: kleiner Punkt auf der Linie der jeweiligen Saison
    const relArten = new Set();
    let dr = '';
    st.forEach((s, i) => {
        const n = st[i + 1] || {}, REL = D.rel || {};
        const setz = (id, L, danach, p) => {
            const e = (REL[id] || {})[s.y]; if (!e || !p) return null;
            const a = this._sbReleAusgang(e, L, danach);
            relArten.add((a.auf ? '1' : '0') + (a.sieg ? '1' : '0')); dr += this._sbRelePunkt(p[0], p[1], a);
            return `${e.txt}: ${a.t}`;
        };
        s.rele = setz(D.team, s.L, n.L || (n.los ? 99 : 0), P[i]);
        s.vor.forEach((v, j) => { if (v && v.rank) v.rele = setz(VOR[j].id, v.L, ((n.vor || [])[j] || {}).L || 0, [f((i + .5) * colW), f((cells[i].c[v.L - 1].top + v.rank - .5) * k)]); });
    });
    const lp = P[P.length - 1];
    if (lp && st[st.length - 1].y === D.cur && !historic) dots += `<circle cx="${lp[0]}" cy="${lp[1]}" r="2.6" style="fill:var(--panel);stroke:var(--c-link)" stroke-width="1.4"/>`;

    const svg = `<svg id="sbvl-svg" width="${W}" height="${H + AX + DECKE}" viewBox="0 0 ${W} ${H + AX + DECKE}" style="display:block" onpointermove="App._sbVerlaufPick(event)" onclick="App._sbVerlaufPick(event)"><defs><pattern id="sbvl-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" stroke-opacity=".3" stroke-width="1.4"/></pattern></defs><g transform="translate(0 ${DECKE})">${g}<path d="${d}" fill="none" style="stroke:var(--c-link)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>${dots}${dv}${dr}<line id="sbvl-cur" x1="0" x2="0" y1="${D0}" y2="${H}" style="stroke:var(--c-link)" stroke-opacity=".9" stroke-width="1.5" visibility="hidden"/></g></svg>`;
    this._sbVLModel = { st, colW, team: D.team, cur: historic ? null : D.cur, vorId: VOR.map(v => v.id), vorName: VOR.map(v => this._sbName(v.id)) };
    box.innerHTML = frame(`<div id="sbvl-wrap" style="overflow-x:auto;overflow-y:hidden;color:var(--text)">${svg}</div>${this._sbVerlaufLegende(VOR, st)}${this._sbReleLegende(relArten)}${aera.length ? `<div style="display:flex;align-items:center;gap:4px;font-size:10px;color:var(--muted);margin-top:3px"><svg width="8" height="12" style="flex-shrink:0"><line x1="4" x2="4" y1="0" y2="12" style="stroke:var(--c-gold)" stroke-width="1.2" stroke-dasharray="4 3"/></svg>Namenswechsel</div>` : ""}<div id="sbvl-info" style="font-size:11px;color:var(--muted);min-height:15px;margin-top:3px">Zeigen oder tippen für Details</div>${this._sbLueckenListe(st)}`);
    const wrap = document.getElementById('sbvl-wrap');
    if (wrap) wrap.scrollLeft = wrap.scrollWidth;
},

// STÄRKEVERLAUF im Steckbrief (Sheet-Wunsch „Stärkeverlauf eines Vereins einsehbar“): eigene Linie und gestrichelt der Schnitt
// der Liga, in der der Verein in DIESER Saison spielte – nach einem Abstieg steigt die Stärke leicht, erst der Schnitt zeigt warum.
// Der Wert gilt eine Saison lang (Änderung nur beim Saisonwechsel) und wird seit v0.8.251 gespeichert; frühere Saisons
// bleiben leer, sie werden nicht geschätzt. Saisons im Amateurpokal stehen seit v0.8.262.1 dabei (D.ama), davor sind sie eine Lücke.
_sbStaerkeRender: function() {
    const D = this._sbVLData, box = document.getElementById('sb-staerke');
    this._sbSTModel = null;
    if (!D || !box || box.dataset.team !== D.team) return;
    const live = Engine.teams[D.team];
    if (!live || !live.strength) { box.innerHTML = ''; return; }
    const at = y => { const m = D.mine[y], a = D.ama[y]; return m && m.st ? { y, v: m.st, l: m.sl || null, lid: m.lid } : a && a.st ? { y, v: a.st, l: a.sl || null, lid: '__amateur__' } : y === D.cur ? { y, v: Engine.staerkeJetzt(live), l: null, lid: null } : null; };
    let y0 = D.cur; for (let y = D.simStart; y < D.cur; y++) if (at(y)) { y0 = y; break; }
    const st = []; for (let y = y0; y <= D.cur; y++) st.push(at(y) || { y });
    const V = st.filter(s => s.v), jetzt = st[st.length - 1], sai = y => this._seasonStrOf(y);
    const frame = inner => `<div style="border-top:1px solid var(--border);padding-top:6px;margin-top:6px"><div style="font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px">STÄRKEVERLAUF</div>${inner}</div>`;
    const wert = `Jetzt <b style="color:var(--text)">${jetzt.v}</b>${jetzt.l ? ` · ${jetzt.lid === '__amateur__' ? 'Schnitt im Amateurpokal' : 'Ligaschnitt'} ${Math.round(jetzt.l)}` : ''}`;
    const klein = 'font-size:11px;color:var(--muted);line-height:1.45';
    // TALFAHRT (Engine._talfahrt). Nur Zeilen oben bei der Liga; in der Kurve steht nichts dazu, die sagt es selbst (Nutzer 31.12.2026).
    const HJ = {}; (Engine.history || []).forEach(h => HJ[parseInt(h.year)] = h);   // Ligaschnitt ohne Reserven wie Engine.talfahrten; ältere Saisons aus der Datenbank
    const jahre0 = []; for (let y = D.simStart; y <= D.cur; y++) { const m = D.mine[y], a = D.ama[y];
        jahre0.push(y === D.cur ? { st: live.strength, kr: live.leagueId && live.krise, sl: live.leagueId && live.krise ? Engine._ligaSchnitte()[live.leagueId] : null } : m ? (m.st ? { st: m.st, kr: m.kr, sl: m.kr && HJ[y] ? Engine._ligaSchnitte(HJ[y])[m.lid] : m.sl } : null) : a ? { st: a.st } : D.known[y] || Object.values(D.sizes).some(s => s[y]) ? { st: Engine.LIGALOS_BASE } : null); }
    const KR = []; Engine._talfahrt(jahre0).forEach((an, i) => { if (!an) return; const y = D.simStart + i, l = KR[KR.length - 1]; if (l && l[1] === y - 1) l[1] = y; else KR.push([y, y]); });
    const kz = document.getElementById('sb-krise'), ka = document.getElementById('sb-krisen-alt'), lf = KR.length && KR[KR.length - 1][1] === D.cur ? KR.pop()[0] : null;
    if (kz && lf != null) kz.textContent = `▼ Talfahrt ${lf < D.cur ? `seit ${sai(lf)} (${D.cur - lf + 1}. Saison)` : 'seit dieser Saison'}`;
    // Frühere darunter, gedämpft (Nutzer: „die überstandene Krise ist nicht ersichtlich“). Mehr als drei: ältere erst auf Tippen
    if (ka && KR.length) {
        const T = KR.map(([a, e]) => a === e ? sai(a) : `${sai(a)}–${sai(e)} (${e - a + 1} Saisons)`), alt = T.slice(0, -3);
        ka.innerHTML = `${KR.length > 1 ? 'Frühere Talfahrten' : 'Frühere Talfahrt'}: ${T.slice(-3).join(' · ')}${alt.length ? ` <span style="color:var(--c-link);cursor:pointer;white-space:nowrap" onclick="this.outerHTML=this.dataset.t" data-t=" · davor ${alt.join(' · ')}">+ ${alt.length} ältere</span>` : ''}`;
    }
    if (V.length < 2) {
        box.innerHTML = frame(`<div style="${klein}">${wert}<br>Die Stärke wird ab der Saison ${sai(D.cur)} aufgezeichnet. Die Linie beginnt mit der nächsten Saison.</div>`);
        return;
    }
    const hoch = V.reduce((a, s) => s.v > a.v ? s : a), tief = V.reduce((a, s) => s.v < a.v ? s : a);
    // Achse: gerade Zehner, mindestens 20 Punkte Spanne – sonst sähe ein Pendeln um 2 Punkte wie ein Absturz aus
    const alle = V.flatMap(s => s.l ? [s.v, s.l] : [s.v]);
    let lo = Math.floor((Math.min(...alle) - 1) / 10) * 10, hi = Math.ceil((Math.max(...alle) + 1) / 10) * 10;
    if (hi - lo < 20) { if (hi >= 100) lo = hi - 20; else hi = lo + 20; }
    lo = Math.max(0, lo);
    const H = 96, AX = 13, OBEN = 5, RAND = 20, f = v => Math.round(v * 10) / 10;
    const colW = Math.max(4, ((box.clientWidth || 340) - RAND) / st.length), W = Math.ceil(colW * st.length) + RAND;
    const X = i => f((i + .5) * colW), Y = v => f(OBEN + (hi - v) / (hi - lo) * H);
    let g = '';
    const schritt = hi - lo > 40 ? 20 : 10;
    for (let v = Math.ceil(lo / schritt) * schritt; v <= hi; v += schritt)
        g += `<line x1="0" x2="${W - RAND}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${W - 1}" y="${Y(v) + 3}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity=".6">${v}</text>`;
    const jahre = st.length > 30 ? 10 : st.length > 12 ? 5 : st.length > 6 ? 2 : 1;
    st.forEach((s, i) => { if (s.y % jahre) return;
        const x = X(i); g += `<text x="${x}" y="${OBEN + H + 11}" text-anchor="${x < 12 ? 'start' : 'middle'}" font-size="9" fill="currentColor" fill-opacity=".6">${s.y}</text>`; });
    const linie = k => { let d = ''; st.forEach((s, i) => { if (s[k]) d += (i && st[i - 1][k] ? 'L' : 'M') + X(i) + ' ' + Y(s[k]); }); return d; };
    // Einzelne Saison zwischen zwei Lücken: ohne Punkt unsichtbar
    const allein = st.map((s, i) => s.v && !(st[i - 1] || {}).v && !(st[i + 1] || {}).v ? `<circle cx="${X(i)}" cy="${Y(s.v)}" r="1.8" style="fill:var(--c-link)"/>` : '').join('');
    // Lücke = Saison im Amateurpokal aus der Zeit, als dessen Stärken noch nicht gespeichert wurden
    const LU = []; st.forEach(s => { if (s.v) return; const l = LU[LU.length - 1]; if (l && l[1] === s.y - 1) l[1] = s.y; else LU.push([s.y, s.y]); });
    const n = st.length - 1;
    const svg = `<svg id="sbst-svg" width="${W}" height="${OBEN + H + AX}" viewBox="0 0 ${W} ${OBEN + H + AX}" style="display:block" onpointermove="App._sbStaerkePick(event)" onclick="App._sbStaerkePick(event)">${g}`
        + `<path id="sbst-liga" d="${linie('l')}" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.3" stroke-dasharray="4 3" stroke-linejoin="round"/>`
        + `<path id="sbst-linie" d="${linie('v')}" fill="none" style="stroke:var(--c-link)" stroke-width="2" stroke-linejoin="round"/>${allein}`
        + `<circle cx="${X(n)}" cy="${Y(jetzt.v)}" r="3" style="fill:var(--panel);stroke:var(--c-link)" stroke-width="1.6"/>`
        + `<line id="sbst-cur" y1="${OBEN}" y2="${OBEN + H}" stroke="currentColor" stroke-opacity=".6" stroke-dasharray="2 2" visibility="hidden"/></svg>`;
    const muster = (l, t) => `<span style="display:inline-flex;align-items:center;gap:4px"><svg width="16" height="4" style="flex-shrink:0"><line x1="0" y1="2" x2="16" y2="2" ${l}/></svg>${t}</span>`;
    this._sbSTModel = { st, colW, team: D.team, cur: D.cur };
    box.innerHTML = frame(`<div style="${klein}">${wert} · <span style="white-space:nowrap">Höchstwert ${hoch.v} (${sai(hoch.y)})</span> · <span style="white-space:nowrap">Tiefstwert ${tief.v} (${sai(tief.y)})</span></div>`
        + `<div id="sbst-info" style="${klein};min-height:16px">Saison antippen für den Wert</div>`
        + `<div id="sbst-wrap" style="overflow-x:auto;overflow-y:hidden;color:var(--text)">${svg}</div>`
        + `<div style="display:flex;flex-wrap:wrap;gap:2px 10px;font-size:10px;color:var(--muted);margin-top:3px">${muster('style="stroke:var(--c-link)" stroke-width="2"', 'Verein')}${muster('stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 3"', 'Schnitt der jeweiligen Liga')}</div>`
        + (y0 > D.simStart ? `<div id="sbst-ab" style="font-size:10px;color:var(--muted);margin-top:3px">Vor ${sai(y0)} liegen keine Stärkewerte vor.</div>` : '')
        + (LU.length ? `<div id="sbst-luecke" style="font-size:10px;color:var(--muted);margin-top:3px">Lücke ${LU.map(([a, e]) => a === e ? sai(a) : `${sai(a)}–${sai(e)}`).join(', ')}: Amateurpokal, die Stärke wurde damals noch nicht gespeichert.</div>` : ''));
    const wrap = document.getElementById('sbst-wrap');
    if (wrap) wrap.scrollLeft = wrap.scrollWidth;
},
// Saison unter dem Zeiger/Finger im Stärkeverlauf benennen
_sbStaerkePick: function(e) {
    const M = this._sbSTModel, svg = document.getElementById('sbst-svg'), info = document.getElementById('sbst-info'), cur = document.getElementById('sbst-cur');
    if (!M || !svg || !info) return;
    const i = Math.max(0, Math.min(M.st.length - 1, Math.floor((e.clientX - svg.getBoundingClientRect().left) / M.colW))), s = M.st[i];
    info.textContent = `${this._seasonStrOf(s.y)}${s.y === M.cur ? ' (laufend)' : ''} · ` + (s.v ? `Stärke ${s.v}${s.l ? ` · ${s.lid === '__amateur__' ? 'Schnitt' : 'Ligaschnitt'} ${Math.round(s.l)}` : ''} · ${s.lid === '__amateur__' ? 'Amateurpokal' : s.lid ? this._staffelName(s.lid, s.y, M.team) : 'ohne Liga'}` : 'ohne Liga, kein Wert gespeichert');
    if (cur) { const x = Math.round((i + .5) * M.colW * 10) / 10; cur.setAttribute('x1', x); cur.setAttribute('x2', x); cur.setAttribute('visibility', 'visible'); }
},

// Lücken unter dem Diagramm mit Grund: „2005/06–2006/07 · Liga nicht erfasst (…)“. Gleicher Grund in Folge = eine Zeile.
_sbLueckenListe: function(st) {
    const L = [];
    st.forEach(s => { if (!s.grund) return; const l = L[L.length - 1];
        if (l && l.t === s.grund.t && l.bis === s.y - 1) l.bis = s.y; else L.push({ von: s.y, bis: s.y, t: s.grund.t }); });
    if (!L.length) return '';
    return `<div id="sbvl-luecken" style="font-size:10px;color:var(--muted);margin-top:3px;line-height:1.45"><b>Lücken</b>`
        + L.map(l => `<div>${this._seasonStrOf(l.von)}${l.bis > l.von ? '–' + this._seasonStrOf(l.bis) : ''} · ${l.t}</div>`).join('') + '</div>';
},

_SBVL_VOR: ['#e0892b', '#8a63d2', '#2a9d8f'],
_sbName: function(id) { return (GAME_DATA.teams[id] || {}).name || this._histHeute(id) || id; },
// Legende der Vorgänger-Linien. Liegen sie vor dem Sim-Start und ist "ab 1963" aus, steht der Hinweis dabei.
_sbVerlaufLegende: function(VOR, st) {
    if (!VOR.length) return '';
    const sichtbar = j => st.some(s => s.vor && s.vor[j]);
    return '<div style="display:flex;flex-wrap:wrap;gap:2px 10px;font-size:10px;color:var(--muted);margin-top:3px">'
        + '<span style="display:inline-flex;align-items:center;gap:4px"><svg width="14" height="4"><line x1="0" y1="2" x2="14" y2="2" style="stroke:var(--c-link)" stroke-width="1.6"/></svg>' + this._sbName(st.length ? this._sbVLData.team : '') + '</span>'
        + VOR.map((v, j) => `<span style="display:inline-flex;align-items:center;gap:4px;min-width:0"><svg width="14" height="4" style="flex-shrink:0"><line x1="0" y1="2" x2="14" y2="2" stroke="${this._SBVL_VOR[j % 3]}" stroke-width="1.4" stroke-dasharray="3 2"/></svg><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${this._sbName(v.id)}${sichtbar(j) ? '' : ' (ab 1963)'}</span></span>`).join('')
        + '</div>';
},

// Saison unter dem Zeiger/Finger im Ligaverlauf benennen (Touch hat kein Hover, daher auch onclick)
_sbVerlaufPick: function(e) {
    const M = this._sbVLModel, svg = document.getElementById('sbvl-svg'), info = document.getElementById('sbvl-info');
    if (!M || !svg || !info) return;
    const i = Math.max(0, Math.min(M.st.length - 1, Math.floor((e.clientX - svg.getBoundingClientRect().left) / M.colW)));
    // Damaliger Name im Info-Text: Rueckfall fuer Aeren, deren Beschriftung im Diagramm keinen Platz fand (Handy: Tippen)
    const s = M.st[i], alt = this._histClubName(M.team, this._seasonStrOf(s.y)), lauf = s.y === M.cur ? ' (laufend)' : '';
    const season = this._seasonStrOf(s.y) + (alt ? ` als ${alt}` : '');
    info.textContent = s.L ? `${season} · ${this._staffelName(s.lid, s.y, M.team)} · ${s.rank ? `Platz ${s.rank}${s.gr != null ? ` (${s.gr})` : ''} von ${s.n}${lauf}` : 'noch kein Spieltag'}`
        : s.los ? `${season} · ohne Liga (Amateurpokal)${lauf}` : (s.vor || []).some(Boolean) ? season : `${season} · ${s.grund ? s.grund.t : 'keine Daten'}`;
    if (s.rele) info.textContent += ` · ${s.rele}`;
    (s.vor || []).forEach((v, j) => { if (v) info.textContent += ` · ${M.vorName[j]}: ${this._staffelName(v.lid, s.y, M.vorId[j])}${v.rank ? ` Platz ${v.rank} von ${v.n}` : ''}${v.rele ? ` · ${v.rele}` : ''}`; });
    const cur = document.getElementById('sbvl-cur');
    if (cur) { const x = Math.round((i + .5) * M.colW * 10) / 10; cur.setAttribute('x1', x); cur.setAttribute('x2', x); cur.setAttribute('visibility', 'visible'); }
},

// Häkchen "ab 1963" merken und neu zeichnen (ohne die Daten erneut zu laden)
_sbVerlaufToggle: function(on) {
    try { localStorage.setItem('ba_sb_verlauf_hist', on ? '1' : '0'); } catch (e) {}
    this._sbVerlaufRender();
},

// Eine Zeile der Steckbrief-Saison-Historie (wiederverwendbar: Erst-Render + Pager)
_sbHistRowHtml: function(r) {
    const LC = {1:'#cc0000',2:'#cc4400',3:'#bb7700',4:'#446600',5:'#1a7a35',6:'#006688',7:'#1a4fa8',8:'#555',99:'#777'};
    const BC = { M:'var(--c-gold)', N:'#4caf50', A:'#f44336', 'R+':'#ff9800', 'R-':'#ff9800', P:'#9c6af7' };
    const BA = { N:'N↑', A:'A↓', 'R+':'R✓', 'R-':'R✗' };
    const lv = GAME_DATA.leagues[r.leagueId]?.level || (this._archLevelOf ? this._archLevelOf(r.leagueId) : 99);   // historische Ligen haben keine GAME_DATA-Ebene
    const bg = r.isCurrent ? 'var(--row-cur-bg)' : '';
    const badges = r.badges && r.badges.length ? `<span style="font-size:10px;font-weight:bold">${r.badges.map(b=>`<span style="color:${BC[b]}"${b[0] === 'R' && r.rele ? ` title="${this._attr(r.rele)}"` : ''}>${BA[b] || b}</span>`).join(' ')}</span>` : '';
    // Amateurpokal-Saison: kein Ligalevel, kein Tabellenplatz. Der Punkt bleibt deshalb bewusst
    // FARBLOS (hohler Ring in --muted) statt eine Levelfarbe zu leihen: LC ist ein Kontinuum
    // 1=rot … 8=grau, und in der Navigation ist Level 1 sogar Gold (#FFD700) – ein gelber Punkt
    // hier würde "1. Bundesliga" behaupten. Der Amateurpokal steht neben der Leiter, nicht darauf;
    // die Sidebar färbt ihn aus demselben Grund neutral (var(--panel-2)).
    const ziel = r.isAmateur ? '__amateur__' : r.leagueId;
    const dotCss = r.isAmateur
        ? 'background:transparent;box-shadow:inset 0 0 0 1.5px var(--muted)'
        : `background:${LC[lv] || 'var(--muted)'}`;
    const erg  = r.isAmateur
        ? `<span style="${r.apWon ? 'color:var(--c-gold);font-weight:bold;' : ''}">${r.rank}</span>`
        : `<span>${r.rank !== '–' ? 'Pl. ' + r.rank + (r.rankIn != null ? ` (${r.rankIn})` : '') : '–'}</span>`;   // (Platz in der Meister-/Abstiegsrunde)
    // Zeile springt in genau DIESE Saison (Archiv / history-Fenster / laufend) – auch der Amateurpokal. Vorher öffnete
    // dessen Zeile den laufenden Pokal HINTER dem offenen Steckbrief (wirkte nicht anklickbar, Nutzer 13.11.2026).
    const klick = `App._sbSaisonGo('${ziel}','${r.isCurrent ? '' : r.year}')`;
    const tip = ` title="${r.isAmateur ? 'Amateurpokal ' : ''}${r.isCurrent ? 'Laufende Saison' : 'Saison ' + r.year} ansehen"`;
    return `<div onclick="${klick}"${tip} style="display:grid;grid-template-columns:48px 1fr var(--sb-erg,104px);align-items:baseline;gap:6px;padding:1px 6px;border-radius:4px;cursor:pointer;background:${bg}" onmouseover="this.style.background='var(--hover-bg)'" onmouseout="this.style.background='${bg}'"><span style="font-size:10px;color:var(--muted)">${r.year}</span><span style="min-width:0;display:flex;align-items:baseline;gap:5px;overflow:hidden"><span style="align-self:center;width:6px;height:6px;border-radius:50%;${dotCss};flex:0 0 auto"></span><span class="sb-liga"${r.isAmateur ? '' : ` data-lid="${r.leagueId}" data-y="${r.isCurrent ? '' : r.year}"`} style="font-size:11px;${r.isCurrent?'font-weight:bold;':''}color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">${r.ligaName}</span></span>${this._sbStrafeHtml(r.strafe)}${this._sbTauschHtml(r.strafe)}<span style="display:flex;align-items:baseline;gap:5px;font-size:11px;color:var(--muted)">${badges}${erg}</span></div>`;
},
// Klick auf eine Zeile der Saison-Historie: Steckbrief schliessen und die Tabelle dieser Saison zeigen. Saisonwahl ueber
// _navSaisonSetzen (dieselbe Zuordnung live / history-Fenster / Archiv wie der Zurueck-Verlauf); loadLeague haengt eine
// Vorgaenger-Saison selbst an die damalige Liga (_ligaFuerJahr). Ewige Tabelle/Siegerliste wuerden die Saison verdecken.
_sbSaisonGo: function(lid, y) {
    const m = document.getElementById('modal'); if (m) m.style.display = 'none';
    if (this.tableView === 'ewige' || this.tableView === 'sieger') this.tableView = 'gesamt';
    // Amateurpokal: Ewige Tabelle / Sieger / Rekorde zeigen keine Saison → Teilnehmerfeld, dort steht der Verein
    if (lid === '__amateur__' && [-2, -3, -6].includes(this.amateurTab)) this.amateurTab = -1;
    this._navSaisonSetzen(y || null, lid);
    this.loadLeague(lid);
    if (this.updateStatus) this.updateStatus();
},
// Damaliger Vereinsname einer Steckbrief-Zeile (null = heutiger Name). Die laufende Saison hat kein Saisonjahr.
_sbEraName: function(teamId, r) {
    return r.isCurrent ? null : this._histClubName(teamId, String(r.year));
},
// Eine Seite der Saison-Historie MIT Ära-Überschriften: vor der jüngsten Saison jeder Ära steht der damalige
// Name. Über der aktuellen Saison steht keiner (Nutzerwunsch 29.09.2026); wechselt die Liste nach einer
// historischen Ära zurück zum heutigen Namen, bekommt auch dieser eine Überschrift. Eine Seite, die mitten in
// einer historischen Ära beginnt, wiederholt deren Namen.
_sbHistPageHtml: function(p) {
    const st = this._sbHist; if (!st) return '';
    // Saisons ohne Zeitnamen: Spielverein = heutiger Name; historischer Verein = Grundname (HISTORIC_CLUBS) – nicht der Name der letzten
    // Saison, sonst stünden die Waren-Saisons 1966–83 unter „SV Waren 09“ (Nutzer 14.11.2026)
    const heute = (GAME_DATA.teams[st.team] || {}).name || (typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[st.team]) || st.team;
    const nm = r => this._sbEraName(st.team, r);
    const kopf = t => `<div style="font-size:10px;font-weight:bold;color:var(--muted);padding:5px 6px 1px;margin-top:2px;border-top:1px dashed var(--border);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</div>`;
    const a = p * st.per;
    let vor = a > 0 ? nm(st.rows[a - 1]) : null, html = '';
    st.rows.slice(a, a + st.per).forEach((r, i) => {
        const n = nm(r);
        if (i === 0 ? (n || (a > 0 && vor)) : n !== vor) html += kopf(n || heute);
        html += this._sbHistRowHtml(r);
        vor = n;
    });
    return html;
},
// VEREINSNAMEN im Steckbrief: alle damaligen Namen chronologisch (HISTORIC_NAMES, gemischt mit HIST_EXT.namen),
// zuletzt der heutige. Leer, wenn der Verein nie anders hieß.
_sbNamenHtml: function(teamId) {
    const E = (typeof HISTORIC_NAMES !== 'undefined' && HISTORIC_NAMES[teamId]) || [];
    // Nachfolger, der nicht im Spiel vorkommt (tools/hist_nachfolger.json) - Schlusszeile, grau, ohne Link
    const nx = !GAME_DATA.teams[teamId] && typeof HistExt !== 'undefined' && HistExt.nachfolgerExtern ? HistExt.nachfolgerExtern(teamId) : null;
    // Sonderfall-Hinweis (tools/hist_vermerk.json: Dynamo Dresden II als TSG Meißen 1989–91) – eigener Abschnitt, auch ohne Namenswechsel
    const vm = typeof HistExt !== 'undefined' && HistExt.vermerk ? HistExt.vermerk(teamId) : null;
    const vmEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const vmHtml = vm ? `<div style="border-top:1px solid var(--border);padding-top:6px;margin-top:6px"><div style="font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px">HINWEIS</div>`
        + vm.map(v => `<div style="font-size:11px;line-height:1.4;padding:1px 0" title="${vmEsc(v.beleg || '')}"><span style="color:var(--muted)">${vmEsc(v.von && v.bis && v.bis !== v.von ? v.von + '–' + v.bis : v.von || '')}</span> ${vmEsc(v.text)}</div>`).join('') + `</div>` : '';
    if (!E.length && !nx) return vmHtml;
    const sy = s => parseInt(String(s || '').split('/')[0]) || 0;
    // Historischer Verein, dessen letzter Name vom Grundnamen abweicht (HIST_EXT.letzter): der Grundname ist der Name aller gespielten
    // Saisons ohne Zeitnamen und stand bisher nur im Kopf – jetzt eigene Zeilen mit seinen Zeiträumen (Nutzer 14.11.2026: „der
    // Steckbrief verschweigt jetzt die Verkehrsbetriebe komplett“)
    const grund = !GAME_DATA.teams[teamId] && typeof HISTORIC_CLUBS !== 'undefined' && HISTORIC_CLUBS[teamId];
    const grundZeilen = [];
    if (grund && this._histHeute(teamId) !== grund) {
        const x = typeof HistExt !== 'undefined' && HistExt.loaded && HistExt.loaded();
        const drin = y => E.some(e => (e.from ? sy(e.from) : -1e9) <= y && y <= (e.to ? sy(e.to) : 1e9));
        const jahre = x && x.bySeason ? Object.keys(x.bySeason).filter(s => this._archSpieltIn(teamId, s)).map(sy).filter(y => !drin(y)).sort((a, b) => a - b) : [];
        const saison = y => y + '/' + (y + 1 === 2000 ? '2000' : String(y + 1).slice(-2));
        jahre.forEach(y => {   // zusammenhängend, solange kein Zeitname dazwischen liegt
            const l = grundZeilen[grundZeilen.length - 1];
            if (l && ![...Array(y - l.bis - 1)].some((_, i) => drin(l.bis + 1 + i))) l.bis = y; else grundZeilen.push({ von: y, bis: y });
        });
        if (!grundZeilen.length) grundZeilen.push({ von: 0, bis: 0 });   // Tabellen noch nicht entpackt: Name ohne Zeitraum
        grundZeilen.forEach(g => { g.from = g.von ? saison(g.von) : ''; g.to = g.bis ? saison(g.bis) : ''; g.name = grund; });
    }
    // Ausgruendung: Vermerk am Namen laut Datei, sonst bei "heute" (eine spaetere Kurzform wie "Hansa Rostock" 1975/76 waere falsch)
    const ag = typeof HistExt !== 'undefined' && HistExt.ausgruendung ? HistExt.ausgruendung(teamId) : null;
    const ls = E.concat(grundZeilen).sort((a, b) => sy(a.from) - sy(b.from));
    const zeit = e => !e.from ? (e.to ? 'bis ' + e.to : '') : e.to && e.to !== e.from ? `${e.from}–${e.to}` : e.from;
    const agEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const agTag = ag ? `<div style="font-size:10px;color:var(--muted)" title="${agEsc(ag.beleg || '')}">Ausgründung ${ag.jahr}${ag.von ? ' aus ' + agEsc(ag.von) : ''}</div>` : '';
    const zeile = (z, n, tag) => `<div style="display:grid;grid-template-columns:96px 1fr;gap:6px;font-size:11px;padding:1px 0"><span style="color:var(--muted)">${z}</span><span style="min-width:0"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${n}</div>${tag || ''}</span></div>`;
    const agNm = ag ? ls.findIndex(e => e.name === ag.name) : -1;
    const agIdx = agNm;
    // Traditionsnachfolge ohne geklärte rechtliche Nachfolge (tools/hist_tradition.json): Vermerk bei „heute“, Beleg im Tooltip
    const tr = typeof HistExt !== 'undefined' && HistExt.tradition ? HistExt.tradition(teamId) : null;
    const trTag = tr ? `<div style="font-size:10px;color:var(--muted);white-space:normal" title="${agEsc(tr.beleg || '')}">${agEsc(tr.text)}</div>` : '';
    let heute = GAME_DATA.teams[teamId] ? zeile('heute', `<b>${GAME_DATA.teams[teamId].name}</b>`, (agIdx < 0 ? agTag : '') + trTag)
        // historischer Verein (FSV Lok Dresden): sein letzter Name steht in keiner Namensliste – eigene Zeile fuer den Vermerk
        : ag && agIdx < 0 ? zeile('ab ' + ag.jahr, `<b>${agEsc(ag.name)}</b>`, agTag) : '';
    if (nx) {
        const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        const extern = n => `<span title="${esc(nx.beleg || '')}">${esc(n)} <span style="color:var(--muted)">(nicht im Spiel)</span></span>`;
        if (nx.aufgeloest) heute += zeile('aufgelöst', nx.aufgeloest === true ? '' : String(nx.aufgeloest));
        if (nx.name) heute += zeile(nx.art === 'umbenannt' && nx.jahr ? 'seit ' + nx.jahr : nx.art === 'Nachfolger' ? 'Nachfolger' : nx.art === 'aufgegangen' || nx.art === 'Fusion' ? 'aufgegangen in' : 'heute', extern(nx.name) + (nx.art === 'Fusion' && nx.jahr ? ` <span style="color:var(--muted)">Fusion ${nx.jahr}</span>` : ''));
    }
    return `<div style="border-top:1px solid var(--border);padding-top:6px;margin-top:6px"><div style="font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:4px">VEREINSNAMEN</div>${ls.map((e, i) => zeile(zeit(e), e.name, i === agIdx ? agTag : '')).join('')}${heute}</div>` + vmHtml;
},
// Liganamen der Saison-Historie nach Platz (Nutzer 27.12.2026): voll → mittel → kurz aus der gepflegten Namensliste wie im Seitenkopf
// (_kopfFit), damals anders heißende Ligen mit dem Kürzel ihrer Zeit, Staffel hinten dran. Staffeln
// derselben Liga (_sbLigaStamm) wechseln gemeinsam: passt eine Zeile nicht, kürzt die ganze Gruppe. Voller Name als title.
_sbLigaStufen: function(lid, y, voll) {
    const sy = parseInt(y) || 0, g = y ? this._staffelOf(lid, y, this._sbHist && this._sbHist.team) : '', hl = this._histLeague(lid);
    const sn = !hl && this._spielNameIn(lid, sy);
    const L = hl && this._histNamenEintrag(hl, sy) ? [this._histKurzName(lid, sy)] : sn && sn.kurz ? [sn.kurz] : [this._nameMittel(lid), this._nameKurz(lid)];
    if (L.length < 2 || !L[1]) L[1] = L[0];   // immer vier Stufen, damit eine Gruppe im Gleichschritt kürzt
    const st = [voll].concat(L.filter(Boolean).map(n => g && voll.endsWith(' ' + g) ? n + ' ' + g : n));
    // letzte Stufe für schmale Handys: Runde und lange Ländernamen kürzen
    st.push(st[st.length - 1].replace(/Schleswig-Holstein/, 'SH').replace(/Mecklenburg-Vorpommern/, 'MV').replace(/Sachsen-Anh(alt|\.)/, 'S-Anh.').replace(/Niedersachsen/, 'Nds.').replace(/Rheinland-Pfalz/, 'RLP')
        .replace(/Rheinland/, 'Rhl.').replace(/Hamburg/, 'HH').replace(/Bremen/, 'HB').replace(/Württemberg/, 'Württ.').replace(/württemberg/, 'württ.').replace(/ (Meister|Aufstiegs|Abstiegs)runde$/, (m, a) => ({ Meister: ' Meist.', Aufstiegs: ' Aufst.', Abstiegs: ' Abst.' })[a]));
    return st;
},
// „Landesliga Hamburg Staffel Hansa“ → „Landesliga Hamburg“; „Regionalliga Nord“ bleibt (keine Staffel, ohne Region davor)
_sbLigaStamm: function(n) {
    let s = n.replace(/ (Meister|Aufstiegs|Abstiegs|Platzierungs)runde$/, '');
    const runde = s !== n ? ' Runde' : '';   // Runden für sich: eine Meisterrunde soll die übrigen Saisons nicht mitkürzen
    const o = s.replace(/ (?:(?:Staffel|St\.|Gruppe|Gr\.) \S+|(?:Nord|Süd|Ost|West|Mitte|\d+)(?:-?(?:ost|west|Ost|West))?)$/, '');
    if (o.replace(/^2\. /, '').includes(' ') || /^2\. Bundesliga$/.test(o)) s = o;
    return s + runde;
},
_sbHistFit: function() {
    const list = document.getElementById('sb-hist-list'); if (!list || !list.clientWidth) return;
    if (!this._sbHistFitResize) { this._sbHistFitResize = true; window.addEventListener('resize', () => { clearTimeout(this._sbHistFitT); this._sbHistFitT = setTimeout(() => App._sbHistFit(), 120); }); }
    // Platzspalte nur so breit wie nötig (Badges + Platz der Seite), den Rest bekommt der Liganame
    const erg = [...list.children].map(d => d.querySelector('.sb-liga') && d.lastElementChild).filter(e => e && e.lastElementChild);
    list.style.setProperty('--sb-erg', '104px');
    const br = Math.max(0, ...erg.map(e => e.lastElementChild.getBoundingClientRect().right - e.getBoundingClientRect().left));
    if (br) list.style.setProperty('--sb-erg', Math.ceil(Math.min(br, 130)) + 1 + 'px');
    const G = {}, rg = document.createRange();
    list.querySelectorAll('.sb-liga[data-lid]').forEach(e => { if (e.dataset.voll == null) e.dataset.voll = e.textContent;
        const k = this._sbLigaStamm(e.dataset.voll); (G[k] = G[k] || []).push(e); });
    // Bruchteile von Pixeln zählen: scrollWidth rundet, das „…“ kommt schon ab 0,1 px (TSV Pansdorf 2021/22)
    const eng = els => els.some(e => { rg.selectNodeContents(e); return rg.getBoundingClientRect().width > e.getBoundingClientRect().width + .05; });
    Object.values(G).forEach(els => {
        const st = els.map(e => [e.dataset.voll]), je = {};
        const setzen = i => els.forEach((e, n) => { const v = e.dataset.voll, t = st[n][i] || v; e.textContent = t; if (t === v) e.removeAttribute('title'); else e.title = v; });
        setzen(0); if (!eng(els)) return;
        // gleicher Name = gleiche Stufen (die laufende Saison hat kein Jahr, sie nimmt die einer Zeile mit Jahr)
        els.forEach(e => { const k = e.dataset.lid + '|' + e.dataset.voll; if (!je[k] || !je[k].dataset.y) je[k] = e; });
        els.forEach((e, n) => { const m = je[e.dataset.lid + '|' + e.dataset.voll]; st[n] = this._sbLigaStufen(m.dataset.lid, m.dataset.y, e.dataset.voll); });
        for (let i = 1; i < 4; i++) { setzen(i); if (!eng(els)) return; }
    });
},
// Seitenwechsel der Steckbrief-Saison-Historie (kompakt, nur die Liste neu füllen)
_sbHistGoto: function(p) {
    const st = this._sbHist; if (!st) return;
    st.page = p;
    const list = document.getElementById('sb-hist-list');
    if (list) { list.innerHTML = this._sbHistPageHtml(p); this._sbHistFit(); }
    const nav = document.getElementById('sb-hist-nav');
    if (nav) [...nav.querySelectorAll('button')].forEach((b, i) => {
        b.style.fontWeight = i === p ? 'bold' : 'normal';
        b.style.color = i === p ? 'var(--c-link)' : 'var(--muted)';
    });
},

// Testspiel-Verlauf eines Teams für den Steckbrief. Kompakt (Nutzer 05.11.2026 „eher Gimmick, Fläche ungefähr halbieren“):
// eine Zeile je Fenster, die Spiele daneben in zwei Spalten, kleine Schrift; nur die letzten 4 Fenster, ältere aufklappbar.
_teamFriendlies: function(teamId) {
    const fs = (typeof Engine !== 'undefined' ? (Engine.friendlies || []) : []).filter(f => f.hId === teamId || f.aId === teamId);
    if (!fs.length) return '';
    const groups = {};
    fs.forEach(f => { const k = f.season + '|' + f.window; (groups[k] = groups[k] || []).push(f); });
    const fenster = k => {
        const [season, window] = k.split('|');
        return `<div style="display:grid;grid-template-columns:52px 1fr 1fr;gap:0 6px;font-size:10px;line-height:1.4;margin-bottom:2px"><span style="color:var(--muted);white-space:nowrap;grid-row:span ${Math.ceil(groups[k].length / 2)}">${String(season).replace(/^(\d{2})(\d{2})\/(\d{2})(\d{2})$/, '$2/$4').replace(/^20/, '')} ${window === 'pre' ? 'So' : 'Wi'}</span>`
            + groups[k].map(f => {
                const home = f.hId === teamId, oppId = home ? f.aId : f.hId;
                const opp = (typeof Engine !== 'undefined' ? Engine.teams[oppId] : null) || GAME_DATA.teams[oppId];
                const gf = home ? f.s1 : f.s2, ga = home ? f.s2 : f.s1;
                const col = gf > ga ? '#4caf50' : gf < ga ? '#f44336' : 'var(--muted)';
                return `<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${home ? 'Heim' : 'Auswärts'}"><b style="color:${col}">${gf}:${ga}</b> <span onclick="App.showSteckbrief('${oppId}')" style="cursor:pointer;color:var(--text)">${opp?.name || oppId}</span></span>`;
            }).join('') + `</div>`;
    };
    const keys = Object.keys(groups).sort().reverse();
    let html = `<div style="border-top:1px solid var(--border);padding-top:6px;margin-top:6px"><div style="font-size:11px;font-weight:bold;color:var(--muted);margin-bottom:3px">TESTSPIELE</div>`;
    html += keys.slice(0, 4).map(fenster).join('');
    if (keys.length > 4) html += `<details><summary style="font-size:10px;color:var(--c-link);cursor:pointer">ältere Testspiele (${keys.length - 4} Fenster)</summary>${keys.slice(4).map(fenster).join('')}</details>`;
    return html + '</div>';
},

showDebugLog: function() {
    const colors = { info:'#888', warn:'#ff9800', error:'#f44336' };
    const entries = Engine.debugLog.slice().reverse();
    const html = entries.length === 0
        ? '<p style="opacity:0.5;padding:20px;">Noch keine Einträge.</p>'
        : '<div style="font-family:monospace;font-size:12px;">' +
          entries.map(e =>
            `<div style="padding:4px 0;border-bottom:1px solid var(--border);">` +
            `<span style="color:var(--muted);margin-right:8px;">${e.t}</span>` +
            `<span style="color:var(--muted);margin-right:8px;">${e.season}</span>` +
            `<span style="color:${colors[e.type]||'var(--muted)'};font-weight:bold;margin-right:8px;">[${e.type.toUpperCase()}]</span>` +
            `${e.msg}</div>`
          ).join('') + '</div>';
    this.openModal('Debug Log',
        `<button class="btn" style="margin-bottom:10px;" onclick="Engine.debugLog=[];App.showDebugLog()">🗑 Leeren</button>${html}`,
        false);
},

startNextSeason: function() { location.reload(); },
reset: function() {
    if(confirm("Reset?")) {
        localStorage.removeItem('ba_save_v66');
        localStorage.removeItem('ba_arch_v66'); // Archiv-Key mit zurücksetzen
        localStorage.removeItem('ba_res_v66');  // Saisonergebnisse (Engine._resBauen)
        sessionStorage.removeItem('ba_autosave_v66');
        localStorage.removeItem('ba_megasich_v1');   // Marke „Multi-Sim rückgängig“ (die Sicherung selbst leert IDBStore.clear)
        if (typeof IDBStore !== 'undefined') { try { IDBStore.clear(); } catch(e) {} } // volle Chronik leeren
        Engine.init();
        App._sanitizeAppState();
        document.getElementById('modal').style.display = 'none';
        App.renderSidebar();
        App.loadLeague(App.activeLeague);
        App.updateStatus();
        App.updateSaveStatus('🔄 Neugestartet');
    }
}
});





