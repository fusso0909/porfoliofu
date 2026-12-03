/**
 * Portfolio dashboard data — Slide 04.
 *
 * SOURCE OF TRUTH: facts/facts-portfolio.md (extracted from
 * "5-Asset Portfolio Optimization & Risk Attribution Model.xlsx", 29 sheets).
 * The 42-session series and the weekly table are transcribed from the Dashboard
 * workbook's own `Data` sheet; every headline figure below is cross-checked
 * against facts-portfolio.md and the assertion block at the bottom re-verifies
 * the arithmetic at build time.
 *
 * STAGES — do not conflate these, the deck previously did:
 *   base      Stage 1 as actually held, weights 25/20/15/25/15 %, n = 41 returns
 *   solver    Stage 1 after the max-Sharpe Solver, same window, n = 41
 *   holdout   Stage 2, 22/05/2026 → 10/06/2026, n = 14, solved weights 0/9/9/69/13
 *
 * Sharpe 0.1483 / σ 0.757 % is the SOLVER result inside Stage 1 — it is NOT
 * Stage 2. The held-out leg has Sharpe −0.253 and σ 1.712 %, and it lost
 * −5.91 %. Presenting 0.1483 as "after optimisation" next to a −5.91 % loss
 * would read as a contradiction, because they are different periods.
 */

export const TICKERS = ['TSC', 'COM', 'HAC', 'ICT', 'VFG'] as const;
export type Ticker = (typeof TICKERS)[number];

export interface Session {
  /** ISO date, trading day. */
  d: string;
  /** Portfolio value, VND. */
  nav: number;
  /** VNINDEX rebased to 100 at the first session. */
  vn: number;
  /** Portfolio rebased to 100 at the first session. */
  pf: number;
}

export interface StageStat {
  key: 'base' | 'solver' | 'holdout';
  label: string;
  long: string;
  window: string;
  n: number;
  weights: Record<Ticker, number>;
  /** Daily portfolio expected return, fraction. */
  er: number;
  /** Daily portfolio σ, fraction. */
  sigma: number;
  /** Daily Sharpe with Rf = 0. */
  sharpe: number;
}

/**
 * Stage 1 base + Solver and Stage 2 are three DIFFERENT measurements.
 * `weights` for holdout is the Solver's Stage-2 output, not the Stage-1 set.
 */
export const STAGES: StageStat[] = [
  {
    key: 'base',
    label: 'Base',
    long: 'As held — before the Solver',
    window: '20/03 – 21/05/2026',
    n: 41,
    weights: { TSC: 0.25, COM: 0.2, HAC: 0.15, ICT: 0.25, VFG: 0.15 },
    er: 0.00044599995360933785,
    sigma: 0.009858889691581947,
    sharpe: 0.04523835518619878,
  },
  {
    key: 'solver',
    label: 'Solver',
    long: 'Same window, weights optimised',
    window: '20/03 – 21/05/2026',
    n: 41,
    // facts B: the Solver's output weights are `Danh mục tối ưu (5 CP)!B19:F19`
    // = 0/9/9/69/13, the SAME set Stage 2 is then run on. They are NOT the
    // 25/20/15/25/15 the fund actually held during Stage 1.
    weights: { TSC: 0, COM: 0.09, HAC: 0.09, ICT: 0.69, VFG: 0.13 },
    er: 0.001122879594570612,
    sigma: 0.007569500238655603,
    sharpe: 0.14834263282486446,
  },
  {
    key: 'holdout',
    label: 'Hold-out',
    long: 'Rebalanced, never optimised on',
    window: '22/05 – 10/06/2026',
    n: 14,
    weights: { TSC: 0, COM: 0.09, HAC: 0.09, ICT: 0.69, VFG: 0.13 },
    er: -0.004338404408708967,
    sigma: 0.017117245463977093,
    sharpe: -0.25345225187306303,
  },
];

export const stage = Object.fromEntries(STAGES.map((s) => [s.key, s])) as Record<
  StageStat['key'],
  StageStat
>;

/** Per-stock Stage-1 inputs. E(R) and σ are daily fractions (source: A. / C.). */
export const stocks: {
  t: Ticker;
  er: number;
  sigma: number;
  weight: number;
  risk: number;
}[] = [
  { t: 'TSC', er: -0.0025878065150314066, sigma: 0.013350647948457105, weight: 0.25, risk: 0.1348767401283236 },
  { t: 'COM', er: 0.0009854074654534514, sigma: 0.022047558545743307, weight: 0.2, risk: 0.22585566607120033 },
  { t: 'HAC', er: 0.003338567737535715, sigma: 0.04595705813628749, weight: 0.15, risk: 0.5176074475413811 },
  { t: 'ICT', er: 0.0008267215946653466, sigma: 0.0074290019632738055, weight: 0.25, risk: 0.04499015436616272 },
  { t: 'VFG', er: 0.001256030199865369, sigma: 0.014472037030698496, weight: 0.15, risk: 0.07666999189293239 },
];

