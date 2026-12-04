/**
 * Language plumbing + every word on the deck.
 *
 * Words live here; numbers live in the evidence files (profile.ts, projects.ts,
 * binhduong-market.ts, portfolio-dashboard.ts). Keeping them apart is what lets
 * one figure serve two languages without a second copy of it existing — the
 * bilingual build never duplicates a number, only its label.
 *
 * `both()` forces the two branches to share a shape: TypeScript fails the build
 * if a Vietnamese side is missing, so a half-translated slide cannot ship.
 */

export type Lang = 'en' | 'vi';

export const LANGS: Lang[] = ['en', 'vi'];

/** Pair an English and a Vietnamese value; the shape is checked at compile time. */
export function both<T>(en: T, vi: T): Record<Lang, T> {
  return { en, vi };
}

/**
 * Read a paired value by language.
 *
 * A missing branch is a translation bug, not a runtime condition, so it fails
 * the build instead of silently rendering English on the Vietnamese page —
 * that silence is exactly how an untranslated string ships unnoticed. Anything
 * that is not a pair passes through unchanged (a ticker, a file name, a date).
 */
export function pick<T>(v: Record<Lang, T> | T, lang: Lang): T {
  if (v && typeof v === 'object' && !Array.isArray(v) && 'en' in (v as Record<string, unknown>)) {
    const pair = v as Record<Lang, T>;
    const value = pair[lang];
    if (value === undefined) {
      throw new Error(`i18n: missing "${lang}" branch for ${JSON.stringify(pair.en).slice(0, 60)}`);
    }
    return value;
  }
  return v as T;
}

/** Route prefix for a language: English at `/`, Vietnamese at `/vi/`. */
export const langPath = (lang: Lang): string => (lang === 'vi' ? 'vi/' : '');

export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'vi' : 'en');

export const langName: Record<Lang, string> = { en: 'English', vi: 'Tiếng Việt' };

export const htmlLang: Record<Lang, string> = { en: 'en', vi: 'vi' };

/* ───────────────────────── chrome + meta ───────────────────────── */

export interface UiCopy {
  brandMark: string;
  brandSuffix: string;
  modeDeck: string;
  modeRead: string;
  readingMode: string;
  slidesGroup: string;
  deckGroup: string;
  hint: string;
  prev: string;
  next: string;
  /** Label on the language button — names the language it switches TO. */
  langSwitch: string;
  langSwitchTitle: string;
  slideNames: string[];
  /** Template for the aria-live announcement; {i} {n} {name}. */
  liveTpl: string;
  /** aria-label for a nav dot. The dot itself is a number; this is the name. */
  dotTpl: string;
  copied: string;
  copyFailed: string;
  copyHint: string;
  cvDownload: string;
  cvOther: string;
  cvOpen: string;
  backToDeck: string;
  backToSlide: string;
  title: string;
  description: string;
  cvTitle: string;
  cvDescription: string;
  altPortrait: string;
}

