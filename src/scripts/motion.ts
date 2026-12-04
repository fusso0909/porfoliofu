/**
 * Motion — every animated number on the deck, in one file.
 *
 * House rules, from the owner:
 *   · only `transform` and `opacity` move (plus `stroke-dashoffset` for the one
 *     line draw, which is the standard SVG way and does not reflow);
 *   · 400–700 ms per effect;
 *   · `prefers-reduced-motion: reduce` stops the *animation*, never the
 *     information: counted figures land on their authored value immediately and
 *     the chart crosshair still appears, just without a fade.
 *
 * This is deliberately the only script besides the deck engine. A CV site that
 * animates everything makes a recruiter read slowly, which is the opposite of
 * what the animations are for.
 */

type Parts = { pre: string; suf: string; dec: number; grouped: boolean; value: number };

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Split "51.76%" / "0.1483" / "1,245" / "5 of 5" into an animatable number. */
function parts(raw: string): Parts | null {
  const m = raw.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
  if (!m) return null;
  const [, pre, num, suf] = m;
  const dot = num.indexOf('.');
  return {
    pre,
    suf,
    dec: dot === -1 ? 0 : num.length - dot - 1,
    grouped: num.includes(','),
    value: Number(num.replace(/,/g, '')),
  };
}

function render(p: Parts, v: number): string {
  const n = p.grouped
    ? v.toLocaleString('en-US', { minimumFractionDigits: p.dec, maximumFractionDigits: p.dec })
    : v.toFixed(p.dec);
  return p.pre + n + p.suf;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Tween a text node's number from `from` to `to` over `ms`. */
function tween(el: HTMLElement, from: number, to: number, ms = 620): void {
  const raw = el.dataset.count;
  if (!raw) return;
  const p = parts(raw);
  if (!p) return;

  if (reduce.matches) {
    el.textContent = raw;
    return;
  }

  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    el.textContent = render(p, from + (to - from) * easeOut(t));
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = raw; // land exactly on the authored string
  };
  requestAnimationFrame(step);
}

/** Count a number up on its very first appearance. */
function countUp(el: HTMLElement): void {
  const p = parts(el.dataset.count ?? '');
  if (!p) return;
  if (el.dataset.counted === '1') return;
  el.dataset.counted = '1';
  tween(el, 0, p.value);
}

/* ── which slide is on screen ─────────────────────────────────────────────── */

/**
 * Deck mode: all eight slides sit in the same stage box, so an
 * IntersectionObserver cannot tell them apart. Watch the `.active` class the
 * engine toggles instead, and run a slide's numbers the moment it becomes
 * active. Read/doc mode is a real document, so use the observer there.
 */
function watchSlides(): void {
  const slides = Array.from(document.querySelectorAll<HTMLElement>('.slide'));
  if (!slides.length) return;

  const run = (slide: HTMLElement) => {
    for (const el of slide.querySelectorAll<HTMLElement>('[data-count]')) countUp(el);
  };

  const mo = new MutationObserver((records) => {
    if (!document.body.classList.contains('mode-deck')) return;
    for (const r of records) {
      const el = r.target as HTMLElement;
      if (el.classList.contains('slide') && el.classList.contains('active')) run(el);
    }
  });
  slides.forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ['class'] }));

  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      if (document.body.classList.contains('mode-deck')) return;
      for (const e of entries) if (e.isIntersecting) run(e.target as HTMLElement);
    },
    { rootMargin: '-18% 0px -18% 0px', threshold: 0 },
  );
  slides.forEach((s) => io.observe(s));

  // the engine fires this on every index change; it covers the first paint too
  window.addEventListener('pxp:slide', (ev) => {
    const d = (ev as CustomEvent<{ el?: HTMLElement }>).detail;
    if (d?.el) run(d.el);
  });
}

/* ── stage switch: the KPI numbers run from the old stage's value ─────────── */

