import {
  orderParams,
  getOrder,
  orderPageUrl,
  formatMoney,
} from './api.js';
import {
  PENDING_WAIT_MS,
  pendingRemainingMs,
  formatCountdown,
  statusToPath,
} from '../../shared/payment.js';

const { orderId, token } = orderParams();
const titleEl = document.getElementById('flow-title');
const ledeEl = document.getElementById('flow-lede');
const planEl = document.getElementById('meta-plan');
const valueEl = document.getElementById('meta-value');
const idEl = document.getElementById('meta-id');
const countdownEl = document.getElementById('countdown');
const ringProgress = document.getElementById('ring-progress');
const verifyBtn = document.getElementById('btn-verify');
const errEl = document.getElementById('flow-error');

const CIRC = 2 * Math.PI * 62; // r=62

function showError(msg) {
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.classList.remove('flow-hidden');
}

function fillMeta(order) {
  if (planEl) planEl.textContent = order.planName || order.planId || '—';
  if (valueEl) valueEl.textContent = formatMoney(order.amountCents);
  if (idEl) {
    const short = String(order.id || '').replace(/^ord_/, '');
    idEl.textContent = short.slice(0, 10) || order.id;
  }
}

function updateCountdown(order, now = Date.now()) {
  const remain = pendingRemainingMs(order.createdAt, now);
  if (countdownEl) countdownEl.textContent = formatCountdown(remain);
  if (ringProgress) {
    const pct = Math.min(1, remain / PENDING_WAIT_MS);
    ringProgress.style.strokeDasharray = String(CIRC);
    ringProgress.style.strokeDashoffset = String(CIRC * (1 - pct));
  }
  return remain;
}

function redirectFor(order) {
  if (order.paymentStatus === 'pending') return false;
  const path = statusToPath(order.paymentStatus);
  window.location.replace(orderPageUrl(path, order.id, token));
  return true;
}

let latestOrder = null;
let pollTimer = null;
let tickTimer = null;

async function verify({ silent = false } = {}) {
  if (!orderId || !token) {
    showError('Pedido ou token ausente.');
    return;
  }
  if (!silent && verifyBtn) verifyBtn.classList.add('is-busy');
  try {
    const { order } = await getOrder(orderId, token);
    latestOrder = order;
    fillMeta(order);
    if (redirectFor(order)) return;
    updateCountdown(order);
    if (errEl) errEl.classList.add('flow-hidden');
  } catch (err) {
    if (!silent) showError(err.message || String(err));
  } finally {
    if (verifyBtn) verifyBtn.classList.remove('is-busy');
  }
}

function startTimers() {
  tickTimer = setInterval(() => {
    if (!latestOrder) return;
    const remain = updateCountdown(latestOrder);
    if (remain <= 0) verify({ silent: true });
  }, 1000);

  pollTimer = setInterval(() => verify({ silent: true }), 3500);
}

verifyBtn?.addEventListener('click', (e) => {
  e.preventDefault();
  verify({ silent: false });
});

if (titleEl) titleEl.textContent = 'Aguardando pagamento';
if (ledeEl) {
  ledeEl.textContent =
    'Estamos confirmando seu pagamento na plataforma. Você pode voltar aqui a qualquer momento.';
}

verify().then(startTimers);
