#!/usr/bin/env node
// Runs every check of every part and shows one table.   node .agents/kit-tools/check-all.cjs [part] [--list] [--minutes 10]
// It uses the project's own commands. Other commands for a part: "checks": ["command", ...] in docs/PROJECTS.json
const fs = require('fs'), os = require('os'), path = require('path'), { spawn, spawnSync } = require('child_process');
const { loadParts, readProject, json, read } = require('./lib.cjs'), { compare } = require('./api-check.cjs');
const win = process.platform === 'win32', argv = process.argv.slice(2), at = argv.indexOf('--minutes');
const minutes = at >= 0 ? Number(argv[at + 1]) || 10 : 10, only = argv.find((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1));
const root = process.cwd(), { parts, problems } = loadParts(root), has = (d, f) => fs.existsSync(path.join(d, f));

function steps(p) {
  if (Array.isArray(p.checks)) return p.checks.map(c => ({ name: c, cmd: c }));
  const d = p.dir, out = [], pkg = json(path.join(d, 'package.json'));
  if (pkg) {
    const s = pkg.scripts || {}, up = f => { for (let x = d; ; x = path.dirname(x)) { if (has(x, f)) return true; if (x === path.dirname(x)) return false; } };
    const pm = up('pnpm-lock.yaml') ? 'pnpm' : up('yarn.lock') ? 'yarn' : up('bun.lockb') || up('bun.lock') ? 'bun' : 'npm';
    if (Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).length && !up('node_modules')) return [{ name: 'packages', fail: `Packages are not installed. Run "${pm} install" in ${d}` }];
    const pick = (label, names) => { const n = names.find(x => s[x] && !/no test specified/.test(s[x])); if (n) out.push({ name: label, cmd: `${pm} run ${n}` }); };
    pick('types', ['typecheck', 'type-check', 'check-types', 'tsc']); pick('lint', ['lint', 'lint:check']); pick('tests', ['test:ci', 'test', 'test:unit']); pick('build', ['build']);
  }
  if (has(d, 'pom.xml')) out.push({ name: 'build + tests', cmd: has(d, 'mvnw') ? (win ? '.\\mvnw.cmd -q -B test' : 'sh ./mvnw -q -B test') : 'mvn -q -B test' });
  else if (has(d, 'build.gradle') || has(d, 'build.gradle.kts')) out.push({ name: 'build + tests', cmd: has(d, 'gradlew') ? (win ? '.\\gradlew.bat -q check' : 'sh ./gradlew -q check') : 'gradle -q check' });
  if (has(d, 'pyproject.toml') || has(d, 'requirements.txt') || has(d, 'manage.py')) {
    const py = ['.venv', 'venv'].map(v => path.join(d, v, win ? 'Scripts/python.exe' : 'bin/python')).find(fs.existsSync), run = py ? `"${py}"` : win ? 'python' : 'python3';
    if (/pytest/.test(read(path.join(d, 'pyproject.toml')) + read(path.join(d, 'requirements.txt')) + read(path.join(d, 'requirements-dev.txt'))) || has(d, 'pytest.ini') || has(d, 'conftest.py')) out.push({ name: 'tests', cmd: `${run} -m pytest -q` });
    else if (has(d, 'manage.py')) out.push({ name: 'tests', cmd: `${run} manage.py test` });
    else if (has(d, 'tests')) out.push({ name: 'tests', cmd: `${run} -m unittest discover -s tests` });
  }
  if (has(d, 'go.mod')) out.push({ name: 'build', cmd: 'go build ./...' }, { name: 'tests', cmd: 'go test ./...' });
  if (has(d, 'Cargo.toml')) out.push({ name: 'build + tests', cmd: 'cargo test -q' });
  if (fs.readdirSync(d).some(f => /\.(sln|csproj)$/.test(f))) out.push({ name: 'build + tests', cmd: 'dotnet test --nologo -v q' });
  if (has(d, 'pubspec.yaml')) out.push({ name: 'tests', cmd: 'flutter test' });
  return out;
}

