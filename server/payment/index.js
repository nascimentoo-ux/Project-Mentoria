import { getEnv } from '../env.js';
import { MockPaymentProvider } from './mock-provider.js';
import { AsaasPaymentProvider } from './asaas-provider.js';

export function createPaymentProvider(env = getEnv()) {
  if (env.PAYMENT_PROVIDER === 'asaas' && env.asaasConfigured) {
    return new AsaasPaymentProvider(env);
  }
  return new MockPaymentProvider(env);
}
