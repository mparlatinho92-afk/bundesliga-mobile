"""Bilder fuer den Monolithen verlustfrei nach WebP wandeln (Nutzer 27.12.2026: Download 33,9 -> 12,9 MB).

    python tools/wappen_webp.py <liste.txt> <cache-ordner>     von manage-v aufgerufen, eine PNG je Zeile
    python tools/wappen_webp.py --selbsttest                   Gegenprobe: erkennt die Pruefung ein verfaelschtes Bild?

Ablage: <cache-ordner>/<md5 der PNG>.webp. Die PNG im Projekt bleiben unveraendert und sind die Quelle.
Jedes Bild wird nach dem Wandeln zurueckgelesen und Pixel fuer Pixel verglichen (Deckkraft ueberall, Farbe ueberall, wo
etwas sichtbar ist). Ungleich, nicht kleiner oder nicht lesbar -> keine Datei, manage-v bettet dann die PNG ein.
Verlustfrei statt q80/q90: gemessen 9,7 MB gegen 14,5/18,3 MB, weil die Wappen wenige Farben haben (Median 88).
"""
import hashlib, io, os, sys
from concurrent.futures import ProcessPoolExecutor

ART = dict(lossless=True, quality=80, method=4)


def gleich(a, b):
    from PIL import Image
    a, b = a.convert('RGBA'), b.convert('RGBA')
    if a.size != b.size or a.getchannel('A').tobytes() != b.getchannel('A').tobytes():
        return False
    leer, maske = Image.new('RGBA', a.size), a.getchannel('A').point(lambda v: 255 if v else 0)
    return Image.composite(a, leer, maske).tobytes() == Image.composite(b, leer, maske).tobytes()


def wandle(auftrag):
    pfad, ordner = auftrag
    try:
        from PIL import Image
        with open(pfad, 'rb') as h:
            roh = h.read()
        ziel = os.path.join(ordner, hashlib.md5(roh).hexdigest() + '.webp')
        if os.path.exists(ziel):
            return 'da', pfad, len(roh), os.path.getsize(ziel)
        bild, aus = Image.open(io.BytesIO(roh)).convert('RGBA'), io.BytesIO()
        bild.save(aus, 'WEBP', **ART)
        neu = aus.getvalue()
        if len(neu) >= len(roh):
            return 'nicht kleiner', pfad, len(roh), len(roh)
        if not gleich(bild, Image.open(io.BytesIO(neu))):
            return 'UNGLEICH', pfad, len(roh), len(roh)
        halb = ziel + '.%d.tmp' % os.getpid()
        with open(halb, 'wb') as h:
            h.write(neu)
        os.replace(halb, ziel)
        return 'neu', pfad, len(roh), len(neu)
    except Exception as e:
        return 'FEHLER ' + repr(e)[:80], pfad, 0, 0


def selbsttest():
    from PIL import Image
    a = Image.new('RGBA', (20, 20), (200, 30, 30, 255)); a.putpixel((0, 0), (9, 9, 9, 0))
    farbe, deck, unsichtbar = a.copy(), a.copy(), a.copy()
    farbe.putpixel((5, 5), (201, 30, 30, 255)); deck.putpixel((5, 5), (200, 30, 30, 254)); unsichtbar.putpixel((0, 0), (0, 0, 0, 0))
    ok = gleich(a, a) and not gleich(a, farbe) and not gleich(a, deck) and gleich(a, unsichtbar)
    print('Selbsttest', 'ok' if ok else 'FEHLGESCHLAGEN')
    return 0 if ok else 1


def main():
    if '--selbsttest' in sys.argv:
        return selbsttest()
    liste, ordner = sys.argv[1:3]
    os.makedirs(ordner, exist_ok=True)
    with open(liste, encoding='utf-8-sig') as h:
        pfade = [z.strip() for z in h if z.strip()]
    with ProcessPoolExecutor(3) as pool:
        erg = list(pool.map(wandle, [(p, ordner) for p in pfade], chunksize=16))
    gut = [e for e in erg if e[0] in ('da', 'neu')]
    print('WebP: %d von %d Bildern (%d neu gewandelt), %.1f -> %.1f MB'
          % (len(gut), len(erg), sum(e[0] == 'neu' for e in erg), sum(e[2] for e in erg) / 1e6, sum(e[3] for e in erg) / 1e6))
    for e in erg:
        if e not in gut:
            print('  bleibt PNG:', e[0], e[1])
    return 0


if __name__ == '__main__':
    sys.exit(main())
