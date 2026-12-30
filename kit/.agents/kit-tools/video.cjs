#!/usr/bin/env node
// Makes a video from a script: voice, filmed web pages, slides, captions.   node .agents/kit-tools/video.cjs <command>
//   ready                     what is installed and what is missing
//   init [folder]             writes an example video.json (folder: docs/video)
//   voices [en|hi|...]        voices to choose from
//   plan  [video.json]        checks the script and shows the length. Makes nothing
//   make  [video.json] [scene ...] [--draft]   makes everything, or only these scenes again
//   look  [video.json]        checks the finished file and makes a picture with one frame for each sentence
// Needs Node 22, Chrome or Edge, and ffmpeg. Nothing is uploaded, except: voices named like en-US-...Neural send the spoken text to Microsoft.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), { spawn, spawnSync } = require('child_process'), { pathToFileURL } = require('url');
const sleep = ms => new Promise(r => setTimeout(r, ms)), stop = m => { console.error(m); process.exit(1); }, SR = 48000;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const works = (c, ...a) => { const r = spawnSync(c, a, { encoding: 'utf8', windowsHide: true, timeout: 20000 }); return r.status === 0 ? (r.stdout || r.stderr).trim() || 'yes' : null; };
const once = f => { let v, done; return () => done ? v : (done = true, v = f()); };
const python = once(() => ['python', 'python3', 'py'].find(c => works(c, '-c', 'print(1)')));
const ffmpeg = once(() => [process.env.FFMPEG, 'ffmpeg'].find(c => c && works(c, '-version')) || (python() && works(python(), '-c', 'import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())')) || null);
const browser = once(() => { const e = process.env, w = [e.ProgramFiles, e['ProgramFiles(x86)'], e.LOCALAPPDATA].filter(Boolean); return [e.CHROME, ...w.map(d => d + '/Google/Chrome/Application/chrome.exe'), ...w.map(d => d + '/Microsoft/Edge/Application/msedge.exe'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'].find(f => f && fs.existsSync(f)) || null; });
const edgeTts = once(() => !!python() && !!works(python(), '-c', 'import edge_tts'));
const run = (c, a, limit) => new Promise((ok, no) => { const p = spawn(c, a, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }), out = []; let err = '', t = limit && setTimeout(() => { p.kill(); no(new Error(`no answer in ${limit} s`)); }, limit * 1000); p.stdout.on('data', d => out.push(d)); p.stderr.on('data', d => { err = (err + d).slice(-20000); }); p.on('error', no); p.on('close', n => clearTimeout(t) || n ? no(new Error(err.trim().slice(-700) || c + ' failed')) : ok({ out: Buffer.concat(out), err })); });
const pool = async (list, n, f) => { const out = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; out[k] = await f(list[k], k); } })); return out; };

