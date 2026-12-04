// Inner-scroll probe: on a phone each slide is one viewport tall and scrolls
// inside itself, so `scrollHeight > clientHeight` is expected — but the amount
// matters. Report it per page, plus whether any child overflows horizontally.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const base = process.argv[2];
const W = Number(process.argv[3] ?? 390), H = Number(process.argv[4] ?? 844), PORT = 9342;
const profile = 'C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chrome-inner' + '-r' + process.pid;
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
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: base }); await sleep(2400);

const expr = `(() => {
  const out = [];
  for (const s of document.querySelectorAll('.slide')) {
    const cs = getComputedStyle(s);
    const inner = s.scrollHeight - s.clientHeight;
    // horizontal overflow: any descendant wider than the slide's content box
    let wide = 0, wideEl = '';
    for (const e of s.querySelectorAll('*')) {
      const b = e.getBoundingClientRect();
      if (b.width && b.right > s.getBoundingClientRect().right + 1) {
        if (b.right - s.getBoundingClientRect().right > wide) { wide = Math.round(b.right - s.getBoundingClientRect().right); wideEl = String(e.className||e.tagName).slice(0,30); }
      }
    }
    out.push({ id: s.id, client: s.clientHeight, scroll: s.scrollHeight, innerScroll: Math.round(inner),
      overflowY: cs.overflowY, hOver: wide, hEl: wideEl,
      docW: document.documentElement.scrollWidth, winW: window.innerWidth });
  }
  return out;
})()`;
const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
for (const row of r.result.value) console.log(JSON.stringify(row));
ws.close(); chrome.kill();
