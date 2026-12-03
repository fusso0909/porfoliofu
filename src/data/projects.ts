/**
 * Two academic projects. Figures here are load-bearing: each one must trace to
 * the workbook (29-sheet model) or the econometrics paper. See /facts/*.md.
 *
 * Shape is deliberate — a project slide is one claim, three figures and three
 * short lines. The full argument lives on /case-study (tier 2), not here.
 */

/** A figure on a project slide: the number, its label, and an optional second value. */
type Figure = { v: string; l: string; alt?: string };

export const portfolioProject = {
  index: '01',
  kicker: 'Academic project · Portfolio optimisation',
  title: 'One small holding carried half the risk.',
  sub: '5 stocks, 1.0B VND simulated fund, tracked against the VN-Index.',
  figures: [
    { v: '51.76%', l: 'of risk, from 15% of capital' },
    { v: '0.1483', l: 'Sharpe in-sample', alt: '−0.2535 held out' },
    { v: '29', l: 'sheets · 41 + 14 sessions' },
  ] as Figure[],
  lines: [
    { k: 'What I did', t: 'Cleaned the prices, optimised the weights, built the tracker.' },
    { k: 'What I found', t: 'Strong in-sample, failed on held-out data.' },
    { k: 'Why it matters', t: 'Strict weight limits are not optional. Same discipline as a cost sheet.' },
  ],
  role: 'Portfolio and risk lead, team of 5.',
  chips: ['Excel Solver', 'Power Query', 'NAV tracking', 'MCR attribution'],
} as const;

export const vn30Project = {
  index: '02',
  kicker: 'Academic project · Econometrics',
  title: 'Volume follows price. It does not lead it.',
  sub: 'VCB, FPT, HPG, VNM, VIC. 249 trading days, tested in R.',
  figures: [
    { v: '0 of 5', l: 'volume predicts price' },
    { v: '5 of 5', l: 'price predicts volume' },
    { v: '1,245', l: 'observations' },
  ],
  lines: [
    { k: 'What I did', t: 'Tested stationarity, fat tails and volatility, then a VAR.' },
    { k: 'What I found', t: 'No signal from volume. A clear one from price to volume.' },
    { k: 'What I flagged', t: 'One stock could not be estimated. I reported it.' },
  ],
  chips: ['R', 'ADF', 'Student-t', 'GARCH', 'VAR'],
  granger: {
    heading: 'Which comes first? · tested both directions',
    rows: [
      { label: 'Volume → next price move', value: 0, of: 5, sub: 'no signal', yes: false },
      { label: 'Price move → volume that follows', value: 5, of: 5, sub: 'confirmed', yes: true },
    ],
    note: 'Volume never predicted the next price move. A price move reliably predicted the volume that came after it.',
  },
} as const;

export const capabilities = [
  {
    title: 'Advanced Excel',
    body: 'Big datasets, PivotTables, reconciliation sheets others can open. Asked for in 68% of the ads I coded.',
    tag: 'Core',
    core: true,
  },
  {
    title: 'Data control',
    body: 'Thousands of records cleaned and reconciled. A stated rule for every exclusion.',
    tag: 'Core',
    core: true,
  },
  {
    title: 'Management reporting',
    body: 'Cost and variance summaries a production lead can act on.',
    tag: 'Applied',
    core: false,
  },
  {
    title: 'Process thinking',
    body: 'Coursework on live cases, and a branch floor where a slow step shows up as a queue.',
    tag: 'Applied',
    core: false,
  },
  {
    title: 'Learning agility',
    body: 'New systems in a three-month internship. Self-taught the project tools.',
    tag: 'Trait',
    core: false,
  },
] as const;
