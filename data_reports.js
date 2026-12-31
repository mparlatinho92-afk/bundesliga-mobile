// data_reports.js – Schlagzeilen-Corpus für Spieltags-Berichte (v2, Fable-Ausbau)
// ============================================================================
// Slots:
//   {heim} {gast}          – Teamnamen (immer verfügbar)
//   {sieger} {verlierer}   – nur bei Sieg-Kategorien verfügbar
//   {score}                – bei Sieg-Kategorien AUS SIEGERSICHT ("5:0"),
//                            bei Remis aus Heimsicht ("2:2")
// Regeln für den Laufzeit-Klassifikator (app/reports.js):
//   - Kategorien mit Sieger: kantersieg, deutlich, knapp, ueberraschung
//   - Kategorien ohne Sieger-Garantie: spitzenspiel, kellerduell
//     → dort bei Remis nur Zeilen OHNE {sieger}/{verlierer} ziehen
//   - Priorität bei Mehrfach-Treffern: ueberraschung > spitzenspiel/kellerduell
//     > kantersieg > deutlich > knapp > remis_*
//   - Zeilenwahl matchId-geseedet → Reload zeigt dieselbe Schlagzeile
// Spec: fable-deliverables/paket1-schlagzeilen/SPEC.md (+ FABLE-GRUNDREGELN.md)
// ============================================================================
window.REPORTS = {

    // ---- Tordifferenz >= 4 --------------------------------------------------
    kantersieg: [
        "Schützenfest! {sieger} fegt {verlierer} mit {score} vom Platz",
        "{sieger} kennt kein Erbarmen – {verlierer} geht beim {score} unter",
        "Debakel für {verlierer}: {score}-Klatsche gegen {sieger}",
        "Torfestival: {sieger} spielt sich gegen {verlierer} in einen Rausch",
        "Machtdemonstration – {sieger} lässt {verlierer} beim {score} keine Chance",
        "Ein Nachmittag zum Vergessen: {verlierer} kassiert die {score}-Packung",
        "{sieger} in Gala-Laune, {verlierer} nur Sparringspartner",
        "Kein Spiel, ein Durchmarsch: {sieger} siegt {score}",
        "Bittere Lehrstunde: {verlierer} von {sieger} zerlegt",
        "Die Abwehr? Unauffindbar. {verlierer} verliert {score}",
        "{sieger} schießt {verlierer} ab – die Fans feiern jede Bude",
        "Historisch bitter: {verlierer} erlebt gegen {sieger} ein Fiasko",
        "Wehrlos, mutlos, chancenlos – {verlierer} unterliegt {score}",
        "{sieger} spielt Katz und Maus mit {verlierer}",
        "Kantersieg! {sieger} macht mit {verlierer} kurzen Prozess",
        "Nach dem {score} herrscht bei {verlierer} Katerstimmung",
        "{sieger} trifft nach Belieben – {verlierer} ohne Gegenwehr",
        "Standing Ovations: {sieger} begeistert beim {score} gegen {verlierer}",
        "Für {verlierer} kann es nur besser werden – {score}!",
        "{sieger} im Torrausch, {verlierer} im freien Fall",
        "Ohren angelegt und durchmarschiert: {sieger} siegt {score}",
        "{verlierer} bekommt die Grenzen aufgezeigt – deutlich, deutlicher, {score}",
        "Was für ein Auftritt! {sieger} spielt {verlierer} schwindlig",
        "Böse Klatsche: {verlierer} geht mit wehenden Fahnen unter – {score}",
        "{sieger} feiert ein Fest, {verlierer} erlebt ein Fiasko – {score}",
        "Gnadenlos effizient: {sieger} bestraft jeden Fehler von {verlierer}",
        "Ein Klassenunterschied, in Zahlen gegossen: {score} für {sieger}",
        "{sieger} lässt Taten sprechen – {verlierer} hat dem nichts entgegenzusetzen",
        "Demontage in aller Öffentlichkeit: {verlierer} kassiert ein {score}",
        "Da half kein Flehen: {sieger} kennt beim {score} keine Gnade",
        "Tore wie am Fließband: {sieger} überrennt {verlierer}",
        "{verlierer} wollte kämpfen – {sieger} wollte Tore. {score}.",
        "Einbahnstraßen-Fußball: {sieger} rollt an, {verlierer} schaut zu",
        "Der Torhunger von {sieger} kennt keine Sättigung – {score}",
        "Bittere Pille für {verlierer}: gegen {sieger} setzt es ein {score}",
        "{sieger} zelebriert Fußball, {verlierer} erleidet ihn – {score}",
        "Kein Halten mehr: {sieger} trifft und trifft und trifft – {verlierer} nicht",
        "Wer stoppt {sieger}? {verlierer} jedenfalls nicht – {score}",
        "Lehrbuch-Demontage: {sieger} nimmt {verlierer} auseinander",
        "{verlierer} verlässt den Platz mit hängenden Köpfen – {score}-Debakel",
        "Angriff auf Angriff: {sieger} gönnt {verlierer} keine Verschnaufpause – {score}",
        "Träume zerplatzen: {verlierer} beim {score} ohne jede Chance",
        "Ein Sturmlauf, ein Torregen, ein Statement: {sieger} deklassiert {verlierer}",
        "Für die Statistik: {score}. Für {verlierer}: ein schwarzer Tag.",
        "{sieger} lässt Zahlen sprechen: {score} gegen {verlierer}",
        "Torfestival mit nur einem Gastgeber: {sieger} lädt ein, {verlierer} zahlt",
        "Rückspiel? Darauf freut sich bei {verlierer} nach diesem {score} niemand",
        "Spott von den Rängen, Jubel auf der anderen Seite: {score} für {sieger}",
        "{verlierer} sucht Antworten, {sieger} feiert Tore",
        "Wenn alles läuft: {sieger} erwischt ein Traumspiel – {verlierer} den Albtraum",
        "Deckung? Ordnung? Gegenwehr? Bei {verlierer} an diesem Tag Fremdwörter – {score}",
        "Das nennt man ein Ausrufezeichen: {sieger} siegt {score} gegen {verlierer}"
    ],

    // ---- Tordifferenz 2–3 ---------------------------------------------------
    deutlich: [
        "{sieger} setzt sich souverän mit {score} gegen {verlierer} durch",
        "Verdienter Sieg: {sieger} lässt {verlierer} beim {score} wenig Luft",
        "{sieger} kontrolliert die Partie – {score} gegen {verlierer}",
        "Keine Zweifel: {sieger} schlägt {verlierer} klar mit {score}",
        "{verlierer} müht sich, doch {sieger} ist eine Nummer zu groß",
        "Abgezockt: {sieger} nutzt seine Chancen, {verlierer} nicht",
        "{sieger} liefert – {score} und drei verdiente Punkte",
        "Klare Verhältnisse zwischen {heim} und {gast}: {score}",
        "{sieger} bleibt cool und fährt einen ungefährdeten {score}-Sieg ein",
        "{verlierer} findet kein Mittel gegen {sieger}",
        "Souverän statt spektakulär: {sieger} gewinnt {score}",
        "{sieger} macht früh alles klar – {verlierer} läuft nur hinterher",
        "Standesgemäß: {sieger} besiegt {verlierer} mit {score}",
        "{sieger} dreht nach der Pause auf und siegt {score}",
        "Konzentrierte Vorstellung: {sieger} gibt sich gegen {verlierer} keine Blöße",
        "{verlierer} wehrt sich lange – am Ende steht trotzdem das {score}",
        "Effizienz schlägt Einsatz: {sieger} gewinnt mit {score}",
        "{sieger} untermauert seine Ambitionen mit einem {score} gegen {verlierer}",
        "Nie gefährdet: {sieger} spielt den Sieg über {verlierer} routiniert herunter",
        "{score} – {sieger} erledigt die Pflichtaufgabe gegen {verlierer}",
        "Am Ende steht ein verdientes {score} für {sieger}",
        "{sieger} lässt beim {score} gegen {verlierer} nichts anbrennen",
        "Reife Leistung: {sieger} bezwingt {verlierer} ohne große Aufregung",
        "Zwei Klassen? Nein. Aber ein klarer Unterschied: {score} für {sieger}",
        "{verlierer} bemüht, {sieger} besser – {score}",
        "Arbeitssieg mit Glanzmomenten: {sieger} schlägt {verlierer} {score}",
        "{sieger} spielt seine Möglichkeiten aus – {verlierer} bleibt nur der Frust",
        "Die Punkte gehen verdient an {sieger} – {score} gegen {verlierer}",
        "Souveräner Auftritt: {sieger} hält {verlierer} auf Distanz",
        "{verlierer} findet nie den Hebel – {sieger} gewinnt {score}",
        "Klare Angelegenheit: {sieger} lässt gegen {verlierer} keine Zweifel aufkommen",
        "Ohne Glanz, aber mit Substanz: {score} für {sieger}",
        "{sieger} bleibt seiner Linie treu und schlägt {verlierer} mit {score}",
        "Zu abgeklärt, zu robust, zu gut: {sieger} besiegt {verlierer}",
        "Der Favorit in diesem Duell? Nach dem {score} eindeutig {sieger}",
        "{verlierer} hält eine Weile mit – dann setzt sich Qualität durch: {score}",
        "Keine Kunst, aber Handwerk: {sieger} gewinnt {score}",
        "{sieger} nimmt die Aufgabe ernst und {verlierer} die Punkte ab",
        "Deutliche Verhältnisse: beim {score} gibt es wenig zu deuteln",
        "Sachlich, nüchtern, erfolgreich: {sieger} siegt gegen {verlierer}",
        "{sieger} drückt dem Spiel den Stempel auf – {score}",
        "Ein Sieg der Kategorie 'ungefährdet': {score} für {sieger}",
        "{verlierer} geht leer aus – {sieger} siegt verdient {score}",
        "Stabil, wenn es zählt: {sieger} liefert – {score}",
        "Gegen {sieger} ist an diesem Tag kein Kraut gewachsen – {verlierer} verliert {score}",
        "Chancenverwertung als Matchwinner: {sieger} schlägt {verlierer} {score}",
        "{sieger} trifft zur richtigen Zeit – {verlierer} nicht oft genug",
        "Die Grundtugenden stimmen: {sieger} bezwingt {verlierer} klar",
        "Ergebnis-Fußball in Reinform: {score} für {sieger}",
        "{verlierer} ärgert sich über vergebene Chancen – {sieger} über gar nichts",
        "Die Anzeigetafel spricht eine deutliche Sprache: {score} für {sieger}",
        "Klarer Kurs, klarer Sieg: {sieger} lässt {verlierer} hinter sich"
    ],

    // ---- Tordifferenz 1 -----------------------------------------------------
    knapp: [
        "Zittersieg! {sieger} rettet das {score} gegen {verlierer} über die Zeit",
        "{sieger} gewinnt den Krimi gegen {verlierer} mit {score}",
        "Ein Tor entscheidet: {sieger} schlägt {verlierer} hauchdünn",
        "{verlierer} rennt an, {sieger} hält stand – {score}",
        "Nichts für schwache Nerven: {sieger} siegt knapp mit {score}",
        "Glück oder Können? {sieger} nimmt die Punkte gegen {verlierer} mit",
        "{sieger} erkämpft sich ein hartes {score} gegen {verlierer}",
        "Enges Duell zwischen {heim} und {gast} – am Ende jubelt {sieger} ({score})",
        "{verlierer} verliert unglücklich – das {score} schmerzt",
        "Dreckiger Sieg? Egal! {sieger} nimmt das {score} dankend an",
        "{sieger} entscheidet ein Spiel auf Messers Schneide für sich – {score}",
        "Bis zur letzten Minute offen – dann jubelt {sieger} ({score})",
        "{verlierer} belohnt sich nicht – {sieger} gewinnt {score}",
        "Kampfspiel statt Leckerbissen: {sieger} siegt {score}",
        "{sieger} bleibt im Duell mit {verlierer} das entscheidende Quäntchen kühler",
        "Millimeter-Entscheidung: {score} für {sieger}",
        "{sieger} stiehlt {verlierer} die Show – knapper geht's kaum",
        "Am Ende zählt nur das Ergebnis: {score} für {sieger}",
        "{verlierer} hadert, {sieger} feiert – {score}",
        "Ein Wimpernschlag Unterschied: {sieger} schlägt {verlierer} mit {score}",
        "Nervenschlacht mit Happy End für {sieger} – {score}",
        "Der Fußballgott würfelt – und entscheidet für {sieger}: {score}",
        "{verlierer} war nah dran – {sieger} einen Schritt näher: {score}",
        "Hauchzarte Entscheidung: {sieger} gewinnt das Duell mit {verlierer}",
        "Wer solche Spiele gewinnt, hat Charakter: {sieger} siegt {score}",
        "Drama pur – am Ende jubelt {sieger} ({score})",
        "{score}: mehr Zufall oder mehr Verdienst? {sieger} ist es egal",
        "Die feinen Unterschiede: {sieger} nutzt sie, {verlierer} nicht",
        "Ein Tor trennt Jubel und Frust – {sieger} jubelt, {verlierer} nicht",
        "Beide geben alles, einer bekommt alles: {sieger} gewinnt {score}",
        "Hart erkämpft ist halb gewonnen? Nein, ganz: {score} für {sieger}",
        "{verlierer} fehlt am Ende ein Tor zum Punkt – {sieger} nimmt alles mit",
        "Spiele wie diese entscheiden Kleinigkeiten – heute zugunsten von {sieger} ({score})",
        "Zentimeter, Sekunden, ein Tor: {sieger} gewinnt hauchdünn gegen {verlierer}",
        "Nicht schön, aber selten: drei Punkte für {sieger} beim {score}",
        "Für Feinschmecker war es nichts, für {sieger} alles: {score}",
        "{verlierer} klopft an, {sieger} macht nicht auf – {score}",
        "Ein Duell wie Armdrücken – {sieger} drückt zuletzt: {score}",
        "Krimi ohne Kommissar: Am Tatort jubelt {sieger} – {score}",
        "Das eine Tor, das alles ändert: {sieger} schlägt {verlierer}",
        "Mit Zähnen und Klauen zum {score}: {sieger} will es mehr",
        "Enger geht es kaum – die Punkte sichert sich {sieger}: {score}",
        "Fußball-Roulette: Die Kugel fällt auf {sieger} – {score}",
        "Ein Hauch entscheidet – und er weht in Richtung {sieger} ({score})",
        "Bei {verlierer} regiert der Frust, bei {sieger} die Erleichterung",
        "Das Momentum küsst {sieger} – {score} gegen {verlierer}",
        "Knappe Kiste! {sieger} schnappt sich den Sieg gegen {verlierer}",
        "Wer zuletzt jubelt: {sieger} gewinnt mit {score}",
        "Kleiner Unterschied, große Wirkung: {score} für {sieger}",
        "Zum Zerreißen gespannt – am Ende reißt es für {verlierer}: {score} für {sieger}",
        "Effektivität schlägt Ästhetik: {sieger} gewinnt knapp – {score}",
        "So eng, dass es weh tut – zumindest {verlierer}: {score} für {sieger}"
    ],

    // ---- Remis mit Toren ----------------------------------------------------
    remis_torreich: [
        "Wilde Punkteteilung: {heim} und {gast} trennen sich {score}",
        "Offener Schlagabtausch endet {score} – keiner wollte verlieren",
        "{heim} und {gast} liefern sich ein packendes {score}",
        "Tore satt, aber kein Sieger: {score} zwischen {heim} und {gast}",
        "Spektakel ohne Happy End: {heim} und {gast} teilen die Punkte",
        "Zweimal Führung, zweimal Ausgleich? Am Ende steht das {score}",
        "{heim} und {gast} schenken sich nichts – gerechtes {score}",
        "Die Abwehrreihen hatten frei: {score} im Duell {heim} gegen {gast}",
        "Unterhaltung pur, Ertrag mau: {heim} und {gast} spielen {score}",
        "Beide treffen, keiner gewinnt – {score}",
        "Punkteteilung nach turbulenten 90 Minuten: {score}",
        "{heim} verpasst den Sieg, {gast} rettet einen Punkt – {score}",
        "Torreiches Remis: {heim} und {gast} neutralisieren sich beim {score}",
        "Wer offensiv spielt, wird nicht immer belohnt: {score}",
        "Ein Remis, das sich wie zwei verlorene Punkte anfühlt – für beide",
        "{heim} und {gast} verlassen den Platz mit gemischten Gefühlen ({score})",
        "Rasantes Spiel, salomonisches Ende: {score}",
        "Vier Augenpaare aufs Ergebnis, ein Achselzucken: {score}",
        "Der Fußball-Gott entschied auf Unentschieden: {score}",
        "{heim} gegen {gast} – ein {score}, das Lust auf das Rückspiel macht",
        "Treffer auf beiden Seiten, Sieger nirgends: {score}",
        "{heim} und {gast} tun sich nicht weh – jedenfalls nicht genug: {score}",
        "Am Ende steht die gerechteste aller Zahlen: {score}",
        "Führungen sind zum Ausgleichen da – {heim} und {gast} beweisen es",
        "Wer trifft, will mehr – bekommen haben beide gleich viel: {score}",
        "{heim} und {gast} schenken den Fans Tore, sich selbst nur einen Punkt",
        "Remis mit Charakter: {heim} und {gast} trennen sich {score}",
        "Das Streben nach drei Punkten endet für beide bei einem: {score}",
        "Die Null hält nicht – das Ergebnis schon: {score}",
        "Punkteteilung, Torteilung, Gefühlsteilung: {heim} gegen {gast} endet {score}",
        "Jubel hüben wie drüben – nur der Sieger fehlt: {score}",
        "Es ging hin und her – geblieben ist ein {score}",
        "Angriffslust auf beiden Seiten – Ertrag: je ein Punkt ({score})",
        "Verlieren verboten, gewinnen unmöglich: {score}",
        "Der Ausgleich als Lebensversicherung: {heim} und {gast} nehmen je einen Punkt mit",
        "Ein Unentschieden, zwei Sichtweisen: gewonnener Punkt oder verlorene zwei? {heim} und {gast} entscheiden selbst",
        "Torhüter geschlagen, Teams nicht: {score}",
        "Ergebnisgerechtigkeit oder doppelte Enttäuschung? {heim} gegen {gast}: {score}",
        "Wie man's nimmt: Für {heim} zu wenig, für {gast} zu wenig – für die Zuschauer genug",
        "Das Toreschießen klappt, das Siegen nicht: {heim} und {gast} spielen {score}",
        "Zwei Namen, ein Ergebnis, keine Antwort: {heim} gegen {gast} endet {score}",
        "Remis der Marke 'ehrlich': {score}",
        "{heim} und {gast} nehmen sich gegenseitig die Punkte weg – und schenken sich je einen",
        "Am Ende gleicht sich alles aus – buchstäblich: {score}",
        "Kein Sieger, aber auch kein Verlierer: {heim} und {gast} trennen sich versöhnlich",
        "Die Beute wird geteilt: {heim} und {gast} nehmen je einen Punkt",
        "Offensiv gedacht, remis gemacht: {score}",
        "Zwischen Freude und Frust liegt ein schmaler Grat – und ein {score}",
        "{heim} und {gast} duellieren sich auf Augenhöhe – das Ergebnis bestätigt es",
        "Ein Punkt für den einen, ein Punkt für den anderen: {heim} und {gast} vertagen die Entscheidung",
        "Getroffen, gekämpft, geteilt: {score} zwischen {heim} und {gast}",
        "So klingt Unentschieden in Zahlen: {score}"
    ],

    // ---- 0:0 ------------------------------------------------------------------
    remis_torlos: [
        "Zähes Nullnummern-Duell zwischen {heim} und {gast}",
        "Viel Kampf, keine Tore: {heim} und {gast} trennen sich 0:0",
        "Die Zuschauer hätten sich mehr gewünscht – 0:0 zwischen {heim} und {gast}",
        "Abwehrschlacht ohne Ertrag: {heim} und {gast} torlos",
        "Chancen ja, Tore nein: 0:0 im Duell {heim} gegen {gast}",
        "{heim} und {gast} belauern sich 90 Minuten – Endstand 0:0",
        "Ein Punkt, null Tore, wenig Erkenntnisse: {heim} gegen {gast}",
        "Torhüter arbeitslos? Von wegen – aber es bleibt beim 0:0",
        "Magere Kost: {heim} und {gast} verabschieden sich torlos",
        "Sicherheit zuerst: {heim} und {gast} riskieren nichts – 0:0",
        "Das Toreschießen fällt heute aus: 0:0 zwischen {heim} und {gast}",
        "{heim} beißt sich an {gast} die Zähne aus – 0:0",
        "Taktik-Schach ohne Matt: {heim} und {gast} spielen 0:0",
        "Niemand blinzelt zuerst: torloses Remis zwischen {heim} und {gast}",
        "Solide, leidenschaftlich, torlos – {heim} gegen {gast} endet 0:0",
        "Die Null steht – auf beiden Seiten: {heim} gegen {gast}",
        "90 Minuten Anlauf, kein Abschluss: 0:0",
        "{heim} und {gast} teilen die Punkte, die Torschützenliste bleibt leer",
        "Wer auf Tore hoffte, wurde enttäuscht: {heim} gegen {gast} 0:0",
        "Ein 0:0, das man schnell wieder vergisst",
        "Null Tore, viel Laufarbeit: {heim} und {gast} neutralisieren sich",
        "Die Anzeigetafel hätte frei nehmen können: {heim} gegen {gast} endet 0:0",
        "Beide Torhüter halten, was zu halten ist – mehr war da nicht: {heim} gegen {gast} 0:0",
        "Ein Abend für die Taktiktafel, nicht fürs Herz: 0:0",
        "{heim} und {gast} einigen sich stillschweigend aufs Minimalprogramm",
        "Wenig Risiko, weniger Torraumszenen, keine Tore: {heim} gegen {gast}",
        "Die Nullnummer hat viele Väter: {heim} und {gast} liefern beide Argumente",
        "0:0 – manchmal sagt ein Ergebnis alles",
        "Geduldsprobe ohne Belohnung: {heim} und {gast} torlos vereint",
        "Bloß nicht verlieren, lautete offenbar die Devise – beidseitig: 0:0",
        "Die Fans warten aufs Tor – vergeblich. {heim} gegen {gast}: 0:0",
        "Zwei Defensivreihen im Bestzustand, zwei Sturmreihen im Streik: 0:0",
        "{heim} und {gast} umkreisen sich wie Schachspieler – Remis, logisch",
        "Höhepunkte? Bitte im Rückspiel nachreichen. {heim} gegen {gast}: 0:0",
        "Vorsicht war Trumpf: {heim} und {gast} trennen sich torlos",
        "Ein Punkt fürs Bemühen, null Tore fürs Publikum: {heim} gegen {gast}",
        "Der Ball wollte einfach nicht rein – auf beiden Seiten: 0:0",
        "Zu wenig Mut, zu viel Respekt: {heim} und {gast} spielen 0:0",
        "Man kennt sich, man schätzt sich, man trifft nicht: 0:0 zwischen {heim} und {gast}",
        "Torlos glücklich? Wohl kaum. {heim} und {gast} teilen die Punkte",
        "Es fehlte an allem, was Tore bringt: {heim} gegen {gast} 0:0",
        "Die Stürmer blieben Zuschauer: torloses Remis zwischen {heim} und {gast}",
        "Ein 0:0, das niemandem weh tut – und niemanden weiterbringt",
        "Betonfußball in Reinkultur: {heim} und {gast} ohne Treffer",
        "Wer auf ein Spektakel hoffte, war im falschen Stadion: 0:0",
        "Chancenarm, torlos, punktgeteilt: {heim} gegen {gast}",
        "Auch das ist Fußball: {heim} und {gast} beharken sich zum 0:0",
        "90 Minuten Mühe, 0 Tore Lohn: {heim} und {gast}",
        "Ein Spiel für Statistiker: erste Halbzeit 0:0, zweite auch",
        "Torflaute mit Beteiligung von {heim} und {gast}",
        "Kein Durchkommen, nirgends: 0:0 zwischen {heim} und {gast}",
        "Am Ende ein Ergebnis wie ein Achselzucken: 0:0"
    ],

    // ---- Außenseiter schlägt klaren Favoriten --------------------------------
    ueberraschung: [
        "Sensation! {sieger} schockt Favorit {verlierer} mit {score}",
        "David schlägt Goliath: {sieger} stürzt {verlierer} – {score}",
        "Wer hatte DAS auf dem Zettel? {sieger} besiegt {verlierer}!",
        "Blamage für {verlierer}: Außenseiter {sieger} jubelt beim {score}",
        "{sieger} schreibt ein Fußball-Märchen – {verlierer} fassungslos",
        "Coup des Spieltags: {sieger} ringt {verlierer} mit {score} nieder",
        "Favoritensterben! {verlierer} strauchelt gegen {sieger}",
        "{sieger} über sich hinausgewachsen – {verlierer} entzaubert",
        "Das Wunder von {sieger}? {score} gegen {verlierer}!",
        "{verlierer} unterschätzt {sieger} – und zahlt die Rechnung: {score}",
        "Aufstand der Kleinen: {sieger} lässt {verlierer} alt aussehen",
        "Paukenschlag! {sieger} gewinnt tatsächlich mit {score} gegen {verlierer}",
        "{verlierer} in der Krise? {sieger} liefert den Beweis: {score}",
        "Die Sensation ist perfekt: {sieger} schlägt {verlierer}",
        "Ausgerechnet {sieger}! {verlierer} verliert {score}",
        "{sieger} kämpft, {verlierer} schläft – Überraschung beim {score}",
        "Gänsehaut bei {sieger}: der Favorit {verlierer} geht baden",
        "Keiner gab {sieger} eine Chance – {score} gegen {verlierer}!",
        "{verlierer} stolpert über mutiges {sieger}",
        "Fußball-Logik ausgehebelt: {sieger} besiegt {verlierer} mit {score}",
        "Das Papier sagt {verlierer}, der Platz sagt {sieger}: {score}",
        "Vergesst die Prognosen: {sieger} schlägt {verlierer}!",
        "Große Namen schießen keine Tore: {sieger} gewinnt {score}",
        "{verlierer} rechnet mit drei Punkten – {sieger} durchkreuzt die Rechnung",
        "Umsturz im Kleinen: {sieger} entthront {verlierer} für einen Nachmittag",
        "So schnell dreht sich der Fußball: {sieger} schockt {verlierer} mit {score}",
        "Mut schlägt Ruhm: {sieger} ringt {verlierer} nieder",
        "Riesenüberraschung! {sieger} lässt {verlierer} verzweifeln – {score}",
        "Wer ist hier der Favorit? {sieger} beantwortet die Frage neu – {score} gegen {verlierer}",
        "Achtung, Stolperfalle! {verlierer} tappt gegen {sieger} voll hinein",
        "{sieger} feiert den Coup, {verlierer} sucht Ausreden – {score}",
        "Die Hierarchie gerät ins Wanken: {sieger} besiegt {verlierer}",
        "Ein Sieg für alle, die an Wunder glauben: {sieger} schlägt {verlierer}",
        "Favoritenrolle? Zerknüllt und weggeworfen – {verlierer} verliert {score} gegen {sieger}",
        "Das passiert, wenn man {sieger} unterschätzt: {score}",
        "{verlierer} wollte nur die Pflicht erfüllen – {sieger} hatte andere Pläne",
        "Über Nacht zum Helden: {sieger} stürzt {verlierer} vom Sockel",
        "Zwergenaufstand geglückt: {sieger} triumphiert über {verlierer}",
        "Es sind Spiele wie diese, für die der Fußball erfunden wurde: {sieger} schlägt {verlierer}",
        "Der Größere fällt tiefer: {verlierer} verliert {score} gegen {sieger}",
        "Papierform? Schall und Rauch! {sieger} gewinnt {score}",
        "{sieger} schreibt die Geschichte des Spieltags – {verlierer} liefert die Pointe",
        "Ungläubige Blicke bei {verlierer}: {score} gegen {sieger}",
        "Herz schlägt Etat: {sieger} bezwingt {verlierer}",
        "Da staunt die Liga: {sieger} nimmt {verlierer} die Punkte ab",
        "Denkzettel für {verlierer}: Fußball wird auf dem Platz entschieden – {score} für {sieger}",
        "Vom Außenseiter zum Spielverderber: {sieger} düpiert {verlierer}",
        "Wenn der Underdog beißt: {score} für {sieger}",
        "{verlierer} lernt schmerzhaft: Es gibt keine kleinen Gegner – {sieger} gewinnt {score}",
        "Sensationell, verdient, unvergessen: {sieger} schlägt {verlierer}",
        "Der Favoritenschreck geht um: {sieger} erlegt {verlierer}",
        "Erst belächelt, dann gefeiert: {sieger} gewinnt gegen {verlierer}"
    ],

    // ---- Beide Teams oben in der Tabelle (Remis möglich!) --------------------
    spitzenspiel: [
        "Gipfeltreffen! {heim} und {gast} liefern sich ein Duell auf Augenhöhe – {score}",
        "Das Topspiel hält, was es verspricht: {heim} gegen {gast} endet {score}",
        "Showdown an der Spitze: {heim} empfängt {gast} – Endstand {score}",
        "Spitzenspiel unter Flutlicht-Atmosphäre: {score} zwischen {heim} und {gast}",
        "Wenn die Großen sich treffen: {heim} gegen {gast} – {score}",
        "{sieger} gewinnt das Gipfeltreffen gegen {verlierer} mit {score}",
        "Big Points! {sieger} entscheidet das Topspiel gegen {verlierer} für sich",
        "{sieger} setzt im Titelrennen ein Ausrufezeichen – {score} gegen {verlierer}",
        "Machtwechsel an der Spitze? {sieger} schlägt {verlierer} mit {score}",
        "Im Duell der Schwergewichte behält {sieger} die Oberhand",
        "{sieger} gewinnt den Kracher gegen {verlierer} – die Konkurrenz schaut genau hin",
        "Reifeprüfung bestanden: {sieger} bezwingt {verlierer} im Spitzenspiel",
        "Das Spitzenspiel zwischen {heim} und {gast} endet {score} – die Tabelle bleibt eng",
        "Kein Sieger im Gipfeltreffen: {heim} und {gast} trennen sich {score}",
        "{sieger} meldet Titelansprüche an – {score} im Topspiel gegen {verlierer}",
        "Charaktertest an der Spitze: {sieger} löst die Aufgabe gegen {verlierer}",
        "Die Liga blickt auf dieses Spiel – und {sieger} liefert ab ({score})",
        "Prestige, Punkte, Tabellenführung: {sieger} nimmt alles mit",
        "Duell der Titanen endet {score} – {heim} gegen {gast}",
        "Topspiel mit Ansage: {heim} und {gast} spielen {score}",
        "Wenn es zählt, ist {sieger} zur Stelle: Sieg im Topspiel gegen {verlierer}",
        "Ansage an die Liga: {sieger} gewinnt den Showdown gegen {verlierer}",
        "{sieger} gewinnt das Duell der Besten – {score}",
        "Wegweisender Sieg: {sieger} setzt sich im Gipfeltreffen durch",
        "Das Topspiel als Standortbestimmung: {sieger} besteht, {verlierer} wankt",
        "{sieger} gewinnt den Vergleich der Titelkandidaten – {score}",
        "Oben wird es einsamer: {sieger} distanziert {verlierer}",
        "Gipfelstürmer {sieger}: {verlierer} muss sich beim {score} geschlagen geben",
        "Wer Meister werden will, gewinnt solche Spiele: {sieger} tut es – {score}",
        "Charakter, Klasse, drei Punkte: {sieger} schlägt {verlierer} im Spitzenspiel",
        "Das Spitzenduell geht an {sieger} – {verlierer} bleibt der Frust",
        "Machtprobe bestanden: {sieger} lässt {verlierer} im Topspiel abblitzen",
        "{sieger} liefert die Antwort auf dem Rasen – {verlierer} bleibt stumm: {score}",
        "Ein Statement zur richtigen Zeit: {sieger} gewinnt das Gipfeltreffen {score}",
        "Die Liga schaut hin – und sieht {sieger} obenauf: {score} gegen {verlierer}",
        "Patt an der Spitze: {heim} und {gast} trennen sich {score}",
        "Das Gipfeltreffen bringt keine Klärung – {score} zwischen {heim} und {gast}",
        "Auf Augenhöhe, bis zum Schlusspfiff: {heim} gegen {gast} endet {score}",
        "Niemand blinzelt im Duell der Großen: {score}",
        "Das Titelrennen bleibt offen: {heim} und {gast} teilen die Punkte",
        "Viel Prestige, wenig Bewegung: {heim} gegen {gast} endet {score}",
        "Im Duell der Topteams gibt keiner nach: {score}",
        "Die Konkurrenz freut sich still: {heim} und {gast} nehmen sich gegenseitig Punkte ab",
        "Standesgemäßes Kräftemessen ohne Sieger: {score}",
        "Der große Schlagabtausch endet diplomatisch: {heim} gegen {gast} {score}",
        "Zwei Titelanwärter, ein Ergebnis, null Erkenntnis: {score}",
        "Oben bleibt alles beim Alten: {heim} und {gast} trennen sich {score}",
        "Das Topspiel hält die Spannung – vor allem für die kommenden Wochen: {score}",
        "Gipfeltreffen mit Sicherheitsabstand: {heim} und {gast} remis",
        "Wenn zwei sich nicht trauen: {score} im Spitzenspiel",
        "Ein Remis, das sich nach Warten anfühlt: {heim} gegen {gast} {score}"
    ],

    // ---- Beide Teams im Tabellenkeller (Remis möglich!) ----------------------
    kellerduell: [
        "Abstiegskrimi! {heim} und {gast} kämpfen um jeden Zentimeter – {score}",
        "Kellerduell mit Nervenflattern: {heim} gegen {gast} endet {score}",
        "Sechs-Punkte-Spiel im Tabellenkeller: {score} zwischen {heim} und {gast}",
        "Im Kampf ums Überleben trennen sich {heim} und {gast} {score}",
        "{sieger} verschafft sich Luft im Abstiegskampf – {score} gegen {verlierer}",
        "Befreiungsschlag! {sieger} gewinnt das Kellerduell gegen {verlierer}",
        "{sieger} lebt noch! Wichtiger {score}-Sieg gegen {verlierer}",
        "Für {verlierer} wird es dunkel: Niederlage im Kellerduell gegen {sieger}",
        "{sieger} klettert, {verlierer} zittert – {score} im Abstiegsduell",
        "Big Points im Keller: {sieger} schlägt {verlierer} mit {score}",
        "Dieses {score} könnte am Saisonende Gold wert sein – {sieger} jubelt",
        "Angstgegner Abstieg: {heim} und {gast} spielen {score}",
        "Wer verliert, verliert doppelt – am Ende trifft es {verlierer}",
        "Kellerduell ohne Sieger: {heim} und {gast} hilft das {score} nur bedingt",
        "Ein Punkt, der keinem so richtig hilft: {score} im Abstiegskampf",
        "{sieger} kämpft sich aus dem Tabellenkeller – {verlierer} bleibt unten drin",
        "Existenzkampf pur: {sieger} behält gegen {verlierer} die Nerven",
        "Der Druck war greifbar – {sieger} hält ihm stand ({score})",
        "Unten bleibt es eng: {heim} gegen {gast} endet {score}",
        "Abstiegsgipfel in {score}-Stimmung: {heim} und {gast} lassen Punkte liegen",
        "Drei Punkte wie ein Rettungsring: {sieger} schlägt {verlierer}",
        "Aufatmen bei {sieger}, Alarmstufe Rot bei {verlierer} – {score}",
        "Im Duell der Angeschlagenen steht {sieger} wieder auf – {score}",
        "{sieger} gewinnt das Spiel, das keiner verlieren durfte – {verlierer} tat es",
        "Der Abstiegskampf hat einen Gewinner: {sieger} siegt {score}",
        "Hoffnung tanken: {sieger} lässt {verlierer} im Tabellenkeller zurück",
        "Wer kämpft, kann gewinnen: {sieger} beweist es gegen {verlierer}",
        "{verlierer} verliert das Kellerduell gegen {sieger} – und vielleicht noch viel mehr",
        "Ein Sieg, der doppelt zählt: {sieger} bezwingt {verlierer} im Abstiegskampf",
        "Grund zum Jubeln im Tabellenkeller: {sieger} gewinnt {score}",
        "{sieger} zieht den Kopf aus der Schlinge – {verlierer} steckt fester denn je",
        "Überlebenswille schlägt Angst: {sieger} besiegt {verlierer}",
        "Im Keller gehen die Lichter an – bei {sieger}: {score}",
        "Das nackte Überleben als Antrieb: {sieger} ringt {verlierer} nieder",
        "Für {verlierer} wird die Luft dünner – {sieger} atmet durch: {score}",
        "Ein Remis wie ein Strohhalm: {heim} und {gast} klammern sich daran",
        "Angst frisst Mut: {heim} und {gast} trennen sich {score}",
        "Das Kellerduell endet, wie es geführt wurde: verkrampft – {score}",
        "Kein Befreiungsschlag, nirgends: {heim} gegen {gast} {score}",
        "Zwei Sorgenkinder, ein geteilter Punkt: {score}",
        "Der Blick auf die Tabelle bleibt für {heim} und {gast} ungemütlich: {score}",
        "Im Abstiegskampf gilt: bloß nicht verlieren. Mission erfüllt – mehr nicht: {score}",
        "{heim} und {gast} verharren im Krisenmodus – {score}",
        "Ein Pflaster auf die Wunde – mehr ist das {score} für {heim} und {gast} nicht",
        "Wer sollte hier gewinnen? Am Ende: niemand. {heim} gegen {gast} {score}",
        "Die Angst spielte mit – bei beiden: {score} im Kellerduell",
        "Rettung sieht anders aus: {heim} und {gast} teilen sich einen mageren Punkt",
        "Unten bleibt alles eng, alles bang: {heim} gegen {gast} endet {score}",
        "Das Tabellenende rückt keinen Millimeter: {score} zwischen {heim} und {gast}",
        "Remis im Keller – die Konkurrenz reibt sich die Hände: {score}",
        "Mut zum Risiko? Fehlanzeige. {heim} und {gast} begnügen sich mit {score}"
    ]
};

