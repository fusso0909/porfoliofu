/**
 * Deck engine — modes, navigation, deep links.
 *
 * Deck mode: one fixed 1920x1080 stage, scaled to fit the viewport.
 * Read mode: the same pages stacked, natural document scroll.
 * Doc mode: forced for narrow viewports (real phone widths), single column.
 *
 * Behaviour is unchanged from the single-file original; the only structural
 * change is that mode state is recomputed instead of hoisted via `var`.
 */

type Mode = 'deck' | 'read' | 'doc';

/**
 * Slide names come from the page itself: DeckPage renders each section with an
 * `aria-label` in the page's own language, so the dots, the aria-live text and
 * the deep-link names can never fall out of step with the slide headings.
 */
function namesFromDeck(slides: HTMLElement[]): string[] {
  return slides.map((s, i) => s.getAttribute('aria-label') || `Slide ${i + 1}`);
}

const memStore: Record<string, string> = {};

function storeGet(key: string, fallback: string): string {
  try {
    const v = window.sessionStorage.getItem(key);
    return v !== null ? v : fallback;
  } catch {
    return Object.prototype.hasOwnProperty.call(memStore, key) ? memStore[key] : fallback;
  }
}

function storeSet(key: string, value: string | number): void {
  memStore[key] = String(value);
  try {
    window.sessionStorage.setItem(key, String(value));
  } catch {
    /* sandboxed iframe — memory store already holds it */
  }
}

