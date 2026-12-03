/**
 * UI dictionary. English is the shipped language: the deck body copy, CV and
 * academic projects are all English, and a chrome-only toggle would leave the
 * slides untranslated. To add Vietnamese later, copy `en` into `vi`, translate
 * the chrome strings, then flip `ACTIVE` and translate slide copy per component.
 */

export const en = {
  brand: { mark: 'PX PHU', suffix: '/ Portfolio' },
  modes: { deck: 'Slide', read: 'Scroll' },
  group: {
    readingMode: 'Reading mode',
    slides: 'Pages',
    deck: 'Page navigation',
  },
  hint: 'Next page · swipe or press ↓',
  pager: { prev: 'Previous page', next: 'Next page' },
  slideNames: [
    'Cover',
    'Profile',
    'Experience',
    'Project 01',
    'Project 02',
    'Binh Duong',
    'Capabilities',
    'Contact',
  ],
} as const;

export const ACTIVE = en;
export type Dict = typeof en;
