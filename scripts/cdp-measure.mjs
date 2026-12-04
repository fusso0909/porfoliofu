// Measure the built deck at an exact viewport. Drives headless Chrome over
// CDP directly — no puppeteer/playwright in this repo.
// Usage: node cdp-measure.mjs <url> <width> <height> [repeat]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2];
const W = Number(process.argv[3] ?? 1920);
const H = Number(process.argv[4] ?? 1080);
const PORT = 9333;

const profile = 'C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chrome-measure' + '-r' + process.pid;
mkdirSync(profile, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-gpu', '--disable-application-cache', '--disk-cache-size=1',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  `--window-size=${W},${H}`,
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function targetWs() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error('chrome did not start');
}

let id = 0;
function mk(ws) {
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) reject(new Error(JSON.stringify(m.error)));
      else resolve(m.result);
    }
  });
  return (method, params = {}) =>
    new Promise((resolve, reject) => {
      const mid = ++id;
      pending.set(mid, { resolve, reject });
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
}

const wsUrl = await targetWs();
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
const send = mk(ws);

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width: W, height: H, deviceScaleFactor: 1, mobile: W < 700,
});
await send('Page.navigate', { url });
await sleep(2200);

const evalJs = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};

const out = { url, viewport: [W, H], mode: await evalJs('document.documentElement.className') };

if (W >= 1100) {
  // deck mode: one stage, measure each slide's own content box
  out.slides = await evalJs(`(() => {
    const res = [];
    const deck = document.getElementById('deck');
    const active = document.querySelector('.slide.active');
    for (const s of document.querySelectorAll('.slide')) {
      // make it measurable without disturbing layout: read scroll vs client
      const prevVis = s.style.visibility, prevOp = s.style.opacity, prevZ = s.style.zIndex;
      s.style.visibility='visible'; s.style.opacity='1'; s.style.zIndex='999';
      const ox = s.scrollWidth - s.clientWidth;
      const oy = s.scrollHeight - s.clientHeight;
      // also find every descendant that pokes past the slide's padded box
      const box = s.getBoundingClientRect();
      const over = [];
      for (const el of s.querySelectorAll('*')) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (r.bottom > box.bottom + 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.left < box.left - 1) {
          over.push([el.className || el.tagName, Math.round(r.bottom - box.bottom), Math.round(r.right - box.right)]);
        }
      }
      res.push({ id: s.id, ox, oy, over: over.slice(0, 8), nOver: over.length });
      s.style.visibility=prevVis; s.style.opacity=prevOp; s.style.zIndex=prevZ;
    }
    return res;
  })()`);

  out.stage = await evalJs(`(() => {
    const d = document.getElementById('deck');
    const r = d.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), transform: getComputedStyle(d).transform };
  })()`);
} else {
  // one page per screen: does each slide start a fresh viewport?
  out.slides = await evalJs(`(() => {
    const vh = window.innerHeight;
    return [...document.querySelectorAll('.slide')].map(s => {
      const r = s.getBoundingClientRect();
      return { id: s.id, h: Math.round(r.height), vh, fits: r.height <= vh + 2, ratio: +(r.height/vh).toFixed(2) };
    });
  })()`);
  out.snap = await evalJs(`getComputedStyle(document.documentElement).scrollSnapType`);
}

// type audit: any rendered text below the floor, any mono, any uppercase label
out.typeAudit = await evalJs(`(() => {
  const bad = { small: [], mono: [], upper: [], weight300: [], tinted: [] };
  const sel = 'p,span,b,em,i,strong,dt,dd,h1,h2,h3,li,a,small,figcaption,label,div';
  for (const el of document.querySelectorAll('.slide ' + sel.split(',').join(', .slide '))) {
    const cs = getComputedStyle(el);
    if (!cs) continue;
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!own) continue;
    const fs = parseFloat(cs.fontSize);
    const px = fs * (window.__k ?? 1);
    if (px < 19.5) bad.small.push([el.className, cs.fontSize, el.textContent.trim().slice(0,28)]);
    if (!/Inter|Segoe UI/.test(cs.fontFamily)) bad.mono.push([el.className, cs.fontFamily.slice(0,34)]);
    if (cs.textTransform === 'uppercase') bad.upper.push([el.className, el.textContent.trim().slice(0,24)]);
    if (Number(cs.fontWeight) === 300) bad.weight300.push([el.className, el.textContent.trim().slice(0,24)]);
    if (parseFloat(cs.opacity) < 1) bad.tinted.push([el.className, cs.opacity]);
  }
  return bad;
})()`);

console.log(JSON.stringify(out, null, 1));
ws.close();
chrome.kill();
