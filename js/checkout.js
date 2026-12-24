import { startCheckout, goToCheckout } from './flow/api.js';

/**
 * Intercepta CTAs de plano: data-plan-id → /api/checkout/start → checkoutUrl.
 * Fallback HTML já aponta para /pagamento/iniciar.html?plan=…
 */
export function initPlanCheckout() {
  document.querySelectorAll('[data-plan-id]').forEach((el) => {
    el.addEventListener('click', async (e) => {
      const planId = el.getAttribute('data-plan-id');
      if (!planId) return;

      // deixa o href de fallback se a API falhar
      e.preventDefault();
      el.classList.add('is-busy');
      try {
        const start = await startCheckout(planId);
        goToCheckout(start.checkoutUrl);
      } catch (err) {
        console.error(err);
        window.location.assign(`/pagamento/iniciar.html?plan=${encodeURIComponent(planId)}`);
      } finally {
        el.classList.remove('is-busy');
      }
    });
  });
}