export const ui: Record<Lang, UiCopy> = {
  en: {
    brandMark: 'PX PHU',
    brandSuffix: '/ Portfolio',
    modeDeck: 'Slide',
    modeRead: 'Scroll',
    readingMode: 'Reading mode',
    slidesGroup: 'Pages',
    deckGroup: 'Page navigation',
    hint: 'Next page · swipe or press ↓',
    prev: 'Previous page',
    next: 'Next page',
    langSwitch: 'VI',
    langSwitchTitle: 'Xem bản tiếng Việt',
    slideNames: ['Cover', 'Profile', 'Experience', 'Project 01', 'Project 02', 'Binh Duong', 'Capabilities', 'Contact'],
    liveTpl: 'Slide {i} of {n}, {name}',
    dotTpl: 'Slide {i}: {name}',
    copied: 'Email copied',
    copyFailed: 'Could not copy — select the address instead',
    copyHint: 'Click to copy',
    cvDownload: 'Download CV',
    cvOther: 'CV tiếng Việt',
    cvOpen: 'Read the CV as a page',
    backToDeck: '← back to the deck',
    backToSlide: '← back to slide 04',
    title: 'Pham Xuan Phu — Portfolio CV',
    description:
      'Pham Xuan Phu — Finance and Banking at UEH. Portfolio optimisation, econometrics in R, and an analysis of {ads} Binh Duong job ads. Available now.',
    cvTitle: 'Pham Xuan Phu — CV',
    cvDescription:
      'One-page CV: Finance and Banking graduate (UEH), MB Bank internship in Binh Duong, advanced Excel, TOEIC 875. Available now.',
    altPortrait: 'portrait',
  },
  vi: {
    brandMark: 'PX PHÚ',
    brandSuffix: '/ Hồ sơ',
    modeDeck: 'Slide',
    modeRead: 'Cuộn',
    readingMode: 'Chế độ đọc',
    slidesGroup: 'Các trang',
    deckGroup: 'Điều hướng trang',
    hint: 'Trang tiếp · vuốt hoặc nhấn ↓',
    prev: 'Trang trước',
    next: 'Trang sau',
    langSwitch: 'EN',
    langSwitchTitle: 'Xem bản tiếng Anh',
    slideNames: ['Bìa', 'Hồ sơ', 'Kinh nghiệm', 'Dự án 01', 'Dự án 02', 'Bình Dương', 'Năng lực', 'Liên hệ'],
    liveTpl: 'Trang {i}/{n}, {name}',
    dotTpl: 'Trang {i}: {name}',
    copied: 'Đã sao chép email',
    copyFailed: 'Không sao chép được — hãy bôi đen địa chỉ',
    copyHint: 'Bấm để sao chép',
    cvDownload: 'Tải CV (PDF)',
    cvOther: 'CV in English',
    cvOpen: 'Xem CV dạng trang',
    backToDeck: '← về trang chính',
    backToSlide: '← về trang 04',
    title: 'Phạm Xuân Phú — Hồ sơ năng lực',
    description:
      'Phạm Xuân Phú — Tài chính Ngân hàng, UEH. Tối ưu danh mục, kinh tế lượng bằng R, phân tích {ads} tin tuyển dụng tại Bình Dương. Có thể đi làm ngay.',
    cvTitle: 'Phạm Xuân Phú — CV',
    cvDescription:
      'CV một trang: Tài chính Ngân hàng (UEH), thực tập MB Bank Bình Dương, Excel nâng cao, TOEIC 875. Có thể đi làm ngay.',
    altPortrait: 'chân dung',
  },
};

export const uiFor = (lang: Lang): UiCopy => ui[lang];

/* ───────────────────────── slide copy ───────────────────────── */

export interface Copy {
  /* shared */
  availability: string;
  availableBadge: string;

  /* 01 cover */
  coverCtaProjects: string;

  /* 02 profile */
  profileEyebrow: string;
  profileTitle: string;
  profileQuote: string;
  profileTargetLabel: string;
  profileStatsLabel: string;
  profileFactsLabel: string;
  factEducation: string;
  factRecent: string;
  factLanguages: string;
  factAvailability: string;
  profileRole: string;

  /* 03 experience */
  expEyebrow: string;
  expTitle: string;
  expSub: string;
  expDid: string;
  expTaught: string;
  expNext: string;

  /* 04 / 05 projects */
  projDid: string;
  projFound: string;
  projWhy: string;
  projFlagged: string;
  projIndexLabel: string;

  /* 06 binh duong */
  bdEyebrow: string;
  bdTitle: string;
  bdPara: string;
  bdHonest: string;
  bdSolid: string;
  bdNo: string;
  bdNow: string;
  bdSolidText: string;
  bdNoText: string;
  bdNowText: string;
  bdDemoHead: string;
  bdDemoFoot: string;
  bdBarHint: string;
  bdFunnel: string[];
  bdBarAria: string;