// ============================================================================
// PAKET 2 – Kontext-Schlagzeilen (Spiel des Tages). Anlassbezogen statt score-basiert.
// Struktur: reasonKey → { win: [...], draw: [...] }
//   win  = Sieg-Zeilen (Slots {sieger}/{verlierer}/{heim}/{gast}/{score})
//   draw = Remis-Zeilen (KEINE {sieger}/{verlierer}!; nur {heim}/{gast}/{score})
// Leeres Array → Assembler fällt automatisch auf die Score-Schlagzeile (window.REPORTS) zurück.
// reasonKeys (aus _matchInterest): derby, tradition, topduell, abstiegskrimi, europa,
//   rangduell, formstark, formkrise, ueberraschung.
// Spec: fable-deliverables/paket2-kontext/SPEC.md
// ============================================================================
window.REPORTS_CONTEXT = {
    // symmetrisch: beide Teams teilen den Anlass → {sieger}/{verlierer} dürfen ihn tragen
    derby: {
        win: [
            "Derbysieger! {sieger} entscheidet das Prestigeduell gegen {verlierer} mit {score}",
            "Im Derby zählt nur eins – und dieses eine holt sich {sieger}",
            "Stadtgespräch: {sieger} schnappt sich den Derbysieg gegen {verlierer}",
            "Das Derby gehört {sieger} – {verlierer} bleibt nur der Spott der Nachbarschaft",
            "Lokale Machtverhältnisse geklärt, zumindest bis zum nächsten Mal: {score} für {sieger}",
            "Derbyzeit ist Zuspitzung: {sieger} jubelt, {verlierer} schweigt – {score}",
            "Kurze Wege, große Gefühle: {sieger} gewinnt das Nachbarschaftsduell {score}",
            "Wochenlanges Sticheln gesichert: {sieger} gewinnt das Derby gegen {verlierer}",
            "Ein Derby vergisst man nicht – {verlierer} dieses hier leider auch nicht: {score}",
            "Die Rivalität lebt, der Jubel ist einseitig: {score} für {sieger}",
            "Derbys schreiben ihre eigenen Gesetze – heute zugunsten von {sieger} ({score})",
            "Nachbarschaftshilfe? Nicht im Derby: {sieger} schlägt {verlierer} {score}",
            "Im Duell der Rivalen behält {sieger} das letzte Wort – {score}",
            "Das ganze Umland schaut hin – und sieht {sieger} triumphieren: {score}",
            "Derbysieg schmeckt eine ganze Woche lang – {sieger} kostet ihn aus: {score}",
            "Für die Fans von {sieger} beginnt die schönste Zeit: die Tage nach einem Derbysieg ({score})",
            "Manche Siege zählen mehr als drei Punkte – dieser hier gehört {sieger}: {score}",
            "Das Prestige wandert für diesmal zu {sieger} – {verlierer} sinnt auf Revanche"
        ],
        draw: [
            "Derby ohne Sieger: {heim} und {gast} trennen sich {score} – die Rivalität bleibt",
            "Ehrenrunde für niemanden: Das Nachbarschaftsduell endet {score}",
            "Geteilte Stadt, geteilte Punkte: {heim} gegen {gast} {score}",
            "Das Derby hält die Spannung – aufgeschoben aufs nächste Aufeinandertreffen: {score}",
            "Viel Feuer, kein Sieger: {heim} und {gast} liefern sich ein {score}",
            "Im Derby schenkt sich niemand etwas – auch keine Punkte: je einer für {heim} und {gast}",
            "Die Nachbarschaft bleibt unentschieden: {score} zwischen {heim} und {gast}",
            "Derbyfieber, nüchternes Ende: {heim} und {gast} teilen sich die Beute – {score}",
            "Keiner will dem anderen den Triumph gönnen: {score} im Lokalduell",
            "Auch das gehört zum Derby: Am Ende hat keiner das letzte Wort – {score}",
            "Die Rivalität bleibt unentschieden, die Diskussionen gehen weiter: {heim} gegen {gast} {score}",
            "Ein Derby-Remis stellt niemanden ruhig: {score} zwischen {heim} und {gast}",
            "Beide Fanlager reklamieren die gefühlten drei Punkte – real bleibt je einer: {score}",
            "Das nächste Aufeinandertreffen kann kommen: {heim} und {gast} vertagen die Entscheidung – {score}"
        ]
    },
    // ASYMMETRISCH: nicht festlegen, welche Seite die Tradition trägt
    tradition: {
        win: [
            "Große Namen, großes Spiel – und ein Sieger: {sieger} schlägt {verlierer} {score}",
            "Wo Tradition aufläuft, ist der Rahmen groß – gefüllt hat ihn {sieger}: {score}",
            "Ein Duell mit Geschichte, entschieden in der Gegenwart: {sieger} gewinnt {score}",
            "Vor dieser Kulisse zu bestehen, ist eine Ansage: {sieger} bezwingt {verlierer}",
            "Alte Größe schützt vor Toren nicht – auf dem Platz jubelt {sieger}: {score}",
            "Geschichte schreibt man auf dem Rasen: Dieses Kapitel gehört {sieger} ({score})",
            "Ein Spiel für die Chronik – mit {sieger} in der Hauptrolle: {score} gegen {verlierer}",
            "Namen gewinnen keine Spiele, Tore schon: {score} für {sieger}",
            "Im Duell mit Vergangenheit gewinnt die Gegenwart: {sieger} siegt {score}",
            "Das Flair eines besonderen Duells, das Ergebnis eine Sache für {sieger}: {score}",
            "Wo Aura im Spiel ist, braucht es Substanz – {sieger} hatte sie: {score}",
            "Ehrfurcht ist keine Taktik – {sieger} nimmt {verlierer} die Punkte ab: {score}",
            "Der Glanz vergangener Tage traf auf das Hier und Jetzt – {score} für {sieger}",
            "Ein Duell, das man sich im Kalender anstreicht – gewonnen hat es {sieger}: {score}",
            "Viel Geschichte auf dem Platz, ein Sieger auf dem Papier: {sieger} – {score}",
            "Die Vergangenheit schaut zu, die Gegenwart entscheidet: {score} für {sieger}",
            "Solche Duelle brauchen keine Tabelle als Begründung – ein Ergebnis haben sie trotzdem: {score} für {sieger}",
            "Zwischen all den großen Erzählungen zählt am Ende ein nüchternes {score} – für {sieger}"
        ],
        draw: [
            "Ein Duell mit Geschichte, ein Ergebnis ohne Antwort: {score}",
            "Große Bühne, geteilte Punkte: {heim} und {gast} trennen sich {score}",
            "Der Chronist notiert ein {score} – und freut sich aufs Wiedersehen von {heim} und {gast}",
            "Aura trifft Alltag: {heim} gegen {gast} endet {score}",
            "Kein Sieger in einem Spiel, das mehr versprach als ein {score}",
            "Zwischen Nostalgie und Tabelle liegt ein {score}: {heim} gegen {gast}",
            "Auch besondere Duelle enden manchmal salomonisch: {score}",
            "Die Geschichte dieses Duells bekommt ein Unentschieden-Kapitel: {heim} gegen {gast} {score}",
            "Ein ehrwürdiges Duell verabschiedet sich mit Gleichstand: {score}",
            "Viel Rahmen, geteilter Inhalt: {heim} und {gast} trennen sich {score}",
            "Die Erzählung dieses Duells pausiert beim Stand von {score}",
            "Man kennt sich, man schätzt sich, man trennt sich {score}: {heim} gegen {gast}",
            "Für die Geschichtsbücher nur eine Fußnote, fürs Wiedersehen ein Versprechen: {score}",
            "Das besondere Duell endet mit dem gewöhnlichsten aller Ergebnisse: {score}"
        ]
    },
    // symmetrisch: beide oben (Spitzenspiel 1.BL / Aufstiegsduell darunter) → neutral zu beidem
    topduell: {
        win: [
            "Duell der Tabellen-Elite: {sieger} setzt sich gegen {verlierer} durch – {score}",
            "Oben angekommen, oben geblieben: {sieger} gewinnt den Vergleich der Besten",
            "Wer oben steht, will da bleiben – {sieger} tut mehr dafür: {score} gegen {verlierer}",
            "Direktes Duell, direkte Antwort: {sieger} schlägt {verlierer} im Topspiel",
            "Kein Fernduell, sondern Mann gegen Mann: {sieger} gewinnt {score}",
            "Das Duell an der Spitze geht an {sieger} – {verlierer} muss neu rechnen",
            "Big Points unter Konkurrenten: {sieger} nimmt sie {verlierer} ab – {score}",
            "In der Spitzengruppe gibt {sieger} den Ton an: {score} gegen {verlierer}",
            "Der direkte Vergleich spricht ab sofort für {sieger}: {score}",
            "Ein Sieg im direkten Duell zählt doppelt – {sieger} weiß das: {score}",
            "{sieger} besteht den Härtetest gegen {verlierer} – {score} im Duell der Topteams",
            "Ganz oben wird nichts verschenkt: {sieger} holt sich die Punkte gegen {verlierer}",
            "Rückenwind für die kommenden Wochen: {sieger} gewinnt das Topduell {score}",
            "Die Tabelle wollte ein Ausrufezeichen – {sieger} setzt es: {score} gegen {verlierer}",
            "Im Vergleich der Besten zeigt {sieger} die beste Antwort: {score}",
            "Wenn zwei Ambitionierte aufeinandertreffen, gewinnt der Konsequentere: {sieger} – {score}",
            "Das Spitzenduell hält, was es versprach – für {sieger}: {score}",
            "Ein Statement zur richtigen Zeit: {sieger} bezwingt {verlierer} im Topspiel {score}"
        ],
        draw: [
            "Oben ändert sich nichts – genau das ist die Nachricht: {score} zwischen {heim} und {gast}",
            "Das Duell der Topteams vertagt die Entscheidung: {score}",
            "Auf Augenhöhe, wie es die Tabelle versprach: {heim} gegen {gast} {score}",
            "Beide bleiben dran – aneinander: {score} im Spitzenduell",
            "Wer gehofft hatte, dass sich oben jemand absetzt, wartet weiter: {score}",
            "Am Ende steht oben ein Gleichstand mehr: {heim} gegen {gast} {score}",
            "Die Spitzengruppe bleibt beisammen: {heim} und {gast} teilen die Punkte",
            "Zwei Ambitionierte, eine vertagte Entscheidung: {score} zwischen {heim} und {gast}",
            "Das Topspiel liefert alles – nur keinen Sieger: {score}",
            "Zwei Schwergewichte, ein Patt: {heim} gegen {gast} endet {score}",
            "Wer auf eine Vorentscheidung hoffte, bekommt Vertagung: {score} im Spitzenspiel",
            "Kräftemessen ohne Gewinner: {heim} und {gast} bleiben auf Schlagdistanz – {score}",
            "Die Hierarchie an der Spitze bleibt ungeklärt: {score} zwischen {heim} und {gast}",
            "Das Spitzenspiel bestätigt vor allem eins: Die beiden trennt wenig – {score}"
        ]
    },
    // symmetrisch: beide im Tabellenkeller
    abstiegskrimi: {
        win: [
            "Drei Punkte gegen die Angst: {sieger} gewinnt das Kellerduell gegen {verlierer}",
            "Wer unten gewinnt, gewinnt doppelt: {sieger} nimmt {verlierer} die Hoffnung ab – {score}",
            "Existenzkampf mit klarem Ausgang: {score} für {sieger}",
            "Im Duell der Bedrängten hält {sieger} dem Druck stand – {verlierer} nicht",
            "Das Zittern hat sich gelohnt – für {sieger}: {score} im Abstiegsduell",
            "Ein Sieg, der sich wie Rettung anfühlt: {sieger} bezwingt {verlierer} – {score}",
            "Abstiegskampf ist Kopfsache – {sieger} beweist Nerven: {score}",
            "Die Nacht wird ruhiger bei {sieger}, länger bei {verlierer}: {score}",
            "Zwischen Hoffen und Bangen liegt ein Sieg: {sieger} holt ihn gegen {verlierer}",
            "Unten zählt jeder Punkt dreifach – {sieger} nimmt gleich alle mit: {score}",
            "Der Keller hat gesprochen: {sieger} bleibt dran, {verlierer} bleibt zurück – {score}",
            "Kampf, Krampf, Erlösung: {sieger} gewinnt das Duell der Sorgenkinder {score}",
            "Wer solche Spiele verliert, hat ein Problem – {verlierer} hat jetzt eins mehr ({score})",
            "Big Points im Keller: {sieger} lässt {verlierer} im Existenzkampf zurück – {score}",
            "Unten entscheidet der Wille – heute der von {sieger}: {score}",
            "Ein Befreiungsschlag für {sieger}, ein Nackenschlag für {verlierer}: {score}",
            "Im Duell der Angezählten steht {sieger} wieder auf – {score}",
            "Solche Siege tragen durch harte Wochen: {sieger} schlägt {verlierer} im Kellerduell {score}"
        ],
        draw: [
            "Das Remis rettet keinen: {heim} und {gast} bleiben im Zitterbereich – {score}",
            "Im Kellerduell siegt niemand – und genau das ist das Problem: {score}",
            "Zwei Sorgen, je ein Punkt: {heim} gegen {gast} {score}",
            "Gewonnen hat nur die Ungewissheit: {score} zwischen {heim} und {gast}",
            "Unten hilft nur Siegen – gepunktet haben {heim} und {gast} trotzdem: {score}",
            "Der Abstiegskampf macht keine Pause, das Ergebnis schon: {score}",
            "Beide leben noch, beide zittern weiter: {heim} und {gast} trennen sich {score}",
            "Das Kellerduell löst nichts, verschiebt alles: {score}",
            "Wenig Trost, viel Restprogramm: {heim} und {gast} spielen {score}",
            "Ein Punkt gegen die Angst ist besser als keiner – wirklich helfen tut er keinem: {score}",
            "Der Keller bleibt eng, die Lage bleibt ernst: {heim} gegen {gast} {score}",
            "Zwei Bedrängte klammern sich aneinander: {score}",
            "Das Rechnen geht weiter – für {heim} wie für {gast}: {score}",
            "Im Duell der Sorgenkinder gewinnt nur die Spannung: {score}"
        ]
    },
    // symmetrisch – ABER doppeldeutig: 1.BL "Kampf um Europa", darunter Aufstiegsverfolger
    // → neutral formulieren ("begehrte Plätze", "Verfolger"), nie "Europapokal" behaupten
    europa: {
        win: [
            "Im Rennen um die begehrten Plätze legt {sieger} vor: {score} gegen {verlierer}",
            "Wer oben andocken will, braucht solche Siege: {sieger} liefert – {score}",
            "Das Verfolgerduell geht an {sieger} – {verlierer} verliert wertvollen Boden",
            "Ambitionen untermauert: {sieger} schlägt den direkten Rivalen {verlierer}",
            "Im Duell der Träumer wird {sieger} konkret: {score}",
            "Die schöne Aussicht gibt es nicht geschenkt – {sieger} erkämpft sie sich: {score}",
            "Wichtiger Dreier im Verfolgerfeld: {sieger} bezwingt {verlierer}",
            "Wer greift nach oben? {sieger} – zumindest an diesem Spieltag ({score})",
            "{sieger} hält Kurs auf die Spitzenplätze, {verlierer} muss abreißen lassen",
            "Das Rennen ist lang, aber solche Etappen entscheiden es: {score} für {sieger}",
            "Direktes Duell im Verfolgerpulk: {sieger} setzt sich durch – {score}",
            "Punkte mit Zusatzgewicht: {sieger} nimmt sie {verlierer} im Verfolgerduell ab",
            "Wer oben mitreden will, muss solche Duelle gewinnen – {sieger} tut es: {score}",
            "Im Verfolgerduell trennt sich Anspruch von Wirklichkeit: {score} für {sieger}",
            "Die begehrten Plätze rücken näher – zumindest für {sieger}: {score}",
            "Ein Etappensieg im langen Rennen: {sieger} schlägt {verlierer} mit {score}",
            "{sieger} bleibt im Windschatten der Spitze – {verlierer} verliert an Boden ({score})",
            "Das Duell der Ambitionierten kennt einen klaren Gewinner: {score} für {sieger}"
        ],
        draw: [
            "Im Verfolgerduell tritt das Feld auf der Stelle: {score} zwischen {heim} und {gast}",
            "Keiner rückt vor, keiner fällt zurück: {heim} gegen {gast} endet {score}",
            "Das Rennen um die begehrten Plätze bleibt offen – {score}",
            "Ein Punkt hilft beiden ein bisschen und keinem richtig: {score}",
            "Verfolger unter sich, Stillstand als Ergebnis: {heim} gegen {gast} {score}",
            "Die Konkurrenz im Rückspiegel freut sich: {heim} und {gast} teilen die Punkte",
            "Wer nach oben will, darf solche Spiele nicht verlieren – immerhin: {score}",
            "Etappe ohne Ausreißer: {heim} und {gast} trennen sich {score}",
            "Beide wollten den großen Schritt – gemacht hat ihn keiner: {score}",
            "Das Verfolgerfeld rückt enger zusammen: {heim} gegen {gast} {score}",
            "Ein Remis, das vor allem der Konkurrenz nützt: {score}",
            "Zwei Anwärter, ein Patt – das Rennen bleibt spannend: {score}",
            "Vorlegen sieht anders aus: {heim} und {gast} begnügen sich mit einem {score}",
            "Im Aufholrennen zählt jeder Punkt – lieber wären beiden drei gewesen: {score}"
        ]
    },
    // symmetrisch: direkte Tabellennachbarn
    rangduell: {
        win: [
            "Das Duell auf Augenhöhe kippt zugunsten von {sieger}: {score}",
            "Tabellennachbarn im direkten Vergleich – {sieger} verschafft sich Luft: {score}",
            "Wenn Nachbarn streiten, gewinnt selten die Höflichkeit: {score} für {sieger}",
            "Der direkte Konkurrent, direkt geschlagen: {sieger} besiegt {verlierer}",
            "Im Nachbarschaftsstreit der Tabelle behält {sieger} die Oberhand: {score}",
            "Das Klassement sortiert sich neu – {sieger} gibt die Richtung vor ({score})",
            "Sechs-Punkte-Gefühl auch ohne Abstiegskampf: {sieger} schlägt {verlierer}",
            "Auf Tuchfühlung in der Tabelle – auf dem Platz mit klarem Ausgang: {score} für {sieger}",
            "Gleiche Tabellenregion, gleiche Ziele, ein Sieger: {sieger} ({score})",
            "{sieger} entscheidet das Duell der Punktnachbarn für sich – {verlierer} schaut nach hinten",
            "Wer im direkten Duell punktet, punktet doppelt: {score} für {sieger}",
            "Rangordnung geklärt – vorerst: {sieger} schlägt {verlierer} mit {score}",
            "Ein Platz, zwei Bewerber – die besseren Argumente hat {sieger}: {score}",
            "Der direkte Vergleich hat einen neuen Favoriten: {sieger} schlägt {verlierer} {score}",
            "So schafft man sich Abstand: {sieger} entscheidet das Duell der Nachbarn – {score}",
            "Aus Augenhöhe wird Überblick: {sieger} setzt sich gegen {verlierer} ab – {score}",
            "Der Tabellennachbar als Sprungbrett: {sieger} nutzt es – {score}",
            "Wer den Nachbarn schlägt, sortiert die Tabelle in seinem Sinne: {score} für {sieger}"
        ],
        draw: [
            "Die Nachbarn bleiben Nachbarn: {heim} gegen {gast} endet {score}",
            "Nichts gewonnen, nichts verloren, nichts geklärt: {score}",
            "Das Duell der Punktnachbarn zementiert den Status quo: {score}",
            "Auf Augenhöhe rein, auf Augenhöhe raus: {heim} und {gast} spielen {score}",
            "Wer den direkten Konkurrenten nicht schlägt, bleibt, wo er ist: {score}",
            "Die Tabelle hält den Atem an – und atmet unverändert weiter: {score}",
            "Ein Remis wie ein Handschlag unter Nachbarn: {heim} gegen {gast} {score}",
            "Gleichstand unter Gleichgestellten: {score} zwischen {heim} und {gast}",
            "Punktnachbarn bleiben Punktnachbarn: {score}",
            "Der direkte Vergleich bringt keine Klärung: {heim} gegen {gast} {score}",
            "Weder Vorsprung noch Rückstand – nur ein geteilter Punkt: {score}",
            "Die Rangfrage bleibt offen: {heim} und {gast} trennen sich {score}",
            "Ein Unentschieden wie gemalt für dieses Duell auf Augenhöhe: {score}",
            "Gleich und gleich trennt sich gern – mit {score}"
        ]
    },
    // ASYMMETRISCH: mind. ein Team in Topform – nie festlegen, welches
    formstark: {
        win: [
            "Ein Lauf traf auf Widerstand – gewonnen hat {sieger}: {score}",
            "Formkurven sind Momentaufnahmen, Ergebnisse sind Fakten: {score} für {sieger}",
            "Wo zuletzt viel gewonnen wurde, war die Messlatte hoch – drübergesprungen ist {sieger}",
            "Serien sind da, um geprüft zu werden – die Prüfung gewinnt {sieger}: {score}",
            "Schwung im Spiel: Am Ende nimmt ihn {sieger} mit – {score} gegen {verlierer}",
            "Viel Selbstvertrauen auf dem Platz – die Punkte sichert sich {sieger}: {score}",
            "Wer in Form ist, zeigt es; wer gewinnt, beweist es: {sieger} – {score}",
            "Momentum ist flüchtig, drei Punkte sind es nicht: {sieger} schlägt {verlierer}",
            "Der Formcheck hat einen Gewinner: {score} für {sieger}",
            "Lauf hin oder her – auf dem Rasen zählte nur dieser Nachmittag: {sieger} siegt {score}",
            "Heiße Phase, kühler Kopf: {sieger} entscheidet das Duell gegen {verlierer}",
            "Die Tagesform sprach ihr Urteil: {score} für {sieger}",
            "Formfragen beantwortet der Platz – heute zugunsten von {sieger}: {score}",
            "Viel Schwung im Duell, ein Sieger am Ende: {sieger} gewinnt {score}",
            "Von Formkurven lässt sich {sieger} nicht beirren: {score} gegen {verlierer}",
            "Ein Duell mit Rückenwind – behalten hat ihn {sieger}: {score}",
            "Der Lauf des Spieltags gehört {sieger}: {score} gegen {verlierer}",
            "Form ist, was man daraus macht: {sieger} macht drei Punkte – {score}"
        ],
        draw: [
            "Wer auf die Fortsetzung einer Siegesserie wettete, bekommt ein {score}",
            "Schwung trifft Widerstand: {heim} und {gast} trennen sich {score}",
            "Formstärke garantiert nichts – das Remis beweist es: {score}",
            "Ein {score}, das Serien relativiert: {heim} gegen {gast}",
            "Das Momentum macht Pause: {heim} und {gast} teilen die Punkte",
            "Auch die beste Form beißt sich manchmal fest: {score}",
            "Der Lauf des einen, der Stolz des anderen – Ergebnis: {score}",
            "Angekündigt war Schwung, geliefert wurde Ausgeglichenheit: {score}",
            "Der Schwung reicht heute für keinen Sieger: {heim} gegen {gast} {score}",
            "Zwei Formkurven, ein Schnittpunkt: {score}",
            "Wer Serien liebt, notiert hier nur ein {score}",
            "Der Lauf macht Boxenstopp: {heim} und {gast} trennen sich {score}",
            "Viel versprochen, solide gehalten: {score} zwischen {heim} und {gast}",
            "Auch gute Wochen enden manchmal mit geteilten Punkten: {score}"
        ]
    },
    // ASYMMETRISCH: mind. ein Team in der Krise – nie festlegen, welches
    formkrise: {
        win: [
            "Krisenstimmung lag in der Luft – gejubelt hat am Ende {sieger}: {score}",
            "Wo die Nerven blank liegen, hilft nur Nüchternheit: {sieger} gewinnt {score}",
            "Das Duell mit Krisen-Beigeschmack endet {score} – {sieger} nimmt die Punkte",
            "Zwischen Frust und Aufbruch: {sieger} entscheidet das Spiel gegen {verlierer}",
            "In schweren Wochen zählen einfache Wahrheiten: {score} für {sieger}",
            "Druck war genug im Spiel – standgehalten hat {sieger}: {score}",
            "Wo Zweifel mitspielen, entscheidet Charakter: {sieger} beweist ihn – {score}",
            "Ein Spiel, das mehr über Moral als über Taktik erzählte: {score} für {sieger}",
            "Die Sorgen spielten mit – die Punkte gehen trotzdem an {sieger}: {score}",
            "Von Verunsicherung war bei {sieger} wenig zu sehen: {score} gegen {verlierer}",
            "Schwere Zeiten, klares Ergebnis: {score} für {sieger}",
            "Wer durchhängt, braucht Haltepunkte; wer gewinnt, hat sie gefunden: {sieger} – {score}",
            "Gegen die Verunsicherung hilft nur Fußball: {sieger} spielt ihn – {score}",
            "Wo der Druck am größten ist, zählt Klarheit – {sieger} hat sie: {score}",
            "Ein Spiel mit schwerem Gepäck – leichter tritt danach nur {sieger} auf: {score}",
            "Die Krise war das Thema vor dem Spiel – danach spricht man über {sieger}: {score}",
            "Zwischen Kopf und Beinen entscheidet heute der Wille: {sieger} gewinnt {score}",
            "Wo Zweifel in der Luft liegen, hilft ein nüchternes Ergebnis – {sieger} liefert es: {score}"
        ],
        draw: [
            "Ein {score}, das keine Wende erzählt: {heim} gegen {gast}",
            "Die Zweifel bleiben im Spiel: {heim} und {gast} trennen sich {score}",
            "Wer Aufwind suchte, fand Flaute: {score}",
            "Ein Punkt als Trostpflaster – Heilung geht anders: {score}",
            "Zwischen Hoffnung und Hängepartie: {heim} gegen {gast} endet {score}",
            "Das Remis beruhigt niemanden so richtig: {score}",
            "Auch ein {score} kann schwer wiegen, wenn die Wochen lang sind",
            "Stimmungsaufhellung vertagt: {heim} und {gast} spielen {score}",
            "Kein Sieg, kein Drama – nur ein Punkt, der wenig heilt: {score}",
            "Die große Erlösung bleibt aus: {heim} gegen {gast} {score}",
            "Ein Remis als Zwischenlösung – mehr nicht: {score}",
            "Die Fragen bleiben, die Punkte werden geteilt: {heim} und {gast} spielen {score}",
            "Wer einen Stimmungsumschwung erwartete, muss weiter warten: {score}",
            "Kleine Schritte statt Befreiung: {score} zwischen {heim} und {gast}"
        ]
    },
    // ASYMMETRISCH: Über-/Unterperformer vs. Vorsaison – nie festlegen, welche Seite
    ueberraschung: {
        win: [
            "Wo die Saison Erwartungen sprengt, passt dieses Ergebnis ins Bild: {score} für {sieger}",
            "Prognosen altern schnell in dieser Saison – {sieger} gewinnt {score}",
            "Das Überraschungsmoment der Saison färbt auch auf dieses Duell ab: {sieger} siegt {score}",
            "Wer die Tabelle im Sommer getippt hat, tippt jetzt neu: {score} für {sieger}",
            "Diese Saison schreibt eigene Drehbücher – die heutige Szene gehört {sieger}: {score}",
            "Erwartungen sind Schall und Rauch, Punkte sind Punkte: {sieger} nimmt sie mit",
            "Von wegen vorhersehbar: {sieger} entscheidet das Duell gegen {verlierer} – {score}",
            "Die Story dieser Saison bekommt ein neues Kapitel – Autor: {sieger} ({score})",
            "Soll noch einer sagen, man wüsste vorher, wie es ausgeht: {score} für {sieger}",
            "Zwischen Höhenflug und Bauchlandung liegt manchmal nur ein Spieltag: {sieger} jubelt – {score}",
            "Das Duell mit Überraschungsfaktor hält sein Versprechen: {sieger} schlägt {verlierer}",
            "Wer hier auf die Vorsaison wettete, hat verloren – {sieger} gewinnt {score}",
            "Formbücher taugen in dieser Saison nur bedingt – {sieger} gewinnt {score}",
            "Wieder so ein Spieltag, der die Vorzeichen verwischt: {score} für {sieger}",
            "Die Saison bleibt unberechenbar – verlässlich war heute nur {sieger}: {score}",
            "Wer Muster sucht, findet hier keins – nur einen Sieger: {sieger} ({score})",
            "Zwischen Erwartung und Ergebnis liegt wieder eine Überraschung – und {score} für {sieger}",
            "Die Vorsaison ist ein schlechter Ratgeber – heute profitiert {sieger}: {score}"
        ],
        draw: [
            "Ausgerechnet das Duell mit Überraschungsfaktor endet gewöhnlich: {score}",
            "Diesmal keine Pointe – {heim} und {gast} trennen sich {score}",
            "Die Saison der Überraschungen gönnt sich eine Verschnaufpause: {score}",
            "Erwartung hin, Realität her – heute einigt man sich auf {score}",
            "Auch Überraschungsgeschichten haben Ruhekapitel: {heim} gegen {gast} {score}",
            "Keine neue Wendung, nur ein Punkt für jeden: {score}",
            "Für einmal keine Wendung, nur ein Ergebnis: {score}",
            "Selbst eine unberechenbare Saison braucht ihre Atempausen: {heim} gegen {gast} {score}",
            "Erwartungen wurden hier schon öfter verschoben – heute bleibt alles beim Alten: {score}",
            "Das Kapitel dieses Spieltags bleibt unspektakulär: {score}",
            "Alle warteten auf die nächste Pointe – es kam ein {score}",
            "Auch das kann diese Saison: Normalität. {heim} und {gast} trennen sich {score}"
        ]
    }
};

