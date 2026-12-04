/**
 * Two academic projects. Figures here are load-bearing: each one must trace to
 * the workbook (29-sheet model) or the econometrics paper. See /facts/*.md.
 *
 * Shape is deliberate — a project slide is one claim, three figures and three
 * short lines. The full argument lives on /case-study (tier 2), not here.
 *
 * Numbers are stored once (`v`); only the words around them are paired.
 */
import { both } from './i18n';

/** A figure on a project slide: the number, its label, and an optional second value. */
type Figure = { v: string; l: Record<'en' | 'vi', string>; alt?: Record<'en' | 'vi', string> };

export const portfolioProject = {
  index: '01',
  kicker: both('Academic project · Portfolio optimisation', 'Dự án học thuật · Tối ưu danh mục'),
  title: both(
    'One small holding carried half the risk.',
    'Một mã nhỏ gánh một nửa rủi ro.',
  ),
  sub: both(
    '5 stocks, 1.0B VND simulated fund, tracked against the VN-Index.',
    '5 cổ phiếu, quỹ mô phỏng 1,0 tỷ đồng, đối chiếu với VN-Index.',
  ),
  figures: [
    {
      v: '51.76%',
      l: both('of risk, from 15% of capital', 'rủi ro, chỉ từ 15% vốn'),
    },
    {
      v: '0.1483',
      l: both('Sharpe in-sample', 'Sharpe trong mẫu'),
      alt: both('−0.2535 held out', '−0.2535 ngoài mẫu'),
    },
    {
      v: '29',
      l: both('sheets · 41 + 14 sessions', 'sheet · 41 + 14 phiên'),
    },
  ] as Figure[],
  lines: [
    {
      k: 'did',
      t: both(
        'Cleaned the prices, optimised the weights, built the tracker.',
        'Làm sạch giá, tối ưu tỷ trọng, dựng bảng theo dõi NAV.',
      ),
    },
    {
      k: 'found',
      t: both(
        'Strong in-sample, failed on held-out data.',
        'Tốt trong mẫu, thất bại trên dữ liệu ngoài mẫu.',
      ),
    },
    {
      k: 'why',
      t: both(
        'Strict weight limits are not optional. Same discipline as a cost sheet.',
        'Giới hạn tỷ trọng là bắt buộc, không phải tuỳ chọn. Cùng kỷ luật với một bảng giá thành.',
      ),
    },
  ],
  role: both('Portfolio and risk lead, team of 5.', 'Phụ trách danh mục và rủi ro, nhóm 5 người.'),
  chips: ['Excel Solver', 'Power Query', 'NAV tracking', 'MCR attribution'],
};

export const vn30Project = {
  index: '02',
  kicker: both('Academic project · Econometrics', 'Dự án học thuật · Kinh tế lượng'),
  title: both(
    'Volume follows price. It does not lead it.',
    'Khối lượng đi theo giá. Nó không dẫn giá.',
  ),
  sub: both(
    'VCB, FPT, HPG, VNM, VIC. 249 trading days, tested in R.',
    'VCB, FPT, HPG, VNM, VIC. 249 phiên giao dịch, kiểm định bằng R.',
  ),
  figures: [
    { v: '0 of 5', l: both('volume predicts price', 'khối lượng dự báo giá') },
    { v: '5 of 5', l: both('price predicts volume', 'giá dự báo khối lượng') },
    { v: '1,245', l: both('observations', 'quan sát') },
  ] as Figure[],
  lines: [
    {
      k: 'did',
      t: both(
        'Tested stationarity, fat tails and volatility, then a VAR.',
        'Kiểm định dừng, đuôi béo và biến động, rồi chạy mô hình VAR.',
      ),
    },
    {
      k: 'found',
      t: both(
        'No signal from volume. A clear one from price to volume.',
        'Không có tín hiệu từ khối lượng. Có tín hiệu rõ từ giá sang khối lượng.',
      ),
    },
    {
      k: 'flagged',
      t: both(
        'One stock could not be estimated. I reported it.',
        'Một mã không ước lượng được. Tôi vẫn báo cáo.',
      ),
    },
  ],
  chips: ['R', 'ADF', 'Student-t', 'GARCH', 'VAR'],
  granger: {
    heading: both(
      'Which comes first? · tested both directions',
      'Cái nào đến trước? · kiểm định cả hai chiều',
    ),
    rows: [
      {
        label: both('Volume → next price move', 'Khối lượng → biến động giá kế tiếp'),
        value: 0,
        of: 5,
        sub: both('no signal', 'không có tín hiệu'),
        yes: false,
      },
      {
        label: both('Price move → volume that follows', 'Biến động giá → khối lượng theo sau'),
        value: 5,
        of: 5,
        sub: both('confirmed', 'xác nhận'),
        yes: true,
      },
    ],
    note: both(
      'Volume never predicted the next price move. A price move reliably predicted the volume that came after it.',
      'Khối lượng không dự báo được biến động giá kế tiếp. Biến động giá thì dự báo được khối lượng theo sau.',
    ),
  },
};

export const capabilities = [
  {
    key: 'excel',
    title: both('Advanced Excel', 'Excel nâng cao'),
    body: both(
      'Big datasets, PivotTables, reconciliation sheets others can open. Asked for in 68% of the ads I coded.',
      'Bộ dữ liệu lớn, PivotTable, bảng đối chiếu người khác mở được. 68% tin tôi mã hoá có yêu cầu.',
    ),
    tag: both('Core', 'Cốt lõi'),
    core: true,
  },
  {
    key: 'control',
    title: both('Data control', 'Kiểm soát dữ liệu'),
    body: both(
      'Thousands of records cleaned and reconciled. A stated rule for every exclusion.',
      'Hàng nghìn bản ghi được làm sạch và đối chiếu. Mỗi dòng loại bỏ đều có lý do ghi lại.',
    ),
    tag: both('Core', 'Cốt lõi'),
    core: true,
  },
  {
    key: 'reporting',
    title: both('Management reporting', 'Báo cáo quản trị'),
    body: both(
      'Cost and variance summaries a production lead can act on.',
      'Bản tóm tắt chi phí và chênh lệch để quản đốc sản xuất dùng được ngay.',
    ),
    tag: both('Applied', 'Áp dụng'),
    core: false,
  },
  {
    key: 'process',
    title: both('Process thinking', 'Tư duy quy trình'),
    body: both(
      'Coursework on live cases, and a branch floor where a slow step shows up as a queue.',
      'Bài tập trên tình huống thật, và một chi nhánh nơi bước chậm biến thành hàng chờ.',
    ),
    tag: both('Applied', 'Áp dụng'),
    core: false,
  },
  {
    key: 'learning',
    title: both('Learning agility', 'Học nhanh'),
    body: both(
      'New systems in a three-month internship. Self-taught the project tools.',
      'Hệ thống mới trong ba tháng thực tập. Tự học công cụ làm dự án.',
    ),
    tag: both('Trait', 'Tố chất'),
    core: false,
  },
];
