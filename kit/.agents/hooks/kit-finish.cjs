// "No shortcuts": runs when the AI wants to stop. It looks only at the code that the AI wrote for THIS request.
// Half-finished pieces (cut-off code, TODO, empty functions, swallowed errors, skipped tests ...) go back to the AI, once.
//  - No AI, no internet. It reads the chat log and your files, and changes nothing.
//  - Only once for each request, so it can never run in a circle. Never when you stopped the AI.
//  - An honest answer is fine: when the AI tells you openly that something is not finished, it may stop.
//  - When anything goes wrong here, the chat simply ends as always.
const fs = require('fs');
const path = require('path');

const CODE = /\.(?:[cm]?[jt]sx?|vue|svelte|astro|py|rb|php|java|kt|kts|go|rs|cs|swift|dart|scala|c|cc|cpp|h|hpp|html?|css|scss|sql|sh|ps1)$/i;
const TEST = /(?:^|[\\/])(?:tests?|__tests__|spec|e2e|mocks?|__mocks__|fixtures?|examples?)[\\/]|[._-](?:test|spec|stories)\.\w+$|(?:Test|Tests|Spec)\.\w+$|(?:^|[\\/])test_\w+\.py$/i;
const COMMENT = String.raw`(?:\/\/|\/\*|\*|#|<!--|\{\/\*|--)`;
/** What it is, the pattern for one line, and where it does not count. */
const LOOK = [
  ['code was cut off', new RegExp(`${COMMENT}\\s*(?:\\.{3}|…)\\s*(?:$|\\*\\/|-->|\\(?(?:the |your )?(?:rest|existing|other|more|same|remaining|previous|unchanged|keep|add)\\b)|${COMMENT}.*\\b(?:rest of (?:the |your )?(?:code|file|component|function|logic|imports?|styles?)|(?:existing|other|remaining|previous) (?:code|imports?|styles?|functions?|methods?|routes?)(?: (?:here|stays?|remains?|unchanged|goes here))|(?:same|unchanged) as (?:before|above)|omitted for (?:brevity|clarity))\\b`, 'i')],
  ['left for later', new RegExp(`${COMMENT}.*(?:\\b(?:TODO|FIXME|XXX|HACK)\\b|\\b(?:[Ii]mplement|[Aa]dd|[Dd]o|[Hh]andle|[Rr]eplace) (?:this|it|me|the \\w+|your \\w+|real \\w+)? ?(?:later|here|yourself)\\b|\\b(?:not yet implemented|not implemented yet|coming soon)\\b)`)],
  ['not implemented', /\b(?:throw new \w*(?:Error|Exception)\(\s*["'`][^"'`]*not (?:yet )?(?:implemented|supported yet)|raise NotImplementedError(?!\(|\w)|raise NotImplementedError\((?!.*(?:subclass|must))[^)]*\)|throw new NotImplementedException\(|UnsupportedOperationException\(\s*\)|todo!\(|unimplemented!\()/i, TEST],
  ['only pretends', new RegExp(`${COMMENT}.*\\b(?:in a real (?:app|application|project|world|scenario|implementation)|in production,? (?:you|we|this) (?:would|should)|for now,? (?:just|we|return|use|this)|(?:mock|dummy|fake|sample|hard-?coded|placeholder) (?:data|values?|response|implementation|logic|user|login)|simulat(?:e|ed|ing|es) (?:an? |the )?(?:api|server|network|request|response|login|payment|delay)|simplified (?:version|for)|stub(?:bed)? (?:function|method|implementation|for now|out)\\b)`, 'i'), TEST],
  ['empty function', /(?:\bfunction\s+(?!no_?op\b)\w+\s*\([^)]*\)\s*(?::\s*[\w<>[\]| ]+)?\{\s*\}|\bon[A-Z]\w+=\{\s*\(\w*\)\s*=>\s*\{\s*\}\s*\}|^\s*(?:async\s+)?def\s+\w+\([^)]*\)[^:]*:\s*(?:pass|\.\.\.)\s*$)/, TEST],
  ['error is swallowed', /(?:\bcatch\s*(?:\(\s*\w*\s*(?::\s*\w+)?\s*\))?\s*\{\s*\}|\bexcept(?:\s+(?:Base)?Exception(?:\s+as\s+\w+)?)?\s*:\s*pass\s*$)/, TEST],
  ['test is switched off or proves nothing', /(?:\b(?:it|test|describe|context)\.(?:skip|only|todo)\s*\(|\bx(?:it|describe|test)\s*\(|@pytest\.mark\.skip|@unittest\.skip|^\s*@(?:Disabled|Ignore)\b|\bt\.Skip\(\s*\)|expect\(\s*true\s*\)\.(?:toBe\(\s*true|toBeTruthy)|\bassert\s+True\s*$)/],
  ['button or link that does nothing', /(?:^(?!\s*(?:\/\/|\*)).*<a\s(?![^>]*(?:role=|data-|onclick|@click))[^>]*\bhref=["']#["'][^>]*>(?!\s*(?:top|back to top|nach oben))|\balert\(\s*["'`][^"'`]*(?:coming soon|not (?:yet )?(?:implemented|available)|todo)|\b(?:onclick|onClick)=["']["'])/i, TEST],
];
/** The AI tells the user itself: that is honest work, not a shortcut. */
const TOLD = /\b(?:TODO|placeholders?|stubs?|mock(?:ed)?|dummy|fake data|sample data|not (?:yet )?(?:implemented|finished|done|connected|built)|unfinished|incomplete|left (?:out|open|for later)|still (?:missing|open|needs?|to do)|did not (?:implement|build|finish|connect)|skipped|hard-?coded)\b/i;

const text = v => (typeof v === 'string' ? v : '');
/** Everything that was written since the last message of the user: file → pieces of new text. */
function written(steps) {
  let from = -1;
  steps.forEach((s, i) => { if (s.type === 'USER_INPUT' && s.source === 'USER_EXPLICIT') from = i; });
  const files = new Map();
  let answer = '';
  for (const s of steps.slice(from + 1)) {
    if (s.source !== 'MODEL') continue;
    if (s.type === 'PLANNER_RESPONSE' && text(s.content).trim()) answer = s.content;
    for (const c of Array.isArray(s.tool_calls) ? s.tool_calls : []) {
      const a = c && c.args;
      if (!a || typeof a !== 'object') continue;
      const file = text(a.Path ?? a.TargetFile ?? a.AbsolutePath).trim().replace(/^"|"$/g, '');
      const parts = [a.Content, a.CodeContent, a.ReplacementContent, a.NewString, a.NewText, ...[a.Edits, a.ReplacementChunks].flatMap(l => (Array.isArray(l) ? l : []).flatMap(x => (x && typeof x === 'object' ? [x.ReplacementContent, x.NewString, x.NewText, x.NewContent] : [])))].filter(x => typeof x === 'string');
      if (file && parts.length) files.set(file, [...(files.get(file) ?? []), ...parts]);
    }
  }
  return { files, answer };
}

/** Short pieces that are in the new text AND still in the file now. What was repaired meanwhile does not count. */
function shortcuts(files, project, max = 8) {
  const out = [];
  for (const [file, parts] of files) {
    const abs = path.resolve(project, file), rel = path.relative(project, abs);
    if (!CODE.test(abs) || rel.startsWith('..') || path.isAbsolute(rel) || /(?:^|[\\/])(?:\.agents|\.coderoof|node_modules|dist|build|vendor)[\\/]/.test(rel)) continue;
    let now;
    try { if (fs.statSync(abs).size > 1e6) continue; now = fs.readFileSync(abs, 'utf8').split(/\r?\n/); } catch { continue; }
    const fresh = new Set(parts.join('\n').split(/\r?\n/).map(l => l.trim()).filter(Boolean));
    now.forEach((l, i) => {
      if (out.length >= max || l.length > 600 || !fresh.has(l.trim())) return;
      // "catch (e) {" and "}" in the next line are one empty block.
      const both = /[{:]\s*$/.test(l) && /^\s*(?:\}|pass\s*$|\.\.\.\s*$)/.test(now[i + 1] ?? '') ? `${l.trimEnd()} ${now[i + 1].trim()}` : l;
      const hit = LOOK.find(([, re, not]) => (re.test(l) || re.test(both)) && !(not && not.test(rel)));
      if (hit) out.push({ file: rel.replace(/\\/g, '/'), line: i + 1, what: hit[0], code: l.trim().slice(0, 120) });
    });
  }
  return out;
}

const message = list => `The kit looked at the code that you wrote for this request. ${list.length === 1 ? 'This place looks' : 'These places look'} like a shortcut:\n\n`
  + list.map(x => `- ${x.file}:${x.line} (${x.what}): \`${x.code.replace(/`/g, "'")}\``).join('\n')
  + '\n\nFinish each one properly now, and check it with a real run if you can. If something has to stay like this, or the user wanted it so, leave it and say it plainly: which place, why, and what is missing. Change nothing else. Then write your final answer again.';

function decide(payload, project) {
  if (!payload || payload.hookEventName !== 'Stop' || payload.continuationActive === true || payload.fullyIdle === false) return null;
  if (payload.terminationReason && payload.terminationReason !== 'NO_TOOL_CALL') return null;
  const log = text(payload.transcriptPath);
  if (!/\.jsonl$/i.test(log) || !fs.existsSync(log) || fs.statSync(log).size > 150e6) return null;
  const steps = fs.readFileSync(log, 'utf8').split('\n').flatMap(l => { try { return [JSON.parse(l)]; } catch { return []; } });
  const { files, answer } = written(steps);
  if (!files.size || TOLD.test(answer)) return null;
  const list = shortcuts(files, project);
  return list.length ? { decision: 'continue', reason: message(list) } : null;
}
module.exports = { decide, shortcuts, written };

if (require.main === module) {
  let input = '';
  const end = () => {
    let out = null;
    try { out = decide(JSON.parse(input.replace(/^\uFEFF/, '')), path.resolve(__dirname, '..', '..')); } catch { /* the chat ends as always */ }
    if (out) fs.writeSync(1, JSON.stringify(out));
    process.exit(0);
  };
  process.stdin.on('data', d => { input += d; });
  process.stdin.on('end', end);
  setTimeout(end, 5000).unref();
}
