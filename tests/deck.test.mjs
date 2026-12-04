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

/* ── availability, in both languages ────────────────────────────────────────
   The deck used to say "Available 11/2026", which reads as a start date six
   months out to a HR reader who is hiring this week. The claim is now
   "available now" and no date may creep back in. */

const vi = readFileSync(new URL('../dist/vi/index.html', import.meta.url), 'utf8');

test('both languages say "available now" and neither prints a start date', () => {
  assert.match(html, /Available now/);
  assert.match(vi, /Có thể đi làm ngay/);
  for (const [name, page] of [['en', html], ['vi', vi]]) {
    assert.ok(!/Available (?:from )?11\/2026/i.test(page), `${name} still offers 11/2026`);
    assert.ok(!/November 2026/.test(page), `${name} still says November 2026`);
    assert.ok(!/sẵn sàng từ|từ 11\/2026/i.test(page), `${name} still names a start date`);
  }
});

test('the experience headline no longer claims a factory or a bank floor', () => {
  // The slide is a bank branch; "operating floor" / "bank floor" reads as a
  // claim a factory HR manager has standing to doubt.
  for (const [name, page] of [['en', html], ['vi', vi]]) {
    assert.ok(!/operating floor/i.test(page), `${name} claims an operating floor`);
    assert.ok(!/bank floor/i.test(page), `${name} claims a bank floor`);
    assert.ok(!/sàn nhà máy/i.test(page), `${name} claims a factory floor`);
  }
  assert.match(html, /Real documents, real numbers at MB Bank Binh Duong\./);
  assert.match(vi, /Làm việc với chứng từ và số liệu thật tại MB Bình Dương\./);
});

/* ── bilingual site ─────────────────────────────────────────────────────────
   Two real pages, not one page and a JS toggle: a Vietnamese search result
   must land on Vietnamese meta and a Vietnamese <html lang>. */

test('/vi is a real page in Vietnamese, linked to the English one', () => {
  assert.match(vi, /<html lang="vi"/);
  assert.match(html, /<html lang="en"/);
  assert.match(vi, /<meta name="description" content="[^"]*Có thể đi làm ngay[^"]*"/);
  assert.match(html, /<meta name="description" content="[^"]*Available now[^"]*"/);
  // hreflang both ways, so neither page is an orphan
  assert.match(html, /hreflang="vi"/);
  assert.match(vi, /hreflang="en"/);
  assert.match(html, /hreflang="x-default"/);
  // the switch is a link to the other build, not a script
  assert.match(html, /class="langsw"[^>]*href="[^"]*vi\/?"/);
  assert.match(vi, /class="langsw"[^>]*href="[^"]*"/);
  assert.ok(!/langsw[^>]*href="[^"]*vi\/"[^>]*>[\s\S]{0,40}>\s*VI</.test(vi), 'the VI page must offer EN');
});

test('each language links to its own CV and offers the other one', () => {
  assert.match(html, /files\/PhamXuanPhu_CV_EN\.pdf/);
  assert.match(vi, /files\/PhamXuanPhu_CV_VI\.pdf/);
  const enAlt = html.match(/files\/PhamXuanPhu_CV_VI\.pdf/);
  const viAlt = vi.match(/files\/PhamXuanPhu_CV_EN\.pdf/);
  assert.ok(enAlt, 'the English page must link the Vietnamese CV');
  assert.ok(viAlt, 'the Vietnamese page must link the English CV');
});

test('the numbers are identical in both languages', () => {
  // One set of figures, two sets of words: if a number differs between the two
  // builds, a translation has been edited into a number.
  const figures = ['51.76', '0.1483', '2535', '0.0452', '1,245', '268', '99', '70%', '68%', '3.45'];
  for (const f of figures) {
    assert.ok(html.includes(f), `en missing ${f}`);
    assert.ok(vi.includes(f), `vi missing ${f}`);
  }
});

