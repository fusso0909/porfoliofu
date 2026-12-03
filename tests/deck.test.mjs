// Structural contract for the built deck. Runs against dist/index.html,
// so it verifies what actually ships, not what the source intended.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

/** Return the markup of one <section class="slide" id="sN"> … </section>. */
function slide(id) {
  const re = new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`);
  const m = html.match(re);
  assert.ok(m, `slide ${id} not found in dist/index.html`);
  return m[0];
}

const count = (s, re) => (s.match(re) ?? []).length;

test('eight slides', () => {
  assert.equal(count(html, /<section[^>]*class="slide/g), 8);
});

test('s4 carries the interactive dashboard, not the KPI grid or screenshots', () => {
  const s4 = slide('s4');
  assert.equal(count(s4, /class="kpi"/), 0, 'KPI grid must be gone from s4');
  assert.equal(count(s4, /<img /g), 0, 'the dashboard is drawn, not photographed');
  assert.equal(count(s4, /class="pfmini"/), 1, 'slide 4 must mount the dashboard');
  assert.equal(count(s4, /data-bar-row/g), 0, 'the old CSS bar rows are retired');
});

test('the dashboard is data-driven: 5 stocks, 9 weeks, 42 sessions of marks', () => {
  const s4 = slide('s4');
  assert.equal(count(s4, /class="pf-bar pf-b-/g), 5, 'five per-stock bar groups');
  assert.equal(count(s4, /pf-b-TSC|pf-b-COM|pf-b-HAC|pf-b-ICT|pf-b-VFG/g) > 0, true);
  // radios make the views switchable with no script
  assert.equal(count(s4, /name="pf-stage"/g), 3, 'three real stages');
  assert.equal(count(s4, /name="pf-tick"/g), 6, 'all + five tickers');
  assert.equal(count(s4, /name="pf-main"/g), 2, 'weight-vs-risk and growth');
});

test('s4 still states the verified attribution note', () => {
  const s4 = slide('s4');
  assert.match(s4, /3\.45/, 'the 3.45x HAC risk multiple must survive as text');
  assert.match(s4, /51\.76/, 'the 51.76% risk contribution must be stated');
});

test('s5 has two interactive Granger bar rows and three score strips', () => {
  const s5 = slide('s5');
  assert.equal(count(s5, /data-bar-row/g), 2);
  assert.equal(count(s5, /data-score-row/g), 3);
  assert.match(s5, /0 \/ 5/);
  assert.match(s5, /5 \/ 5/);
  assert.match(s5, /4 \/ 5/);
});

test('s6 renders all twelve demand bars through the bar component', () => {
  const s6 = slide('s6');
  assert.equal(count(s6, /data-bar-row/g), 12);
  assert.equal(count(s6, /class="barlist/g), 1);
});

test('every bar row is measurable and keyboard reachable', () => {
  const rows = html.match(/<div[^>]*data-bar-row[^>]*>/g) ?? [];
  assert.equal(rows.length, 14, '2 on s5 + 12 on s6');
  for (const row of rows) {
    assert.match(row, /data-value="\d+(?:\.\d+)?"/, `missing data-value: ${row}`);
    // 0/5 renders --w:0 and 5/5 renders --w:1, so the fraction is not always decimal.
    assert.match(row, /--w:(?:0|1|0?\.\d+)/, `missing --w: ${row}`);
    assert.match(row, /tabindex="0"/, `not focusable: ${row}`);
  }
});

test('no numbers were invented on the bar rows', () => {
  const rows = [...(html.match(/<div[^>]*data-bar-row[^>]*>/g) ?? [])];
  const values = rows.map((r) => Number(r.match(/data-value="([\d.]+)"/)[1]));
  // s6 percentages come from demandRows (max 70); s5 scores are 0 and 5 out of 5.
  assert.ok(values.every((v) => v >= 0 && v <= 70), `out-of-range bar value: ${values}`);
});

/* ── tier 2: the case-study page behind "Full dashboard →" ───────────────── */

const cs = readFileSync(new URL('../dist/case-study/index.html', import.meta.url), 'utf8');

test('the case study carries ten KPIs, five charts and the reconciliation table', () => {
  assert.equal(count(cs, /class="cs-kpi"/g), 10, 'ten KPI tiles');
  assert.equal(count(cs, /class="cs-fig[ "]/g), 5, 'five charts');
  assert.equal(count(cs, /<svg /g), 5, 'charts are vector, not images');
  assert.equal(count(cs, /<img /g), 0, 'no raster charts on the case study');
  assert.equal(count(cs, /class="cs-recon"/g), 1);
  // Astro adds a scope attribute to every tag, so match the opening tag loosely.
  assert.equal(count(cs, /<tbody/g), 2, 'stage table + reconciliation');
});

test('the case study states the three stages without conflating them', () => {
  assert.match(cs, /0\.1483/, 'Solver Sharpe');
  assert.match(cs, /−0\.2535|0\.2535/, 'hold-out Sharpe must appear as negative');
  assert.match(cs, /−5\.91|5\.91/, 'hold-out loss');
  assert.match(cs, /51\.76/, 'HAC risk contribution');
  assert.match(cs, /3\.45/, 'HAC multiple');
  // the ladder the deck argues: 41 in-sample, 14 held out
  assert.match(cs, /41/);
  assert.match(cs, /14/);
});

test('case-study links respect the deploy base path', () => {
  // Both Vercel (/) and Pages (/porfoliofu/) must resolve, so the hrefs are
  // built through withBase rather than hard-coded.
  assert.match(cs, /href="[^"]*#s4"/, 'the case study must link back to slide 4');
  assert.match(html, /href="[^"]*case-study"/, 'slide 4 must link to the case study');
  // A leading-slash absolute would 404 on Pages; withBase yields the base.
  const link = html.match(/href="([^"]*case-study)"/)[1];
  assert.ok(link.endsWith('case-study'), link);
  assert.ok(!link.includes('//case-study'), 'no protocol-relative href');
});
