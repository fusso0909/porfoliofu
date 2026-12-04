// Contrast audit: WCAG ratio for every text leaf against its effective
// background. Vision misreads these dark slides; a ratio is not an opinion.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const base = process.argv[2];
const W = 1920, H = 1080, PORT = 9344;
const profile = 'C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chrome-cont' + '-r' + process.pid;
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

for (let i = 1; i <= 8; i++) {
  await send('Page.navigate', { url: `${base}#s${i}` }); await sleep(1400);
  await send('Runtime.evaluate', { expression: `location.hash='#s${i}'` }); await sleep(400);
  const expr = `(() => {
    const lum = (c) => {
      const [r,g,b] = c.map(v => { v/=255; return v <= .03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); });
      return .2126*r + .7152*g + .0722*b;
    };
    const parse = (s) => (s.match(/[\\d.]+/g) || []).slice(0,4).map(Number);
    const ratio = (a,b) => { const l1=lum(a), l2=lum(b); const hi=Math.max(l1,l2), lo=Math.min(l1,l2); return (hi+.05)/(lo+.05); };
    // walk up for a resolved, non-transparent background
    const bgOf = (el) => {
      let n = el;
      while (n && n !== document.documentElement) {
        const cs = getComputedStyle(n);
        const m = parse(cs.backgroundColor);
        if (m.length >= 3 && (m[3] === undefined || m[3] > .5)) return m.slice(0,3);
        n = n.parentElement;
      }
      return [5,8,15];
    };
    const worst = [];
    for (const el of document.querySelectorAll('#s${i} *')) {
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const fg = parse(cs.color).slice(0,3);
      const bg = bgOf(el.parentElement || el);
      const cr = ratio(fg, bg);
      const fs = parseFloat(cs.fontSize);
      const large = fs >= 24 || (fs >= 18.66 && Number(cs.fontWeight) >= 700);
      const need = large ? 3 : 4.5;
      if (cr < need) worst.push({ c: String(el.className||el.tagName).slice(0,26), cr: +cr.toFixed(2), need, fs, color: cs.color });
    }
    return worst.slice(0, 12);
  })()`;
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  const v = r.result.value;
  console.log('s' + i, v.length ? JSON.stringify(v) : 'all text >= AA');
}
ws.close(); chrome.kill();
