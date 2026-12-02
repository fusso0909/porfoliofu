/**
 * UI dictionary. English is the shipped language: the deck body copy, CV and
 * academic projects are all English, and a chrome-only toggle would leave the
 * slides untranslated. To add Vietnamese later, copy `en` into `vi`, translate
 * the chrome strings, then flip `ACTIVE` and translate slide copy per component.
 */

export const en = {
  brand: { mark: 'PX PHU', suffix: '/ Portfolio' },
  modes: { deck: 'Scroll', read: 'Read' },
  group: {
    readingMode: 'Reading mode',
    slides: 'Slides',
    deck: 'Slide navigation',
  },
  hint: 'Scroll, swipe or press ↓ · arrows work too',
  pager: { prev: 'Previous slide', next: 'Next slide' },
  slideNames: [
    'Cover',
    'Profile',
    'Experience',
    'Project 01',
    'Project 02',
    'Binh Duong fit',
    'Capabilities',
    'Contact',
  ],
} as const;

export const ACTIVE = en;
export type Dict = typeof en;
