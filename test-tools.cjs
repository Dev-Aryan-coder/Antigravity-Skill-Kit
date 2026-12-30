// Checks the tools for large projects on small samples of many stacks.  Started by test.cjs, or:  node test-tools.cjs
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const { spawnSync } = require('child_process');
const T = path.join(__dirname, 'kit', '.agents', 'kit-tools');
const { readProject, show } = require(path.join(T, 'lib.cjs')), { compare } = require(path.join(T, 'api-check.cjs'));
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'kit tools '));
const make = (name, files) => { const d = path.join(base, name); for (const [f, t] of Object.entries(files)) { const x = path.join(d, f); fs.mkdirSync(path.dirname(x), { recursive: true }); fs.writeFileSync(x, t); } return d; };
const run = (d, tool, ...a) => { const r = spawnSync(process.execPath, [path.join(T, tool), ...a], { cwd: d, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const routes = d => readProject(d).routes.map(r => `${r.method} ${show(r.segs)}`).sort();
const pkg = (x = {}) => JSON.stringify({ name: 'x', ...x });

try {
  // ---- API addresses in many stacks
  assert.deepStrictEqual(routes(make('express', { 'package.json': pkg(), 'src/app.js': `const express = require('express'); const app = express(); const users = require('./users');
app.use('/api/users', auth, users); app.use('/api/shop', require('./shop'));
// app.get('/api/old', x)
app.get('/health', (q, s) => s.send('see /api/no'));`, 'src/users.js': `const r = require('express').Router(); const { Router } = require('express'); const router = Router();
router.get('/', a); router.route('/:id').get(a).put(b).delete(c); module.exports = router;`, 'src/shop.js': `const router = require('express').Router(); router.post("/buy", buy);` })),
  ['DELETE /api/users/*', 'GET /api/users', 'GET /api/users/*', 'GET /health', 'POST /api/shop/buy', 'PUT /api/users/*']);
  assert.deepStrictEqual(routes(make('next', { 'package.json': pkg(), 'src/app/(shop)/api/items/[id]/route.ts': 'export async function GET() {}\nexport const DELETE = 1;', 'pages/api/hello/index.ts': 'export default 1' })), ['ANY /api/hello', 'DELETE /api/items/*', 'GET /api/items/*']);
  assert.deepStrictEqual(routes(make('nest', { 'package.json': pkg(), 'src/main.ts': `app.setGlobalPrefix('api');`, 'src/cats.controller.ts': `@Controller('cats')\nexport class Cats {\n @Get()\n all() {}\n @Post(':id/feed')\n feed() {}\n}` })), ['GET /api/cats', 'POST /api/cats/*/feed']);
  assert.deepStrictEqual(routes(make('fastapi', { 'requirements.txt': 'fastapi', 'main.py': `from routers import users\napp.include_router(users.router, prefix="/api")\n# @app.get("/old")\n@app.get("/health")\ndef h(): pass`, 'routers/users.py': `router = APIRouter(prefix="/users")\n@router.get("/{user_id}")\ndef one(): pass\n@router.post("")\ndef add(): pass` })), ['GET /api/users/*', 'GET /health', 'POST /api/users']);
  assert.deepStrictEqual(routes(make('flask', { 'requirements.txt': 'flask', 'app.py': `@app.route("/items/<int:id>", methods=["GET", "POST"])\ndef i(id): pass` })), ['GET /items/*', 'POST /items/*']);
  assert.deepStrictEqual(routes(make('spring', { 'pom.xml': '', 'src/A.java': `@RestController\n@RequestMapping("/api/v1")\npublic class A {\n @GetMapping({"/a", "/b"}) void a() {}\n @PostMapping(value = "/c/{id:\\\\d+}", produces = "application/json") void c() {}\n @RequestMapping(value = "/d", method = RequestMethod.PUT) void d() {}\n @DeleteMapping void e() {}\n}` })), ['DELETE /api/v1', 'GET /api/v1/a', 'GET /api/v1/b', 'POST /api/v1/c/*', 'PUT /api/v1/d']);
  assert.deepStrictEqual(routes(make('dotnet', { 'a.csproj': '', 'C/ItemsController.cs': `[Route("api/[controller]")]\npublic class ItemsController {\n [HttpGet("{id}")] public void A() {}\n [HttpPost] public void B() {}\n}`, 'Program.cs': 'app.MapGet("/ping", () => 1);' })), ['GET /api/Items/*', 'GET /ping', 'POST /api/Items']);
  assert.deepStrictEqual(routes(make('go', { 'go.mod': '', 'main.go': `r.GET("/users/:id", h)\nmux.HandleFunc("POST /orders", h)` })), ['GET /users/*', 'POST /orders']);
  assert.deepStrictEqual(routes(make('laravel', { 'composer.json': '{}', 'routes/api.php': `<?php\nRoute::get('/users/{id}', 'X');` })), ['GET /api/users/*']);

  // ---- calls against the API, two folders
  const api = make('two/server', { 'package.json': pkg(), 'index.js': `const app = require('express')();\napp.get('/api/users', a); app.post('/api/users', b); app.delete('/api/users/:id', c); app.get('/api/unused', d);`, 'models.sql': 'CREATE TABLE IF NOT EXISTS users (id int);' });
  const web = make('two/web', { 'package.json': pkg({ scripts: { test: 'node ok.js' } }), 'ok.js': 'console.log("fine")', 'src/api.ts': `/** Talks to the server. It is small. */
export const list = () => fetch(\`\${BASE}/api/users\`);
export const add = (u) => axios.post('/api/users', u);
export const del = (id) => http.delete('/api/users/' + id);
export const ext = () => fetch('https://other.example/api/users/none');
export const pay = () => fetch(\`\${STRIPE}/charges\`);
const re = /["'\`]/; // it's "tricky"`, 'src/pages/Users.tsx': `import { list } from '../api';\nexport default function Users() { return <a href="/users">don't</a>; }`, 'src/users.test.ts': `import { list } from './api'; fetch('/api/only-in-test')` });
  assert.strictEqual(run(web, 'map.cjs', '--init', '../server').code, 0);
  let r = compare(readProject(web)); assert.deepStrictEqual([r.missing, r.method, r.good, r.unsure.length], [[], [], 3, 1], JSON.stringify(r)); assert.strictEqual(r.unused.length, 1);
  assert.strictEqual(run(web, 'api-check.cjs').code, 0);
  const map = path.join(web, 'docs', 'MAP.md'); let text = fs.readFileSync(map, 'utf8');
  for (const w of ['GET /api/users', 'src/pages/Users.tsx', '| users |', 'Talks to the server.']) assert(text.includes(w), 'map misses ' + w);
  assert(!text.includes('only-in-test'));
  fs.writeFileSync(map, text.replace('Write here what a tool cannot see', 'MY NOTE: Write here what a tool cannot see')); assert.strictEqual(run(web, 'map.cjs').code, 0); assert(fs.readFileSync(map, 'utf8').includes('MY NOTE'));
  r = run(web, 'impact.cjs', 'api/users'); assert(/src\/api\.ts/.test(r.out) && /Users\.tsx/.test(r.out) && /users\.test\.ts/.test(r.out) && /crosses 2 parts/.test(r.out), r.out);
  assert.strictEqual(run(web, 'impact.cjs', 'NothingLikeThis').code, 1);
  r = run(web, 'check-all.cjs'); assert(r.code === 0 && /RESULT: PASS\. 2 passed, 0 failed, 1 part\(s\) without a check/.test(r.out), r.out);

  // ---- real mistakes must be found
  const idx = path.join(api, 'index.js'), good = fs.readFileSync(idx, 'utf8');
  fs.writeFileSync(idx, good.replace("app.get('/api/users'", "app.get('/api/people'")); r = run(web, 'api-check.cjs'); assert(r.code === 1 && /not with this method[\s\S]*GET \/api\/users/.test(r.out), r.out);
  fs.writeFileSync(idx, good.replaceAll('/api/users', '/api/people')); r = run(web, 'api-check.cjs'); assert(r.code === 1 && /RESULT: 3 problem/.test(r.out), r.out);
  assert(/API agreement\s+FAIL/.test(run(web, 'check-all.cjs').out)); fs.writeFileSync(idx, good);
  fs.writeFileSync(path.join(web, 'ok.js'), 'console.log("why it broke"); process.exit(3)'); r = run(web, 'check-all.cjs'); assert(r.code === 1 && /why it broke/.test(r.out) && /tests\s+FAIL/.test(r.out), r.out);
  fs.writeFileSync(path.join(web, 'ok.js'), 'setInterval(() => {}, 1000)'); const t0 = Date.now(); r = run(web, 'check-all.cjs', 'web', '--minutes', '0.03'); assert(r.code === 1 && /stopped after/.test(r.out) && Date.now() - t0 < 20000, r.out);
  fs.renameSync(api, api + '2'); r = run(web, 'api-check.cjs'); assert(r.code === 1 && /was not found/.test(r.out), r.out);

  // ---- odd situations
  const empty = make('empty', { 'readme.txt': '' }); assert.strictEqual(run(empty, 'map.cjs').code, 0); assert(/NOT CHECKED/.test(run(empty, 'api-check.cjs').out)); r = run(empty, 'check-all.cjs'); assert(r.code === 1 && /NOTHING WAS CHECKED/.test(r.out), r.out);
  const mine = make('mine', { 'package.json': pkg({ dependencies: { a: '1' } }), 'docs/MAP.md': 'my own map' }); assert.strictEqual(run(mine, 'map.cjs').code, 1); assert.strictEqual(fs.readFileSync(path.join(mine, 'docs', 'MAP.md'), 'utf8'), 'my own map');
  assert(/Packages are not installed/.test(run(mine, 'check-all.cjs').out)); assert.strictEqual(run(mine, 'map.cjs', '--init', '../nowhere').code, 1);
  fs.writeFileSync(path.join(mine, 'docs', 'PROJECTS.json'), '{bad'); assert.strictEqual(run(mine, 'map.cjs', '--init').code, 1); assert(/not valid/.test(run(mine, 'api-check.cjs').out));

  // ---- health check: real problems are found without printing a secret, invented ones are not
  const live = 'sk-' + 'q7Zp2LmX9vRt4KsW8nYb3HcD6fGj', bad = make('sick', { 'package.json': pkg({ dependencies: { a: '1' } }), '.env': 'KEY=' + live, 'src/a.js': `const key = "${live}";\nconst db_password = "Tr0ub4dor&3x";\ntry { go(); } catch {}\ndb.query("SELECT * FROM users WHERE id = " + id);\nprocess.env.SECRET_NAME;\n// TODO later`, 'src/ok.js': 'const example = "sk-abcdef1234567890abcdef1234567890";\ntry { x(); } catch { /* not important */ }\ndb.query("SELECT 1 WHERE a = ?", [id]);\nconst t = "TODO";', 'src/a.test.js': `test.only('x', () => {}); const k = "${live}";` });
  spawnSync('git', ['init', '-q'], { cwd: bad }); spawnSync('git', ['add', '-A', '-f'], { cwd: bad });
  r = run(bad, 'health.cjs', '--save'); assert.strictEqual(r.code, 1, r.out); assert(!r.out.includes(live) && !r.out.includes('Tr0ub4dor'), 'prints a secret'); assert(!/ok\.js/.test(r.out), r.out);
  for (const w of ['Secret keys inside files that git keeps (1)', 'Settings files with real values are in git (1)', 'src/a.js:2', 'swallowed without a word (1)', 'database command (1)', 'run alone (1)', 'SECRET_NAME', 'Reminders in the code (1)', 'inside a test or demo (1)']) assert(r.out.includes(w), 'health misses ' + w + '\n' + r.out);
  run(bad, 'health.cjs', '--save'); assert.strictEqual(fs.readFileSync(path.join(bad, 'docs', 'HEALTH.md'), 'utf8').match(/^\| 20/gm).length, 2);
  assert.strictEqual(run(empty, 'health.cjs').code, 0);

  // ---- video: a wrong script is refused before anything is made, the example is right
  const film = make('film', { 'bad.json': JSON.stringify({ size: '1921x1080', scenes: [{ id: 'a', show: 'none.png', say: ['x'] }, { id: 'a', show: 'http://localhost:1', say: ['x'], do: [{ on: 2, click: 'b' }, { type: '$KIT_NOT_SET', into: 'i' }, { fly: 1 }] }, { id: 'c', show: { title: 't' }, say: [] }] }) });
  r = run(film, 'video.cjs', 'plan', 'bad.json'); assert.strictEqual(r.code, 1); for (const w of ['even numbers', 'must be unique', 'file not found', 'there are 1 sentences', 'KIT_NOT_SET is not set', 'exactly one of', '"say" is empty']) assert(r.out.includes(w), 'video misses ' + w + '\n' + r.out);
  assert.strictEqual(run(film, 'video.cjs', 'init').code, 0); assert.strictEqual(run(film, 'video.cjs', 'init').code, 1); r = run(film, 'video.cjs', 'plan'); assert(r.code === 0 && /03-demo/.test(r.out), r.out);

  // ---- documentation servers: connect, keep the user's own entries, refuse broken files (no internet needed)
  const dp = make('docs', { 'package.json': pkg({ dependencies: { '@anthropic-ai/sdk': '1' } }), '.agents/mcp_config.json': '{"mcpServers":{"mine":{"command":"x"},"aws":{"serverUrl":"https://my.example"}}}' }), mc = path.join(dp, '.agents', 'mcp_config.json'), mcp = () => JSON.parse(fs.readFileSync(mc, 'utf8')).mcpServers;
  assert(/\[fits\]\s+claude /.test(run(dp, 'docs.cjs').out)); assert.strictEqual(run(dp, 'docs.cjs', 'add', 'claude', 'aws').code, 0);
  assert.strictEqual(mcp().claude.serverUrl, 'https://platform.claude.com/docs/mcp'); assert.strictEqual(mcp().aws.serverUrl, 'https://my.example'); assert.strictEqual(mcp().mine.command, 'x');
  assert(/\[connected\]\s+claude /.test(run(dp, 'docs.cjs').out)); run(dp, 'docs.cjs', 'remove', 'claude', 'aws'); assert.deepStrictEqual(Object.keys(mcp()), ['mine', 'aws']);
  assert.strictEqual(run(dp, 'docs.cjs', 'add', 'nothing').code, 1); assert.strictEqual(run(dp, 'docs.cjs', 'ask', 'claude').code, 1 ); fs.writeFileSync(mc, '{bad'); assert.strictEqual(run(dp, 'docs.cjs', 'add', 'claude').code, 1); assert.strictEqual(fs.readFileSync(mc, 'utf8'), '{bad');
  assert.strictEqual(run(empty, 'versions.cjs').code, 0); assert.strictEqual(run(empty, 'versions.cjs', 'react').code, 1);
} finally { fs.rmSync(base, { recursive: true, force: true }); }
console.log('Tools good: 9 stacks, map, impact, API check, check-all, and they notice real mistakes. Documentation settings are safe.');
