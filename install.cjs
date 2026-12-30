#!/usr/bin/env node
// Copies the kit into a project.  node install.cjs "C:\path\to\project" [--update | --remove]
// Your own files are never overwritten: a different file with the same name is kept and reported.
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const mode = args.includes('--remove') ? 'remove' : args.includes('--update') ? 'update' : 'install';
const target = args.find(a => !a.startsWith('--'));
const stop = msg => { console.error(msg); process.exit(1); };
if (!target) stop('Give the project folder:  node install.cjs "C:\\path\\to\\project"');
const project = path.resolve(target);
if (!fs.existsSync(project) || !fs.statSync(project).isDirectory()) stop(`Folder not found: ${project}`);

const from = path.join(__dirname, 'kit', '.agents');
const to = path.join(project, '.agents');
const hooksFile = path.join(to, 'hooks.json');
const text = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

// Read hooks.json first, so a broken file stops us before anything is copied.
let hooks = {};
if (fs.existsSync(hooksFile)) {
  try { hooks = JSON.parse(text(hooksFile).replace(/^\uFEFF/, '') || '{}'); }
  catch (e) { stop(`${hooksFile} is not valid JSON. Nothing was changed. (${e.message})`); }
}

const done = [], kept = [];
for (const src of walk(from)) {
  const rel = path.relative(from, src), dst = path.join(to, rel);
  const exists = fs.existsSync(dst), same = exists && text(dst) === text(src);
  if (mode === 'remove') {
    if (same) {
      fs.unlinkSync(dst); done.push(rel);
      const dir = path.dirname(dst);
      if (dir !== to && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
    } else if (exists) kept.push(rel);
    continue;
  }
  if (same) continue;
  if (exists && mode !== 'update') { kept.push(rel); continue; }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (exists) fs.copyFileSync(dst, `${dst}.bak`);
  fs.copyFileSync(src, dst); done.push(rel);
}

if (mode === 'remove') { delete hooks['kit-guard']; delete hooks['kit-finish']; }
else {
  const run = f => ({ type: 'command', timeout: 10, command: `node "${path.join(to, 'hooks', f).replace(/\\/g, '/')}"` });
  // A user who switched one of them off keeps it off, also after an update.
  const off = k => (hooks[k] && hooks[k].enabled === false ? { enabled: false } : {});
  hooks['kit-guard'] = { ...off('kit-guard'), PreToolUse: [{ matcher: 'run_command', hooks: [run('kit-guard.cjs')] }] };
  hooks['kit-finish'] = { ...off('kit-finish'), Stop: [run('kit-finish.cjs')] };
}
if (mode !== 'remove' || fs.existsSync(hooksFile)) {
  if (Object.keys(hooks).length) fs.writeFileSync(hooksFile, JSON.stringify(hooks, null, 2) + '\n');
  else fs.unlinkSync(hooksFile);
}

console.log(`${mode === 'remove' ? 'Removed' : 'Installed'} ${done.length} file(s) ${mode === 'remove' ? 'from' : 'in'} ${to}`);
if (kept.length) console.log(`Kept because they differ from the kit:\n  ${kept.join('\n  ')}`);
if (mode !== 'remove') console.log('Now reload Antigravity and start a new chat.');