// ---- the script
const ACTIONS = ['open', 'click', 'point', 'type', 'press', 'scroll', 'mark', 'hide', 'wait', 'waitFor'], isNeural = v => /^[a-z]{2,3}-\S+Neural$/.test(v);
function load(file) {
  let v; try { v = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { stop(`Cannot read ${file}: ${e.message}`); }
  const dir = path.dirname(path.resolve(file)), bad = [], warn = [], [W, H] = String(v.size || '1920x1080').split('x').map(Number);
  if (!(W > 0 && H > 0) || W % 2 || H % 2) bad.push('size must look like 1920x1080, with even numbers');
  const c = { dir, work: path.join(dir, '.video-work'), out: path.resolve(dir, v.out || 'video.mp4'), W, H, k: Math.min(W, H) / 1080, zoom: v.zoom || 1.25, voice: v.voice || 'computer', rate: v.rate || 0, read: v.read || {}, before: v.before || [], music: v.music && path.resolve(dir, v.music), musicVolume: v.musicVolume ?? .08, captions: v.captions !== false, look: { background: '#0b1220', text: '#f4f7fb', accent: '#4f9cff', font: 'Segoe UI, Noto Sans, Arial, sans-serif', ...v.look } };
  c.strip = Math.round((H > W ? 260 : 124) * c.k); c.m = Math.round(24 * c.k); c.CW = 2 * Math.round((W - 2 * c.m) / 2); c.CH = 2 * Math.round((H - c.m - (c.captions ? c.strip : c.m)) / 2);
  // Whole pixels on the page and in the film, so that text stays sharp.
  const sharp = n => { for (let i = n; i > n - 80; i--) if (i % 2 === 0 && Math.abs(i / c.zoom - Math.round(i / c.zoom)) < 1e-6) return i; return n; }; c.CW = sharp(c.CW); c.CH = sharp(c.CH);
  if (c.music && !fs.existsSync(c.music)) bad.push('music file not found: ' + c.music);
  const step = (s, n, a) => { const k = ACTIONS.filter(x => x in a); if (k.length !== 1) bad.push(`${s}: each step needs exactly one of ${ACTIONS.join(', ')}`); if (a.on > n || a.on < 1) bad.push(`${s}: "on": ${a.on}, but there are ${n} sentences`); if ('type' in a && !a.into) bad.push(`${s}: "type" needs "into"`); const e = /^\$([A-Z_][A-Z0-9_]*)$/.exec(a.type || ''); if (e && !process.env[e[1]]) bad.push(`${s}: the environment variable ${e[1]} is not set`); };
  const ids = new Set();
  c.scenes = (v.scenes || []).map((s, i) => {
    const id = s.id || String(i + 1).padStart(2, '0'); if (!/^[\w-]+$/.test(id) || ids.has(id)) bad.push(`scene id must be unique, with letters, numbers and - only: ${id}`); ids.add(id);
    const say = [].concat(s.say || []).map(x => typeof x === 'string' ? { text: x } : { ...x }); if (!say.length) bad.push(`${id}: "say" is empty`);
    for (const l of say) { if (!l.text) bad.push(`${id}: a sentence without text`); else if (l.text.length > 130) warn.push(`${id}: long sentence, split it: "${l.text.slice(0, 50)}..."`); if (l.audio && !fs.existsSync(l.audio = path.resolve(dir, l.audio))) bad.push(`${id}: recording not found: ${l.audio}`); }
    let kind = 'card', show = s.show; if (typeof show === 'string') {
      if (show === 'same') kind = 'same'; else if (/^https?:\/\//.test(show)) kind = 'page';
      else { const [f, hash] = show.split('#'); kind = /\.html?$/i.test(f) ? 'html' : /\.(png|jpe?g|webp|gif|svg)$/i.test(f) ? 'image' : /\.(mp4|mov|mkv|webm|avi)$/i.test(f) ? 'clip' : ''; show = path.resolve(dir, f); if (!kind) bad.push(`${id}: cannot show "${s.show}"`); else if (!fs.existsSync(show)) bad.push(`${id}: file not found: ${show}`); else if (kind === 'html') show = pathToFileURL(show).href + (hash ? '#' + hash : ''); }
    } else if (!show || typeof show !== 'object') bad.push(`${id}: "show" is missing`);
    if (kind === 'same' && !['page', 'same', 'html'].includes(v.scenes[i - 1] && (typeof v.scenes[i - 1].show === 'string' ? (v.scenes[i - 1].show === 'same' ? 'same' : /^https?:/.test(v.scenes[i - 1].show) ? 'page' : /\.html?(#|$)/.test(v.scenes[i - 1].show) ? 'html' : '') : ''))) bad.push(`${id}: "same" needs a page in the scene before`);
    for (const a of s.do || []) step(id, say.length, a); for (const a of s.before || []) step(id, say.length, a);
    if ((s.do || s.before) && ['card', 'clip', 'image'].includes(kind)) bad.push(`${id}: steps work only on pages`);
    if (kind === 'card' && /localhost|127\.0\.0\.1/.test(JSON.stringify(show))) warn.push(`${id}: viewers cannot open a localhost address. Show the real one, or none`);
    const words = say.reduce((n, l) => n + (l.text || '').split(/\s+/).length, 0);
    return { id, say, kind, show, card: s.show, do: s.do || [], before: s.before || [], from: s.from || 0, full: s.full ?? ['card', 'html'].includes(kind), guess: words / 2.5 + say.length * .35 + .9 };
  });
  for (const a of c.before) step('before', 1, a); if (!c.scenes.length) bad.push('no scenes');
  return { ...c, bad, warn };
}

// ---- voice. Lines are kept, so a second run speaks only what changed.
async function speak(c, l) {
  const text = Object.entries(c.read).reduce((t, [a, b]) => t.split(a).join(b), l.read || l.text), name = path.join(c.work, 'voice', crypto.createHash('sha1').update([c.voice, c.rate, text].join('|')).digest('hex').slice(0, 16));
  if (c.voice === 'none' && !l.audio) return new Int16Array(Math.round((text.split(/\s+/).length / 2.5 + .5) * SR));
  let src = l.audio || ['.mp3', '.wav', '.aiff'].map(e => name + e).find(f => fs.existsSync(f) && fs.statSync(f).size > 500);
  if (!src) {
    const words = name + '.txt'; fs.writeFileSync(words, text);
    if (isNeural(c.voice)) { src = name + '.mp3'; for (let z = 0; ; z++) try { const half = `${name}.${z}.part`; if (z === 2) fs.writeFileSync(words, text.replace(/[.!\u0964]\s*$/, '')); /* the service refuses a few sentences, but takes them without the last dot */ await run(python(), ['-m', 'edge_tts', '--voice', c.voice, `--rate=${c.rate >= 0 ? '+' : ''}${c.rate}%`, '--file', words, '--write-media', half], 15); fs.renameSync(half, src); break; } catch (e) { if (z === 3) throw new Error(`The voice service gave no sound for: "${l.text}"\n  ${/NoAudio/.test(e.message) ? 'Change a word in this sentence, or check that the voice speaks this language.' : 'Is the internet working? Try again later, or use "voice": "computer".'} Finished sentences are kept.`); await sleep(1000 * (z + 1)); } }
    else {
      const who = c.voice.split(':').slice(1).join(':');
      if (process.platform === 'win32') { src = name + '.wav'; const q = s => `'${s.replace(/'/g, "''")}'`; await run('powershell', ['-NoProfile', '-Command', `Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; ${who ? `$s.SelectVoice(${q(who)});` : ''} $s.Rate = ${Math.max(-10, Math.min(10, Math.round(c.rate / 10)))}; $s.SetOutputToWaveFile(${q(src)}); $s.Speak([IO.File]::ReadAllText(${q(words)})); $s.Dispose()`]); }
      else if (process.platform === 'darwin') { src = name + '.aiff'; await run('say', [...(who ? ['-v', who] : []), '-o', src, '-f', words]); }
      else { src = name + '.wav'; await run('espeak-ng', [...(who ? ['-v', who] : []), '-w', src, '-f', words]); }
    }
  }
  const { out } = await run(ffmpeg(), ['-v', 'error', '-i', src, '-f', 's16le', '-ac', '1', '-ar', String(SR), '-']), x = new Int16Array(out.buffer.slice(out.byteOffset, out.byteOffset + (out.length & ~1)));
  let a = 0, b = x.length - 1; while (a < b && Math.abs(x[a]) < 250) a++; while (b > a && Math.abs(x[b]) < 250) b--;
  if (b - a < SR / 10) throw new Error(`No sound for: "${l.text}". Does this voice speak the language?`);
  return x.slice(Math.max(0, a - 1500), b + 3000);
}
const wav = (f, x) => { const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + x.length * 2, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(x.length * 2, 40); fs.writeFileSync(f, Buffer.concat([h, Buffer.from(x.buffer, x.byteOffset, x.length * 2)])); };
async function time(c, s) { // when each sentence starts and ends
  s.pcm = await pool(s.say, 2, l => speak(c, l)); let t = .45; s.at = s.pcm.map((x, i) => { const a = t, b = a + x.length / SR; t = b + (s.say[i].pause ?? .35); return [a, b]; }); s.dur = t + .25;
}

// ---- browser, spoken to directly over its own protocol
async function openBrowser(zoom) {
  if (typeof WebSocket === 'undefined') stop('Node 22 or newer is needed.');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-video-')), p = spawn(browser(), ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-device-scale-factor=' + zoom, '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let port; for (let i = 0; i < 100 && !port; i++) { await sleep(100); try { port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n'); } catch { /* not started yet */ } } if (!port?.[1]) { p.kill(); throw new Error('The browser did not start.'); }
  const ws = new WebSocket(`ws://127.0.0.1:${port[0]}${port[1].trim()}`), wait = new Map(), on = new Map(); let n = 0; await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('No connection to the browser.')); });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); clearTimeout(w.t); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); } else on.get(m.sessionId + m.method)?.(m.params); };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no, t: setTimeout(() => { wait.delete(id); no(new Error('The browser did not answer: ' + method)); }, 40000) }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const page = async (w, h, scale = 1, helper = '') => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId: sid } = await send('Target.attachToTarget', { targetId, flatten: true }), q = (m, x) => send(m, x, sid);
    const js = async (f, ...a) => { const r = await q('Runtime.evaluate', { expression: `(${f})(${a.map(x => JSON.stringify(x ?? null)).join(',')})`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split('\n')[0] || r.exceptionDetails.text); return r.result.value; };
    await q('Page.enable'); await q('Runtime.enable'); if (helper) await q('Page.addScriptToEvaluateOnNewDocument', { source: helper });
    const size = (w, h, scale) => q('Emulation.setDeviceMetricsOverride', { width: Math.round(w / scale), height: Math.round(h / scale), deviceScaleFactor: scale, mobile: false }); await size(w, h, scale);
    const go = async url => { const loaded = new Promise(r => on.set(sid + 'Page.loadEventFired', r)), r = await q('Page.navigate', { url }); if (r.errorText) throw new Error(`Cannot open ${url}: ${r.errorText}. Is the app running?`); if (r.loaderId) await Promise.race([loaded, sleep(20000)]); await js(() => document.fonts.ready.then(() => 1)); };
    return { q, js, go, size, on: (m, f) => on.set(sid + m, f), shot: async (f, alpha) => { if (alpha) await q('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }); fs.writeFileSync(f, Buffer.from((await q('Page.captureScreenshot', { format: 'png' })).data, 'base64')); }, close: () => send('Target.closeTarget', { targetId }) };
  };
  const close = async () => { const end = new Promise(r => p.once('exit', r)); await Promise.race([send('Browser.close').catch(() => {}), sleep(3000)]); await Promise.race([end, sleep(4000)]); if (p.exitCode === null) p.kill(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* the system cleans its temp folder */ } };
  return { page, close };
}
// Runs inside every filmed page: a pointer that people can follow, and ways to find things.
const HELPER = `(() => { if (window !== top) return; const K = window.__kit = {}; let x = innerWidth * .6, y = innerHeight * .7, cur, box;
  try { const o = JSON.parse(sessionStorage.__kit || 'null'); if (o) [x, y] = o; } catch {}
  const add = () => { if (!cur || !cur.isConnected) { cur = document.createElement('div'); cur.innerHTML = '<svg width="26" height="32" viewBox="0 0 26 32"><path d="M2 2v23l6.2-5.6 4 9.4 4.4-1.9-4-9.2H21z" fill="#111" stroke="#fff" stroke-width="2"/></svg>'; cur.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;filter:drop-shadow(0 2px 3px #0006)'; document.documentElement.append(cur); } cur.style.transform = 'translate(' + (x - 2) + 'px,' + (y - 2) + 'px)'; };
  const run = (ms, f) => new Promise(r => { const t = performance.now(), g = n => { const k = Math.max(0, Math.min(1, (n - t) / ms)); f(k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); k < 1 ? requestAnimationFrame(g) : r(); }; requestAnimationFrame(g); });
  const seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.opacity !== '0'; };
  K.find = q => { if (!q.startsWith('text=')) return [...document.querySelectorAll(q)].find(seen); const w = q.slice(5).trim().toLowerCase(), l = e => [e.innerText, e.getAttribute('aria-label'), e.placeholder, e.type === 'submit' ? e.value : ''].filter(Boolean).map(t => t.trim().toLowerCase());
    const order = e => (e.matches('button,a,[role=button],input,select,textarea,label,summary') ? 0 : 1e6) + (e.innerText || '').length, all = [...document.body.querySelectorAll('*')].filter(e => !e.matches('script,style') && seen(e)); return all.filter(e => l(e).includes(w)).sort((a, b) => order(a) - order(b))[0] || all.filter(e => l(e).some(t => t.includes(w))).sort((a, b) => order(a) - order(b))[0]; };
  K.wait = async (q, ms) => { const t = Date.now(); for (;;) { const e = K.find(q); if (e) return e; if (Date.now() - t > ms) throw new Error('Not found on the page: ' + q); await new Promise(r => setTimeout(r, 100)); } };
  K.to = async q => { add(); const e = await K.wait(q, 8000); let r = e.getBoundingClientRect(); if (r.top < 40 || r.bottom > innerHeight - 20) { await K.scroll(q); r = e.getBoundingClientRect(); } const a = x, b = y, X = r.left + Math.min(r.width / 2, 260), Y = r.top + Math.min(r.height / 2, 120); await run(Math.min(900, 250 + Math.hypot(X - a, Y - b)), k => { x = a + (X - a) * k; y = b + (Y - b) * k; add(); }); sessionStorage.__kit = JSON.stringify([x, y]); return [x, y]; };
  K.scroll = async q => { add(); if (typeof q === 'string') { const e = await K.wait(q, 8000), r = e.getBoundingClientRect(); let p = e.parentElement; while (p && !(p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement; const inner = p && p !== document.body && p !== document.documentElement ? p : null, room = Math.max(60, (innerHeight - r.height) / 3); if (inner) { const a = inner.scrollTop, d = r.top - inner.getBoundingClientRect().top - inner.clientHeight / 4; return run(900, k => { inner.scrollTop = a + d * k; }); } q = scrollY + r.top - room; } else q = scrollY + q; const a = scrollY; return run(1100, k => scrollTo({ top: a + (q - a) * k, behavior: 'instant' })); };
  K.ring = () => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;z-index:2147483646;pointer-events:none;border:3px solid #4f9cff;border-radius:50%;width:10px;height:10px;left:' + (x - 8) + 'px;top:' + (y - 8) + 'px'; document.documentElement.append(d); d.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(4.5)', opacity: 0 }], 450).onfinish = () => d.remove(); };
  K.mark = async (q, s, color) => { const e = await K.wait(q, 8000); let r = e.getBoundingClientRect(); if (r.top < 10 || r.bottom > innerHeight) { await K.scroll(q); r = e.getBoundingClientRect(); } if (box) box.remove(); const b = box = document.createElement('div'); b.style.cssText = 'position:fixed;z-index:2147483645;pointer-events:none;border-radius:10px;outline:4px solid ' + color + ';box-shadow:0 0 0 9999px #0007;left:' + (r.left - 8) + 'px;top:' + (r.top - 8) + 'px;width:' + (r.width + 16) + 'px;height:' + (r.height + 16) + 'px'; document.documentElement.append(b); b.animate([{ opacity: 0 }, { opacity: 1 }], 250); setTimeout(() => { b.animate([{ opacity: 1 }, { opacity: 0 }], 250).onfinish = () => b.remove(); }, s * 1000); };
  K.hide = q => { const s = document.createElement('style'); s.textContent = q + '{visibility:hidden!important}'; document.documentElement.append(s); };
  K.show = () => { document.documentElement.spellcheck = false; add(); }; K.on = n => document.querySelectorAll('[data-on]').forEach(e => e.classList.toggle('on', +e.dataset.on <= n)); })()`;
const KEYS = { Enter: 13, Tab: 9, Escape: 27, Backspace: 8, Delete: 46, ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, Home: 36, End: 35, PageUp: 33, PageDown: 34, Space: 32 };
async function act(p, a, c, quick) {
  const js = (f, ...x) => p.js(f, ...x);
  if ('open' in a) { await p.go(a.open); await js(() => __kit.show()); }
  else if ('wait' in a) await sleep(a.wait * 1000);
  else if ('waitFor' in a) await js(q => __kit.wait(q, 30000).then(() => 1), a.waitFor);
  else if ('hide' in a) await js(q => __kit.hide(q), a.hide);
  else if ('scroll' in a) await js(q => __kit.scroll(q), a.scroll);
  else if ('mark' in a) await js((q, s, k) => __kit.mark(q, s, k), a.mark, a.for || 2.5, c.look.accent);
  else if ('press' in a) { const ks = a.press.split('+'), key = ks.pop(), modifiers = ks.reduce((n, m) => n | ({ Alt: 1, Control: 2, Meta: 4, Shift: 8 }[m] || 0), 0), code = KEYS[key] || key.toUpperCase().charCodeAt(0), text = key === 'Enter' ? '\r' : key === 'Space' ? ' ' : key.length === 1 && !(modifiers & 7) ? key : undefined, x = { key: key === 'Space' ? ' ' : key, code: key.length === 1 ? (/[a-z]/i.test(key) ? 'Key' + key.toUpperCase() : /\d/.test(key) ? 'Digit' + key : '') : key, windowsVirtualKeyCode: code, modifiers }; await p.q('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', text, ...x }); await p.q('Input.dispatchKeyEvent', { type: 'keyUp', ...x }); }
  else {
    const [x, y] = await js(q => __kit.to(q), a.click || a.point || a.into), at = { x, y, button: 'left', clickCount: 1 }; await p.q('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); if ('point' in a) return;
    if (!quick) { await sleep(120); await js(() => __kit.ring()); } await p.q('Input.dispatchMouseEvent', { type: 'mousePressed', ...at }); await p.q('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at });
    if ('type' in a) { const e = /^\$([A-Z_][A-Z0-9_]*)$/.exec(a.type), text = e ? process.env[e[1]] : String(a.type); await js(() => { const e = document.activeElement; if (e && e.select) e.select(); }); if (quick) await p.q('Input.insertText', { text }); else for (const ch of text) { await p.q('Input.insertText', { text: ch }); await sleep(Math.min(55, 3500 / text.length)); } }
  }
}
function cardHtml(c, s) {
  const d = s.card, L = c.look, tall = c.H > c.W, k = c.k / c.zoom * (tall ? 1.3 : 1), strip = c.strip / c.zoom, pts = d.points || [], first = i => Math.max(1, s.say.length - pts.length + 1 + i), img = f => pathToFileURL(path.resolve(c.dir, f)).href;
  return `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}body{width:100vw;height:100vh;overflow:hidden;background:radial-gradient(120% 90% at 80% 0%,color-mix(in srgb,${L.accent} 16%,${L.background}),${L.background} 60%);color:${L.text};font-family:${L.font};display:flex;flex-direction:${tall ? 'column' : 'row'};align-items:center;justify-content:center;gap:${70 * k}px;padding:${70 * k}px ${(tall ? 56 : 110) * k}px ${c.captions ? strip + 20 * k : 70 * k}px}
main{${tall ? 'flex:none;width:100%' : `flex:1;max-width:${1500 * k}px`};${pts.length || d.image || d.code ? '' : 'text-align:center'}}h1{font-size:${(pts.length || d.code ? 68 : 104) * k}px;line-height:1.08;letter-spacing:-.02em;text-wrap:balance}p{font-size:${38 * k}px;line-height:1.4;opacity:.82;margin-top:${26 * k}px;text-wrap:balance}b{display:block;font-size:${230 * k}px;line-height:1;color:${L.accent}}ul{list-style:none;padding:0;margin-top:${44 * k}px;display:grid;gap:${22 * k}px}li{font-size:${40 * k}px;line-height:1.3;padding:${22 * k}px ${30 * k}px;border-radius:${18 * k}px;background:color-mix(in srgb,${L.text} 8%,transparent)}pre{font:${30 * k}px/1.5 Consolas,Menlo,monospace;margin-top:${36 * k}px;padding:${32 * k}px;border-radius:${18 * k}px;background:#0006;white-space:pre-wrap;text-align:left}img{max-width:${tall ? 100 : 48}%;max-height:${tall ? 50 : 100}%;object-fit:contain;border-radius:${18 * k}px}
[data-on]{opacity:0;transform:translateY(${24 * k}px);transition:opacity .5s,transform .5s cubic-bezier(.2,.8,.2,1)}[data-on].on{opacity:1;transform:none}</style><main>${d.number ? `<b data-on="1">${esc(d.number)}</b>` : ''}${d.title ? `<h1 data-on="1">${esc(d.title)}</h1>` : ''}${d.text ? `<p data-on="${pts.length ? 1 : Math.min(2, s.say.length)}">${esc(d.text)}</p>` : ''}${d.code ? `<pre data-on="${Math.min(2, s.say.length)}">${esc(d.code)}</pre>` : ''}${pts.length ? `<ul>${pts.map((t, i) => `<li data-on="${first(i)}">${esc(t)}</li>`).join('')}</ul>` : ''}</main>${d.image ? `<img data-on="1" src="${esc(img(d.image))}">` : ''}`;
}
async function film(c, s, p) {
  const dir = path.join(c.work, 'film', s.id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const full = s.full, [w, h] = full ? [c.W, c.H] : [c.CW, c.CH], page = ['page', 'same'].includes(s.kind), frames = [], late = []; await p.size(w, h, c.zoom);
  if (s.kind === 'card' || s.kind === 'image') { const f = path.join(dir, 'page.html'); fs.writeFileSync(f, s.kind === 'card' ? cardHtml(c, s) : `<!doctype html><style>body{margin:0;height:100vh;overflow:hidden;background:${c.look.background}}img{width:100%;height:100%;object-fit:contain;animation:z ${s.dur + 1}s linear both}@keyframes z{to{transform:scale(1.05)}}</style><img src="${esc(pathToFileURL(s.show).href)}">`); await p.go(pathToFileURL(f).href); }
  else if (s.kind !== 'same') await p.go(s.show);
  for (const a of s.before) await act(p, a, c, true);
  if (page) { await sleep(500); await p.js(() => __kit.show()); }
  await p.js(() => document.querySelectorAll('[data-on]').length && __kit.on(0));
  let first, n = 0; const started = new Promise(r => { first = r; }), saves = [];
  p.on('Page.screencastFrame', f => { p.q('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); const name = String(n++).padStart(5, '0') + '.jpg'; frames.push([name, f.metadata.timestamp]); saves.push(fs.promises.writeFile(path.join(dir, name), Buffer.from(f.data, 'base64'))); first(); });
  await p.q('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: w + 4, maxHeight: h + 4, everyNthFrame: 1 }); await Promise.race([started, sleep(3000)]); if (!frames.length) throw new Error('The browser sent no pictures.');
  const t0 = Date.now(), now = () => (Date.now() - t0) / 1000, until = t => sleep(Math.max(0, (t - now()) * 1000)); let over = false, fail;
  const reveal = (async () => { for (let i = 0; i < s.at.length; i++) { await until(s.at[i][0] - .1); if (over) return; await p.js(i => window.__kit?.on(i), i + 1).catch(() => {}); } })();
  try { for (const a of s.do) { const t = (a.on ? s.at[a.on - 1][0] : 0) + (a.after || 0); if (a.on && now() > t + .8) late.push(`${s.id}: step "${ACTIONS.find(x => x in a)}" on sentence ${a.on} began ${(now() - t).toFixed(1)} s late`); await until(t); await act(p, a, c); } } catch (e) { fail = e; await p.shot(path.join(c.work, `failed-${s.id}.png`)).catch(() => {}); }
  if (!fail) await until(s.dur); over = true; await reveal; await p.q('Page.stopScreencast'); const end = now(); await Promise.all(saves); if (fail) throw new Error(`${fail.message}\n  See ${path.join(c.work, `failed-${s.id}.png`)}`);
  if (end > s.dur + .6) { late.push(`${s.id}: the steps need ${(end - s.dur).toFixed(1)} s more than the voice`); s.dur = end + .3; }
  const z = t0 / 1000, list = frames.map(([f, t]) => [f, Math.max(0, t - z)]).filter(([, t], i, a) => !(a[i + 1] && a[i + 1][1] <= t));
  fs.writeFileSync(path.join(dir, 'list.txt'), 'ffconcat version 1.0\n' + list.map(([f, t], i) => `file '${f}'\nduration ${Math.max(.001, (list[i + 1]?.[1] ?? s.dur) - (i ? t : 0)).toFixed(5)}\n`).join('') + `file '${list.at(-1)[0]}'\n`);
  return late;
}

// ---- putting it together
async function captions(c, s, p) {
  await p.size(c.W, c.strip, 1);
  for (let i = 0; i < s.say.length; i++) { await p.js((t, k, L) => { document.documentElement.innerHTML = `<body style="margin:0;height:100vh;display:grid;place-items:center;background:transparent"><div style="max-width:88vw;text-align:center;text-wrap:balance;font:600 ${36 * k}px/1.28 ${L.font};color:#fff;background:#060a12cc;padding:${8 * k}px ${22 * k}px;border-radius:${12 * k}px"></div></body>`; document.querySelector('div').textContent = t; }, s.say[i].text, c.k, c.look); await p.shot(path.join(c.work, 'cap', `${s.id}-${i}.png`), true); }
}
async function build(c, s, draft) {
  const x = new Int16Array(Math.round(s.dur * SR)); s.pcm.forEach((a, i) => { const o = Math.round(s.at[i][0] * SR); x.set(a.subarray(0, Math.max(0, x.length - o)), o); }); const w = path.join(c.work, 'part', s.id + '.wav'); wav(w, x);
  const clip = s.kind === 'clip', ins = clip ? ['-ss', String(s.from), '-i', s.show] : ['-f', 'concat', '-safe', '0', '-i', path.join(c.work, 'film', s.id, 'list.txt')]; ins.push('-i', w); let n = 2, last = 'b', bg = c.look.background.replace('#', '0x');
  let g = `[0:v]fps=30,scale=${s.full ? c.W : c.CW}:${s.full ? c.H : c.CH}:force_original_aspect_ratio=decrease:flags=lanczos:out_range=tv:out_color_matrix=bt709,`; if (s.full) g += `pad=${c.W}:${c.H}:(ow-iw)/2:(oh-ih)/2:color=${bg},setsar=1[b]`; else { g += `pad=${c.W}:${c.H}:(ow-iw)/2:${c.m}+(${c.CH}-ih)/2:color=${bg},setsar=1[a];[a][2:v]overlay=0:0[b]`; ins.push('-i', path.join(c.work, 'cap', 'frame.png')); n = 3; }
  if (c.captions) s.at.forEach(([a, b], i) => { ins.push('-i', path.join(c.work, 'cap', `${s.id}-${i}.png`)); g += `;[${last}][${n++}:v]overlay=0:${c.H - c.strip}:enable='between(t,${(a - .08).toFixed(3)},${(b + .2).toFixed(3)})'[c${i}]`; last = 'c' + i; });
  g += `;[${last}]tpad=stop_mode=clone:stop_duration=600,trim=duration=${s.dur.toFixed(3)},fade=t=in:d=0.2:color=${bg},fade=t=out:st=${(s.dur - .2).toFixed(3)}:d=0.2:color=${bg},format=yuv420p[v]`;
  await run(ffmpeg(), ['-y', '-v', 'error', ...ins, '-filter_complex', g, '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', draft ? 'ultrafast' : 'medium', '-crf', draft ? '30' : '19', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', '30', '-c:a', 'pcm_s16le', '-t', s.dur.toFixed(3), path.join(c.work, 'part', s.id + '.mov')]);
  fs.writeFileSync(path.join(c.work, 'part', s.id + '.json'), JSON.stringify({ dur: s.dur, at: s.at, text: s.say.map(l => l.text), voice: c.voice, size: [c.W, c.H] }));
}
const clock = (t, sep = ',') => { const m = Math.round(t * 1000), p = (n, l = 2) => String(n).padStart(l, '0'); return `${p(Math.floor(m / 36e5))}:${p(Math.floor(m / 6e4) % 60)}:${p(Math.floor(m / 1e3) % 60)}${sep}${p(m % 1000, 3)}`; };
const partsOf = c => { let t = 0; return c.scenes.map(s => { const f = path.join(c.work, 'part', s.id + '.json'); if (!fs.existsSync(f)) stop(`Scene ${s.id} was not made yet. Run: make`); const j = JSON.parse(fs.readFileSync(f, 'utf8')), o = { ...j, id: s.id, t }; if (JSON.stringify(j.text) !== JSON.stringify(s.say.map(l => l.text)) || j.voice !== c.voice || j.size[0] !== c.W || j.size[1] !== c.H) o.old = true; t += j.dur; return o; }); };
async function join(c) {
  const P = partsOf(c), old = P.filter(p => p.old).map(p => p.id); if (old.length) throw new Error(`These scenes changed in the script. Make them again too: ${old.join(' ')}`);
  const total = P.reduce((n, p) => n + p.dur, 0), list = path.join(c.work, 'all.txt'); fs.writeFileSync(list, P.map(p => `file 'part/${p.id}.mov'\n`).join('')); let k = 0;
  const srt = P.flatMap(p => p.at.map(([a, b], i) => `${++k}\n${clock(p.t + a)} --> ${clock(p.t + b)}\n${p.text[i]}\n`)).join('\n'); fs.mkdirSync(path.dirname(c.out), { recursive: true }); fs.writeFileSync(c.out.replace(/\.\w+$/, '') + '.srt', srt);
  const loud = 'loudnorm=I=-16:TP=-1.5:LRA=11', quiet = c.voice === 'none' && !c.scenes.some(s => s.say.some(l => l.audio)), a = ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list];
  if (c.music) a.push('-stream_loop', '-1', '-i', c.music, '-filter_complex', `[1:a]volume=${c.musicVolume},aresample=${SR},afade=t=out:st=${Math.max(0, total - 2.5)}:d=2.5[m];[0:a]${quiet ? 'anull' : loud},aresample=${SR}[s];[s][m]amix=inputs=2:duration=first:normalize=0[a]`, '-map', '0:v', '-map', '[a]'); else if (!quiet) a.push('-af', loud);
  await run(ffmpeg(), [...a, '-c:v', 'copy', '-ar', String(SR), '-c:a', 'aac', '-b:a', '160k', '-t', total.toFixed(3), '-movflags', '+faststart', c.out]);
}
async function look(c) {
  if (!fs.existsSync(c.out)) stop('Not made yet: ' + c.out);
  const P = partsOf(c), expected = P.reduce((n, p) => n + p.dur, 0), { err } = await run(ffmpeg(), ['-hide_banner', '-i', c.out, '-vf', 'scale=320:-2,blackdetect=d=1:pix_th=0.02', '-af', 'volumedetect,silencedetect=n=-45dB:d=3', '-f', 'null', '-']);
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(err), len = d ? d[1] * 3600 + d[2] * 60 + +d[3] : 0, mean = +(/mean_volume: (-?[\d.]+)/.exec(err)?.[1] ?? -99), notes = [];
  if (Math.abs(len - expected) > .5) notes.push(`length is ${len.toFixed(1)} s, expected ${expected.toFixed(1)} s`); if (c.voice !== 'none' && mean < -35) notes.push('almost no sound'); for (const m of err.matchAll(/silence_duration: ([\d.]+)/g)) if (c.voice !== 'none') notes.push(`${(+m[1]).toFixed(1)} s without voice`); for (const m of err.matchAll(/black_start:([\d.]+)/g)) notes.push(`black picture at ${clock(+m[1], '.')}`);
  const dir = path.join(c.work, 'look'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const at = P.flatMap(p => p.at.map(([, b]) => p.t + b - .1)), tall = c.H > c.W, cols = tall ? 6 : 4, rows = tall ? 3 : 5, per = cols * rows, w = tall ? 260 : 480, h = 2 * Math.round(w * c.H / c.W / 2), sheets = [];
  await pool(at, 3, (t, i) => run(ffmpeg(), ['-y', '-v', 'error', '-ss', t.toFixed(3), '-i', c.out, '-frames:v', '1', '-vf', `scale=${w}:${h}`, path.join(dir, `s${Math.floor(i / per) + 1}-${String(i % per).padStart(2, '0')}.png`)]));
  for (let k = 1; (k - 1) * per < at.length; k++) { const n = Math.min(per, at.length - (k - 1) * per), f = path.join(c.work, `look-${k}.jpg`); await run(ffmpeg(), ['-y', '-v', 'error', '-i', path.join(dir, `s${k}-%02d.png`), '-frames:v', '1', '-vf', `tile=${Math.min(cols, n)}x${Math.ceil(n / cols)}:padding=6`, '-q:v', '3', f]); sheets.push(f); }
  console.log(`\n${c.out}\n${Math.floor(len / 60)}:${String(Math.floor(len % 60)).padStart(2, '0')} minutes, ${c.W}x${c.H}, ${(fs.statSync(c.out).size / 1e6).toFixed(1)} MB, voice level ${mean} dB`); for (const n of notes) console.log('Check: ' + n);
  console.log(`Now open ${sheets.join(' and ')}: one picture for each sentence, taken at its end. Then watch the video once with sound.`); return notes;
}
async function make(c, only, draft) {
  const list = c.scenes.filter(s => !only.length || only.includes(s.id)), miss = only.filter(i => !c.scenes.some(s => s.id === i)); if (miss.length) stop('No such scene: ' + miss.join(', ')); if (only.length && list.some(s => s.kind === 'same' && !list.includes(c.scenes[c.scenes.indexOf(s) - 1]))) stop('A scene with "same" also needs the scene before it.');
  if (!ffmpeg()) stop('ffmpeg is missing. See: video.cjs ready'); if (!browser()) stop('Chrome or Edge is missing.'); if (isNeural(c.voice) && !edgeTts()) stop('This voice needs edge-tts. See: video.cjs ready');
  for (const d of ['voice', 'film', 'cap', 'part']) fs.mkdirSync(path.join(c.work, d), { recursive: true }); fs.writeFileSync(path.join(c.work, '.gitignore'), '*\n');
  console.log(`Voice: ${c.voice}`); let said = 0; await pool(list, 2, async s => { await time(c, s); said += s.say.length; console.log(`  spoken ${s.id} (${said} sentences ready)`); }); console.log(`Filming ${list.length} scene(s). It takes as long as they last: ${Math.round(list.reduce((n, s) => n + s.dur, 0))} s`);
  const b = await openBrowser(c.zoom), late = [], bad = [];
  try {
    const q = await b.page(c.W, c.strip); await q.size(c.W, c.H, 1); await q.js((m, w, h, bg) => { document.documentElement.innerHTML = `<body style="margin:0;overflow:hidden"><div style="position:absolute;left:${m}px;top:${m}px;width:${w}px;height:${h}px;border-radius:14px;box-shadow:0 0 0 6000px ${bg}"></div></body>`; }, (c.W - c.CW) / 2, c.CW, c.CH, c.look.background); await q.shot(path.join(c.work, 'cap', 'frame.png'), true);
    if (c.captions) for (const s of list) await captions(c, s, q); await q.close();
    const p = await b.page(c.W, c.H, 1, HELPER); if (c.before.length && list.some(s => ['page', 'html'].includes(s.kind))) for (const a of c.before) await act(p, a, c, true);
    for (const s of list) { if (s.kind === 'clip') continue; try { late.push(...await film(c, s, p)); console.log('  filmed ' + s.id); } catch (e) { bad.push(s.id); console.log(`  FAILED ${s.id}: ${e.message}`); } }
  } finally { await b.close(); }
  if (bad.length) { console.log(`\nNot finished. Repair these scenes, then: make ${bad.join(' ')}`); }
  await pool(list.filter(s => !bad.includes(s.id)), 2, s => build(c, s, draft)); for (const l of late) console.log('Late: ' + l); if (bad.length) process.exit(1);
  await join(c); await look(c);
}
const EXAMPLE = { out: 'demo.mp4', size: '1920x1080', voice: 'computer', read: { MySQL: 'My S Q L' }, look: { background: '#0b1220', accent: '#4f9cff' }, scenes: [
  { id: '01-title', show: { title: 'Name of the product', text: 'What people can do with it' }, say: ['This is our product.', 'It helps you to do one thing faster.'] },
  { id: '02-problem', show: { title: 'The problem', points: ['It takes too long', 'Things get lost'] }, say: ['Today this takes hours.', 'And things get lost.'] },
  { id: '03-demo', show: 'http://localhost:3000', do: [{ on: 1, point: 'text=New' }, { on: 2, click: 'text=New' }], say: ['Here is the real app.', 'One click starts a new entry.'] },
  { id: '04-end', show: { title: 'Try it today', text: 'your-address.example' }, say: ['Thank you for watching.'] }] };

(async () => {
  const argv = process.argv.slice(2), draft = argv.includes('--draft'), [cmd, ...rest] = argv.filter(a => a !== '--draft'), given = /\.json$/.test(rest[0] || '') ? rest.shift() : ['docs/video/video.json', 'video.json'].find(f => fs.existsSync(f));
  if (cmd === 'ready') {
    const v = isNaN(parseInt(process.versions.node)) ? 0 : parseInt(process.versions.node), rows = [['Node 22 or newer', v >= 22, process.version, 'https://nodejs.org'], ['Chrome or Edge', browser(), browser(), 'https://www.google.com/chrome'], ['ffmpeg', ffmpeg(), ffmpeg(), 'pip install imageio-ffmpeg   (or the ffmpeg of your system)'], ['Natural voices', edgeTts(), 'edge-tts', 'optional: pip install edge-tts   (sends the spoken text to Microsoft)']];
    for (const [n, ok, is, how] of rows) console.log(`${ok ? 'OK     ' : 'MISSING'} ${n.padEnd(18)} ${ok ? is : how}`); process.exit(rows.slice(0, 3).every(r => r[1]) ? 0 : 1);
  }
  if (cmd === 'init') { const f = path.join(rest[0] || 'docs/video', 'video.json'); if (fs.existsSync(f)) stop(f + ' already exists. Nothing was changed.'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(EXAMPLE, null, 2) + '\n'); return console.log('Written: ' + f); }
  if (cmd === 'voices') {
    const l = (rest[0] || 'en').toLowerCase(); if (process.platform === 'win32') console.log('On this computer, offline:\n' + (works('powershell', '-NoProfile', '-Command', 'Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).GetInstalledVoices() | % { "  computer:" + $_.VoiceInfo.Name + "   " + $_.VoiceInfo.Culture + " " + $_.VoiceInfo.Gender }') || '  none')); else console.log(process.platform === 'darwin' ? 'Offline: see "say -v ?", then use computer:Name' : 'Offline: espeak-ng --voices');
    if (edgeTts()) console.log('\nNatural, the spoken text goes to Microsoft:\n' + ((works(python(), '-m', 'edge_tts', '--list-voices') || '').split('\n').filter(x => x.toLowerCase().startsWith(l + '-')).map(x => '  ' + x.trim().split(/\s{2,}/).slice(0, 2).join('   ')).join('\n') || '  no answer from the service')); return;
  }
  if (!['plan', 'make', 'look'].includes(cmd)) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 9).map(l => l.slice(3)).join('\n')); process.exit(cmd ? 1 : 0); }
  if (!given) stop('No video.json found. Start with: video.cjs init'); const c = load(given); for (const b of c.bad) console.log('Mistake: ' + b); for (const w of c.warn) console.log('Better: ' + w); if (c.bad.length) process.exit(1);
  if (cmd === 'plan') { let t = 0; for (const s of c.scenes) { console.log(`${clock(t, '.').slice(3, 8)}  ${s.id.padEnd(16)} ${s.kind.padEnd(6)} ${s.say.length} sentences, ${s.do.length} steps, about ${Math.round(s.guess)} s`); t += s.guess; } return console.log(`About ${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')} minutes. Voice: ${c.voice}${isNeural(c.voice) ? ' (the spoken text is sent to Microsoft)' : ''}`); }
  if (cmd === 'look') { if (!ffmpeg()) stop('ffmpeg is missing.'); await look(c); } else await make(c, rest, draft);
})().catch(e => { console.error('Stopped: ' + e.message); process.exit(1); });
