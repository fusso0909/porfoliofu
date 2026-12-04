#!/usr/bin/env node
/**
 * Does the NAV crosshair tooltip actually land where the pointer is?
 *
 * The bug this exists for: the tooltip's `left` is set from a screen-pixel
 * offset, but the tooltip lives inside `.deck`, which is CSS-scaled to fit the
 * viewport. At 1920 the scale is 1, so the error is invisible; at 1366 it is
 * 0.71 and the card drifts ~60px left of the point and covers it.
 *
 * So this probes several widths and asserts, for each:
 *   - the tooltip is on,
 *   - the tooltip does not sit on top of the dot it describes,
 *   - the tooltip is within a sane distance of the pointer.
 *
 * Usage: node scripts/cdp-crosshair-geom.mjs [url] [--reduce]
 */

import { spawn } from 'node:child_process';

const CHROME =
  process.env.CHROME_PATH ||
  'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL_ARG = process.argv.find((a) => a.startsWith('http')) || 'http://localhost:4173/';
const REDUCE = process.argv.includes('--reduce');
const port = 9700 + (process.pid % 200);

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=C:/Users/ADMIN/AppData/Local/hermes/cache/scratch/xh-geom-${process.pid}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--disable-application-cache',
    '--disk-cache-size=1',
    'about:blank',
  ],
  { stdio: 'ignore' }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl;
for (let i = 0; i < 100; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = list.find((t) => t.type === 'page');
    if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
  } catch {}
  await sleep(200);
}
if (!wsUrl) { console.error('no chrome'); chrome.kill(); process.exit(1); }

const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
  return r.result.value;
};

await send('Page.enable');
await send('Runtime.enable');

const VIEWPORTS = [
  { w: 1920, h: 1080 },
  { w: 1600, h: 900 },
  { w: 1366, h: 768 },
];

const results = [];
let failures = 0;