/**
 * Stage-2 risk contribution under the rebalanced weights (facts D. / the
 * 0/9/9/69/13 table). This is the flip side of the Stage-1 story: risk moved
 * from HAC onto ICT, which is why the hold-out leg behaved differently.
 */
export const riskHoldout: Record<Ticker, number> = {
  TSC: 0,
  COM: 0.07533815937836565,
  HAC: 0.1874986382886718,
  ICT: 0.7335236425173067,
  VFG: 0.00363955981565597,
};

/** The 42-session trade record. Transcribed from workbook `Data!A5:D46`. */
export const sessions: Session[] = [
  { d: '2026-03-20', nav: 1000000000, vn: 100, pf: 100 },
  { d: '2026-03-23', nav: 991146315.32, vn: 96.5627, pf: 99.1146 },
  { d: '2026-03-24', nav: 998106642.8, vn: 97.9949, pf: 99.8107 },
  { d: '2026-03-25', nav: 1005913457.22, vn: 100.6299, pf: 100.5913 },
  { d: '2026-03-26', nav: 992901855.83, vn: 99.807, pf: 99.2902 },
  { d: '2026-03-27', nav: 1001310783.26, vn: 101.5166, pf: 100.1311 },
  { d: '2026-03-30', nav: 1006589211.31, vn: 100.8939, pf: 100.6589 },
  { d: '2026-03-31', nav: 1007273624.78, vn: 101.6191, pf: 100.7274 },
  { d: '2026-04-01', nav: 1006601783.86, vn: 103.345, pf: 100.6602 },
  { d: '2026-04-02', nav: 1003361836.13, vn: 102.8529, pf: 100.3362 },
  { d: '2026-04-03', nav: 998825576.99, vn: 102.1987, pf: 99.8826 },
  { d: '2026-04-06', nav: 994949164.71, vn: 101.6495, pf: 99.4949 },
  { d: '2026-04-07', nav: 993583655.08, vn: 101.8042, pf: 99.3584 },
  { d: '2026-04-08', nav: 1020941751.25, vn: 106.5991, pf: 102.0942 },
  { d: '2026-04-09', nav: 1021295876.56, vn: 105.3932, pf: 102.1296 },
  { d: '2026-04-10', nav: 1028955595.64, vn: 106.2016, pf: 102.8956 },
  { d: '2026-04-13', nav: 1019582568.56, vn: 106.7453, pf: 101.9583 },
  { d: '2026-04-14', nav: 1038311245.48, vn: 107.7582, pf: 103.8311 },
  { d: '2026-04-15', nav: 1049942793.47, vn: 109.2753, pf: 104.9943 },
  { d: '2026-04-16', nav: 1031059576.9, vn: 110.4393, pf: 103.106 },
  { d: '2026-04-17', nav: 1029123039.61, vn: 110.2779, pf: 102.9123 },
  { d: '2026-04-20', nav: 1046046940.75, vn: 111.488, pf: 104.6047 },
  { d: '2026-04-21', nav: 1059837650.73, vn: 111.2677, pf: 105.9838 },
  { d: '2026-04-22', nav: 1035379858.79, vn: 112.7132, pf: 103.538 },
  { d: '2026-04-23', nav: 1034434616.01, vn: 113.5058, pf: 103.4435 },
  { d: '2026-04-24', nav: 1025686503.38, vn: 112.4699, pf: 102.5687 },
  { d: '2026-04-28', nav: 1022581485.01, vn: 113.8384, pf: 102.2581 },
  { d: '2026-04-29', nav: 1023655625.22, vn: 112.519, pf: 102.3656 },
  { d: '2026-05-04', nav: 1022584855.74, vn: 112.5166, pf: 102.2585 },
  { d: '2026-05-05', nav: 1024383141.36, vn: 113.7783, pf: 102.4383 },
  { d: '2026-05-06', nav: 1022249009.81, vn: 114.7705, pf: 102.2249 },
  { d: '2026-05-07', nav: 1021161626.54, vn: 115.8513, pf: 102.1162 },
  { d: '2026-05-08', nav: 1021648561.66, vn: 116.2373, pf: 102.1649 },
  { d: '2026-05-11', nav: 1020081571.55, vn: 115.0315, pf: 102.0082 },
  { d: '2026-05-12', nav: 1016602862.17, vn: 115.3713, pf: 101.6603 },
  { d: '2026-05-13', nav: 1006731494.49, vn: 115.2056, pf: 100.6731 },
  { d: '2026-05-14', nav: 1010914549.27, vn: 116.8496, pf: 101.0915 },
  { d: '2026-05-15', nav: 999291576.69, vn: 116.6154, pf: 99.9292 },
  { d: '2026-05-18', nav: 996466364.13, vn: 117.0001, pf: 99.6466 },
  { d: '2026-05-19', nav: 1008091805.05, vn: 116.0892, pf: 100.8092 },
  { d: '2026-05-20', nav: 1000867366.89, vn: 116.1074, pf: 100.0867 },
  { d: '2026-05-21', nav: 1016446906.09, vn: 115.1158, pf: 101.6447 },
];

