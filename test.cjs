// Checks the kit:  node test.cjs
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const { spawnSync } = require('child_process');
const A = path.join(__dirname, 'kit', '.agents');
const { decide } = require(path.join(A, 'hooks', 'kit-guard.cjs'));
const head = f => { const m = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/); assert(m, 'no frontmatter: ' + f); return m[1]; };

for (const f of fs.readdirSync(path.join(A, 'rules'))) { const h = head(path.join(A, 'rules', f)); assert(/^trigger: (always_on|glob|manual|model_decision)$/m.test(h), f); assert(/^description: /m.test(h), f); }
for (const s of fs.readdirSync(path.join(A, 'skills'))) { const f = path.join(A, 'skills', s, 'SKILL.md'), h = head(f); assert(h.includes(`name: ${s}`), s); assert(/^description: .{60,}/m.test(h), s); assert(!/^description: .*: /m.test(h), 'colon breaks YAML: ' + s); assert(fs.statSync(f).size < 24000);
  const names = fs.readdirSync(path.join(A, 'skills')), body = fs.readFileSync(f, 'utf8');
  for (const [, r] of body.matchAll(/`(references\/[^`]+)`/g)) assert(fs.existsSync(path.join(A, 'skills', s, r)), `${s} names a missing file: ${r}`);
  for (const [, r] of body.matchAll(/`([a-z-]+)` skill/g)) assert(names.includes(r), `${s} names a missing skill: ${r}`); }
// Every path and skill that the kit mentions exists, every guide is mentioned somewhere, and files fit Antigravity's limits.
const all = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? all(path.join(d, e.name)) : [path.join(d, e.name)]);
const skills = fs.readdirSync(path.join(A, 'skills')), md = all(A).filter(f => f.endsWith('.md')), used = new Set(), ruleBytes = [];
for (const f of md) {
  const body = fs.readFileSync(f, 'utf8'), size = Buffer.byteLength(body);
  assert(size < 24000, 'too large: ' + f); if (f.includes(`${path.sep}rules${path.sep}`)) ruleBytes.push(size);
  assert(!/coderoof/i.test(body), 'only for one project: ' + f);
  for (const [, r] of body.matchAll(/\.agents\/(skills\/[\w/-]+\.md)/g)) { assert(fs.existsSync(path.join(A, r)), `${f} names a missing file: ${r}`); used.add(path.join(A, r)); }
  for (const [, r] of body.matchAll(/`((?:references|templates)\/[\w-]+\.md)`/g)) used.add(path.join(path.dirname(f), r));
}
for (const f of md.filter(f => /references|templates/.test(f))) assert(used.has(f), 'nobody opens this guide: ' + f);
for (const f of ['README.md', path.join('kit', '.agents', 'rules', 'kit-05-senior-partner.md')]) for (const [, s] of fs.readFileSync(path.join(__dirname, f), 'utf8').matchAll(/`\/?([a-z]+-[a-z]+(?:-[a-z]+)?)`/g)) if (!['kit-guard', 'kit-finish', 'kit-tools', ...fs.readdirSync(path.join(A, 'agents')).map(a => a.replace('.md', ''))].includes(s)) assert(skills.includes(s), `${f} names a missing skill: ${s}`);
for (const s of skills) assert(fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8').includes('`/' + s + '`'), 'README does not list ' + s);
assert(ruleBytes.reduce((x, y) => x + y, 0) < 40000, 'rules use too much of every chat');
const agents = fs.readdirSync(path.join(A, 'agents')).map(a => a.replace('.md', '')), rule5 = fs.readFileSync(path.join(A, 'rules', 'kit-05-senior-partner.md'), 'utf8');
for (const a of agents) assert(rule5.includes('`' + a + '`') && fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8').includes('`' + a + '`'), 'nobody knows this agent: ' + a);
for (const f of md) for (const [, a] of fs.readFileSync(f, 'utf8').matchAll(/`(kit-[a-z]+)`/g)) assert(agents.includes(a) || ['kit-guard', 'kit-finish', 'kit-tools'].includes(a), `${f} names a missing agent: ${a}`);
for (const f of ['HOW-TO-WORK.md', 'PROMPTS.md']) for (const [, s] of fs.readFileSync(path.join(__dirname, f), 'utf8').matchAll(/(?:^|[`\s(])\/([a-z]+(?:-[a-z]+)*)\b(?![\/.])/gm)) assert(skills.includes(s), `${f} names a missing skill: /${s}`);
for (const a of fs.readdirSync(path.join(A, 'agents'))) assert(head(path.join(A, 'agents', a)).includes('name: ' + a.replace('.md', '')), a);

