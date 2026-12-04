// Capture each slide at an exact viewport by deep-linking (#sN) rather than
// scrolling: the deck moves slides with `transform`, so a scrolled screenshot
// silently captures the neighbour.
// Usage: node cdp-shots.mjs <baseUrl> <width> <height> <outDir> [prefix]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const base = process.argv[2];
const W = Number(process.argv[3] ?? 1920);
const H = Number(process.argv[4] ?? 1080);
const outDir = process.argv[5] ?? 'shots/after';
const prefix = process.argv[6] ?? 's';
const PORT = 9334;
const profile = 'C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chrome-shots-' + W;
mkdirSync(profile, { recursive: true });
mkdirSync(outDir, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-application-cache', '--disk-cache-size=1', '--hide-scrollbars',
  '--force-device-scale-factor=1', `--window-size=${W},${H}`, 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 60; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    const p = list.find((t) => t.type === 'page');
    if (p) { wsUrl = p.webSocketDebuggerUrl; break; }
  } catch {}
  await sleep(200);
}
if (!wsUrl) throw new Error('no chrome');
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id); pending.delete(m.id);
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
  }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const mid = ++id; pending.set(mid, { resolve, reject });
  ws.send(JSON.stringify({ id: mid, method, params }));
});

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 700 });

for (let i = 1; i <= 8; i++) {
  const url = `${base}#s${i}`;
  await send('Page.navigate', { url });
  await sleep(1600);
  // re-assert the hash: a fresh load may restore the stored slide instead
  await send('Runtime.evaluate', { expression: `location.hash='#s${i}';document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,700)))`, awaitPromise: true });
  await sleep(500);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const file = `${outDir}/${prefix}${i}.png`;
  writeFileSync(file, Buffer.from(shot.data, 'base64'));
  const which = await send('Runtime.evaluate', { expression: '(document.querySelector(".slide.active")||{}).id', returnByValue: true });
  console.log(file, '→ active:', which.result.value);
}
ws.close();
chrome.kill();
