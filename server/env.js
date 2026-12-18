import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function loadDotEnv() {
  const path = resolve(root, '.env');
  if (!existsSync(path)) return;
  const raw = readFileSync(path, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}

loadDotEnv();

export function getEnv() {
  const asaasKey = process.env.ASAAS_API_KEY || '';
  const asaasConfigured = Boolean(asaasKey.trim());
  let provider = (process.env.PAYMENT_PROVIDER || 'auto').toLowerCase();
  if (provider === 'auto') {
    provider = asaasConfigured ? 'asaas' : 'mock';
  }
  if (provider === 'asaas' && !asaasConfigured) {
    provider = 'mock';
  }

  return {
    PORT: Number(process.env.API_PORT || process.env.PORT || 43126),
    APP_BASE_URL: process.env.APP_BASE_URL || 'http://127.0.0.1:45217',
    PAYMENT_PROVIDER: provider,
    ASAAS_API_KEY: asaasKey,
    ASAAS_ENV: (process.env.ASAAS_ENV || 'sandbox').toLowerCase(),
    ASAAS_WEBHOOK_TOKEN: process.env.ASAAS_WEBHOOK_TOKEN || '',
    asaasConfigured,
  };
}