function bootDeck(): void {
  const slides = Array.from(document.querySelectorAll<HTMLElement>('.slide'));
  const dotsWrap = document.getElementById('dots');
  const pg = document.getElementById('pg');
  const pgt = document.getElementById('pgt');
  const prog = document.getElementById('prog');
  const hint = document.getElementById('hint');
  const deck = document.getElementById('deck');
  const btnPrev = document.getElementById('btnPrev') as HTMLButtonElement | null;
  const btnNext = document.getElementById('btnNext') as HTMLButtonElement | null;
  const ctrl = document.getElementById('ctrl');
  const live = document.getElementById('live');

  if (!slides.length || !deck || !dotsWrap || !pg || !pgt || !prog || !btnPrev || !btnNext) return;

  const N = slides.length;
  const NAMES = namesFromDeck(slides);
  let cur = 0;
  let lock = false;

  pgt.textContent = String(N).padStart(2, '0');

  const mqNarrow = window.matchMedia('(max-width:1024px), (max-height:560px)');
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userMode: 'deck' | 'read' = storeGet('pxp-mode', 'deck') === 'read' ? 'read' : 'deck';

  const mode = (): Mode => (mqNarrow.matches ? 'doc' : userMode);
  const motion = (): ScrollBehavior => (mqReduce.matches ? 'auto' : 'smooth');

  /* ── nav dots ── */
  slides.forEach((slide, i) => {
    const b = document.createElement('button');
    const label = NAMES[i] ?? slide.getAttribute('aria-label') ?? `Slide ${i + 1}`;
    b.type = 'button';
    // The visible dot is just a number; this is the only thing a screen reader
    // reads for it, so it must be in the page's language. The template comes
    // from <body data-dot-tpl>, not from a literal — a hard-coded "Slide {i}:"
    // made all eight dots on /vi/ announce English.
    const dotTpl = document.body.dataset.dotTpl || 'Slide {i}: {name}';
    b.setAttribute('aria-label', dotTpl.replace('{i}', String(i + 1)).replace('{name}', label));
    b.innerHTML = `<i></i><span class="tip">${label}</span>`;
    b.addEventListener('click', () => navigate(i));
    dotsWrap.appendChild(b);
  });

  const dots = Array.from(dotsWrap.children);

  /* ── deck mode: one page scaled to fit the window ── */
  function layoutDeck(): void {
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    if (!vw || !vh) return;
    const s = Math.min(vw / 1920, vh / 1080);
    deck!.style.transform =
      `translate3d(${Math.round((vw - 1920 * s) / 2)}px,${Math.round((vh - 1080 * s) / 2)}px,0) scale(${s})`;
  }

  /* ── read mode: the same pages stacked, scaled to width ── */
  function readScale(): number {
    const vw = document.documentElement.clientWidth || 1920;
    return Math.min(1, vw / 1920);
  }

  function layoutRead(): void {
    const vw = document.documentElement.clientWidth || 1920;
    const k = readScale();
    const ox = Math.max(0, Math.round((vw - 1920 * k) / 2));
    deck!.style.transform = `translate3d(${ox}px,0,0) scale(${k})`;
    deck!.style.height = `${N * 1080 * k}px`;
    slides.forEach((s, i) => {
      s.style.top = `${i * 1080}px`;
    });
  }

  /* ── indicators ── */
  function setIndex(i: number, quiet = false): void {
    i = Math.max(0, Math.min(N - 1, i));
    const changed = i !== cur;
    cur = i;
    pg!.textContent = String(i + 1).padStart(2, '0');

    if (mode() === 'deck') {
      slides.forEach((s, k) => {
        s.classList.toggle('active', k === i);
        s.classList.toggle('prev', k < i);
      });
      prog!.style.transform = `scaleX(${N > 1 ? i / (N - 1) : 1})`;
      if (i > 0) hint?.classList.add('gone');
    }

    dots.forEach((d, k) => {
      if (k === i) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });

    btnPrev!.disabled = i === 0;
    btnNext!.disabled = i === N - 1;

    if (changed && !quiet && live) {
      const tpl = live.dataset.tpl || 'Slide {i} of {n}, {name}';
      live.textContent = tpl
        .replace('{i}', String(i + 1))
        .replace('{n}', String(N))
        .replace('{name}', NAMES[i]);
    }

    storeSet('pxp-slide', i);
    try {
      history.replaceState(null, '', `#s${i + 1}`);
    } catch {
      /* file:// in some browsers blocks replaceState */
    }

    // tell the motion script which slide is live, so its numbers can run
    try {
      window.dispatchEvent(new CustomEvent('pxp:slide', { detail: { el: slides[i], i } }));
    } catch {
      /* very old engines: the MutationObserver path still covers deck mode */
    }
  }

  function scrollToSlide(i: number, smooth: boolean): void {
    const m = mode();
    if (m === 'read') {
      window.scrollTo({ top: Math.round(i * 1080 * readScale()), behavior: smooth ? motion() : 'auto' });
    } else if (m === 'doc') {
      // One page per screen: land on the slide's own top edge so the
      // scroll-snap has nothing to correct for.
      const el = slides[i];
      let y = 0;
      let n: HTMLElement | null = el;
      while (n) {
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
        if (n && n.id === 'deck') break;
      }
      window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: smooth ? motion() : 'auto' });
    }
  }

  function navigate(i: number): void {
    i = Math.max(0, Math.min(N - 1, i));
    if (mode() === 'deck') {
      if (i === cur) return;
      lock = true;
      window.setTimeout(() => {
        lock = false;
      }, 420);
      setIndex(i);
    } else {
      setIndex(i);
      scrollToSlide(i, true);
    }
  }

  /* ── mode switching ── */
  function apply(): void {
    const m = mode();
    ['mode-deck', 'mode-read', 'mode-doc'].forEach((c) => {
      document.documentElement.classList.remove(c);
      document.body.classList.remove(c);
    });
    document.documentElement.classList.add(`mode-${m}`);
    document.body.classList.add(`mode-${m}`);

    deck!.style.transform = '';
    deck!.style.height = '';
    slides.forEach((s) => {
      s.style.top = '';
    });

    if (m === 'deck') {
      layoutDeck();
      watch(false);
    } else if (m === 'read') {
      layoutRead();
      watch(true);
    } else {
      watch(true);
    }

    if (ctrl) {
      Array.from(ctrl.children).forEach((b) => {
        const el = b as HTMLElement;
        const on = el.dataset.mode === userMode;
        el.classList.toggle('on', on);
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
  }

  /* ── which page is on screen while scrolling ── */
  let io: IntersectionObserver | null = null;

  function watch(on: boolean): void {
    if (on) {
      if (io || !('IntersectionObserver' in window)) return;
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            const i = slides.indexOf(en.target as HTMLElement);
            if (i > -1 && i !== cur) setIndex(i);
          });
        },
        { rootMargin: '-46% 0px -46% 0px', threshold: 0 },
      );
      slides.forEach((s) => io!.observe(s));
    } else if (io) {
      io.disconnect();
      io = null;
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (mode() === 'deck') return;
      const d = document.documentElement;
      const max = d.scrollHeight - d.clientHeight || 1;
      const top = window.pageYOffset || d.scrollTop || 0;
      prog!.style.transform = `scaleX(${Math.max(0, Math.min(1, top / max))})`;
    },
    { passive: true },
  );

  /* ── wheel / trackpad: deck mode only, read + doc scroll natively ── */
  let acc = 0;
  let accT = 0;
  window.addEventListener(
    'wheel',
    (e) => {
      if (mode() !== 'deck' || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (lock) return;
      const now = Date.now();
      if (now - accT > 240) acc = 0;
      accT = now;
      acc += Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(acc) > 46) {
        navigate(cur + (acc > 0 ? 1 : -1));
        acc = 0;
      }
    },
    { passive: false },
  );

  /* ── keyboard ── */
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
    const t = e.target as HTMLElement | null;
    const tag = t && t.tagName ? t.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'PageDown' || k === ' ') {
      e.preventDefault();
      navigate(cur + 1);
    } else if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'PageUp') {
      e.preventDefault();
      navigate(cur - 1);
    } else if (k === 'Home') {
      e.preventDefault();
      navigate(0);
    } else if (k === 'End') {
      e.preventDefault();
      navigate(N - 1);
    }
  });

  /* ── touch swipe: deck mode only, so pinch-zoom stays available ── */
  let tx: number | null = null;
  let ty: number | null = null;
  window.addEventListener(
    'touchstart',
    (e) => {
      if (mode() !== 'deck' || !e.touches || !e.touches.length) return;
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
    },
    { passive: true },
  );
  window.addEventListener(
    'touchend',
    (e) => {
      if (mode() !== 'deck' || ty === null || !e.changedTouches || !e.changedTouches.length) return;
      const dx = (tx ?? 0) - e.changedTouches[0].clientX;
      const dy = ty - e.changedTouches[0].clientY;
      const d = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      if (Math.abs(d) > 42) navigate(cur + (d > 0 ? 1 : -1));
      tx = null;
      ty = null;
    },
    { passive: true },
  );

  /* keep keyboard focus inside an embedding iframe */
  window.addEventListener('pointerdown', () => {
    try {
      window.focus();
    } catch {
      /* ignore */
    }
  }, { passive: true });

  btnPrev.addEventListener('click', () => navigate(cur - 1));
  btnNext.addEventListener('click', () => navigate(cur + 1));

  if (ctrl) {
    Array.from(ctrl.children).forEach((b) => {
      const el = b as HTMLElement;
      el.addEventListener('click', () => {
        userMode = el.dataset.mode === 'read' ? 'read' : 'deck';
        storeSet('pxp-mode', userMode);
        apply();
        setIndex(cur, true);
        if (mode() !== 'deck') scrollToSlide(cur, false);
      });
    });
  }

  /* ── deep links: #s4 opens page 4 ── */
  let start = 0;
  const m0 = location.hash.match(/^#s(\d+)$/);
  if (m0) start = parseInt(m0[1], 10) - 1;
  else start = parseInt(storeGet('pxp-slide', '0'), 10);
  if (Number.isNaN(start)) start = 0;

  let lastMode: Mode = mode();

  apply();
  lastMode = mode();
  setIndex(start, true);

  function settle(): void {
    const m = mode();
    if (m === 'deck') layoutDeck();
    else if (m === 'read') layoutRead();
    setIndex(cur, true);
    if (m !== 'deck') scrollToSlide(cur, false);
    if (cur === 0) hint?.classList.remove('gone');
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      window.setTimeout(settle, 60);
    });
  }
  window.addEventListener('load', () => {
    window.setTimeout(settle, 0);
  });

  window.addEventListener('hashchange', () => {
    const m = location.hash.match(/^#s(\d+)$/);
    if (m) navigate(parseInt(m[1], 10) - 1);
  });

  /* ── language switch keeps the slide you were on ── */
  const langsw = document.getElementById('langsw') as HTMLAnchorElement | null;
  if (langsw) {
    langsw.addEventListener('click', () => {
      const h = location.hash.match(/^#s\d+$/);
      if (h) langsw.href = langsw.href.split('#')[0] + h[0];
    });
  }

  let rzT = 0;
  function onResize(): void {
    window.clearTimeout(rzT);
    rzT = window.setTimeout(() => {
      const m = mode();
      if (m !== lastMode) {
        lastMode = m;
        apply(); /* breakpoint crossed: re-apply layout */
      }
      if (m === 'deck') layoutDeck();
      else if (m === 'read') {
        layoutRead();
        window.scrollTo(0, Math.round(cur * 1080 * readScale()));
      }
      setIndex(cur, true);
    }, 120);
  }

  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  if (mqNarrow.addEventListener) mqNarrow.addEventListener('change', onResize);
  else (mqNarrow as MediaQueryList & { addListener?: (cb: () => void) => void }).addListener?.(onResize);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootDeck, { once: true });
} else {
  bootDeck();
}
