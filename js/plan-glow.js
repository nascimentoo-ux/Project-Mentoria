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