function watchStages(): void {
  const kpis = Array.from(document.querySelectorAll<HTMLElement>('.pf-kpi'));
  if (!kpis.length) return;

  /** Last value shown, per KPI cell, so a switch continues rather than restarts. */
  const last: number[] = [];

  const visible = () => kpis.find((k) => getComputedStyle(k).display !== 'none');

  const remember = () => {
    const v = visible();
    if (!v) return;
    v.querySelectorAll<HTMLElement>('[data-count]').forEach((cell, i) => {
      const p = parts(cell.dataset.count ?? '');
      if (p) last[i] = p.value;
    });
  };

  const radio = document.querySelector<HTMLInputElement>('input[name="pf-stage"]');
  if (!radio) return;
  document.querySelectorAll<HTMLInputElement>('input[name="pf-stage"]').forEach((r) => {
    r.addEventListener('change', () => {
      // `change` fires after :checked moves, so the new panel is already visible
      const v = visible();
      if (!v) return;
      v.querySelectorAll<HTMLElement>('[data-count]').forEach((cell, i) => {
        const p = parts(cell.dataset.count ?? '');
        if (!p) return;
        const from = last[i] ?? 0;
        tween(cell, from, p.value, 560);
        last[i] = p.value;
      });
    });
  });

  remember();
}

/* ── crosshair + tooltip on the NAV / VN-Index line ───────────────────────── */

type Pt = { x: number; y: number; y2: number; d: string; nav: number; pf: number; vn: number };

function watchCrosshair(): void {
  const svg = document.querySelector<SVGSVGElement>('svg[data-plot="growth"]');
  const fig = svg?.closest('.pf-mainfig');
  if (!svg || !fig) return;

  const pts: Pt[] = JSON.parse(svg.dataset.points ?? '[]');
  if (!pts.length) return;

  const group = svg.querySelector<SVGGElement>('.pf-x');
  const line = svg.querySelector<SVGLineElement>('.pf-x-line');
  const dotPf = svg.querySelector<SVGCircleElement>('.pf-x-pf');
  const dotVn = svg.querySelector<SVGCircleElement>('.pf-x-vn');
  const tip = fig.querySelector<HTMLElement>('.pf-tip');
  const tipD = fig.querySelector<HTMLElement>('.pf-tip-d');
  const tipPf = fig.querySelector<HTMLElement>('.pf-tip-pf');
  const tipVn = fig.querySelector<HTMLElement>('.pf-tip-vn');
  if (!group || !line || !dotPf || !dotVn || !tip) return;

  const W = Number(svg.dataset.w ?? 620);
  const namePf = tip.dataset.pf ?? 'portfolio';
  const nameVn = tip.dataset.vn ?? 'VN-Index';
  const dmy = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  const money = (v: number) => Math.round(v).toLocaleString('en-US');
  /**
   * Client pixels → viewBox units.
   *
   * The panel is not the viewBox: 620×430 in a wider box means
   * `preserveAspectRatio="xMidYMid meet"` letterboxes it, so the drawing sits
   * inside ~76px of empty margin on each side. Dividing by `box.width` instead
   * of the drawn width shifted the crosshair by half a session — it reported
   * 26/03 when the pointer was on 20/03. The SVG's own CTM knows about the
   * letterbox, the CSS scale on `.deck`, and anything else; use it.
   */
  const toViewBox = (clientX: number): number => {
    const ctm = svg.getScreenCTM();
    if (!ctm) {
      const b = svg.getBoundingClientRect();
      return ((clientX - b.left) / b.width) * W;
    }
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = 0;
    return pt.matrixTransform(ctm.inverse()).x;
  };

  /**
   * Where the pointer is, in the tooltip's own coordinate space.
   *
   * `--tx` becomes the tooltip's `left`, and the tooltip lives inside the deck
   * stage, which is scaled by a CSS transform to fit the viewport. Mixing a
   * screen-pixel offset into a scaled box multiplies it twice: at 0.87 scale a
   * pointer halfway across the plot put the card at ~87% of the way. Divide by
   * the stage scale so the value means what `left` means.
   */
  const localX = (clientX: number): number => {
    const el = fig as HTMLElement;
    const box = el.getBoundingClientRect();
    const scale = el.offsetWidth ? box.width / el.offsetWidth : 1;
    return (clientX - box.left) / (scale || 1);
  };

  const show = (i: number, clientX: number) => {
    const p = pts[i];
    line.setAttribute('x1', String(p.x));
    line.setAttribute('x2', String(p.x));
    dotPf.setAttribute('cx', String(p.x));
    dotPf.setAttribute('cy', String(p.y));
    dotVn.setAttribute('cx', String(p.x));
    dotVn.setAttribute('cy', String(p.y2));
    group.classList.add('on');

    if (tipD) tipD.textContent = dmy(p.d);
    if (tipPf) tipPf.textContent = `${namePf} ${p.pf.toFixed(1)} · ${money(p.nav)} VND`;
    if (tipVn) tipVn.textContent = `${nameVn} ${p.vn.toFixed(1)}`;

    // place the tooltip on the opposite side of the pointer so it never covers it
    const left = localX(clientX);
    tip.style.setProperty('--tx', `${Math.round(left)}px`);
    tip.dataset.side = left > (fig as HTMLElement).offsetWidth * 0.62 ? 'l' : 'r';
    tip.classList.add('on');
  };

  const hide = () => {
    group.classList.remove('on');
    tip.classList.remove('on');
  };

  svg.addEventListener('pointermove', (ev) => {
    // Deliberately NOT gated on prefers-reduced-motion. The crosshair is
    // information — it is the only way to read a session's NAV — and deck.css
    // already strips its transition under reduce, so it appears instantly
    // instead of fading. Bailing out here made the chart unreadable for anyone
    // who asked for less motion, which is the opposite of the intent.
    const vx = toViewBox(ev.clientX);
    let best = 0;
    let bestD = Infinity;
    pts.forEach((p, i) => {
      const d = Math.abs(p.x - vx);
      if (d < bestD) { bestD = d; best = i; }
    });
    show(best, ev.clientX);
  });
  svg.addEventListener('pointerleave', hide);
  svg.addEventListener('blur', hide);

  // keyboard: the same reading, without a pointer
  svg.setAttribute('tabindex', '0');
  let ki = pts.length - 1;
  svg.addEventListener('keydown', (ev) => {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    ev.preventDefault();
    ki = Math.max(0, Math.min(pts.length - 1, ki + (ev.key === 'ArrowRight' ? 1 : -1)));
    // map the chosen point back to the screen through the same matrix, so the
    // tooltip lands under the dot rather than at a re-derived guess
    const p = pts[ki];
    const ctm = svg.getScreenCTM();
    let px = 0;
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = p.x;
      pt.y = 0;
      px = pt.matrixTransform(ctm).x;
    }
    show(ki, px);
  });
}

