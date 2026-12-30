// Checks everything that needs the internet: documentation servers, package registries, official pages.  node test-online.cjs
const fs = require('fs'), os = require('os'), path = require('path'), { execFile } = require('child_process');
const T = path.join(__dirname, 'kit', '.agents', 'kit-tools'), R = path.join(__dirname, 'kit', '.agents', 'skills', 'use-stack', 'references');
const run = (tool, ...a) => new Promise(d => execFile(process.execPath, [path.join(T, tool), ...a], { cwd: os.tmpdir(), timeout: 60000, maxBuffer: 1e7 }, (e, out, err) => d({ ok: !e, out: out + err })));
const servers = [...fs.readFileSync(path.join(T, 'docs.cjs'), 'utf8').matchAll(/^  '?([\w-]+)'?: \['https/gm)].map(m => m[1]);
const ask = { context7: ['react', 'useState'], deepwiki: ['expressjs/express', 'What is a router?'] }, bad = [];
const pages = [...new Set(fs.readdirSync(R).flatMap(f => fs.readFileSync(path.join(R, f), 'utf8').match(/\b(?:[a-z0-9-]+\.)+(?:com|org|dev|io|app|net|sh|cc|co|rs)(?:\/[a-z0-9_./-]*[a-z0-9])?/g) || []))].filter(x => !/example|^server\.|\.\w+\.js/.test(x));
(async () => {
  await Promise.all([
    ...servers.map(async s => { const r = await run('docs.cjs', 'ask', s, ...(ask[s] || ['getting started'])); if (!r.ok || r.out.length < 200) bad.push(`docs server ${s}: ${r.out.slice(0, 150)}`); }),
    run('versions.cjs', 'npm:react', 'pypi:django', 'maven:org.postgresql:postgresql', 'nuget:Serilog', 'go:github.com/gin-gonic/gin', 'crates:axum', 'composer:laravel/framework', 'gem:rails', 'pub:http', 'eol:nodejs').then(r => { if (!r.ok || /could not be/.test(r.out)) bad.push('versions: ' + r.out); }),
    // 401 and 403 mean that the page exists but does not like programs.
    ...pages.map(async p => { try { const r = await fetch('https://' + p, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(30000) }); if (!r.ok && ![401, 403, 429].includes(r.status)) bad.push(`page ${p}: ${r.status}`); } catch (e) { bad.push(`page ${p}: ${e.message}`); } }),
  ]);
  console.log(bad.length ? 'Look at these:\n  ' + bad.join('\n  ') : `All good: ${servers.length} documentation servers, 10 registries, ${pages.length} official pages.`); process.exit(bad.length ? 1 : 0);
})();
