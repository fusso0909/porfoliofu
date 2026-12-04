// Render a PDF's pages to PNG via headless Chrome (no pdf.js needed) so a human
// can see the page instead of trusting the extracted text layer.
// Usage: node cdp-pdf-pages.mjs <pdfPath> <outDir> <width>
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, basename } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pdf = resolve(process.argv[2]);
const outDir = process.argv[3] ?? 'shots/pdf';
const W = Number(process.argv[4] ?? 1000);
const PORT = 9347;
mkdirSync(outDir, { recursive: true });
mkdirSync('C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chpdf', { recursive: true });

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/chpdf-r${process.pid}`,
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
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

// Embed the PDF in a page sized to the print width, then screenshot.
const url = pathToFileURL(pdf).href;
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(3000);
const box = await send('Runtime.evaluate', {
  expression: `(() => { const e = document.querySelector('embed'); return {w: innerWidth, h: innerHeight}; })()`,
  returnByValue: true,
});
const H = Math.round(W * 297 / 210);
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: false });
await sleep(1200);
const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
const file = `${outDir}/${basename(pdf).replace(/\.pdf$/i, '')}.png`;
writeFileSync(file, Buffer.from(shot.data, 'base64'));
console.log(file, JSON.stringify(box.result.value));
ws.close(); chrome.kill();
