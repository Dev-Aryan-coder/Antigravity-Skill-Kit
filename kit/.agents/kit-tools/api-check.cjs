#!/usr/bin/env node
// Do the programs that call the API and the API itself agree?   node .agents/kit-tools/api-check.cjs [--all]
// Compares addresses and methods. It cannot see field names or addresses that are built while the program runs.
const { readProject, where, show } = require('./lib.cjs');

function compare(p) {
  const from = c => where(p, c.file, c.line), missing = [], method = [], unsure = [];
  for (const c of p.calls) {
    if (p.hand.length && !c.to.length && !c.open) unsure.push(`${c.method === '?' ? '' : c.method + ' '}${show(c.segs)}  <-  ${from(c)}   (the router in ${where(p, p.hand[0].file || p.hand[0])} is written by hand)`);
    else if (c.open) unsure.push(`${from(c)}   (the address is built while the program runs)`);
    else if (!c.path.length) (c.unsure ? unsure : missing).push(`${c.method === '?' ? '' : c.method + ' '}${show(c.segs)}  <-  ${from(c)}`);
    else if (!c.to.length) method.push(`${c.method} ${show(c.segs)}  <-  ${from(c)}   the API offers ${[...new Set(c.path.map(r => r.method))].join(', ')} (${where(p, c.path[0].file, c.path[0].line)})`);
  }
  return { missing, method, unsure, unused: p.routes.filter(r => !r.from).map(r => `${r.method} ${show(r.segs)}  (${where(p, r.file, r.line)})`),
    loose: p.calls.filter(c => c.loose && c.to.length).length, good: p.calls.filter(c => c.to.length).length };
}
module.exports = { compare };

if (require.main === module) {
  const p = readProject(process.cwd()), r = compare(p), list = (title, a) => a.length && console.log(`\n${title}\n  ${a.join('\n  ')}`);
  for (const x of p.problems) console.log('Warning: ' + x);
  console.log(`Parts: ${p.parts.map(x => x.name).join(', ')}\nAPI addresses: ${p.routes.length}   Calls found: ${p.calls.length}   Calls that fit: ${r.good}`);
  if (!p.routes.length || !p.calls.length) {
    console.log(`\nNOT CHECKED: no ${p.routes.length ? 'calls' : 'API addresses'} were found. Is the other program in another folder? Add it with:\n  node .agents/kit-tools/map.cjs --init "../other-folder"`);
    process.exit(p.problems.length ? 1 : 0);
  }
  list('PROBLEM: this address does not exist in the API', r.missing);
  list('PROBLEM: the address exists, but not with this method', r.method);
  list('Not decided: another service, or an address built while the program runs. Look at these yourself', r.unsure);
  if (r.loose) console.log(`\nNote: ${r.loose} call(s) fit only by the end of the address, because a base address is added somewhere else.`);
  if (process.argv.includes('--all')) list('Information: no call was found for these (normal for webhooks, health checks and other clients)', r.unused);
  else if (r.unused.length) console.log(`\n${r.unused.length} API address(es) without a call that this tool can see. Show them with --all.`);
  const bad = r.missing.length + r.method.length + p.problems.length;
  console.log(bad ? `\nRESULT: ${bad} problem(s)` : '\nRESULT: all found calls fit');
  process.exit(bad ? 1 : 0);
}
