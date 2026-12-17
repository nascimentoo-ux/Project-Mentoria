/** Interface do provedor de pagamento. */
export class PaymentProvider {
  /**
   * @param {object} order
   * @param {object} plan
   * @returns {Promise<{ checkoutUrl: string, providerRef?: string, paymentStatus?: string }>}
   */
  async createCheckout(_order, _plan) {
    throw new Error('createCheckout not implemented');
  }

  /**
   * @param {Request} req
   * @returns {Promise<{ orderId?: string, status?: string, raw?: unknown } | null>}
   */
  async parseWebhook(_req) {
    return null;
  }
}
