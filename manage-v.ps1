param (
    [Parameter(Mandatory=$false)] [string]$NewVersion,
    [Parameter(Mandatory=$false)] [string]$CommitMsg,
    [Parameter(Mandatory=$false)] [string]$ChangelogPoints = "",
    [switch]$BuildOnly,
    [switch]$SkipThemeCheck
)

if (-not $BuildOnly -and (-not $NewVersion -or -not $CommitMsg)) {
    Write-Error "NewVersion und CommitMsg sind Pflicht (ausser bei -BuildOnly)."; return
}
# Der Commit heisst "v$NewVersion - $CommitMsg". Beginnt CommitMsg selbst schon mit einer Versionsnummer,
# wird sie entfernt, sonst "v0.8.223 - v0.8.223 - ..." (passiert bei v0.8.222 und v0.8.223).
# Gedankenstrich ueber [char]0x2013 (reines ASCII im Skript, unabhaengig von der Kodierung, die powershell.exe annimmt).
$vorVersion = '^\s*v?\d+\.\d+\.\d+\s*[-' + [char]0x2013 + ':]?\s*'
if ($CommitMsg -match $vorVersion) {
    $CommitMsg = $CommitMsg -replace $vorVersion, ''
    Write-Host "CommitMsg: fuehrende Versionsnummer entfernt -> '$CommitMsg'" -ForegroundColor Yellow
}

# 0. Theme-Farben automatisch normalisieren: hartkodierte Neutralfarben -> CSS-Variablen.
#    Verhindert ein kaputtes Light-Theme, OHNE den Build scheitern zu lassen.
if (-not $SkipThemeCheck) {
    node tools/check_theme_colors.cjs --fix
}

# 0. Wachposten: ist die Versionsnummer schon vergeben?
# Am 30. und 31.08.2026 haben zwei parallel laufende Sitzungen je zweimal dieselbe Nummer benutzt.
# Folgen jedes Mal: der zweite Lauf loeschte den Snapshot des ersten als "alte Version", und im
# Changelog standen zwei verschiedene Bloecke unter derselben Nummer. Der Blick in den Log kostet
# nichts und macht genau diesen Fehler unmoeglich - auch dann, wenn der Mensch am Ende der Kette
# gerade an etwas anderes denkt.
if (-not $BuildOnly) {
    $Dup = git log --oneline --all | Select-String -SimpleMatch "v$NewVersion -"
    if ($Dup) {
        Write-Host "ABBRUCH: v$NewVersion ist bereits vergeben:" -ForegroundColor Red
        $Dup | ForEach-Object { Write-Host "   $_" -ForegroundColor Red }
        Write-Host "Bitte die naechste freie Nummer verwenden." -ForegroundColor Yellow
        return
    }
}

# 1. Aktuellste bundesliga-v*.html finden
$OldFile = Get-ChildItem bundesliga-v*.html | Sort-Object LastWriteTime -Descending | Select-Object -First 1

if ($BuildOnly) {
    Write-Host "BuildOnly-Modus: nur index.html wird neu gebaut, kein Commit." -ForegroundColor Yellow
} else {
    $NewFileName = "bundesliga-v$NewVersion.html"
    if (-not $OldFile) { Write-Error "Keine bundesliga-v*.html gefunden!"; return }
    Write-Host "Upgrade: $($OldFile.Name) -> $NewFileName" -ForegroundColor Cyan
}

# 2. Monolith aus template.html erstellen und JS-Dateien inlinieren
$Content = Get-Content template.html -Raw -Encoding UTF8

