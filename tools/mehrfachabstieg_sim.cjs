// Zeichnet N simulierte Saisons auf (Ebene, Platz, Liga, Reserve, Strafe je Verein) -> tools/_dryrun/abstieg/abst_sim_K.json, Grundlage von mehrfachabstieg_messung.cjs
//   node tools/mehrfachabstieg_sim.cjs 35 tools/_dryrun/abstieg/abst_sim_1.json ['{"STR_AUF_6":8}']   (je K ein Lauf, mehrere parallel)
const fs=require('fs');const [,,N,out]=process.argv;
global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};global.document={getElementById:()=>null};global.LZString={compressToUTF16:s=>s,decompressFromUTF16:s=>s};global.window=global;
const log=console.log;console.log=()=>{};console.warn=()=>{};
for(const f of ['game_data.js','app/history_data.js','app/history_ext.js','game_engine.js'])eval.call(global,fs.readFileSync(f,'utf8').replace(/^const /gm,'var '));
Engine.init();const VAR=JSON.parse(process.argv[4]||'{}');for(const k in VAR)Engine[k]=VAR[k];const seas=[];
for(let s=0;s<+N;s++){Engine.simulateFullSeason();Engine.sortTables();
 const by={};Object.values(Engine.teams).forEach(t=>{if(t.leagueId&&Engine.leagues[t.leagueId])(by[t.leagueId]=by[t.leagueId]||[]).push(t)});
 const m={};for(const l in by){const a=by[l];const P=t=>t.stats?(t.stats.points??t.stats.pts??0):0;
  const r=a.map(t=>[t,t.stats&&t.stats.rank!=null?t.stats.rank:t.rank]);const hat=r.every(x=>x[1]!=null);
  r.forEach(([t,k])=>m[t.id]=[Engine.leagues[l].level,hat?k/a.length:null,l,t.isReserve?1:0])}
 const y=Engine.getFormattedSeason();Engine.processSeasonTransition();
 const st=((Engine.archive||{}).strafen||{})[y]||[];st.forEach(x=>{if(/^(zwang|zg|platz|weicht)$/.test(x.art)&&m[x.id])m[x.id][4]=1});
 seas.push(m)}
fs.writeFileSync(out,JSON.stringify(seas));log(N,Object.keys(seas[0]).length,JSON.stringify(Object.entries(seas[0]).slice(0,3)),Object.values(seas[seas.length-1]).filter(x=>x[4]).length,JSON.stringify(Object.keys(Object.values(Engine.teams)[0].stats)));
