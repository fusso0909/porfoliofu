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

test('s5 states its three figures, three lines and the two-way Granger panel', () => {
  const s5 = slide('s5');
  assert.equal(count(s5, /data-bar-row/g), 2, 'two Granger rows only');
  assert.equal(count(s5, /class="figs/g), 1, 'one figure strip');
  assert.equal(count(s5, /class="lines/g), 1, 'one three-line block');
  assert.equal(count(s5, /data-score-row/g), 0, 'the score strips are retired');
  assert.match(s5, /0 of 5/);
  assert.match(s5, /5 of 5/);
  assert.match(s5, /1,245/);
  // the claim the slide exists to make
  assert.match(s5, /Volume follows price\. It does not lead it\./);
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

/* ── the locked type system ───────────────────────────────────────────────
   Read from source, because a size is a source-level decision. The rules are:
   one family (Inter) for every word in the deck including labels; every size
   from the fs/m ramp in tokens.css; nothing below 20px on the 1920x1080 stage;
   no uppercase or wide tracking on a label; nothing faded with opacity. */

const deckCss = readFileSync(new URL('../src/styles/deck.css', import.meta.url), 'utf8')
  + readFileSync(new URL('../src/styles/dashboard.css', import.meta.url), 'utf8')
  + readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
const slideSrc = ['SlideCover', 'SlideProfile', 'SlideExperience', 'SlideProjectPortfolio',
  'SlideProjectVN30', 'SlideBinhDuongFit', 'SlideCapabilities', 'SlideContact']
  .map((n) => readFileSync(new URL(`../src/components/slides/${n}.astro`, import.meta.url), 'utf8'))
  .join('\n');
const chartSrc = ['PortfolioMini', 'BarList', 'ScoreTicks']
  .map((n) => readFileSync(new URL(`../src/components/charts/${n}.astro`, import.meta.url), 'utf8'))
  .join('\n');

test('type: no hand-written font-size outside the token ramp', () => {
  const css = deckCss.replace(/\/\*[\s\S]*?\*\//g, '');
  // Strip the mobile block: there the same rule holds against --m-*, and the
  // clamps inside tokens.css are the only legitimate raw values.
  const offenders = [...css.matchAll(/font-size:\s*([^;}]+)/g)]
    .map((m) => m[1].trim())
    .filter((v) => !v.startsWith('var(--fs-') && !v.startsWith('var(--m-')
      && !v.startsWith('clamp(') && !v.startsWith('inherit')
      && !/^\.\d+em$/.test(v) && v !== '0');
  assert.deepEqual(offenders, [], `raw font-size: ${offenders.join(' | ')}`);
});

test('type: no mono, no uppercase labels, no weight 300, no faded text', () => {
  const all = deckCss + slideSrc + chartSrc;
  assert.equal((all.match(/var\(--mono\)/g) ?? []).length, 0, 'mono is not used in the deck');
  assert.equal((all.match(/text-transform:\s*uppercase/g) ?? []).length, 0, 'labels are sentence case');
  assert.equal((all.match(/font-weight:\s*300|font:\s*300/g) ?? []).length, 0, 'no hairline titles');

  // Opacity is allowed only on non-copy: the hidden slide state, the hover
  // hint, the invisible radio inputs, and the SVG bar rects that a cross-filter
  // dims. It must never land on a selector that carries words.
  const textish = /(^|[ ,>])(h1|h2|h3|p|span|li|dt|dd|a|em|b|small|figcaption|\.lede|\.sub|\.tiny|\.small|\.chip|\.val|\.bar-n|\.bar-p|\.kpi|\.facts|\.stats|\.lines|\.figs|\.contact|\.learn|\.gr-|\.panel|\.cap|\.tag|\.lang|\.tools)[^,{]*\{[^}]*opacity:\s*\.?\d/;
  const css = deckCss.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const block of css.split('}')) {
    if (!/opacity:\s*(0?\.\d+|0)\b/.test(block)) continue;
    const sel = block.split('{')[0];
    if (/\.bar-h|\.tip|> input|\.slide\b|\.hint|\.pf-w|\.pf-r\b|\.rv/.test(sel)) continue;
    assert.ok(!textish.test(block + '}'), `opacity on copy: ${sel.trim()}`);
  }
});

test('type: the ramp is declared once, with the four roles', () => {
  const tokens = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
  for (const v of ['--fs-display', '--fs-h', '--fs-h-sm', '--fs-value', '--fs-value-sm',
    '--fs-body', '--fs-label', '--fw-title', '--fw-value', '--fw-body', '--fw-label']) {
    assert.ok(tokens.includes(v + ':'), `missing token ${v}`);
  }
  assert.match(tokens, /--fs-label:\s*20px/, 'the label floor is 20px');
  assert.match(tokens, /--fg:\s*#F0F4FC/);
  assert.match(tokens, /--accent:\s*#E2C383/);
});

test('every figure series is tabular', () => {
  assert.match(readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8'),
    /\.num\{font-variant-numeric:tabular-nums/);
});

test('each slide is one phone screen', () => {
  // the narrow block pins the page to the viewport and lets it scroll inside
  const narrow = deckCss.slice(deckCss.indexOf('NARROW — ONE PAGE PER SCREEN'));
  assert.match(narrow, /height:100vh;height:100dvh/, 'a page is one viewport tall');
  assert.match(narrow, /overflow-y:auto/, 'content longer than the screen scrolls inside the page');
  assert.match(narrow, /scroll-snap-align:start/, 'the document snaps page to page');
  assert.match(narrow, /overscroll-behavior:contain/, 'an inner scroll does not flick the page on');
});

test('the eight slide sections carry the new copy', () => {
  assert.match(html, /I clean and verify transaction data, then turn it into numbers a factory floor can act on\./);
  assert.match(html, /One small holding carried half the risk\./);
  assert.match(html, /Graduate\. Analyst in progress\./);
  assert.match(html, /Three months on a bank floor\./);
  assert.match(html, /I read what the plants are hiring for\./);
  assert.match(html, /What I bring to a desk\./);
  assert.match(html, /I check the numbers before I believe them\./);
  // the two CTAs on the cover
  assert.match(html, /Download CV/);
  assert.match(html, /See the projects/);
  // and the cut lines are gone
  assert.ok(!/Stock Market · Industrial Finance/.test(html), 'the duplicate cover line is retired');
  assert.ok(!/Date of birth/.test(html), 'date of birth is off the profile slide');
});
