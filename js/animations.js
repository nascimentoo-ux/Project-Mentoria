export function initAnimations() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollEls = [...document.querySelectorAll('.reveal, .reveal-stagger')];
  const root = document.documentElement;

  function revealNow(el) {
    if (!el || el.classList.contains('in')) return;
    el.classList.add('in');
  }

  function startEntrance() {
    root.classList.remove('anim-ready');
    requestAnimationFrame(() => {
      root.classList.add('anim-ready');
    });
  }

  if (reduced) {
    root.classList.add('anim-ready');
    scrollEls.forEach((el) => el.classList.add('in'));
    return;
  }

  if (!('IntersectionObserver' in window)) {
    root.classList.add('anim-ready');
    scrollEls.forEach((el) => el.classList.add('in'));
    return;
  }

  /*
    Dispara um pouco antes do bloco centralizar — evita tela “vazia”
    e o pulo de aparecer sólido de uma vez no meio da viewport.
  */
  const io = new IntersectionObserver(
    (entries) => {
      const hits = [];
      entries.forEach((entry) => {
        if (entry.isIntersecting) hits.push(entry.target);
      });
      if (!hits.length) return;
      requestAnimationFrame(() => {
        hits.forEach((el) => {
          revealNow(el);
          io.unobserve(el);
        });
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px 12% 0px' }
  );

  scrollEls.forEach((el) => io.observe(el));

  /* Nav / âncora: pré-revela a seção alvo pra não chegar em conteúdo invisível */
  function revealInSection(section) {
    if (!section) return;
    section.querySelectorAll('.reveal, .reveal-stagger').forEach((el) => {
      revealNow(el);
      io.unobserve(el);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href === '#' || href === '#hero') return;
    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    a.addEventListener('click', () => {
      /* no próximo frame, depois do scroll começar */
      requestAnimationFrame(() => revealInSection(target));
    });
  });

  window.elite40RevealSection = revealInSection;

  requestAnimationFrame(() => {
    requestAnimationFrame(startEntrance);
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) startEntrance();
  });
}