// Common causes that have nothing to do with the code.
const HINT = [[/release version (\d+) not supported|class file version|UnsupportedClassVersionError/, 'The Java on this computer is older than this part needs. Point JAVA_HOME to a newer JDK.'], [/is not recognized as an internal|command not found|ENOENT.*spawn/, 'A program is missing on this computer.'], [/Cannot find module|ERR_MODULE_NOT_FOUND|ModuleNotFoundError/, 'A package may not be installed. Install the packages again.'], [/ECONNREFUSED|Connection refused/, 'A server or database that the check needs is not running.'], [/EADDRINUSE|Port \d+ (is|was) already in use/, 'The port is used by another program.']];
const logs = path.join(os.tmpdir(), 'kit-check-' + process.pid), rows = [];
const run = (p, s) => new Promise(done => {
  if (s.fail) return done({ ok: false, sec: 0, say: s.fail, out: '' });
  const t0 = Date.now(), file = path.join(logs, `${p.name}-${s.name}`.replace(/[^\w-]+/g, '_') + '.log'), log = fs.createWriteStream(file);
  let out = '', late = false;
  const c = spawn(s.cmd, { cwd: p.dir, shell: true, detached: !win, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, CI: 'true', NO_COLOR: '1', FORCE_COLOR: '0' } });
  const take = b => { log.write(b); out = (out + b).slice(-20000); };
  c.stdout.on('data', take); c.stderr.on('data', take);
  // Stops the check and everything that this check started, nothing else.
  const timer = setTimeout(() => { late = true; if (win) spawnSync('taskkill', ['/pid', String(c.pid), '/T', '/F'], { windowsHide: true }); else try { process.kill(-c.pid, 'SIGKILL'); } catch { /* already gone */ } }, minutes * 60000);
  const end = (code, err) => { clearTimeout(timer); log.end(); done({ ok: code === 0 && !late, sec: Math.round((Date.now() - t0) / 1000), say: late ? `stopped after ${minutes} minutes` : err || (code !== 0 && (HINT.find(h => h[0].test(out)) || [])[1]) || '', out, file }); };
  c.on('error', e => end(1, e.message)); c.on('close', code => end(code));
});

(async () => {
  const chosen = parts.filter(p => !only || p.name === only);
  if (!chosen.length) { console.error(`No part is called "${only}". Parts: ${parts.map(p => p.name).join(', ')}`); process.exit(1); }
  const plan = chosen.map(p => ({ p, list: steps(p) }));
  if (argv.includes('--list')) { for (const { p, list } of plan) console.log(`${p.name}  (${p.dir})\n  ${list.map(s => s.cmd || s.fail).join('\n  ') || 'no check found'}`); return; }
  fs.mkdirSync(logs, { recursive: true });
  const failed = [], todo = [...plan];
  // Different folders do not disturb each other, so up to three run together. Inside one folder: one after another.
  await Promise.all([0, 1, 2].map(async () => { for (let x; (x = todo.shift());) {
    if (!x.list.length) rows.push([x.p.name, '-', 'NOT CHECKED', 0, 'no check command was found']);
    for (const s of x.list) { const r = await run(x.p, s); rows.push([x.p.name, s.name, r.ok ? 'PASS' : 'FAIL', r.sec, r.say]); if (!r.ok) failed.push({ x, s, r }); }
  } }));
  if (!only) {
    const p = readProject(root), r = compare(p), bad = r.missing.length + r.method.length;
    if (p.routes.length && p.calls.length) rows.push(['all', 'API agreement', bad ? 'FAIL' : 'PASS', 0, bad ? `${bad} problem(s). Run api-check.cjs` : `${r.good} calls fit`]);
  }
  for (const x of problems) rows.push(['all', 'folders', 'FAIL', 0, x]);
  for (const { x, s, r } of failed) if (r.out) console.log(`\n--- ${x.p.name}, ${s.name}: ${s.cmd}\n${r.out.trimEnd().split(/\r?\n/).slice(-40).map(l => l.slice(0, 300)).join('\n')}\n(all output: ${r.file})`);
  const order = [...parts.map(p => p.name), 'all'], w = i => Math.max(...rows.map(r => String(r[i]).length), 6);
  rows.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
  console.log('\n' + [['Part', 'Check', 'Result', 'Sec', ''], ...rows].map(r => [0, 1, 2].map(i => String(r[i]).padEnd(w(i))).join('  ') + '  ' + String(r[3]).padStart(4) + '  ' + r[4]).join('\n'));
  const n = k => rows.filter(r => r[2] === k).length;
  console.log(`\nRESULT: ${n('FAIL') ? 'FAIL' : n('PASS') ? 'PASS' : 'NOTHING WAS CHECKED'}. ${n('PASS')} passed, ${n('FAIL')} failed, ${n('NOT CHECKED')} part(s) without a check.`);
  if (!failed.length) fs.rmSync(logs, { recursive: true, force: true });
  process.exit(n('FAIL') || !n('PASS') ? 1 : 0);
})();
