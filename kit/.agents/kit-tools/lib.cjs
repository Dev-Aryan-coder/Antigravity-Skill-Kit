// Shared by the kit tools: finds the parts of a project and reads their code. Reads only. Never opens .env files.
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');

const SKIP_DIR = /^(node_modules|\.git|\.agents|\.claude|\.vscode-test|dist|build|out|target|bin|obj|vendor|coverage|\.next|\.nuxt|\.svelte-kit|\.gradle|\.idea|\.venv|venv|env|__pycache__|\.dart_tool|Pods|DerivedData)$/;
const NOT_A_PART = /^(demo|demos|examples?|fixtures?|samples?|templates?|tests?|__tests__|e2e|docs?)$/i;
const CODE = /\.(js|jsx|ts|tsx|mjs|cjs|mts|cts|vue|svelte|java|kt|py|go|rb|php|cs|rs|dart|swift|sql|prisma)$/i;
const TEST = /(^|\/)(tests?|__tests__|spec|e2e|cypress)\/|[._-](test|spec)\.[a-z]+$|(^|\/)test_[^/]+\.py$|Tests?\.(java|kt|cs)$|_test\.(go|py|rb|dart)$/;
const MANIFEST = ['package.json', 'pom.xml', 'build.gradle', 'build.gradle.kts', 'pyproject.toml', 'requirements.txt', 'manage.py', 'go.mod', 'Cargo.toml', 'composer.json', 'Gemfile', 'pubspec.yaml', 'Package.swift'];
const CONFIG = path.join('docs', 'PROJECTS.json');

const slash = p => p.replace(/\\/g, '/');
const read = f => { try { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'); } catch { return ''; } };
const json = f => { try { return JSON.parse(read(f)); } catch { return null; } };
const isDir = d => { try { return fs.statSync(d).isDirectory(); } catch { return false; } };
const isManifest = names => names.some(n => MANIFEST.includes(n) || /\.(csproj|sln)$/.test(n));
const lineOf = (text, i) => { let n = 1; for (let k = text.indexOf('\n'); k >= 0 && k < i; k = text.indexOf('\n', k + 1)) n++; return n; };

// ---- parts -------------------------------------------------------------------------------------------------
function detectParts(root) {
  const found = [];
  const look = (dir, depth) => {
    let names; try { names = fs.readdirSync(dir); } catch { return; }
    if (isManifest(names)) {
      const pkg = json(path.join(dir, 'package.json'));
      const onlyFrame = dir === root && pkg && (pkg.workspaces || fs.existsSync(path.join(root, 'pnpm-workspace.yaml')));
      if (!onlyFrame) found.push(dir);
    }
    if (depth === 0) return;
    for (const n of names) if (!SKIP_DIR.test(n) && !NOT_A_PART.test(n) && !n.startsWith('.') && isDir(path.join(dir, n))) look(path.join(dir, n), depth - 1);
  };
  look(root, 3);
  if (!found.length) found.push(root);
  return found.map(dir => ({ name: dir === root ? path.basename(root) : slash(path.relative(root, dir)), dir }));
}

function loadParts(root) {
  const file = path.join(root, CONFIG);
  if (!fs.existsSync(file)) return { parts: detectParts(root), configured: false, problems: [] };
  const cfg = json(file), problems = [];
  if (!cfg || !Array.isArray(cfg.parts)) return { parts: detectParts(root), configured: false, problems: [`${slash(CONFIG)} is not valid. It was ignored.`] };
  const parts = [];
  for (const p of cfg.parts) {
    const dir = path.resolve(root, String(p.path || '.'));
    if (isDir(dir)) parts.push({ name: String(p.name || path.basename(dir)), dir, job: p.job || '', checks: p.checks });
    else problems.push(`Part "${p.name}" was not found at ${dir}. Correct its path in ${slash(CONFIG)}.`);
  }
  return { parts, configured: true, problems };
}

function filesOf(part, parts) {
  const inner = parts.filter(p => p !== part && p.dir.startsWith(part.dir + path.sep)).map(p => slash(path.relative(part.dir, p.dir)) + '/');
  const git = spawnSync('git', ['-c', 'core.quotepath=off', 'ls-files', '-co', '--exclude-standard'], { cwd: part.dir, encoding: 'utf8', maxBuffer: 64e6, windowsHide: true });
  let list = [];
  if (git.status === 0 && git.stdout.trim()) list = [...new Set(git.stdout.split('\n').filter(Boolean))];
  else {
    const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!SKIP_DIR.test(e.name)) walk(f); } else if (e.isFile()) list.push(slash(path.relative(part.dir, f))); } };
    walk(part.dir);
  }
  // Demo and example folders are not the product.
  return list.filter(f => CODE.test(f) && !/^(demos?|examples?|fixtures?|samples?)\//i.test(f) && !/\.min\.|\.d\.ts$/.test(f) && !f.split('/').slice(0, -1).some(s => SKIP_DIR.test(s)) && !inner.some(i => f.startsWith(i)))
    .filter(f => { try { return fs.statSync(path.join(part.dir, f)).size < 400000; } catch { return false; } }).sort();
}

