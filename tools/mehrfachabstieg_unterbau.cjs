// Wie viele Aufsteiger steigen sofort wieder ab? Getrennt nach Ligen mit eigener Liga darunter und untersten Ligen, echt gegen Spiel.
// Braucht die Aufzeichnungen von mehrfachabstieg_sim.cjs. Ein Schnitt über beide Gruppen verdeckt den Fehler (30.12.2026).
const fs=require('fs'),zlib=require('zlib'),S=(process.env.SIM||__dirname+'/_dryrun/abstieg')+'/';global.window=global;
for(const f of ['game_data.js','app/history_ext.js'])eval.call(global,fs.readFileSync(f,'utf8').replace(/^const /gm,'var '));
const rd=(d,n)=>[...Array(n)].map((_,k)=>JSON.parse(fs.readFileSync(S+d+`abst_sim_${k+1}.json`)));
const alt=rd('',fs.readdirSync(S).filter(f=>/^abst_sim_\d+\.json$/.test(f)).length);
const c={};alt.forEach(a=>a.forEach((m,i)=>{if(i)for(const id in a[i-1]){const p=a[i-1][id],q=m[id];if(q&&q[0]===p[0]+1)c[p[2]]=(c[p[2]]||0)+1}}));
const mit=l=>(c[l]||0)>alt.length*alt[0].length/8;
const T=JSON.parse(zlib.gunzipSync(Buffer.from(HIST_EXT.gz,'base64')).toString());const E=[...Array(13)].map(()=>({}));
T.forEach(t=>{const y=parseInt(t.y);if(t.fe||y<2012||!GAME_DATA.leagues[t.lid])return;const L=GAME_DATA.leagues[t.lid].level;t.rows.forEach(r=>{const o=E[y-2012][r.id];if(!o||o[0]>L)E[y-2012][r.id]=[L,r.rank/t.rows.length,t.lid]})});
const mess=(runs,ab,bad)=>{const o={};runs.forEach(a=>{for(let i=ab;i+1<a.length;i++){if(bad(i))continue;const ex=new Set(Object.values(a[i+1]).map(x=>x[2])),ep=new Set(Object.values(a[i-1]).map(x=>x[2]));
 for(const id in a[i]){const x=a[i][id],L=x[0];if(L<+(process.env.AB||5)||!ex.has(x[2])||!ep.has(x[2]))continue;const p=a[i-1][id],q=a[i+1][id];const k=L+(mit(x[2])?' mit Unterbau':' unterste Liga');const z=o[k]=o[k]||[0,0,0,0,0,0,0];
  const neu=!p||p[0]>L;const w=neu?0:p[0]<L?4:2;if(w===4&&q&&q[0]<L)z[6]++;z[w+1]++;if(!q||q[0]>L)z[w]++}}});return o};
const R={echt:mess([E],1,i=>[7,8,9].includes(i)),Spiel:mess(alt,8,()=>false)};
for(const k of Object.keys(R.Spiel).sort())console.log(k.padEnd(18),Object.entries(R).map(([n,o])=>{const z=o[k]||[0,0,0,0,0,0,0];return `${n}: Neulinge ab ${(100*z[0]/z[1]).toFixed(0)}% (${z[1]}), übrige ab ${(100*z[2]/z[3]).toFixed(1)}%, ABSTEIGER gleich weiter ab ${(100*z[4]/z[5]).toFixed(1)}% (${z[4]}/${z[5]}), wieder auf ${(100*z[6]/z[5]).toFixed(0)}%`}).join(' | '));
console.log(Object.keys(GAME_DATA.leagues).filter(l=>+l[0]>=5&&mit(l)).map(l=>l+' '+GAME_DATA.leagues[l].name).filter(x=>x[0]>5).join(', '));
