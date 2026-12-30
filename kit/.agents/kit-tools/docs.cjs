#!/usr/bin/env node
// Official documentation for the AI. No login, no key.
//   node .agents/kit-tools/docs.cjs                          list the servers, and which fit this project
//   node .agents/kit-tools/docs.cjs add claude microsoft     connect them in .agents/mcp_config.json (also: remove)
//   node .agents/kit-tools/docs.cjs ask claude "question"    search now, without connecting
//   node .agents/kit-tools/docs.cjs tools claude             what a server can do
//   node .agents/kit-tools/docs.cjs call claude get_doc '{"...":"..."}'     use one of these tools ("-" reads the JSON from standard input)
const fs = require('fs'), path = require('path');
const { loadParts, read } = require('./lib.cjs');
const S = {
  claude: ['https://platform.claude.com/docs/mcp', 'Claude API, SDKs, models, prices, Managed Agents', /anthropic/i],
  'claude-code': ['https://code.claude.com/docs/mcp', 'Claude Code and the Claude Agent SDK', /claude-agent-sdk|claude-code/i],
  openai: ['https://developers.openai.com/mcp', 'OpenAI API and tools', /openai/i],
  gemini: ['https://gemini-api-docs-mcp.dev', 'Gemini API and SDKs', /google[-_./]?genai|generativeai|generative-ai/i],
  langchain: ['https://docs.langchain.com/mcp', 'LangChain, LangGraph, LangSmith', /langchain|langgraph/i],
  microsoft: ['https://learn.microsoft.com/api/mcp', '.NET, C#, Azure, Windows, SQL Server, TypeScript on Azure', /Microsoft\.NET\.Sdk|azure/i],
  aws: ['https://knowledge-mcp.global.api.aws', 'AWS services, regions, CDK', /aws-sdk|boto3|aws-cdk|amazonaws/i],
  google: ['https://developerknowledge.googleapis.com/mcp', 'Google Cloud, Firebase, Android and other Google developer pages', /firebase|@google-cloud|google-cloud-|com\.android/i],
  cloudflare: ['https://docs.mcp.cloudflare.com/mcp', 'Workers, Pages, D1, R2', /wrangler|cloudflare/i],
  svelte: ['https://mcp.svelte.dev/mcp', 'Svelte and SvelteKit, also checks Svelte code', /"svelte"|@sveltejs/i],
  nuxt: ['https://nuxt.com/mcp', 'Nuxt and its modules', /"nuxt"/i],
  astro: ['https://mcp.docs.astro.build/mcp', 'Astro', /"astro"/i],
  context7: ['https://mcp.context7.com/mcp', 'Almost any other library: React, Vue, Spring, Django, Laravel, Flutter ... (collected copies, not the official site; daily limit without a key)', null],
  deepwiki: ['https://mcp.deepwiki.com/mcp', 'Questions about any public GitHub project (answers written by an AI, so check them in the code)', null],
};
const [cmd = 'list', ...rest] = process.argv.slice(2), stop = m => { console.error(m); process.exit(1); };
const url = n => S[n] ? S[n][0] : stop(`Unknown server "${n}". Known: ${Object.keys(S).join(', ')}`);
const cfgFile = path.join(process.cwd(), '.agents', 'mcp_config.json');
const config = () => { if (!fs.existsSync(cfgFile)) return { mcpServers: {} }; try { const c = JSON.parse(read(cfgFile).replace(/^\uFEFF/, '') || '{}'); c.mcpServers ??= {}; return c; } catch (e) { stop(`${cfgFile} is not valid JSON. Nothing was changed. (${e.message})`); } };

async function open(u) {
  let extra = {};
  const send = async body => {
    const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...extra }, body: JSON.stringify({ jsonrpc: '2.0', ...body }), signal: AbortSignal.timeout(40000) });
    const text = await r.text(); if (!r.ok) throw new Error(`the server answered ${r.status}`);
    if (r.headers.get('mcp-session-id')) extra['mcp-session-id'] = r.headers.get('mcp-session-id');
    if (body.id === undefined) return;
    const parts = /event-stream/.test(r.headers.get('content-type') || '') ? text.split(/\r?\n\r?\n/).map(e => e.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n')).filter(Boolean) : [text];
    const m = parts.map(x => { try { return JSON.parse(x); } catch { return null; } }).find(x => x && x.id === body.id);
    if (!m) throw new Error('the server gave no readable answer'); if (m.error) throw new Error(m.error.message); return m.result;
  };
  const hello = await send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'docs-tool', version: '1' } } });
  extra['mcp-protocol-version'] = hello.protocolVersion; await send({ method: 'notifications/initialized' });
  const tools = (await send({ id: 2, method: 'tools/list', params: {} })).tools;
  return { tools, call: async (name, args) => { const r = await send({ id: 3, method: 'tools/call', params: { name, arguments: args } }); const t = (r.content || []).map(c => c.text || '').join('\n') || JSON.stringify(r.structuredContent || {}); if (r.isError) throw new Error(t); return t; } };
}
const LIMIT = 12000, print = t => console.log(t.length > LIMIT ? t.slice(0, LIMIT) + `\n... (${t.length - LIMIT} more characters. Ask a narrower question.)` : t);

