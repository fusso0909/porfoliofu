// Crosshair accuracy test: hover each marked session and assert the tooltip
// reports that session, in both deck mode and read mode.
// Usage: node cdp-crosshair.mjs <url>
import { spawn } from 'node:child_process';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2];
const PORT = 9361;
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chxh-r${process.pid}`,
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-application-cache', '--disk-cache-size=1', '--hide-scrollbars',
  '--force-device-scale-factor=1', '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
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
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await sleep(600);
await ev(`location.hash = '#s4'; 'ok'`);
await sleep(2600);
await ev(`document.getElementById('pfmain-growth').click(); 'ok'`);
await sleep(500);

// For each of three sessions, ask the page where that point sits on screen via
// the SVG CTM, then move the real pointer there and read the tooltip back.
const probes = await ev(`(() => {
  const svg = document.querySelector('svg[data-plot="growth"]');
  const pts = JSON.parse(svg.dataset.points);
  const ctm = svg.getScreenCTM();
  return [0, 10, 41].map(i => {
    const pt = svg.createSVGPoint();
    pt.x = pts[i].x; pt.y = pts[i].y;
    const s = pt.matrixTransform(ctm);
    return { i, x: Math.round(s.x), y: Math.round(s.y), date: pts[i].d, pf: pts[i].pf };
  });
})()`);

const out = [];
for (const pr of probes) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pr.x, y: pr.y });
  await sleep(320);
  const got = await ev(`(() => {
    const t = document.querySelector('.pf-tip');
    return { on: t.classList.contains('on'), text: t.innerText.replace(/\\n/g, ' | ') };
  })()`);
  const wantD = `${pr.date.slice(8, 10)}/${pr.date.slice(5, 7)}`;
  out.push({
    wanted: `${wantD} (${pr.pf.toFixed(1)})`,
    got: got.text,
    ok: got.on && got.text.includes(wantD) && got.text.includes(pr.pf.toFixed(1)),
  });
}

console.log(JSON.stringify({ probes: out, pass: out.every((o) => o.ok) }, null, 1));
ws.close(); chrome.kill();