for (const vp of VIEWPORTS) {
  await send('Emulation.setDeviceMetricsOverride', {
    width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: false,
  });
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: REDUCE ? 'reduce' : 'no-preference' }],
  });
  await send('Page.navigate', { url: `${URL_ARG}${URL_ARG.includes('?') ? '&' : '?'}v=${Date.now()}` });
  await sleep(700);
  // Navigate the way a person does: click the fourth nav dot. Setting
  // location.hash races the deck engine (it navigates with transforms, not
  // scroll), so the slide sometimes never activates and the chart stays
  // hidden — which reads as "chart never became visible" in a flaky way.
  const navigated = await evaluate(`(() => {
    const dots = document.querySelectorAll('.dots button, nav button');
    if (dots.length > 3) { dots[3].click(); return 'dot'; }
    location.hash = '#s4';
    document.getElementById('s4')?.scrollIntoView();
    return 'hash';
  })()`);
  await sleep(2000);
  // The NAV chart lives behind the "Index" tab; until it is clicked the figure
  // is still hidden and every hover lands on nothing.
  await evaluate("(() => { const t = document.getElementById('pfmain-growth'); if (t) t.click(); return 'ok'; })()");
  await sleep(500);

  // The slide reveals on IntersectionObserver; hovering before that lands on a
  // `visibility:hidden` figure and silently does nothing. Wait for the reveal
  // instead of guessing a sleep, or the probe reports "tooltip not shown" for
  // a chart that works perfectly.
  let visible = false;
  for (let i = 0; i < 60; i++) {
    visible = await evaluate(`(() => {
      const f = document.querySelector('.pf-mainfig');
      if (!f) return false;
      const cs = getComputedStyle(f);
      const r = f.getBoundingClientRect();
      return cs.visibility === 'visible' && cs.opacity !== '0' && r.width > 10;
    })()`);
    if (visible) break;
    await sleep(150);
  }
  if (!visible) {
    results.push({ vp: `${vp.w}x${vp.h}`, error: 'chart never became visible' });
    failures++;
    continue;
  }
  await sleep(350);

  // three viewBox x positions: the chart spans roughly 60..560 in a 620 box
  for (const vbX of [80, 300, 500]) {
    const pointer = await evaluate(`(() => {
      const svg = document.querySelector('svg[data-plot="growth"]');
      if (!svg) return null;
      const pts = JSON.parse(svg.dataset.points || '[]');
      if (!pts.length) return null;
      // snap to the nearest real session, so the tooltip should describe it
      let best = 0, bd = Infinity;
      pts.forEach((p, i) => { const d = Math.abs(p.x - ${vbX}); if (d < bd) { bd = d; best = i; } });
      const ctm = svg.getScreenCTM();
      if (!ctm) return null;
      const pt = svg.createSVGPoint();
      pt.x = pts[best].x; pt.y = pts[best].y;
      const s = pt.matrixTransform(ctm);
      return { x: Math.round(s.x), y: Math.round(s.y), idx: best };
    })()`);

    if (!pointer) {
      results.push({ vp: `${vp.w}x${vp.h}`, vbX, error: 'no chart' });
      failures++;
      continue;
    }

    // One retry: the first hover of a run can land while the slide is still
    // settling after a viewport change, which shows up as the tooltip not
    // appearing at all. A real placement bug fails both attempts.
    let got = null;
    let attempt = 0;
    for (; attempt < 2; attempt++) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pointer.x, y: pointer.y });
      await sleep(attempt === 0 ? 320 : 600);
      got = await evaluate(`(() => {
      const tip = document.querySelector('.pf-tip');
      const dot = document.querySelector('.pf-x-pf');
      if (!tip) return { error: 'no tooltip' };
      const tb = tip.getBoundingClientRect();
      const db = dot ? dot.getBoundingClientRect() : null;
      const dotX = db ? db.left + db.width / 2 : null;
      const cover = db ? !(tb.right < db.left - 2 || tb.left > db.right + 2) : false;
      return {
        on: tip.classList.contains('on'),
        transition: getComputedStyle(tip).transitionDuration,
        tx: tip.style.getPropertyValue('--tx'),
        side: tip.dataset.side,
        tipLeft: +tb.left.toFixed(1),
        tipRight: +tb.right.toFixed(1),
        dotX: dotX === null ? null : +dotX.toFixed(1),
        offsetFromDot: dotX === null ? null : +(tb.left - dotX).toFixed(1),
        // when the card flips to the left of the pointer, its RIGHT edge is the
        // one that should sit a few px from the dot
        offsetFromRightEdge: dotX === null ? null : +(tb.right - dotX).toFixed(1),
        coversDot: cover,
        text: tip.innerText.split(String.fromCharCode(10)).join(' | ').slice(0, 48),
      };
      })()`);

      if (got.on) break;
    }

    // The card is placed beside the pointer so it never covers it: a few px of
    // gap on whichever side it chose. A scale bug shows up as the gap being
    // multiplied by the deck scale (~0.71 at 1366) or as the card landing on
    // the dot at all — so assert the gap, not an absolute position.
    const bad = [];
    if (!got.on) bad.push('tooltip not shown');
    if (got.coversDot) bad.push('tooltip covers the dot');
    const gap = got.side === 'l' ? Math.abs(got.offsetFromRightEdge ?? 0) : Math.abs(got.offsetFromDot ?? 0);
    if (got.on && gap > 40) bad.push(`tooltip ${gap}px from the dot (side ${got.side})`);
    if (REDUCE && got.transition && got.transition !== '0s') bad.push(`transition ${got.transition} under reduce`);

    results.push({ vp: `${vp.w}x${vp.h}`, vbX, ...got, bad });
    if (bad.length) failures++;
  }
}

console.log(JSON.stringify({ reduce: REDUCE, failures, results }, null, 1));
ws.close();
chrome.kill();
process.exit(failures ? 1 : 0);