// ---- reading code: comments are blanked, strings are collected ----------------------------------------------
function scan(src, ext) {
  const hash = /^(py|rb)$/.test(ext), slashes = !hash, tick = /^(js|jsx|ts|tsx|mjs|cjs|mts|cts|vue|svelte)$/.test(ext);
  const code = src.split(''), masked = src.split(''), strings = [];
  const blank = (arr, a, b) => { for (let k = a; k < b; k++) if (arr[k] !== '\n') arr[k] = ' '; };
  let i = 0;
  const plain = until => {
    let depth = 0;
    while (i < src.length) {
      const c = src[i], d = src[i + 1];
      if (until && c === '}' && depth === 0) return;
      if (c === '{') depth++; else if (c === '}') depth--;
      if (slashes && c === '/' && d === '/' && src[i - 1] !== ':') { let e = src.indexOf('\n', i); if (e < 0) e = src.length; blank(code, i, e); blank(masked, i, e); i = e; continue; }
      if (slashes && c === '/' && d === '*') { let e = src.indexOf('*/', i + 2); e = e < 0 ? src.length : e + 2; blank(code, i, e); blank(masked, i, e); i = e; continue; }
      if (hash && c === '#') { let e = src.indexOf('\n', i); if (e < 0) e = src.length; blank(code, i, e); blank(masked, i, e); i = e; continue; }
      if (hash && (src.startsWith('"""', i) || src.startsWith("'''", i))) { let e = src.indexOf(src.slice(i, i + 3), i + 3); e = e < 0 ? src.length : e + 3; blank(code, i, e); blank(masked, i, e); i = e; continue; }
      if (tick && c === '/') { // a regular expression such as /["'`]/
        const before = src.slice(Math.max(0, i - 12), i).trimEnd();
        const m = /(^|[=(,:!&|?{};[+]|=>|return)$/.test(before) && /^\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*/.exec(src.slice(i, i + 2000));
        if (m) { blank(masked, i, i + m[0].length); i += m[0].length; continue; }
      }
      if (c === '"' || c === "'" || (c === '`' && tick)) { str(c); continue; }
      i++;
    }
  };
  const str = q => {
    const start = i; let value = ''; i++;
    while (i < src.length && src[i] !== q && !(q !== '`' && src[i] === '\n')) {
      if (src[i] === '\\') { value += src[i + 1] || ''; i += 2; continue; }
      if (q === '`' && src[i] === '$' && src[i + 1] === '{') { i += 2; plain(true); i++; value += '\u0001'; continue; }
      value += src[i++];
    }
    i++;
    strings.push({ start, end: i, value });
    blank(masked, start + 1, Math.min(i - 1, src.length));
  };
  plain(false);
  return { code: code.join(''), masked: masked.join(''), strings };
}

// ---- addresses ----------------------------------------------------------------------------------------------
const segments = p => p.replace(/[?#].*$/, '').split('/').filter(Boolean).map(s =>
  /^(\*\*|\[\.\.\..*\]|\[\[\.\.\..*\]\]|\{\*.*\}|\{proxy\+\}|\*)$/.test(s) ? '**' : /[\u0001{}<>[\]]|^:|\$/.test(s) ? '*' : s);
const show = segs => '/' + segs.join('/');
const same = (a, b) => { // a call against a route
  for (let k = 0; ; k++) {
    if (b[k] === '**') return true;
    if (k >= a.length || k >= b.length) return a.length === b.length;
    if (a[k] !== b[k] && a[k] !== '*' && b[k] !== '*') return false;
  }
};
const lit = String.raw`(["'\x60])((?:(?!\1).)*)\1`;
const strs = text => [...text.matchAll(/(["'`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)].map(m => m[2]);
const VERB = { get: 'GET', post: 'POST', put: 'PUT', patch: 'PATCH', delete: 'DELETE', del: 'DELETE', head: 'HEAD', options: 'OPTIONS', all: 'ANY', any: 'ANY', request: 'ANY', route: 'ANY' };
const argsAt = (masked, open) => { let d = 0; for (let k = open; k < masked.length; k++) { if (masked[k] === '(') d++; else if (masked[k] === ')' && --d === 0) return k; } return masked.length; };

function routesIn(f) {
  const { ext, code, masked, rel } = f, out = [];
  const add = (method, p, i, extra) => out.push({ method: VERB[method.toLowerCase()] || method.toUpperCase(), raw: p, file: f, line: lineOf(code, i), i, ...extra });
  const annotated = (re, classRe, build) => {
    const bases = [];
    for (const m of code.matchAll(classRe)) {
      const open = m.index + m[0].length - 1, end = code[open] === '(' ? argsAt(masked, open) : m.index + m[0].length;
      const next = /[{;]/.exec(masked.slice(end)); if (next && /\b(class|interface|object)\b/.test(masked.slice(end, end + next.index))) bases.push({ i: m.index, list: strs(code.slice(open, end)) });
    }
    for (const m of code.matchAll(re)) {
      if (bases.some(b => b.i === m.index)) continue;
      const open = m.index + m[0].length - 1, has = code[open] === '(', args = has ? code.slice(open, argsAt(masked, open)) : '';
      const base = bases.filter(b => b.i < m.index).pop();
      build(m, args, base && base.list.length ? base.list : ['']);
    }
  };
  if (/^(java|kt)$/.test(ext) && /Mapping\b/.test(code)) {
    annotated(/@(Get|Post|Put|Patch|Delete|Request)Mapping\b\s*(\()?/g, /@RequestMapping\s*\(/g, (m, args, bases) => {
      const paths = strs(args.replace(/\b(produces|consumes|headers|params|name)\s*=\s*(\{[^}]*\}|"[^"]*"|[\w.]+)/g, ''));
      const verbs = m[1] === 'Request' ? ([...args.matchAll(/RequestMethod\.(\w+)/g)].map(x => x[1])) : [m[1]];
      for (const b of bases) for (const p of paths.length ? paths : ['']) for (const v of verbs.length ? verbs : ['ANY']) add(v, `${b}/${p}`, m.index);
    });
  } else if (/^(ts|js)$/.test(ext) && /@Controller\b/.test(code)) {
    annotated(/@(Get|Post|Put|Patch|Delete|All)\s*(\()/g, /@Controller\s*\(/g, (m, args, bases) => { for (const b of bases) for (const p of strs(args).length ? strs(args) : ['']) add(m[1], `${b}/${p}`, m.index, { nest: true }); });
  } else if (ext === 'cs') {
    const cls = /\[Route\(\s*"([^"]*)"\s*\)\][\s\S]{0,600}?class\s+(\w+?)(?:Controller)?\b/.exec(code);
    const base = cls ? cls[1].replace(/\[controller\]/i, cls[2]) : '';
    for (const m of code.matchAll(/\[Http(Get|Post|Put|Patch|Delete)(?:\(\s*"([^"]*)"[^)]*\))?\s*[\],]/g)) add(m[1], m[2] && m[2].startsWith('/') ? m[2] : `${base}/${m[2] || ''}`, m.index);
    for (const m of code.matchAll(/\.Map(Get|Post|Put|Patch|Delete)\(\s*"([^"]*)"/g)) add(m[1], m[2], m.index);
  } else if (ext === 'py') {
    const own = {}; for (const m of code.matchAll(/(\w+)\s*=\s*(?:APIRouter|Blueprint)\(([^)]*)\)/g)) own[m[1]] = (/(?:prefix|url_prefix)\s*=\s*["']([^"']*)/.exec(m[2]) || [])[1] || '';
    for (const m of code.matchAll(/@(\w+)\.(get|post|put|patch|delete|route|api_route)\(\s*["']([^"']*)["']([^\n]*)/g)) {
      const verbs = /route/.test(m[2]) ? (strs((/methods\s*=\s*\[([^\]]*)/.exec(m[4]) || [])[1] || '').length ? strs(/methods\s*=\s*\[([^\]]*)/.exec(m[4])[1]) : ['GET']) : [m[2]];
      for (const v of verbs) add(v, `${own[m[1]] || ''}/${m[3]}`, m.index);
    }
    if (/urls\.py$/.test(rel)) for (const m of code.matchAll(/\bpath\(\s*["']([^"']*)["']\s*,\s*(include\()?/g)) if (!m[2]) add('ANY', m[1], m.index);
  } else if (ext === 'go') {
    for (const m of code.matchAll(/\.(GET|POST|PUT|PATCH|DELETE|Get|Post|Put|Patch|Delete)\(\s*"(\/[^"]*)"\s*,/g)) add(m[1], m[2], m.index);
    for (const m of code.matchAll(/\.Handle(?:Func)?\(\s*"(?:(GET|POST|PUT|PATCH|DELETE) )?(\/[^"]*)"/g)) add(m[1] || 'ANY', m[2], m.index);
  } else if (ext === 'php') {
    const api = /(^|\/)routes\/api\.php$/.test(rel) ? '/api/' : '';
    for (const m of code.matchAll(/Route::(get|post|put|patch|delete|any)\(\s*["']([^"']*)["']/g)) add(m[1], api + m[2], m.index);
  } else if (ext === 'rb' && /config\/routes/.test(rel)) {
    for (const m of code.matchAll(/^\s*(get|post|put|patch|delete)\s+["']([^"']*)["']/gm)) add(m[1], m[2], m.index);
  } else if (/^(js|ts|jsx|tsx|mjs|cjs|mts|cts)$/.test(ext)) {
    const next = /(?:^|\/)app\/((?:.*\/)?)route\.[jt]sx?$/.exec(rel), pages = /(?:^|\/)pages\/(api\/.*?)(?:\/index)?\.[jt]sx?$/.exec(rel);
    if (next) for (const m of code.matchAll(/export\s+(?:async\s+)?(?:function|const)\s+(GET|POST|PUT|PATCH|DELETE)\b/g)) add(m[1], next[1].split('/').filter(s => s && !/^[(@]/.test(s)).join('/'), m.index);
    else if (pages) add('ANY', pages[1], 0);
    const names = new Set([...code.matchAll(/(?:const|let|var)\s+(\w+)\s*(?::[^=\n]+)?=\s*(?:await\s+)?(?:express(?:\.Router)?|Router|new\s+(?:Hono|Elysia|Router|Koa\w*)|[fF]astify)\s*(?:<[^>]*>)?\s*\(/g)].map(m => m[1]));
    if (/["'](express|fastify|hono|@koa\/router|koa-router|elysia|restify)["']/.test(code) || /\b(FastifyInstance|Express\b|express\.)/.test(code)) for (const n of ['app', 'router', 'server', 'fastify']) names.add(n);
    for (const m of code.matchAll(new RegExp(String.raw`\b(\w+)\s*\.\s*(get|post|put|patch|delete|all)\s*(?:<[^()]*>)?\(\s*${lit.replace(/\\1/g, '\\3')}\s*,`, 'g'))) if (names.has(m[1])) add(m[2], m[4], m.index, { on: m[1] });
    for (const m of code.matchAll(/\b(\w+)\s*\.\s*route\(\s*(["'`])([^"'`]*)\2\s*\)((?:\s*\.\s*(?:get|post|put|patch|delete)\()?)/g)) if (names.has(m[1])) {
      let k = m.index + m[0].length - 1, v; const tail = /\s*\.\s*(get|post|put|patch|delete)\(/y;
      tail.lastIndex = m.index + m[0].length - m[4].length;
      while ((v = tail.exec(masked))) { add(v[1], m[3], m.index, { on: m[1] }); k = argsAt(masked, tail.lastIndex - 1); tail.lastIndex = k + 1; }
    }
    f.mounts = [...code.matchAll(/\b\w+\s*\.\s*(?:use|route|register)\(\s*(?:(["'`])(\/[^"'`]*)\1\s*,\s*)?([^;\n]*)/g)].map(m => {
      const prefix = m[2] || (/prefix\s*:\s*["'`]([^"'`]*)/.exec(m[3]) || [])[1]; if (!prefix) return null;
      const last = /([A-Za-z_$][\w$]*)(?:\.\w+)?\s*(?:,\s*\{[^}]*\}\s*)?\)*\s*$/.exec(m[3]), req = /require\(\s*["'`]([^"'`]+)/.exec(m[3]);
      return { prefix, name: last && last[1], spec: req && req[1] };
    }).filter(Boolean);
  }
  return out;
}

const CLIENT = /^(\$?fetch\w*|\w*Fetch\w*|axios|ky|got|superagent|request|http\w*|\$http|api\w*|\w*Api|get|post|put|patch|del|delete|client|\w*Client|url|\w*Url|useSWR|useFetch|EventSource|WebSocket|sendBeacon|ajax|getJSON|uri|requests|httpx)$/;
const SERVER_CLIENT = /^(fetch|axios|got|ky|requests|httpx|uri|getForObject|getForEntity|postForObject|postForEntity|exchange|\w*[cC]lient)$/;
function callsIn(f, apiFirst) {
  const { ext, code, masked, strings } = f, out = [];
  if (/^(sql|prisma)$/.test(ext)) return out;
  if (/^(kt|java)$/.test(ext)) for (const m of code.matchAll(/@(GET|POST|PUT|PATCH|DELETE)\(\s*"([^"]+)"/g)) out.push({ method: m[1], raw: m[2], file: f, line: lineOf(code, m.index) });
  const serverLike = f.routes.length || /^(java|kt|py|go|rb|php|cs|rs)$/.test(ext);
  for (const s of strings) {
    let v = s.value;
    const abs = /^(?:https?|wss?):\/\/([^/\u0001]*)(\/.*)?$/.exec(v);
    if (abs) { if (!/^(localhost|127\.0\.0\.1|10\.0\.2\.2|\[::1\])/.test(abs[1]) || !abs[2]) continue; v = abs[2]; }
    const base = !!abs || /^\u0001(?=\/)/.test(v); v = v.replace(/^\u0001(?=\/)/, '');
    if (!/^\/[\w\u0001:.-]/.test(v) || /\s/.test(v)) continue;
    // walk outwards through the brackets around this string: which functions receive it?
    const names = []; let span = '', depth = 0, k = s.start - 1;
    for (let lvl = 0; k >= 0 && lvl < 3 && s.start - k < 3000; k--) {
      const c = masked[k];
      if (c === ')' || c === '}' || c === ']') depth++;
      else if ((c === '{' || c === '[') && depth === 0) { if (c === '{' && !/[(,:?]\s*$/.test(masked.slice(Math.max(0, k - 20), k))) break; }
      else if (c === '{' || c === '[') depth--;
      else if (c === '(') { if (depth) { depth--; continue; }
        const nm = /([\w$]+)\s*(?:<[^()]*>)?\s*$/.exec(masked.slice(Math.max(0, k - 80), k)); lvl++;
        if (!nm || /^(if|while|for|switch|return|function)$/.test(nm[1])) break;
        names.push(nm[1]); span = code.slice(k, argsAt(masked, k) + 1);
        if (!CLIENT.test(nm[1])) { names.pop(); break; }
      } else if (c === ';' && depth === 0) break;
    }
    const segs = segments(v), known = segs.length && apiFirst.has(segs[0]);
    if (!names.length && !known) continue;
    if (serverLike && !names.some(n => SERVER_CLIENT.test(n))) continue;
    if (/\.(json|txt|csv|xml|png|jpe?g|svg|webp|gif|ico|css|js|html?|pdf|zip|vsix|woff2?|mp[34]|webm|glb|wasm)$/i.test(v.replace(/[?#].*$/, ''))) continue;
    if (/^\s*\+/.test(masked.slice(s.end)) && v.endsWith('/')) segs.push('*');
    const verb = names.map(n => VERB[n.toLowerCase()]).find(x => x && x !== 'ANY');
    const opt = /\b(?:method|type)\s*[:=]\s*["'`](get|post|put|patch|delete|head|options)["'`]/i.exec(span); // type: 'http' is no method
    const method = opt ? opt[1].toUpperCase() : verb || (names.length && names.every(n => /^\$?fetch$|^EventSource$|^useSWR$/.test(n)) && !/\bmethod\b|\.\.\.|,\s*[\w$]+\s*\)$/.test(span) ? 'GET' : '?');
    out.push({ method, raw: show(segs), file: f, line: lineOf(code, s.start), base: base && !abs });
  }
  return out;
}

function tablesIn(f) {
  const { ext, code, rel } = f, out = [], add = (n, i) => out.push({ name: n, file: f, line: lineOf(code, i) });
  if (/^(java|kt)$/.test(ext)) for (const m of code.matchAll(/@Entity\b(?:\([^)]*\))?([\s\S]{0,500}?)\bclass\s+(\w+)/g)) add((/@Table\(\s*(?:name\s*=\s*)?"([^"]+)"/.exec(m[1]) || [])[1] || m[2], m.index);
  if (ext === 'sql') for (const m of code.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?["`[]?([\w.]+)/gi)) add(m[1], m.index);
  if (ext === 'prisma') for (const m of code.matchAll(/^model\s+(\w+)/gm)) add(m[1], m.index);
  if (/^(ts|js|mjs|cjs)$/.test(ext)) {
    for (const m of code.matchAll(/\b(?:pgTable|mysqlTable|sqliteTable|mongoose\.model|sequelize\.define)\(\s*["'`](\w+)/g)) add(m[1], m.index);
    for (const m of code.matchAll(/@Entity\((?:\s*["'`](\w+)["'`])?[^)]*\)[\s\S]{0,200}?class\s+(\w+)/g)) add(m[1] || m[2], m.index);
  }
  if (ext === 'py') { for (const m of code.matchAll(/__tablename__\s*=\s*["'](\w+)/g)) add(m[1], m.index); if (/models/.test(rel)) for (const m of code.matchAll(/^class\s+(\w+)\([^)]*models\.Model/gm)) add(m[1], m.index); }
  if (ext === 'cs') for (const m of code.matchAll(/DbSet<(\w+)>/g)) add(m[1], m.index);
  if (ext === 'php') for (const m of code.matchAll(/Schema::create\(\s*["'](\w+)/g)) add(m[1], m.index);
  if (ext === 'rb') for (const m of code.matchAll(/create_table\s+[:"'](\w+)/g)) add(m[1], m.index);
  return out;
}

const PAGE = /(?:^|\/)app\/(?:.*\/)?page\.[jt]sx?$|(?:^|\/)pages\/(?!api\/|_)[^.]*\.(jsx?|tsx?|vue|svelte)$|\+page\.svelte$|(?:Page|Screen|View|Activity)\.(jsx|tsx|vue|svelte|dart|kt|swift)$/;
function describe(f) { // the first sentence of the first comment, and the names it offers
  const top = f.src.slice(0, 6000).replace(/^#!.*\n/, '');
  const m = f.ext === 'py' ? /^\s*(?:"""|''')([\s\S]*?)(?:"""|''')/.exec(top) || /^\s*((?:#[^\n]*\n)+)/.exec(top)
    : /^(?:\s*(?:package|import|using|"use \w+"|'use \w+')[^\n]*\n|\s*\n|\s*import\s*\{[^}]*\}[^\n]*\n)*\s*(\/\*\*?[\s\S]*?\*\/|(?:\/\/[^\n]*\n\s*)+)/.exec(top);
  let say = m ? m[1].replace(/^\s*(\/\*\*?|\*\/|\*|\/\/+|#)\s?/gm, '').replace(/\*\/\s*$/, '').replace(/@\w+[\s\S]*$/, '').replace(/<[^>]+>|\{@\w+ ([^}]*)\}/g, '$1').replace(/\s+/g, ' ').trim() : '';
  if (/copyright|licen[sc]e|eslint|prettier|ts-check|generated/i.test(say.slice(0, 80))) say = '';
  say = (/^.{10,}?[.!?](?=\s|$)/.exec(say) || [say])[0].slice(0, 150);
  const names = [...new Set([...f.code.matchAll(/^\s*export\s+(?:default\s+)?(?:async\s+)?(?:abstract\s+)?(?:function\*?|class|const|let|interface|type|enum)\s+(\w+)|^(?:def|class|func)\s+(?:\([^)]*\)\s*)?(\w+)|^public\s+(?:final\s+|abstract\s+)?(?:class|record|interface|enum)\s+(\w+)/gm)].map(x => x[1] || x[2] || x[3]))];
  return { say, names };
}

// ---- which file uses which ----------------------------------------------------------------------------------
function link(files) {
  const by = new Map(files.map(f => [f.abs, f]));
  const EXT = ['', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.vue', '.svelte', '/index.ts', '/index.tsx', '/index.js', '/index.jsx'];
  const file = p => { for (const base of [p, p.replace(/\.(m|c)?js$/, '')]) for (const e of EXT) { const hit = by.get(slash(base + e)); if (hit) return hit; } return null; };
  const at = (f, spec) => spec.startsWith('.') ? file(path.join(path.dirname(f.abs), spec))
    : /^[@~]\//.test(spec) ? ['src', '', 'app'].map(d => file(path.join(f.part.dir, d, spec.slice(2)))).find(Boolean) || null : null;
  const kinds = {}; // class name -> file, for languages where the name is the link
  for (const f of files) if (/^(java|kt|cs|php|rb|swift|dart|go)$/.test(f.ext)) for (const n of f.info.names.concat(path.basename(f.rel).replace(/\.\w+$/, ''))) if (/^[A-Z]\w{2,}/.test(n)) (kinds[f.part.name + '|' + n] ||= new Set()).add(f);
  const py = {}; for (const f of files) if (f.ext === 'py') py[f.part.name + '|' + f.rel.replace(/(\/__init__)?\.py$/, '').split('/').join('.')] = f;
  for (const f of files) {
    f.uses = new Set(); f.imports = {};
    if (/^(js|jsx|ts|tsx|mjs|cjs|mts|cts|vue|svelte)$/.test(f.ext)) for (const m of f.code.matchAll(/(?:import|export)\s+([^'"`;]*?)\s*from\s*["']([^"']+)["']|(?:const|let|var)\s+([^=;]+?)\s*=\s*require\(\s*["']([^"']+)["']|(?:import|require)\s*\(?\s*["']([^"']+)["']/g)) {
      const t = at(f, m[2] || m[4] || m[5]); if (!t || t === f) continue;
      f.uses.add(t); for (const n of (m[1] || m[3] || '').match(/[A-Za-z_$][\w$]*/g) || []) f.imports[n] = t;
    } else if (f.ext === 'py') for (const m of f.code.matchAll(/^\s*(?:from\s+([\w.]+)\s+import\s+([^\n]+)|import\s+([\w.]+))/gm)) {
      const mod = m[1] || m[3], names = (m[2] || '').match(/\w+/g) || [];
      const here = f.rel.split('/').slice(0, -1).join('.'), full = mod.startsWith('.') ? [here, mod.replace(/^\.+/, '')].filter(Boolean).join('.') : mod;
      for (const key of Object.keys(py)) for (const n of ['', ...names]) { const want = n ? `${full}.${n}` : full; if (key.startsWith(f.part.name + '|') && (key.split('|')[1] === want || key.endsWith('.' + want)) && py[key] !== f) { f.uses.add(py[key]); if (n) f.imports[n] = py[key]; } }
    } else for (const n of new Set(f.masked.match(/\b[A-Z]\w{2,}/g) || [])) for (const t of kinds[f.part.name + '|' + n] || []) if (t !== f) f.uses.add(t);
  }
  for (const f of files) f.usedBy = new Set();
  for (const f of files) for (const t of f.uses) t.usedBy.add(f);
  return at;
}

// ---- everything together ------------------------------------------------------------------------------------
function readProject(root) {
  const { parts, configured, problems } = loadParts(root), files = [];
  for (const part of parts) {
    part.files = filesOf(part, parts).map(rel => {
      const src = read(path.join(part.dir, rel)), ext = rel.split('.').pop().toLowerCase();
      const f = { part, rel, abs: slash(path.join(part.dir, rel)), src, ext, test: TEST.test(rel), lines: src.split('\n').length, ...scan(src, ext) };
      f.info = describe(f); return f;
    });
    files.push(...part.files);
  }
  const at = link(files);
  for (const f of files) f.routes = f.test ? [] : routesIn(f);
  // A router file does not know its own prefix: app.use('/api/users', usersRouter)
  const prefix = new Map();
  for (const f of files) if (!f.test) {
    for (const m of f.mounts || []) { const t = m.spec ? at(f, m.spec) : f.imports[m.name]; if (t && t.routes.concat(t.mounts || []).length) prefix.set(t, { by: f, p: m.prefix }); }
    if (f.ext === 'py') for (const m of f.code.matchAll(/(?:include_router|register_blueprint)\(\s*(\w+)(?:\.(\w+))?([^)]*)\)/g)) { const t = f.imports[m[1]], p = /prefix\s*=\s*["']([^"']*)/.exec(m[3]); if (t && p) prefix.set(t, { by: f, p: p[1] }); }
  }
  const full = (f, seen = new Set()) => { const m = prefix.get(f); if (!m || seen.has(f)) return ''; seen.add(f); return `${full(m.by, seen)}/${m.p}`; };
  const routes = [];
  for (const f of files) {
    const nest = f.routes.some(r => r.nest) && f.part.files.map(x => /setGlobalPrefix\(\s*["'`]([^"'`]*)/.exec(x.code)).find(Boolean);
    const seen = new Set();
    f.routes = f.routes.map(r => ({ ...r, segs: segments(`${nest ? nest[1] : ''}/${full(f)}/${r.raw}`) })).filter(r => { const k = r.method + show(r.segs); if (seen.has(k)) return false; seen.add(k); return true; });
    routes.push(...f.routes);
  }
  const apiFirst = new Set(['api', ...routes.map(r => r.segs[0]).filter(s => s && /^(api|v\d+|rest|graphql|trpc)$/i.test(s))]);
  const calls = files.filter(f => !f.test).flatMap(f => callsIn(f, apiFirst)).map(c => ({ ...c, segs: segments(c.raw) }));
  const allApi = routes.length > 0 && routes.every(r => apiFirst.has(r.segs[0]));
  for (const c of calls) {
    // Built while the program runs, or perhaps the address of another company's service: say so, do not guess.
    c.open = c.segs.every(s => /^\*/.test(s)); if (c.open) { c.path = c.to = []; continue; }
    c.unsure = !apiFirst.has(c.segs[0]) && (c.base || allApi);
    // Only the end of the address fits: at least one real word must be the same, not only {id} parts.
    const tail = (a, b) => { const n = Math.min(a.length, b.length), x = a.slice(-n), y = b.slice(-n); return a.length !== b.length && same(x, y) && x.some((s, k) => s === y[k] && !/^\*/.test(s)); };
    let hit = routes.filter(r => same(c.segs, r.segs)); c.loose = false;
    const exact = hit.filter(r => r.segs.join('/') === c.segs.join('/')); if (exact.length) hit = exact;
    if (!hit.length) { hit = routes.filter(r => tail(c.segs, r.segs)); c.loose = hit.length > 0; }
    c.path = hit; c.to = hit.filter(r => c.method === '?' || r.method === 'ANY' || r.method === c.method || (c.method === 'HEAD' && r.method === 'GET'));
    for (const r of c.to) (r.from ||= []).push(c);
  }
  // if (method === 'POST' && pathname === '/login'): a router written by hand. Nobody can say that an address is missing there.
  const hand = files.filter(f => !f.test && /\b(?:pathname|url|path|route)\s*(?:===?|\.(?:startsWith|match|includes)\()\s*(?:["'`]\/|\/)|\.(?:match|exec|test)\(\s*(?:pathname|url|path|req\.url)\b/.test(f.code) && /\bcreateServer\s*\(|\breq(?:uest)?\.(?:url|method)\b|\b(?:Bun|Deno)\.serve\s*\(/.test(f.code));
  return { root, hand, parts, configured, problems, files, routes, calls, tables: files.filter(f => !f.test).flatMap(tablesIn), pages: files.filter(f => !f.test && PAGE.test(f.rel)) };
}

const where = (p, f, line) => (p.parts.length > 1 ? `${f.part.name}: ` : '') + f.rel + (line ? `:${line}` : '');
module.exports = { readProject, loadParts, detectParts, where, show, slash, read, json, isDir, CONFIG, segments, same, scan };
