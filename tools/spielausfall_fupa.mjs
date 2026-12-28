// Spielausfälle messen, Teil 1: alle Spiele der Ebenen 1–8 aus FuPa (Spieltag, Anstoß, Kennzeichen) je Liga und Saison ablegen.
//   node tools/spielausfall_fupa.mjs 2025-26 8 tools/_dryrun/fupa_spiele     dann: python -X utf8 tools/spielausfall_auswertung.py tools/_dryrun/fupa_spiele 2025-26,2024-25
import fs from 'fs';
const [SEASON, MAX, AUS] = [process.argv[2], +process.argv[3], process.argv[4]], UA = 'football-table-research/1.0 (private, non-commercial)', sleep = ms => new Promise(r => setTimeout(r, ms));
const L = JSON.parse(fs.readFileSync('tools/torschnitt_fupa.json', 'utf8')).filter(l => l.level <= MAX); fs.mkdirSync(`${AUS}/${SEASON}`, { recursive: true });
let n = 0, sp = 0, leer = 0, req = 0; const F = {}, t0 = Date.now();
for (const l of L) { const f = `${AUS}/${SEASON}/${l.slug}.json`; if (fs.existsSync(f)) continue; const out = []; let fehler = false;
  for (let off = 0; off <= 1200; off += 100) { let j = null;
    for (let i = 0; i < 4; i++) { try { req++; const r = await fetch(`https://api.fupa.net/v1/competitions/${encodeURIComponent(l.slug)}/seasons/${SEASON}/matches?sort=desc&limit=100&offset=${off}`, { headers: { 'User-Agent': UA } }); if (r.ok) { j = await r.json(); break; } if (r.status === 404) { j = []; break; } } catch (e) {} await sleep(1500 * (i + 1)); }
    await sleep(120); if (j === null) { fehler = true; break; } if (!j.length) break;
    j.forEach(m => { (m.flags || []).forEach(x => F[x] = (F[x] || 0) + 1); out.push([m.round && m.round.number, m.kickoff, m.homeGoal, m.awayGoal, (m.flags || []).join(','), m.section, m.homeTeam && m.homeTeam.name.full, m.awayTeam && m.awayTeam.name.full, m.category]); });
    if (j.length < 100) break; }
  if (fehler) { console.log('Fehler', l.slug); continue; } if (!out.length) leer++;
  fs.writeFileSync(f, JSON.stringify(out)); n++; sp += out.length; }
console.log(SEASON, 'Ligen', n, 'leer', leer, 'Spiele', sp, 'Anfragen', req, Math.round((Date.now() - t0) / 1000) + ' s', JSON.stringify(F));
