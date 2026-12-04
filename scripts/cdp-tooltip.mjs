// Does the tooltip actually sit under the pointer, and does the crosshair still
// work under prefers-reduced-motion? Both were broken by screen-vs-stage units.
// Usage: node cdp-tooltip.mjs <url>
import { spawn } from 'node:child_process';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2];
const W = Number(process.argv[3] ?? 1440);
const H = Number(process.argv[4] ?? 900);
const PORT = 9371;
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`,
  '--user-data-dir=C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chtip',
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
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const { resolve: r, reject: j } = pend.get(m.id); pend.delete(m.id); m.error ? j(new Error(JSON.stringify(m.error))) : r(m.result); } });
const send = (method, params = {}) => new Promise((r, j) => { const mid = ++id; pend.set(mid, { resolve: r, reject: j }); ws.send(JSON.stringify({ id: mid, method, params })); });
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await sleep(800);
await ev(`location.hash = '#s4'; 'ok'`);
await sleep(2400);
await ev(`document.getElementById('pfmain-growth').click(); 'ok'`);
await sleep(500);

// pick a session two thirds across, find its screen position, hover it
const probe = await ev(`(() => {
  const svg = document.querySelector('svg[data-plot="growth"]');
  const pts = JSON.parse(svg.dataset.points);
  const i = 28;
  const ctm = svg.getScreenCTM();
  const pt = svg.createSVGPoint(); pt.x = pts[i].x; pt.y = pts[i].y;
  const s = pt.matrixTransform(ctm);
  const fig = svg.closest('.pf-mainfig');
  return { i, x: Math.round(s.x), y: Math.round(s.y), date: pts[i].d,
           figLeft: Math.round(fig.getBoundingClientRect().left),
           figWidth: Math.round(fig.offsetWidth),
           stageScale: +(svg.closest('.deck').getBoundingClientRect().width / 1920).toFixed(3) };
})()`);

await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: probe.x, y: probe.y });
await sleep(420);

const placed = await ev(`(() => {
  const tip = document.querySelector('.pf-tip');
  const r = tip.getBoundingClientRect();
  const svg = document.querySelector('svg[data-plot="growth"]');
  const ctm = svg.getScreenCTM();
  const pt = svg.createSVGPoint();
  pt.x = JSON.parse(svg.dataset.points)[${probe.i}].x; pt.y = 0;
  const dotX = pt.matrixTransform(ctm).x;
  return {
    on: tip.classList.contains('on'),
    text: tip.innerText.replace(/\\n/g, ' | '),
    edge: tip.dataset.side === 'l' ? Math.round(r.right) : Math.round(r.left),
    dotX: Math.round(dotX),
    gapPx: Math.round(tip.dataset.side === 'l' ? (r.right - dotX) - 0 : (r.left - dotX)),
  };
})()`);

// now with reduced motion: the crosshair must still appear
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: probe.x + 30, y: probe.y });
await sleep(300);
const reduced = await ev(`(() => {
  const tip = document.querySelector('.pf-tip');
  const x = document.querySelector('.pf-x');
  return { tipOn: tip.classList.contains('on'), xOn: x.classList.contains('on'),
           tipTransition: getComputedStyle(tip).transitionDuration,
           text: tip.innerText.replace(/\\n/g, ' | ') };
})()`);

console.log(JSON.stringify({ viewport: [W, H], probe, placed, reduced }, null, 1));
ws.close(); chrome.kill();
