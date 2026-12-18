import { PaymentProvider } from './provider.js';

export class MockPaymentProvider extends PaymentProvider {
  constructor(env) {
    super();
    this.env = env;
  }

  async createCheckout(order, plan) {
    const base = this.env.APP_BASE_URL.replace(/\/$/, '');
    const q = new URLSearchParams({
      order_id: order.id,
      token: order.publicToken,
      plan: plan.id,
    });
    return {
      checkoutUrl: `${base}/pagamento/mock-checkout.html?${q}`,
      providerRef: `mock_${order.id}`,
      paymentStatus: 'pending',
    };
  }
}
