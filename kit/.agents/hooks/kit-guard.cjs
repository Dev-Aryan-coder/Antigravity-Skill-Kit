// Safety check that Antigravity runs before each terminal command.
// "ask" shows you a permission question, "deny" blocks. Everything else runs as normal.
// It catches common accidents. It is not a complete security system.
const ASK = [
  [/\bgit\b(?:\s+-\S+(?:\s+[^-\s]\S*)?)*\s+push\b/i, 'This sends code to the internet (git push).'],
  [/\bgit\b.*\breset\b.*--hard\b/i, 'This throws away uncommitted work (git reset --hard).'],
  [/\bgit\b.*\bclean\b.*\s-\w*f/i, 'This deletes untracked files (git clean).'],
  [/\bgit\b.*\b(?:checkout|restore)\b.*\s(?:--\s+)?\.(?:\s|$)/i, 'This throws away changes in many files.'],
  [/\brm\s+(?:-\w+\s+)*-(?:\w*r|-recursive)/i, 'This deletes a whole folder (rm -r).'],
  [/\b(?:Remove-Item|ri|rd|rmdir|del|erase)\b.*(?:-r(?:ec\w*)?\b|\/s\b)/i, 'This deletes a whole folder.'],
  [/\b(?:drop\s+(?:database|schema|table)|truncate\s+table)\b/i, 'This deletes database data.'],
  [/\b(?:npm|pnpm|yarn|vsce|ovsx|cargo|twine)\b.*\b(?:publish|upload)\b/i, 'This publishes to the internet.'],
  [/\b(?:vercel|netlify|firebase|flyctl|fly)\b.*(?:--prod\b|\bdeploy\b)/i, 'This changes a live website or server.'],
  [/\b(?:cat|type|more|less|head|tail|gc|Get-Content)\b[^|;&]*\.env(?!\.(?:example|sample|template))\b/i, 'This prints secret values from .env.'],
];
const DENY = [
  [/\brm\s+(?:-\S+\s+)+(?:--\s+)?["']?(?:\/|~|\$HOME|[a-z]:[\\/]?)["']?(?:[\\/]?\*)?\s*(?:$|[;&|])/i, 'Deleting a whole drive or home folder is blocked.'],
  [/\b(?:Remove-Item|rd|rmdir|del)\b.*\s["']?(?:[a-z]:[\\/]?|~|\$HOME|\$env:USERPROFILE|%USERPROFILE%)["']?(?:[\\/]?\*)?\s*(?:$|[;&|]|\s[-/])/i, 'Deleting a whole drive or home folder is blocked.'],
  [/(?:^|[;&|]\s*)(?:format(?:\.com)?\s+[a-z]:|Format-Volume\b|mkfs)/i, 'Formatting a disk is blocked.'],
  [/\bgit\b.*\bpush\b.*(?:\s--force(?!-with-lease)\b|\s-f\b)/i, 'Force push can delete other people\'s work. Ask the user to run it.'],
];
function decide(command) {
  for (const [re, reason] of DENY) if (re.test(command)) return { decision: 'deny', reason };
  for (const [re, reason] of ASK) if (re.test(command)) return { decision: 'force_ask', reason };
  return {};
}
module.exports = { decide };
if (require.main === module) {
  let input = '';
  process.stdin.on('data', d => { input += d; });
  process.stdin.on('end', () => {
    let out;
    try { out = decide(String(JSON.parse(input.replace(/^\uFEFF/, '')).toolCall?.args?.CommandLine ?? '')); }
    catch { out = { decision: 'force_ask', reason: 'The safety check could not read this command.' }; }
    process.stdout.write(JSON.stringify(out));
  });
}
