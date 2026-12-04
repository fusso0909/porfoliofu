// Leak scan: which English strings from the deck still appear on the VI page?
// Proper nouns and tickers are allowed; prose is not.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = resolve('dist');
const en = readFileSync(`${dist}/index.html`, 'utf8');
const vi = readFileSync(`${dist}/vi/index.html`, 'utf8');

// Strip tags, then compare visible text.
const text = (h) =>
  h
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&#\d+;/g, ' ')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const enLines = new Set(text(en).filter((l) => /[A-Za-z]{3}/.test(l)));
const viLines = text(vi).filter((l) => /[A-Za-z]{3}/.test(l));

// Allowed on the Vietnamese page: proper nouns, tickers, product/tool names,
// file names, and things that are identical in both languages by design.
const ALLOW = [
  /^PX PH/, /^MB Bank$/, /^Excel$/, /^PivotTable$/, /^XLOOKUP$/, /^Power Query$/,
  /^Word$/, /^PowerPoint$/, /^Solver$/, /^R$/, /^ADF$/, /^Student-t$/, /^GARCH$/, /^VAR$/,
  /^(TSC|COM|HAC|ICT|VFG)$/, /^VN-Index/, /^UEH$/, /^GPA/, /^TOEIC/, /^MOS/, /^MISA/,
  /^NAV tracking$/, /^MCR attribution$/, /^Excel Solver$/, /^FP&A/, /^VAS$/, /^VAT/,
  /^CareerViet/, /^Pham Xuan Phu$/, /^@/, /^[\d.,%×→↗↓—–\-/() A-Z]+$/,
  /^D365/, /^Snapshot$/, /^Portfolio$/,
];

const leaks = [];
for (const line of viLines) {
  if (ALLOW.some((re) => re.test(line))) continue;
  // A line is a leak if it appears verbatim on the English page and contains a
  // lowercase English word that is not a proper noun.
  if (enLines.has(line) && /[a-z]{3,}\s+[a-z]{3,}/.test(line)) leaks.push(line);
}

// English tags/dirs also leak through attributes a reader hears: aria-label,
// title, alt. Check those separately.
const attrs = (h) => [...h.matchAll(/(aria-label|title|alt|placeholder)="([^"]+)"/g)].map((m) => m[2]);
const viAttrs = new Set(attrs(vi));
const enAttrs = new Set(attrs(en));
const attrLeaks = [...viAttrs].filter(
  (a) => enAttrs.has(a) && /[a-z]{3,}\s+[a-z]{3,}/.test(a) && !ALLOW.some((re) => re.test(a)),
);

console.log(JSON.stringify({ leaks: [...new Set(leaks)], attrLeaks }, null, 1));