$JsFiles = @("app/lzstring.min.js", "app/idb_store.js", "game_data.js", "app/history_data.js", "app/aufstieg_data.js", "app/europa_data.js", "app/einzelspiele_data.js", "app/pokal_hist_data.js", "app/amateur_dm_data.js", "app/liga_chronik_data.js", "app/kalender_data.js", "app/history_ext.js", "app/hist_ext.js", "data_reports.js", "game_engine.js", "app/save_worker.js", "app/dfb_logo.js", "app/core.js", "app/action.js", "app/conference.js", "app/pokal.js", "app/pokal_hist.js", "app/amateur_dm.js", "app/liga_chronik.js", "app/saisonwechsel.js", "app/amateurpokal.js", "app/aufstieg.js", "app/pyramide.js", "app/stil_modus.js", "app/nav_stil.js", "app/league.js", "app/livetable.js", "app/reports.js", "app/records.js", "app/modal.js", "app/save_manager.js", "app/map_data.js", "app/map_regions.js", "app/map_admin.js", "app/map.js", "app/map_saison.js", "app/pulltorefresh.js", "app/nav_verlauf.js", "app/kalender.js")
foreach ($js in $JsFiles) {
    if (Test-Path $js) {
        $JsContent = Get-Content $js -Raw -Encoding UTF8
        $Content = $Content.Replace("<script src=`"$js`"></script>", "<script>`n$JsContent`n</script>")   # woertlich: -replace deutet Dollar-Zeichen im JS als Platzhalter (v0.8.259 kaputt)
        Write-Host "Inliniert: $js" -ForegroundColor DarkCyan
    }
}

# 2a. Liga-, Verbands- und Pokalwappen (app/core.js LOGO_DATEN): alle Dateien des Ordners eintragen, 2b bettet die Pfade ein
$LogoDir = (Get-ChildItem Wappen -Directory | Where-Object { $_.Name -like 'Ligen*' } | Select-Object -First 1).Name
$LogoEintraege = @(Get-ChildItem "Wappen/$LogoDir" -File -Filter *.png | Sort-Object Name | ForEach-Object { '"' + $_.Name + '":"Wappen/' + $LogoDir + '/' + $_.Name + '"' })
if (-not $Content.Contains('const LOGO_DATEN = {};')) { Write-Error "LOGO_DATEN in app/core.js nicht gefunden - Ligawappen waeren nicht eingebettet"; exit 1 }
$Content = $Content.Replace('const LOGO_DATEN = {};', 'const LOGO_DATEN = {' + ($LogoEintraege -join ',') + '};')
Write-Host "Liga-/Verbandswappen eingetragen: $($LogoEintraege.Count)" -ForegroundColor DarkCyan

# 2b. Wappen-Pfade in Base64 einbetten (Monolith bleibt standalone)
$WappenPaths = [regex]::Matches($Content, '"(Wappen/[^"]+\.(png|svg|jpg|jpeg))"') |
    ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
# PNG verlustfrei als WebP einbetten (27.12.2026: Download 33,9 -> 12,9 MB). Die PNG in Wappen/ bleiben die Quelle.
# tools/wappen_webp.py wandelt in einen Zwischenspeicher (Name = MD5 der PNG) und prueft jedes Bild Pixel fuer Pixel.
# Fehlt dort eines (kein Python/Pillow, ungleich, nicht kleiner), wird wie frueher die PNG eingebettet.
$WebpDir = Join-Path ([System.IO.Path]::GetTempPath()) 'ba_wappen_webp_v1'
$WebpListe = Join-Path ([System.IO.Path]::GetTempPath()) ("ba_wappen_liste_{0}.txt" -f $PID)
# DFB-Pokal-Logo steckt schon als Base64 in app/dfb_logo.js: als Datei ablegen und mitwandeln
$PokalPng = Join-Path ([System.IO.Path]::GetTempPath()) ("ba_pokal_{0}.png" -f $PID)
$PokalTreffer = [regex]::Match($Content, "DFB_POKAL_BASE64 = '(data:image/png;base64,([A-Za-z0-9+/=]+))'")
if ($PokalTreffer.Success) { [System.IO.File]::WriteAllBytes($PokalPng, [Convert]::FromBase64String($PokalTreffer.Groups[2].Value)) }
[System.IO.File]::WriteAllLines($WebpListe, [string[]]@(@($WappenPaths) + $PokalPng | Where-Object { $_ -like '*.png' -and (Test-Path $_) }))
try { python tools/wappen_webp.py $WebpListe $WebpDir } catch { Write-Host "WebP: Python nicht aufrufbar" -ForegroundColor Yellow }
Remove-Item $WebpListe -Force -ErrorAction SilentlyContinue
$Md5 = [System.Security.Cryptography.MD5]::Create(); $AlsWebp = 0; $AlsPng = 0
if ($PokalTreffer.Success) {
    $webp = Join-Path $WebpDir ([BitConverter]::ToString($Md5.ComputeHash([System.IO.File]::ReadAllBytes($PokalPng))).Replace('-', '').ToLower() + '.webp')
    if (Test-Path $webp) { $Content = $Content.Replace($PokalTreffer.Groups[1].Value, 'data:image/webp;base64,' + [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($webp))) }
    Remove-Item $PokalPng -Force -ErrorAction SilentlyContinue
}
foreach ($wpath in $WappenPaths) {
    if (Test-Path $wpath) {
        $bytes = [System.IO.File]::ReadAllBytes((Resolve-Path $wpath))
        $b64   = [Convert]::ToBase64String($bytes)
        $ext   = [System.IO.Path]::GetExtension($wpath).TrimStart('.').ToLower()
        $mime  = if ($ext -eq 'svg') { 'image/svg+xml' } elseif ($ext -eq 'jpg' -or $ext -eq 'jpeg') { 'image/jpeg' } else { "image/$ext" }
        if ($ext -eq 'png') {
            $webp = Join-Path $WebpDir ([BitConverter]::ToString($Md5.ComputeHash($bytes)).Replace('-', '').ToLower() + '.webp')
            if (Test-Path $webp) { $b64 = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($webp)); $mime = 'image/webp'; $AlsWebp++ } else { $AlsPng++ }
        }
        $Content = $Content.Replace('"' + $wpath + '"', '"data:' + $mime + ';base64,' + $b64 + '"')
    }
}
Write-Host "Wappen eingebettet: $($WappenPaths.Count) Dateien ($AlsWebp WebP, $AlsPng PNG)" -ForegroundColor DarkCyan
if ($AlsPng -gt 20) { Write-Host "HINWEIS: $AlsPng Wappen als PNG eingebettet - Monolith bis 28 MB groesser. Ursache: Meldung von tools/wappen_webp.py oben." -ForegroundColor Yellow }

# 3. Versionsnummer + Titel patchen (nur bei echtem Release)
if (-not $BuildOnly) {
$Content = $Content -replace "const VERSION = ['\`"][^'\`"]*['\`"];", "const VERSION = '$NewVersion';"
# nur der ERSTE <title> (Seitentitel): app/league.js hat eigene <title> als Hinweistexte im Platzierungsdiagramm (Befund 27.12.2026)
$Content = [regex]::new('<title>[^<]*</title>').Replace($Content, "<title>Bundesliga Mobile v$NewVersion</title>", 1)
}

# 4. Changelog patchen (nur bei echtem Release)
if (-not $BuildOnly -and $ChangelogPoints -ne "") {
    $Date = Get-Date -Format "dd.MM.yyyy"
    $BulletLines = $ChangelogPoints -split ";" | ForEach-Object {
        "                            <div>&#8226; $_</div>"
    }
    $BulletsJoined = $BulletLines -join "`r`n"
    $NewEntry = "<!-- CHANGELOG -->`r`n                            <div class=`"font-bold text-green-400`">v$NewVersion (aktuell) - $Date</div>`r`n$BulletsJoined"
    $OldPattern = '<div class="font-bold text-green-400">(v[\d.]+\s+\(aktuell\)[^<]*)</div>'
    while ($true) {
        $m = [regex]::Match($Content, $OldPattern)
        if (-not $m.Success) { break }
        $inner = $m.Groups[1].Value -replace ' \(aktuell\)', ''
        $Content = $Content.Substring(0, $m.Index) + '<div class="font-bold text-slate-400">' + $inner + '</div>' + $Content.Substring($m.Index + $m.Length)
    }
    $Content = $Content -replace '<!-- CHANGELOG -->', $NewEntry
}

# 5. Monolith schreiben
function Write-FileRobust($Path, $Text) {
    $bytes = [System.Text.UTF8Encoding]::new($false).GetBytes($Text)
    $fs = New-Object System.IO.FileStream($Path, [System.IO.FileMode]::Create, [System.IO.FileAccess]::Write, [System.IO.FileShare]::ReadWrite)
    $fs.Write($bytes, 0, $bytes.Length); $fs.Flush(); $fs.Close()
}
# Sperre: erst pruefen, dann schreiben. v0.8.259 ging mit kaputtem Skript live, weil erst nach dem Push geprueft wurde.
$PruefDatei = [System.IO.Path]::GetTempFileName()
$PruefOk = $false
try {
    Write-FileRobust $PruefDatei $Content
    node tools/build_check.cjs $PruefDatei
    $PruefOk = $? -and ($LASTEXITCODE -eq 0)
} catch { Write-Host $_ -ForegroundColor Red } finally { Remove-Item $PruefDatei -Force -ErrorAction SilentlyContinue }
if (-not $PruefOk) {
    Write-Host "ABBRUCH: nichts gebaut, nichts committet, Versionsnummer bleibt frei." -ForegroundColor Red
    exit 1
}
if (-not $BuildOnly) { Write-FileRobust $NewFileName $Content }
Write-FileRobust index.html $Content
if ($BuildOnly) {
    Write-Host "index.html neu gebaut (BuildOnly, kein Commit)" -ForegroundColor Yellow
} else {
    Write-Host "Monolith -> $NewFileName + index.html (GitHub Pages)" -ForegroundColor Cyan
}

# 5b. template.html: Versionsnummer aktualisieren (nur bei echtem Release)
if (-not $BuildOnly) {
$TplContent = Get-Content template.html -Raw -Encoding UTF8
$TplContent = $TplContent -replace "const VERSION = ['\`"][^'\`"]*['\`"];", "const VERSION = '$NewVersion';"
$TplContent = $TplContent -replace '<title>[^<]*</title>', "<title>Bundesliga Mobile v$NewVersion</title>"
Write-FileRobust template.html $TplContent
Write-Host "template.html Versionsnummer aktualisiert" -ForegroundColor Cyan
}

# 5c. app/modal.js: Changelog-Quelldatei patchen (nur bei echtem Release)
if (-not $BuildOnly -and $ChangelogPoints -ne "") {
    $ModalContent = Get-Content "app/modal.js" -Raw -Encoding UTF8
    $BulletLinesModal = $ChangelogPoints -split ";" | ForEach-Object {
        "                    <div>&#8226; $_</div>"
    }
    $BulletsJoinedModal = $BulletLinesModal -join "`r`n"
    $NewEntryModal = "<!-- CHANGELOG -->`r`n                    <div class=`"font-bold text-green-400`">v$NewVersion (aktuell) - $Date</div>`r`n$BulletsJoinedModal"
    $OldPatternModal = '<div class="font-bold text-green-400">(v[\d.]+\s+\(aktuell\)[^<]*)</div>'
    while ($true) {
        $m3 = [regex]::Match($ModalContent, $OldPatternModal)
        if (-not $m3.Success) { break }
        $inner3 = $m3.Groups[1].Value -replace ' \(aktuell\)', ''
        $ModalContent = $ModalContent.Substring(0, $m3.Index) + '<div class="font-bold text-slate-400">' + $inner3 + '</div>' + $ModalContent.Substring($m3.Index + $m3.Length)
    }
    $ModalContent = $ModalContent -replace '<!-- CHANGELOG -->', $NewEntryModal
    Write-FileRobust "app/modal.js" $ModalContent
    Write-Host "app/modal.js Changelog aktualisiert" -ForegroundColor Cyan
}

# 5d. CHANGELOG.md aktualisieren (nur bei echtem Release)
if (-not $BuildOnly -and $ChangelogPoints -ne "" -and (Test-Path "CHANGELOG.md")) {
    $CLBullets = ($ChangelogPoints -split ";") -join "`n- "
    $CLEntry = "## v$NewVersion ($Date)`n- $CLBullets`n`n"
    $CLContent = Get-Content CHANGELOG.md -Raw -Encoding UTF8
    ($CLEntry + $CLContent) | Set-Content CHANGELOG.md -Encoding UTF8
}

# 6+7. Archivieren + Git (nur bei echtem Release)
if (-not $BuildOnly) {
    # Kein archive/ mehr, aber auch nicht nur EINE Datei: die letzten $KeepVersions Snapshots
    # bleiben liegen (den gerade gebauten mitgezaehlt), aeltere werden geloescht.
    # Grund fuer die Erweiterung von 1 auf 3: am 30.08.2026 haben zwei Sitzungen parallel dieselbe
    # Versionsnummer vergeben. Der zweite Lauf loeschte den Snapshot des ersten als "alte Version" -
    # danach lag GAR KEINE lauffaehige Datei mehr im Projekt, und der naechste Build waere an
    # "Keine bundesliga-v*.html gefunden!" abgebrochen. Mit drei Staenden ist ein Rueckgriff immer da.
    # Kosten: ein Monolith ist ~44 MB, drei also ~130 MB - das alte archive/ waren 7 GB.
    # Sortiert wird nach der VERSIONSNUMMER, nicht nach Dateidatum oder Name: v0.8.9 stuende sonst
    # hinter v0.8.129, und ein aus der Historie zurueckgeholter Stand hat ein frisches Datum.
    $KeepVersions = 3
    # Vierte Stelle (v0.8.228.1, Nutzer 17.10.2026: Zwischenstand ohne neue Hotfix-Nummer) zaehlt mit - ohne sie waeren
    # v0.8.228 und v0.8.228.1 gleichrangig und der frisch gebaute Snapshot koennte als "alt" geloescht werden.
    $VerSort = @{ Expression = {
        $m = [regex]::Match($_.Name, 'v(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?')
        $sub = if ($m.Groups[4].Success) { [long]$m.Groups[4].Value } else { 0 }
        [long]$m.Groups[1].Value * 1000000000 + [long]$m.Groups[2].Value * 1000000 + [long]$m.Groups[3].Value * 1000 + $sub
    } }
    Get-ChildItem bundesliga-v*.html | Sort-Object $VerSort -Descending |
        Select-Object -Skip $KeepVersions | ForEach-Object {
            git rm -f --quiet $_.Name 2>$null
            if (Test-Path $_.Name) { Remove-Item $_.Name -Force }
            Write-Host "Alter Snapshot geloescht: $($_.Name) (liegt in der Git-Historie)" -ForegroundColor DarkGray
        }

    git add index.html template.html
    # Alle behaltenen Snapshots einchecken, nicht nur den neuen - ein zurueckgeholter Stand laege
    # sonst dauerhaft als unversionierte Datei herum.
    Get-ChildItem bundesliga-v*.html | ForEach-Object { git add $_.Name }
    foreach ($js in $JsFiles) { if (Test-Path $js) { git add $js } }
    # Dateien, die dieser Lauf SELBST geaendert hat – ohne sie bleibt jedes Mal ein
    # Nachtrags-Commit von Hand uebrig (CHANGELOG.md schreibt Schritt 5d oben).
    if (Test-Path "CHANGELOG.md") { git add CHANGELOG.md }
    # Der Changelog-Patch in app/modal.js verschiebt jede Funktion darunter -> die Schema-Drift
    # entsteht erst hier und ist vor dem Build nicht sichtbar. --fix aendert NUR Zeilennummern.
    if (Test-Path "tools/schema_check.py") {
        python tools/schema_check.py --fix
        if (Test-Path "schemas/functions.schema.json") { git add schemas/functions.schema.json }
        Write-Host "Schema-Zeilennummern nachgezogen" -ForegroundColor Cyan
    }
    # Vereinswappen: werden zwar als Base64 in den Monolith eingebettet, sind aber trotzdem
    # Quelldateien. Ohne diese Zeile zeigte die gebaute Seite neue Wappen, waehrend die PNGs
    # uncommittet liegen blieben – Quelle und Build liefen still auseinander.
    if (Test-Path "Wappen") { git add Wappen }
    # Werkzeuge: erzeugen die Datenlage, die oben eingecheckt wird (gen_regions.py -> map_regions.js,
    # wappen_intake.py -> Wappen/). Blieben sie draussen, waere die gebaute Karte committet und die
    # Regel, die sie erzeugt hat, nicht - beim naechsten Lauf kaeme etwas anderes heraus und niemand
    # wuesste warum. Caches und Zwischenstaende sind per .gitignore ausgenommen.
    if (Test-Path "tools") { git add tools }
    # Und das Script selbst plus .gitignore: sonst faellt genau diese Zeile hier durchs Raster.
    # CLAUDE.md gehoert dazu: die Arbeitsregeln sind eine Quelldatei des Projekts wie das Script
    # auch. Ohne diese Zeile blieb eine neue Regel nach dem Build unversioniert liegen und war
    # beim naechsten Rechnerwechsel weg (aufgefallen am 31.08.2026).
    git add manage-v.ps1 manage-v .gitignore CLAUDE.md 2>$null
    # docs/ NUR die Markdown-Dateien: dort liegen die Langfassungen zu Befunden, die in CLAUDE.md
    # nur als Regel stehen. Bilder und Messmaterial (docs/mobil-vergleich, 1,8 MB) bleiben draussen -
    # das ist Arbeitsmaterial, keine Doku. Ohne diese Zeile blieb SPIELLOGIK_KALIBRIERUNG.md nach
    # dem Build unversioniert liegen, genau wie es CLAUDE.md vor dem 31.08.2026 passierte.
    git add -- "docs/*.md" 2>$null
    # Fix-Liste (Quelle des Google-Sheet-Spiegels) und der Stop-Hook, der ans Spiegeln erinnert.
    # Das Werkzeug selbst (tools/spiegel-fixes.cjs, tools/fixes-spiegel.json) kommt ueber "git add tools".
    # Im F1-RPG fehlten sie in der Add-Liste, jede Aenderung brauchte einen Nachtrags-Commit.
    git add FIXES_OFFEN.md .claude/settings.json 2>$null
    # PWA-Dateien (Homescreen-Icon) – echte URLs, nicht in index.html eingebettet
    if (Test-Path "manifest.webmanifest") { git add manifest.webmanifest }
    if (Test-Path "icons") { git add icons }
    git commit -m "v$NewVersion - $CommitMsg"
    # Push mit Fortschritt und Dauer: "Compressing objects" = Git rechnet lokal, "Writing objects
    # ... MiB/s" = Upload. Ein langsamer Upload bei laufendem OneDrive-Abgleich (geteilte Leitung)
    # laesst sich so von einem langsamen Rechenschritt unterscheiden. Jede Dauer landet in
    # tools/push_zeiten.log, damit man vorher/nachher vergleichen kann (04.10.2026: ~19 min).
    $pushStart = Get-Date
    git push --progress origin main
    $pushExit = $LASTEXITCODE
    $pushDauer = [int]((Get-Date) - $pushStart).TotalSeconds
    # Ist der Push WIRKLICH angekommen? Exit-Code UND Stand bei GitHub gegen den lokalen Commit (28.10.2026: ein
    # ueberlasteter Router trennte lange Uploads nach 1-2 min, manage-v meldete trotzdem "ist live!" und
    # protokollierte die 11 s des Abbruchs als Push-Dauer). Bei Fehlschlag: deutlich melden, als abgebrochen
    # protokollieren, Exit-Code 1 am Ende - der Commit bleibt lokal und geht mit "git push origin main" nach.
    $lokal = (git rev-parse HEAD).Trim()
    $remote = ((git ls-remote origin refs/heads/main 2>$null) -split "\s+")[0]
    $pushOk = ($pushExit -eq 0) -and ($remote -eq $lokal)
    Write-Host ("Push-Dauer: {0} min {1} s" -f [int][math]::Floor($pushDauer / 60), ($pushDauer % 60)) -ForegroundColor Cyan
    $pushVermerk = if ($pushOk) { "" } else { "  ABGEBROCHEN (exit $pushExit, GitHub hat $(if ($remote) { $remote.Substring(0, 7) } else { 'nicht erreichbar' }))" }
    Add-Content -Path "tools/push_zeiten.log" -Value ("{0}  v{1}  push {2} s{3}" -f (Get-Date -Format "yyyy-MM-dd HH:mm"), $NewVersion, $pushDauer, $pushVermerk)

    if ($pushOk) {
        Write-Host "Fertig: v$NewVersion ist live! (GitHub = $($lokal.Substring(0, 7)))" -ForegroundColor Green
    } else {
        Write-Host "" 
        Write-Host "PUSH FEHLGESCHLAGEN: v$NewVersion ist NICHT online." -ForegroundColor Red
        Write-Host "  Commit $($lokal.Substring(0, 7)) liegt nur lokal, GitHub steht auf $(if ($remote) { $remote.Substring(0, 7) } else { '(nicht erreichbar)' })." -ForegroundColor Red
        Write-Host "  Nachholen, sobald die Leitung stabil ist:  git push origin main" -ForegroundColor Yellow
    }

    # Fix-Liste gegen die neue Version pruefen (nur Anzeige, bricht nie ab - der Push ist durch).
    # Listet die Changelog-Punkte seit dem letzten Abgleich. Den eigentlichen Abgleich (Sheet-Eintraege
    # abholen, offene Punkte abhaken) stoesst der Stop-Hook bei Claude an - nur Claude erreicht das Sheet.
    node tools/spiegel-fixes.cjs --seit

    # Groessenwaechter (nur Hinweis): CLAUDE.md wird jede Sitzung geladen, Fachwissen gehoert nach docs/.
    $claudeZeilen = @(Get-Content "CLAUDE.md").Count
    if ($claudeZeilen -gt 200) { Write-Host "HINWEIS: CLAUDE.md hat $claudeZeilen Zeilen (> 200) - Fachthemen nach docs/ auslagern (claude-md-improver)." -ForegroundColor Yellow }
    $verlinkt = Select-String -Path "CLAUDE.md" -Pattern 'docs/[A-Za-z0-9_\-]+\.md' -AllMatches | ForEach-Object { $_.Matches.Value } | Sort-Object -Unique
    foreach ($d in $verlinkt) {
        if (-not (Test-Path $d)) { continue }
        $n = @(Get-Content $d).Count
        if ($n -gt 250 -and -not (Select-String -Path $d -Pattern '^## Kurzfassung' -Quiet)) {
            Write-Host "HINWEIS: $d hat $n Zeilen ohne '## Kurzfassung' oben." -ForegroundColor Yellow
        }
    }
    # Gescheiterter Push = Exit-Code 1, damit Aufrufer (Claude, Skripte) es nicht als Erfolg lesen
    if (-not $pushOk) { exit 1 }
} else {
    Write-Host "BuildOnly abgeschlossen. index.html testen, dann manage-v mit -NewVersion ausfuehren." -ForegroundColor Yellow
}
