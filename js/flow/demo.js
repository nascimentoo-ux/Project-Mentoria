import { seedDemo, orderPageUrl, startCheckout, goToCheckout } from './api.js';

const errEl = document.getElementById('flow-error');

function showError(msg) {
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.classList.remove('flow-hidden');
}

async function openStatus(status) {
  try {
    const seed = await seedDemo(status, 'protocolo-1');
    const path =
      status === 'paid'
        ? '/pagamento/sucesso.html'
        : status === 'pending'
          ? '/pagamento/pendente.html'
          : '/pagamento/erro.html';
    window.location.assign(orderPageUrl(path, seed.orderId, seed.publicToken));
  } catch (err) {
    showError(err.message || String(err));
  }
}

document.getElementById('btn-demo-sucesso')?.addEventListener('click', () => openStatus('paid'));
document.getElementById('btn-demo-pendente')?.addEventListener('click', () => openStatus('pending'));
document.getElementById('btn-demo-erro')?.addEventListener('click', () => openStatus('failed'));

document.getElementById('btn-demo-quiz')?.addEventListener('click', async () => {
  try {
    const seed = await seedDemo('paid', 'protocolo-1');
    window.location.assign(
      orderPageUrl('/questionario/index.html', seed.orderId, seed.publicToken),
    );
  } catch (err) {
    showError(err.message || String(err));
  }
});

document.getElementById('btn-demo-fluxo')?.addEventListener('click', async () => {
  try {
    const start = await startCheckout('protocolo-1');
    goToCheckout(start.checkoutUrl);
  } catch (err) {
    showError(err.message || String(err));
  }
});