// ============================================================================
// PAKET 3 – Vorschau-Anrisse (Spiel des Tages, VOR dem Spiel).
// Struktur: reasonKey → [ ...zeilen... ]. Slots NUR {heim}/{gast} (kein Ergebnis!).
// Leeres Array → Fallback aufs Label "Spiel des Tages · {reason}".
// Spec: fable-deliverables/paket3-vorschau/SPEC.md
// ============================================================================
window.REPORTS_PREVIEW = {
    derby: [
        "Derby-Zeit! {heim} empfängt den Rivalen {gast} – die Region hält den Atem an",
        "Kurze Anfahrt, große Rivalität: {gast} gastiert bei {heim}",
        "Wenn {heim} und {gast} aufeinandertreffen, ist Tabelle Nebensache",
        "Das Nachbarschaftsduell steigt: {heim} gegen {gast} – Zündstoff garantiert",
        "Prestige schlägt Punkte? Im Derby zwischen {heim} und {gast} gibt es beides zu holen",
        "Die Stadt spricht nur über ein Spiel: {heim} gegen {gast}",
        "Alte Rivalen, neue Rechnung: {gast} kommt zu {heim}",
        "Lokalkolorit pur: {heim} und {gast} unter sich",
        "Derbystimmung liegt in der Luft – {heim} bittet {gast} zum Tanz",
        "Nachbarn unter sich, Freunde erst nach Abpfiff: {heim} gegen {gast}",
        "Hier geht es um mehr als drei Punkte: {heim} empfängt {gast} zum Derby",
        "Derbywoche! Bei {heim} und {gast} zählt nur dieses eine Spiel",
        "Man muss nicht auf die Tabelle schauen, um dieses Spiel zu verstehen: {heim} gegen {gast}",
        "Es riecht nach Derby: {gast} macht sich auf den kurzen Weg zu {heim}",
        "Für dieses Spiel braucht niemand einen Anlass – {heim} gegen {gast} genügt sich selbst",
        "Stadtgespräch mit Anpfiff: {heim} und {gast} tragen die Rivalität auf dem Rasen aus"
    ],
    tradition: [
        "Ein Duell mit Klang: {heim} empfängt {gast}",
        "Große Bühne im Spielplan: {heim} gegen {gast} verspricht Fußball mit Geschichte",
        "Wenn dieses Duell ruft, schauen auch Neutrale hin: {heim} – {gast}",
        "Tradition liegt in der Luft, Punkte auf dem Tisch: {heim} gegen {gast}",
        "Ein Spiel für Liebhaber: {gast} zu Gast bei {heim}",
        "Namen, die man kennt, Duelle, die man sehen will: {heim} gegen {gast}",
        "Der Spielplan schenkt uns ein besonderes Aufeinandertreffen: {heim} – {gast}",
        "Geschichte garantiert keine Punkte – Spannung garantiert dieses Duell: {heim} gegen {gast}",
        "Fußball-Romantiker, aufgepasst: {heim} empfängt {gast}",
        "Aura trifft Alltag, {heim} trifft {gast}",
        "Hier spielt Geschichte mit: {heim} empfängt {gast}",
        "Zwei Namen, die Erinnerungen wecken: {heim} gegen {gast}",
        "Der Rahmen stimmt schon vor dem Anpfiff: {gast} gastiert bei {heim}",
        "Solche Paarungen schreibt der Spielplan nicht jede Woche: {heim} – {gast}",
        "Altes Flair, neue Punkte: {heim} gegen {gast}",
        "Wenn dieses Duell steigt, ist der Rahmen größer als die Tabelle: {heim} empfängt {gast}"
    ],
    topduell: [
        "Gipfeltreffen! {heim} und {gast} kreuzen ganz oben die Klingen",
        "Das Beste, was der Spieltag zu bieten hat: {heim} gegen {gast}",
        "Oben trifft oben: {heim} empfängt {gast} zum Duell der Spitzenteams",
        "Wer bleibt vorn? {heim} und {gast} klären es unter sich",
        "Spitzenspiel mit Sprengkraft: {gast} reist zu {heim}",
        "Direkter geht es nicht: {heim} gegen {gast} im Duell der Verfolgten und Verfolger",
        "Die Konkurrenz schaut genau hin: {heim} fordert {gast} – oder umgekehrt?",
        "Wenn die Tabelle Regie führt, ist das hier der Hauptfilm: {heim} gegen {gast}",
        "Ganz oben wird abgerechnet: {heim} empfängt {gast}",
        "Zwei Ambitionen, ein Platz an der Sonne: {heim} gegen {gast}",
        "Erster Blick auf den Spielplan, hängen geblieben hier: {heim} gegen {gast} – das Duell der Topteams",
        "Wenn die Besten sich messen, schaut jeder hin: {heim} empfängt {gast}",
        "Oben wird die Luft dünn – und die Duelle direkt: {heim} gegen {gast}",
        "Das Kräftemessen an der Spitze steht an: {gast} reist zu {heim}",
        "Hier wird vorgelegt, nachgezogen oder abgerechnet: {heim} gegen {gast}",
        "Zwei Spitzenteams, ein direktes Duell – mehr braucht ein Spieltag nicht: {heim} – {gast}"
    ],
    abstiegskrimi: [
        "Kellerduell mit Sprengkraft: {heim} empfängt {gast} zum Spiel der Spiele im Abstiegskampf",
        "Unten zählt jedes Spiel doppelt – dieses dreifach: {heim} gegen {gast}",
        "Zwei Sorgenkinder, ein direktes Duell: {heim} gegen {gast}",
        "Wer verliert, steckt tiefer drin: {heim} empfängt {gast} im Kellerduell",
        "Sechs-Punkte-Spiel im Tabellenkeller: {gast} muss zu {heim}",
        "Im Abstiegskampf gibt es keine kleinen Spiele – aber große: {heim} gegen {gast}",
        "Zittern verboten, Punkten Pflicht: {heim} und {gast} unter Druck",
        "Das Duell, das keiner verlieren darf: {heim} gegen {gast}",
        "Existenzfragen werden auf dem Rasen beantwortet: {heim} empfängt {gast}",
        "Der Keller bebt: {heim} und {gast} spielen um mehr als drei Punkte",
        "Hier wird nicht gespielt, hier wird gerungen: {heim} gegen {gast} im Keller",
        "Die Tabelle drückt, der Gegner auch: {heim} empfängt {gast} im Kellerduell",
        "Wer hier punktet, atmet durch – wer verliert, rechnet: {heim} gegen {gast}",
        "Unten wird der Ton rauer: {gast} muss zu {heim} – beide brauchen jeden Punkt",
        "Abstiegskampf pur: {heim} und {gast} können den Druck förmlich greifen",
        "Kein Spiel für schwache Nerven: {heim} gegen {gast} im Tabellenkeller"
    ],
    europa: [
        "Verfolgerduell mit Fernwirkung: {heim} empfängt {gast}",
        "Beide wollen nach oben – nur einer kann vorlegen: {heim} gegen {gast}",
        "Im Rennen um die begehrten Plätze kommt es zum direkten Vergleich: {heim} – {gast}",
        "Wer bleibt im Windschatten der Spitze? {heim} und {gast} klären es direkt",
        "Rückenwind zu vergeben: {heim} gegen {gast} im Duell der Verfolger",
        "Die Aussicht ist schön da oben – {heim} und {gast} wollen beide hin",
        "Ein Sieg hier zählt doppelt im Aufholrennen: {heim} empfängt {gast}",
        "Das Verfolgerfeld sortiert sich: {gast} gastiert bei {heim}",
        "Ambitionen im Direktvergleich: {heim} gegen {gast}",
        "Wer träumt weiter, wer wacht auf? {heim} gegen {gast} im Verfolgerduell",
        "Die Aussicht nach oben motiviert: {heim} empfängt {gast} im Verfolgerduell",
        "Beide träumen vom Sprung nach vorn – einer kann ihn hier machen: {heim} gegen {gast}",
        "Das Fernglas Richtung Spitze gezückt: {heim} und {gast} im direkten Duell",
        "Wer verfolgt hier eigentlich wen? {heim} gegen {gast} klärt die Rollen im Verfolgerfeld",
        "Die begehrten Plätze im Blick, den direkten Rivalen vor der Brust: {heim} gegen {gast}",
        "Im Windschatten der Spitze wird überholt – oder eben nicht: {heim} empfängt {gast}"
    ],
    rangduell: [
        "Tabellennachbarn unter sich: {heim} empfängt {gast}",
        "Auf Tuchfühlung im Klassement – jetzt auf Tuchfühlung auf dem Rasen: {heim} gegen {gast}",
        "Direkter Vergleich, direkte Folgen: {heim} gegen {gast}",
        "Wer schaut nach dem Wochenende auf wen herab? {heim} und {gast} klären es",
        "Zwischen diesen beiden passt kein Blatt Papier – sagt die Tabelle: {heim} gegen {gast}",
        "Nachbarschaftsstreit der Tabelle: {gast} reist zu {heim}",
        "Gleiche Ziele, gleiche Tabellenregion: {heim} empfängt {gast}",
        "Hier geht es um die Blickrichtung: nach oben oder nach unten – {heim} gegen {gast}",
        "Das Duell der Punktnachbarn verspricht Brisanz: {heim} – {gast}",
        "Wer die Nase vorn haben will, muss hier liefern: {heim} gegen {gast}",
        "Ein Blick auf die Tabelle genügt: Diese beiden trennt fast nichts – {heim} gegen {gast}",
        "Die Sitzordnung im Klassement steht zur Debatte: {heim} empfängt {gast}",
        "Direkte Nachbarn, direkter Vergleich: {gast} reist zu {heim}",
        "Zwischen den beiden liegt kaum etwas – nach diesem Spiel vielleicht schon: {heim} gegen {gast}",
        "Tabellarisch Tür an Tür: {heim} und {gast} tragen den Nachbarschaftsvergleich aus",
        "Kleine Schritte, große Wirkung – im Duell der Punktnachbarn: {heim} gegen {gast}"
    ],
    formstark: [
        "Formcheck: In diesem Duell steckt zuletzt viel Schwung – {heim} empfängt {gast}",
        "Ein Lauf steht auf dem Prüfstand: {heim} gegen {gast}",
        "Wer bremst hier wen? {heim} gegen {gast} – zuletzt rollte es ordentlich",
        "Serien lieben Herausforderungen: {heim} gegen {gast} liefert eine",
        "Da kommt Schwung ins Spiel: {gast} gastiert bei {heim}",
        "Selbstvertrauen trifft Gelegenheit: {heim} empfängt {gast}",
        "Die Formkurve zeigt hier zuletzt steil nach oben – Fortsetzung offen: {heim} gegen {gast}",
        "Heiße Wochen, heißes Duell: {heim} gegen {gast}",
        "Momentum ist die härteste Währung – hier wird sie gehandelt: {heim} – {gast}",
        "Läuft es weiter? {heim} und {gast} geben die Antwort auf dem Platz",
        "Hier trifft Schwung auf Gegenwehr: {heim} empfängt {gast}",
        "Die letzten Wochen machen Appetit auf dieses Duell: {heim} gegen {gast}",
        "Formstärke ist die beste Empfehlung – eingelöst wird sie auf dem Platz: {heim} – {gast}",
        "Läuft und läuft und läuft? Die nächste Prüfung wartet: {heim} gegen {gast}",
        "Wer zuletzt überzeugte, will es wieder tun: {heim} empfängt {gast}",
        "Gute Form trifft auf die Gelegenheit, sie zu zeigen: {heim} gegen {gast}"
    ],
    formkrise: [
        "Hier will jemand raus aus dem Tief – Gelegenheit dazu: {heim} gegen {gast}",
        "Krisenbewältigung auf Rasen: {heim} empfängt {gast}",
        "Die Sorgenfalten spielen mit: {heim} gegen {gast}",
        "Zuletzt lief wenig zusammen – jetzt zählt nur dieses Spiel: {heim} gegen {gast}",
        "Ein Spiel als Chance zur Wende: {heim} empfängt {gast}",
        "Der Druck sitzt mit auf der Bank: {heim} gegen {gast}",
        "Durchatmen oder weiter grübeln? Dieses Duell entscheidet mit: {heim} – {gast}",
        "Irgendwo zwischen Pflicht und Panik: {heim} gegen {gast}",
        "Ein Sieg heilt viele Wunden – das wissen hier alle: {heim} gegen {gast}",
        "Formtief trifft Fußballnachmittag: {heim} empfängt {gast} – Besserung nicht ausgeschlossen",
        "Raus aus dem Grübeln, rein ins Spiel: {heim} gegen {gast}",
        "Irgendwann dreht sich jede Krise – vielleicht ja hier: {heim} empfängt {gast}",
        "Die Woche war lang, die Aufgabe ist klar: {heim} gegen {gast}",
        "Gesucht: ein Erfolgserlebnis. Gelegenheit: {heim} gegen {gast}",
        "Hier steht mehr auf dem Spiel als drei Punkte – Stimmung zum Beispiel: {heim} – {gast}",
        "Der Knoten wartet aufs Platzen: {heim} empfängt {gast}"
    ],
    ueberraschung: [
        "Die Saison hat hier schon einige Erwartungen über den Haufen geworfen: {heim} gegen {gast}",
        "Vorsaison? Vergessen Sie die Vorsaison: {heim} empfängt {gast}",
        "Hier spielt eine der Geschichten der Saison mit: {heim} gegen {gast}",
        "Tippzettel zerknüllen, hinsetzen, staunen: {heim} – {gast}",
        "Erwartung und Wirklichkeit treffen sich zum Direktvergleich: {heim} gegen {gast}",
        "Wer hätte das im Sommer gedacht? {heim} gegen {gast} hat Überraschungspotenzial",
        "Die Tabelle erzählt hier eine unerwartete Geschichte – nächstes Kapitel: {heim} gegen {gast}",
        "Höhenflüge, Bauchlandungen – diese Saison kann beides. Jetzt: {heim} gegen {gast}",
        "Formkurven, die niemand kommen sah: {heim} und {gast} im direkten Duell",
        "Das Drehbuch dieser Saison liebt Wendungen – hier könnte die nächste warten: {heim} gegen {gast}",
        "Diese Saison liebt das Unerwartete – und dieses Duell passt dazu: {heim} gegen {gast}",
        "Prognosen bitte an der Garderobe abgeben: {heim} empfängt {gast}",
        "Wo die Tabelle Geschichten erzählt, die keiner bestellt hat: {heim} gegen {gast}",
        "Sommertipps altern schlecht – der Beweis läuft hier auf: {heim} gegen {gast}",
        "Wundertüte Spieltag: Bei {heim} gegen {gast} ist alles möglich",
        "Erwartungen sind da, um verschoben zu werden: {heim} empfängt {gast}"
    ]
};

