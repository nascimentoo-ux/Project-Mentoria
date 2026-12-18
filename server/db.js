import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { isPendingExpired } from '../shared/payment.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = resolve(root, '.data');
const storePath = resolve(dataDir, 'store.json');

function emptyStore() {
  return { orders: {}, questionnaires: {} };
}

function readStore() {
  if (!existsSync(storePath)) return emptyStore();
  try {
    return { ...emptyStore(), ...JSON.parse(readFileSync(storePath, 'utf8')) };
  } catch {
    return emptyStore();
  }
}

function writeStore(store) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(storePath, JSON.stringify(store, null, 2));
}

export function newOrderId() {
  return `ord_${randomBytes(8).toString('hex')}`;
}

export function newPublicToken() {
  return randomBytes(24).toString('hex');
}

export function createOrder(data) {
  const store = readStore();
  const now = new Date().toISOString();
  const order = {
    id: data.id || newOrderId(),
    publicToken: data.publicToken || newPublicToken(),
    planId: data.planId,
    planName: data.planName,
    amountCents: data.amountCents,
    paymentStatus: data.paymentStatus || 'pending',
    provider: data.provider || 'mock',
    providerRef: data.providerRef || null,
    checkoutUrl: data.checkoutUrl || null,
    expireReason: null,
    createdAt: now,
    updatedAt: now,
  };
  store.orders[order.id] = order;
  writeStore(store);
  return order;
}

export function getOrder(orderId) {
  const store = readStore();
  return store.orders[orderId] || null;
}

export function updateOrder(orderId, patch) {
  const store = readStore();
  const order = store.orders[orderId];
  if (!order) return null;
  Object.assign(order, patch, { updatedAt: new Date().toISOString() });
  store.orders[orderId] = order;
  writeStore(store);
  return order;
}

/** Expira pending após 1h e persiste failed. */
export function refreshOrderExpiry(order) {
  if (!order || order.paymentStatus !== 'pending') return order;
  if (!isPendingExpired(order.createdAt)) return order;
  return updateOrder(order.id, {
    paymentStatus: 'failed',
    expireReason: 'pending_timeout',
  });
}

export function publicOrderView(order) {
  if (!order) return null;
  return {
    id: order.id,
    planId: order.planId,
    planName: order.planName,
    amountCents: order.amountCents,
    paymentStatus: order.paymentStatus,
    provider: order.provider,
    checkoutUrl: order.checkoutUrl,
    expireReason: order.expireReason,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

export function saveQuestionnaire(orderId, answers) {
  const store = readStore();
  store.questionnaires[orderId] = {
    orderId,
    answers,
    submittedAt: new Date().toISOString(),
  };
  writeStore(store);
  return store.questionnaires[orderId];
}

export function getQuestionnaire(orderId) {
  const store = readStore();
  return store.questionnaires[orderId] || null;
}
