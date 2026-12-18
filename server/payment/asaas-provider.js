import { PaymentProvider } from './provider.js';

/**
 * Asaas Checkout Session (+ fallback invoiceUrl).
 * Sem chave válida o factory cai no mock — este provider assume ASAAS_API_KEY.
 */
export class AsaasPaymentProvider extends PaymentProvider {
  constructor(env) {
    super();
    this.env = env;
    this.baseUrl =
      env.ASAAS_ENV === 'production'
        ? 'https://api.asaas.com'
        : 'https://api-sandbox.asaas.com';
  }

  headers() {
    return {
      'Content-Type': 'application/json',
      access_token: this.env.ASAAS_API_KEY,
    };
  }

  async createCheckout(order, plan) {
    const base = this.env.APP_BASE_URL.replace(/\/$/, '');
    const successUrl = `${base}/pagamento/retorno.html?order_id=${encodeURIComponent(order.id)}&token=${encodeURIComponent(order.publicToken)}`;
    const cancelUrl = `${base}/pagamento/erro.html?order_id=${encodeURIComponent(order.id)}&token=${encodeURIComponent(order.publicToken)}`;
    const value = order.amountCents / 100;

    try {
      const res = await fetch(`${this.baseUrl}/v3/checkouts`, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify({
          billingTypes: ['CREDIT_CARD', 'PIX', 'BOLETO'],
          chargeTypes: ['DETACHED'],
          callback: {
            successUrl,
            cancelUrl,
            autoRedirect: true,
          },
          items: [
            {
              name: plan.name || 'Elite40+',
              description: plan.description || '',
              quantity: 1,
              value,
            },
          ],
          externalReference: order.id,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const link = data.link || data.url || null;
        if (link) {
          return {
            checkoutUrl: link,
            providerRef: data.id || null,
            paymentStatus: 'pending',
          };
        }
      }
    } catch {
      // fallback abaixo
    }

    // Fallback: cobrança avulsa com invoiceUrl
    const payRes = await fetch(`${this.baseUrl}/v3/payments`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        billingType: 'UNDEFINED',
        value,
        dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
        description: plan.name || 'Elite40+',
        externalReference: order.id,
      }),
    });

    if (!payRes.ok) {
      const errText = await payRes.text();
      throw new Error(`Asaas payment failed: ${payRes.status} ${errText}`);
    }

    const pay = await payRes.json();
    const invoiceUrl = pay.invoiceUrl || pay.bankSlipUrl;
    if (!invoiceUrl) {
      throw new Error('Asaas não retornou invoiceUrl');
    }

    return {
      checkoutUrl: invoiceUrl,
      providerRef: pay.id || null,
      paymentStatus: 'pending',
    };
  }

  async parseWebhook(req) {
    const token = this.env.ASAAS_WEBHOOK_TOKEN;
    if (token) {
      const header =
        req.headers.get('asaas-access-token') ||
        req.headers.get('Asaas-Access-Token');
      if (header !== token) {
        throw new Error('webhook token inválido');
      }
    }

    const body = await req.json();
    const payment = body.payment || body;
    const orderId = payment.externalReference || body.externalReference;
    const rawStatus = String(payment.status || body.event || '').toUpperCase();

    let status;
    if (
      ['CONFIRMED', 'RECEIVED', 'RECEIVED_IN_CASH', 'PAYMENT_CONFIRMED', 'PAYMENT_RECEIVED'].includes(
        rawStatus,
      ) ||
      String(body.event || '').toUpperCase().includes('CONFIRMED') ||
      String(body.event || '').toUpperCase().includes('RECEIVED')
    ) {
      status = 'paid';
    } else if (
      ['OVERDUE', 'REFUNDED', 'DELETED', 'PAYMENT_DELETED', 'PAYMENT_OVERDUE'].includes(rawStatus)
    ) {
      status = 'failed';
    } else {
      status = 'pending';
    }

    return { orderId, status, raw: body };
  }
}
