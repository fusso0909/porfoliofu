// Mobile capture: in doc mode a slide sits at exactly i*viewport, so scroll to
// i*vh rather than relying on the #sN hash (which only drives deck mode).
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const base = process.argv[2];
const W = Number(process.argv[3] ?? 390), H = Number(process.argv[4] ?? 844);
const outDir = process.argv[5] ?? 'shots/mobile';
mkdirSync(outDir, { recursive: true });
const PORT = 9340;
const profile = 'C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chrome-mob' + '-r' + process.pid;
mkdirSync(profile, { recursive: true });
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-application-cache', '--disk-cache-size=1',
  '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 60; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const p = l.find(t => t.type === 'page'); if (p) { wsUrl = p.webSocketDebuggerUrl; break; } } catch {} await sleep(200); }
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id);
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); } });
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const mid = ++id; pending.set(mid, { resolve, reject }); ws.send(JSON.stringify({ id: mid, method, params })); });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: base });
await sleep(2400);
await send('Runtime.evaluate', { expression: 'document.querySelectorAll(".slide").forEach(s=>s.scrollTop=0)' });
const vh = (await send('Runtime.evaluate', { expression: 'window.innerHeight', returnByValue: true })).result.value;
console.log('vh', vh);
for (let i = 0; i < 8; i++) {
  await send('Runtime.evaluate', { expression: `window.scrollTo({top:${i}*${vh},behavior:'auto'})` });
  await sleep(700);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  const file = `${outDir}/m${i + 1}.png`;
  writeFileSync(file, Buffer.from(shot.data, 'base64'));
  const at = (await send('Runtime.evaluate', { expression: `Math.round(window.scrollY/${vh})`, returnByValue: true })).result.value;
  console.log(file, 'page', at + 1);
}
ws.close(); chrome.kill();
