// Column balance probe: for each slide, report the content bottom of each
// direct layout column so "dead space" claims can be checked numerically.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const base = process.argv[2];
const W = 1920, H = 1080, PORT = 9336;
const profile = 'C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chrome-bal' + '-r' + process.pid;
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
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });

const targets = {
  s2: ['.p-left', '.p-right', '.p-left .target', '.p-right .facts'],
  s3: ['.exp-head', '.duo', '.duo .blk:first-child', '.duo .blk:last-child'],
  s4: ['.proj-l', '.proj-r', '.pfmini'],
  s5: ['.proj-l', '.proj-r', '.granger'],
  s6: ['.fit-l', '.fit-r', '.funnel'],
  s7: ['.skills-grid>div:first-child', '.side-panel'],
  s8: ['.close-l', '.close-r'],
};
for (const [sid, sels] of Object.entries(targets)) {
  const i = Number(sid.slice(1));
  await send('Page.navigate', { url: `${base}#s${i}` });
  await sleep(1500);
  await send('Runtime.evaluate', { expression: `location.hash='#s${i}'` });
  await sleep(400);
  const expr = `(() => {
    const out = {};
    for (const sel of ${JSON.stringify(sels)}) {
      const el = document.querySelector('#${sid} ' + sel);
      if (!el) { out[sel] = null; continue; }
      const r = el.getBoundingClientRect();
      // content bottom = lowest leaf text box inside it
      let low = r.top;
      for (const e of el.querySelectorAll('*')) {
        if (e.children.length) continue;
        if (!e.textContent.trim() && e.tagName !== 'svg') continue;
        const b = e.getBoundingClientRect();
        if (b.height && b.bottom > low) low = b.bottom;
      }
      out[sel] = { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height),
        contentBottom: Math.round(low), padBelow: Math.round(r.bottom - low) };
    }
    return out;
  })()`;
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  console.log(sid, JSON.stringify(r.result.value));
}
ws.close(); chrome.kill();
