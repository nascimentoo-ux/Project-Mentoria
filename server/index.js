import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getEnv } from './env.js';
import { createPaymentProvider } from './payment/index.js';
import { PLANS, getPlan, formatBRL } from '../shared/plans.js';
import {
  createOrder,
  getOrder,
  updateOrder,
  refreshOrderExpiry,
  publicOrderView,
  saveQuestionnaire,
  newOrderId,
  newPublicToken,
} from './db.js';

const env = getEnv();
const provider = createPaymentProvider(env);
const app = new Hono();

app.use(
  '*',
  cors({
    origin: '*',
    allowHeaders: ['Content-Type', 'X-Order-Token', 'asaas-access-token'],
    allowMethods: ['GET', 'POST', 'OPTIONS'],
  }),
);

function requireOrderToken(c, order) {
  const token =
    c.req.header('X-Order-Token') ||
    c.req.query('token') ||
    '';
  if (!order || !token || token !== order.publicToken) {
    return false;
  }
  return true;
}

app.get('/api/health', (c) =>
  c.json({
    ok: true,
    provider: env.PAYMENT_PROVIDER,
    asaasConfigured: env.asaasConfigured,
    appBaseUrl: env.APP_BASE_URL,
  }),
);

app.get('/api/plans', (c) =>
  c.json({
    plans: PLANS.map((p) => ({
      ...p,
      amountLabel: formatBRL(p.amountCents),
    })),
  }),
);

app.post('/api/checkout/start', async (c) => {
  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'JSON inválido' }, 400);
  }

  const planId = body.planId || body.plan;
  const plan = getPlan(planId);
  if (!plan) {
    return c.json({ error: 'Plano inválido', planId }, 400);
  }

  const order = createOrder({
    id: newOrderId(),
    publicToken: newPublicToken(),
    planId: plan.id,
    planName: plan.name,
    amountCents: plan.amountCents,
    paymentStatus: 'pending',
    provider: env.PAYMENT_PROVIDER,
  });

  try {
    const checkout = await provider.createCheckout(order, plan);
    const updated = updateOrder(order.id, {
      checkoutUrl: checkout.checkoutUrl,
      providerRef: checkout.providerRef || null,
      paymentStatus: checkout.paymentStatus || 'pending',
    });

    return c.json({
      orderId: updated.id,
      publicToken: updated.publicToken,
      checkoutUrl: updated.checkoutUrl,
      paymentStatus: updated.paymentStatus,
      planId: updated.planId,
      amountCents: updated.amountCents,
      provider: env.PAYMENT_PROVIDER,
    });
  } catch (err) {
    updateOrder(order.id, { paymentStatus: 'failed', expireReason: 'checkout_error' });
    return c.json(
      { error: 'Falha ao criar checkout', detail: String(err?.message || err) },
      502,
    );
  }
});

app.get('/api/orders/:id', (c) => {
  const id = c.req.param('id');
  let order = getOrder(id);
  if (!order) return c.json({ error: 'Pedido não encontrado' }, 404);
  if (!requireOrderToken(c, order)) {
    return c.json({ error: 'Token inválido' }, 401);
  }
  order = refreshOrderExpiry(order);
  return c.json({ order: publicOrderView(order) });
});

app.post('/api/mock/complete', async (c) => {
  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'JSON inválido' }, 400);
  }

  const orderId = body.orderId;
  const status = body.status || 'paid';
  let order = getOrder(orderId);
  if (!order) return c.json({ error: 'Pedido não encontrado' }, 404);

  const token =
    c.req.header('X-Order-Token') || body.token || '';
  if (!token || token !== order.publicToken) {
    return c.json({ error: 'Token inválido' }, 401);
  }

  if (!['paid', 'pending', 'failed', 'canceled'].includes(status)) {
    return c.json({ error: 'Status inválido' }, 400);
  }

  order = updateOrder(orderId, {
    paymentStatus: status,
    expireReason: status === 'failed' && body.reason ? body.reason : order.expireReason,
  });

  return c.json({ order: publicOrderView(order) });
});

/** Demo: cria pedido já no status pedido e devolve token para abrir a tela. */
app.post('/api/demo/seed', async (c) => {
  let body = {};
  try {
    body = await c.req.json();
  } catch {
    /* empty */
  }
  const plan = getPlan(body.planId || 'protocolo-1') || PLANS[0];
  const status = body.status || 'paid';
  const order = createOrder({
    planId: plan.id,
    planName: plan.name,
    amountCents: plan.amountCents,
    paymentStatus: status,
    provider: 'mock',
    checkoutUrl: null,
  });
  return c.json({
    orderId: order.id,
    publicToken: order.publicToken,
    paymentStatus: order.paymentStatus,
    planId: order.planId,
  });
});

app.post('/api/orders/:id/questionnaire', async (c) => {
  const id = c.req.param('id');
  let order = getOrder(id);
  if (!order) return c.json({ error: 'Pedido não encontrado' }, 404);
  if (!requireOrderToken(c, order)) {
    return c.json({ error: 'Token inválido' }, 401);
  }
  order = refreshOrderExpiry(order);
  if (order.paymentStatus !== 'paid') {
    return c.json({ error: 'Questionário só após pagamento confirmado' }, 403);
  }

  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'JSON inválido' }, 400);
  }

  const saved = saveQuestionnaire(id, body.answers || body);
  return c.json({ ok: true, questionnaire: saved });
});

app.post('/api/webhooks/payment', async (c) => {
  try {
    const parsed = await provider.parseWebhook(c.req.raw);
    if (!parsed?.orderId) {
      return c.json({ ok: true, ignored: true });
    }
    const order = getOrder(parsed.orderId);
    if (!order) {
      return c.json({ ok: false, error: 'order not found' }, 404);
    }
    if (parsed.status && parsed.status !== order.paymentStatus) {
      updateOrder(order.id, { paymentStatus: parsed.status });
    }
    return c.json({ ok: true });
  } catch (err) {
    return c.json({ ok: false, error: String(err?.message || err) }, 401);
  }
});

const port = env.PORT;
console.log(`[elite40-api] provider=${env.PAYMENT_PROVIDER} asaas=${env.asaasConfigured} :${port}`);
serve({ fetch: app.fetch, port, hostname: '0.0.0.0' });
