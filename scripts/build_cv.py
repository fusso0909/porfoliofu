#!/usr/bin/env python
"""
Build the two one-page CV PDFs (EN + VI) from a single A4 HTML template.

Why HTML and not a .docx: the deck and the CV then share one type system
(Arial-free, but the same rule -> section rhythm and the same burgundy accent
the original CV used), and Chrome's print engine is already on this machine.
Both language versions come from one template, so they cannot drift apart.

Usage:  python scripts/build_cv.py
Writes: public/files/PhamXuanPhu_CV_EN.pdf
        public/files/PhamXuanPhu_CV_VI.pdf
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "files"
TMP = Path(tempfile.gettempdir()) / "cvbuild"
CHROME = r"C:/Program Files/Google/Chrome/Application/chrome.exe"

SITE = {
    "en": "https://porfoliofu.vercel.app/",
    "vi": "https://porfoliofu.vercel.app/vi/",
}

# ── content ────────────────────────────────────────────────────────────────
# Every value here traces to CV_Pham_Xuan_Phu.docx (the English text is the
# transcript). The only deliberate change from the old file is availability:
# it said nothing, and the deck now says "available now".
CV = {
    "en": {
        "name": "PHAM XUAN PHU",
        "dob": "09/09/2005",
        "contact": ["0559 708 808", "phamxuanphu0909@gmail.com", "Ho Chi Minh City, Vietnam"],
        "available": "Available now",
        "summary_head": "SUMMARY",
        "summary": (
            "Finance and Banking graduate (Stock Market) from the University of Economics "
            "Ho Chi Minh City (UEH), with hands-on banking experience at MB Bank in customer "
            "data management and document processing under strict regulatory standards. "
            "Quick to learn new internal systems (D365, …) and committed to accurate "
            "inventory records and lean operations."
        ),
        "exp_head": "EXPERIENCE",
        "exp_org": "MB – Military Commercial Joint Stock Bank, Binh Duong Branch",
        "exp_place": "Binh Duong, Vietnam",
        "exp_role": "Personal Customer Relations Intern",
        "exp_when": "08/2026 – 10/2026",
        "exp_bullets": [
            "Assisted the Personal Banking team in advising individual customers on deposit, "
            "credit and card products and guiding them through account opening and transaction "
            "procedures.",
            "Maintained customer data and processed banking documents accurately per bank "
            "regulations, strengthening client communication and customer care skills in a real "
            "banking environment.",
        ],
        "skills_head": "SKILLS & ACADEMIC FOCUS",
        "skills": [
            ("Technical Skills", "Advanced Excel (PivotTable, XLOOKUP/INDEX-MATCH, dashboards)"),
            ("Soft Skills", "Analytical Thinking, Client Relations, Learning Agility & Intellectual Curiosity"),
            ("Languages", "Vietnamese (Native) · English (Professional Working Proficiency, TOEIC 875)"),
        ],
        "edu_head": "EDUCATION",
        "edu_org": "UNIVERSITY OF ECONOMICS HO CHI MINH CITY (UEH)",
        "edu_place": "Ho Chi Minh City, Vietnam",
        "edu_prog": "Finance and Banking (Stock Market)",
        "edu_when": "2023 – 10/2026",
        "edu_gpa": "GPA: 3.0/4.0",
        "edu_courses_head": "Relevant Coursework:",
        "edu_courses": (
            "Financial Risk Management, Investment Analysis, Portfolio Management, "
            "Financial Markets, Corporate Finance, Quantitative Analysis."
        ),
        "cert_head": "CERTIFICATES",
        "certs": ["2026 — TOEIC 875/990", "2026 — Microsoft Office Specialist (MOS 2019)"],
        "more_head": "PORTFOLIO",
        "more_web": "porfoliofu.vercel.app",
        "more_scan": "Or scan with your phone",
        "more_btn": "Open the portfolio",
    },
    "vi": {
        "name": "PHẠM XUÂN PHÚ",
        "dob": "09/09/2005",
        "contact": ["0559 708 808", "phamxuanphu0909@gmail.com", "TP. Hồ Chí Minh, Việt Nam"],
        "available": "Có thể đi làm ngay",
        "summary_head": "TÓM TẮT",
        "summary": (
            "Tốt nghiệp ngành Tài chính – Ngân hàng (chuyên ngành Chứng khoán), "
            "Đại học Kinh tế TP. Hồ Chí Minh (UEH). Có kinh nghiệm thực tế tại MB Bank "
            "trong quản lý dữ liệu khách hàng và xử lý chứng từ theo chuẩn quy định nghiêm ngặt. "
            "Học nhanh hệ thống nội bộ mới (D365, …), cẩn thận với hồ sơ tồn kho và vận hành tinh gọn."
        ),
        "exp_head": "KINH NGHIỆM LÀM VIỆC",
        "exp_org": "MB – Ngân hàng TMCP Quân đội, Chi nhánh Bình Dương",
        "exp_place": "Bình Dương, Việt Nam",
        "exp_role": "Thực tập sinh Quan hệ khách hàng cá nhân",
        "exp_when": "08/2026 – 10/2026",
        "exp_bullets": [
            "Hỗ trợ đội ngũ Ngân hàng Bán lẻ tư vấn khách hàng cá nhân về sản phẩm tiền gửi, "
            "tín dụng và thẻ; hướng dẫn thủ tục mở tài khoản và giao dịch.",
            "Quản lý dữ liệu khách hàng và xử lý chứng từ ngân hàng chính xác theo quy định, "
            "qua đó rèn kỹ năng giao tiếp và chăm sóc khách hàng trong môi trường ngân hàng thực tế.",
        ],
        "skills_head": "KỸ NĂNG & TRỌNG TÂM HỌC THUẬT",
        "skills": [
            ("Kỹ năng công cụ", "Excel nâng cao (PivotTable, XLOOKUP/INDEX-MATCH, dashboard)"),
            ("Kỹ năng mềm", "Tư duy phân tích, quan hệ khách hàng, học nhanh và cầu thị"),
            ("Ngoại ngữ", "Tiếng Việt (bản ngữ) · Tiếng Anh (làm việc chuyên nghiệp, TOEIC 875)"),
        ],
        "edu_head": "HỌC VẤN",
        "edu_org": "ĐẠI HỌC KINH TẾ TP. HỒ CHÍ MINH (UEH)",
        "edu_place": "TP. Hồ Chí Minh, Việt Nam",
        "edu_prog": "Tài chính – Ngân hàng (Chứng khoán)",
        "edu_when": "2023 – 10/2026",
        "edu_gpa": "GPA: 3.0/4.0",
        "edu_courses_head": "Môn học liên quan:",
        "edu_courses": (
            "Quản trị rủi ro tài chính, Phân tích đầu tư, Quản lý danh mục, "
            "Thị trường tài chính, Tài chính doanh nghiệp, Phân tích định lượng."
        ),
        "cert_head": "CHỨNG CHỈ",
        "certs": ["2026 — TOEIC 875/990", "2026 — Microsoft Office Specialist (MOS 2019)"],
        "more_head": "HỒ SƠ NĂNG LỰC",
        "more_web": "porfoliofu.vercel.app/vi",
        "more_scan": "Hoặc quét mã bằng điện thoại",
        "more_btn": "Mở hồ sơ",
    },
}

# The accent is the original CV's burgundy, kept on purpose: a CV that matches
# the one HR already has on file reads as the same document, updated.
CSS = """
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 210mm; }
body {
  background: #fff; color: #1c1c1c;
  /* Segoe UI, not Arial: Chrome's Print-to-PDF mis-maps the digit glyphs in
     Arial when Vietnamese combining marks are present, which made the text
     layer extract "0559" as "A559" — an ATS would read garbage. Segoe UI
     subsets cleanly on this host, and it is the Windows UI face anyway. */
  font-family: "Segoe UI", Tahoma, "Helvetica Neue", Arial, sans-serif;
  font-size: 10.9pt; line-height: 1.45;
  -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision;
}
.sheet { padding: 15mm 17mm 12mm; min-height: 297mm; display: flex; flex-direction: column; }
:root { --wine: #8E1B2E; --rule: #d8d8d8; --dim: #4a4a4a; }

/* ── header ── */
header { text-align: center; margin-bottom: 5.5mm; }
h1 {
  font-size: 26pt; font-weight: 700; letter-spacing: .13em;
  color: var(--wine); line-height: 1.1; text-transform: uppercase;
}
.dob { margin-top: 2.5mm; font-size: 10pt; color: #333; }
.meta {
  margin-top: 2mm; font-size: 9.9pt; color: var(--dim);
  display: flex; justify-content: center; flex-wrap: wrap; gap: 0 6px;
}
.meta span + span::before { content: "•"; margin-right: 6px; color: #999; }
.meta a { color: var(--dim); text-decoration: none; }
.avail {
  display: inline-flex; align-items: center; gap: 5px;
  margin-top: 3.5mm; padding: 2.1mm 4mm;
  border: .5pt solid var(--wine); color: var(--wine);
  font-size: 9.2pt; font-weight: 700; letter-spacing: .07em; text-transform: uppercase;
}
.avail i { width: 4.6px; height: 4.6px; border-radius: 50%; background: var(--wine); display: inline-block; }

/* ── sections ── */
section { margin-top: 5.4mm; break-inside: avoid; }
h2 {
  font-size: 9.6pt; font-weight: 700; letter-spacing: .16em;
  color: var(--wine); text-transform: uppercase;
  padding-bottom: 1.3mm; border-bottom: .6pt solid var(--rule); margin-bottom: 2.6mm;
}

/* ── entry rows: what on the left, where/when on the right ── */
.entry { break-inside: avoid; }
.entry + .entry { margin-top: 3mm; }
.row { display: flex; justify-content: space-between; align-items: baseline; gap: 6mm; }
.row .l { font-weight: 700; font-size: 10.9pt; }
.row .r { font-size: 9.9pt; color: var(--dim); white-space: nowrap; }
.entry .sub { font-size: 10.6pt; }
ul { margin-top: 1.8mm; padding-left: 4.2mm; }
li { margin-bottom: .9mm; }
li::marker { color: #9a9a9a; }

dl.skills { display: grid; gap: .7mm; }
dl.skills div { display: grid; grid-template-columns: 30mm 1fr; gap: 2mm; }
dl.skills dt { font-weight: 700; }
dl.skills dd { color: #262626; }

.cert-list { display: grid; gap: .7mm; }
.gpa { font-weight: 700; }
.courses { margin-top: .8mm; }
.courses b { font-weight: 700; }

/* ── portfolio footer ── */
.more { margin-top: auto; padding-top: 3.2mm; border-top: .6pt solid var(--rule); }
.more h2 { border: 0; padding: 0; margin-bottom: 2.6mm; text-align: center; }
.more-grid { display: flex; justify-content: space-between; align-items: center; gap: 8mm; }
.more-web { font-size: 12pt; font-weight: 700; color: var(--wine); text-decoration: none; }
.more-scan { margin-top: 1.4mm; font-size: 9.2pt; color: var(--dim); }
.more-links { margin-top: 1.6mm; font-size: 9.2pt; }
.more-links a { color: #262626; }
.qr { width: 26mm; height: 26mm; display: block; }
.qr img { width: 100%; height: 100%; display: block; }
"""


def qr_png(text: str, path: Path) -> None:
    import qrcode

    q = qrcode.QRCode(box_size=12, border=1, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data(text)
    q.make(fit=True)
    q.make_image(fill_color="black", back_color="white").save(path)


def html(lang: str) -> str:
    c = CV[lang]
    qr = (TMP / f"qr-{lang}.png").as_uri()
    skills = "".join(
        f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in c["skills"]
    )
    bullets = "".join(f"<li>{b}</li>" for b in c["exp_bullets"])
    certs = "".join(f"<div>{x}</div>" for x in c["certs"])
    meta = "".join(f"<span>{x}</span>" for x in c["contact"])
    lang_attr = "vi" if lang == "vi" else "en"

    return f"""<!doctype html>
<html lang="{lang_attr}">
<head>
<meta charset="utf-8">
<title>CV — {c['name']}</title>
<style>{CSS}</style>
</head>
<body>
<div class="sheet">

  <header>
    <h1>{c['name']}</h1>
    <div class="dob">{c['dob']}</div>
    <div class="meta">{meta}</div>
    <div class="avail"><i></i>{c['available']}</div>
  </header>

  <section>
    <h2>{c['summary_head']}</h2>
    <p>{c['summary']}</p>
  </section>

  <section>
    <h2>{c['exp_head']}</h2>
    <div class="entry">
      <div class="row"><span class="l">{c['exp_org']}</span><span class="r">{c['exp_place']}</span></div>
      <div class="row"><span class="sub">{c['exp_role']}</span><span class="r">{c['exp_when']}</span></div>
      <ul>{bullets}</ul>
    </div>
  </section>

  <section>
    <h2>{c['skills_head']}</h2>
    <dl class="skills">{skills}</dl>
  </section>

  <section>
    <h2>{c['edu_head']}</h2>
    <div class="entry">
      <div class="row"><span class="l">{c['edu_org']}</span><span class="r">{c['edu_place']}</span></div>
      <div class="row"><span class="sub">{c['edu_prog']}</span><span class="r">{c['edu_when']}</span></div>
      <div class="gpa">{c['edu_gpa']}</div>
      <div class="courses"><b>{c['edu_courses_head']}</b> {c['edu_courses']}</div>
    </div>
  </section>

  <section>
    <h2>{c['cert_head']}</h2>
    <div class="cert-list">{certs}</div>
  </section>

  <section class="more">
    <h2>{c['more_head']}</h2>
    <div class="more-grid">
      <div>
        <a class="more-web" href="{SITE[lang]}">{c['more_web']}</a>
        <div class="more-scan">{c['more_scan']}</div>
        <div class="more-links"><a href="{SITE[lang]}">{c['more_btn']} →</a></div>
      </div>
      <div class="qr"><img src="{qr}" alt="QR"></div>
    </div>
  </section>

</div>
</body>
</html>
"""


def main() -> int:
    # Fail loudly and specifically: a missing dependency must not produce a
    # silent partial build, because the CV PDFs are the one artefact a recruiter
    # downloads and reads offline.
    missing: list[str] = []
    try:
        import qrcode  # noqa: F401
    except ModuleNotFoundError:
        missing.append("python package `qrcode`  →  python -m pip install qrcode pillow")
    if not Path(CHROME).exists():
        missing.append(f"Chrome at {CHROME}  →  set CHROME at the top of this file")
    if missing:
        print("build_cv.py cannot run:", file=sys.stderr)
        for m in missing:
            print("  -", m, file=sys.stderr)
        return 2

    OUT.mkdir(parents=True, exist_ok=True)
    TMP.mkdir(parents=True, exist_ok=True)

    for lang in ("en", "vi"):
        qr_png(SITE[lang], TMP / f"qr-{lang}.png")
        src = TMP / f"cv-{lang}.html"
        src.write_text(html(lang), encoding="utf-8")
        pdf = OUT / f"PhamXuanPhu_CV_{lang.upper()}.pdf"
        subprocess.run(
            [
                CHROME,
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                "--no-pdf-header-footer",
                f"--print-to-pdf={pdf}",
                src.as_uri(),
            ],
            check=True,
            capture_output=True,
            timeout=180,
        )
        if not pdf.exists() or pdf.stat().st_size < 20_000:
            print(f"{pdf.name}: Chrome produced no usable PDF", file=sys.stderr)
            return 3
        # one page is the contract; a second page means the copy grew
        pages = len(re.findall(rb"/Type\s*/Page[^s]", pdf.read_bytes()))
        flag = "" if pages == 1 else f"  ← {pages} PAGES, expected 1"
        print(f"{pdf.name}: {pdf.stat().st_size:,} bytes, {pages} page{flag}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
