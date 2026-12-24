import { orderParams, getOrder, api, orderPageUrl } from './api.js';
import { waLink } from '../config.js';

const { orderId, token } = orderParams();
const form = document.getElementById('quiz-form');
const errEl = document.getElementById('flow-error');

function showError(msg) {
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.classList.remove('flow-hidden');
}

async function guard() {
  if (!orderId || !token) {
    showError('Pedido ou token ausente.');
    return false;
  }
  const { order } = await getOrder(orderId, token);
  if (order.paymentStatus !== 'paid') {
    window.location.replace(
      orderPageUrl('/pagamento/pendente.html', order.id, token),
    );
    return false;
  }
  return true;
}

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const answers = Object.fromEntries(fd.entries());
  try {
    await api(`/api/orders/${encodeURIComponent(orderId)}/questionnaire`, {
      method: 'POST',
      token,
      body: { answers },
    });
    const msg = `Olá, Marcos! Acabei de concluir o questionário do pedido ${orderId}.`;
    window.location.assign(waLink(msg));
  } catch (err) {
    showError(err.message || String(err));
  }
});

guard().catch((err) => showError(err.message || String(err)));
