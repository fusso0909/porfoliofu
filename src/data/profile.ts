/**
 * Single source of truth for everything personal.
 * Every value here must trace to CV_Pham_Xuan_Phu.docx — see /facts/facts-vn30-cv.md.
 *
 * Only words are paired by language; a number, a date and a proper noun are
 * stored once. The CV was written in English, so the English branch is the
 * transcript and the Vietnamese branch is a translation of it — when the two
 * ever disagree, the English one is the one that came from a document.
 *
 * Deliberately no `as const`: `both()` infers its type parameter from the
 * English argument, and a literal type would force the Vietnamese translation
 * to be byte-identical to the English string.
 */
import { both } from './i18n';

export const person = {
  name: both('Pham Xuan Phu', 'Phạm Xuân Phú'),
  nameShort: both('PX PHU', 'PX PHÚ'),
  role: both('Finance and Banking, UEH', 'Tài chính – Ngân hàng, UEH'),
  degree: both('Finance and Banking', 'Tài chính – Ngân hàng'),
  /** Stock-Market specialisation, stated on the CV. */
  major: both('Finance and Banking (Stock Market)', 'Tài chính – Ngân hàng (Chứng khoán)'),
  university: both(
    'University of Economics Ho Chi Minh City (UEH)',
    'Đại học Kinh tế TP. Hồ Chí Minh (UEH)',
  ),
  universityShort: 'UEH',
  studyWindow: '2023 – 10/2026',
  email: 'phamxuanphu0909@gmail.com',
  phone: '0559 708 808',
  /**
   * E.164, for tel: links: drop the national trunk 0, prefix +84.
   * 0559 708 808 → +84 559 708 808.
   *
   * This was '+845****8808' — asterisks instead of digits, so every tap on the
   * phone row did nothing. The assertion below ties the two fields together so
   * a masked or mistyped value cannot ship again: only digits and a leading +
   * are allowed, and the digits must be exactly the displayed number's dialled
   * form.
   */
  phoneHref: '+84559708808',
  location: both('Ho Chi Minh City', 'TP. Hồ Chí Minh'),
  /**
   * Item 1 of the brief: the deck says "available now", not "from 11/2026".
   * The date is deliberately gone from this file — with no field to render it,
   * a component cannot quietly reintroduce it. `tests/deck.test.mjs` also
   * greps both built pages for 11/2026 and fails if it returns.
   */
  availableNow: true,
  pitch: both(
    'I clean and verify transaction data, then turn it into numbers a factory floor can act on.',
    'Tôi làm sạch và kiểm tra dữ liệu giao dịch, rồi biến nó thành những con số nhà máy có thể dùng được.',
  ),
};

/** Four figures, one row. Nothing decorative, nothing unverified. */
export const credentials = [
  { v: both('3.0', '3.0'), l: both('GPA, out of 4.0', 'GPA, thang 4.0') },
  { v: both('875', '875'), l: both('TOEIC, out of 990', 'TOEIC, thang 990') },
  { v: both('Advanced', 'Nâng cao'), l: both('Excel', 'Excel') },
  { v: both('2019', '2019'), l: both('MOS certified', 'Chứng chỉ MOS') },
];

