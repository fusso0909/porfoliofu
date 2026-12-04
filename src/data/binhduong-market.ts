/**
 * Binh Duong hiring data — transcribed from binh_duong_requirements.json.
 *
 * SAMPLE DISCIPLINE (do not mix these two numbers on one slide):
 *   99-ad sample  -> primary sample used on slide 06 headline figures
 *   55-ad sample  -> secondary/validation sample, rank order only
 *
 * Percentages are stored once and are language-independent; only the skill
 * names are paired, so a Vietnamese label can never drift from its figure.
 */
import { both } from './i18n';

export const sample = {
  /** Total ads read by hand before coding. Rendered on slide 6's funnel. */
  adsRead: 268,
  allBinhDuongAds: 125,
  financeAnalystAds: 55,
  primarySample: 99,
  scrapedOn: both('30 Nov 2026', '30/11/2026'),
  source: 'CareerViet.vn — Binh Duong',
};

export type DemandRow = {
  label: Record<'en' | 'vi', string>;
  pct: number;
  hot?: boolean;
};

/** Percent of the 99-ad primary sample. Multi-coded, so it sums past 100%. */
export const demandRows: DemandRow[] = [
  {
    label: both(
      'ERP / accounting software (MISA, Fast, SAP, Oracle)',
      'Phần mềm kế toán / ERP (MISA, Fast, SAP, Oracle)',
    ),
    pct: 70,
    hot: true,
  },
  {
    label: both('Advanced Excel — lookup, PivotTable', 'Excel nâng cao — lookup, PivotTable'),
    pct: 68,
    hot: true,
  },
  {
    label: both('Voucher handling, journal entries, bookkeeping', 'Xử lý chứng từ, định khoản, ghi sổ'),
    pct: 53,
  },
  {
    label: both('Receivables / payables, reconciliation', 'Công nợ phải thu / phải trả, đối chiếu'),
    pct: 42,
  },
  {
    label: both('Inventory: stocktake, in-out-stock', 'Tồn kho: kiểm kê, nhập – xuất – tồn'),
    pct: 41,
  },
  {
    label: both('Tax: VAT, CIT, PIT, finalisation', 'Thuế: GTGT, TNDN, TNCN, quyết toán'),
    pct: 38,
  },
  {
    label: both('Financial statements under VAS', 'Báo cáo tài chính theo VAS'),
    pct: 38,
  },
  {
    label: both('Working English', 'Tiếng Anh làm việc'),
    pct: 34,
  },
  {
    label: both('Internal control, SOP, audit support', 'Kiểm soát nội bộ, SOP, hỗ trợ kiểm toán'),
    pct: 30,
  },
  {
    label: both('Purchasing, suppliers, PO on ERP', 'Mua hàng, nhà cung cấp, PO trên ERP'),
    pct: 27,
  },
  {
    label: both('Costing, cost allocation by order', 'Giá thành, phân bổ chi phí theo lệnh sản xuất'),
    pct: 22,
  },
  {
    label: both('Management reporting, variance analysis', 'Báo cáo quản trị, phân tích chênh lệch'),
    pct: 21,
  },
];

/** The 55-ad finance-analyst sub-sample, for the honesty block. */
export const analystSample = {
  n: 55,
  rows: [
    { label: both('Advanced Excel', 'Excel nâng cao'), pct: 58 },
    { label: both('ERP / accounting software', 'Phần mềm kế toán / ERP'), pct: 47 },
    { label: both('Tax / VAT / invoice compliance', 'Thuế / VAT / hóa đơn'), pct: 40 },
    { label: both('Production / factory context', 'Môi trường sản xuất / nhà máy'), pct: 36 },
    { label: both('Management reporting / COGS', 'Báo cáo quản trị / giá vốn'), pct: 35 },
  ],
};

export const crossCheckNote = both(
  'Two independent samples (55 and 99 ads) agreed on rank order for 11 of 12 comparable clusters; ERP and Excel are top-2 in both.',
  'Hai mẫu độc lập (55 và 99 tin) trùng thứ hạng ở 11/12 nhóm so sánh được; ERP và Excel đều đứng đầu ở cả hai.',
);

export const entryPoint = {
  noExperienceAds: 12,
  ofSample: 99,
};

/** Things the data says employers want that I must not claim. */
export const cannotClaim = both(
  ['hands-on ERP', 'VAT/CIT declaration filing', 'plant costing by SKU', 'ISO audit ownership', 'Chinese/Japanese', 'CPA/ACCA', '2-3 years experience'],
  ['ERP thực tế', 'kê khai VAT/TNDN', 'giá thành theo SKU', 'chủ trì kiểm toán ISO', 'tiếng Trung/Nhật', 'CPA/ACCA', 'kinh nghiệm 2-3 năm'],
);

export const studyNow = both(
  ['standard costing', 'material variance', 'inventory reconciliation', 'ERP cost flows'],
  ['giá thành định mức', 'chênh lệch nguyên vật liệu', 'đối chiếu tồn kho', 'luồng chi phí ERP'],
);
