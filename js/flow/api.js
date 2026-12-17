/** Cliente da API de checkout (via proxy Vite /api → :43124). */

export function qs() {
  return new URLSearchParams(window.location.search);
}

export function orderParams() {
  const p = qs();
  return {
    orderId: p.get('order_id') || p.get('orderId') || '',
    token: p.get('token') || '',
    planId: p.get('plan') || p.get('planId') || '',
  };
}

export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['X-Order-Token'] = token;

  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const err = new Error(data?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function startCheckout(planId) {
  return api('/api/checkout/start', {
    method: 'POST',
    body: { planId },
  });
}

export function getOrder(orderId, token) {
  return api(`/api/orders/${encodeURIComponent(orderId)}`, { token });
}

export function mockComplete(orderId, token, status) {
  return api('/api/mock/complete', {
    method: 'POST',
    token,
    body: { orderId, token, status },
  });
}

export function seedDemo(status, planId = 'protocolo-1') {
  return api('/api/demo/seed', {
    method: 'POST',
    body: { status, planId },
  });
}

/**
 * Redirect para checkoutUrl: relativa → same-origin path; externa → href completo.
 */
export function resolveRedirect(checkoutUrl, origin = window.location.origin) {
  const url = new URL(checkoutUrl, origin);
  if (url.origin === new URL(origin).origin) {
    return { type: 'local', href: url.pathname + url.search + url.hash };
  }
  return { type: 'external', href: url.href };
}

export function goToCheckout(checkoutUrl) {
  const { href } = resolveRedirect(checkoutUrl);
  window.location.assign(href);
}

export function orderPageUrl(path, orderId, token) {
  const q = new URLSearchParams({ order_id: orderId, token });
  return `${path}?${q}`;
}

export function formatMoney(cents) {
  return (Number(cents) / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