// ============================================================================
// Saison-Rückblick (Paket 5) – 1–2 Sätze über der Abschlusstabelle einer
// vergangenen Saison. Assembler: app/reports.js (_seasonReview).
// Ära-Register (Grundregel 3): e63 1963–70 formell/Pathos (deckt auch DDR vor
// 1963 ab) · e71 1971–82 sachlich · e83 1983–94 TV-griffig · e95 1995–2009
// technischer · e10 2010+ Broadcast/Social. NIE Zeilen zwischen Registern mischen.
// Slots: {meister} {vize} {liga} {saison} {punkte} (nur "… Punkte/Zähler"),
//   {vspPhrase} = Dativ-Phrase nur nach "mit/vor"; abstieg: NUR {absteiger}
//   (fertige Liste, 1..n Namen → numerus-invariante Konstruktionen!) + {liga}/{saison}.
// Liga-neutral halten: Pools bedienen 1. BL, DDR-Oberliga UND Kreisliga.
// Nur Abschluss-Wissen: keine Verlaufs-Behauptungen ("führte von Beginn an").
// Spec: fable-deliverables/paket5-rueckblick/SPEC.md (+ FABLE-GRUNDREGELN.md)
// ============================================================================
window.REPORTS_SEASON = {
    meister: {
        // ---- klarer Titelgewinn (Vorsprung ≥8 bzw. ≥5 in der 2-Punkte-Ära) ----
        dominanz: {
            e63: [
                "Eine Machtdemonstration sondergleichen: {meister} enteilt der Konkurrenz und wird überlegen Meister der {liga}.",
                "Mit {vspPhrase} Vorsprung thront {meister} über allen – ein Meister von beeindruckendem Format.",
                "Die Spielzeit {saison} kennt nur einen Herrn: {meister} lässt der Konkurrenz nicht den Hauch einer Chance.",
                "Souverän, überlegen, unerreicht – {meister} erringt die Meisterschaft mit großem Vorsprung.",
                "Auch der wackere Verfolger {vize} vermag {meister} nicht aufzuhalten: ein Titel der Extraklasse.",
                "Das Feld hat das Nachsehen: {meister} wird mit {vspPhrase} Vorsprung Meister – welch eine Demonstration.",
                "Die Konkurrenz müht sich redlich, doch {meister} ist nicht zu bezwingen – ein überlegener Meister.",
                "Selten sah die {liga} einen solch überlegenen Titelgewinn: {meister} lässt alle hinter sich.",
                "Mit stattlichen {punkte} Zählern setzt sich {meister} an die Spitze – die Meisterschaft ist hochverdient.",
                "Groß ist der Abstand, größer der Respekt: {meister} erringt die Meisterehren mit {vspPhrase} Vorsprung."
            ],
            e71: [
                "{meister} dominiert die {liga} nach Belieben und holt den Titel mit {vspPhrase} Vorsprung.",
                "Ein Meister ohne ernsthafte Konkurrenz: {meister} distanziert {vize} deutlich.",
                "Die nackten Zahlen genügen: {punkte} Punkte, {vspPhrase} Vorsprung – {meister} ist verdienter Meister.",
                "Souveräner geht es kaum: {meister} gewinnt den Titel der {liga} mit großem Abstand.",
                "{vize} kämpft tapfer, doch gegen {meister} ist in dieser Saison kein Kraut gewachsen – deutlicher Titelgewinn.",
                "Der Abstand spricht Bände: {meister} wird mit {vspPhrase} Vorsprung Meister.",
                "An {meister} führt in dieser Saison kein Weg vorbei – der Titel geht deutlich an den Spitzenreiter.",
                "Die Konkurrenz bleibt auf Distanz: {meister} gewinnt die Meisterschaft der {liga} klar.",
                "Ein deutliches Ergebnis am Saisonende: {meister} vorn, der Rest mit erheblichem Rückstand.",
                "{meister} gewinnt den Titel mit einem Vorsprung, der keine Zweifel zulässt."
            ],
            e83: [
                "Kein Titelrennen, ein Durchmarsch: {meister} lässt der Konkurrenz keine Chance!",
                "{meister} in einer eigenen Liga – mit {vspPhrase} Vorsprung wird der Titel eingesackt.",
                "Überlegenheit in Zahlen: {vspPhrase} Vorsprung! {meister} ist das Team der Saison.",
                "Die Konkurrenz sieht nur die Rücklichter: {meister} holt sich den Titel im Alleingang.",
                "Meister mit Ausrufezeichen: {meister} deklassiert das Feld der {liga}.",
                "{vize} strampelt sich ab – doch {meister} ist in dieser Saison eine Nummer zu groß.",
                "Titel-Durchmarsch! {meister} fährt der Konkurrenz davon.",
                "Da staunt die Liga: {meister} macht den Titel mit {vspPhrase} Vorsprung klar.",
                "Für die Konkurrenz gab es nichts zu holen: {meister} holt den Titel mit Riesenvorsprung.",
                "Souverän ist gar kein Ausdruck: {meister} thront mit {vspPhrase} Vorsprung über der {liga}."
            ],
            e95: [
                "Die Daten lassen keinen Zweifel: {meister} dominiert die Saison {saison} und holt den Titel mit {vspPhrase} Vorsprung.",
                "Ein Titelgewinn der Kategorie souverän: {meister} distanziert {vize} um Längen.",
                "{meister} spielt die Konkurrenz über die Distanz in Grund und Boden – Meisterschaft mit {vspPhrase} Vorsprung.",
                "Effizienz und Konstanz: Am Ende trennen {meister} und die Verfolger Welten.",
                "Benchmark {meister}: {punkte} Punkte und {vspPhrase} Vorsprung – die Konkurrenz analysiert, der Meister feiert.",
                "Das Titelrennen der {liga}? Fand ohne echte Spannung statt – {meister} ist der überlegene Champion.",
                "Die Tabelle liest sich wie eine Analyse der Überlegenheit: {meister} distanziert das Feld deutlich.",
                "Konstanz auf höchstem Niveau: {meister} holt den Titel der {liga} mit {vspPhrase} Vorsprung.",
                "Der Saisonvergleich fällt eindeutig aus: {meister} setzt sich mit {punkte} Punkten klar ab.",
                "Zwischen {meister} und {vize} liegt am Ende mehr als nur ein Platz – der Titel geht deutlich an {meister}."
            ],
            e10: [
                "Absolute Dominanz: {meister} holt den Titel mit {vspPhrase} Vorsprung – eine Ansage an die ganze Liga!",
                "{meister} im Dominanz-Modus: Meisterschaft mit {vspPhrase} Polster.",
                "Einbahnstraße Richtung Titel: {meister} lässt {vize} und Co. keine Chance.",
                "Der Meister-Check ist schnell erledigt: {meister} war in der Saison {saison} nicht zu stoppen.",
                "{punkte} Punkte, Vorsprung: deutlich – {meister} dominiert die {liga} nach Belieben.",
                "Keine Diskussion nötig: {meister} ist der überragende Meister der Saison {saison}.",
                "{meister} macht kurzen Prozess mit dem Titelrennen – {vize} bleibt nur der Ehrenplatz.",
                "Saison-Dominator {meister}: Der Titel in der {liga} geht hochverdient an die Nummer eins.",
                "Meilenweit voraus: {meister} enteilt dem Feld und feiert eine Meisterschaft ohne Zitterpartie.",
                "Dominanz pur: {meister} holt sich die Meisterschaft der {liga} – und zwar mit Ausrufezeichen.",
                "Uneinholbar unterwegs: {meister} macht die {liga} in der Saison {saison} zur One-Team-Show.",
                "Abstand? Riesig. Zweifel? Keine. {meister} holt den Titel mit {vspPhrase} Vorsprung.",
                "Die Konkurrenz spielte um Platz zwei – den holt {vize}. Ganz oben: {meister}, souverän.",
                "{meister} in einer eigenen Liga: Die Meisterschaft geht mit haushohem Vorsprung an den Dauerbrenner der Saison.",
                "Titelrennen? War keins. {meister} distanziert das Feld mit {vspPhrase}.",
                "Kein Vergleich, nirgends: {meister} thront mit {punkte} Punkten über der {liga}."
            ]
        },
        // ---- knappes Titelrennen (Vorsprung ≤2 bzw. ≤1; bei 0 keine {vspPhrase}-Zeilen nötig – Filter im Assembler) ----
        fotofinish: {
            e63: [
                "Ein Herzschlagfinale, wie es die {liga} selten sah: {meister} ringt {vize} im Kampf um die Meisterschaft nieder.",
                "Um Haaresbreite: {meister} sichert sich die Meisterehren hauchdünn vor {vize}.",
                "Welch ein Kopf-an-Kopf-Rennen! Am Ende jubelt {meister}, während {vize} bittere Tränen weint.",
                "Die Entscheidung fällt denkbar knapp: {meister} ist Meister, {vize} bleibt der undankbare zweite Rang.",
                "Mit {vspPhrase} Vorsprung – knapper geht es kaum – erringt {meister} den Titel der {liga}.",
                "Fortuna küsst {meister}: Im engsten Titelrennen behält die Elf die Oberhand, {vize} geht leer aus.",
                "In der Endabrechnung liegen {meister} und {vize} dicht beisammen – die Meisterehren gehen an {meister}.",
                "Welch dramatischer Ausgang der Spielzeit {saison}: {meister} verweist {vize} um Haaresbreite auf Rang zwei.",
                "Nur ein Wimpernschlag trennt die beiden Besten – das Glück des Tüchtigen ist mit {meister}.",
                "Die Spielzeit endet denkbar eng: {meister} setzt sich hauchdünn vor {vize} – ein Finale für die Annalen."
            ],
            e71: [
                "Ein enges Titelrennen in der {liga} – am Ende hat {meister} mit hauchdünnem Vorsprung die Nase vorn.",
                "Hauchdünne Entscheidung: {meister} verweist {vize} denkbar knapp auf Platz zwei.",
                "Ein Fotofinish um die Meisterschaft: {meister} setzt sich im Endspurt gegen {vize} durch.",
                "Knapper war ein Titel selten: {meister} und {vize} trennt am Ende fast nichts – die Meisterschaft holt {meister}.",
                "Nervenstärke auf der Zielgeraden: {meister} bringt den hauchdünnen Vorsprung vor {vize} ins Ziel.",
                "Die Saison {saison} findet ihren Meister erst im Endspurt: {meister} triumphiert knapp.",
                "Selten lagen zwei Mannschaften so dicht beieinander: {meister} gewinnt den Titel knapp vor {vize}.",
                "Am Ende entscheidet ein minimaler Vorsprung: {meister} ist Meister, {vize} Zweiter.",
                "Die Abschlusstabelle weist einen hauchdünnen Abstand aus – die Meisterschaft geht an {meister}.",
                "Ein Titelrennen der engen Abstände: {meister} hat am Ende um Winzigkeiten die Nase vorn."
            ],
            e83: [
                "Herzschlagfinale in der {liga}! {meister} schnappt {vize} den Titel vor der Nase weg.",
                "Drama pur im Titelkampf – am Ende reißt {meister} die Arme hoch, {vize} ist am Boden.",
                "Wer hat die besseren Nerven? {meister}! Der Titel geht hauchdünn an den neuen Meister.",
                "Fotofinish um die Meisterschaft: {meister} vorn, {vize} geschlagen – knapper geht's nicht.",
                "Titel-Krimi in der {liga}: {meister} behält im Nervenspiel gegen {vize} die Oberhand.",
                "Bitter für {vize}, großartig für {meister}: Zwischen Platz eins und zwei passt kein Blatt Papier.",
                "Was für ein Saisonfinale! {meister} hauchdünn vor {vize} – die Fans bekommen Gänsehaut gratis.",
                "Zittersieg im Titelrennen: {meister} rettet einen Mini-Vorsprung vor {vize} ins Ziel.",
                "Enger geht's nicht! Zwischen {meister} und {vize} entscheiden Nuancen – der Titel wandert zu {meister}.",
                "Nervenkitzel bis zur letzten Tabellenzeile: {meister} schlägt {vize} im Fotofinish."
            ],
            e95: [
                "Die Entscheidung fällt im Fotofinish: {meister} sichert sich den Titel hauchdünn vor {vize}.",
                "Ein Titelrennen für die Statistiker: Am Ende trennt {meister} und {vize} nur ein Wimpernschlag.",
                "Nervenschlacht im Titelkampf – {meister} macht das Rennen, {vize} bleibt die Rolle des tragischen Zweiten.",
                "Minimaler Abstand, maximale Dramatik: {meister} holt die Meisterschaft der {liga} denkbar knapp.",
                "Das engste Titelrennen, das man sich vorstellen kann: {meister} setzt sich mit {vspPhrase} Vorsprung durch.",
                "Kopf an Kopf bis zum Schluss: {meister} entscheidet das Duell mit {vize} für sich – Meisterschaft auf der Ziellinie.",
                "Die Differenz ist minimal, die Wirkung maximal: {meister} holt den Titel vor {vize}.",
                "Für die Statistik ein Grenzfall, für {meister} die Meisterschaft: hauchdünner Vorsprung auf {vize}.",
                "Das Saisonfazit passt in eine Zeile: {meister} und {vize} trennt fast nichts – der Titel geht an {meister}.",
                "Ein Titelrennen mit Fotobeweis: {meister} setzt sich mit {vspPhrase} Vorsprung vor {vize}."
            ],
            e10: [
                "Herzschlagfinale deluxe: {meister} krallt sich den Titel hauchdünn – {vize} bleibt nur der Frust.",
                "Titel-Thriller in der {liga}! {meister} gewinnt das Fotofinish gegen {vize}.",
                "Enger geht's nicht: {meister} holt die Meisterschaft mit {vspPhrase} Vorsprung – Drama pur!",
                "Die Saison {saison} liefert ein Finale furioso – und {meister} hat am Ende die Nase vorn.",
                "Nerven aus Stahl: {meister} entscheidet das engste Titelrennen für sich.",
                "Gänsehaut bis zur letzten Tabellenzeile – dann jubelt {meister}, und {vize} steht als tragischer Zweiter da.",
                "Wimpernschlag-Finale: {meister} Meister, {vize} Zweiter – dazwischen passt kein Blatt Papier.",
                "Titelentscheidung auf des Messers Schneide: {meister} behält die Nerven und holt den Titel der {liga}.",
                "Was für ein Saisonausgang! {meister} schnappt sich die Meisterschaft im Fotofinish.",
                "Krimi-Alarm in der {liga}: Am Ende steht {meister} hauchdünn vor {vize} – Meisterschaft geholt!",
                "Fotofinish in der {liga}: Zwischen {meister} und {vize} passt am Ende fast nichts.",
                "Millimeter-Meisterschaft: {meister} vorn, {vize} direkt dahinter – enger geht Tabelle nicht.",
                "Dieses Titelrennen war nichts für schwache Nerven – {meister} hat die stärkeren.",
                "Am Ende entscheidet ein Wimpernschlag: {meister} Meister, {vize} ganz nah dran.",
                "Die Abschlusstabelle als Krimi-Finale: {meister} schnappt sich den Titel vor {vize}.",
                "Drama in Tabellenform: {meister} und {vize} trennt am Saisonende kaum etwas – der Titel geht an {meister}."
            ]
        },
        // ---- normaler Titelgewinn (alles dazwischen) ----
        standard: {
            e63: [
                "Die Meisterschaft der {liga} geht in diesem Jahre an {meister} – ein verdienter Triumph.",
                "{meister} darf sich Meister nennen: Am Ende der Spielzeit {saison} steht die Elf ganz oben.",
                "Ein Ruhmesblatt für {meister}: Der Titel der {liga} ist der verdiente Lohn einer starken Spielzeit.",
                "Am Ende aller Mühen steht {meister} auf dem Gipfel – die Meisterehren der Spielzeit {saison} sind vergeben.",
                "Mit {punkte} Zählern beschließt {meister} die Spielzeit als Meister – Respekt vor dieser Leistung.",
                "Die Fußballfreunde verneigen sich: {meister} ist Meister der {liga}.",
                "{meister} setzt sich die Krone der {liga} auf – {vize} muss sich mit dem zweiten Rang bescheiden.",
                "So schließt die Spielzeit {saison}: {meister} steht an der Spitze der {liga} – ein ehrenvoller Erfolg.",
                "Der Lohn harter Arbeit: {meister} beendet die Spielzeit als Meister der {liga}.",
                "Mit Anstand und Können erringt {meister} die Meisterschaft – {vize} folgt auf dem Ehrenplatz.",
                "Die Chronik vermerkt für {saison}: Meister der {liga} ist {meister}."
            ],
            e71: [
                "{meister} sichert sich den Titel in der {liga} – am Ende ein verdienter Meister.",
                "Die Saison {saison} hat ihren Meister: {meister} verweist {vize} auf den zweiten Platz.",
                "Konstanz über die gesamte Spielzeit: {meister} steht verdient an der Spitze der {liga}.",
                "{meister} holt den Titel mit {punkte} Punkten – {vize} bleibt die Vizemeisterschaft.",
                "Die Bilanz spricht für sich: {meister} beendet die Saison {saison} als Meister der {liga}.",
                "Ein Erfolg der Beständigkeit: {meister} gewinnt die Meisterschaft der {liga}.",
                "Am Ende einer langen Saison steht {meister} verdient ganz oben in der {liga}.",
                "Die Meisterschaft geht an {meister} – an der Spitze der Abschlusstabelle gibt es nichts zu deuteln.",
                "{meister} gewinnt den Titel, {vize} wird Vizemeister – so lautet das Fazit der Saison {saison}.",
                "Solide, seriös, erfolgreich: {meister} ist Meister der {liga}."
            ],
            e83: [
                "Titel-Jubel bei {meister}! Die Saison {saison} endet mit der Meisterschaft in der {liga}.",
                "{meister} schnappt sich den Titel – {vize} guckt als Zweiter in die Röhre.",
                "Da können die Fans feiern: {meister} holt die Meisterschaft!",
                "{punkte} Punkte, Platz eins, Titel: {meister} macht den Sack zu.",
                "Der große Coup: {meister} krönt sich zum Meister der {liga}.",
                "Meister {meister}! {vize} hat das Nachsehen.",
                "Feierabend, Titel gesichert: {meister} ist Meister der {liga}!",
                "Die Schlagzeile der Saison: {meister} holt den Titel!",
                "Am Ende jubelt {meister} – {vize} bleibt nur Platz zwei.",
                "{meister} greift zu: Die Meisterschaft der Saison {saison} ist im Kasten."
            ],
            e95: [
                "Die Abrechnung der Saison {saison} ist eindeutig: {meister} holt mit {punkte} Punkten den Titel.",
                "Konstanz zahlt sich aus: {meister} sichert sich die Meisterschaft vor {vize}.",
                "{meister} entscheidet das Titelrennen der {liga} für sich – {vize} wird Zweiter.",
                "Am Ende stehen {punkte} Punkte und der Titel: {meister} ist das Maß der Dinge in der {liga}.",
                "Der Blick auf die Abschlusstabelle: {meister} oben, {vize} dahinter – der Titel ist vergeben.",
                "{meister} liefert die stabilste Saison und wird dafür mit der Meisterschaft belohnt.",
                "Das Zahlenwerk der Saison kürt {meister} zum Meister – {vize} landet auf Rang zwei.",
                "Titelgewinn mit System: {meister} beendet die Saison {saison} an der Spitze der {liga}.",
                "Die Momentaufnahme am Saisonende ist die einzige, die zählt: {meister} ganz oben.",
                "{meister} verwandelt eine starke Saison in den Titel – {punkte} Punkte stehen zu Buche."
            ],
            e10: [
                "Titel-Party bei {meister}! Die Saison {saison} gehört ganz dem neuen Meister der {liga}.",
                "Saison-Fazit: {meister} holt den Titel, {vize} wird bester Verfolger.",
                "{meister} macht die Meisterschaft klar – {punkte} Punkte sprechen eine deutliche Sprache.",
                "Die Story der Saison: {meister} krönt sich zum Meister der {liga}.",
                "Abgerechnet wird zum Schluss – und da steht {meister} ganz oben.",
                "{meister} feiert den Titel, {vize} nimmt die Vizemeisterschaft mit.",
                "Meister-Check {saison}: {meister} liefert ab und steht verdient auf Platz eins.",
                "Der Titel geht an {meister} – die Saison {saison} ist Geschichte.",
                "Was für eine Spielzeit! Am Ende jubelt {meister} über die Meisterschaft in der {liga}.",
                "{meister} stemmt den Titel – {vize} bleibt Rang zwei.",
                "Platz eins, {punkte} Punkte, Meister: {meister} setzt das Ausrufezeichen der Saison {saison}.",
                "Saisonsieger nach Punkten und Auftreten: {meister} holt den Titel der {liga}.",
                "Unterm Strich verdient: {meister} beendet die Saison {saison} auf Platz eins.",
                "Der Titel {saison} hat eine Adresse: {meister}. Dahinter: {vize}.",
                "Am Ende steht {meister} da, wo alle hinwollten: ganz oben in der {liga}.",
                "{meister} holt sich die Meisterschaft, {vize} den Trostpreis – so liest sich die Saison {saison}."
            ]
        }
    },
    // ---- Absteiger-Satz (nur wenn Absteiger bekannt). {absteiger} = fertige Liste (1..n Namen!)
    //      → NIE als Subjekt eines flektierten Verbs, nur invariante Konstruktionen. ----
    abstieg: {
        e63: [
            "Bittere Stunden für {absteiger}: Der Gang nach unten ist besiegelt.",
            "Abschied nehmen heißt es für {absteiger} – das Klassement kennt kein Erbarmen.",
            "Das harte Los des Abstiegs trifft {absteiger} – ein schwerer Gang.",
            "Für {absteiger} endet die Spielzeit {saison} mit dem bitteren Gang nach unten.",
            "Die Sorgen wurden zur Gewissheit: Für {absteiger} ist der Abstieg besiegelt.",
            "Kein Pardon am Ende der Spielzeit: {absteiger} – der Weg führt hinab.",
            "Schweren Herzens nimmt die {liga} Abschied: {absteiger} – der Gang hinab ist unabwendbar.",
            "Das Klassement spricht sein hartes Urteil: Für {absteiger} endet die Zugehörigkeit zur {liga}.",
            "Auch redliches Mühen schützt nicht vor dem Fall: {absteiger} – die Spielzeit endet mit dem Abstieg.",
            "Die Fußballfreunde trauern mit: Für {absteiger} führt der Weg nach unten."
        ],
        e71: [
            "Für {absteiger} ist der Abstieg aus der {liga} besiegelt.",
            "Am Tabellenende herrscht Tristesse: {absteiger} – der Gang nach unten steht fest.",
            "Die Saison {saison} endet für {absteiger} mit dem Abstieg.",
            "Hartes Verdikt der Tabelle: Für {absteiger} geht es eine Etage tiefer.",
            "Der Abstieg trifft {absteiger} – die Punkte reichten am Ende nicht.",
            "Abschied aus der {liga}: {absteiger} – die Zukunft liegt eine Klasse tiefer.",
            "Die Punktausbeute genügt nicht: {absteiger} – Abstieg aus der {liga}.",
            "Nüchtern betrachtet unvermeidlich: Für {absteiger} endet die Saison {saison} eine Klasse tiefer.",
            "Der Blick auf die Abschlusstabelle lässt keinen Zweifel: {absteiger} – es geht hinunter.",
            "Sportlich bitter, tabellarisch eindeutig: Der Abstieg trifft {absteiger}."
        ],
        e83: [
            "Abstiegs-K.o. für {absteiger} – da helfen auch keine Durchhalteparolen mehr.",
            "Bittere Gewissheit am Saisonende: Für {absteiger} geht die Fahrt nach unten.",
            "Die Fans leiden mit: {absteiger} – Abstieg aus der {liga}!",
            "Endstation Tabellenkeller: Für {absteiger} ist der Traum vom Klassenerhalt geplatzt.",
            "Der Hammer am Saisonende: {absteiger} – runter geht's!",
            "Kein Happy End im Tabellenkeller: Für {absteiger} heißt es künftig eine Liga tiefer antreten.",
            "Aus und vorbei: Für {absteiger} ist der Klassenerhalt futsch – Abstieg!",
            "Tränen statt Jubel: Für {absteiger} schlägt die Abstiegsglocke.",
            "Der Tabellenkeller gibt niemanden frei: {absteiger} – ab nach unten.",
            "Bitterer geht ein Saisonfinale kaum: {absteiger} – Abstieg aus der {liga}."
        ],
        e95: [
            "Der Abstieg ist perfekt: Für {absteiger} endet die Saison {saison} im Tabellenkeller.",
            "Die nüchterne Bilanz am Ende: Abstieg für {absteiger} – die Punktausbeute reichte nicht.",
            "Klassenerhalt verpasst: {absteiger} – der Neuaufbau beginnt eine Etage tiefer.",
            "Das Abstiegsgespenst hat zugeschlagen: {absteiger} – Abschied aus der {liga}.",
            "Am Ende fehlen die entscheidenden Punkte: Für {absteiger} geht es runter.",
            "Saisonziel verfehlt: Für {absteiger} steht der bittere Gang eine Liga tiefer an.",
            "Die Datenlage am Saisonende ist eindeutig: Abstieg für {absteiger}.",
            "Zu wenig Zählbares über die Saison verteilt: Für {absteiger} geht es eine Etage tiefer.",
            "Das Restrisiko wurde zur Gewissheit: {absteiger} – Abschied aus der {liga}.",
            "Der Strich in der Tabelle kennt kein Mitleid: {absteiger} – der Abstieg ist amtlich."
        ],
        e10: [
            "Abstiegs-Drama am Saisonende: Für {absteiger} ist die Zeit in der {liga} vorbei.",
            "Bitterer Abschied: {absteiger} – der Abstieg ist besiegelt.",
            "Der Absturz ist perfekt: Für {absteiger} geht die Reise nach unten.",
            "Keine Rettung mehr: {absteiger} – Abstieg aus der {liga}.",
            "Saison zum Vergessen: Für {absteiger} endet {saison} mit dem Abstieg.",
            "Die Tabelle lügt nicht – für {absteiger} heißt es: eine Etage tiefer neu angreifen.",
            "Tränen im Tabellenkeller: Der Abstieg trifft {absteiger} mit voller Wucht.",
            "Klassenerhalt? Verpasst. Für {absteiger} geht es runter.",
            "Harte Landung: {absteiger} – nächste Saison eine Liga tiefer.",
            "Am Ende steht die bittere Gewissheit: Für {absteiger} ist der Abstieg Realität.",
            "Endstation Tabellenkeller: Für {absteiger} ist die {liga} vorerst Geschichte.",
            "Der Gang nach unten ist amtlich: {absteiger} – Abstieg nach der Saison {saison}.",
            "Die {liga} verabschiedet sich von {absteiger} – der Klassenerhalt war nicht drin.",
            "Abstiegsschmerz statt Happy End: Die Saison {saison} endet für {absteiger} eine Etage tiefer.",
            "Zu wenig Punkte, zu viel Konkurrenz: Für {absteiger} schließt sich die Tür zur {liga}.",
            "Der Kelch geht nicht vorbei: {absteiger} – runter geht's."
        ]
    }
};