// Every tool that a skill names exists and starts, and every tool is used.
const tools = path.join(A, 'kit-tools'), named = new Set(md.flatMap(f => [...fs.readFileSync(f, 'utf8').matchAll(/kit-tools\/([\w-]+\.cjs)/g)].map(m => m[1])));
for (const t of named) assert(fs.existsSync(path.join(tools, t)), 'missing tool: ' + t);
for (const t of fs.readdirSync(tools)) { assert(t === 'lib.cjs' || named.has(t), 'nobody uses this tool: ' + t); assert.strictEqual(spawnSync(process.execPath, ['--check', path.join(tools, t)]).status, 0, t); }

const cases = {
  force_ask: ['git push', 'git push origin main', 'git -C app push', 'npm test && git push', 'git reset --hard HEAD~1', 'git clean -fd', 'git checkout -- .', 'git restore .', 'rm -rf node_modules', 'rm -r build', 'Remove-Item dist -Recurse -Force', 'rmdir /s /q dist', 'mysql -e "DROP TABLE users"', 'npm publish', 'npx vercel --prod', 'cat .env', 'Get-Content .env', 'git push --force-with-lease'],
  deny: ['rm -rf /', 'rm -rf ~', 'rm -rf C:/', 'Remove-Item C:\\ -Recurse -Force', 'rmdir /s /q C:\\', 'format d:', 'git push --force', 'git push -f origin main'],
  none: ['npm test', 'git status', 'git diff', 'git log --oneline', 'npm run build', 'git checkout -b new', 'git checkout main', 'node server.js', 'cat .env.example', 'rm old.txt', 'npm run format', 'git commit -m "explain push button"', 'prettier --write .', 'type README.md', 'dir /s'],
};
let n = 0;
for (const [want, list] of Object.entries(cases)) for (const c of list) { assert.strictEqual(decide(c).decision ?? 'none', want, c); n++; }