(async () => {
  if (cmd === 'list') {
    const on = Object.keys(config().mcpServers), files = ['package.json', 'pyproject.toml', 'requirements.txt', 'pom.xml', 'build.gradle', 'build.gradle.kts', 'app/build.gradle.kts', 'go.mod', 'composer.json'];
    const { parts } = loadParts(process.cwd()), text = parts.map(p => files.map(f => read(path.join(p.dir, f))).join('\n') + fs.readdirSync(p.dir).filter(f => /\.(csproj|sln)$/.test(f)).map(f => read(path.join(p.dir, f))).join('\n')).join('\n');
    for (const [n, [, about, sign]] of Object.entries(S)) console.log(`${on.includes(n) ? '[connected]' : sign && sign.test(text) ? '[fits]     ' : '           '} ${n.padEnd(12)} ${about}`);
    return console.log('\nConnect at most three, because every connection uses room in each chat:  docs.cjs add NAME\nFor a single question no connection is needed:  docs.cjs ask NAME "question"');
  }
  if (!rest.length) stop('Give a server name. Without anything, this tool lists them.');
  if (cmd === 'add' || cmd === 'remove') {
    const c = config(); let n = 0;
    for (const s of rest) { const u = url(s), old = c.mcpServers[s];
      if (cmd === 'add') { if (old && old.serverUrl !== u) { console.log(`Kept your own entry "${s}".`); continue; } if (!old) { c.mcpServers[s] = { serverUrl: u }; n++; } }
      else if (old && old.serverUrl === u) { delete c.mcpServers[s]; n++; } }
    if (n) { fs.mkdirSync(path.dirname(cfgFile), { recursive: true }); fs.writeFileSync(cfgFile, JSON.stringify(c, null, 2) + '\n'); }
    return console.log(`${n} change(s) in ${cfgFile}\nConnected: ${Object.keys(c.mcpServers).join(', ') || 'none'}\nReload Antigravity. It asks you before it uses a server for the first time.`);
  }
  const s = await open(url(rest[0]));
  if (cmd === 'tools') return s.tools.forEach(t => console.log(`${t.name}  ${JSON.stringify(Object.fromEntries(Object.entries(t.inputSchema?.properties || {}).map(([k, v]) => [k, (v.type || 'any') + ((t.inputSchema.required || []).includes(k) ? ' (needed)' : '')])))}\n   ${(t.description || '').split('\n')[0].slice(0, 200)}`));
  if (cmd === 'call') { let a; try { a = JSON.parse(rest[2] === '-' ? fs.readFileSync(0, 'utf8') : rest[2] || '{}'); } catch { stop('The last part must be JSON. In PowerShell it is easier to send it in:  \'{"a":"b"}\' | node .agents/kit-tools/docs.cjs call NAME TOOL -'); } return print(await s.call(rest[1], a)); }
  if (cmd !== 'ask') stop('Use one of: list, add, remove, ask, tools, call');
  const q = rest.slice(1).join(' '); if (!q) stop('Write the question after the server name.');
  if (rest[0] === 'context7' || rest[0] === 'deepwiki') {
    const lib = rest[1], question = rest.slice(2).join(' ');
    if (!question) stop(`Here give two things:  docs.cjs ask ${rest[0]} ${rest[0] === 'context7' ? 'react' : 'owner/project'} "question"`);
    if (rest[0] === 'deepwiki') return print(await s.call(s.tools.find(t => /ask/.test(t.name)).name, { repoName: lib, question }));
    const id = lib.startsWith('/') ? lib : ((await s.call('resolve-library-id', { libraryName: lib, query: question })).match(/\/[\w.-]+\/[\w.-]+/) || [])[0];
    if (!id) stop('This library was not found.'); console.log('Library: ' + id + '\n'); return print(await s.call('query-docs', { libraryId: id, query: question }));
  }
  const t = s.tools.find(x => /search/.test(x.name) && !/sample/.test(x.name)) || s.tools.find(x => /documentation|docs/.test(x.name)), need = t.inputSchema.required || [];
  const props = t.inputSchema.properties, key = ['query', 'queries', 'search_phrase', 'question', 'q'].find(k => props[k]) || need[0];
  print(await s.call(t.name, { [key]: props[key]?.type === 'array' ? [q] : q }));
  console.log(`\nTo open a page from this list, see:  docs.cjs tools ${rest[0]}`);
})().catch(e => stop(`Not possible now: ${e.message}. Open the official website instead, and do not answer from memory.`));
