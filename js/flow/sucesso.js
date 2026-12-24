import { orderParams, getOrder, orderPageUrl, formatMoney } from './api.js';
import { statusToPath } from '../../shared/payment.js';

const { orderId, token } = orderParams();
const planEl = document.getElementById('meta-plan');
const valueEl = document.getElementById('meta-value');
const idEl = document.getElementById('meta-id');
const quizBtn = document.getElementById('btn-quiz');
const errEl = document.getElementById('flow-error');

function showError(msg) {
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.classList.remove('flow-hidden');
}

async function main() {
  if (!orderId || !token) {
    showError('Pedido ou token ausente.');
    return;
  }
  try {
    const { order } = await getOrder(orderId, token);
    if (order.paymentStatus !== 'paid') {
      const path = statusToPath(order.paymentStatus);
      window.location.replace(orderPageUrl(path, order.id, token));
      return;
    }
    if (planEl) planEl.textContent = order.planName || order.planId;
    if (valueEl) valueEl.textContent = formatMoney(order.amountCents);
    if (idEl) idEl.textContent = order.id.replace(/^ord_/, '').slice(0, 10);
    if (quizBtn) {
      quizBtn.href = orderPageUrl('/questionario/index.html', order.id, token);
    }
  } catch (err) {
    showError(err.message || String(err));
  }
}

main();
