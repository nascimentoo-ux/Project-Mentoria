import { orderParams, startCheckout, goToCheckout } from './api.js';

const statusEl = document.getElementById('flow-status');
const errEl = document.getElementById('flow-error');

function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

async function main() {
  const { planId } = orderParams();
  const plan = planId || 'protocolo-1';
  setStatus('Abrindo checkout…');

  try {
    const start = await startCheckout(plan);
    if (!start.checkoutUrl) {
      throw new Error('Checkout sem URL');
    }
    setStatus('Redirecionando…');
    goToCheckout(start.checkoutUrl);
  } catch (err) {
    console.error(err);
    setStatus('Não foi possível iniciar o pagamento.');
    if (errEl) {
      errEl.textContent = err.message || String(err);
      errEl.classList.remove('flow-hidden');
    }
  }
}

main();