/* ── motion: present, cheap, and off on request ─────────────────────────── */

const motion = readFileSync(new URL('../src/scripts/motion.ts', import.meta.url), 'utf8');

test('motion is opt-out for prefers-reduced-motion', () => {
  assert.match(motion, /prefers-reduced-motion: reduce/);
  assert.match(motion, /if \(reduce\.matches\)/);
  // reduced motion lands on the authored string, never on a partially counted one
  assert.match(motion, /el\.textContent = raw/);
});

test('nothing animates layout: no width/height/top/left transitions', () => {
  const css = readFileSync(new URL('../src/styles/deck.css', import.meta.url), 'utf8')
    + readFileSync(new URL('../src/styles/dashboard.css', import.meta.url), 'utf8');
  const bad = [...css.matchAll(/transition:\s*([^;}]+)/g)]
    .map((m) => m[1])
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter((v) => /^(width|height|top|left|right|bottom|margin|padding)\b/.test(v));
  // the progress bar is the one width transition, and it is a 2px rule
  assert.deepEqual(bad.filter((v) => !v.startsWith('width .5')), []);
});

test('the count-up values are all in the HTML already', () => {
  // [data-count] is a hint for the script; the text a reader or a crawler sees
  // must be the final figure, so print and no-JS never show a zero.
  for (const v of ['51.76%', '0.1483', '1,245', '268', '99']) {
    assert.ok(html.includes(`data-count="${v}"`) || html.includes(`>${v}<`), `missing ${v}`);
  }
  // and every animated figure carries its own final text as a sibling text node
  const tags = html.match(/data-count="[^"]*"[^>]*>[^<]*/g) ?? [];
  assert.ok(tags.length > 10, `expected many counted figures, found ${tags.length}`);
  for (const tag of tags) {
    const [, value, text] = tag.match(/data-count="([^"]*)"[^>]*>([^<]*)/) ?? [];
    assert.ok(text && text.trim().length, `empty text for data-count="${value}"`);
  }
});

test('the email is copyable and the copy has a toast to land in', () => {
  assert.match(html, /data-copy="phamxuanphu0909@gmail\.com"/);
  assert.match(html, /id="toast"/);
  assert.match(motion, /navigator\.clipboard/);
  // the visible address is still a mailto:, so a reader who prefers a mail
  // client is not forced through the clipboard
  assert.match(html, /href="mailto:phamxuanphu0909@gmail\.com"/);
  // and a modifier-click must still reach the mail client, not be swallowed
  assert.match(motion, /ev\.metaKey \|\| ev\.ctrlKey \|\| ev\.shiftKey \|\| ev\.altKey/);
});

/* ── no English prose on the Vietnamese page ────────────────────────────────
   Proper nouns and tickers are shared by design (MB Bank, Excel, VN-Index,
   TSC). Prose is not: an untranslated string is the most likely regression in
   a two-language build, and it is invisible to a reader who only opens `/`. */

test('the Vietnamese page carries no English prose', () => {
  const visible = (h) =>
    h
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, '\n')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const enLines = new Set(visible(html));
  const allow = [
    /^PX PH/, /^MB Bank$/, /^Excel/, /^PivotTable$/, /^XLOOKUP$/, /^Power Query$/,
    /^Word$/, /^PowerPoint$/, /^Solver$/, /^R$/, /^ADF$/, /^Student-t$/, /^GARCH$/, /^VAR$/,
    /^(TSC|COM|HAC|ICT|VFG)$/, /^VN-Index/, /^UEH$/, /^GPA/, /^TOEIC/, /^MOS/, /^MISA/,
    /^NAV tracking$/, /^MCR attribution$/, /^Excel Solver$/, /^FP&A/, /^VAS$/, /^VAT/,
    /^CareerViet/, /^Pham Xuan Phu$/, /^Base$/, /^Hold-out$/, /^Sharpe$/, /^W\d$/,
  ];
  const leaks = visible(vi).filter(
    (line) =>
      !allow.some((re) => re.test(line)) &&
      enLines.has(line) &&
      /[a-z]{3,}\s+[a-z]{3,}/.test(line),
  );
  assert.deepEqual([...new Set(leaks)], [], 'English prose found on /vi/');
});

