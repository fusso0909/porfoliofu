// Build one contact sheet per state: 8 slides in a 2x4 grid, each labelled.
// Runs two headless sessions (before, after) or takes pre-made PNG folders.
// Usage: node make-compare.mjs <beforeDir> <afterDir> <outFile>
import { readFileSync, writeFileSync } from 'node:fs';

const [beforeDir, afterDir, out] = process.argv.slice(2);
const names = ['01 Cover', '02 Profile', '03 Experience', '04 Project 01',
  '05 Project 02', '06 Binh Duong', '07 Capabilities', '08 Contact'];

const imgs = (dir) => Array.from({ length: 8 }, (_, i) =>
  `data:image/png;base64,${readFileSync(`${dir}/s${i + 1}.png`).toString('base64')}`);

const b = imgs(beforeDir), a = imgs(afterDir);

const cell = (src, label) => `
  <figure>
    <img src="${src}" alt="${label}">
    <figcaption>${label}</figcaption>
  </figure>`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<style>
  @page { size: 1900px 2500px; margin: 0 }
  body{background:#07090f;color:#F0F4FC;font:16px/1.4 Inter,-apple-system,'Segoe UI',sans-serif;margin:0;padding:28px 32px 40px}
  h1{font-size:34px;font-weight:600;margin:0 0 4px;letter-spacing:-.01em}
  h1 span{color:#C9D4E8;font-weight:400;font-size:20px;margin-left:14px}
  h2{font-size:20px;font-weight:600;color:#E2C383;margin:30px 0 14px;
     border-bottom:1px solid rgba(160,190,235,.28);padding-bottom:8px}
  .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:20px 22px}
  figure{margin:0}
  img{display:block;width:100%;border:1px solid rgba(160,190,235,.28)}
  figcaption{font-size:15px;color:#C9D4E8;padding-top:7px}
</style></head><body>
<h1>Deck type + content revision <span>1920×1080 · all eight pages</span></h1>
<h2>Before — Inter + IBM Plex Mono, 300-weight titles, uppercase labels, 11–15px captions</h2>
<div class="grid">${b.map((s, i) => cell(s, names[i])).join('')}</div>
<h2>After — Inter only, 600/500/400, labels at 20px sentence case, three inks</h2>
<div class="grid">${a.map((s, i) => cell(s, names[i])).join('')}</div>
</body></html>`;

writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(2), 'MB');