  /* 07 capabilities */
  capEyebrow: string;
  capTitle: string;
  capLanguages: string;
  capTools: string;
  capStudying: string;
  capCoursework: string;

  /* 08 contact */
  contactEyebrow: string;
  contactTitle: string;
  contactLede: string;
  contactChipWhere: string;
  contactChipType: string;
  contactEmail: string;
  contactPhone: string;
  contactLocation: string;
  contactCv: string;
  contactNote: string;
}

export const copy: Record<Lang, Copy> = {
  en: {
    availability: 'Available now',
    availableBadge: 'Open to work',

    coverCtaProjects: 'See the projects',

    profileEyebrow: '02 — Profile',
    profileTitle: 'Graduate. Analyst in progress.',
    profileQuote:
      'Correct data first, then the story. I would rather flag a suspicious series than chart it.',
    profileTargetLabel: 'Roles I am targeting',
    profileStatsLabel: 'Credentials',
    profileFactsLabel: 'At a glance',
    factEducation: 'Education',
    factRecent: 'Recent role',
    factLanguages: 'Languages',
    factAvailability: 'Availability',
    profileRole: 'Finance and Banking',

    expEyebrow: '03 — Experience',
    expTitle: 'Real documents, real numbers at MB Bank Binh Duong.',
    expSub: 'Document and data work inside a bank branch',
    expDid: 'What I did',
    expTaught: 'What it taught me',
    expNext: 'Next step',

    projDid: 'What I did',
    projFound: 'What I found',
    projWhy: 'Why it matters',
    projFlagged: 'What I flagged',
    projIndexLabel: 'Project',

    bdEyebrow: '06 — Why Binh Duong',
    bdTitle: 'I read what the plants are hiring for.',
    bdPara:
      'The zone hires people who close a month on an ERP and cost a production order. I am targeting junior accounting and cost-assistant roles.',
    bdHonest: 'Where I am honest',
    bdSolid: 'Solid',
    bdNo: 'No',
    bdNow: 'Now',
    bdSolidText: 'Excel and document control. Excel is the second most-requested skill on the list.',
    bdNoText: 'No ERP hands-on, no VAT filing, no plant costing yet.',
    bdNowText: 'Studying MISA / FAST and ERP cost flows.',
    bdDemoHead: 'What Binh Duong employers ask for',
    bdDemoFoot: 'ads, CareerViet Binh Duong, {date}. Shares add up past 100%.',
    bdBarHint: 'of 99 coded ads',
    bdFunnel: ['ads read', 'finance and planning', 'need no experience'],
    bdBarAria: 'Share of Binh Duong finance ads asking for each skill',

    capEyebrow: '07 — Capabilities',
    capTitle: 'What I bring to a desk.',
    capLanguages: 'Languages',
    capTools: 'Tools',
    capStudying: 'Studying',
    capCoursework: 'Coursework',

    contactEyebrow: '08 — Contact',
    contactTitle: 'I check the numbers before I believe them.',
    contactLede:
      'Available now for manufacturing finance and accounting: cost, planning, internal control. Happy to walk through any project.',
    contactChipWhere: 'Binh Duong · HCMC',
    contactChipType: 'Full-time',
    contactEmail: 'Email',
    contactPhone: 'Phone',
    contactLocation: 'Location',
    contactCv: 'CV',
    contactNote: 'Built from my CV, two projects and {ads} job ads.',
  },
  vi: {
    availability: 'Có thể đi làm ngay',
    availableBadge: 'Sẵn sàng nhận việc',

    coverCtaProjects: 'Xem hai dự án',

    profileEyebrow: '02 — Hồ sơ',
    profileTitle: 'Đã tốt nghiệp. Đang vào nghề phân tích.',
    profileQuote:
      'Dữ liệu đúng trước, câu chuyện sau. Tôi thà báo một chuỗi số đáng ngờ còn hơn vẽ nó lên biểu đồ.',
    profileTargetLabel: 'Vị trí tôi hướng tới',
    profileStatsLabel: 'Bằng cấp, chứng chỉ',
    profileFactsLabel: 'Tóm tắt',
    factEducation: 'Học vấn',
    factRecent: 'Kinh nghiệm gần nhất',
    factLanguages: 'Ngoại ngữ',
    factAvailability: 'Có thể đi làm',
    profileRole: 'Tài chính – Ngân hàng',

    expEyebrow: '03 — Kinh nghiệm',
    expTitle: 'Làm việc với chứng từ và số liệu thật tại MB Bình Dương.',
    expSub: 'Xử lý chứng từ và dữ liệu trong một chi nhánh ngân hàng',
    expDid: 'Tôi đã làm gì',
    expTaught: 'Học được gì',
    expNext: 'Bước tiếp theo',

    projDid: 'Đã làm',
    projFound: 'Phát hiện',
    projWhy: 'Ý nghĩa',
    projFlagged: 'Điều tôi báo cáo',
    projIndexLabel: 'Dự án',

    bdEyebrow: '06 — Vì sao Bình Dương',
    bdTitle: 'Tôi đọc xem các nhà máy đang tuyển gì.',
    bdPara:
      'Khu công nghiệp tuyển người biết chốt sổ tháng trên ERP và tính giá thành một lệnh sản xuất. Tôi đang nhắm các vị trí kế toán và trợ lý giá thành.',
    bdHonest: 'Chỗ tôi nói thật',
    bdSolid: 'Vững',
    bdNo: 'Chưa',
    bdNow: 'Đang',
    bdSolidText: 'Excel và kiểm soát chứng từ. Excel là kỹ năng được hỏi nhiều thứ hai trong danh sách.',
    bdNoText: 'Chưa làm ERP thực tế, chưa kê khai VAT, chưa tính giá thành nhà máy.',
    bdNowText: 'Đang học MISA / FAST và luồng chi phí trên ERP.',
    bdDemoHead: 'Nhà tuyển dụng Bình Dương yêu cầu gì',
    bdDemoFoot: 'tin, CareerViet Bình Dương, {date}. Tỷ lệ cộng lại vượt 100%.',
    bdBarHint: 'trong 99 tin đã mã hoá',
    bdFunnel: ['tin đã đọc', 'tài chính và kế hoạch', 'không cần kinh nghiệm'],
    bdBarAria: 'Tỷ lệ tin tuyển dụng tài chính tại Bình Dương yêu cầu từng kỹ năng',

    capEyebrow: '07 — Năng lực',
    capTitle: 'Những gì tôi mang tới.',
    capLanguages: 'Ngoại ngữ',
    capTools: 'Công cụ',
    capStudying: 'Đang học',
    capCoursework: 'Môn học',

    contactEyebrow: '08 — Liên hệ',
    contactTitle: 'Tôi kiểm tra con số trước khi tin nó.',
    contactLede:
      'Có thể đi làm ngay, cho các vị trí tài chính – kế toán trong nhà máy: giá thành, kế hoạch, kiểm soát nội bộ. Sẵn sàng trao đổi chi tiết từng dự án.',
    contactChipWhere: 'Bình Dương · TP.HCM',
    contactChipType: 'Toàn thời gian',
    contactEmail: 'Email',
    contactPhone: 'Điện thoại',
    contactLocation: 'Địa điểm',
    contactCv: 'CV',
    contactNote: 'Dựng từ CV, hai dự án và {ads} tin tuyển dụng.',
  },
};

export const copyFor = (lang: Lang): Copy => copy[lang];

/** CV files, one per language. Both live in public/files. */
export const cvFile: Record<Lang, string> = {
  en: 'files/PhamXuanPhu_CV_EN.pdf',
  vi: 'files/PhamXuanPhu_CV_VI.pdf',
};