/** `did` and `taught` keep their <b> spans — the slide renders them as HTML. */
export const experience = [
  {
    role: both('Personal Customer Relations Intern', 'Thực tập sinh Quan hệ khách hàng cá nhân'),
    employer: 'MB Bank',
    employerLong: both('Military Commercial Joint Stock Bank', 'Ngân hàng TMCP Quân đội'),
    unit: both('Binh Duong', 'Bình Dương'),
    place: both('Binh Duong, Vietnam', 'Bình Dương, Việt Nam'),
    window: '08–10/2026',
    months: 3,
    did: both(
      [
        'Advised customers on <b>deposit, credit and card</b> products.',
        'Processed documents to regulatory standard, matched them to system entries.',
        'Learned new internal systems fast, kept records accurate.',
      ],
      [
        'Tư vấn khách hàng về các sản phẩm <b>tiền gửi, tín dụng và thẻ</b>.',
        'Xử lý chứng từ theo đúng chuẩn quy định, đối chiếu với dữ liệu trên hệ thống.',
        'Làm quen nhanh hệ thống nội bộ mới, giữ hồ sơ chính xác.',
      ],
    ),
    taught: both(
      [
        { label: 'Compliance', text: 'Document discipline is the audit trail behind every number.' },
        { label: 'Data hygiene', text: 'Records only help if complete and correct. Market data too.' },
        { label: 'Cross-team', text: 'Explain a number to whoever has to act on it.' },
      ],
      [
        { label: 'Tuân thủ', text: 'Kỷ luật chứng từ là dấu vết kiểm toán đằng sau mỗi con số.' },
        { label: 'Dữ liệu sạch', text: 'Hồ sơ chỉ có ích khi đầy đủ và đúng. Dữ liệu thị trường cũng vậy.' },
        { label: 'Phối hợp', text: 'Giải thích một con số cho đúng người cần dùng nó.' },
      ],
    ),
    next: both(
      'Move to the numbers behind the operation: cost, inventory, reporting in a plant.',
      'Chuyển sang phần số liệu đằng sau vận hành: chi phí, tồn kho, báo cáo trong nhà máy.',
    ),
  },
];

export const languages = [
  { name: both('Vietnamese', 'Tiếng Việt'), level: both('native', 'bản ngữ') },
  { name: both('English', 'Tiếng Anh'), level: both('business · TOEIC 875', 'làm việc · TOEIC 875') },
];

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
];

export const studying = both('MISA / FAST, ERP cost flows', 'MISA / FAST, luồng chi phí ERP');

export const coursework = both(
  ['Financial Risk Management', 'Investment Analysis', 'Portfolio Management', 'Corporate Finance'],
  ['Quản trị rủi ro tài chính', 'Phân tích đầu tư', 'Quản lý danh mục', 'Tài chính doanh nghiệp'],
);

export const targetRoles = both(
  'Cost accounting, factory FP&A, internal control. Binh Duong.',
  'Kế toán giá thành, FP&A nhà máy, kiểm soát nội bộ. Bình Dương.',
);

/**
 * Four rows. Date of birth, focus and location are gone — location is on the
 * cover and the contact slide. `key` maps to the label in i18n's Copy.
 */
export const factsForSlide02 = [
  {
    key: 'education',
    dd: both(
      'UEH, Finance and Banking<br><em>2023 – 10/2026</em>',
      'UEH, Tài chính – Ngân hàng<br><em>2023 – 10/2026</em>',
    ),
  },
  {
    key: 'recent',
    dd: both(
      'MB Bank intern<br><em>Binh Duong · 08–10/2026</em>',
      'Thực tập sinh MB Bank<br><em>Bình Dương · 08–10/2026</em>',
    ),
  },
  {
    key: 'languages',
    dd: both(
      'Vietnamese <em>(native)</em><br>English <em>(professional)</em>',
      'Tiếng Việt <em>(bản ngữ)</em><br>Tiếng Anh <em>(làm việc)</em>',
    ),
  },
  {
    key: 'availability',
    dd: both('Available now', 'Có thể đi làm ngay'),
  },
];

/**
 * The tel: link must be the number it claims to be.
 *
 * This asserts at BUILD time (Astro evaluates data modules during the build),
 * which is the only place it can be caught: a masked or mistyped href renders
 * as a perfectly normal-looking link that silently does nothing when tapped,
 * and no amount of clicking through the page reveals it.
 *
 * Rules: digits plus a leading '+', and the digits after '+84' must equal the
 * displayed number with its national trunk 0 stripped.
 */
{
  const digits = (s: string) => s.replace(/\D/g, '');
  const shown = digits(person.phone);           // 0559708808
  const href = person.phoneHref;
  const expected = `+84${shown.replace(/^0/, '')}`;

  if (!/^\+\d+$/.test(href)) {
    throw new Error(
      `profile.phoneHref must be digits with a leading '+' — got "${href}". ` +
        `A masked number (e.g. +845****8808) renders a tel: link that cannot dial.`,
    );
  }
  if (href !== expected) {
    throw new Error(
      `profile.phoneHref "${href}" does not match phone "${person.phone}" ` +
        `(expected "${expected}").`,
    );
  }
}
