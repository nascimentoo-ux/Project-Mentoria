import {
  orderParams,
  getOrder,
  mockComplete,
  orderPageUrl,
  formatMoney,
} from './api.js';
import { statusToPath } from '../../shared/payment.js';

const { orderId, token } = orderParams();
const planEl = document.getElementById('mock-plan');
const valueEl = document.getElementById('mock-value');
const idEl = document.getElementById('mock-id');
const errEl = document.getElementById('flow-error');

function showError(msg) {
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.classList.remove('flow-hidden');
}

async function refresh() {
  if (!orderId || !token) {
    showError('Pedido ou token ausente na URL.');
    return null;
  }
  const { order } = await getOrder(orderId, token);
  if (planEl) planEl.textContent = order.planName || order.planId;
  if (valueEl) valueEl.textContent = formatMoney(order.amountCents);
  if (idEl) idEl.textContent = order.id;
  return order;
}

async function complete(status) {
  const btn = document.activeElement;
  if (btn?.classList?.contains('flow-btn')) btn.classList.add('is-busy');
  try {
    const { order } = await mockComplete(orderId, token, status);
    const path = statusToPath(order.paymentStatus);
    window.location.assign(orderPageUrl(path, order.id, token));
  } catch (err) {
    showError(err.message || String(err));
    if (btn?.classList?.contains('flow-btn')) btn.classList.remove('is-busy');
  }
}

document.getElementById('btn-paid')?.addEventListener('click', () => complete('paid'));
document.getElementById('btn-pending')?.addEventListener('click', () => complete('pending'));
document.getElementById('btn-failed')?.addEventListener('click', () => complete('failed'));
document.getElementById('btn-canceled')?.addEventListener('click', () => complete('canceled'));

refresh().catch((err) => showError(err.message || String(err)));
