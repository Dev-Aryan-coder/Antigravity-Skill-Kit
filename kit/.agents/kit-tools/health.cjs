#!/usr/bin/env node
// Looks for things that make a project hard or dangerous to work on.   node .agents/kit-tools/health.cjs [--all] [--save] [--online]
// --save adds one line to docs/HEALTH.md, so you see whether it gets better. --online also asks npm for known security holes.
// Reads only. It never opens .env files and never prints a secret, only its place.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { readProject, where, read, json } = require('./lib.cjs');
const argv = process.argv.slice(2), all = argv.includes('--all'), root = process.cwd(), p = readProject(root), found = { Stop: [], Important: [], Later: [] };
const say = (level, title, list, why) => { list = [...new Set(list)]; if (list.length) found[level].push({ title, list, why }); };
const git = (d, ...a) => { const r = spawnSync('git', ['-c', 'core.quotepath=off', ...a], { cwd: d, encoding: 'utf8', maxBuffer: 64e6, windowsHide: true }); return r.status === 0 ? r.stdout.split('\n').filter(Boolean) : null; };
const label = (part, f) => (p.parts.length > 1 ? part.name + ': ' : '') + f, code = p.files.filter(f => !f.test);
const hits = (files, re, use = 'code') => files.flatMap(f => { const out = []; for (const m of f[use].matchAll(re)) out.push(where(p, f, f[use].slice(0, m.index).split('\n').length)); return out; });