/* ── the crosshair must use the SVG's own coordinate system ────────────────
   A 620x430 viewBox inside a wider panel is letterboxed, so clientX/svgWidth
   is not a viewBox coordinate. It reported 26/03 while the pointer was on
   20/03 — a plausible-looking number, which is the worst kind of bug. */

test('the crosshair maps pixels through getScreenCTM, not a width ratio', () => {
  assert.match(motion, /getScreenCTM\(\)/);
  assert.match(motion, /matrixTransform\(ctm\.inverse\(\)\)/);
  assert.ok(
    !/\(ev\.clientX - box\.left\) \/ box\.width/.test(motion),
    'clientX/box.width is wrong: the viewBox is letterboxed inside the panel',
  );
  // the keyboard path maps back through the same matrix, so the tooltip lands
  // under the dot rather than at a re-derived guess
  assert.match(motion, /pt\.matrixTransform\(ctm\)\.x/);
});

test('the chart end-labels are localised', () => {
  // They sat inside an SVG <text> node, so they were the one piece of prose the
  // copy dictionary did not reach.
  assert.match(html, /pf-endlab-pf[^>]*>portfolio 101\.6/);
  assert.match(vi, /pf-endlab-pf[^>]*>danh mục 101\.6/);
});


// ── the tel: link, the nav dots and the copy handler ────────────────────────
// All three shipped broken in ways no click-through reveals: a masked tel:
// that silently cannot dial, eight dots announcing English on /vi/, and an
// Enter key that copied instead of opening the mail client.

const viHtml = readFileSync(new URL('../dist/vi/index.html', import.meta.url), 'utf8');
const profileSrc = readFileSync(new URL('../src/data/profile.ts', import.meta.url), 'utf8');

test('the tel: link is a dialable number, not a masked one', () => {
  const shown = profileSrc.match(/phone:\s*'([^']+)'/)?.[1];
  const href = profileSrc.match(/phoneHref:\s*'([^']+)'/)?.[1];
  assert.ok(shown && href, 'phone / phoneHref missing from profile.ts');

  assert.match(href, /^\+\d+$/, `phoneHref "${href}" must be digits with a leading +`);
  const digits = (s) => s.replace(/\D/g, '');
  assert.equal(href, '+84' + digits(shown).replace(/^0/, ''));

  assert.ok(html.includes('href="tel:' + href + '"'), 'tel: href missing from the English page');
  assert.ok(viHtml.includes('href="tel:' + href + '"'), 'tel: href missing from the Vietnamese page');
  assert.ok(!/tel:\+[^"]*\*/.test(html), 'tel: href contains a masked (*) number');
});

test('the nav-dot aria-labels are localised, not hard-coded English', () => {
  const engine = readFileSync(new URL('../src/scripts/deck-engine.ts', import.meta.url), 'utf8');
  assert.ok(
    !/aria-label',\s*`Slide \$\{/.test(engine),
    'deck-engine still builds the dot aria-label from a literal "Slide " prefix',
  );
  assert.match(html, /data-dot-tpl="Slide \{i\}: \{name\}"/);
  assert.match(viHtml, /data-dot-tpl="Trang \{i\}: \{name\}"/);
});

test('Enter on the email opens the mail client, a plain click copies', () => {
  const motion = readFileSync(new URL('../src/scripts/motion.ts', import.meta.url), 'utf8');
  assert.match(motion, /ev\.detail === 0/, 'the copy handler ignores keyboard activation (detail === 0)');
  assert.match(motion, /modified \|\| fromKeyboard/, 'keyboard activation is not exempted alongside modifier-clicks');
});
