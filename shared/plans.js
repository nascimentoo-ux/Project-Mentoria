/** Planos Elite40+ — fonte única para landing e checkout. */
export const PLANS = [
  {
    id: 'protocolo-1',
    name: '1 protocolo',
    qty: 1,
    amountCents: 17900,
    description: '45 dias de validade por protocolo',
    featured: false,
  },
  {
    id: 'protocolo-2',
    name: '2 protocolos',
    qty: 2,
    amountCents: 29900,
    description: '45 dias de validade por protocolo',
    featured: false,
  },
  {
    id: 'protocolo-3',
    name: '3 protocolos',
    qty: 3,
    amountCents: 38900,
    description: '45 dias de validade por protocolo',
    featured: false,
  },
  {
    id: 'protocolo-6',
    name: '6 protocolos',
    qty: 6,
    amountCents: 65900,
    description: '45 dias de validade por protocolo',
    featured: false,
  },
  {
    id: 'protocolo-12',
    name: '12 protocolos',
    qty: 12,
    amountCents: 119900,
    description: '45 dias de validade por protocolo',
    featured: true,
  },
];

export function getPlan(planId) {
  return PLANS.find((p) => p.id === planId) || null;
}

export function formatBRL(cents) {
  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
