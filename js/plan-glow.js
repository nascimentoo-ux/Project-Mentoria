/* Luz dos planos 02 e 05: o mesmo brilho cônico de antes, em pixels por segundo. */
const LOOP_MS = 7000;
/* o pico do degradê fica a 12% da volta depois do ângulo inicial */
const PEAK_DEG = 0.12 * 360;

function pointOnRect(dist, width, height) {
  const perim = 2 * (width + height);
  let d = ((dist % perim) + perim) % perim;
  if (d <= width) return { x: d, y: 0 };
  d -= width;
  if (d <= height) return { x: width, y: d };
  d -= height;
  if (d <= width) return { x: width - d, y: height };
  d -= width;
  return { x: 0, y: height - d };
}

function angleOf(point, width, height) {
  const dx = point.x - width / 2;
  const dy = point.y - height / 2;
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

export function initPlanGlow() {
  const cards = [...document.querySelectorAll('.plan-cell.is-popular, .plan-cell.is-featured')];
  if (!cards.length) return;

  const desktop = window.matchMedia('(min-width: 980px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  let start = 0;

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    cards.forEach((card) => card.style.removeProperty('--plan-glow-angle'));
  }

  function frame(now) {
    if (!start) start = now;
    const t = ((now - start) % LOOP_MS) / LOOP_MS;
    cards.forEach((card) => {
      const width = card.clientWidth;
      const height = card.clientHeight;
      if (width < 8 || height < 8) return;
      const perim = 2 * (width + height);
      const point = pointOnRect(t * perim, width, height);
      const angle = angleOf(point, width, height) - PEAK_DEG;
      card.style.setProperty('--plan-glow-angle', `${angle}deg`);
    });
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    stop();
    if (!desktop.matches || reduced.matches) return;
    start = 0;
    raf = requestAnimationFrame(frame);
  }

  sync();
  desktop.addEventListener('change', sync);
  reduced.addEventListener('change', sync);
}

/* Cards largos: mesma luz dos planos, com o comprimento medido na borda
   para não esticar nos lados longos nem encolher nos curtos. */
const GLOW_LENGTH = 0.26; /* fração do contorno ocupada pela luz */
const TAG_GLOW_LENGTH = 0.34;
const GLOW_STOPS = [
  [0, [73, 202, 255, 0]],
  [6 / 28, [73, 202, 255, 0.28]],
  [12 / 28, [73, 202, 255, 1]],
  [18 / 28, [0, 168, 235, 0.7]],
  [1, [0, 168, 235, 0]],
];

function glowColor(f) {
  let i = 1;
  while (i < GLOW_STOPS.length - 1 && f > GLOW_STOPS[i][0]) i++;
  const [f0, c0] = GLOW_STOPS[i - 1];
  const [f1, c1] = GLOW_STOPS[i];
  const k = Math.min(1, Math.max(0, (f - f0) / (f1 - f0)));
  const [r, g, b, a] = c0.map((v, n) => v + (c1[n] - v) * k);
  return `rgba(${r.toFixed(0)},${g.toFixed(0)},${b.toFixed(0)},${a.toFixed(3)})`;
}

function glowGradient(peak, width, height, fraction = GLOW_LENGTH) {
  const perim = 2 * (width + height);
  const length = perim * fraction;
  const begin = peak - length * (12 / 28);
  const marks = new Set(GLOW_STOPS.map(([f]) => f));
  for (let i = 1; i < 16; i++) marks.add(i / 16);
  /* um ponto em cada canto mantém a luz contínua na virada */
  [0, width, width + height, 2 * width + height].forEach((corner) => {
    const f = ((((corner - begin) % perim) + perim) % perim) / length;
    if (f > 0 && f < 1) marks.add(f);
  });
  const angleAt = (f) => angleOf(pointOnRect(begin + f * length, width, height), width, height);
  const from = angleAt(0);
  const stops = [...marks]
    .sort((a, b) => a - b)
    .map((f) => `${glowColor(f)} ${((((angleAt(f) - from) % 360) + 360) % 360).toFixed(2)}deg`);
  return `conic-gradient(from ${from.toFixed(2)}deg, ${stops.join(', ')}, transparent 360deg)`;
}

/* `target` recebe o degradê; `card` dá as medidas */
function initGlow(target, card, fraction = GLOW_LENGTH) {
  if (!target || !card) return;

  const desktop = window.matchMedia('(min-width: 980px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  let visible = false;
  let width = 0;
  let height = 0;

  function paint(t) {
    if (width < 8 || height < 8) return;
    target.style.setProperty('--border-glow', glowGradient(t * 2 * (width + height), width, height, fraction));
  }

  function frame(now) {
    paint((now % LOOP_MS) / LOOP_MS);
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (!desktop.matches) {
      target.style.removeProperty('--border-glow');
      return;
    }
    if (reduced.matches) {
      paint(0.2);
      return;
    }
    paint((performance.now() % LOOP_MS) / LOOP_MS);
    if (visible) raf = requestAnimationFrame(frame);
  }

  new ResizeObserver(() => {
    width = card.offsetWidth;
    height = card.offsetHeight;
    sync();
  }).observe(card);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(target);
  desktop.addEventListener('change', sync);
  reduced.addEventListener('change', sync);
}

export function initBorderGlow() {
  const featured = document.querySelector('#beneficios .bento-card.bento-featured');
  initGlow(featured, featured);
  /* um único degradê no grupo mantém os quatro cards do ciclo sincronizados */
  const cycle = document.querySelector('.method-cycle');
  initGlow(cycle, cycle && cycle.querySelector('li'));
  /* tags do fundador: cada uma usa as próprias medidas e o mesmo relógio,
     então a luz fica no mesmo ponto relativo em todas. A luz ocupa um
     trecho um pouco maior do contorno para continuar visível no tamanho menor. */
  document.querySelectorAll('.founder-tags span').forEach((tag) => initGlow(tag, tag, TAG_GLOW_LENGTH));
}
