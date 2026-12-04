// Print-media audit: does the print stylesheet produce 8 chrome-free 16:9 pages?
// Usage: node cdp-print.mjs <url>
import { spawn } from 'node:child_process';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2];
const PORT = 9357;
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chpr-r${process.pid}`,
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-application-cache', '--disk-cache-size=1', 'about:blank'], { stdio: 'ignore' });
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
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 810, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setEmulatedMedia', { media: 'print' });
await send('Page.navigate', { url });
await sleep(2600);

console.log(JSON.stringify(await ev(`(() => {
  const slides = [...document.querySelectorAll('.slide')];
  return {
    slides: slides.length,
    chrome: getComputedStyle(document.querySelector('.chrome')).display,
    progress: getComputedStyle(document.querySelector('.progress')).display,
    pageSize: getComputedStyle(document.documentElement).getPropertyValue('--x') || 'n/a',
    boxes: slides.map(s => {
      const r = s.getBoundingClientRect();
      return [s.id, Math.round(r.width), Math.round(r.height), getComputedStyle(s).visibility, getComputedStyle(s).opacity];
    }),
    // every slide must be visible in print, not just the active one
    docH: document.documentElement.scrollHeight,
  };
})()`), null, 1));
ws.close(); chrome.kill();
