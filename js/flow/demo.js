import { seedDemo, orderPageUrl, startCheckout, goToCheckout } from './api.js';

/**
 * Painel de prévia das telas pós-pagamento.
 * Funciona em /pagamento/demo.html e na seção #previa-pagamento da landing.
 */
export function initDemoPanel(root = document) {
  const errEl = root.querySelector('[data-demo-error]') || root.getElementById?.('flow-error');

  function showError(msg) {
    if (!errEl) {
      console.error(msg);
      return;
    }
    errEl.textContent = msg;
    errEl.hidden = false;
    errEl.classList?.remove('flow-hidden');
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

  root.querySelector('#btn-demo-sucesso')?.addEventListener('click', () => openStatus('paid'));
  root.querySelector('#btn-demo-pendente')?.addEventListener('click', () => openStatus('pending'));
  root.querySelector('#btn-demo-erro')?.addEventListener('click', () => openStatus('failed'));

  root.querySelector('#btn-demo-quiz')?.addEventListener('click', async () => {
    try {
      const seed = await seedDemo('paid', 'protocolo-1');
      window.location.assign(
        orderPageUrl('/questionario/index.html', seed.orderId, seed.publicToken),
      );
    } catch (err) {
      showError(err.message || String(err));
    }
  });

  root.querySelector('#btn-demo-fluxo')?.addEventListener('click', async () => {
    try {
      const start = await startCheckout('protocolo-1');
      goToCheckout(start.checkoutUrl);
    } catch (err) {
      showError(err.message || String(err));
    }
  });
}

/* Boot só em /pagamento/demo.html — na landing o main.js chama initDemoPanel. */
if (!document.getElementById('previa-pagamento') && document.getElementById('btn-demo-sucesso')) {
  initDemoPanel(document);
}