/* ── copy the email ───────────────────────────────────────────────────────── */

function watchCopy(): void {
  const toast = document.getElementById('toast');
  const ok = document.body.dataset.copied ?? 'Copied';
  const fail = document.body.dataset.copyFailed ?? 'Copy failed';

  let timer = 0;
  const say = (msg: string) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('on');
    window.clearTimeout(timer);
    timer = window.setTimeout(() => toast.classList.remove('on'), 2200);
  };

  /** execCommand path — also the fallback when the async API is denied. */
  const legacy = (value: string): boolean => {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let worked = false;
    try {
      worked = document.execCommand('copy');
    } catch {
      worked = false;
    }
    ta.remove();
    return worked;
  };

  document.querySelectorAll<HTMLElement>('[data-copy]').forEach((el) => {
    el.addEventListener('click', (ev) => {
      // A plain POINTER click copies — that is what the hint promises, and a
      // recruiter on a locked-down machine wants the address on the clipboard,
      // not a popup mail window.
      //
      // Everything else must keep the link's real behaviour:
      //   - modifier-click  → open the mail client in a new tab/window
      //   - keyboard Enter  → also the mail client. A keyboard activation fires
      //     a click with detail === 0 and no modifier keys, so testing only for
      //     modifiers swallowed it and the comment below was a lie. `detail`
      //     is the discriminator: it counts clicks, so a pointer press is ≥1.
      const modified = ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey;
      const fromKeyboard = ev.detail === 0;
      if (modified || fromKeyboard) return;
      ev.preventDefault();
      const value = el.dataset.copy ?? '';
      const fallback = () => say(legacy(value) ? ok : fail);

      if (navigator.clipboard?.writeText) {
        // Denied permissions, an insecure origin and a headless browser all
        // land in the rejection branch — the old path still works there.
        navigator.clipboard.writeText(value).then(() => say(ok), fallback);
      } else {
        fallback();
      }
    });

    // The link is a mailto:; make the copy behaviour discoverable to a screen
    // reader, not just to a mouse hovering the title attribute.
    const hint = el.dataset.copyHint;
    if (hint) el.setAttribute('aria-description', hint);
  });
}

/* ── boot ─────────────────────────────────────────────────────────────────── */

function bootMotion(): void {
  watchSlides();
  watchStages();
  watchCrosshair();
  watchCopy();

  // a slide already on screen when the page loads never fires a class change
  const first = document.querySelector<HTMLElement>('.slide.active');
  if (first) {
    for (const el of first.querySelectorAll<HTMLElement>('[data-count]')) countUp(el);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootMotion, { once: true });
} else {
  bootMotion();
}