/** Nine calendar weeks, from workbook `Data!F14:I22`.
 *  `cum` is the cumulative return in index points (base 100).
 *  `ret` is WEEK-OVER-WEEK — week 1 is measured against the 100 base, every
 *  later week against the previous week's close. Verified in the build block. */
export const weeks = [
  { w: 'W1', cum: 0.5913457217, ret: 0.5913457217 },
  { w: 'W2', cum: 0.7273624783, ret: 0.1352171558 },
  { w: 'W3', cum: 2.1295876563, ret: 1.392099568 },
  { w: 'W4', cum: 4.9942793466, ret: 2.8049576582 },
  { w: 'W5', cum: 5.9837650735, ret: 0.9424187042 },
  { w: 'W6', cum: 2.5686503376, ret: -3.222299881 },
  { w: 'W7', cum: 2.2249009811, ret: -0.3351407622 },
  { w: 'W8', cum: 1.0914549265, ret: -1.1087768672 },
  { w: 'W9', cum: 1.644690609, ret: 0.5472625583 },
];

/**
 * The three ranked claims the slide actually argues. Kept as data so the
 * caption and the hover badge cannot drift from the charts.
 */
export const headline = {
  hacWeight: 0.15,
  hacRisk: 0.5176074475413811,
  hacRatio: 0.5176074475413811 / 0.15,
  ictWeight: 0.69,
  ictRisk: 0.7335236425173067,
  lostHoldout: -0.0591,
  peakNav: 1059837650.73,
  peakDate: '2026-04-21',
  endNav: 1016446906.09,
  endSpread: -13.4711297829232,
};

/* ── build-time verification ────────────────────────────────────────────────
   These run during `astro build`. If any source figure is edited incorrectly,
   the build fails instead of shipping a slide with a number that disagrees
   with facts/. */
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const near = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol;

if (sessions.length !== 42) throw new Error(`expected 42 sessions, got ${sessions.length}`);
if (near(sessions[0].pf, 100) === false) throw new Error('portfolio must be rebased to 100');
if (!near(sessions.at(-1)!.nav, 1016446906.09, 0.01)) throw new Error('final NAV drifted from facts/');
if (!near(sessions.at(-1)!.pf, 101.6447, 1e-3)) throw new Error('final base-100 drifted');
if (!near(sum(stocks.map((s) => s.weight)), 1)) throw new Error('Stage-1 weights must sum to 1');
if (!near(sum(stocks.map((s) => s.risk)), 1, 1e-9)) throw new Error('risk contributions must sum to 1');
if (!near(sum(TICKERS.map((t) => stage.holdout.weights[t])), 1, 1e-9))
  throw new Error('hold-out weights must sum to 1');
// The Solver's output IS the weight set Stage 2 is run on — same vector, other
// window. If these ever diverge, one of them was transcribed wrong.
if (!near(sum(TICKERS.map((t) => stage.solver.weights[t])), 1, 1e-9))
  throw new Error('solver weights must sum to 1');
for (const t of TICKERS) {
  if (!near(stage.solver.weights[t], stage.holdout.weights[t]))
    throw new Error(`solver and hold-out weights differ for ${t}`);
  if (near(stage.solver.weights[t], stage.base.weights[t]))
    throw new Error(`solver weights equal the base weights for ${t} — the optimiser did nothing`);
}
if (!near(sum(TICKERS.map((t) => riskHoldout[t])), 1, 1e-9))
  throw new Error('hold-out risk contributions must sum to 1');
if (!near(headline.hacRatio, 3.4507, 1e-3)) throw new Error('HAC risk multiple must be 3.45x');
// The Solver stage is not the hold-out stage; a swap here would be a silent lie.
if (stage.solver.sharpe <= 0 || stage.holdout.sharpe >= 0)
  throw new Error('solver vs hold-out Sharpe signs imply a stage mix-up');
// Weekly table: `cum` must equal base-100 minus 100, and `ret` must be
// week-over-week against the previous close (W1 against the 100 base).
{
  let prev = 100;
  for (const wk of weeks) {
    const close = 100 + wk.cum;
    const want = (close / prev - 1) * 100;
    if (!near(wk.ret, want, 1e-6)) throw new Error(`week ${wk.w}: ret ${wk.ret} != ${want}`);
    prev = close;
  }
  if (!near(Math.max(...weeks.map((w) => w.ret)), 2.8049576582, 1e-6))
    throw new Error('best week must be W4 at 2.805%');
  if (!near(Math.min(...weeks.map((w) => w.ret)), -3.222299881, 1e-6))
    throw new Error('worst week must be W6 at -3.222%');
}