// ============================================================================
// Pressestimmen (Paket 4) – zwei Trainer-Zitate unter dem Spiel des Tages.
// Assembler: app/reports.js (_pressVoices). Kein Ära-Register (nur Live-Spieltage).
// Jede Zeile = Zitat in Ich-/Wir-Form OHNE Anführungszeichen (setzt der Renderer).
// Einziger Slot: {gegner} (Name des anderen Teams, artikellos einsetzbar).
// KEINE Spielverlaufs-Details (kein Elfmeter/Karte/Halbzeitstand), keine Personen/
// Namen, liga-neutral (läuft in 1. BL UND Kreisliga). Perspektive strikt:
// sieger nur aus Siegersicht, verlierer nur aus Verlierersicht, beide = Remis-tauglich
// für BEIDE Seiten (remis_torreich: muss für 1:1 UND 4:4 funktionieren).
// Pool-Länge nie exakt 13 (Offset-Kollision im Assembler).
// Spec: fable-deliverables/paket4-pressestimmen/SPEC.md (+ FABLE-GRUNDREGELN.md)
// ============================================================================
window.REPORTS_PRESS = {
    kantersieg: {
        sieger: [
            "Das war ein richtig guter Tag – heute hat einfach alles funktioniert.",
            "Ein großes Kompliment an die Mannschaft – so stellen wir uns das vor.",
            "So ein Ergebnis klingt einfach, aber die Jungs mussten es sich trotzdem erarbeiten.",
            "Wir bleiben demütig – aber heute dürfen wir das auch mal genießen.",
            "Wenn alles zusammenläuft, sieht es so aus wie heute. Ich freue mich riesig für die Mannschaft.",
            "Das nehmen wir gerne mit, aber nächste Woche zählt es wieder von vorn.",
            "Ich habe eine Mannschaft gesehen, die genau wusste, was sie will.",
            "An so einem Tag macht Fußball einfach Spaß – das war ein Auftritt nach meinem Geschmack.",
            "Die Höhe geht für mich in Ordnung. Trotzdem: Respekt vor {gegner}, so ein Tag kann jeden treffen.",
            "Wichtig ist, dass wir das richtig einordnen – so ein Ergebnis gibt es nicht jede Woche.",
            "Ich freue mich vor allem über die Art und Weise – das war über weite Strecken sehr reif.",
            "Heute hat man gesehen, was in dieser Mannschaft steckt.",
            "Heute ist uns vieles gelungen – aber die Basis war die Einstellung.",
            "So ein Nachmittag ist Balsam. Genießen, abhaken, weiterarbeiten.",
            "Die Mannschaft hat die richtige Mischung aus Spielfreude und Ernsthaftigkeit gefunden.",
            "Mir gefällt, dass wir bis zum Schluss konsequent geblieben sind.",
            "Wir wollten dominant auftreten – dass es so deutlich wird, kannst du nicht planen.",
            "Ein Sonderlob an die Fans, die uns nach vorn getragen haben – so macht das alles Spaß."
        ],
        verlierer: [
            "Dazu gibt es nicht viel zu sagen – das war heute viel zu wenig, in allen Bereichen.",
            "Wir müssen uns bei unseren Fans entschuldigen. So dürfen wir uns nicht präsentieren.",
            "Das tut weh. Wir werden das intern klar ansprechen.",
            "Glückwunsch an {gegner}, das war verdient. Wir müssen diese Klatsche schnell aus den Köpfen kriegen.",
            "So ein Tag wirft Fragen auf – und wir müssen die Antworten auf dem Platz geben.",
            "Ich nehme die Mannschaft in die Pflicht, aber auch mich selbst. Das war ein gebrauchter Tag.",
            "Da hat heute überhaupt nichts funktioniert. Das muss uns eine Lehre sein.",
            "Wir haben in allen Belangen den Vergleich verloren. Mehr gibt es dazu nicht zu sagen.",
            "Jetzt bloß nicht alles infrage stellen – aber dieses Spiel muss uns wachrütteln.",
            "Es hilft nichts, sich zu verstecken. Wir stellen uns der Kritik.",
            "Das Ergebnis spricht eine deutliche Sprache. Da gibt es nichts schönzureden.",
            "Ein rabenschwarzer Tag. Ab morgen arbeiten wir das auf.",
            "Wir sind heute an unsere Grenzen erinnert worden. Jetzt gilt es, die richtigen Schlüsse zu ziehen.",
            "Ich habe der Mannschaft gesagt: Dieses Spiel schauen wir uns einmal an – und dann nie wieder.",
            "So ein Ergebnis darf uns nicht einfach passieren. Da geht es auch um Haltung.",
            "Uns hat heute in allen Mannschaftsteilen der Zugriff gefehlt.",
            "Es bringt nichts, einzelne Szenen zu suchen – das Gesamtbild stimmt nicht.",
            "Wir werden diese Niederlage nicht wegmoderieren. Sie muss uns wehtun."
        ]
    },
    deutlich: {
        sieger: [
            "Ein verdienter Sieg, denke ich. Die Mannschaft hat einen konzentrierten Auftritt hingelegt.",
            "Wir haben das über die gesamte Distanz seriös gemacht. Damit bin ich sehr zufrieden.",
            "Genau so wollten wir auftreten: klar, konsequent, ohne Nachlässigkeiten.",
            "Drei Punkte und ein ordentlicher Auftritt – mehr kann man von so einem Tag nicht verlangen.",
            "Kompliment an die Jungs, sie haben umgesetzt, was wir uns vorgenommen haben.",
            "Das war ein reifer Auftritt. Aber wir wissen auch, woran wir weiter arbeiten müssen.",
            "Mit dem Ergebnis und der Leistung bin ich einverstanden – so darf es weitergehen.",
            "Wir sind froh über die drei Punkte. {gegner} hat es uns phasenweise schwer gemacht.",
            "Heute stimmte die Balance aus Kontrolle und Zug zum Tor.",
            "Ich habe viele gute Ansätze gesehen. Den Schwung nehmen wir mit.",
            "Ein souveräner Auftritt – die Mannschaft hat sich das redlich verdient.",
            "So stellen wir uns Fußball vor: geduldig bleiben und konsequent zuschlagen.",
            "Wir haben dem Spiel unseren Stempel aufgedrückt – das war der Plan.",
            "Mir war wichtig, dass wir die Konzentration hochhalten. Das ist uns gelungen.",
            "Die Mannschaft hat heute sehr erwachsen gespielt.",
            "Ein Sieg, der auf Arbeit basiert – genau solche mag ich am liebsten.",
            "Wir wussten um die Stärken von {gegner} und haben sie gut kontrolliert.",
            "Zufrieden ja, satt nein – wir wollen diesen Weg weitergehen."
        ],
        verlierer: [
            "Das war heute zu wenig – gerade in den entscheidenden Momenten.",
            "Wir haben es {gegner} zu einfach gemacht. Diese Fehler müssen wir abstellen.",
            "Die Niederlage geht in Ordnung. Jetzt heißt es: aufstehen und weitermachen.",
            "Ich bin enttäuscht, keine Frage. Aber ich habe auch Dinge gesehen, auf denen wir aufbauen können.",
            "Am Ende war das eine klare Angelegenheit – so ehrlich müssen wir sein.",
            "Wir haben uns viel vorgenommen und wenig davon umgesetzt. Das ärgert mich.",
            "Uns hat heute in vielen Situationen die letzte Überzeugung gefehlt.",
            "Das Ergebnis tut weh, aber es kommt nicht von ungefähr. Wir schauen uns das genau an.",
            "Es gibt Tage, an denen man den Gegner stark macht. Heute war so einer.",
            "Wir dürfen jetzt nicht in Schockstarre verfallen – die nächste Aufgabe kommt bestimmt.",
            "Glückwunsch an {gegner} – wir waren heute in zu vielen Bereichen unterlegen.",
            "Diese Leistung müssen wir schonungslos analysieren. Und dann eine Reaktion zeigen.",
            "Wir haben es über weite Strecken nicht geschafft, unser Spiel durchzubringen.",
            "Die Enttäuschung ist da, aber sie darf nicht lähmen.",
            "Wir müssen ehrlich sein: {gegner} war heute die reifere Mannschaft.",
            "Das Ergebnis nehme ich auf meine Kappe – die Herangehensweise war nicht die richtige.",
            "Heute zählt kein Trost. Wir haben verdient verloren und wissen das einzuordnen.",
            "Die Analyse wird unangenehm – aber genau dafür ist sie da."
        ]
    },
    knapp: {
        sieger: [
            "Das war ein hartes Stück Arbeit – umso schöner, dass wir uns belohnt haben.",
            "Solche engen Spiele entscheidet manchmal die Tagesform. Heute war das Glück auf unserer Seite.",
            "Ein Arbeitssieg, ganz klar. Aber genau solche Spiele bringen dich weiter.",
            "Kompliment an {gegner}, das war ein Duell auf Augenhöhe. Am Ende sind wir drangeblieben.",
            "Wir mussten alles reinwerfen – die Mannschaft hat sich diesen Sieg erkämpft.",
            "Diese drei Punkte fühlen sich besonders an, weil sie teuer erkauft waren.",
            "Es war eng, es war intensiv – und am Ende zählt nur, dass wir gewonnen haben.",
            "Nicht unser glanzvollster Auftritt, aber ein Sieg des Willens.",
            "In so engen Spielen brauchst du Geduld und Nerven. Beides hat die Mannschaft heute gezeigt.",
            "Ich bin erleichtert. {gegner} hat uns alles abverlangt.",
            "Am Ende haben Kleinigkeiten den Ausschlag gegeben – zum Glück für uns.",
            "Solche Siege sind Charaktersache. Darauf können die Jungs stolz sein.",
            "Solche Spiele gewinnst du über Einsatz und Überzeugung. Beides war heute da.",
            "Wir mussten leiden – aber genau das macht diesen Sieg wertvoll.",
            "Ich bin froh, dass wir uns für den Aufwand belohnt haben.",
            "In engen Spielen zeigt sich der Charakter einer Mannschaft. Meine hat ihn gezeigt.",
            "Das war Millimeterarbeit. Umso größer ist die Freude über die drei Punkte.",
            "Ein Kompliment an beide Mannschaften – aber die Punkte nehmen natürlich wir mit."
        ],
        verlierer: [
            "Das ist bitter. Da war heute definitiv mehr drin für uns.",
            "Kleinigkeiten haben den Unterschied gemacht – leider zu unseren Ungunsten.",
            "Ich kann der Mannschaft kaum einen Vorwurf machen. Belohnt haben wir uns trotzdem nicht.",
            "Eine unnötige Niederlage. Das Spiel war absolut offen.",
            "So knapp zu verlieren tut immer weh. Aber die Richtung stimmt.",
            "Wir waren nah dran, das muss man sagen. Zählbares nehmen wir leider nicht mit.",
            "Das war ein Spiel auf Augenhöhe – umso ärgerlicher, dass wir mit leeren Händen dastehen.",
            "Heute fehlte nicht viel. Aber im Fußball zählt am Ende nur das Ergebnis.",
            "Ärgerlich – wenn du so eng dran bist, willst du mindestens einen Punkt mitnehmen.",
            "Wir haben alles versucht, es hat nicht sollen sein. Kopf hoch und weiter.",
            "Glückwunsch an {gegner} – auch wenn ich finde, dass ein Remis gerecht gewesen wäre.",
            "Diese Niederlage wurmt mich, weil sie vermeidbar war.",
            "Über weite Strecken war das ein Spiel auf des Messers Schneide – gefallen ist es zur falschen Seite.",
            "Ich hadere nicht mit der Leistung, ich hadere mit dem Ergebnis.",
            "Solche Niederlagen sind die bittersten – weil so wenig gefehlt hat.",
            "Wir nehmen die Erkenntnis mit, dass wir mithalten können. Punkte wären uns lieber gewesen.",
            "Es gibt nichts vorzuwerfen außer dem Ergebnis. Und genau das zählt leider.",
            "Der Fußball war heute nicht gerecht zu uns. Aber er fragt nicht nach Gerechtigkeit."
        ]
    },
    ueberraschung: {
        sieger: [
            "Was die Jungs heute geleistet haben, ist überragend. Niemand hat uns das zugetraut.",
            "Das ist ein besonderer Tag für den ganzen Verein. Diesen Sieg werden wir lange nicht vergessen.",
            "Wir wussten, dass wir eine Chance haben, wenn jeder ans Limit geht. Genau das ist passiert.",
            "David gegen Goliath – heute war es unser Tag.",
            "Vor dem Spiel hätten viele keinen Pfifferling auf uns gesetzt. Umso süßer schmeckt dieser Sieg.",
            "Respekt vor {gegner} – aber heute wollten wir es einfach mehr.",
            "Solche Spiele sind der Grund, warum wir diesen Sport lieben.",
            "Die Papierform spielt in so einem Spiel keine Rolle – das haben die Jungs eindrucksvoll bewiesen.",
            "Ich bin unglaublich stolz. Jeder Einzelne ist heute über sich hinausgewachsen.",
            "Wir feiern das heute – und ab morgen gilt wieder harte Arbeit.",
            "Auch ein Großer ist verwundbar, wenn du mutig bleibst. Das war unser Plan – und er ist aufgegangen.",
            "Dieser Sieg gehört den Jungs und unseren Fans.",
            "Man hat heute gesehen: Mut wird im Fußball belohnt.",
            "Wir haben an unsere Chance geglaubt, als noch niemand sonst daran geglaubt hat.",
            "Dieser Sieg gibt dem ganzen Verein Rückenwind.",
            "Ich habe den Jungs vor dem Spiel gesagt: Der Gegner hat auch nur elf Mann. Sie haben es beherzigt.",
            "Solche Tage kannst du nicht kaufen – die musst du dir verdienen. Das haben wir.",
            "Für die Papierform habe ich mich noch nie interessiert. Heute erst recht nicht."
        ],
        verlierer: [
            "Das ist ein herber Rückschlag. Wir sind unserer Favoritenrolle in keiner Weise gerecht geworden.",
            "Wenn du nicht ans Maximum gehst, verlierst du solche Spiele. Diese Lektion haben wir heute erteilt bekommen.",
            "Kompliment an {gegner} – sie wollten es heute mehr als wir. Das darf uns nicht passieren.",
            "Wir haben den Gegner nicht unterschätzt, aber wir haben es nicht auf den Platz gebracht.",
            "Diese Niederlage ist unnötig und ärgerlich. Da muss von uns deutlich mehr kommen.",
            "So ein Auftritt ist zu wenig für unsere Ansprüche. Punkt.",
            "Es gibt keine Ausreden. Wir haben heute schlicht nicht das gezeigt, was uns auszeichnet.",
            "Das Ergebnis ist ein Warnschuss zur richtigen Zeit – auch wenn er wehtut.",
            "Wer nicht bereit ist, hundert Prozent zu geben, wird bestraft. So einfach ist Fußball manchmal.",
            "Ich erwarte eine klare Reaktion – von der Mannschaft und von jedem Einzelnen.",
            "{gegner} hat leidenschaftlich gekämpft, und wir haben zu wenig dagegengesetzt.",
            "Solche Tage gehören zum Fußball – aber sie dürfen sich nicht wiederholen.",
            "Wir müssen anerkennen, dass {gegner} heute alles reingeworfen hat – und wir zu wenig.",
            "Wenn du nicht bereit bist, dich zu wehren, bekommst du solche Ergebnisse.",
            "Das war ein Schuss vor den Bug. Wir tun gut daran, ihn ernst zu nehmen.",
            "Ich bin nicht bereit, das als Ausrutscher abzutun. Das war ein Leistungsproblem.",
            "Der Gegner hat uns gezeigt, was Leidenschaft bedeutet. Diese Lektion nehmen wir an.",
            "Heute haben wir uns selbst geschlagen – mit unserer Einstellung."
        ]
    },
    remis_torlos: {
        beide: [
            "Ein Punkt, zu null gespielt – damit kann ich leben, auch wenn vorne mehr möglich sein muss.",
            "Beide Abwehrreihen standen sehr gut. Für die Zuschauer war es sicher kein Leckerbissen.",
            "Uns hat heute im letzten Drittel die Durchschlagskraft gefehlt.",
            "So ein torloses Spiel ist selten ein Zufall – da haben sich zwei Mannschaften neutralisiert.",
            "Defensiv war das top, offensiv ausbaufähig. Den Punkt nehmen wir mit.",
            "Wir wollten mehr, aber {gegner} hat uns kaum Räume gegeben.",
            "Die Null steht – das ist die gute Nachricht des Tages.",
            "Es war ein zähes Spiel, das muss man ehrlich sagen. Am Ende geht das 0:0 in Ordnung.",
            "Manchmal fehlt einfach das eine Tor. Heute war so ein Tag.",
            "Kompakt gestanden, wenig zugelassen – jetzt müssen wir vorne wieder zielstrebiger werden.",
            "Ein Remis ohne Tore klingt langweilig, aber die Arbeit gegen den Ball war ordentlich.",
            "Wir nehmen die defensive Stabilität mit – am Rest arbeiten wir unter der Woche.",
            "Zwei gut organisierte Mannschaften – dann kommt manchmal genau so ein Spiel heraus.",
            "Uns hat vorne heute die Leichtigkeit gefehlt – hinten war ich zufrieden.",
            "Ein 0:0, aber kein Nicht-Angriffspakt – es hat schlicht kein Tor sollen sein.",
            "Wir nehmen die Null mit und arbeiten am Toreschießen.",
            "So ein Spiel gewinnt man nicht in der Nachbetrachtung – wir haken es ab und schauen nach vorn.",
            "Wenn das Tor nicht fallen will, musst du zumindest hinten sauber bleiben. Das haben wir geschafft."
        ]
    },
    remis_torreich: {
        beide: [
            "Am Ende steht eine Punkteteilung, mit der beide Seiten leben können.",
            "Wir nehmen den Punkt mit – auch wenn sich das Spiel nach mehr angefühlt hat.",
            "Ein Unentschieden, das leistungsgerecht ist, denke ich.",
            "Beide Mannschaften haben alles reingeworfen – die Punkteteilung geht für mich in Ordnung.",
            "Natürlich willst du immer gewinnen. Aber mit diesem Auftritt kann ich grundsätzlich leben.",
            "Es war ein intensives Spiel gegen einen unbequemen Gegner. Der Punkt ist verdient.",
            "Ein Punkt ist nicht das Maximum, aber auch nicht nichts. Wir nehmen ihn mit.",
            "Gegen {gegner} musst du so ein Remis auch erst mal holen.",
            "Die Mannschaft hat sich in dieses Spiel richtig reingebissen – das nehme ich mit.",
            "Unterm Strich eine faire Punkteteilung zwischen zwei Mannschaften, die gewinnen wollten.",
            "Da war für beide Seiten etwas drin – am Ende hat sich keiner so richtig belohnt.",
            "Solche Spiele geben dir Erkenntnisse. Den Punkt nehmen wir als Grundlage für die nächsten Wochen.",
            "Beide Mannschaften haben Moral gezeigt – deshalb geht die Punkteteilung für mich in Ordnung.",
            "Ein Spiel mit allem, was dazugehört – nur ein Sieger hat gefehlt.",
            "Wir hätten gern mehr mitgenommen, aber {gegner} hat sich den Punkt genauso verdient.",
            "Über den Punkt entscheidet die Sichtweise: verloren haben wir nichts, gewonnen zu wenig.",
            "Am Ende steht ein Remis, mit dem keiner richtig glücklich und keiner richtig unglücklich ist.",
            "Wir nehmen den Punkt und die Erkenntnisse – beides können wir gebrauchen."
        ]
    }
};

