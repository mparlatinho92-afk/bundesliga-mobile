# Spielausfälle messen, Teil 2 (docs/SPIELAUSFALL.md): Ausfall = mindestens 5 Tage nach dem üblichen Termin des Spieltags gespielt oder nie.
import json,glob,sys,os,collections as C,datetime as D,statistics as st
S=sys.argv[1]; L={l['slug']:l for l in json.load(open('tools/torschnitt_fupa.json',encoding='utf-8'))}
sais=sys.argv[2].split(',')
NORD={'niedersachsen','lueneburg','schleswig-holstein','hamburg','bremen'};OST={'sachsen','sachsen-anhalt','brandenburg','berlin','mecklenburg-vorpommern','thueringen'}
WEST={'westfalen','niederrhein','mittelrhein'};SW={'rheinland','rheinhessen','saarland','nordhessen','mittelhessen','wiesbaden'}
def reg(r): return 'Profis' if r=='profis' else 'Nord' if r in NORD else 'Ost' if r in OST else 'West' if r in WEST else 'Hessen/RLP/Saar' if r in SW else 'Bayern' if r in {'bayern','schwaben','oberbayern','niederbayern','oberpfalz','oberfranken','mittelfranken'} else 'BaWü'
X=[]
for y in sais:
    for f in glob.glob(f'{S}/{y}/*.json'):
        l=L[os.path.basename(f)[:-5]]; R=C.defaultdict(list)
        for r in json.load(open(f,encoding='utf-8')):
            if r[0] is None: continue
            R[r[0]].append((D.date.fromisoformat(r[1][:10]),r))
        if len(R)<10: continue
        med={k:sorted(d for d,_ in v)[(len(v)-1)//2] for k,v in R.items()}
        ks=sorted(med)
        for i,k in enumerate(ks):
            soll=med[k]; nb=[med[j] for j in ks[max(0,i-2):i]+ks[i+1:i+3]]
            # ganzer Spieltag verschoben: Median liegt nach BEIDEN naechsten Runden
            nx=[med[j] for j in ks[i+1:i+3]]
            if len(nx)==2 and i>0 and all(soll>n+D.timedelta(4) for n in nx) and med[ks[i-1]]<min(nx): 
                fr=sorted(d for d,_ in R[k])[0]; soll=max(med[ks[i-1]]+D.timedelta(7), min(fr, min(nx)-D.timedelta(7)))
            for d,r in R[k]:
                X.append(dict(y=y,l=l['slug'],lv=l['level'],rg=reg(l['region']),k=k,soll=soll,d=d,dd=(d-soll).days,fl=r[4],ok=r[2] is not None))
print('Spiele',len(X))
nach=lambda x:x['dd']>=5 or not x['ok']
vor=lambda x:x['dd']<=-4
def q(xs,f): return f"{100*sum(map(f,xs))/len(xs):5.1f}%"
print('Ebene   n   nachgeholt  vorgezogen')
for lv in range(1,9):
    a=[x for x in X if x['lv']==lv]
    if a: print(lv,len(a),q(a,nach),q(a,vor))
mo=[8,9,10,11,12,1,2,3,4,5]
print('Ausfall je Monat des Soll-Termins; Zeile = Ebene'); print('      '+' '.join(f'{m:>6}' for m in mo))
for g,fn in [(f'E{a}',lambda x,a=a:x['lv']==a) for a in range(1,9)]+[(r,lambda x,r=r:x['rg']==r and x['lv']>=5) for r in ['Nord','Ost','West','Hessen/RLP/Saar','BaWü','Bayern']]+[(y,lambda x,y=y:x['y']==y and x['lv']>=5) for y in sais]:
    a=[x for x in X if fn(x)]; print(f'{g[:15]:15}'+' '.join((lambda b:f'{100*sum(map(nach,b))/len(b):6.1f}' if len(b)>30 else '     -')([x for x in a if x['soll'].month==m]) for m in mo), len(a))
dl=sorted(x['dd'] for x in X if x['dd']>=5); print('Verzug Tage Quartile',[dl[int(len(dl)*p)] for p in (.1,.25,.5,.75,.9)],'Wochentag Nachholspiel',C.Counter(x['d'].strftime('%a') for x in X if x['dd']>=5).most_common())
print('nie gespielt',sum(not x['ok'] for x in X),'Wertung (verdict)',sum('verdict' in x['fl'] for x in X),'abgebrochen',sum('aborted' in x['fl'] for x in X))
# Ballung: Region x Woche
W=C.defaultdict(list)
for x in X:
    if x['lv']>=5: W[(x['rg'],x['soll'].isocalendar()[:2])].append(nach(x))
sh=[(sum(v)/len(v),len(v),k) for k,v in W.items() if len(v)>=15]
print('Region-Wochen',len(sh),'Anteil mit Ausfall <5/5-20/20-50/>50 %:',[sum(a<=s<b for s,_,_ in sh) for a,b in((0,.05),(.05,.2),(.2,.5),(.5,1.01))])
for s,n,k in sorted(sh,reverse=True)[:22]: print(f'  {k[0]:16} {k[1][0]} KW{k[1][1]:02} {100*s:4.0f}% von {n}')
tot=sum(sum(v) for v in W.values()); big=sum(sum(v) for v in W.values() if len(v)>=15 and sum(v)/len(v)>=.2); print('Anteil aller Ausfaelle in Wochen >=20 %:',round(big/tot,2))
print('--- Winterblock Anteil; KW43 je Region und Jahr')
for r in ['Nord','Ost','West','Hessen/RLP/Saar','BaWü','Bayern']:
    print(f'{r:16}',' '.join((lambda b:f"{y}:{100*sum(map(nach,b))/len(b):4.0f}%({len(b)})" if b else y+': -')([x for x in X if x['rg']==r and x['lv']>=5 and x['y']==y and x['soll'].isocalendar()[1]==43]) for y in sais),'| gesamt',q([x for x in X if x['rg']==r and x['lv']>=5],nach))
# innerhalb derselben Region-Woche: Ebene 5 gegen 8; Selbsttest: Sollwoche gemischt
import random
random.seed(1); ys=[nach(x) for x in X if x['lv']>=5]; random.shuffle(ys); it=iter(ys); Z=C.defaultdict(list)
for x in X:
    if x['lv']>=5: Z[(x['rg'],x['soll'].isocalendar()[:2])].append(next(it))
print('Gegenprobe gemischt: Region-Wochen >=20 %:',sum(1 for v in Z.values() if len(v)>=15 and sum(v)/len(v)>=.2),'statt',sum(1 for v in W.values() if len(v)>=15 and sum(v)/len(v)>=.2))
pt=C.Counter((x['y'],x['l'],x['k']) for x in X if x['lv']>=5 and nach(x)); print('Ligaspieltage mit Ausfall',len(pt),'von',len({(x['y'],x['l'],x['k']) for x in X if x['lv']>=5}),'Verteilung',sorted(C.Counter(pt.values()).items()))
