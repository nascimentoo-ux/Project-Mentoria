import { orderParams, getOrder, orderPageUrl } from './api.js';
import { statusToPath } from '../../shared/payment.js';

const { orderId, token } = orderParams();
const statusEl = document.getElementById('flow-status');
const errEl = document.getElementById('flow-error');

function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

async function main() {
  if (!orderId || !token) {
    setStatus('Retorno sem pedido.');
    if (errEl) {
      errEl.textContent = 'Parâmetros order_id e token são obrigatórios.';
      errEl.classList.remove('flow-hidden');
    }
    return;
  }

  setStatus('Confirmando pagamento…');
  try {
    // polling curto — webhook pode chegar depois do redirect
    for (let i = 0; i < 8; i++) {
      const { order } = await getOrder(orderId, token);
      if (order.paymentStatus !== 'pending' || i === 7) {
        const path = statusToPath(order.paymentStatus);
        window.location.replace(orderPageUrl(path, order.id, token));
        return;
      }
      await new Promise((r) => setTimeout(r, 800));
    }
  } catch (err) {
    setStatus('Não foi possível confirmar agora.');
    if (errEl) {
      errEl.textContent = err.message || String(err);
      errEl.classList.remove('flow-hidden');
    }
  }
}

main();
