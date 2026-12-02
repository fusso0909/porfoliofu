# porfoliofu — Pham Xuan Phu, portfolio deck

An eight-slide, 1920×1080 presentation built with Astro. Ships as one static page:
deck mode (one page filling the viewport), read mode (the same pages stacked),
and a single-column layout below 1024px.

Live: <https://porfoliofu.vercel.app>

## Commands

```bash
npm install
npm run dev      # localhost:4321
npm run build    # static output in dist/
npm run preview  # serve dist/
```

## Where things live

| Path | What it holds |
| --- | --- |
| `src/data/profile.ts` | Name, contact, GPA, TOEIC, MOS, MB Bank internship |
| `src/data/projects.ts` | Both academic projects — every KPI, risk bar and test result |
| `src/data/binhduong-market.ts` | The 99-ad and 55-ad Binh Duong demand samples |
| `src/components/slides/` | One file per slide, in order |
| `src/scripts/deck-engine.ts` | Modes, navigation, deep links, keyboard/swipe |
| `src/styles/` | `tokens` → `global` → `deck` → `print`, in that cascade order |

Slides render from the data files. To change a number, change it in `src/data/`,
never in a slide component.

## Rules this deck is held to

- **No fabricated numbers.** Every figure traces to `CV_Pham_Xuan_Phu.docx`, the
  29-sheet portfolio workbook, the VN30 econometrics paper, or
  `binh_duong_requirements.json`.
- **Do not mix the two Binh Duong samples.** 68% (Excel) and 70% (ERP) come from
  the 99-ad sample. 58% belongs to the separate 55-ad sample and is only used as
  a cross-check, never as a second headline figure on the same slide.
- **Palette.** Navy/black plus gold carry content. Violet is retired as a UI
  accent; do not reintroduce it.
- **Chinese/Vietnamese text** is not used in the deck body — the copy is English
  because that is the language of the CV and both projects.

## Verifying a change

Open the page at exactly 1920×1080 and check every slide reports zero overflow:

```js
[...document.querySelectorAll('.slide')]
  .map(s => [s.id, s.scrollWidth - s.clientWidth, s.scrollHeight - s.clientHeight]);
```

All eight rows must be `[id, 0, 0]`. Then check `#print` output is still eight
pages: print to PDF with background graphics on.

## Deploy

Vercel builds from this repo on push to `main`. For a manual deploy:

```bash
vercel deploy --prod
```

`vercel.json` pins the Astro framework preset, enables `cleanUrls`, and sets a
one-year immutable cache on hashed `/_astro/` assets.