// ============================================================================
// Serien-Texte (Paket 6) – Lauf-/Krisen-Zeilen unter den Spieltags-Ergebnissen.
// Assembler: app/reports.js (_streakData/_streakLines). Nur Live-Ansicht, Serien
// zählen nur innerhalb der laufenden Saison. Kein Ära-Register.
// Slots: {team} (nicht deklinieren) · {n} = Kardinalzahl-WORT ("vier"…"zwölf",
// darüber Ziffer) – NUR kasus-invariant einsetzen ("{n} Siege in Folge",
// "seit {n} Spielen", "bei {n} Siegen"). KEINE Ordinalzahlen ("der fünfte Sieg").
// Zeilen müssen für jede Serienlänge passen (sieg/niederlage ab 4, ungeschlagen/
// sieglos ab 6, nach oben offen); ungeschlagen/sieglos enthalten Remis!
// Kein "Rekord"/"historisch", keine Tabellen-Behauptungen, liga-neutral.
// Spec: fable-deliverables/paket6-serien/SPEC.md (+ FABLE-GRUNDREGELN.md)
// ============================================================================
window.REPORTS_STREAK = {
    sieg: [
        "{team} ist im Flow: {n} Siege in Folge.",
        "Die Serie hält: {team} steht bei {n} Siegen am Stück.",
        "{team} marschiert: {n} Siege in Serie.",
        "Wer stoppt {team}? {n} Siege in Folge sprechen eine klare Sprache.",
        "Dauergast auf der Siegerstraße: {team} – jetzt {n} Erfolge hintereinander.",
        "{team} hat das Gewinnen zur Gewohnheit gemacht: {n} Siege nacheinander.",
        "Volle Ausbeute, Woche für Woche: {team} steht bei {n} Siegen in Serie.",
        "Der Lauf geht weiter: {team} bleibt auch diese Woche makellos – {n} Siege am Stück.",
        "{n} Spiele, {n} Siege: {team} präsentiert sich in bestechender Form.",
        "Gegen {team} ist derzeit kaum ein Kraut gewachsen: {n} Siege in Folge.",
        "Serientäter {team}: {n} Erfolge hintereinander.",
        "Formkurve steil nach oben: {team} gewinnt und gewinnt – inzwischen {n} Mal in Folge.",
        "{team} und das Siegen – aktuell ein Selbstläufer: {n} Erfolge am Stück.",
        "Die Konkurrenz rätselt, {team} liefert: {n} Siege in Serie.",
        "Maximale Ausbeute: {team} steht bei {n} Siegen hintereinander.",
        "Das Erfolgsrezept von {team} greift weiter – {n} Siege in Folge.",
        "Wie ein Uhrwerk: {team} holt auch diese Woche drei Punkte – {n} Siege am Stück.",
        "Bei {team} sitzt derzeit fast jeder Handgriff: {n} Erfolge in Serie.",
        "Der Gegner wechselt, das Ergebnis nicht: {team} feiert {n} Siege nacheinander.",
        "{team} hat einen Lauf, wie man ihn sich erträumt: {n} Siege in Folge."
    ],
    ungeschlagen: [
        "Seit {n} Spielen ungeschlagen: {team} ist derzeit nur schwer zu knacken.",
        "{team} bleibt weiter ohne Niederlage – {n} Spiele hält die Serie schon.",
        "Stabil durch die Wochen: {team} ist seit {n} Partien unbesiegt.",
        "Die Serie ohne Niederlage wächst: {team} steht bei {n} Spielen.",
        "{team} lässt sich einfach nicht bezwingen: {n} Spiele ohne Pleite.",
        "Wer {team} schlagen will, braucht derzeit einen Sahnetag – seit {n} Spielen wartet die Konkurrenz darauf.",
        "Beständigkeit als Markenzeichen: {team} ist seit {n} Spielen ungeschlagen.",
        "An {team} beißt sich die Liga gerade die Zähne aus: {n} Partien ohne Niederlage.",
        "Die Serie lebt: {team} übersteht auch diesen Spieltag ohne Niederlage – Nummer {n}.",
        "{team} sammelt fleißig weiter: {n} Spiele in Folge ungeschlagen.",
        "Schwer zu schlagen: {team} hält die Serie ohne Niederlage bei {n} Spielen.",
        "Ungeschlagen seit {n} Spielen: Bei {team} stimmt derzeit die Balance.",
        "Verlieren? Kennt {team} gerade nicht: seit {n} Spielen ohne Niederlage.",
        "{team} bleibt das Bollwerk dieser Wochen: {n} Partien ohne Pleite.",
        "Egal wer kommt – {team} verliert einfach nicht: {n} Spiele hält die Serie.",
        "Bei {team} hat sich Stabilität eingenistet: seit {n} Partien unbesiegt.",
        "Auch diese Woche kein Bezwinger in Sicht: {team} ist seit {n} Spielen ungeschlagen.",
        "Ob Sieg oder Remis – verloren hat {team} lange nicht: {n} Spiele ohne Niederlage.",
        "Das Fundament steht: {team} übersteht {n} Partien in Folge ohne Pleite.",
        "Unbesiegt durch die Wochen: Bei {team} zeigt die Serie {n} Spiele an."
    ],
    niederlage: [
        "Die Talfahrt hält an: {team} verliert auch diese Woche – {n} Pleiten in Serie.",
        "{n} Niederlagen am Stück: Bei {team} liegen die Nerven zunehmend blank.",
        "Der Negativlauf von {team} geht weiter: {n} Pleiten hintereinander.",
        "{team} findet einfach kein Rezept: {n} Niederlagen in Folge.",
        "Krise pur bei {team}: schon {n} Niederlagen nacheinander.",
        "Es will einfach nicht gelingen: {team} steht bei {n} Niederlagen in Serie.",
        "Freier Fall: {n} Pleiten in Folge für {team}.",
        "Bei {team} hat sich die Krise festgebissen: {n} Niederlagen am Stück.",
        "Woche für Woche der gleiche Frust: {team} verliert erneut – Nummer {n} in Serie.",
        "{team} sucht verzweifelt den Ausweg aus dem Tief: {n} Pleiten hintereinander.",
        "Die Sorgen werden größer: {team} kassiert die nächste Niederlage – {n} in Folge inzwischen.",
        "Alarmstufe Rot bei {team}: {n} Niederlagen nacheinander.",
        "Bei {team} greift ein Rädchen ins nächste – leider ins falsche: {n} Niederlagen in Serie.",
        "Nichts zu holen, schon wieder: {team} steht bei {n} Pleiten am Stück.",
        "Die Woche ändert sich, das Ergebnis nicht: {team} verliert erneut – {n} in Folge.",
        "{team} steckt fest: {n} Niederlagen hintereinander.",
        "Der Ausweg bleibt verborgen: {team} kassiert Pleite Nummer {n} in Serie.",
        "Schwere Zeiten bei {team}: {n} verlorene Spiele nacheinander.",
        "Der Frust wächst mit jeder Woche: {team} steht bei {n} Niederlagen in Folge.",
        "Bei {team} klemmt es an allen Ecken: {n} Pleiten am Stück."
    ],
    sieglos: [
        "{team} wartet seit {n} Spielen auf einen Sieg.",
        "Die Durststrecke von {team} hält an: {n} Partien ohne Dreier.",
        "Seit {n} Spielen sieglos: {team} tritt auf der Stelle.",
        "Bei {team} will der Knoten einfach nicht platzen – {n} Spiele ohne Sieg.",
        "Ein Sieg? Nicht in den letzten {n} Spielen von {team}.",
        "{team} kommt nicht vom Fleck: {n} Partien in Folge ohne Erfolgserlebnis.",
        "Zähe Wochen für {team}: seit {n} Spielen ohne Dreier.",
        "Die Sieglos-Serie von {team} wächst auf {n} Spiele an.",
        "{team} und das Gewinnen – das passt gerade nicht zusammen: {n} Anläufe ohne Sieg.",
        "Geduldsprobe für die Fans: {team} wartet nun schon {n} Partien auf einen Dreier.",
        "Es zieht sich: {n} Spiele ohne Sieg für {team}.",
        "Irgendwann muss er ja kommen, der Befreiungsschlag – {team} ist seit {n} Spielen sieglos.",
        "Der Dreier bleibt ein Fremdwort: {team} ist seit {n} Spielen sieglos.",
        "Remis hier, Niederlage da – nur ein Sieg will {team} nicht gelingen: {n} Spiele wartet man schon.",
        "Die Suche geht weiter: {team} bleibt auch diese Woche ohne Sieg – {n} Partien in Folge.",
        "Bei {team} stapeln sich die Anläufe: {n} Spiele ohne Dreier.",
        "Ein Erfolgserlebnis muss her – seit {n} Partien wartet {team} vergeblich.",
        "Das Warten zermürbt: {team} bleibt seit {n} Spielen ohne Sieg.",
        "{team} kratzt und kämpft, aber der Sieg lässt sich nicht blicken: {n} Partien schon.",
        "Nicht verzagen, sagt man bei {team} – auch nach {n} Spielen ohne Dreier."
    ]
};

// ============================================================================
// Vereins-Chronik (Paket 7) – erzählter Spielstand im Steckbrief.
// NICHTS erfunden: „Die Erfindung kommt durch die Sim" – jeder Satz folgt aus
// einem übergebenen Archiv-/History-Fakt. Assembler: app/reports.js (_teamChronik).
// Subjekt ist „der Verein/der Klub/die Mannschaft" (kein Teamname – steht darüber).
// Slots je Pool siehe SPEC §2; {n} = Kardinalwort → nur invariante Substantive
// („Titel", „Mal", „Saisons"; „Aufstiege" nur im aufstiege-Pool, feuert erst ab 2).
// VERBOTEN: „erste Saison in der {liga}" (Verein kann früher dort gewesen sein –
// richtig: „nach dem Aufstieg/Abstieg"), erfundene Vergangenheit/Fankultur,
// Rivalen-Vorgeschichte („seit Generationen"), Head-to-Head-Wertungen.
// Spec: fable-deliverables/paket7-lore/SPEC.md (+ FABLE-GRUNDREGELN.md)
// ============================================================================
window.REPORTS_CHRONIK = {
    // ---- Status: 1. Saison nach Aufstieg ----
    status_neu_auf: [
        "Frisch oben angekommen: Es läuft die erste Saison nach dem Aufstieg in der {liga}.",
        "Der Aufstieg ist noch warm – aktuell wird die erste Runde in der {liga} gedreht.",
        "Eine Etage höher: Nach dem Aufstieg misst sich der Verein jetzt in der {liga}.",
        "Belohnung für die Vorsaison: Der Klub ist hochgestiegen und tritt nun in der {liga} an.",
        "Neues Kapitel: Mit dem Aufstieg im Rücken geht es jetzt in der {liga} zur Sache.",
        "Der Sprung nach oben ist geschafft – die {liga} ist die neue Bühne.",
        "Aufsteiger-Saison: Der Verein sortiert sich gerade in der {liga} ein.",
        "Hochgearbeitet: Die erste Spielzeit nach dem Aufstieg läuft – Schauplatz {liga}.",
        "Oben schnuppern: Nach dem Aufstieg heißt der Alltag jetzt {liga}.",
        "Der Lohn der Vorsaison: Aktuell läuft die Premieren-Runde nach dem Aufstieg in der {liga}.",
        "Als Aufsteiger unterwegs: Der Klub testet gerade, wie sich die {liga} anfühlt.",
        "Eine Stufe erklommen – jetzt wird in der {liga} vorgespielt."
    ],
    // ---- Status: 1. Saison nach Abstieg ----
    status_neu_ab: [
        "Neustart eine Etage tiefer: Es läuft die erste Saison nach dem Abstieg in der {liga}.",
        "Der Abstieg steckt noch in den Kleidern – jetzt heißt die Aufgabe {liga}.",
        "Nach dem bitteren Gang nach unten sammelt sich der Verein aktuell in der {liga}.",
        "Wiederaufbau: Die erste Spielzeit nach dem Abstieg wird in der {liga} bestritten.",
        "Eine Klasse tiefer, der Auftrag klar: In der {liga} soll die Wende gelingen.",
        "Frisch abgestiegen – die {liga} ist vorerst das neue Zuhause.",
        "Der Blick geht nach vorn: Nach dem Abstieg zählt jetzt nur die {liga}.",
        "Rückschlag verdauen: Die erste Saison nach dem Abstieg in der {liga} gibt die Antwort.",
        "Die Wunden werden noch geleckt: Nach dem Abstieg läuft der Betrieb jetzt in der {liga}.",
        "Absteiger-Etikett im Gepäck: Der Verein stellt sich der Aufgabe {liga}.",
        "Nach dem Abstieg beginnt die Aufarbeitung – ausgetragen wird sie in der {liga}.",
        "Eine Liga tiefer, der Ehrgeiz unverändert: Der Klub will in der {liga} zurück in die Spur."
    ],
    // ---- Status: ≥2 Saisons in Folge in der aktuellen Liga ----
    status_etabliert: [
        "Seit {n} Saisons ununterbrochen in der {liga} – der Verein ist hier angekommen.",
        "Die {liga} ist vertrautes Terrain: {n} Spielzeiten in Folge hält sich der Klub hier.",
        "Beständigkeit: Seit {n} Saisons gehört die Mannschaft ohne Unterbrechung zur {liga}.",
        "{n} Saisons am Stück in der {liga} – man kennt hier jeden Platz und jeden Gegner.",
        "Der Klub und die {liga}, das läuft: seit {n} Spielzeiten ununterbrochen.",
        "Fester Bestandteil der {liga}: Die Serie steht bei {n} Saisons in Folge.",
        "Seit {n} Spielzeiten dieselbe Liga-Adresse: {liga}.",
        "Kein Kommen und Gehen: Der Verein hält der {liga} seit {n} Saisons die Treue.",
        "{n} Saisons in Serie in der {liga} – Kontinuität als Markenzeichen.",
        "Die Koffer bleiben ausgepackt: seit {n} Spielzeiten durchgehend in der {liga}.",
        "Hier längst eingerichtet: {n} Spielzeiten in Folge gehört der Klub zur {liga}.",
        "Die {liga} ist Alltag geworden – seit {n} Saisons ohne Unterbrechung.",
        "Weder rauf noch runter: Seit {n} Saisons lautet die Antwort {liga}.",
        "Dauerkarte für die {liga}: {n} Saisons am Stück ist der Klub nun schon dabei."
    ],
    // ---- Status: gesamtes Aufzeichnungs-Fenster nur diese Liga (KEINE Zahl!) ----
    status_urgestein: [
        "Ein Urgestein der {liga}: Solange die Aufzeichnungen reichen, war der Verein nie woanders.",
        "Inventar der {liga} – die Chronik kennt den Klub gar nicht anders.",
        "Die {liga} ohne diesen Verein? Die Aufzeichnungen kennen diesen Fall nicht.",
        "Fest verwurzelt: Die gesamte dokumentierte Historie spielt sich in der {liga} ab.",
        "So weit das Archiv zurückreicht, ist die {liga} das Wohnzimmer des Klubs.",
        "Manche Dinge ändern sich nie: Verein und {liga} gehören in jeder dokumentierten Saison zusammen.",
        "Kein einziger Liga-Wechsel in den Aufzeichnungen – die {liga} ist Heimat.",
        "Die Vereinschronik ist schnell erzählt, zumindest was die Liga angeht: immer {liga}.",
        "Andere kommen und gehen – dieser Verein spielt in der {liga}, seit es Aufzeichnungen gibt.",
        "Das Archiv kennt für diesen Klub nur eine Liga: die {liga}.",
        "Umzüge? Nicht hier. Die {liga} war in jeder dokumentierten Spielzeit das Zuhause.",
        "Wer den Verein sucht, wird immer am selben Ort fündig: in der {liga} – so weit die Chronik zurückreicht."
    ],
    // ---- Erfolge: ≥1 Titel ({letzte}-Zeilen nur wenn Titel-Saison belegt) ----
    titel: [
        "Die Vitrine ist nicht leer: {n} Titel.",
        "{n} Mal ganz oben – zuletzt in der Saison {letzte}.",
        "Es gibt sie, die ganz großen Momente: {n} Mal wurde ein Titel gefeiert.",
        "{n} Mal wurde eine Spielzeit als Nummer eins beendet – zuletzt {letzte}.",
        "Titelsammler: {n} Mal stand der Klub am Ende einer Saison ganz oben.",
        "Die Chronik glänzt: {n} Titel, zuletzt geholt {letzte}.",
        "{n} Mal Meisterjubel – solche Tage vergisst hier niemand.",
        "Erfolg ist hier dokumentiert: Das Archiv verzeichnet {n} Mal Platz eins.",
        "Ganz oben stand man hier schon: {n} Mal, zuletzt {letzte}.",
        "{n} Titel in den Büchern – die Messlatte liegt entsprechend.",
        "Ganz oben ist man hier kein Fremder: {n} Mal stand am Saisonende Platz eins zu Buche.",
        "Die Erfolgsliste zählt {n} Titel – zuletzt kam {letzte} dazu.",
        "Meisterluft ist hier bekannt: {n} Mal geschnuppert, zuletzt {letzte}.",
        "{n} Mal Jubel am Saisonende ganz oben – solche Kapitel schreibt nicht jeder Verein."
    ],
    // ---- Erfolge: ≥1 Pokalsieg ----
    pokal: [
        "Dazu kommt Pokal-Ruhm: {n} Mal wurde der Pokal in die Höhe gestemmt.",
        "{n} Mal Pokalsieger – solche Abende bleiben.",
        "Auch im Pokal gelang der große Wurf: {n} Mal ging die Trophäe an den Verein.",
        "Der Pokal und dieser Klub verstehen sich: {n} Mal triumphiert.",
        "{n} Mal wurde der Pokal geholt – ein Kapitel für sich.",
        "Flutlicht, Finale, Jubel: {n} Mal wurde der Pokal gewonnen.",
        "In der Trophäensammlung glänzt auch der Pokal: {n} Mal gewonnen.",
        "Der K.-o.-Modus liegt dem Verein: {n} Mal wurde der Pokal geholt.",
        "Ein Haus mit Pokalgeschichte: {n} Mal wurde die Trophäe geholt.",
        "Wenn es um alles ging, gab es Sternstunden: {n} Mal Pokalsieg.",
        "Der Pokal fand {n} Mal den Weg in diese Vitrine.",
        "K.-o.-Spiele als Spezialität: {n} Mal endete der Pokalweg ganz oben."
    ],
    // ---- Erfolge: Amateurpokal-Titel (Wettbewerb der ligalosen Vereine) ----
    amateurpokal: [
        "Auch der Amateurpokal steht in der Vitrine: {n} Mal gewonnen.",
        "{n} Mal wurde der Amateurpokal geholt – der Titel der Vereine ohne Liga.",
        "Im Amateurpokal ging der Verein bis zum Schluss: {n} Mal triumphiert.",
        "{n} Amateurpokal-Siege stehen zu Buche.",
        "Der Amateurpokal blieb {n} Mal hier – kein kleiner Wettbewerb für die, die ihn spielen.",
        "Als Ligaloser ganz oben: {n} Mal wurde der Amateurpokal gewonnen.",
        "Auch ohne Liga wurde Geschichte geschrieben: {n} Mal Amateurpokalsieger.",
        "Der Amateurpokal-Triumph steht {n} Mal in der Chronik.",
        "{n} Mal war der Verein die Nummer eins unter den Ligalosen – Amateurpokal sei Dank.",
        "Im Wettbewerb der Vereine ohne Liga ganz vorn: {n} Mal wurde der Amateurpokal gewonnen."
    ],
    // ---- Erfolge: Rückkehr in die Pyramide über den Amateurpokal ----
    amateur_aufstieg: [
        "Zurück in den Ligabetrieb ging es über den Amateurpokal – {n} Mal reichte es bis ins Achtelfinale.",
        "{n} Mal spielte sich der Verein über den Amateurpokal in eine Liga.",
        "Den Weg zurück in die Pyramide ebnete der Amateurpokal: {n} Mal gelang der Sprung.",
        "Der Amateurpokal war {n} Mal die Tür in den Ligabetrieb.",
        "{n} Mal endete die ligalose Zeit mit einem Achtelfinal-Einzug im Amateurpokal.",
        "Über den Amateurpokal ging es {n} Mal zurück auf die Landkarte des Ligabetriebs.",
        "Der Amateurpokal als Sprungbrett: {n} Mal führte er zurück in den Ligabetrieb.",
        "{n} Mal wurde die ligalose Zeit im Amateurpokal beendet – Achtelfinale, Aufstieg, zurück im Spielbetrieb.",
        "Raus aus dem Wartestand: {n} Mal gelang über den Amateurpokal die Rückkehr in eine Liga.",
        "Wenn die Tür zur Pyramide klemmte, half der Amateurpokal: {n} Mal aufgestoßen."
    ],
    // ---- Erfolge: ≥2 Aufstiege ----
    aufstiege: [
        "Der Weg führte mehrfach nach oben: {n} Aufstiege verzeichnet die Chronik.",
        "{n} Aufstiege stehen in den Büchern – Stillstand sieht anders aus.",
        "Kletterer: {n} Mal wurde eine Liga-Stufe nach oben genommen.",
        "{n} Aufstiege hat der Verein schon gefeiert – man weiß hier, wie das geht.",
        "Aufwärts kennt man: {n} Aufstiege weist das Archiv aus.",
        "Gleich {n} Mal gelang der Sprung in die nächsthöhere Liga.",
        "{n} Aufstiege in der Vereinsgeschichte – Momente, von denen lange gezehrt wird.",
        "Die Richtung stimmte öfter: {n} Mal ging es per Aufstieg nach oben.",
        "Nach oben ging es hier schon {n} Mal – Aufstiege gehören zur DNA des Klubs.",
        "{n} Aufstiege erzählen von Jahren, in denen alles zusammenlief.",
        "Treppauf: {n} Mal wechselte der Verein per Aufstieg die Etage.",
        "Die Chronik verzeichnet {n} Aufstiege – gefeiert wurde jeder einzelne."
    ],
    // ---- Erfolge: ≥1 Relegationsteilnahme ({relB} = "gewonnen:verloren") ----
    relegation: [
        "Zittern gehört zur Geschichte: {p} Mal Relegation, Bilanz {relB}.",
        "{p} Mal stand der Verein in der Relegation – Bilanz: {relB}.",
        "Nervenspiele inklusive: {p} Mal Relegation, ausgegangen {relB}.",
        "Die Relegation ist ein eigenes Kapitel: {p} Mal erlebt, Bilanz {relB}.",
        "Wenn es eng wurde, ging es {p} Mal in die Relegation – Bilanz {relB}.",
        "{p} Mal Endspiel-Modus in der Relegation, die Bilanz liest sich {relB}.",
        "Extraschichten am Saisonende: {p} Mal Relegation ({relB}).",
        "Das Archiv zählt {p} Mal Relegation – Bilanz {relB}.",
        "Alles-oder-nichts kennt man hier: {p} Mal Relegation, Bilanz {relB}.",
        "Die Saison-Verlängerung namens Relegation gab es {p} Mal – Ausgang {relB}.",
        "{p} Mal wurde nachgesessen: Relegation, Bilanz {relB}.",
        "Zwischen den Ligen gestanden: {p} Mal Relegation ({relB})."
    ],
    // ---- Rivale: emergent (≥5 gemeinsame Saisons, <50 km) – KEINE erfundene Vorgeschichte ----
    rivale: [
        "Und dann ist da noch {rivale}: {n} gemeinsame Saisons – man kennt sich bestens.",
        "Ein ständiger Begleiter der Vereinsgeschichte: {rivale}, mit dem man schon {n} Spielzeiten die Liga teilte.",
        "Dauerduell in der Nachbarschaft: {n} gemeinsame Saisons mit {rivale}.",
        "Immer wieder derselbe Nachbar: {rivale} – {n} gemeinsame Spielzeiten.",
        "Die Wege kreuzen sich ständig: {rivale} und der Klub standen sich in {n} gemeinsamen Saisons gegenüber.",
        "Nachbarschaftsduell mit Geschichte: {n} Saisons in derselben Liga wie {rivale}.",
        "Der Blick in die Chronik zeigt einen Dauergegner: {rivale}, {n} gemeinsame Spielzeiten.",
        "Aus der Nähe grüßt {rivale} – {n} Mal spielte man schon in derselben Liga.",
        "Derby-Garantie: {rivale} war in {n} Saisons Ligakonkurrent.",
        "Zwei Klubs, eine Region, {n} gemeinsame Spielzeiten: {rivale} ist der vertrauteste Gegner.",
        "Ein Name taucht immer wieder auf: {rivale} – {n} gemeinsame Spielzeiten und kein Ende in Sicht.",
        "Geografie plus Spielplan ergibt: {rivale}. {n} gemeinsame Saisons stehen schon in den Büchern.",
        "Manche Gegner werden zur Gewohnheit: {rivale}, {n} Saisons in derselben Liga.",
        "Kurze Wege, viele Wiedersehen: {rivale} und der Klub teilten sich {n} Spielzeiten die Bühne."
    ]
};

