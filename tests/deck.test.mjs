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

test('s4 carries the two dashboards and no longer renders the KPI grid', () => {
  const s4 = slide('s4');
  assert.equal(count(s4, /class="kpi"/), 0, 'KPI grid must be gone from s4');
  assert.equal(count(s4, /<img /g), 2, 's4 must show exactly two images');
  assert.match(s4, /alt="[^"]*performance/i);
  assert.match(s4, /alt="[^"]*risk contribution/i);
});

test('s4 still states the verified attribution note', () => {
  const s4 = slide('s4');
  assert.match(s4, /3\.45/, 'the 3.45x HAC risk multiple must survive as text');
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
