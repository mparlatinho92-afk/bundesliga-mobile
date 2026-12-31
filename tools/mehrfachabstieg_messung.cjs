// Doppel-/Mehrfachabstiege, Wiederaufstieg und Vereinstypen (Komet, Mischtyp, Etablierter), echt gegen Spiel, je Ebene (Nutzer 30.12.2026, docs/LIGABETRIEB.md)
//   1. python tools/mehrfachabstieg_daten.py   2. mehrfachabstieg_sim.cjs (mehrere Läufe)   3. node tools/mehrfachabstieg_messung.cjs [bsp]
// Falle: Spiel-Zeilen „auf Ebene darunter“ zählen Bodenligen nur in Jahren mit Abstiegen – für Aufsteigerquoten mehrfachabstieg_unterbau.cjs nehmen
const fs=require('fs'),zlib=require('zlib'),S=__dirname+'/_dryrun/abstieg/';global.window=global;
for(const f of ['game_data.js','app/history_data.js','app/history_ext.js'])eval.call(global,fs.readFileSync(f,'utf8').replace(/^const /gm,'var '));
const GRENZE=+(process.env.GRENZE||0.6);   // sportlich = Platz im unteren Teil der Tabelle
// Einheitliches Format: Quelle {n, y0, S:[Map id->[Ebene, relPlatz, res, straf, feld]], bad:(i,feld)=>Übergang i->i+1 unbrauchbar, tief:(i,feld,L)=>Ebene beobachtbar}
const Q=[];
{ // A: fussball.de je Verband, 2012/13-2025/26
 const R=JSON.parse(fs.readFileSync(S+'abst_roh.json','utf8'));const s=[...Array(14)].map(()=>new Map()),da=new Set();
 for(const v in R){const g={};R[v].forEach(r=>{if(r[3]!=='Hauptrunde'||/relegation|aufstieg|entscheid|quali|pokal/i.test(r[8]))return;(g[r[0]+'|'+r[1]+'|'+r[2]]=g[r[0]+'|'+r[1]+'|'+r[2]]||[]).push(r)});
  const dop=new Map();
  for(const k in g){const a=g[k];if(a.length<9||a.length>24)continue;const y=a[0][0]-2012,L=a[0][1];da.add(y+'|'+v+'|'+L);
   a.forEach(r=>{let n=r[5].toLowerCase().replace(/\(.*?\)|[.,'"]/g,' ').replace(/\s+/g,' ').trim();const res=/ (ii|iii|iv|v|vi|2|3|4|5|u ?2[0-3]|am)$/.test(n)?1:0;n=n.replace(/ (i|1)$/,'');
    const id=v+'|'+n,kk=y+'|'+id,o=s[y].get(id);if(o&&o[0]===L)dop.set(kk,1);
    if(!o||o[0]>L)s[y].set(id,[L,(+r[4])/a.length,res,r[7]?1:0,v])})}
  dop.forEach((_,kk)=>{const i=kk.indexOf('|');s[+kk.slice(0,i)].delete(kk.slice(i+1))})}
 Q.push({n:'A echt fussball.de 2012-25',S:s,von:0,L:[5,6,7,8,9],bad:(i,v)=>i===7||i===8||v==='schleswig_holstein'&&i===4||v==='brandenburg'&&i===1,tief:(i,v,L)=>da.has(i+'|'+v+'|'+L)});}
{ // B: Seed + HIST_EXT, BRD 1981-2024, Ebene DAMALS
 const T=JSON.parse(zlib.gunzipSync(Buffer.from(HIST_EXT.gz,'base64')).toString()),y0=1981,s=[...Array(44)].map(()=>new Map()),res={};
 Object.values(GAME_DATA.teams).forEach(t=>res[t.id]=t.isReserve?1:0);
 const put=(y,L,rows,lid)=>{if(y<y0||y>2024)return;const m=s[y-y0],n=rows.length;rows.forEach(r=>{const o=m.get(r.id);if(!o||o[0]>L)m.set(r.id,[L,r.rank/n,res[r.id]||/ii$|_am$|reserve/.test(r.id)?1:0,r.zg?1:0,lid])})};
 HISTORY_SEED.seasons.forEach(x=>{if(x.lid==='1'||x.lid==='2')put(parseInt(x.y),+x.lid,x.table,x.lid)});
 T.forEach(t=>{const h=HIST_EXT.ligen[t.lid];if(h&&h.gebiet!=='BRD')return;const y=parseInt(t.y),l=(GAME_DATA.leagues[t.lid]||h).level;put(y,t.fe?(y<2008?l-1:l+1):l,t.rows,t.lid)});
 const ab={};for(let i=0;i<43;i++)for(const [id,x] of s[i]){const z=s[i+1].get(id);if(z&&z[0]===x[0]+1)ab[i+'|'+x[4]]=(ab[i+'|'+x[4]]||0)+1}
 const ref=new Set([1990,1991,1993,1999,2007,2011,2019,2020]);
 Q.push({n:'B echt Tabellen 1981-2024',S:s,von:0,L:[1,2,3,4],bad:i=>ref.has(i+y0),tief:()=>true,sicht:(i,l)=>{let c=0;for(let d=-2;d<=2;d++)c+=ab[(i+d)+'|'+l]||0;return c>=2}});}
{ // C: Spiel
 const fl=fs.readdirSync(S).filter(f=>/^abst_sim_\d+\.json$/.test(f));
 fl.forEach((f,k)=>{const a=JSON.parse(fs.readFileSync(S+f,'utf8'));
  // Ligen, unter denen es im Spiel eine Ebene gibt: aus beobachteten Abstiegen
  a.forEach((m,i)=>{if(i)for(const id in a[i-1])if(!m[id]&&a[i-1][id][0]<9)m[id]=[a[i-1][id][0]+1,null,'los',a[i-1][id][3]]});
  const kind={};a.forEach((m,i)=>{if(i)for(const id in a[i-1]){const p=a[i-1][id],c=m[id];if(c&&c[0]===p[0]+1)kind[p[2]]=(kind[p[2]]||0)+1}});
  Q.push({n:'C Spiel',sim:1,k,S:a.map(m=>new Map(Object.entries(m).map(([id,x])=>[id,[x[0],x[1],x[3],x[4]?1:0,x[2]]]))),von:+(process.env.AB||10),L:[1,2,3,4,5,6,7],bad:()=>false,tief:()=>true})});}
const sum={};const get=(q,L)=>{const k=q.n;const o=sum[k]=sum[k]||{};return o[L]=o[L]||{ab:0,d:0,dp:0,weg:0,t:0,tp:0,bn:0,bd:0,nn:0,nd:0,fn:0,f2:0,r2:0,sq:0,mv:0}};
const falls=[],basis={};
const lv=(q,i,id)=>{const m=q.S[i];const x=m&&m.get(id);return x?x[0]:null};
// sportlicher Abstieg i -> i+1 um genau eine Ebene
const abst=(q,i,id)=>{const a=q.S[i].get(id),b=q.S[i+1]&&q.S[i+1].get(id);return !!(a&&b&&b[0]===a[0]+1&&a[1]!=null&&a[1]>GRENZE&&!a[3])};
Q.forEach(q=>{const n=q.S.length;for(let i=q.von;i<n;i++)for(const [id,x] of q.S[i]){const L=x[0];if(x[2]||x[4]==='los')continue;const v=x[4];
  if(i+2<n&&!q.bad(i,v)&&!q.bad(i+1,v)&&q.L.includes(L)&&abst(q,i,id)&&q.tief(i+2,v,L+2)){const b=q.S[i+1].get(id),c=q.S[i+2].get(id);
   if(!q.sicht||q.sicht(i+1,b[4])){const o=get(q,L);o.ab++;if(!c)o.weg++;else{o.dp++;if(c[0]===L)o.wa=(o.wa||0)+1;if(abst(q,i+1,id)){o.d++;if(i+3<n&&!q.bad(i+2,v)&&q.tief(i+3,v,L+3)&&(!q.sicht||q.sicht(i+2,c[4]))&&q.S[i+3].get(id)){o.tp++;if(abst(q,i+2,id))o.t++}}}}}
  // Vergleich: Alteingesessene / Aufsteiger auf Ebene L+1 (hier M=L, eingetragen bei L-1)
  if(i>q.von&&i+1<n&&!q.bad(i-1,v)&&!q.bad(i,v)&&q.tief(i+1,v,L+1)&&(!q.sicht||q.sicht(i,v))&&q.S[i+1].get(id)){const p=lv(q,i-1,id);const o=get(q,L-1);
   if(p===L){o.bn++;if(abst(q,i,id))o.bd++}else if(p===L+1){o.nn++;if(abst(q,i,id))o.nd++}}
  // Wildheit: Netto-Ebenenwechsel in 4 Saisons, coronafreie Fenster (A: 2012-15, 2021; B: ohne Reform)
  if(i+4<n&&[0,1,2,3].every(d=>!q.bad(i+d,v))&&q.tief(i+4,v,L+2)){const w=[0,1,2,3,4].map(d=>q.S[i+d].get(id));if(w.every(Boolean)){const d=w[4][0]-L,o=get(q,L);o.fn++;if(d>=2)o.f2++;if(d<=-2)o.r2++;o.sq+=d*d;for(let j=0;j<4;j++)if(w[j][0]!==w[j+1][0])o.mv++}}
  // Typ: Ausgangslage aller Vereine (Basis) und der Doppelabsteiger
  if(i-5>=0){const h=[1,2,3,4,5].map(d=>q.S[i-d].get(id));if(h.every(Boolean)&&q.L.includes(L)&&i+2<n&&!q.bad(i,v)&&!q.bad(i+1,v)&&!(q.n[0]==='B'&&[1,2,3,4,5].some(d=>[1993,1999,2007,2011].includes(1981+i-d)))){
    const kl=h[4][0]-L,hoch=Math.max(...h.map(z=>z[0]))-L,oben=h.filter(z=>z[0]<=L).length,fest=h.every(z=>z[0]<=L);
    const gl=h.slice(1,3).filter(z=>z[0]===L);const rk=gl.length===2?(gl[0][1]+gl[1][1])/2:null;
    const typ=hoch>=2?'komet':oben>=5?'etabliert':'misch';
    const e={q:q.n,L,typ,rk,id,i,dbl:abst(q,i,id)&&abst(q,i+1,id)};
    if(q.tief(i+2,v,L+2)&&q.S[i+1].get(id)&&(!q.sicht||q.S[i+1].get(id)[0]===L||q.sicht(i+1,q.S[i+1].get(id)[4])))falls.push(e)}}
 }});
const p=(a,b)=>b?(100*a/b).toFixed(1).padStart(5)+'%':'    – ';
for(const k in sum){console.log('\n== '+k);console.log('von E | Absteiger  Doppel (Fälle)  weg | auf Ebene darunter: Alteingess. / Aufsteiger steigen ab | dreifach | 4 Jahre: Fall≥2 Aufst≥2  Wechsel/Jahr  (n)');
 Object.keys(sum[k]).map(Number).sort((a,b)=>a-b).forEach(L=>{const o=sum[k][L];if(L<1)return;console.log(`E${L}`.padEnd(5),'WA',p(o.wa||0,o.dp),'|',String(o.ab).padStart(7),p(o.d,o.dp),`(${o.d})`.padEnd(7),p(o.weg,o.ab),'|',p(o.bd,o.bn),p(o.nd,o.nn),'|',p(o.t,o.tp),`${o.t}/${o.tp}`,'|',p(o.f2,o.fn),p(o.r2,o.fn),p(o.mv,o.fn*4),o.fn)})}
console.log('\n== Typen: Anteil an Doppelabsteigern | Anteil an allen Vereinen | Risiko je Typ');
for(const [q,Ls,t] of [['B echt Tabellen 1981-2024',[1,2],'E1-2'],['B echt Tabellen 1981-2024',[3,4],'E3-4'],['A echt fussball.de 2012-25',[5,6],'E5-6'],['A echt fussball.de 2012-25',[7],'E7'],['A echt fussball.de 2012-25',[8,9],'E8-9'],['C Spiel',[1,2],'E1-2'],['C Spiel',[3,4],'E3-4'],['C Spiel',[5,6],'E5-6'],['C Spiel',[7],'E7']]){const f=falls.filter(e=>e.q===q&&Ls.includes(e.L)),d=f.filter(e=>e.dbl);
 console.log(q.slice(0,8),t.padEnd(5),`n=${d.length}/${f.length}`.padEnd(13),['komet','misch','etabliert'].map(y=>`${y} ${p(d.filter(e=>e.typ===y).length,d.length)} |${p(f.filter(e=>e.typ===y).length,f.length)} | ${(100*d.filter(e=>e.typ===y).length/Math.max(1,f.filter(e=>e.typ===y).length)).toFixed(2)}%`).join('   '));
 // Etablierte: Platz im Mittel der 2 bis 3 Jahre zuvor
 const e=f.filter(x=>x.typ==='etabliert'&&x.rk!=null);console.log('         Etablierte nach Platz 1-2 Jahre vorher, Doppelabstiegsrisiko: '+[[0,.25,'oberes Viertel'],[.25,.5,'2.'],[.5,.75,'3.'],[.75,1.01,'unteres']].map(([a,b,n])=>{const z=e.filter(x=>x.rk>a&&x.rk<=b);return `${n} ${(100*z.filter(x=>x.dbl).length/Math.max(1,z.length)).toFixed(2)}% (${z.filter(x=>x.dbl).length}/${z.length})`}).join(', '))}
// Komet: neu auf L, binnen 4 Saisons mindestens 2 Ebenen geklettert -> wie viele stehen in den naechsten 5 Saisons 2 Ebenen tiefer? Vergleich: normale Aufsteiger, Alteingesessene
console.log('\n== In den 5 Folgejahren mindestens 2 Ebenen gefallen: Komet | normaler Aufsteiger | Alteingesessen (5 Jahre >= L)');
const RF=[1990,1991,1993,1999,2007,2011];const KO={};
Q.forEach(q=>{const n=q.S.length;for(let i=Math.max(4,q.von);i+5<n;i++){if(q.n[0]==='B'&&[-4,-3,-2,-1,0,1,2,3,4].some(d=>RF.includes(1981+i+d)))continue;
 for(const [id,x] of q.S[i]){const L=x[0];if(x[2]||x[4]==='los')continue;const h=[1,2,3,4].map(d=>q.S[i-d].get(id));if(!h.every(Boolean))continue;const w=[1,2,3,4,5].map(d=>q.S[i+d].get(id));
  if(q.tief&&!q.tief(i+5,x[4],L+2))continue;const vis=w.filter(Boolean);if(vis.length<4)continue;
  const ty=h[0][0]>L?(Math.max(...h.map(z=>z[0]))>=L+2?0:1):h.every(z=>z[0]<=L)?2:3;const g=L<=2?'E1-2':L<=4?'E3-4':L<=6?'E5-6':'E7+';
  const o=KO[q.n]=KO[q.n]||{};const c=(o[g]=o[g]||[[0,0],[0,0],[0,0],[0,0]])[ty];c[1]++;if(vis.some(z=>z[0]>=L+2))c[0]++}}});
for(const k in KO)for(const g of Object.keys(KO[k]).sort())console.log(k.slice(0,8),g,KO[k][g].slice(0,3).map(c=>p(c[0],c[1])+` (${c[0]}/${c[1]})`).join(' | '));
if(process.argv[2]==='bsp'){const nm=GAME_DATA.teams;falls.filter(e=>e.dbl&&e.q[0]==='B').forEach(e=>console.log(e.typ,1981+e.i,'E'+e.L,(nm[e.id]||{}).name||e.id,e.rk&&e.rk.toFixed(2)))}
