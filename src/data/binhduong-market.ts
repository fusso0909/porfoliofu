/**
 * Binh Duong hiring data — transcribed from binh_duong_requirements.json.
 *
 * SAMPLE DISCIPLINE (do not mix these two numbers on one slide):
 *   99-ad sample  -> primary sample used on slide 06 headline figures
 *   55-ad sample  -> secondary/validation sample, rank order only
 */

export const sample = {
  allBinhDuongAds: 125,
  financeAnalystAds: 55,
  primarySample: 99,
  scrapedOn: '30 Nov 2026',
  source: 'CareerViet.vn — Binh Duong',
} as const;

export type DemandRow = {
  label: string;
  pct: number;
  hot?: boolean;
};

/** Percent of the 99-ad primary sample. Multi-coded, so it sums past 100%. */
export const demandRows: DemandRow[] = [
  { label: 'ERP / accounting software (MISA, Fast, SAP, Oracle)', pct: 70, hot: true },
  { label: 'Advanced Excel — lookup, PivotTable', pct: 68, hot: true },
  { label: 'Voucher handling, journal entries, bookkeeping', pct: 53 },
  { label: 'Receivables / payables, reconciliation', pct: 42 },
  { label: 'Inventory: stocktake, in-out-stock', pct: 41 },
  { label: 'Tax: VAT, CIT, PIT, finalisation', pct: 38 },
  { label: 'Financial statements under VAS', pct: 38 },
  { label: 'Working English', pct: 34 },
  { label: 'Internal control, SOP, audit support', pct: 30 },
  { label: 'Purchasing, suppliers, PO on ERP', pct: 27 },
  { label: 'Costing, cost allocation by order', pct: 22 },
  { label: 'Management reporting, variance analysis', pct: 21 },
];

/** The 55-ad finance-analyst sub-sample, for the honesty block. */
export const analystSample = {
  n: 55,
  rows: [
    { label: 'Advanced Excel', pct: 58 },
    { label: 'ERP / accounting software', pct: 47 },
    { label: 'Tax / VAT / invoice compliance', pct: 40 },
    { label: 'Production / factory context', pct: 36 },
    { label: 'Management reporting / COGS', pct: 35 },
  ],
} as const;

export const crossCheckNote =
  'Two independent samples (55 and 99 ads) agreed on rank order for 11 of 12 comparable clusters; ERP and Excel are top-2 in both.';

export const entryPoint = {
  noExperienceAds: 12,
  ofSample: 99,
} as const;

/** Things the data says employers want that I must not claim. */
export const cannotClaim = [
  'hands-on ERP',
  'VAT/CIT declaration filing',
  'plant costing by SKU',
  'ISO audit ownership',
  'Chinese/Japanese',
  'CPA/ACCA',
  '2-3 years experience',
] as const;

export const studyNow = [
  'standard costing',
  'material variance',
  'inventory reconciliation',
  'ERP cost flows',
] as const;
