#!/usr/bin/env node
// Current versions from the official package registries, so nobody has to guess.
//   node .agents/kit-tools/versions.cjs                         packages of this project: used, newest, how far behind
//   node .agents/kit-tools/versions.cjs npm:react pypi:django maven:org.postgresql:postgresql eol:nodejs
// Kinds: npm pypi maven nuget go crates composer gem pub, and eol for the end of support (names as on endoflife.date)
const fs = require('fs'), path = require('path'), { loadParts, read, json } = require('./lib.cjs');
const get = async (u, how = 'json') => { const r = await fetch(u, { headers: { 'user-agent': 'versions-tool' }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status === 404 ? 'not found' : 'answer ' + r.status); return r[how](); };
const stable = v => !/(alpha|beta|rc|cr|preview|snapshot|canary|dev|pre|m\d|-)/i.test(v), last = l => l.filter(stable).pop() || l[l.length - 1];
const K = {
  npm: async n => { const j = await get(`https://registry.npmjs.org/${n.replace('/', '%2f')}/latest`); return [j.version, [j.deprecated && 'DEPRECATED: ' + String(j.deprecated).slice(0, 90), j.engines?.node && 'needs Node ' + j.engines.node].filter(Boolean).join('. ')]; },
  pypi: async n => { const j = await get(`https://pypi.org/pypi/${n}/json`); return [j.info.version, j.info.requires_python ? 'needs Python ' + j.info.requires_python : '']; },
  maven: async n => { const [g, a] = n.split(':'), x = await get(`https://repo1.maven.org/maven2/${g.replace(/\./g, '/')}/${a}/maven-metadata.xml`, 'text'); return [last([...x.matchAll(/<version>(.*?)<\/version>/g)].map(m => m[1])), '']; },
  nuget: async n => [last((await get(`https://api.nuget.org/v3-flatcontainer/${n.toLowerCase()}/index.json`)).versions), ''],
  go: async n => [(await get(`https://proxy.golang.org/${n.replace(/[A-Z]/g, c => '!' + c.toLowerCase())}/@latest`)).Version, ''],
  crates: async n => { const j = await get(`https://crates.io/api/v1/crates/${n}`); return [j.crate.max_stable_version || j.crate.max_version, '']; },
  composer: async n => { const j = await get(`https://repo.packagist.org/p2/${n.toLowerCase()}.json`), v = Object.values(j.packages)[0][0]; return [v.version, v.require?.php ? 'needs PHP ' + v.require.php : '']; },
  gem: async n => [(await get(`https://rubygems.org/api/v1/gems/${n}.json`)).version, ''],
  pub: async n => { const j = await get(`https://pub.dev/api/packages/${n}`); return [j.latest.version, j.isDiscontinued ? 'DISCONTINUED' : '']; },
  eol: async n => { const j = await get(`https://endoflife.date/api/${n}.json`), now = new Date().toISOString().slice(0, 10); const ok = j.filter(x => x.eol === false || x.eol > now || x.eol === true && false); return [ok.slice(0, 5).map(x => `${x.cycle}${x.lts && (x.lts === true || x.lts <= now) ? ' LTS' : ''} (${x.eol ? 'until ' + x.eol : 'supported'})`).join(', ') || 'nothing supported', '']; },
};
function project(d) {
  const out = [], add = (k, n, v) => { if (n && !out.some(x => x[0] === k && x[1] === n)) out.push([k, n, String(v || '').trim()]); };
  const p = json(path.join(d, 'package.json')), f = x => read(path.join(d, x));
  // A private registry or a local package is nobody else's business: such names are not sent out.
  const own = new Set([...(f('.npmrc') + f('../.npmrc')).matchAll(/^\s*(@[\w-]+):registry/gm)].map(m => m[1])), priv = /^\s*registry\s*=(?!.*registry\.npmjs\.org)/m.test(f('.npmrc'));
  if (p && !priv) for (const [n, v] of Object.entries({ ...p.dependencies, ...p.devDependencies })) if (!/^(file|link|workspace|git|https?|portal):|\//.test(v) && !own.has(n.split('/')[0])) add('npm', n, json(path.join(d, 'node_modules', n, 'package.json'))?.version || v);
  if (!/index-url/.test(f('requirements.txt') + f('pyproject.toml'))) {
    for (const [, n, v] of f('requirements.txt').matchAll(/^([A-Za-z][\w.-]*)(?:\[[^\]]*\])?\s*((?:[=<>~!]=?)[^;#\s]*)?/gm)) add('pypi', n, v);
    for (const [, list] of f('pyproject.toml').matchAll(/^(?:dependencies|dev)\s*=\s*\[([\s\S]*?)\]\s*$/gm)) for (const [, n, v] of list.matchAll(/["']([A-Za-z][\w.-]*)(?:\[[^\]]*\])?\s*([^"';]*)/g)) add('pypi', n, v);
  }
  const pom = f('pom.xml').replace(/<!--[\s\S]*?-->/g, ''), prop = v => (v || '').replace(/\$\{(.+?)\}/g, (_, k) => (pom.match(new RegExp(`<${k.replace(/\./g, '\\.')}>(.*?)<`)) || [])[1] || '');
  if (!/<repository>/.test(pom)) for (const [, b] of pom.matchAll(/<(?:parent|dependency)>([\s\S]*?)<\/(?:parent|dependency)>/g)) { const t = k => (b.match(new RegExp(`<${k}>(.*?)<`)) || [])[1]; if (t('version')) add('maven', t('groupId') + ':' + t('artifactId'), prop(t('version'))); }
  for (const x of fs.readdirSync(d).filter(x => x.endsWith('.csproj'))) for (const [, n, v] of f(x).matchAll(/PackageReference\s+Include="([^"]+)"\s+Version="([^"]+)"/g)) add('nuget', n, v);
  for (const [, n, v] of f('go.mod').matchAll(/^\s*(?:require\s+)?([\w.-]+\.[a-z]+\/\S+)\s+(v\S+)(?!.*indirect)/gm)) add('go', n, v);
  const cargo = f('Cargo.toml').split(/^\[/m).filter(s => /^(dev-)?dependencies\]/.test(s)).join('\n'); for (const [, n, v] of cargo.matchAll(/^([\w-]+)\s*=\s*(?:"([^"]+)"|\{[^}\n]*version\s*=\s*"[^"]+"[^}\n]*\})/gm)) add('crates', n, v || (cargo.match(new RegExp(`^${n}\\s*=.*?version\\s*=\\s*"([^"]+)"`, 'm')) || [])[1]);
  const c = json(path.join(d, 'composer.json')); if (c && !c.repositories) for (const [n, v] of Object.entries({ ...c.require, ...c['require-dev'] })) if (n.includes('/')) add('composer', n, v);
  const pub = f('pubspec.yaml'); for (const [, b] of pub.matchAll(/^(?:dev_)?dependencies:\s*\n((?:[ \t]+.*\n|\s*\n|#.*\n)*)/gm)) for (const [, n, v] of b.matchAll(/^  ([a-z_0-9]+):\s*(\^?\d\S*)/gm)) add('pub', n, v);
  if (!/^\s*source\s+(?!['"]https:\/\/rubygems\.org)/m.test(f('Gemfile'))) for (const [, n, v] of f('Gemfile').matchAll(/^\s*gem\s+["']([\w-]+)["'](?:,\s*["']([^"']+)["'])?/gm)) add('gem', n, v);
  return out;
}
const num = v => (String(v).match(/\d+(?:\.\d+)*/) || [''])[0].split('.').map(Number);
const behind = (a, b) => { const x = num(a), y = num(b); if (!x.length || !/\d/.test(a)) return ''; if (y[0] > x[0]) return `${y[0] - x[0]} major behind`; if (y[0] === x[0] && y[0] === 0 && (y[1] || 0) > (x[1] || 0)) return 'behind (0.x, may break)'; return ''; };

(async () => {
  const ask = process.argv.slice(2), jobs = [];
  if (ask.length) for (const a of ask) { const i = a.indexOf(':'), k = a.slice(0, i); if (!K[k]) { console.error(`Write it like npm:react. Kinds: ${Object.keys(K).join(', ')}`); process.exit(1); } jobs.push(['', k, a.slice(i + 1), '']); }
  else for (const p of loadParts(process.cwd()).parts) for (const x of project(p.dir)) jobs.push([p.name, ...x]);
  if (!jobs.length) { console.log('No packages with a readable version were found here. Ask for one, for example:  versions.cjs npm:react eol:nodejs'); return; }
  const rows = []; let i = 0, failed = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (i < jobs.length) { const n = i++, [part, k, name, have] = jobs[n]; try { const [v, note] = await K[k](name); rows[n] = [part, `${k}:${name}`, have, v, [behind(have, v), note && (ask.length || /DEPREC|DISCON/.test(note)) ? note : ''].filter(Boolean).join('. ')]; } catch (e) { failed++; rows[n] = [part, `${k}:${name}`, have, '?', e.name === 'TimeoutError' ? 'no answer' : e.message]; } } }));
  const all = [['Part', 'Package', 'Used', 'Newest', 'Note'], ...rows], w = c => Math.max(...all.map(r => String(r[c]).length));
  const cols = ask.length ? [1, 3, 4] : [0, 1, 2, 3, 4]; for (const r of all) console.log(cols.map((c, n) => n === cols.length - 1 ? r[c] : String(r[c]).padEnd(Math.min(w(c), 60))).join('  '));
  console.log(`\nLooked up on ${new Date().toISOString().slice(0, 10)}.${failed ? ` ${failed} could not be looked up.` : ''} Newest is not always right: check that the parts fit together, and read the upgrade guide before a new major version.`);
  if (failed === jobs.length) process.exit(1);
})();
