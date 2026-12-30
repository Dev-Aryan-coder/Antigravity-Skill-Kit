#!/usr/bin/env node
// Writes docs/MAP.md: parts, pages, API, tables and main files.   node .agents/kit-tools/map.cjs
// Several folders, one product:   node .agents/kit-tools/map.cjs --init "../website" "../backend"
const fs = require('fs'), path = require('path');
const { readProject, detectParts, where, show, slash, json, isDir, CONFIG } = require('./lib.cjs');
const root = process.cwd(), args = process.argv.slice(2);

if (args.includes('--init')) {
  const file = path.join(root, CONFIG), old = fs.existsSync(file) ? json(file) : { parts: [] };
  if (!old || !Array.isArray(old.parts)) { console.error(`${slash(CONFIG)} is not valid JSON. Nothing was changed.`); process.exit(1); }
  const have = new Set(old.parts.map(p => path.resolve(root, p.path || '.')));
  for (const dir of [root, ...args.filter(a => !a.startsWith('--')).map(a => path.resolve(root, a))]) {
    if (!isDir(dir)) { console.error(`Folder not found: ${dir}. Nothing was changed.`); process.exit(1); }
    for (const p of detectParts(dir)) if (!have.has(p.dir)) { have.add(p.dir); old.parts.push({ name: p.dir === dir ? path.basename(dir) : `${path.basename(dir)}/${p.name}`, path: slash(path.relative(root, p.dir)) || '.', job: '' }); }
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(old, null, 2) + '\n');
  console.log(`Wrote ${slash(CONFIG)} with ${old.parts.length} part(s). Write the job of each part in it, in a few words.`);
}

const p = readProject(root), MAX = 60, out = [], cell = s => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
const table = (heads, rows, max = MAX) => { if (!rows.length) return; out.push(`| ${heads.join(' | ')} |`, `|${heads.map(() => '---').join('|')}|`, ...rows.slice(0, max).map(r => `| ${r.map(cell).join(' | ')} |`)); if (rows.length > max) out.push('', `...and ${rows.length - max} more. Use \`node .agents/kit-tools/impact.cjs <name>\` to look one up.`); out.push(''); };
const code = p.files.filter(f => !f.test), what = f => f.info.say || (f.info.names.length ? 'Offers ' + f.info.names.slice(0, 4).join(', ') : ''), file = path.join(root, 'docs', 'MAP.md');
const START = '<!-- notes: written by hand, kept when the map is made again -->', END = '<!-- /notes -->', before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : '';
if (before && !before.includes(START) && !args.includes('--force')) { console.error('docs/MAP.md exists, but this tool did not make it. Nothing was changed. Rename it, or use --force.'); process.exit(1); }
const notes = before.includes(START) ? before.slice(before.indexOf(START) + START.length, before.indexOf(END)).trim() : 'Write here what a tool cannot see: what the product does in two sentences, the most important journey, how the parts start, and dangerous places.';

out.push('# Project map', '', `Made by \`node .agents/kit-tools/map.cjs\` on ${new Date().toISOString().slice(0, 10)}. Make it again after adding pages, API addresses, tables or files. Only the notes are written by hand.`, '', '## Notes', '', START, notes, END, '');
for (const x of p.problems) out.push(`> **Warning:** ${x}`, '');
out.push('## Parts', '');
table(['Part', 'Job', 'Folder', 'Code files', 'Lines', 'Test files'], p.parts.map(x => [x.name, x.job || '', slash(path.relative(root, x.dir)) || '.', x.files.filter(f => !f.test).length, x.files.filter(f => !f.test).reduce((n, f) => n + f.lines, 0), x.files.filter(f => f.test).length]));
if (p.pages.length) { out.push('## Pages', ''); table(['Page', 'What it does', 'Lines'], p.pages.map(f => [where(p, f), what(f), f.lines])); }
if (p.routes.length) { out.push('## API', ''); table(['Address', 'Written in', 'Called from'], [...p.routes].sort((a, b) => show(a.segs) < show(b.segs) ? -1 : 1).map(r => [`${r.method} ${show(r.segs)}`, where(p, r.file, r.line), [...new Set((r.from || []).map(c => where(p, c.file, c.line)))].slice(0, 4).join(', ') || 'no call found']), 150); }
if (p.tables.length) { out.push('## Tables', ''); table(['Table', 'Written in', 'Used by files'], p.tables.map(t => [t.name, where(p, t.file, t.line), t.file.usedBy.size])); }
const shared = code.filter(f => f.usedBy.size > 1).sort((a, b) => b.usedBy.size - a.usedBy.size);
if (shared.length) { out.push('## Shared files', '', 'Look here before writing a new helper. A change here reaches many places.', ''); table(['File', 'What it does', 'Names', 'Used by'], shared.map(f => [where(p, f), f.info.say, f.info.names.slice(0, 5).join(', '), f.usedBy.size]), 40); }
const folders = {}; for (const f of code) { const d = f.rel.includes('/') ? f.rel.slice(0, f.rel.lastIndexOf('/')) : '(top folder)', k = f.part.name + '|' + d; (folders[k] ||= []).push(f); }
out.push('## Folders', ''); table(['Folder', 'Files', 'For example'], Object.entries(folders).map(([k, v]) => [(p.parts.length > 1 ? k.replace('|', ': ') : k.split('|')[1]), v.length, v.sort((a, b) => b.lines - a.lines).slice(0, 4).map(f => f.rel.split('/').pop()).join(', ')]), 80);
const big = code.filter(f => f.lines > 400 && f.ext !== 'sql').sort((a, b) => b.lines - a.lines);
if (big.length) { out.push('## Very long files', '', 'Hard to change safely. Split them when you work there anyway.', ''); table(['File', 'Lines'], big.map(f => [where(p, f), f.lines]), 15); }
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n');
for (const x of p.problems) console.log('Warning: ' + x);
console.log(`Wrote docs/MAP.md: ${p.parts.length} part(s), ${p.pages.length} pages, ${p.routes.length} API addresses, ${p.tables.length} tables, ${p.files.length} files read.`);
if (!p.configured && p.parts.length === 1) console.log('If this product has more folders (for example a website and a backend), add them:  node .agents/kit-tools/map.cjs --init "../other-folder"');
