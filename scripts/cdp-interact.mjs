// Interaction smoke test: does the motion script actually do anything?
// Usage: node cdp-interact.mjs <url>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2];
const W = 1920, H = 1080, PORT = 9351;
mkdirSync('C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chint', { recursive: true });
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chint-r${process.pid}`,
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-application-cache', '--disk-cache-size=1', '--hide-scrollbars',
  '--force-device-scale-factor=1', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 60; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find((t) => t.type === 'page'); if (p) { wsUrl = p.webSocketDebuggerUrl; break; } } catch {}
  await sleep(200);
}
const ws = new WebSocket(wsUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const { resolve, reject } = pend.get(m.id); pend.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); } });
const send = (method, params = {}) => new Promise((r, j) => { const mid = ++id; pend.set(mid, { resolve: r, reject: j }); ws.send(JSON.stringify({ id: mid, method, params })); });
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};

await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
const errors = [];
await send('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'], origin: 'http://localhost:4173' }).catch(() => {});
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text);
  if (m.method === 'Runtime.exceptionThrown') errors.push('EXC ' + JSON.stringify(m.params.exceptionDetails.text));
});

await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });

const go = async (hash) => { await send('Page.navigate', { url: url + hash }); await sleep(2400); };
const out = {};

// 1. cover: mask animation present + availability stamp
await go('#s1');
out.cover = await ev(`(() => {
  const s = document.getElementById('s1');
  const stamp = s.querySelector('.stamp');
  const dot = s.querySelector('.stamp .dot');
  const mask = s.querySelector('.mask');
  return {
    stamp: stamp && stamp.textContent.trim(),
    dotAnim: dot ? getComputedStyle(dot).animationName : null,
    maskAnim: mask ? getComputedStyle(mask).animationName : null,
    btns: [...s.querySelectorAll('.actions a')].map(a => a.textContent.trim() + '|' + a.getAttribute('href')),
  };
})()`);

// 2. count-up: navigate from s1 to s6 in-page and sample immediately, so the
//    tween is actually in flight when we look
await go('#s1');
await ev(`location.hash = '#s6'; 'ok'`);
await sleep(120);
out.countStart = await ev(`(() => {
  const el = document.querySelector('#s6 [data-count="268"]');
  return el ? el.textContent.trim() : 'none';
})()`);
await sleep(1600);
out.countEnd = await ev(`(() => {
  const el = document.querySelector('#s6 [data-count="268"]');
  return el ? el.textContent.trim() : 'none';
})()`);

// 3. stage switch: does the KPI number tween rather than jump?
await go('#s4');
await ev(`document.getElementById('pfstage-holdout').click(); 'ok'`);
await sleep(90);
out.stageMid = await ev(`document.querySelector('.pf-kpi.is-holdout b').textContent`);
await sleep(900);
out.stageEnd = await ev(`document.querySelector('.pf-kpi.is-holdout b').textContent`);
out.stageExpected = await ev(`document.querySelector('.pf-kpi.is-holdout b').dataset.count`);

// 4. crosshair: hover the growth svg
await go('#s4');
await ev(`document.getElementById('pfmain-growth').click(); 'ok'`);
await sleep(400);
const box = await ev(`(() => { const r = document.querySelector('svg[data-plot="growth"]').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })()`);
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x + box.w * 0.7, y: box.y + box.h * 0.5 });
await sleep(400);
out.crosshair = await ev(`(() => {
  const g = document.querySelector('.pf-x');
  const tip = document.querySelector('.pf-tip');
  return {
    on: g.classList.contains('on'),
    x: g.querySelector('.pf-x-line').getAttribute('x1'),
    tipOn: tip.classList.contains('on'),
    tipText: tip.innerText.replace(/\\n/g, ' | '),
  };
})()`);

// 5. copy toast
await go('#s8');
await ev(`document.querySelector('#s8 [data-copy]').click(); 'ok'`);
await sleep(250);
out.toast = await ev(`(() => { const t = document.getElementById('toast'); return { on: t.classList.contains('on'), text: t.textContent }; })()`);

// 6. language switch target carries the slide hash
await go('#s6');
await ev(`(() => { document.getElementById('langsw').click(); })()`);
await sleep(2800);
out.afterSwitch = await ev(`(() => ({ url: location.pathname + location.hash, lang: document.documentElement.lang, active: document.querySelector('.slide.active')?.id, stamp: document.querySelector('.stamp')?.textContent.trim() }))()`);

// 7. reduced motion: every counted figure must be its final value immediately
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await go('#s1');
await ev(`location.hash = '#s6'; 'ok'`);
await sleep(80);
out.reduced = await ev(`(() => {
  const els = [...document.querySelectorAll('#s6 [data-count]')].slice(0, 4);
  return { vals: els.map(e => e.textContent.trim()), anim: getComputedStyle(document.querySelector('#s1 .mask')).animationName };
})()`);
await send('Emulation.setEmulatedMedia', { features: [] });

out.errors = errors;
console.log(JSON.stringify(out, null, 1));
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync('shots/interact-last.png', Buffer.from(shot.data, 'base64'));
ws.close(); chrome.kill();
