/**
 * Two academic projects. Figures here are load-bearing: each one must trace to
 * the workbook (29-sheet model) or the econometrics paper. See /facts/*.md.
 */

export const portfolioProject = {
  index: '01',
  kicker: 'Academic project · Portfolio optimisation',
  title: '5-Asset Portfolio Optimization & Risk Attribution Model',
  lede: [
    'Built a 29-sheet NAV tracking and portfolio optimization framework — a <b>1.0B VND simulated fund</b> — five equities against the VN-Index, 41 sessions in-sample and 14 held out — optimised with Excel Solver and Power Query',
    'My seat on the five-person team was <b>portfolio management and risk control</b> — collecting and cleaning the price series, running the Sharpe analysis, and building the tracking dashboard.',
  ],
  bullets: [
    '<b>Mean–variance Sharpe maximisation.</b> Optimized tangency weights to significantly boost in-sample risk-adjusted returns while compressing daily volatility.',
    '<b>Risk attribution exposed the real problem.</b> Checking risk share showed that one small holding drove over half the total risk, and after rebalancing, a single sector held most of the money and risk — causing the fund to drop harder than the market during the test period.',
    '<b>Conclusion.</b> Standard optimization chases past performance and bets too heavily on flawed estimates, proving that strict limits on asset weights are mandatory.',
    '<b>Why it transfers to a plant.</b> Managing a detailed, dated tracking workbook with a full audit trail requires the exact same discipline as factory cost sheets, where every number links to a source document and every month balances cleanly.',
  ],
  chips: ['Excel Solver', 'Power Query', '29-sheet model', 'NAV tracking', 'MCR attribution', 'Sharpe max'],
  kpi: [
    { value: '0.0452', arrow: '→', value2: '0.1483', label: 'Sharpe ratio', note: '3.28×' },
    { value: '0.99%', arrow: '→', value2: '0.76%', label: 'Daily volatility', note: '−23%' },
    { value: '1.0B', suffix: 'VND', label: 'Simulated fund' },
    { value: '41+14', label: 'Trading sessions', note: 'in-sample + held out' },
  ],
  attribution: [
    { ticker: 'HAC', weight: 0.15, risk: 0.5176, weightLabel: '15.00%', riskLabel: '51.76%' },
    { ticker: 'ICT', weight: 0.69, risk: 0.7335, weightLabel: '69.00%', riskLabel: '73.35%' },
  ],
  attributionNote:
    'HAC carried <b>3.45×</b> its weight in risk. The rebalanced fund then lost −5.91% across the 14 hold-out sessions.',
  holdout: { sessions: 14, return: '−5.91%' },
} as const;

export const vn30Project = {
  index: '02',
  kicker: 'Academic project · Econometrics',
  title: 'Volume–Volatility Dynamics on VN30 Stocks',
  lede:
    'When a stock trades heavily, does the price move follow — or has it already happened? I tested that on <b>249 trading days</b> across five large Vietnamese stocks — VCB, FPT, HPG, VNM and VIC — from May 2025 to May 2026, 1,245 observations in all. Solo piece: I built the whole analysis in R, ran every test and wrote the findings.',
  tickers: ['VCB', 'FPT', 'HPG', 'VNM', 'VIC'],
  sample: { days: 249, observations: 1245, window: 'May 2025 – May 2026' },
  tests: [
    {
      title: 'Is the data safe to test?',
      body: 'Markets spike; they are not tidy bell curves. Four of the five stocks had fat tails — kurtosis <b>4.6 to 7.1×</b> a normal curve — so every test was built to absorb that instead of pretending it away.',
      result: '5 / 5',
      ok: true,
    },
    {
      title: 'Do volume and price move together?',
      body: 'Yes — on all five stocks, and strongly. A jump in trading volume and a swing in price <b>arrive at the same moment</b>, rather than one running ahead of the other.',
      result: '5 / 5',
      ok: true,
    },
    {
      title: 'Does it survive a second method?',
      body: 'Re-tested with a model built for risk that changes over time. Confirmed on <b>four of five</b>; the fifth could not be estimated at all, so it is reported as a limit rather than counted as a win.',
      result: '4 / 5',
      ok: true,
    },
  ],
  chips: ['R', 'tidyverse', '249 sessions × 5 stocks', '5 blue-chip stocks', '12 months', 'Reproducible script'],
  granger: {
    heading: 'Which comes first? · tested both directions',
    rows: [
      { from: 'Volume', to: 'Next price move', value: '0 / 5', sub: 'no signal', yes: false },
      { from: 'Price move', to: 'Volume that follows', value: '5 / 5', sub: 'confirmed', yes: true },
    ],
    note: 'Volume never predicted the next price move. A price move reliably predicted the volume that came after it.',
  },
  checks: [
    { n: '01', text: 'Checked the data was stable enough to test', tool: 'ADF test' },
    { n: '02', text: 'Allowed for extreme days, not ignored', tool: 'Student-t model' },
    { n: '03', text: 'Re-ran it a second way', tool: 'GARCH model' },
    { n: '04', text: 'Tested which one leads, both ways', tool: 'VAR model' },
  ],
  finding:
    'Finding: volume does not predict price swings on the VN30 — it follows them. A heavy-volume day is a symptom of a move already under way, not a warning of one still to come.',
} as const;

export const capabilities = [
  {
    n: '01',
    title: 'Advanced Excel & modelling',
    body: 'Large datasets, PivotTables, lookups and reconciliation sheets that survive someone else opening the file. Asked for in 68% of local ads.',
    tag: 'Core',
    core: true,
  },
  {
    n: '02',
    title: 'Data control & reconciliation',
    body: 'Thousands of transaction records reviewed, normalised and reconciled — gap checks, duplicate removal, outlier flags, a stated rule for every exclusion.',
    tag: 'Core',
    core: true,
  },
  {
    n: '03',
    title: 'Management reporting',
    body: 'Cost and variance summaries a production lead can act on without a translator.',
    tag: 'Applied',
    core: false,
  },
  {
    n: '04',
    title: 'Commercial & process thinking',
    body: 'Finance coursework applied to live cases, plus branch-floor exposure where a slow step shows up as a queue.',
    tag: 'Applied',
    core: false,
  },
  {
    n: '05',
    title: 'Learning agility',
    body: 'Adapted to unfamiliar systems in a three-month internship; self-taught the tools my projects needed.',
    tag: 'Trait',
    core: false,
  },
] as const;
