/**
 * Single source of truth for everything personal.
 * Every value here must trace to CV_Pham_Xuan_Phu.docx — see /facts/facts-vn30-cv.md.
 */

export const person = {
  name: 'Pham Xuan Phu',
  nameShort: 'PX PHU',
  role: 'Finance and Banking, UEH',
  degree: 'Finance and Banking',
  university: 'University of Economics Ho Chi Minh City (UEH)',
  universityShort: 'UEH',
  studyWindow: '2023 – 10/2026',
  email: 'phamxuanphu0909@gmail.com',
  phone: '0559 708 808',
  location: 'Ho Chi Minh City',
  availableFrom: '11/2026',
  availableLong: 'November 2026',
  pitch: 'I clean and verify transaction data, then turn it into numbers a factory floor can act on.',
} as const;

/** Four figures, one row. Nothing decorative, nothing unverified. */
export const credentials = [
  { v: '3.0', l: 'GPA, out of 4.0' },
  { v: '875', l: 'TOEIC, out of 990' },
  { v: 'Advanced', l: 'Excel' },
  { v: '2019', l: 'MOS certified' },
] as const;

export const experience = [
  {
    role: 'Personal Customer Relations Intern',
    employer: 'MB Bank',
    unit: 'Binh Duong',
    window: '08–10/2026',
    months: 3,
    did: [
      'Advised customers on <b>deposit, credit and card</b> products.',
      'Processed documents to regulatory standard, matched them to system entries.',
      'Learned new internal systems fast, kept records accurate.',
    ],
    taught: [
      {
        label: 'Compliance',
        text: 'Document discipline is the audit trail behind every number.',
      },
      {
        label: 'Data hygiene',
        text: 'Records only help if complete and correct. Market data too.',
      },
      {
        label: 'Cross-team',
        text: 'Explain a number to whoever has to act on it.',
      },
    ],
    next: 'Move to the numbers behind the operation: cost, inventory, reporting in a plant.',
  },
] as const;

export const languages = [
  { name: 'Vietnamese', level: 'native' },
  { name: 'English', level: 'business · TOEIC 875' },
] as const;

/** Eight chips is the cap — the panel cannot hold more without wrapping twice. */
export const tools = [
  'Excel',
  'PivotTable',
  'XLOOKUP',
  'Power Query',
  'R',
  'Word',
  'PowerPoint',
  'Solver',
] as const;

export const studying = 'MISA / FAST, ERP cost flows';

export const coursework = [
  'Financial Risk Management',
  'Investment Analysis',
  'Portfolio Management',
  'Corporate Finance',
] as const;

export const targetRoles =
  'Cost accounting, factory FP&A, internal control. Binh Duong.';

/** Four rows. Date of birth, focus and location are gone — location is on the cover and the contact slide. */
export const factsForSlide02 = [
  {
    dt: 'Education',
    dd: 'UEH, Finance and Banking<br><em>2023 – 10/2026</em>',
  },
  {
    dt: 'Recent role',
    dd: 'MB Bank intern<br><em>Binh Duong · 08–10/2026</em>',
  },
  {
    dt: 'Languages',
    dd: 'Vietnamese <em>(native)</em><br>English <em>(professional)</em>',
  },
  {
    dt: 'Availability',
    dd: 'From November 2026',
  },
] as const;