// ============================================================================
// Pokal-Schlagzeilen (Paket 8) – eine Zeile je K.o.-Runde an der auffälligsten
// Partie. Assembler: app/reports.js (_pokalKind/_pokalFeat/_pokalHeadline).
// Diese Bank hat Vorrang vor window.REPORTS; fehlender/leerer Pool fällt auf
// die Liga-Bank zurück (dort gefiltert via _POKAL_TABU).
// Slots: {sieger} {verlierer} (nie deklinieren) · {score} = Ergebnis aus
// Siegersicht INKL. Zusatz ("3:2 n.V.", "5:4 i.E.") · {tore} = dasselbe Spiel
// OHNE Zusatz (bei i.E. der 120-Minuten-Stand) · {heim}/{gast} nur in
// winner-neutralen Halbsätzen (im K.o. gewinnt nicht immer der Gastgeber).
// VERBOTEN: Rundenfortschritt ("nächste Runde", "Achtelfinale", "Weiterkommen") –
// dieselbe Zeile kann im FINALE stehen, wo es keine nächste Runde gibt; reale
// Pokalhistorie/Titelverteidiger; Klassen-Vokabular außerhalb von pokalsensation
// (nur dort ist der Klassensprung durch leagues.level gedeckt).
// Spec: fable-deliverables/paket8-pokal/SPEC.md (+ FABLE-GRUNDREGELN.md)
// ============================================================================
window.REPORTS_POKAL = {

    // ---- Sieger kommt aus einer >=2 Stufen tieferen Liga --------------------
    pokalsensation: [
        "Der Klassenunterschied zählt an diesem Tag nicht: {sieger} schlägt {verlierer}",
        "Von wegen Pflichtaufgabe: {verlierer} scheitert an {sieger}",
        "Die Klasse trennt beide, der Platz nicht – {score} für {sieger}",
        "Zwei Welten treffen aufeinander – und die kleinere gewinnt: {score} für {sieger}",
        "Pokalmärchen in Reinform: {sieger} schaltet {verlierer} aus",
        "Das Kleingedruckte des Pokals: Jeder kann jeden schlagen – {score} für {sieger}",
        "Ein Abend für die Vereinschronik: {sieger} bezwingt {verlierer} mit {score}",
        "Der Favorit kommt, sieht – und verliert: {score} für {sieger}",
        "Pokalbeben! {sieger} stürzt {verlierer} mit {score}",
        "Klassenunterschied? Nicht zu sehen: {sieger} gewinnt {score} gegen {verlierer}",
        "Der Unterklassige lässt den Favoriten stehen: {score} für {sieger}",
        "{verlierer} stolpert über einen Gegner aus tieferer Klasse – {score} für {sieger}",
        "Stoff für Legenden: {sieger} wirft {verlierer} mit {score} raus",
        "Das kaum Denkbare passiert: {sieger} bezwingt {verlierer}",
        "{score}! {sieger} düpiert {verlierer}",
        "Klassentiefer, aber an diesem Tag besser: {sieger} gewinnt {score} gegen {verlierer}",
        "Der Pokal lebt von Tagen wie diesem: {sieger} wirft {verlierer} raus",
        "{verlierer} blamiert sich gegen den Außenseiter – {score} für {sieger}",
        "Riesentöter {sieger}! {verlierer} ist raus",
        "Wer hätte das gedacht? {sieger} schaltet {verlierer} mit {score} aus",
        "Die Pyramide steht kopf: {sieger} schlägt {verlierer} mit {score}",
        "Hackordnung außer Kraft: {sieger} bezwingt {verlierer}",
        "Aus dem Schatten ins Rampenlicht: {sieger} wirft {verlierer} raus",
        "{verlierer} geht als haushoher Favorit ins Spiel – und verliert gegen {sieger}",
        "Unterklassig, unerschrocken, unwiderstehlich: {sieger} schlägt {verlierer}",
        "Das gibt's nur im Pokal: {sieger} bezwingt {verlierer} mit {score}",
        "{sieger} holt sich den großen Skalp: {score} gegen {verlierer}",
        "Pokalwunder perfekt: {verlierer} scheitert an {sieger}",
        "Klassen tiefer, Kopf hoch: {sieger} wirft {verlierer} aus dem Wettbewerb",
        "Kein Respekt vor dem Klassenunterschied: {sieger} gewinnt {score}",
        "Der Favorit am Boden: {score} für {sieger} gegen {verlierer}",
        "Klassenlogik ausgehebelt: {sieger} gewinnt {score} gegen {verlierer}",
        "{sieger} wächst über sich hinaus – {verlierer} ist raus",
        "Die Überraschung des Pokaljahres? {sieger} schlägt {verlierer} mit {score}",
        "Mit dem Mut der Außenseiter: {sieger} stürzt {verlierer}",
        "{verlierer} erlebt ein Waterloo gegen {sieger}",
        "Eine Geschichte, die man sich noch lange erzählt: {sieger} bezwingt {verlierer}",
        "Die Ligapyramide zählt heute nichts: {sieger} schlägt {verlierer}",
        "Großer Tag für {sieger}, bitterer für {verlierer}: {score}",
        "Oben verliert gegen unten: {score} für {sieger}"
    ],

    // ---- Sieger eine Stufe tiefer ODER klarer Stärke-Außenseiter ------------
    ueberraschung: [
        "Favoritensturz im Pokal: {sieger} bezwingt {verlierer} mit {score}",
        "Damit war nicht zu rechnen – {sieger} wirft {verlierer} aus dem Wettbewerb",
        "{sieger} nutzt die Gunst der Stunde und schaltet {verlierer} aus",
        "Papierform ist im Pokal wenig wert – {sieger} gewinnt {score}",
        "Für {verlierer} endet der Pokalweg an {sieger}",
        "Im Pokal zählt nur der Tag, und der gehört {sieger}",
        "Achtung, Stolperstein: {verlierer} bleibt an {sieger} hängen",
        "Der Außenseiter liest das Drehbuch nicht: {score} für {sieger}",
        "Favorit hin, Favorit her – gewonnen hat {sieger}",
        "{verlierer} war gewarnt – geholfen hat es nichts: {score} für {sieger}",
        "Außenseitersieg: {sieger} bezwingt {verlierer} mit {score}",
        "Nicht auf der Rechnung gehabt: {verlierer} scheitert an {sieger}",
        "Überraschung perfekt – {score} für {sieger} gegen {verlierer}",
        "Der Underdog behält die Oberhand: {sieger} schlägt {verlierer}",
        "{sieger} ärgert den Favoriten – und wie: {score}",
        "Favorit ausgeknockt: {sieger} wirft {verlierer} raus",
        "Wer {sieger} abgeschrieben hatte, liegt daneben: {score} gegen {verlierer}",
        "Coup geglückt: {sieger} schaltet {verlierer} aus",
        "Die Rollen waren klar verteilt, das Ergebnis hält sich nicht daran: {score} für {sieger}",
        "Frecher Außenseiter: {sieger} lässt {verlierer} alt aussehen",
        "Kein guter Tag für Favoriten: {verlierer} scheitert an {sieger}",
        "{sieger} zeigt keinen Respekt und gewinnt {score} gegen {verlierer}",
        "Überraschung am Pokaltag: {sieger} setzt sich gegen {verlierer} durch",
        "Der Außenseiter hat das letzte Wort: {score} für {sieger}",
        "Das hatte kaum jemand kommen sehen – {sieger} schlägt {verlierer}",
        "{verlierer} ist raus, {sieger} jubelt – eine echte Überraschung",
        "Umgekehrte Vorzeichen: {sieger} bezwingt den Favoriten {verlierer}",
        "Die Außenseiterrolle steht {sieger} bestens: {score} gegen {verlierer}",
        "Favoritenrolle, adieu: {verlierer} unterliegt {sieger}",
        "Mit Mut zum Erfolg: {sieger} gewinnt {score} gegen {verlierer}",
        "Pokal, wie er sein soll: Außenseiter {sieger} gewinnt {score}",
        "Gegen den Strich gebürstet: {sieger} wirft {verlierer} aus dem Wettbewerb",
        "{verlierer} findet kein Mittel gegen {sieger} – {score}",
        "Aus der Außenseiterrolle zum Sieg: {score} für {sieger}",
        "Favoritensterben im Pokal – diesmal erwischt es {verlierer}",
        "Stolperfalle {sieger}: {verlierer} ist raus",
        "Das Außenseiterstück gelingt: {sieger} bezwingt {verlierer} mit {score}",
        "Die Überraschung heißt {sieger} – {score} gegen {verlierer}",
        "Kein Pokaltag nach Plan für {verlierer}: {score} für {sieger}",
        "Den Favoriten erwischt: {sieger} gewinnt gegen {verlierer}"
    ],

    // ---- Im Elfmeterschießen entschieden ------------------------------------
    elfmeterkrimi: [
        "Nach {tore} vom Punkt entschieden: {sieger} setzt sich gegen {verlierer} durch",
        "120 Minuten reichen nicht: Beim Stand von {tore} muss der Punkt entscheiden, {sieger} jubelt",
        "Bitter für {verlierer}: Nach {tore} ist im Elfmeterschießen Schluss",
        "Nach {tore} übernimmt der Punkt das Kommando – {sieger} behält die Nerven",
        "Elf Meter zwischen Jubel und Tristesse: {sieger} bezwingt {verlierer}",
        "Das grausamste Ende, das der Pokal kennt: {verlierer} scheitert vom Punkt",
        "Lotterie? Von wegen – {sieger} bleibt vom Punkt eiskalt",
        "Die Nacht der langen Nerven endet mit {score} für {sieger}",
        "Für Herzpatienten ungeeignet: {sieger} schlägt {verlierer} mit {score}",
        "Erst {tore}, dann das Duell vom Punkt – am Ende jubelt {sieger}",
        "Im Duell vom Punkt zerplatzt der Pokaltraum von {verlierer}",
        "{tore} nach 120 Minuten – vom Punkt behält {sieger} die Nerven",
        "Nervenschlacht vom Punkt: {sieger} setzt sich gegen {verlierer} durch",
        "Am Ende entscheidet der Punkt – und er entscheidet für {sieger}",
        "{sieger} gewinnt das Duell vom Punkt, für {verlierer} bleibt die Leere",
        "Zittern, zielen, jubeln: {sieger} gewinnt vom Punkt gegen {verlierer}",
        "Kein Sieger nach 120 Minuten, einer nach dem Elfmeterschießen: {sieger}",
        "{score} – {sieger} übersteht den Nervenkrieg gegen {verlierer}",
        "Drama pur: {sieger} schlägt {verlierer} mit {score}",
        "Mehr Spannung geht kaum: {score} für {sieger} gegen {verlierer}",
        "Beim {tore} bleibt es, dann schlägt die Stunde der Schützen – {sieger} jubelt",
        "Der Punkt kennt kein Mitleid: {verlierer} ist raus",
        "Nach {tore} geht es zum Elfmeterpunkt – dort hat {sieger} das bessere Ende",
        "Zwei Stunden reichen nicht, dann entscheiden Sekunden: {sieger} gewinnt vom Punkt",
        "Zweimal 45, zweimal 15, dann elf Meter: {sieger} setzt sich durch",
        "Jubel hier, Tränen dort: {score} für {sieger}",
        "{verlierer} hält 120 Minuten mit und scheitert erst vom Punkt",
        "Ein Pokalkrimi, der erst vom Punkt aufgelöst wird: {sieger} gewinnt",
        "Die Nerven entscheiden: {sieger} bezwingt {verlierer} mit {score}",
        "Unentschieden nach Verlängerung? Nicht im Pokal – {sieger} setzt sich vom Punkt durch",
        "{sieger} trifft vom Punkt besser als {verlierer}",
        "Schicksalsschüsse: {sieger} gewinnt, {verlierer} ist raus",
        "Ein langer Pokaltag endet mit {score} für {sieger}",
        "Punktlandung für {sieger}: {tore} nach 120 Minuten, dann Jubel",
        "{verlierer} scheitert, wo es am meisten wehtut: vom Punkt",
        "Weiße Kreide, starke Nerven: {sieger} schlägt {verlierer} vom Punkt",
        "Alles oder nichts vom Punkt – für {sieger} wird es alles",
        "Showdown vom Punkt: {sieger} behält gegen {verlierer} die Oberhand",
        "{heim} gegen {gast} steht nach 120 Minuten {tore} – vom Punkt gewinnt {sieger}",
        "Nervenstark bis zum letzten Schuss: {sieger} bezwingt {verlierer}"
    ],

    // ---- In der Verlängerung entschieden -------------------------------------
    verlaengerung: [
        "90 Minuten reichen nicht – {sieger} macht es in der Verlängerung klar",
        "Nach 120 Minuten hat {sieger} die Oberhand – {verlierer} ist raus",
        "Die frischeren Beine entscheiden: {score} für {sieger} gegen {verlierer}",
        "Verlängerung im Pokal, Nervenkitzel inklusive: {sieger} bezwingt {verlierer}",
        "{sieger} hat den längeren Atem und schlägt {verlierer} mit {score}",
        "Ein Spiel, das nach 90 Minuten keinen Sieger kennt – am Ende heißt er {sieger}",
        "Als andere längst duschen, fällt hier die Entscheidung – {score} für {sieger}",
        "Wer kann noch laufen? {sieger} kann – und gewinnt {score}",
        "Verlängerung, müde Beine, große Gefühle: {sieger} wirft {verlierer} raus",
        "Nach 120 intensiven Minuten ist der Pokalabend für {verlierer} beendet",
        "Ein Pokalfight über die volle Distanz – das bessere Ende hat {sieger}",
        "Erst in der Verlängerung kippt die Partie – {verlierer} ist draußen",
        "{tore} nach 120 Minuten: {sieger} ringt {verlierer} in der Verlängerung nieder",
        "In der Verlängerung zum {tore} – {sieger} beendet den Pokaltraum von {verlierer}",
        "Nachsitzen im Pokal – und {sieger} besteht die Prüfung",
        "Überstunden lohnen sich: {sieger} schlägt {verlierer} in der Verlängerung",
        "Nach 90 Minuten alles offen, nach 120 jubelt {sieger}",
        "{sieger} beißt sich durch: {score} gegen {verlierer}",
        "Zähe Angelegenheit mit gutem Ende für {sieger}: {score}",
        "Ein Pokalspiel in Überlänge – {sieger} hat das letzte Wort",
        "Die Entscheidung fällt spät, aber sie fällt: {score} für {sieger}",
        "Kraftakt belohnt: {sieger} bezwingt {verlierer} mit {score}",
        "Zwei Stunden Pokal, ein Sieger: {sieger}",
        "Mit letzter Kraft: {sieger} wirft {verlierer} raus, {score}",
        "Die Extrazeit gehört {sieger} – {verlierer} ist ausgeschieden",
        "Kein Elfmeterschießen nötig: {sieger} entscheidet die Verlängerung für sich",
        "Wer länger kann, gewinnt: {score} für {sieger}",
        "120 Minuten, {tore}, ein Sieger: {sieger}",
        "Nach Verlängerung steht es {tore} – {verlierer} ist raus",
        "{sieger} erzwingt die Entscheidung in der Verlängerung",
        "Die Kräfte schwinden, {sieger} bleibt dran – und gewinnt {score}",
        "Verlängerung mit Happy End für {sieger}",
        "Pokal-Marathon: {sieger} kommt als Erster ins Ziel",
        "{verlierer} muss nach 120 Minuten die Segel streichen",
        "Ein Spiel ohne Sieger nach 90 Minuten – mit {sieger} nach 120",
        "{sieger} hat mehr zuzusetzen: {score} gegen {verlierer}",
        "Spät, später, {sieger}: {score} gegen {verlierer}",
        "{heim} gegen {gast} geht in die Verlängerung – dort setzt sich {sieger} durch",
        "Durchgehalten, durchgesetzt: {sieger} schlägt {verlierer} mit {score}",
        "Beim {tore} nach Verlängerung ist der Pokaltag für {verlierer} beendet"
    ],

    // ---- Tordifferenz >= 4 ---------------------------------------------------
    kantersieg: [
        "Schützenfest im Pokal: {sieger} zerlegt {verlierer} mit {score}",
        "{sieger} macht kurzen Prozess: {verlierer} wird mit {score} nach Hause geschickt",
        "Ein Torfestival, ein klarer Sieger: {score} für {sieger}",
        "Für {verlierer} wird der Pokalabend zum Debakel – {score} für {sieger}",
        "Kein Erbarmen: {sieger} schießt {verlierer} mit {score} aus dem Wettbewerb",
        "Die Abwehr von {verlierer} findet nicht statt – {sieger} gewinnt {score}",
        "{verlierer} erwischt einen komplett gebrauchten Tag – {score} für {sieger}",
        "Der Pokal kennt keine Gnade: {sieger} fertigt {verlierer} mit {score} ab",
        "Bitterer Abend für {verlierer}: {sieger} trifft nach Belieben, {score}",
        "Hier läuft für {verlierer} überhaupt nichts zusammen – {score} für {sieger}",
        "{sieger} spielt sich in einen Rausch: {score} gegen {verlierer}",
        "Gnadenlos effizient: {sieger} lässt {verlierer} beim {score} keine Chance",
        "{sieger} nimmt den Pokal ernst und {verlierer} auseinander – {score}",
        "Tor um Tor um Tor: {sieger} fegt {verlierer} mit {score} vom Platz",
        "Für Statistiker ein Fest, für {verlierer} ein Albtraum: {score}",
        "{score}! {sieger} überrollt {verlierer}",
        "Torflut im Pokal: {sieger} schlägt {verlierer} mit {score}",
        "Einbahnstraßenfußball: {sieger} gewinnt {score} gegen {verlierer}",
        "Klatsche für {verlierer}: {score} für {sieger}",
        "{sieger} im Torrausch – {verlierer} ohne Chance, {score}",
        "{sieger} fegt über {verlierer} hinweg: {score}",
        "Die Zähler kommen kaum hinterher: {score} für {sieger}",
        "Offensivgala von {sieger}: {score} gegen {verlierer}",
        "Deklassiert: {score} für {sieger} gegen {verlierer}",
        "Hoch, höher, {sieger}: {score} gegen {verlierer}",
        "Ein Ergebnis wie ein Paukenschlag: {sieger} gewinnt {score}",
        "Kantersieg im Pokal: {sieger} schießt {verlierer} ab",
        "{sieger} lässt {verlierer} keine Luft zum Atmen – {score}",
        "Pokal-Lehrstunde: {sieger} bezwingt {verlierer} mit {score}",
        "{verlierer} erlebt einen Pokaltag zum Abhaken – {score} für {sieger}",
        "Tore satt: {sieger} schlägt {verlierer} mit {score}",
        "{sieger} demonstriert Stärke: {score} gegen {verlierer}",
        "Kein Spiel auf Augenhöhe: {score} für {sieger}",
        "Vorführung statt Pokalkampf: {sieger} gewinnt {score} gegen {verlierer}",
        "{sieger} kennt kein Pardon: {score} gegen {verlierer}",
        "{verlierer} wird regelrecht überrannt – {score} für {sieger}",
        "Alles gelingt, nichts hält: {sieger} gewinnt {score} gegen {verlierer}",
        "Die Deutlichkeit überrascht: {sieger} schlägt {verlierer} mit {score}",
        "Denkwürdige Torausbeute für {sieger}: {score} gegen {verlierer}",
        "Torhagel über {verlierer}: {sieger} siegt {score}"
    ],

    // ---- Tordifferenz 2-3 ----------------------------------------------------
    deutlich: [
        "{sieger} macht es souverän: {score} gegen {verlierer}",
        "Kein Stolperstein: {sieger} setzt sich mit {score} durch",
        "Verdienter Sieg: {sieger} wirft {verlierer} mit {score} raus",
        "Alles im Griff: {sieger} bezwingt {verlierer} mit {score}",
        "Am Ende zu wenig für {verlierer} – {sieger} gewinnt {score}",
        "{sieger} lässt nichts anbrennen und schlägt {verlierer} mit {score}",
        "Klare Sache im Pokal: {score} für {sieger} gegen {verlierer}",
        "{sieger} kontrolliert das Geschehen und gewinnt mit {score}",
        "Ohne große Mühe: {sieger} schaltet {verlierer} beim {score} aus",
        "Souverän statt spektakulär: {sieger} bezwingt {verlierer} mit {score}",
        "Aufgabe gelöst: {sieger} gewinnt {score} gegen {verlierer}",
        "Am Ende fehlen {verlierer} ein paar Prozent – {score} für {sieger}",
        "{sieger} liefert einen abgeklärten Pokalauftritt ab – {score}",
        "Der Unterschied ist an diesem Abend unübersehbar: {score} für {sieger}",
        "{verlierer} bleibt vieles schuldig – {sieger} gewinnt {score}",
        "Keine Sensation, nirgends: {sieger} schlägt {verlierer} mit {score}",
        "Mehr Arbeitssieg als Gala – {sieger} gewinnt verdient mit {score}",
        "Ein Abend nach Maß für {sieger}: {score} gegen {verlierer}",
        "Zwischen beiden liegt an diesem Abend mehr als nur ein Tor – {score} für {sieger}",
        "Solide und verdient: {sieger} gewinnt {score} gegen {verlierer}",
        "{sieger} erledigt die Aufgabe ohne Umwege – {score}",
        "Keine Zweifel am Sieger: {score} für {sieger}",
        "{sieger} setzt sich klar gegen {verlierer} durch",
        "Nüchtern und effektiv: {sieger} schlägt {verlierer} mit {score}",
        "Kein Drama, ein klarer Sieger: {sieger}",
        "Mit Ruhe zum Erfolg: {sieger} bezwingt {verlierer}",
        "{verlierer} kommt nicht heran – {score} für {sieger}",
        "Die bessere Mannschaft gewinnt: {score} für {sieger}",
        "{sieger} bleibt fokussiert und gewinnt {score}",
        "Unaufgeregt zum Sieg: {sieger} schlägt {verlierer} mit {score}",
        "{sieger} gibt den Ton an – {verlierer} ist raus",
        "Deutlich, aber kein Debakel: {score} für {sieger}",
        "{sieger} zieht das Spiel an sich und gewinnt {score}",
        "Ohne Glanz, aber mit Klarheit: {sieger} bezwingt {verlierer}",
        "Kein Zufall: {sieger} gewinnt {score} gegen {verlierer}",
        "Sauberer Pokalauftritt: {sieger} schlägt {verlierer} mit {score}",
        "Da gibt es nichts zu deuteln: {score} für {sieger}",
        "{sieger} hat die Partie im Griff und {verlierer} das Nachsehen – {score}",
        "Klare Verhältnisse: {sieger} wirft {verlierer} raus",
        "Mit Abstand der Bessere: {sieger} gewinnt {score} gegen {verlierer}"
    ],

    // ---- Tordifferenz 1, in regulärer Spielzeit ------------------------------
    knapp: [
        "Hauchdünn im Pokal: {sieger} bezwingt {verlierer} mit {score}",
        "Ein Tor entscheidet – {sieger} wirft {verlierer} raus",
        "Zitterpartie mit gutem Ausgang für {sieger}: {score} gegen {verlierer}",
        "Knapp, aber es zählt: {sieger} setzt sich {score} durch",
        "Bitter für {verlierer}: Ein Treffer macht den Unterschied, {score} für {sieger}",
        "Nervenstark bis zum Abpfiff: {sieger} gewinnt mit {score} gegen {verlierer}",
        "Ein einziges Tor trennt beide: Am Ende jubelt {sieger}",
        "{sieger} macht das Nötigste und gewinnt {score} gegen {verlierer}",
        "So knapp kann Pokal sein: {score} für {sieger}",
        "{verlierer} ist ebenbürtig, aber {sieger} trifft entscheidend – {score}",
        "Enges Duell, klarer Ausgang: {sieger} wirft {verlierer} mit {score} raus",
        "Millimeterarbeit im Pokal: {sieger} gewinnt {score} gegen {verlierer}",
        "Ein Tor Unterschied, ein Abend Unterschied: {sieger} jubelt, {verlierer} nicht",
        "Wer den Pokal liebt, liebt solche Spiele – {sieger} schlägt {verlierer} mit {score}",
        "{verlierer} fehlt am Ende ein einziger Treffer – {score} für {sieger}",
        "Hüben wie drüben alles gegeben, gewonnen hat {sieger}",
        "Kleiner Unterschied, große Wirkung: {verlierer} ist raus",
        "Das Ergebnis lügt nicht, viel gefehlt hat trotzdem nicht: {score} für {sieger}",
        "Auf des Messers Schneide – und {sieger} fällt auf die richtige Seite",
        "{sieger} gewinnt das Duell der feinen Unterschiede mit {score}",
        "Ein Tor Vorsprung reicht: {sieger} schlägt {verlierer} mit {score}",
        "Mit dem kleinstmöglichen Abstand: {score} für {sieger}",
        "Knapp ist auch gewonnen: {sieger} schlägt {verlierer} mit {score}",
        "Um ein Tor: {sieger} setzt sich gegen {verlierer} durch",
        "Hart umkämpft, knapp entschieden: {sieger} gewinnt {score}",
        "Ein Treffer mehr, und {sieger} jubelt",
        "{verlierer} scheitert denkbar knapp an {sieger}",
        "Spannung bis zum Schlusspfiff – {score} für {sieger}",
        "Die Entscheidung hängt an einem Tor – es gehört {sieger}",
        "Eng, enger, Pokal: {sieger} gewinnt {score} gegen {verlierer}",
        "{sieger} zittert sich zum Sieg gegen {verlierer}",
        "Kein Raum für Fehler: {sieger} gewinnt {score}",
        "Knappe Kiste: {sieger} schlägt {verlierer}",
        "{verlierer} bleibt dran, kommt aber nicht heran – {score} für {sieger}",
        "Gerade so: {sieger} bezwingt {verlierer} mit {score}",
        "Das Pendel schlägt knapp zugunsten von {sieger} aus",
        "{sieger} gewinnt ein Pokalspiel mit Herzklopfen: {score}",
        "Knapp vorbei ist auch vorbei – {verlierer} ist raus",
        "Viel Kampf, ein Tor Unterschied: {sieger} gewinnt {score}",
        "Der feine Unterschied heißt {sieger}"
    ]
};


