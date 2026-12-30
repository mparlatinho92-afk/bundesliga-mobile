// Sperre im Build (Nutzer 30.12.2026, nach dem kaputten v0.8.259): Ist jedes Skript der fertigen Datei lesbar, und ist jedes Skript der
// template.html als eigener Block darin? manage-v ruft das auf, BEVOR irgendeine Datei geschrieben wird. Exit 1 = nicht bauen.
//   node tools/build_check.cjs <fertige.html> [template.html]
const fs = require('fs'), path = require('path'), vm = require('vm');
const lies = f => { const s = fs.readFileSync(f, 'utf8'), out = [], r = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
    while ((m = r.exec(s))) { const src = (/\bsrc\s*=\s*["']([^"']+)/i.exec(m[1]) || [])[1]; out.push({ src, fremd: !!src && /^(https?:)?\/\//.test(src), code: m[2], ab: m.index + m[0].indexOf('>') + 1, zeile: s.slice(0, m.index).split('\n').length }); }
    return out; };
const [datei, tpl = path.join(__dirname, '..', 'template.html')] = process.argv.slice(2);
if (!datei) { console.error('Aufruf: node tools/build_check.cjs <fertige.html> [template.html]'); process.exit(1); }
const B = lies(datei), T = lies(tpl), bef = [];
if (T.length < 20) bef.push(`nur ${T.length} Skripte in ${path.basename(tpl)} gefunden – Prüfung ohne Aussage`);
if (B.length !== T.length) bef.push(`${B.length} Skriptblöcke statt ${T.length} wie in template.html`);
B.forEach((b, i) => {
    const name = (T[i] && T[i].src) || `Block ${i + 1}`;
    if (b.src) { if (!b.fremd) bef.push(`${b.src} wurde nicht eingefügt (Zeile ${b.zeile})`); return; }
    if (!b.code.trim()) { bef.push(`${name} ist leer (Zeile ${b.zeile})`); return; }
    try { new vm.Script(b.code, { filename: name, lineOffset: -1 }); }   // eingefügt wird „<script>\n…“: Zeile 1 der Quelldatei ist Zeile 2 des Blocks
    catch (e) { bef.push(`${String(e.stack).split('\n')[0]}: ${e.message} (Zeile ab ${b.zeile} der fertigen Datei)`); }
});
if (bef.length) { console.log(`Fertige Datei ist KAPUTT (${bef.length}):\n  ` + bef.slice(0, 10).join('\n  ')); process.exit(1); }
console.log(`Skripte der fertigen Datei: ${B.length} geprüft, alle in Ordnung`);
