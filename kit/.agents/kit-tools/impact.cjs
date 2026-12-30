#!/usr/bin/env node
// What can a change here break?   node .agents/kit-tools/impact.cjs <file | name | /api/address> ...
// Without anything after it, it looks at the files changed since the last commit.
const path = require('path'), { spawnSync } = require('child_process');
const { readProject, where, show, slash, segments, same } = require('./lib.cjs');
const p = readProject(process.cwd()), ask = process.argv.slice(2), start = new Set(), text = [], onlyRoutes = new Map();
const git = (dir, ...a) => { const r = spawnSync('git', a, { cwd: dir, encoding: 'utf8', windowsHide: true }); return r.status === 0 ? r.stdout.split('\n').filter(Boolean) : []; };

if (!ask.length) for (const part of p.parts) {
  const top = git(part.dir, 'rev-parse', '--show-toplevel')[0]; if (!top) continue;
  for (const f of [...git(top, 'diff', '--name-only', 'HEAD'), ...git(top, 'ls-files', '-o', '--exclude-standard')]) { const hit = p.files.find(x => x.abs.toLowerCase() === slash(path.join(top, f)).toLowerCase()); if (hit) start.add(hit); }
}
for (const word of ask) {
  const a = slash(word).replace(/^[A-Z]:\/.*?\/Git(?=\/)/i, ''); // Git Bash turns /api/x into a Windows path
  const s = a.replace(/^\.\//, ''), files = p.files.filter(f => f.abs === slash(path.resolve(word)) || f.rel === s || f.rel.endsWith('/' + s));
  const routes = s.includes('/') ? p.routes.filter(r => same(segments(s), r.segs)) : [];
  if (files.length) files.forEach(f => start.add(f));
  else if (routes.length) routes.forEach(r => { start.add(r.file); onlyRoutes.set(r.file, [...(onlyRoutes.get(r.file) || []), r]); });
  else { const re = new RegExp(`(?<![\\w$])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w$])`); for (const f of p.files) { const i = f.code.search(re); if (i >= 0) { text.push(where(p, f, f.code.slice(0, i).split('\n').length)); start.add(f); } } }
}
for (const x of p.problems) console.log('Warning: ' + x);
if (!start.size) { console.log(ask.length ? `Nothing found for: ${ask.join(', ')}` : 'No changed code files. Give a file, a name or an address.'); process.exit(ask.length ? 1 : 0); }

// Follow "is used by", and cross from an API file to the programs that call it.
const level = new Map([...start].map(f => [f, 0])), queue = [...start], via = new Map();
while (queue.length) {
  const f = queue.shift(), n = level.get(f); if (n >= 4) continue;
  const mine = n === 0 && onlyRoutes.get(f), next = mine ? [] : [...f.usedBy]; for (const r of mine || f.routes) for (const c of r.from || []) { next.push(c.file); if (!via.has(c.file)) via.set(c.file, `${r.method} ${show(r.segs)}`); }
  for (const t of next) if (!level.has(t)) { level.set(t, n + 1); queue.push(t); }
}
const hit = [...level.keys()], pick = fn => hit.filter(fn), list = (t, a, max = 30) => { if (a.length) console.log(`\n${t} (${a.length})\n  ${a.slice(0, max).join('\n  ')}${a.length > max ? `\n  ...and ${a.length - max} more` : ''}`); };
if (text.length) list(`The name appears in`, text);
else list('Start', [...start].map(f => where(p, f)));
list('Uses it directly', pick(f => level.get(f) === 1 && !f.test).map(f => where(p, f) + (via.has(f) ? `   through ${via.get(f)}` : '')));
list('Reached through others', pick(f => level.get(f) > 1 && !f.test).map(f => `${where(p, f)}   (${level.get(f)} steps)`));
const near = (a, get) => a.filter(x => level.has(get(x))).sort((x, y) => level.get(get(x)) - level.get(get(y)));
list('Pages to try by hand, nearest first', near(p.pages, f => f).map(f => where(p, f)));
list('API addresses that may behave differently, nearest first', near(p.routes, r => r.file).filter(r => !onlyRoutes.has(r.file) || onlyRoutes.get(r.file).includes(r)).map(r => `${r.method} ${show(r.segs)}   (${where(p, r.file, r.line)})`), 40);
list('Tables written here', p.tables.filter(t => start.has(t.file) || level.get(t.file) === 1).map(t => t.name));
const tests = pick(f => f.test).map(f => where(p, f)); list('Tests to run first', tests);
if (!tests.length) console.log('\nNo test reaches this. Write one that describes today\'s behaviour before you change it.');
const parts = new Set(hit.map(f => f.part.name)); if (parts.size > 1) console.log(`\nThis change crosses ${parts.size} parts: ${[...parts].join(', ')}. Old and new versions may run at the same time.`);
console.log('\nThis tool follows imports, class names and API addresses. It cannot see names that are built while the program runs, settings, or stored data. Search for those too.');
