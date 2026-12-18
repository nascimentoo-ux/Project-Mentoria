export function initAnimations() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollEls = document.querySelectorAll('.reveal, .reveal-stagger');
  const root = document.documentElement;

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

  /* dispara quando o bloco já está um pouco na viewport — reveal perceptível ao descer */
  const io = new IntersectionObserver(
    (entries) => {
      const hits = [];
      entries.forEach((entry) => {
        if (entry.isIntersecting) hits.push(entry.target);
      });
      if (!hits.length) return;
      requestAnimationFrame(() => {
        hits.forEach((el) => {
          el.classList.add('in');
          io.unobserve(el);
        });
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -8% 0px' }
  );

  scrollEls.forEach((el) => io.observe(el));

  /* dispara animações após paint — também repete no F5/back-forward cache */
  requestAnimationFrame(() => {
    requestAnimationFrame(startEntrance);
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) startEntrance();
  });
}
