export function initScroll() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) window.scrollTo(0, 0);
  });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let scrollRaf = 0;

  function headerOffset() {
    const hd = document.getElementById('hd');
    return (hd ? hd.offsetHeight : 80) + 12;
  }

  function cancelSmooth() {
    if (scrollRaf) {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = 0;
    }
  }

  /* easing polido (sem scroll-behavior global — evita jank no scroll de roda) */
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function animateScrollTo(targetY, { durationMs } = {}) {
    cancelSmooth();
    const startY = window.scrollY;
    const delta = targetY - startY;
    if (Math.abs(delta) < 2) {
      window.scrollTo(0, targetY);
      return;
    }

    const distance = Math.abs(delta);
    const duration = durationMs ?? Math.min(1400, Math.max(700, distance * 0.55));
    const t0 = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, startY + delta * easeInOutCubic(t));
      if (t < 1) {
        scrollRaf = requestAnimationFrame(frame);
      } else {
        scrollRaf = 0;
      }
    }

    scrollRaf = requestAnimationFrame(frame);
  }

  function scrollToTop(smooth) {
    if (smooth && !reduced) {
      animateScrollTo(0, { durationMs: 900 });
    } else {
      cancelSmooth();
      window.scrollTo(0, 0);
    }
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }

  function scrollToSection(id, { updateHash = true } = {}) {
    const el = document.getElementById(id);
    if (!el) return false;
    /* pré-revela antes do deslocamento — evita chegar em widgets invisíveis / “pulo” */
    if (typeof window.elite40RevealSection === 'function') {
      window.elite40RevealSection(el);
    } else {
      el.querySelectorAll('.reveal, .reveal-stagger').forEach((node) => {
        node.classList.add('in');
      });
    }
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset());
    if (reduced) {
      cancelSmooth();
      window.scrollTo(0, top);
    } else {
      animateScrollTo(top);
    }
    if (updateHash) history.pushState(null, '', `#${id}`);
    return true;
  }

  function closeMobileMenu() {
    const burger = document.getElementById('burger');
    const menu = document.getElementById('mmenu');
    if (!burger || !menu || !menu.classList.contains('open')) return;
    burger.classList.remove('open');
    menu.classList.remove('open');
    document.body.style.overflow = '';
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
  }

  document.querySelectorAll('a.brand, a[href="#hero"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      scrollToTop(true);
    });
  });

  /* Nav fixa + CTAs internos: smooth scroll com offset da barra */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href === '#' || href === '#hero') return;
    const id = href.slice(1);
    if (!id || !document.getElementById(id)) return;

    a.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      scrollToSection(id);
    });
  });

  /* usuário interrompe o easing se rolar/tocar no meio */
  window.addEventListener('wheel', cancelSmooth, { passive: true });
  window.addEventListener('touchstart', cancelSmooth, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'PageUp' ||
      e.key === 'PageDown' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      e.key === ' '
    ) {
      cancelSmooth();
    }
  });
}

/**
 * Esconde o CTA flutuante até “Ver o processo” sair pelo topo.
 * Assim não cobre texto em telas baixas nem compete com o botão em telas altas.
 */
export function initCtaFloatVisibility() {
  const floatBtn = document.getElementById('cta-float');
  const heroCta = document.querySelector('#hero .hero-cta-row');
  if (!floatBtn || !heroCta) return;

  const mq = window.matchMedia('(max-width: 899px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* reaparece quando a base do CTA do hero já passou ~do topo */
  const CLEARANCE = 64;

  function apply(hide) {
    if (!mq.matches) {
      floatBtn.style.opacity = '';
      floatBtn.style.pointerEvents = '';
      floatBtn.style.visibility = '';
      return;
    }
    floatBtn.style.opacity = hide ? '0' : '1';
    floatBtn.style.pointerEvents = hide ? 'none' : 'auto';
    floatBtn.style.visibility = hide ? 'hidden' : 'visible';
    if (!reduced) {
      floatBtn.style.transition = 'opacity .25s ease, visibility .25s ease';
    }
  }

  function update() {
    if (!mq.matches) {
      apply(false);
      return;
    }
    const bottom = heroCta.getBoundingClientRect().bottom;
    apply(bottom > CLEARANCE);
  }

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  mq.addEventListener?.('change', update);
}

export function initScrollProgress() {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.appendChild(bar);

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        bar.style.width = max > 0 ? `${(h.scrollTop / max) * 100}%` : '0%';
        ticking = false;
      });
    },
    { passive: true }
  );
}