const run = (...a) => spawnSync(process.execPath, [path.join(__dirname, 'install.cjs'), ...a], { encoding: 'utf8' });
const p = fs.mkdtempSync(path.join(os.tmpdir(), 'kit test '));
try {
  fs.mkdirSync(path.join(p, '.agents', 'skills', 'fix-bug'), { recursive: true });
  const mine = path.join(p, '.agents', 'skills', 'fix-bug', 'SKILL.md'), hf = path.join(p, '.agents', 'hooks.json');
  fs.writeFileSync(mine, 'my own skill'); fs.writeFileSync(hf, JSON.stringify({ coderoof: { enabled: true, Stop: [] } }));
  assert.strictEqual(run(p).status, 0); assert.strictEqual(run(p).status, 0);
  assert.strictEqual(fs.readFileSync(mine, 'utf8'), 'my own skill');
  const h = JSON.parse(fs.readFileSync(hf, 'utf8')); assert(h.coderoof && h['kit-guard']);
  const cmd = h['kit-guard'].PreToolUse[0].hooks[0].command;
  const hook = i => spawnSync(cmd, { shell: true, input: i, encoding: 'utf8', cwd: path.join(p, '.agents') }).stdout;
  assert.strictEqual(JSON.parse(hook(JSON.stringify({ toolCall: { name: 'run_command', args: { CommandLine: 'git push' } } }))).decision, 'force_ask');
  assert.strictEqual(hook(JSON.stringify({ toolCall: { name: 'run_command', args: { CommandLine: 'npm test' } } })), '{}');
  assert.strictEqual(JSON.parse(hook('broken')).decision, 'force_ask');

  // "No shortcuts": what the AI wrote for this request is looked at when it wants to stop.
  const log = path.join(p, 'chat log.jsonl'), finish = h['kit-finish'].Stop[0].command;
  const stop = (body, answer = 'Done! Everything works.', more = {}, file = 'src/app.js') => {
    fs.mkdirSync(path.dirname(path.join(p, file)), { recursive: true }); fs.writeFileSync(path.join(p, file), body.now ?? body);
    fs.writeFileSync(log, [{ type: 'USER_INPUT', source: 'USER_EXPLICIT', content: 'add login' }, { type: 'PLANNER_RESPONSE', source: 'MODEL', tool_calls: [{ name: 'write_to_file', args: { TargetFile: path.join(p, file), CodeContent: body.wrote ?? body } }] }, { type: 'PLANNER_RESPONSE', source: 'MODEL', content: answer }].map(x => JSON.stringify(x)).join('\n') + '\n{half a line');
    const r = spawnSync(finish, { shell: true, encoding: 'utf8', cwd: path.join(p, '.agents'), input: JSON.stringify({ hookEventName: 'Stop', transcriptPath: log, terminationReason: 'NO_TOOL_CALL', ...more }) });
    assert.strictEqual(r.status, 0); return r.stdout ? JSON.parse(r.stdout) : null;
  };
  for (const [bad, what] of [
    ['function login(u) {\n  // TODO: check the password\n  return true;\n}', 'left for later'], ['save();\n// ... rest of the code stays the same', 'cut off'], ['// ...\nx();', 'cut off'], ['/* existing code here */', 'cut off'],
    ["function pay() { throw new Error('Not implemented'); }", 'not implemented'], ['// In a real app you would ask the server\nconst ok = true;', 'only pretends'], ['// mock data for now\nconst users = [];', 'only pretends'], ['function send(x) {}', 'empty function'],
    ['<button onClick={() => {}}>Save</button>', 'empty function'], ['try { save(); } catch (e) {}', 'swallowed'], ["it.skip('logs in', () => {});", 'switched off'], ['expect(true).toBe(true);', 'proves nothing'], ['<a href="#">Imprint</a>', 'does nothing'], ["alert('Coming soon');", 'does nothing'],
  ]) { const o = stop(bad); assert(o && o.decision === 'continue' && o.reason.includes(what) && o.reason.includes('src/app.js:'), `not noticed: ${bad}`); }
  assert(stop('def f():\n    pass', 'Done!', {}, 'src/a.py')); assert(stop('try {\n  save();\n} catch (e) {\n}')); assert(stop('def f(x: int) -> int:\n    raise NotImplementedError', 'Done!', {}, 'src/a.py'));
  for (const good of ['const x = { ...rest };', '<input placeholder="Your name">', 'function noop() {}', '// Handles the rest of the request', 'try { a(); } catch (e) { log(e); }', 'const todo = todos[0]; // the todo that was clicked', '<a href="#top">Top</a>', 'fetch(u).catch(() => {});', '// ...and that is why the date comes first']) assert.strictEqual(stop(good), null, `false alarm: ${good}`);
  const bad = '// TODO: check the password';
  assert.strictEqual(stop(bad, 'The form is there. The password check is not implemented yet, because no server exists.'), null); // honest
  assert.strictEqual(stop(bad, 'Done!', { continuationActive: true }), null); assert.strictEqual(stop(bad, 'Done!', { terminationReason: 'USER_CANCELED' }), null); assert.strictEqual(stop(bad, 'Done!', { fullyIdle: false }), null);
  assert.strictEqual(stop({ wrote: 'good();', now: `${bad}\ngood();` }), null); // it was there before
  assert.strictEqual(stop({ wrote: bad, now: 'checkPassword(u);' }), null); // repaired meanwhile
  assert.strictEqual(stop(bad, 'Done!', {}, 'docs/notes.md'), null); assert.strictEqual(stop('// mock data for now', 'Done!', {}, 'test/login.test.js'), null);
  for (const input of ['', 'broken', '{}', '{"hookEventName":"Stop","transcriptPath":"C:/Windows/win.ini"}']) assert.strictEqual(spawnSync(finish, { shell: true, encoding: 'utf8', input }).stdout, '');
  h['kit-finish'].enabled = false; fs.writeFileSync(hf, JSON.stringify(h)); run(p); assert.strictEqual(JSON.parse(fs.readFileSync(hf, 'utf8'))['kit-finish'].enabled, false);
  assert.strictEqual(run(p, '--remove').status, 0);
  assert.strictEqual(fs.readFileSync(mine, 'utf8'), 'my own skill');
  assert.deepStrictEqual(Object.keys(JSON.parse(fs.readFileSync(hf, 'utf8'))), ['coderoof']);
  assert(!fs.existsSync(path.join(p, '.agents', 'rules')));
  fs.writeFileSync(hf, '{bad'); assert.strictEqual(run(p).status, 1); assert(!fs.existsSync(path.join(p, '.agents', 'rules')));
} finally { fs.rmSync(p, { recursive: true, force: true }); }
require('./test-tools.cjs');
console.log(`All good: ${n} commands, ${skills.length} skills, ${agents.length} agents, ${used.size} guides, all rules and skills, install, keep your files, hook and remove.`);
