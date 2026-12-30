// Makes a real small video, wide and tall (about 40 seconds, needs Chrome or Edge and ffmpeg):  node test-video.cjs
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert'), { spawn } = require('child_process');
const tool = path.join(__dirname, 'kit', '.agents', 'kit-tools', 'video.cjs'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit film '));
const run = (...a) => new Promise(r => { const p = spawn(process.execPath, [tool, ...a], { cwd: dir, env: { ...process.env, KIT_WORD: 'secret-word' } }); let out = ''; p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('close', code => r({ code, out })); });
const page = '<!doctype html><title>t</title><input id="a" placeholder="Your name"><button onclick="o.textContent=a.value;document.title=a.value">Say hello</button><p id="o"></p><div data-on="2">Two</div>';
const script = (out, size, more) => JSON.stringify({ out, size, voice: 'none', scenes: [{ id: 'card', show: { title: 'A & B <c>', points: ['One'] }, say: ['First words here.', 'Second words here.'] }, { id: 'page', show: 'page.html', full: false, say: ['Now we type a name.', 'And we see it.'], do: [{ on: 1, type: '$KIT_WORD', into: 'text=Your name' }, { on: 2, click: 'text=Say hello' }, { waitFor: 'text=secret-word' }] }, ...more] });
(async () => {
  try {
    const ready = await run('ready'); if (ready.code) { console.log(ready.out + '\nVideo test left out.'); return; }
    fs.writeFileSync(path.join(dir, 'page.html'), page);
    fs.mkdirSync(path.join(dir, 'tall')); fs.writeFileSync(path.join(dir, 'tall', 'page.html'), page);
    fs.writeFileSync(path.join(dir, 'wide.json'), script('wide.mp4', '1280x720', [])); fs.writeFileSync(path.join(dir, 'tall', 'tall.json'), script('tall.mp4', '720x1280', [{ id: 'wrong', show: 'page.html', say: ['This is missing.'], do: [{ click: 'text=Missing' }] }]));
    const [w, t] = await Promise.all([run('make', 'wide.json', '--draft'), run('make', 'tall/tall.json', '--draft')]);
    assert.strictEqual(w.code, 0, w.out); assert(/1280x720/.test(w.out) && !/Check:/.test(w.out), w.out); assert(!w.out.includes('secret-word'), 'prints a secret');
    assert(fs.statSync(path.join(dir, 'wide.mp4')).size > 10000 && fs.existsSync(path.join(dir, '.video-work', 'look-1.jpg'))); assert.strictEqual(fs.readFileSync(path.join(dir, 'wide.srt'), 'utf8').match(/-->/g).length, 4);
    assert.strictEqual(t.code, 1); assert(/FAILED wrong: .*Not found on the page/.test(t.out) && /filmed page/.test(t.out), t.out); assert(!fs.existsSync(path.join(dir, 'tall', 'tall.mp4')), 'an unfinished video was joined');
    console.log('Video good: slides, real page, typing, clicking, captions, and a wrong step is reported.');
  } finally { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
})().catch(e => { console.error(e.message); process.exit(1); });