// ============================================================================
// Paket 9 – Historie-Schlagzeilen (Spiel des Tages mit Historien-Anlass)
// ERSTBEFÜLLUNG DURCH OPUS (Claude), NICHT DURCH FABLE (17.10.2026, Nutzerwunsch: Fable kostet
// Extra-Credits). Fable kann die Pools später erweitern/ersetzen – Slots und Regeln bleiben.
// Assembler: app/reports.js _histSignals/_histFill, Auswahl über _REPORT_W.hist*.
// Slots zusätzlich zu {heim}{gast}{sieger}{verlierer}{score}:
//   {von}   erstduell: erste Saison, für die BEIDE Tabellen haben ("1963/64") – „erstmals seit {von}“, nie „überhaupt“
//   {jahre} Jahre seit dem letzten gemeinsamen Ligajahr bzw. seit der letzten Saison in der Liga (>= 10)
//   {seit}  Saison-String dieses letzten Jahres ("1987/88")
//   {n}     wiedersehen/dauerduell: Zahl der gemeinsamen Saisons inkl. der laufenden (>= 25, als „{n}.“)
//           rekordmeister: Titel in dieser Liga (>= 3, nur „{n} Titel“ / „{n} Mal“)
//   {verein} das Team mit der Eigenschaft, {gegner} das andere (nie deklinieren, kein Pronomen)
//   {liga} {jahr}  Ex-Meister: Liga (immer „-liga“, also „der {liga}“) und Saison des jüngsten Titels
//   {hinspiel}     Hinspiel-Ergebnis aus Sicht von {verein} (der es verloren hat), z. B. „1:5“
// Pools: symmetrisch win/draw; mit {verein}: win_v ({verein} gewinnt, {score} aus seiner Sicht),
// win_g ({gegner} gewinnt), draw. Fakten nur aus den Slots – erstduell feuert nur, wenn beide >= 15 erfasste
// Saisons haben; vor 1963 (unter Ebene 4 vor 2001) kennt der Index nichts, daher immer „seit {von}“.
// ============================================================================
window.REPORTS_HIST = {
    wiedersehen: {
        win: [
            "Wiedersehen nach {jahre} Jahren – {sieger} gewinnt {score} gegen {verlierer}",
            "Zuletzt {seit} in einer Liga, jetzt siegt {sieger} {score}",
            "{jahre} Jahre mussten vergehen – dann holt {sieger} gegen {verlierer} die Punkte",
            "Das erste Ligaduell seit {seit} geht an {sieger}",
            "Lang ist's her: {sieger} schlägt {verlierer} {score}",
            "Nach {jahre} Jahren wieder in einer Liga – {verlierer} hat beim {score} das Nachsehen",
            "{sieger} entscheidet das Wiedersehen nach {jahre} Jahren für sich",
            "Erstmals seit {seit} wieder Ligaalltag: {sieger} {score} gegen {verlierer}"
        ],
        draw: [
            "Wiedersehen nach {jahre} Jahren endet {score} – {heim} und {gast} teilen die Punkte",
            "Zuletzt {seit} in einer Liga, und jetzt kein Sieger: {score}",
            "{jahre} Jahre gewartet, kein Sieger: {heim} – {gast} {score}",
            "Das erste Ligaduell seit {seit} bringt ein {score}",
            "Remis zum Wiedersehen: {heim} und {gast} trennen sich {score}"
        ]
    },
    erstduell: {
        win: [
            "Erstmals seit {von} in einer Liga – {sieger} gewinnt {score} gegen {verlierer}",
            "Premiere seit {von}: {sieger} schreibt das erste Kapitel",
            "{sieger} gewinnt das erste Ligaduell seit {von} gegen {verlierer} {score}",
            "Neue Paarung, erster Sieger: {sieger} schlägt {verlierer} {score}",
            "Seit {von} nie in einer Liga – und jetzt geht {verlierer} leer aus",
            "Liga-Premiere seit {von}: {sieger} behält beim {score} die Oberhand",
            "Erstes Ligaduell seit {von}, erster Sieg für {sieger}",
            "Die Premiere geht an {sieger}"
        ],
        draw: [
            "Premiere ohne Sieger: {heim} und {gast} trennen sich {score}",
            "Das erste Ligaduell seit {von} endet {score}",
            "{heim} gegen {gast}, erstmals seit {von} in einer Liga – Punkteteilung",
            "Premiere mit Remis: {score} zwischen {heim} und {gast}",
            "Neue Paarung, kein Sieger: {heim} – {gast} {score}"
        ]
    },
    dauerduell: {
        win: [
            "Zum {n}. Mal in einer Liga – diesmal jubelt {sieger}",
            "Ein Klassiker der Liga: {sieger} schlägt {verlierer} {score}",
            "{n}. gemeinsame Saison, neues Kapitel: {sieger} gewinnt {score}",
            "Man kennt sich seit Jahrzehnten – {sieger} setzt sich {score} durch",
            "Altbekanntes Duell: {sieger} behält gegen {verlierer} die Oberhand",
            "Dauerbrenner der Liga: {verlierer} unterliegt {sieger} beim {score}",
            "In der {n}. gemeinsamen Saison holt {sieger} die Punkte",
            "Wieder einmal {sieger} gegen {verlierer} – diesmal {score}"
        ],
        draw: [
            "Zum {n}. Mal in einer Liga – und diesmal kein Sieger: {score}",
            "Altbekanntes Duell, geteilte Punkte: {heim} – {gast} {score}",
            "{n}. gemeinsame Saison, ein weiteres Remis: {score}",
            "Man kennt sich zu gut: {heim} und {gast} trennen sich {score}",
            "Dauerbrenner ohne Sieger – {score} zwischen {heim} und {gast}"
        ]
    },
    rueckkehr: {
        win_v: [
            "Rückkehrer {verein}, nach {jahre} Jahren wieder da, gewinnt {score} gegen {gegner}",
            "{verein} zurück in der Liga, erstmals seit {seit} – und ein Sieg gegen {gegner}",
            "Nach {jahre} Jahren Abwesenheit: {verein} schlägt {gegner} {score}",
            "{verein} feiert die Rückkehr mit einem {score} gegen {gegner}",
            "Zuletzt {seit} in dieser Liga – jetzt gewinnt {verein} {score}",
            "Lange weg, jetzt da: {verein} schlägt {gegner} {score}"
        ],
        win_g: [
            "{gegner} bremst Rückkehrer {verein} beim {score}",
            "Kein Geschenk zur Rückkehr: {verein} unterliegt {gegner}",
            "Nach {jahre} Jahren zurück – und {gegner} zeigt {verein} die Härte der Liga",
            "{gegner} gewinnt {score} gegen den Rückkehrer {verein}",
            "Zuletzt {seit} hier, jetzt Lehrgeld: {verein} verliert gegen {gegner}",
            "Die Liga hat {verein} wieder – {gegner} holt die Punkte"
        ],
        draw: [
            "Rückkehrer {verein} holt einen Punkt gegen {gegner}: {score}",
            "Nach {jahre} Jahren zurück, {score} gegen {gegner}",
            "{verein}, erstmals seit {seit} wieder hier, trennt sich {score} von {gegner}",
            "Punkteteilung zwischen {gegner} und Rückkehrer {verein}",
            "Remis für den Rückkehrer: {verein} und {gegner} trennen sich {score}"
        ]
    },
    exmeister: {
        win_v: [
            "Ex-Meister {verein} ({liga}, {jahr}) gewinnt {score} gegen {gegner}",
            "Einst Meister der {liga}, heute Sieger gegen {gegner}: {verein} {score}",
            "Der Meister der {liga} von {jahr} schlägt {gegner} {score}",
            "Titelträger von {jahr} siegt: {verein} gewinnt {score}",
            "{verein}, {jahr} Meister der {liga}, behält gegen {gegner} die Oberhand",
            "Großer Name, drei Punkte: {verein} besiegt {gegner} {score}"
        ],
        win_g: [
            "{gegner} schlägt Ex-Meister {verein} {score}",
            "Der Meister der {liga} von {jahr} geht beim {score} gegen {gegner} unter",
            "Der Titel von {jahr} zählt nicht: {gegner} schlägt {verein} {score}",
            "Einst Meister der {liga}, heute geschlagen: {verein} unterliegt {gegner}",
            "{gegner} feiert gegen den Ex-Meister {verein} einen {score}-Sieg",
            "Großer Name reicht nicht – {verein} unterliegt {gegner}"
        ],
        draw: [
            "Ex-Meister {verein} kommt gegen {gegner} nicht über ein {score} hinaus",
            "Punkteteilung: {gegner} trotzt dem Meister der {liga} von {jahr}",
            "{verein}, einst Meister der {liga}, spielt {score} gegen {gegner}",
            "Remis zwischen {gegner} und dem Ex-Meister {verein}",
            "Kein Sieger beim {score} – der Titelträger von {jahr} muss sich mit einem Punkt begnügen"
        ]
    },
    rekordmeister: {
        win_v: [
            "Rekordmeister {verein} gewinnt {score} gegen {gegner}",
            "{n} Titel im Rücken, drei Punkte dazu: {verein} schlägt {gegner} {score}",
            "Der Rekordmeister liefert: {verein} {score} gegen {gegner}",
            "{verein} wird der Rolle als Rekordmeister gerecht – {score}",
            "Kein Ausrutscher für den Rekordmeister: {verein} besiegt {gegner}",
            "{verein}, {n} Mal Meister dieser Liga, siegt {score}"
        ],
        win_g: [
            "{gegner} ärgert den Rekordmeister: {score} gegen {verein}",
            "Rekordmeister {verein} geht beim {score} gegen {gegner} leer aus",
            "{n} Titel helfen nicht: {gegner} schlägt {verein} {score}",
            "Coup gegen den Rekordmeister – {gegner} gewinnt {score}",
            "{gegner} besiegt den Rekordmeister {verein}",
            "Der Rekordmeister strauchelt: {verein} unterliegt {gegner}"
        ],
        draw: [
            "Rekordmeister {verein} muss sich mit einem {score} begnügen",
            "{gegner} trotzt dem Rekordmeister ein {score} ab",
            "Punkteteilung zwischen {gegner} und dem Rekordmeister {verein}",
            "{verein}, {n} Mal Meister dieser Liga, spielt {score} gegen {gegner}",
            "Remis gegen den Rekordmeister – {gegner} holt einen Punkt gegen {verein}"
        ]
    },
    revanche: {
        win_v: [
            "Revanche geglückt: {verein} schlägt {gegner} {score} – im Hinspiel hieß es {hinspiel}",
            "Das {hinspiel} ist gerächt – {verein} gewinnt {score}",
            "{verein} zahlt das {hinspiel} aus dem Hinspiel zurück",
            "Wiedergutmachung: Nach dem {hinspiel} siegt {verein} gegen {gegner} {score}",
            "Die Antwort auf das {hinspiel}: {verein} {score} gegen {gegner}",
            "{verein} nimmt Revanche für das Hinspiel – {score}"
        ],
        win_g: [
            "Keine Revanche: {gegner} schlägt {verein} erneut, diesmal {score}",
            "Nach dem {hinspiel} im Hinspiel wieder nichts: {verein} verliert gegen {gegner}",
            "{gegner} hat erneut die Oberhand – {verein} wartet weiter auf die Revanche",
            "Doppelt bitter für {verein}: nach dem {hinspiel} nun ein {score} für {gegner}",
            "{gegner} gewinnt beide Saisonduelle: {score} gegen {verein}",
            "Revanche verpasst – {gegner} gewinnt auch das Rückspiel"
        ],
        draw: [
            "Halbe Revanche: {verein} holt nach dem {hinspiel} ein {score} gegen {gegner}",
            "Nach dem {hinspiel} im Hinspiel diesmal ein Remis: {score}",
            "{verein} punktet nach dem {hinspiel} wenigstens einmal gegen {gegner}",
            "Kein Sieger im Rückspiel: {verein} und {gegner} trennen sich {score}",
            "Revanche nur zur Hälfte: {score} nach dem {hinspiel}"
        ]
    }
};

// Vorschau-Anrisse (vor dem Spiel, nur {heim}/{gast} + Historien-Slots, kein Ergebnis)
window.REPORTS_HIST_PREVIEW = {
    wiedersehen: [
        "Erstes Ligaduell seit {seit}: {heim} empfängt {gast}",
        "Nach {jahre} Jahren wieder in einer Liga – {heim} gegen {gast}",
        "Lange nicht gesehen: {heim} und {gast} treffen nach {jahre} Jahren aufeinander",
        "Wiedersehen nach {jahre} Jahren – zuletzt standen beide {seit} in einer Liga",
        "{jahre} Jahre Pause sind vorbei: {heim} gegen {gast}",
        "Zuletzt {seit} gemeinsam in einer Liga – jetzt wieder {heim} gegen {gast}"
    ],
    erstduell: [
        "Premiere: {heim} und {gast} erstmals seit {von} in einer Liga",
        "Seit {von} nie in derselben Liga: {heim} gegen {gast}",
        "Neue Paarung im Ligaalltag – {heim} empfängt {gast}",
        "Liga-Premiere seit {von} zwischen {heim} und {gast}",
        "Erstmals seit {von} in derselben Liga: {heim} gegen {gast}",
        "Erstes Kapitel einer neuen Paarung: {heim} – {gast}"
    ],
    dauerduell: [
        "Zum {n}. Mal in einer Liga: {heim} gegen {gast}",
        "Ein Dauerbrenner: {heim} und {gast} bestreiten ihre {n}. gemeinsame Saison",
        "Man kennt sich seit Jahrzehnten – {heim} empfängt {gast}",
        "Altbekannte Paarung, {n}. gemeinsame Saison: {heim} gegen {gast}",
        "{heim} gegen {gast} – ein Klassiker, zum {n}. Mal in einer Liga",
        "Wieder einmal {heim} gegen {gast}, zum {n}. Mal in einer Liga"
    ],
    rueckkehr: [
        "Rückkehrer {verein}, erstmals seit {seit} wieder in dieser Liga, trifft auf {gegner}",
        "{verein} ist nach {jahre} Jahren zurück – nächster Prüfstein: {gegner}",
        "Nach {jahre} Jahren wieder da: {verein} gegen {gegner}",
        "Die Liga hat {verein} wieder – {gegner} wartet",
        "{verein} zurück nach {jahre} Jahren: Wie schlägt sich der Rückkehrer gegen {gegner}?",
        "Zuletzt {seit} hier: {verein} misst sich mit {gegner}"
    ],
    exmeister: [
        "{verein}, {jahr} Meister der {liga}, trifft auf {gegner}",
        "Einst Meister der {liga}: {verein} gegen {gegner}",
        "Großer Name in dieser Liga: {verein} (Meister der {liga} {jahr}) gegen {gegner}",
        "Titelträger von {jahr}: {verein} trifft auf {gegner}",
        "{gegner} bekommt es mit einem Ex-Meister der {liga} zu tun: {verein}",
        "Meister der {liga} von {jahr} – heute geht es für {verein} gegen {gegner}"
    ],
    rekordmeister: [
        "Rekordmeister {verein} ({n} Titel) trifft auf {gegner}",
        "{gegner} gegen den Rekordmeister: {verein} hat {n} Titel in dieser Liga",
        "Der Rekordmeister ist gefordert: {verein} gegen {gegner}",
        "{n} Mal Meister dieser Liga – {verein} trifft auf {gegner}",
        "Bühne für den Rekordmeister: {verein} gegen {gegner}",
        "{gegner} fordert den Rekordmeister {verein}"
    ],
    revanche: [
        "Revanche für das {hinspiel}? {verein} trifft wieder auf {gegner}",
        "Im Hinspiel hieß es {hinspiel} – {verein} sinnt gegen {gegner} auf Wiedergutmachung",
        "Rückspiel nach dem {hinspiel}: {verein} gegen {gegner}",
        "{verein} hat das {hinspiel} nicht vergessen – jetzt wartet {gegner}",
        "Rechnung offen: {verein} will das {hinspiel} gegen {gegner} vergessen machen",
        "Nach dem {hinspiel} im Hinspiel: Gelingt {verein} die Revanche gegen {gegner}?"
    ]
};

// ============================================================================
// Pokal-Anlässe, die die Liga nicht kennt oder anders formuliert (31.12.2026, Texte: Opus). Assembler: app/reports.js _cupText.
// vor = Vorschau, win / win_v ({verein} gewinnt) / win_g ({gegner} gewinnt). Derby, Tradition, Spitzenspiel und Form kommen aus
// REPORTS_PREVIEW / REPORTS_CONTEXT (Liga-Vokabular ausgefiltert). {seit} = letzte GEMEINSAME LIGASAISON – nie behaupten, es habe
// seitdem kein Duell gegeben (Pokalspiele von früher sind nicht alle bekannt). klasse: {verein} = der Tiefere, {gegner} = der Höhere.
// ============================================================================
window.REPORTS_CUP = {
    // ohne besonderen Anlass, nur Vorschau: endspiel = Finale, staerkste = die Paarung mit der höchsten Gesamtstärke der Runde
    endspiel: { vor: [
        "Ein Spiel noch, dann steht der Pokalsieger fest: {heim} gegen {gast}",
        "Zwei sind übrig: {heim} und {gast} spielen um den Pokal",
        "{heim} oder {gast} – einer nimmt den Pokal mit nach Hause",
        "Alles auf ein Spiel: {heim} gegen {gast}"
    ] },
    staerkste: { vor: [
        "Auf dem Papier das stärkste Duell der Runde: {heim} gegen {gast}",
        "Mehr Qualität bietet diese Runde nirgends: {heim} gegen {gast}",
        "Hier treffen zwei der Stärkeren im Feld aufeinander: {heim} und {gast}",
        "Einer muss gehen, obwohl beide weit kommen könnten: {heim} oder {gast}"
    ] },
    wiedersehen: {
        vor: [
            "Zuletzt {seit} in einer Liga, jetzt im Pokal: {heim} gegen {gast}",
            "Nachbarn mit Vergangenheit: {heim} und {gast} spielten zuletzt {seit} in derselben Liga",
            "{jahre} Jahre nach der letzten gemeinsamen Ligasaison: {heim} empfängt {gast}",
            "Der Pokal bringt sie zusammen: {heim} und {gast}, zuletzt {seit} Ligakonkurrenten"
        ],
        win: [
            "Zuletzt {seit} in einer Liga, jetzt im Pokal: {sieger} schlägt {verlierer} {score}",
            "{jahre} Jahre nach der letzten gemeinsamen Ligasaison jubelt {sieger}: {score}",
            "Nachbarn mit Vergangenheit – das Pokalduell geht an {sieger}: {score}",
            "Alte Ligakonkurrenten von {seit}, neuer Sieger im Pokal: {sieger} ({score})"
        ]
    },
    klasse: {
        vor: [
            "{n} Klassen Unterschied: {verein} fordert {gegner}",
            "David gegen Goliath: {verein} trifft auf {gegner}",
            "{verein} träumt von der Sensation gegen {gegner}",
            "Das Spiel des Jahres für {verein}: Es geht gegen {gegner}",
            "Pflichtaufgabe für {gegner}? {verein} hat etwas dagegen",
            "Genau dafür gibt es den Pokal: {verein} gegen {gegner}"
        ],
        win_v: [
            "{n} Klassen tiefer und trotzdem Sieger: {verein} schlägt {gegner} {score}"
        ],
        win_g: [
            "Keine Sensation: {gegner} gewinnt {score} gegen {verein}",
            "{gegner} löst die Pflichtaufgabe bei {n} Klassen Unterschied: {score} gegen {verein}",
            "Goliath behält die Oberhand: {gegner} schlägt {verein} {score}",
            "Der Traum von {verein} endet: {score} für {gegner}"
        ]
    },
    erstligaduell: {
        vor: [
            "Erstligafußball im Pokal: {heim} gegen {gast}",
            "Das Los will es so: {heim} und {gast} treffen im Pokal aufeinander",
            "Kein leichtes Los für beide: {heim} empfängt {gast}",
            "Zwei Bundesligisten, ein Sieger gesucht: {heim} gegen {gast}"
        ],
        win: [
            "Kein leichtes Los, aber gelöst: {sieger} bezwingt {verlierer} mit {score}",
            "Zwei Bundesligisten, ein Sieger: {sieger} schlägt {verlierer} {score}",
            "{sieger} gewinnt unter Erstligisten {score}, {verlierer} hat das Nachsehen",
            "Duell auf Augenhöhe, Sieger {sieger}: {score} gegen {verlierer}"
        ]
    },
    titelverteidiger: {
        vor: [
            "Der Titelverteidiger ist gefordert: {verein} gegen {gegner}",
            "{gegner} will den Titelverteidiger stürzen: Es geht gegen {verein}",
            "Pokalsieger {verein} trifft auf {gegner}",
            "Der Gejagte heißt {verein}: Diesmal versucht es {gegner}"
        ],
        win_v: [
            "Der Titelverteidiger gibt sich keine Blöße: {verein} schlägt {gegner} {score}",
            "Auf den Pokalsieger ist Verlass: {verein} gewinnt {score} gegen {gegner}",
            "Pokalsieger {verein} lässt sich nicht stürzen: {score} gegen {gegner}"
        ],
        win_g: [
            "Der Titelverteidiger ist geschlagen: {gegner} schlägt {verein} {score}",
            "{gegner} stürzt den Pokalsieger {verein}: {score}",
            "Es wird einen neuen Pokalsieger geben: {verein} scheitert an {gegner} ({score})"
        ]
    },
    exmeister: {
        vor: [
            "{verein}, {jahr} Meister der {liga}, trifft auf {gegner}",
            "Einst Meister der {liga}: {verein} gegen {gegner}",
            "{gegner} bekommt es mit dem Meister der {liga} von {jahr} zu tun: {verein}",
            "Großer Name im Pokal: {verein}, Meister der {liga} {jahr}, gegen {gegner}"
        ],
        win_v: [
            "Ex-Meister {verein} ({liga}, {jahr}) schlägt {gegner} {score}",
            "Einst Meister der {liga}, heute Sieger im Pokal: {verein} schlägt {gegner} {score}",
            "Der alte Name zieht noch: {verein} gewinnt {score} gegen {gegner}"
        ],
        win_g: [
            "{gegner} bezwingt Ex-Meister {verein}: {score}",
            "Der Titel von {jahr} hilft nicht: {verein} scheitert an {gegner} ({score})",
            "Einst Meister der {liga}, jetzt geschlagen: {verein} unterliegt {gegner} {score}"
        ]
    }
};
