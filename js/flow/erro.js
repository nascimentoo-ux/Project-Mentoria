import { orderParams, getOrder, formatMoney } from './api.js';

const { orderId, token } = orderParams();
const planEl = document.getElementById('meta-plan');
const valueEl = document.getElementById('meta-value');
const idEl = document.getElementById('meta-id');
const ledeEl = document.getElementById('flow-lede');
const errEl = document.getElementById('flow-error');

function showError(msg) {
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.classList.remove('flow-hidden');
}

async function main() {
  if (!orderId || !token) return;
  try {
    const { order } = await getOrder(orderId, token);
    if (planEl) planEl.textContent = order.planName || order.planId;
    if (valueEl) valueEl.textContent = formatMoney(order.amountCents);
    if (idEl) idEl.textContent = order.id.replace(/^ord_/, '').slice(0, 10);
    if (ledeEl && order.expireReason === 'pending_timeout') {
      ledeEl.textContent =
        'O prazo de 1 hora para confirmar o pagamento expirou. Você pode escolher um plano novamente.';
    }
  } catch (err) {
    showError(err.message || String(err));
  }
}

main();
