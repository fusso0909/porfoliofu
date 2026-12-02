/**
 * Single source of truth for everything personal.
 * Every value here must trace to CV_Pham_Xuan_Phu.docx — see /facts/facts-vn30-cv.md.
 */

export const person = {
  name: 'Pham Xuan Phu',
  nameShort: 'PX PHU',
  role: 'Finance & Banking — Stock Market · Industrial Finance',
  degree: 'Finance and Banking (Stock Market)',
  university: 'University of Economics Ho Chi Minh City (UEH)',
  universityShort: 'UEH',
  studyWindow: '2023 – 10/2026',
  email: 'phamxuanphu0909@gmail.com',
  phone: '0559 708 808',
  location: 'Ho Chi Minh City, Vietnam',
  dob: '09 / 09 / 2005',
  availableFrom: '11 / 2026',
  availableLong: 'November 2026',
} as const;

export const credentials = {
  gpa: { value: '3.0', scale: '4.0' },
  toeic: { score: '875', scale: '990', year: '2026', ratio: 0.884 },
  mos: { label: 'Microsoft Office Specialist', year: '2019', ratio: 0.78 },
  excel: {
    label: 'Advanced — PivotTable, XLOOKUP / INDEX-MATCH, dashboards',
    ratio: 0.86,
  },
} as const;

export const experience = [
  {
    role: 'Personal Customer Relations Intern',
    employer: 'MB — Military Commercial Joint Stock Bank',
    unit: 'Binh Duong Branch',
    window: '08/2026 – 10/2026',
    months: 3,
    did: [
      'Advised individual customers on <b>deposit, credit and card</b> products and guided them through account opening.',
      'Maintained customer records and processed banking documents <b>to regulatory standard</b>, reconciling source documents against system entries.',
      'Learned unfamiliar internal systems quickly and kept records accurate while serving back-to-back customers — <b>adapted to new systems fast</b>, without stopping the line.',
    ],
    taught: [
      {
        label: 'Compliance',
        text: 'Document discipline is not paperwork — it is the audit trail behind every number reported upward.',
      },
      {
        label: 'Data hygiene',
        text: 'Customer records are only useful if they are complete and correct — the same rule applies to market data.',
      },
      {
        label: 'Cross-team',
        text: 'Explaining a number clearly to whoever has to act on it — a customer at the counter, or a production lead on the floor.',
      },
    ],
    next: 'Move from the front counter to the numbers behind the operation — cost, inventory and management reporting inside a manufacturing plant.',
  },
] as const;

export const languages = [
  { name: 'Vietnamese', level: 'Native' },
  { name: 'English', level: 'Business English Proficiency', detail: 'TOEIC 875 / 990 · 2026' },
] as const;

export const tools = [
  'Excel (advanced)',
  'PivotTable',
  'XLOOKUP',
  'INDEX-MATCH',
  'Dashboards',
  'Power Query',
  'R (applied)',
  'MS Office',
] as const;

export const studying = 'MISA / FAST, ERP cost flows';

export const coursework = [
  'Financial Risk Management',
  'Investment Analysis',
  'Portfolio Management',
  'Financial Markets',
  'Corporate Finance',
  'Quantitative Analysis',
] as const;

export const targetRoles =
  'Finance and accounting roles in manufacturing — cost accounting, factory FP&A, internal control and planning, in Binh Duong\u2019s industrial zones';

export const factsForSlide02 = [
  { dt: 'Education', dd: `University of Economics Ho Chi Minh City (UEH)<br><em>Finance and Banking — Stock Market · 2023 – 10/2026</em>` },
  { dt: 'Date of birth', dd: '09 / 09 / 2005' },
  { dt: 'Location', dd: 'Ho Chi Minh City, Vietnam' },
  { dt: 'Recent role', dd: 'Personal Customer Relations Intern<br><em>MB — Military Commercial Joint Stock Bank, Binh Duong Branch · 08/2026 – 10/2026</em>' },
  { dt: 'Focus', dd: 'Portfolio management · Investment analysis · Financial risk management' },
  { dt: 'Languages', dd: 'Vietnamese <em>(native)</em> · English <em>(professional working)</em>' },
  { dt: 'Availability', dd: 'Open from November 2026 · Ho Chi Minh City &amp; Binh Duong' },
] as const;
