import {
  orderParams,
  getOrder,
  orderPageUrl,
  formatMoney,
} from './api.js';
import {
  PENDING_WAIT_MS,
  pendingRemainingMs,
  statusToPath,
} from '../../shared/payment.js';
import { CONFIG } from '../config.js';

const { orderId, token } = orderParams();
const titleEl = document.getElementById('flow-title');
const ledeEl = document.getElementById('flow-lede');
const planEl = document.getElementById('meta-plan');
const valueEl = document.getElementById('meta-value');
const idEl = document.getElementById('meta-id');
const countdownEl = document.getElementById('countdown');
const ringProgress = document.getElementById('ring-progress');
const verifyBtn = document.getElementById('btn-verify');
const supportBtn = document.getElementById('btn-support');
const errEl = document.getElementById('flow-error');

const CIRC = 2 * Math.PI * 62; // r=62
const URGENT_MS = 10 * 60 * 1000;
const ringWrap = document.querySelector('.pending-ring');

function showError(msg) {
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.classList.remove('flow-hidden');
}

function pendingPlanLabel(order) {
  const raw = String(order.planName || order.planId || '');
  const days = raw.match(/(\d+)\s*dias/i);
  if (days?.[1] === '540') return 'Acompanhamento anual 540 dias';
  if (days) return `Acompanhamento ${days[1]} dias`;
  return raw || '—';
}

function formatWait(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function fillMeta(order) {
  if (planEl) planEl.textContent = pendingPlanLabel(order);
  if (valueEl) valueEl.textContent = formatMoney(order.amountCents);
  if (idEl) idEl.textContent = order.id || '—';
  if (supportBtn && order.id) {
    const msg = `Olá! Preciso de ajuda com o pagamento do pedido ${order.id}.`;
    supportBtn.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }
}

function updateCountdown(order, now = Date.now()) {
  const remain = pendingRemainingMs(order.createdAt, now);
  if (countdownEl) countdownEl.textContent = formatWait(remain);
  if (ringProgress) {
    const pct = Math.min(1, remain / PENDING_WAIT_MS);
    ringProgress.style.strokeDasharray = String(CIRC);
    ringProgress.style.strokeDashoffset = String(CIRC * (1 - pct));
  }
  ringWrap?.classList.toggle('is-urgent', remain > 0 && remain <= URGENT_MS);
  return remain;
}

function syncClock() {
  if (!latestOrder) return;
  const remain = updateCountdown(latestOrder);
  if (remain <= 0) verify({ silent: true });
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

function resumeFromBackground() {
  syncClock();
  verify({ silent: true });
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') resumeFromBackground();
});
window.addEventListener('pageshow', resumeFromBackground);
window.addEventListener('focus', resumeFromBackground);

if (titleEl) titleEl.textContent = 'Aguardando pagamento';
if (ledeEl) {
  ledeEl.innerHTML =
    'Estamos confirmando sua compra na<br>plataforma externa. Esta página atualiza<br>sozinha, assim que o pagamento cair,<br>liberamos o próximo passo.';
}

verify().then(startTimers);
