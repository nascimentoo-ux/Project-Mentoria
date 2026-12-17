/** Helpers compartilhados do fluxo de pagamento (browser + server). */

export const PENDING_WAIT_MS = 60 * 60 * 1000; // 1 hora

export function pendingRemainingMs(createdAtIso, now = Date.now()) {
  const created = Date.parse(createdAtIso);
  if (Number.isNaN(created)) return 0;
  return Math.max(0, created + PENDING_WAIT_MS - now);
}

export function isPendingExpired(createdAtIso, now = Date.now()) {
  return pendingRemainingMs(createdAtIso, now) <= 0;
}

export function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PAYMENT_STATUS = {
  pending: 'pending',
  paid: 'paid',
  failed: 'failed',
  canceled: 'canceled',
};

export function statusToPath(status) {
  switch (status) {
    case 'paid':
      return '/pagamento/sucesso.html';
    case 'pending':
      return '/pagamento/pendente.html';
    case 'failed':
    case 'canceled':
      return '/pagamento/erro.html';
    default:
      return '/pagamento/erro.html';
  }
}