// ---- secrets
const SECRET = /\b(sk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,}|gsk_[A-Za-z0-9]{30,}|sk_live_[A-Za-z0-9]{16,}|rk_live_[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,}|xox[abprs]-[A-Za-z0-9-]{20,}|npm_[A-Za-z0-9]{36})\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/;
const ASSIGNED = /\b\w*(?:password|passwd|secret|api_?key|private_?key|access_?token)\w*["']?\s*[:=]\s*(["'])((?:(?!\1)[^\s\\]){8,})\1/gi;
const FAKE = /example|change|your|xxx|placeholder|dummy|test|sample|demo|fake|<|\$\{|\{\{|process\.env|^[*.x-]+$|^[a-z]+([ _.-][a-z]+)*$/i;
// Invented keys such as sk-abcdef123456 or gsk_AAAA are not secrets.
const invented = k => /abcdef|012345|123456|(.)\1\1\1/i.test(k) || new Set(k).size < 12, inTest = f => /(^|\/)(tests?|__tests__|spec|fixtures?|demos?|examples?)\/|\.(test|spec)\.\w+$/i.test(f);
const secrets = [], inTests = [], maybe = [], envs = [], keep = [], big = [];
for (const part of p.parts) {
  const tracked = git(part.dir, 'ls-files'); part.git = !!tracked;
  for (const f of tracked || []) {
    if (/(^|\/)\.env(\.(?!example|sample|template|dist)[\w.]+)?$/.test(f)) { envs.push(label(part, f)); continue; }
    if (/\.(pem|key|p12|pfx|jks|keystore)$/.test(f)) keep.push(label(part, f));
    if (/(^|\/)(node_modules|dist|build|target|\.next|__pycache__)\//.test(f)) { big.push(label(part, f.split('/').slice(0, 1 + f.split('/').findIndex(s => /^(node_modules|dist|build|target|\.next|__pycache__)$/.test(s))).join('/') + '/')); continue; }
    let size = 0; try { size = fs.statSync(path.join(part.dir, f)).size; } catch { continue; }
    if (size > 5e6) big.push(`${label(part, f)} (${Math.round(size / 1e6)} MB)`);
    if (size > 1e6 || /\.(png|jpe?g|gif|webp|ico|pdf|zip|vsix|jar|woff2?|ttf|mp4|lock)$|package-lock\.json$|pnpm-lock/i.test(f) || /^\.agents\//.test(f)) continue;
    const text = read(path.join(part.dir, f)), lines = text.split('\n');
    lines.forEach((l, i) => { const k = SECRET.exec(l); if (k && (k[0].startsWith('-----') || !invented(k[0])) && !/example|xxxx/i.test(l)) (inTest(f) ? inTests : secrets).push(`${label(part, f)}:${i + 1}`); else if (!/(^|\/)(tests?|__tests__|spec|docs?|demos?|examples?)\/|\.(md|test\.\w+|spec\.\w+)$/i.test(f)) for (const m of l.matchAll(ASSIGNED)) if (!FAKE.test(m[2])) maybe.push(`${label(part, f)}:${i + 1}`); });
  }
}
say('Stop', 'Secret keys inside files that git keeps', secrets, 'Make a new key at the provider first, then remove the old one. Deleting the line is not enough, because git remembers it.');
say('Stop', 'Settings files with real values are in git', envs, 'Take the file out of git, add it to .gitignore, and change every value in it.');
say('Important', 'Looks like a key inside a test or demo', inTests, 'Probably invented. Make sure, because a real one must be changed.');
say('Important', 'Key files in git', keep, 'Private keys belong in a secret store.');
say('Important', 'Looks like a password or key written into the code', maybe, 'Open each place. If it is real, move it to the settings and change it.');
say('Important', 'No git, so there is no way back', p.parts.filter(x => !x.git).map(x => x.name), 'Start with: git init, then a first commit.');
say('Important', '.env is not ignored', p.parts.filter(x => x.git && fs.existsSync(path.join(x.dir, '.env')) && spawnSync('git', ['check-ignore', '-q', '.env'], { cwd: x.dir }).status === 1).map(x => x.name), 'One wrong commit would publish it.');

// ---- dangerous or unfinished code
say('Later', 'Errors that are swallowed without a word', hits(code, /catch\s*(?:\([^)]*\))?\s*\{\s*\}|except[^:\n]*:\s*\n\s*pass\b(?!.*#)/g, 'src'), 'The user sees nothing and you find nothing. Say why it is safe, or handle it.');
const sql = code.flatMap(f => [...f.code.matchAll(/\.(?:query|execute|raw|\w*Unsafe|createQuery|createNativeQuery)\(\s*(?:`(?:[^`$]|\$(?!\{))*\$\{|f["'][^"'\n]*\{|["'][^"'\n]*["']\s*\+|["'][^"'\n]*%s[^"'\n]*["']\s*%)/g)].filter(m => /\b(select|insert|update|delete|from|where)\b/i.test(m[0]) && f.masked[m.index] === '.').map(m => where(p, f, f.code.slice(0, m.index).split('\n').length)));
say('Important', 'Text is built into a database command', sql, 'Use parameters. If a value comes from a user, this is a security hole.');
say('Important', 'Tests that are switched off or run alone', hits(p.files.filter(f => f.test), /\b(?:it|test|describe)\.(?:skip|only)\b|\bx(?:it|describe)\(|@Disabled\b|@Ignore\b|pytest\.mark\.skip\b/g), '".only" also switches off all other tests in the file.');
say('Later', 'Type checks silenced', hits(code, /@ts-ignore|@ts-nocheck|eslint-disable(?!-next-line)|#\s*type:\s*ignore/g, 'src'), 'Each one can hide a real mistake.');
say('Later', 'Reminders in the code', hits(code, /(?:\/\/|#|\/?\*|--)\s*(?:TODO|FIXME|HACK)\b/g, 'src'), 'Do it, plan it or delete it.');
say('Later', 'Own computer as fixed address', hits(code.filter(f => !/config|\.cjs$|\.config\./.test(f.rel)), /["'`]https?:\/\/(?:localhost|127\.0\.0\.1)/g), 'Fine as a default for development. Wrong if it reaches live.');

// ---- structure
const large = code.filter(f => f.lines > 600).sort((a, b) => b.lines - a.lines);
say('Later', 'Very long files', large.map(f => `${where(p, f)} (${f.lines} lines)`), 'Hard to change safely, also for an AI. Split when you work there anyway.');
const users = [...code].filter(f => f.usedBy.size >= 5), reach = new Set(p.files.filter(f => f.test)); for (const f of reach) for (const u of f.uses || []) reach.add(u);
const testless = p.parts.filter(x => x.files.length > 5 && !x.files.some(f => f.test));
say('Important', 'Parts without any test', testless.map(x => x.name), 'Start with one test of the main journey.');
say('Later', 'Used in many places, but no test uses it, also not through others', users.filter(f => !/^(java|kt|cs)$/.test(f.ext) && !reach.has(f) && !testless.includes(f.part)).sort((a, b) => b.usedBy.size - a.usedBy.size).map(f => `${where(p, f)} (used by ${f.usedBy.size})`), 'A mistake here breaks many things at once.');
const rings = []; { const state = new Map(), stack = []; const go = f => { state.set(f, 1); stack.push(f); for (const u of f.uses || []) { if (u === f || u.ext === 'java' || u.ext === 'kt' || u.ext === 'cs') continue; if (state.get(u) === 1) rings.push(stack.slice(stack.indexOf(u)).map(x => x.rel).join(' -> ') + ' -> ' + u.rel); else if (!state.has(u)) go(u); } stack.pop(); state.set(f, 2); }; for (const f of code) if (!state.has(f)) go(f); }
say('Later', 'Files that need each other in a circle', rings, 'Move the shared piece into a third file.');

// ---- what a new person (or a new chat) needs
const lacks = [], unnamed = [];
for (const x of p.parts) {
  const has = (...n) => n.some(f => fs.existsSync(path.join(x.dir, f))), pkg = json(path.join(x.dir, 'package.json'));
  if (!has('README.md', 'readme.md', 'README.txt', 'README.rst')) lacks.push(`${x.name}: README`);
  if (pkg && Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).length) { let d = x.dir, ok = false; for (;;) { if (['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb'].some(f => fs.existsSync(path.join(d, f)))) { ok = true; break; } const u = path.dirname(d); if (u === d) break; d = u; } if (!ok) lacks.push(`${x.name}: lock file for the packages`); }
  const sample = ['.env.example', '.env.sample', '.env.template'].map(f => read(path.join(x.dir, f))).join('\n') + read(path.join(x.dir, 'README.md'));
  const names = new Set(x.files.filter(f => !f.test).flatMap(f => [...(f.ext === 'py' ? f.code : f.masked).matchAll(/process\.env\.([A-Z][A-Z0-9_]+)|import\.meta\.env\.([A-Z][A-Z0-9_]+)|os\.(?:environ(?:\.get)?|getenv)[[(]\s*["']([A-Z][A-Z0-9_]+)/g)].map(m => m[1] || m[2] || m[3])));
  for (const n of names) if (!/^(NODE_ENV|CI|PATH|HOME|DEV|PROD|MODE|SSR|BASE_URL|NO_COLOR|TEMP|TMP|APPDATA|LOCALAPPDATA|USERPROFILE|USER|SHELL)$/.test(n) && !sample.includes(n)) unnamed.push(`${x.name}: ${n}`);
}
say('Important', 'Settings that the code needs, but nobody explains', unnamed, 'Add the name, without the value, to .env.example.');
say('Later', 'Missing for a new person', lacks, 'Without it, the next person or chat must guess.');
say('Later', 'Large or generated files in git', big, 'They make every copy slow. Ignore them, or use Git LFS.');
if (!fs.existsSync(path.join(root, 'docs', 'MAP.md')) && p.files.length > 60) say('Later', 'No project map', ['docs/MAP.md'], 'Make it with: node .agents/kit-tools/map.cjs');

const holes = [];
if (argv.includes('--online')) for (const x of p.parts) if (fs.existsSync(path.join(x.dir, 'package-lock.json'))) {
  const r = spawnSync('npm audit --json --omit=dev', { cwd: x.dir, shell: true, encoding: 'utf8', maxBuffer: 64e6, timeout: 90000, windowsHide: true }); let j; try { j = JSON.parse(r.stdout); } catch { /* reported below */ }
  if (!j?.metadata) { console.log(`Security holes of ${x.name}: could not be checked.`); continue; }
  for (const [n, v] of Object.entries(j.vulnerabilities || {})) if (/high|critical/.test(v.severity)) holes.push(`${x.name}: ${n} (${v.severity}${v.fixAvailable ? ', a fix exists' : ', no fix yet'})`);
}
say('Important', 'Packages with serious known security holes', holes, 'Check whether your program uses the dangerous part, then upgrade with change-safely.');

for (const x of p.problems) console.log('Problem: ' + x);
console.log(`Health check: ${p.parts.map(x => `${x.name} (${x.files.length} files)`).join(', ')}`);
const count = l => found[l].reduce((n, x) => n + x.list.length, 0);
for (const [l, items] of Object.entries(found)) { if (items.length) console.log(`\n===== ${l} =====`); for (const { title, list, why } of items) { const max = all ? 1e9 : 6; console.log(`\n${title} (${list.length})\n  ${list.slice(0, max).join('\n  ')}${list.length > max ? `\n  ... ${list.length - max} more. Show them with --all` : ''}\n  -> ${why}`); } }
if (!Object.values(found).some(x => x.length)) console.log('\nNothing found.');
console.log(`\nRESULT: ${count('Stop')} stop, ${count('Important')} important, ${count('Later')} later.\nThis tool finds patterns. Open each place before you believe it. It cannot see whether the product works, or whether permissions are right.`);
if (argv.includes('--save')) {
  const f = path.join(root, 'docs', 'HEALTH.md'), old = read(f) || '# Health of the project\n\nOne line for each check. The numbers should go down.\n\n| Date | Stop | Important | Later | Files |\n|---|---|---|---|---|\n';
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, `${old.trimEnd()}\n| ${new Date().toISOString().slice(0, 10)} | ${count('Stop')} | ${count('Important')} | ${count('Later')} | ${p.files.length} |\n`); console.log('Saved in docs/HEALTH.md');
}
process.exit(count('Stop') ? 1 : 0);
