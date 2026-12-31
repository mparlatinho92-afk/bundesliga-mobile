# Echte Tabellen Ebene 4-11 je Verband ab 2012/13 (fussball.de-Bestand, nur lesend) -> tools/_dryrun/abstieg/abst_roh.json. Aufruf aus dem Projektordner, danach tools/mehrfachabstieg_messung.cjs
import csv,glob,json,re
from concurrent.futures import ThreadPoolExecutor
G='G:/Meine Ablage/fussball.de/'
M={ # Klasse -> (Ebene, von, bis) Saisonstart
'baden':{'Verbandsliga':6,'Landesliga':7},
'bayern':{'Regionalliga Bayern':4,'Bayernliga':5,'Landesliga':6,'Bezirksliga':7},
'berlin':{'Verbandsliga':6,'Landesliga':7,'Bezirksliga':8,'Kreisliga A':9,'Kreisliga B':10,'Kreisliga C':11},
'brandenburg':{'Verbandsliga':6,'Landesliga':7,'Landesklasse':8,'Kreisoberliga':(9,2014,2099),'Kreisliga':(9,2012,2013),'1.Kreisklasse':(10,2012,2013)},
'bremen':{'Verbandsliga':5,'Landesliga':6,'Bezirksliga':7,'1.Kreisliga (A)':(8,2017,2099),'2.Kreisliga (B)':(9,2017,2099),'3.Kreisliga (C)':(10,2017,2099)},
'hamburg':{'Verbandsliga':5,'Landesliga':6,'Bezirksliga':7,'Kreisliga':8,'Kreisklasse':9},
'hessen':{'Hessenliga':5,'Verbandsliga':6,'Gruppenliga':7,'Kreisoberliga':8},
'mecklenburg_vorpommern':{'Verbandsliga':6,'Landesliga':7,'Landesklasse':8,'Kreisoberliga':9},
'mittelrhein':{'Verbandsliga':5,'Landesliga':6,'Bezirksliga':7},
'niederrhein':{'Oberliga Niederrhein':5,'Landesliga':6,'Bezirksliga':7},
'niedersachsen':{'Oberliga Niedersachsen':5,'Landesliga':6},
'rheinland':{'Rheinlandliga':6,'Bezirksliga':7,'Kreisliga A':8,'Kreisliga B':9,'Kreisliga C':10,'Kreisliga D':11},
'saarland':{'Saarland-Liga':6,'Verbandsliga':7,'Landesliga':8,'Bezirksliga':9,'Kreisliga A / Kreisliga':10,'Kreisliga B / 1.Kreisklasse':11},
'sachsen':{'Landesliga':6,'Landesklasse':7,'Bezirksliga bis 2015':7,'Kreisoberliga':8},
'sachsen_anhalt':{'Verbandsliga':6,'Landesliga':7,'Landesklasse':8,'Kreisoberliga':9},
'schleswig_holstein':{'Oberliga Schleswig-Holstein':5,'Landesliga':(6,2017,2099),'Verbandsliga':[(6,2012,2016),(7,2017,2099)],'Kreisliga':[(7,2012,2016),(8,2017,2099)]},
'suedbaden':{'Verbandsliga':6,'Landesliga':7,'Bezirksliga':8},
'suedwest':{'Verbandsliga':6,'Landesliga':7,'Bezirksliga (Verband)':8,'A-Klasse':9,'B-Klasse':10,'C-Klasse':11},
'thueringen':{'Verbandsliga':6,'Landesklasse':7,'Kreisoberliga':8,'Kreisliga':9,'1.Kreisklasse':10,'2.Kreisklasse':11},
'westfalen':{'Oberliga Westfalen':5,'Verbandsliga':6,'Landesliga':7,'Bezirksliga':8},
'wuerttemberg':{'Oberliga':5,'Verbandsliga':6,'Landesliga':7,'Bezirksliga':8}}
def f(v):
    out=[]
    for r in csv.DictReader(open(G+v+'/tabellen.csv',encoding='utf-8-sig'),delimiter=';'):
        y=int(r['saison'][:2]); y+=1900 if y>50 else 2000
        if y<2012: continue
        m=M[v].get(r['spielklasse'])
        if m is None: continue
        lv=None
        for x in (m if isinstance(m,list) else [m]):
            if isinstance(x,int): lv=x
            elif x[1]<=y<=x[2]: lv=x[0]
        if lv: out.append([y,lv,r['staffel_id'] or r['staffel'],r['phase'],r['platz'],r['mannschaft'],r['spiele'],r['hinweis'],r['staffel']])
    return v,out
with ThreadPoolExecutor(8) as p: d=dict(p.map(f,M))
json.dump(d,open('tools/_dryrun/abstieg/abst_roh.json','w',encoding='utf-8'),ensure_ascii=False)
import collections,sys
sys.stdout.reconfigure(encoding='utf-8')
print(collections.Counter(r[3] for v in d.values() for r in v)); print(collections.Counter(r[7] for v in d.values() for r in v).most_common(15))
for v,rs in d.items():
    c=collections.defaultdict(lambda:collections.Counter()); s=collections.defaultdict(set)
    for r in rs: s[(r[1],r[0])].add(r[2])
    print(v,{l:' '.join(str(len(s.get((l,y),[]))) for y in range(2012,2026)) for l in sorted({k[0] for k in s})})
